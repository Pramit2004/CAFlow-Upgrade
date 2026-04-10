import type { ErrorHandler } from 'hono'
import { AppError } from '../lib/errors.js'
import { logger } from '../lib/logger.js'

export const errorHandler: ErrorHandler = (error, c) => {
  if (error instanceof AppError) {
    return c.json(
      { success: false, error: { code: error.code, message: error.message } },
      error.statusCode as any,
    )
  }

  logger.error({ err: error }, 'Unhandled error')

  return c.json(
    { success: false, error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } },
    500,
  )
}
