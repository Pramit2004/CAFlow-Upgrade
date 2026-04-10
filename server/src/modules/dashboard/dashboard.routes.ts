import { Hono } from 'hono'
import { eq, and, sql, desc, gte, lt, ne } from 'drizzle-orm'
import { db } from '../../config/db.js'
import { clients, cases, caseDocuments, tasks } from '../../db/schema/index.js'
import { requireAuth, requireOnboarded } from '../../middleware/auth.js'
import { ok } from '../../lib/response.js'

export const dashboardRoutes = new Hono()

dashboardRoutes.use('*', requireAuth, requireOnboarded)

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/dashboard — All dashboard data in one shot
// ═══════════════════════════════════════════════════════════════════════════
dashboardRoutes.get('/', async (c) => {
  const auth = c.get('auth')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

  // ─── Stats ───────────────────────────────────────────────────────────────
  const [stats] = await db
    .select({
      totalClients: sql<number>`(SELECT COUNT(*)::int FROM ${clients} WHERE ${clients.workspaceId} = ${auth.workspaceId} AND ${clients.isActive} = true)`,
      activeCases: sql<number>`(SELECT COUNT(*)::int FROM ${cases} WHERE ${cases.workspaceId} = ${auth.workspaceId} AND ${cases.status} != 'complete')`,
      pendingDocs: sql<number>`(SELECT COUNT(*)::int FROM ${caseDocuments} WHERE ${caseDocuments.workspaceId} = ${auth.workspaceId} AND ${caseDocuments.status} = 'pending')`,
      overdueCases: sql<number>`(SELECT COUNT(*)::int FROM ${cases} WHERE ${cases.workspaceId} = ${auth.workspaceId} AND ${cases.deadline} < CURRENT_DATE AND ${cases.status} != 'complete')`,
      newClientsThisMonth: sql<number>`(SELECT COUNT(*)::int FROM ${clients} WHERE ${clients.workspaceId} = ${auth.workspaceId} AND ${clients.createdAt} >= ${thirtyDaysAgo})`,
    })
    .from(sql`(SELECT 1) as dummy`)

  // ─── Upcoming deadlines (next 14 days, not complete) ─────────────────────
  const fourteenDaysFromNow = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000)
  const deadlines = await db
    .select({
      id: cases.id,
      title: cases.title,
      serviceType: cases.serviceType,
      status: cases.status,
      deadline: cases.deadline,
      clientName: clients.name,
    })
    .from(cases)
    .innerJoin(clients, eq(cases.clientId, clients.id))
    .where(
      and(
        eq(cases.workspaceId, auth.workspaceId),
        ne(cases.status, 'complete'),
        gte(cases.deadline, today.toISOString().slice(0, 10)),
        lt(cases.deadline, fourteenDaysFromNow.toISOString().slice(0, 10)),
      ),
    )
    .orderBy(cases.deadline)
    .limit(10)

  const upcomingDeadlines = deadlines.map((d) => ({
    ...d,
    daysLeft: d.deadline ? Math.ceil((new Date(d.deadline).getTime() - today.getTime()) / 86400000) : 0,
  }))

  // ─── My tasks (today + next 7 days, not done) ────────────────────────────
  const myTasks = await db
    .select()
    .from(tasks)
    .where(
      and(
        eq(tasks.workspaceId, auth.workspaceId),
        eq(tasks.assignedTo, auth.userId),
        eq(tasks.status, 'todo'),
      ),
    )
    .orderBy(tasks.dueDate)
    .limit(10)

  return ok(c, {
    stats: {
      totalClients: Number(stats?.totalClients ?? 0),
      activeCases: Number(stats?.activeCases ?? 0),
      pendingDocs: Number(stats?.pendingDocs ?? 0),
      overdueCases: Number(stats?.overdueCases ?? 0),
      newClientsThisMonth: Number(stats?.newClientsThisMonth ?? 0),
    },
    upcomingDeadlines,
    myTasks,
  })
})
