import { Hono } from 'hono'
import { authRoutes } from '../modules/auth/auth.routes.js'
import { clientsRoutes } from '../modules/clients/clients.routes.js'
import { casesRoutes } from '../modules/cases/cases.routes.js'
import { dashboardRoutes } from '../modules/dashboard/dashboard.routes.js'

export const router = new Hono()

router.route('/auth', authRoutes)
router.route('/clients', clientsRoutes)
router.route('/cases', casesRoutes)
router.route('/dashboard', dashboardRoutes)

// Phase 3: documents, portal, tasks
// Phase 4: invoices, calendar, team, notifications
