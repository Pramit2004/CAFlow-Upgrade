import { serve } from '@hono/node-server'
// import app from './app.js'
import { env } from './config/env.js'
import { logger } from './lib/logger.js'

serve(
  
  (info) => {
    logger.info(`🚀 CAFlow server running on http://localhost:${info.port}`)
    logger.info(`   Environment: ${env.NODE_ENV}`)
  },
)
