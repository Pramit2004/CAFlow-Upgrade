import { cors } from 'hono/cors'

export const corsMiddleware = cors({
  origin: (origin) => {
    if (!origin) return '*'

    if (
      origin.includes('.app.github.dev') ||
      origin.includes('localhost')
    ) {
      return origin
    }

    return '*' // never null
  },

  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
})