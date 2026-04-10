import { createMiddleware } from 'hono/factory'
import { createClerkClient, verifyToken } from '@clerk/backend' // ✅ FIXED
import { eq } from 'drizzle-orm'
import { env } from '../config/env.js'
import { db } from '../config/db.js'
import { users } from '../db/schema/index.js'
import { UnauthorizedError } from '../lib/errors.js'
import { logger } from '../lib/logger.js'
import type { UserRole } from '@caflow/types'

// Clerk client singleton
const clerk = createClerkClient({ secretKey: env.CLERK_SECRET_KEY })

export interface AuthContext {
  userId: string
  workspaceId: string
  role: UserRole
  clerkId: string
}

declare module 'hono' {
  interface ContextVariableMap {
    auth: AuthContext
  }
}

export const requireAuth = createMiddleware(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing authorization header')
  }

  const token = authHeader.slice(7).trim()
  if (!token) {
    throw new UnauthorizedError('Empty token')
  }

  let clerkId: string
  try {
    // ✅ FIXED: Proper token verification
    const payload = await verifyToken(token, {
      secretKey: env.CLERK_SECRET_KEY,
    })

    clerkId = payload.sub as string

    if (!clerkId) {
      throw new Error('Token payload missing sub')
    }
  } catch (error) {
    logger.warn({ err: error }, 'Token verification failed')
    throw new UnauthorizedError('Invalid or expired token')
  }

  try {
    const [user] = await db
      .select({
        id: users.id,
        workspaceId: users.workspaceId,
        role: users.role,
        clerkId: users.clerkId,
      })
      .from(users)
      .where(eq(users.clerkId, clerkId))
      .limit(1)

    if (user) {
      c.set('auth', {
        userId: user.id,
        workspaceId: user.workspaceId,
        role: user.role as UserRole,
        clerkId: user.clerkId,
      })

      db.update(users)
        .set({ lastActiveAt: new Date() })
        .where(eq(users.id, user.id))
        .catch((err) => logger.warn({ err }, 'Failed to update lastActiveAt'))
    } else {
      c.set('auth', {
        userId: '',
        workspaceId: '',
        role: 'owner' as UserRole,
        clerkId,
      })
    }
  } catch (error) {
    logger.error({ err: error }, 'Failed to look up user from DB')
    throw new UnauthorizedError('Failed to load user session')
  }

  await next()
})

export const requireOnboarded = createMiddleware(async (c, next) => {
  const auth = c.get('auth')
  if (!auth?.workspaceId) {
    throw new UnauthorizedError('Please complete onboarding first')
  }
  await next()
})

export function requireRole(...allowed: UserRole[]) {
  return createMiddleware(async (c, next) => {
    const auth = c.get('auth')
    if (!allowed.includes(auth.role)) {
      throw new UnauthorizedError(`Requires role: ${allowed.join(' or ')}`)
    }
    await next()
  })
}

export { clerk }