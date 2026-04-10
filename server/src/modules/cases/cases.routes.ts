import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, and, desc, sql } from 'drizzle-orm'
import { db } from '../../config/db.js'
import { cases, clients, caseDocuments } from '../../db/schema/index.js'
import { requireAuth, requireOnboarded } from '../../middleware/auth.js'
import { ok } from '../../lib/response.js'
import { NotFoundError, ValidationError } from '../../lib/errors.js'
import { CASE_TEMPLATES } from '@caflow/types'

export const casesRoutes = new Hono()

casesRoutes.use('*', requireAuth, requireOnboarded)

// ─── Schemas ──────────────────────────────────────────────────────────────
const createCaseSchema = z.object({
  clientId: z.string().uuid(),
  serviceType: z.enum(['itr', 'gst', 'tds', 'roc', 'audit', 'other']),
  financialYear: z.string().max(12).optional(),
  title: z.string().max(500).optional(),
  deadline: z.string().optional(),
  assignedTo: z.string().uuid().optional(),
  feeQuoted: z.number().optional(),
  checklist: z.array(z.string()).optional(),
})

const updateCaseSchema = z.object({
  title: z.string().max(500).optional(),
  status: z.enum(['documents_pending', 'docs_received', 'under_preparation', 'filed', 'complete']).optional(),
  deadline: z.string().optional().nullable(),
  assignedTo: z.string().uuid().optional().nullable(),
  feeQuoted: z.number().optional(),
  feeReceived: z.number().optional(),
  notes: z.string().optional(),
})

const listQuerySchema = z.object({
  status: z.string().optional(),
  serviceType: z.string().optional(),
  clientId: z.string().uuid().optional(),
  view: z.enum(['list', 'kanban']).optional().default('list'),
})

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/cases/templates — Predefined service templates
// ═══════════════════════════════════════════════════════════════════════════
casesRoutes.get('/templates', async (c) => {
  return ok(c, CASE_TEMPLATES)
})

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/cases — List cases (filterable, supports kanban view)
// ═══════════════════════════════════════════════════════════════════════════
casesRoutes.get('/', zValidator('query', listQuerySchema), async (c) => {
  const auth = c.get('auth')
  const { status, serviceType, clientId } = c.req.valid('query')

  const conditions = [eq(cases.workspaceId, auth.workspaceId)]
  if (status) conditions.push(eq(cases.status, status as any))
  if (serviceType) conditions.push(eq(cases.serviceType, serviceType as any))
  if (clientId) conditions.push(eq(cases.clientId, clientId))

  const rows = await db
    .select({
      id: cases.id,
      title: cases.title,
      serviceType: cases.serviceType,
      financialYear: cases.financialYear,
      status: cases.status,
      deadline: cases.deadline,
      assignedTo: cases.assignedTo,
      feeQuoted: cases.feeQuoted,
      feeReceived: cases.feeReceived,
      clientId: cases.clientId,
      clientName: clients.name,
      createdAt: cases.createdAt,
      docsTotal: sql<number>`(SELECT COUNT(*)::int FROM ${caseDocuments} WHERE ${caseDocuments.caseId} = ${cases.id})`,
      docsAccepted: sql<number>`(SELECT COUNT(*)::int FROM ${caseDocuments} WHERE ${caseDocuments.caseId} = ${cases.id} AND ${caseDocuments.status} = 'accepted')`,
    })
    .from(cases)
    .innerJoin(clients, eq(cases.clientId, clients.id))
    .where(and(...conditions))
    .orderBy(desc(cases.createdAt))

  return ok(c, rows)
})

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/cases/:id — Single case detail with documents
// ═══════════════════════════════════════════════════════════════════════════
casesRoutes.get('/:id', async (c) => {
  const auth = c.get('auth')
  const id = c.req.param('id')

  const [caseRow] = await db
    .select({
      id: cases.id,
      workspaceId: cases.workspaceId,
      clientId: cases.clientId,
      title: cases.title,
      serviceType: cases.serviceType,
      financialYear: cases.financialYear,
      status: cases.status,
      deadline: cases.deadline,
      assignedTo: cases.assignedTo,
      feeQuoted: cases.feeQuoted,
      feeReceived: cases.feeReceived,
      notes: cases.notes,
      createdAt: cases.createdAt,
      clientName: clients.name,
      clientPhone: clients.phone,
      clientEmail: clients.email,
    })
    .from(cases)
    .innerJoin(clients, eq(cases.clientId, clients.id))
    .where(and(eq(cases.id, id), eq(cases.workspaceId, auth.workspaceId)))
    .limit(1)

  if (!caseRow) throw new NotFoundError('Case')

  const documents = await db
    .select()
    .from(caseDocuments)
    .where(eq(caseDocuments.caseId, id))
    .orderBy(caseDocuments.createdAt)

  return ok(c, { case: caseRow, documents })
})

// ═══════════════════════════════════════════════════════════════════════════
// POST /api/cases — Create case + auto-checklist from template
// ═══════════════════════════════════════════════════════════════════════════
casesRoutes.post('/', zValidator('json', createCaseSchema), async (c) => {
  const auth = c.get('auth')
  const input = c.req.valid('json')

  // Verify the client belongs to this workspace
  const [client] = await db
    .select({ id: clients.id, name: clients.name })
    .from(clients)
    .where(and(eq(clients.id, input.clientId), eq(clients.workspaceId, auth.workspaceId)))
    .limit(1)

  if (!client) throw new ValidationError('Client not found in your workspace')

  // Auto-generate title if not provided
  const template = CASE_TEMPLATES.find((t) => t.serviceType === input.serviceType)
  const fy = input.financialYear ?? getCurrentFY()
  const title = input.title ?? `${template?.label ?? input.serviceType.toUpperCase()} ${fy} — ${client.name}`

  // Use checklist from input or template default
  const checklist = input.checklist ?? template?.defaultChecklist ?? []

  const [created] = await db
    .insert(cases)
    .values({
      workspaceId: auth.workspaceId,
      clientId: input.clientId,
      title,
      serviceType: input.serviceType,
      financialYear: fy,
      deadline: input.deadline ?? null,
      assignedTo: input.assignedTo ?? null,
      feeQuoted: input.feeQuoted?.toString() ?? '0',
      status: 'documents_pending',
    })
    .returning()

  // Create document checklist items
  if (checklist.length > 0) {
    await db.insert(caseDocuments).values(
      checklist.map((label) => ({
        caseId: created.id,
        workspaceId: auth.workspaceId,
        label,
        status: 'pending' as const,
        direction: 'inbound' as const,
      })),
    )
  }

  return ok(c, created, 201)
})

// ═══════════════════════════════════════════════════════════════════════════
// PUT /api/cases/:id — Update case
// ═══════════════════════════════════════════════════════════════════════════
casesRoutes.put('/:id', zValidator('json', updateCaseSchema), async (c) => {
  const auth = c.get('auth')
  const id = c.req.param('id')
  const input = c.req.valid('json')

  const [existing] = await db
    .select({ id: cases.id })
    .from(cases)
    .where(and(eq(cases.id, id), eq(cases.workspaceId, auth.workspaceId)))
    .limit(1)

  if (!existing) throw new NotFoundError('Case')

  const updateData: Record<string, any> = {}
  if (input.title !== undefined) updateData.title = input.title
  if (input.status !== undefined) updateData.status = input.status
  if (input.deadline !== undefined) updateData.deadline = input.deadline
  if (input.assignedTo !== undefined) updateData.assignedTo = input.assignedTo
  if (input.feeQuoted !== undefined) updateData.feeQuoted = input.feeQuoted.toString()
  if (input.feeReceived !== undefined) updateData.feeReceived = input.feeReceived.toString()
  if (input.notes !== undefined) updateData.notes = input.notes

  if (Object.keys(updateData).length === 0) {
    throw new ValidationError('No fields to update')
  }

  const [updated] = await db
    .update(cases)
    .set(updateData)
    .where(eq(cases.id, id))
    .returning()

  return ok(c, updated)
})

// ═══════════════════════════════════════════════════════════════════════════
// PUT /api/cases/:id/status — Quick status update (kanban drag-drop)
// ═══════════════════════════════════════════════════════════════════════════
const statusSchema = z.object({
  status: z.enum(['documents_pending', 'docs_received', 'under_preparation', 'filed', 'complete']),
})

casesRoutes.put('/:id/status', zValidator('json', statusSchema), async (c) => {
  const auth = c.get('auth')
  const id = c.req.param('id')
  const { status } = c.req.valid('json')

  const [updated] = await db
    .update(cases)
    .set({ status })
    .where(and(eq(cases.id, id), eq(cases.workspaceId, auth.workspaceId)))
    .returning()

  if (!updated) throw new NotFoundError('Case')

  return ok(c, updated)
})

// ═══════════════════════════════════════════════════════════════════════════
// DELETE /api/cases/:id
// ═══════════════════════════════════════════════════════════════════════════
casesRoutes.delete('/:id', async (c) => {
  const auth = c.get('auth')
  const id = c.req.param('id')

  const result = await db
    .delete(cases)
    .where(and(eq(cases.id, id), eq(cases.workspaceId, auth.workspaceId)))
    .returning({ id: cases.id })

  if (result.length === 0) throw new NotFoundError('Case')

  return ok(c, { deleted: true })
})

// ─── Helper ───────────────────────────────────────────────────────────────
function getCurrentFY(): string {
  const now = new Date()
  const year = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1
  return `FY${year}-${(year + 1).toString().slice(-2)}`
}
