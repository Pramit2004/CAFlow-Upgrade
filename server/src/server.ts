import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { logger as honoLogger } from 'hono/logger'
import { corsMiddleware } from './middleware/cors.js'
import { errorHandler } from './middleware/error.js'
import { router } from './routes/index.js'
import { env } from './config/env.js'
import { logger } from './lib/logger.js'

const app = new Hono()

// ─── Global middleware ────────────────────────────────────────────────────
app.use('*', corsMiddleware)
app.use('*', honoLogger())

// ─── Health check ─────────────────────────────────────────────────────────
app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }))

// ─── API routes ───────────────────────────────────────────────────────────
app.route('/api', router)

// ─── Error handler ────────────────────────────────────────────────────────
app.onError(errorHandler)

// ─── 404 ──────────────────────────────────────────────────────────────────
app.notFound((c) =>
  c.json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found' } }, 404),
)

serve(
  {
    fetch: app.fetch,
    port: env.PORT,
  },
  (info) => {
    logger.info(`🚀 CAFlow server running on http://localhost:${info.port}`)
    logger.info(`   Environment: ${env.NODE_ENV}`)
  },
)