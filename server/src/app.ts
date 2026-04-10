// import { Hono } from 'hono'
// import { logger as honoLogger } from 'hono/logger'
// import { corsMiddleware } from './middleware/cors.js'
// import { errorHandler } from './middleware/error.js'
// import { router } from './routes/index.js'

// const app = new Hono()

// // ─── Global middleware ────────────────────────────────────────────────────
// app.use('*', corsMiddleware)
// app.use('*', honoLogger())
// // 🔥 ADD THIS (VERY IMPORTANT)
// app.options('*', corsMiddleware)

// app.options('*', (c) => {
//   return c.text('', 204, {
//     headers: {
//       'Access-Control-Allow-Origin': c.req.header('Origin') || '*',
//       'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,PATCH,OPTIONS',
//       'Access-Control-Allow-Headers': 'Content-Type, Authorization',
//       'Access-Control-Allow-Credentials': 'true',
//     },
//   })
// })

// // ─── Health check ─────────────────────────────────────────────────────────
// app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }))

// // ─── API routes ───────────────────────────────────────────────────────────
// app.route('/api', router)

// // ─── Error handler ────────────────────────────────────────────────────────
// app.onError(errorHandler)

// // ─── 404 ──────────────────────────────────────────────────────────────────
// app.notFound((c) =>
//   c.json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found' } }, 404),
// )

// export default app
