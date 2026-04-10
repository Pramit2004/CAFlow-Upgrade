import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, and, or, ilike, desc, sql, count } from 'drizzle-orm'
import { db } from '../../config/db.js'
import { clients, cases } from '../../db/schema/index.js'
import { requireAuth, requireOnboarded } from '../../middleware/auth.js'
import { ok } from '../../lib/response.js'
import { NotFoundError, ValidationError } from '../../lib/errors.js'

export const clientsRoutes = new Hono()

// All routes require auth + onboarded
clientsRoutes.use('*', requireAuth, requireOnboarded)

// ─── Schemas ──────────────────────────────────────────────────────────────
const createClientSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  phone: z.string().max(20).optional(),
  email: z.string().email().optional().or(z.literal('')),
  pan: z.string().max(12).optional(),
  gstin: z.string().max(20).optional(),
  entityType: z.enum(['individual', 'huf', 'partnership', 'llp', 'pvt_ltd', 'public_ltd', 'trust', 'other']).optional().default('individual'),
  businessName: z.string().max(255).optional(),
  preferredLang: z.enum(['en', 'hi', 'gu']).optional().default('en'),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
})

const updateClientSchema = createClientSchema.partial()

const listQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(100).default(20),
  search: z.string().optional(),
  entityType: z.string().optional(),
  city: z.string().optional(),
})

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/clients — List with pagination, search, filters
// ═══════════════════════════════════════════════════════════════════════════
clientsRoutes.get('/', zValidator('query', listQuerySchema), async (c) => {
  const auth = c.get('auth')
  const { page, pageSize, search, entityType, city } = c.req.valid('query')

  const conditions = [eq(clients.workspaceId, auth.workspaceId), eq(clients.isActive, true)]

  if (search) {
    const term = `%${search}%`
    conditions.push(
      or(
        ilike(clients.name, term),
        ilike(clients.phone, term),
        ilike(clients.email, term),
        ilike(clients.pan, term),
      )!,
    )
  }

  if (entityType) conditions.push(eq(clients.entityType, entityType as any))
  if (city) conditions.push(ilike(clients.city, `%${city}%`))

  const where = and(...conditions)

  // Count total
  const [{ value: total }] = await db
    .select({ value: count() })
    .from(clients)
    .where(where)

  // Fetch paginated rows + active case count per client
  const rows = await db
    .select({
      id: clients.id,
      workspaceId: clients.workspaceId,
      name: clients.name,
      phone: clients.phone,
      email: clients.email,
      pan: clients.pan,
      gstin: clients.gstin,
      entityType: clients.entityType,
      businessName: clients.businessName,
      preferredLang: clients.preferredLang,
      city: clients.city,
      state: clients.state,
      assignedTo: clients.assignedTo,
      tags: clients.tags,
      createdAt: clients.createdAt,
      updatedAt: clients.updatedAt,
      activeCases: sql<number>`(
        SELECT COUNT(*)::int FROM ${cases}
        WHERE ${cases.clientId} = ${clients.id}
          AND ${cases.status} != 'complete'
      )`,
    })
    .from(clients)
    .where(where)
    .orderBy(desc(clients.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize)

  return ok(c, {
    items: rows,
    total: Number(total),
    page,
    pageSize,
    hasMore: page * pageSize < Number(total),
  })
})

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/clients/:id — Single client with cases
// ═══════════════════════════════════════════════════════════════════════════
clientsRoutes.get('/:id', async (c) => {
  const auth = c.get('auth')
  const id = c.req.param('id')

  const [client] = await db
    .select()
    .from(clients)
    .where(and(eq(clients.id, id), eq(clients.workspaceId, auth.workspaceId)))
    .limit(1)

  if (!client) throw new NotFoundError('Client')

  // Fetch all cases for this client
  const clientCases = await db
    .select()
    .from(cases)
    .where(eq(cases.clientId, id))
    .orderBy(desc(cases.createdAt))

  return ok(c, { client, cases: clientCases })
})

// ═══════════════════════════════════════════════════════════════════════════
// POST /api/clients — Create
// ═══════════════════════════════════════════════════════════════════════════
clientsRoutes.post('/', zValidator('json', createClientSchema), async (c) => {
  const auth = c.get('auth')
  const input = c.req.valid('json')

  const [created] = await db
    .insert(clients)
    .values({
      workspaceId: auth.workspaceId,
      name: input.name,
      phone: input.phone || null,
      email: input.email || null,
      pan: input.pan || null,
      gstin: input.gstin || null,
      entityType: input.entityType,
      businessName: input.businessName || null,
      preferredLang: input.preferredLang,
      city: input.city || null,
      state: input.state || null,
      address: input.address || null,
      notes: input.notes || null,
      tags: input.tags || [],
    })
    .returning()

  return ok(c, created, 201)
})

// ═══════════════════════════════════════════════════════════════════════════
// PUT /api/clients/:id — Update
// ═══════════════════════════════════════════════════════════════════════════
clientsRoutes.put('/:id', zValidator('json', updateClientSchema), async (c) => {
  const auth = c.get('auth')
  const id = c.req.param('id')
  const input = c.req.valid('json')

  // Verify ownership
  const [existing] = await db
    .select({ id: clients.id })
    .from(clients)
    .where(and(eq(clients.id, id), eq(clients.workspaceId, auth.workspaceId)))
    .limit(1)

  if (!existing) throw new NotFoundError('Client')

  const updateData: Record<string, any> = {}
  for (const [key, value] of Object.entries(input)) {
    if (value !== undefined) {
      updateData[key] = value === '' ? null : value
    }
  }

  if (Object.keys(updateData).length === 0) {
    throw new ValidationError('No fields to update')
  }

  const [updated] = await db
    .update(clients)
    .set(updateData)
    .where(eq(clients.id, id))
    .returning()

  return ok(c, updated)
})

// ═══════════════════════════════════════════════════════════════════════════
// DELETE /api/clients/:id — Soft delete
// ═══════════════════════════════════════════════════════════════════════════
clientsRoutes.delete('/:id', async (c) => {
  const auth = c.get('auth')
  const id = c.req.param('id')

  const [existing] = await db
    .select({ id: clients.id })
    .from(clients)
    .where(and(eq(clients.id, id), eq(clients.workspaceId, auth.workspaceId)))
    .limit(1)

  if (!existing) throw new NotFoundError('Client')

  await db.update(clients).set({ isActive: false }).where(eq(clients.id, id))

  return ok(c, { deleted: true })
})
