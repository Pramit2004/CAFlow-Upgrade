import { cors } from 'hono/cors'

export const corsMiddleware = cors({
  origin: (origin) => {
    // No origin (e.g. same-origin requests, curl) — allow
    if (!origin) return '*'

    // Allow all GitHub Codespaces preview URLs
    // Pattern: https://<name>-<port>.app.github.dev
    if (origin.match(/^https:\/\/[a-z0-9-]+-\d+\.app\.github\.dev$/)) {
      return origin
    }

    // Allow localhost on any port (development)
    if (origin.match(/^https?:\/\/localhost(:\d+)?$/)) {
      return origin
    }

    // Allow 127.0.0.1 on any port
    if (origin.match(/^https?:\/\/127\.0\.0\.1(:\d+)?$/)) {
      return origin
    }

    // Deny everything else
    return null
  },
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  exposeHeaders: ['Content-Length'],
  credentials: true,
  maxAge: 86400,
})