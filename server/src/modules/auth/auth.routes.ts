import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '../../config/db.js'
import { users, workspaces } from '../../db/schema/index.js'
import { requireAuth, clerk } from '../../middleware/auth.js'
import { ok } from '../../lib/response.js'
import { NotFoundError, ValidationError } from '../../lib/errors.js'
import { logger } from '../../lib/logger.js'

export const authRoutes = new Hono()

// ─── Onboarding schema ────────────────────────────────────────────────────
const onboardingSchema = z.object({
  firmName: z.string().min(1, 'Firm name is required').max(255),
  name: z.string().min(1, 'Your name is required').max(255),
  icaiNumber: z.string().max(20).optional(),
  gstin: z.string().max(20).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  phone: z.string().max(20).optional(),
  defaultLang: z.enum(['en', 'hi', 'gu']).optional().default('en'),
})

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/auth/me
// Returns the current user + workspace, or { needsOnboarding: true }
// ═══════════════════════════════════════════════════════════════════════════
authRoutes.get('/me', requireAuth, async (c) => {
  const auth = c.get('auth')

  // No internal user yet → needs onboarding
  if (!auth.userId) {
    return ok(c, {
      user: null,
      workspace: null,
      needsOnboarding: true,
    })
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, auth.userId))
    .limit(1)

  if (!user) {
    throw new NotFoundError('User')
  }

  const [workspace] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, auth.workspaceId))
    .limit(1)

  return ok(c, {
    user: {
      id: user.id,
      workspaceId: user.workspaceId,
      clerkId: user.clerkId,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
    },
    workspace: workspace
      ? {
          id: workspace.id,
          name: workspace.name,
          slug: workspace.slug,
          plan: workspace.plan,
          planStatus: workspace.planStatus,
          trialEndsAt: workspace.trialEndsAt?.toISOString() ?? null,
          icaiNumber: workspace.icaiNumber,
          gstin: workspace.gstin,
          address: workspace.address,
          city: workspace.city,
          state: workspace.state,
          pincode: workspace.pincode,
          phone: workspace.phone,
          email: workspace.email,
          logoUrl: workspace.logoUrl,
          defaultLang: workspace.defaultLang,
          createdAt: workspace.createdAt.toISOString(),
        }
      : null,
    needsOnboarding: false,
  })
})

// ═══════════════════════════════════════════════════════════════════════════
// POST /api/auth/onboarding
// Creates a workspace + user record for a freshly-signed-up Clerk user
// ═══════════════════════════════════════════════════════════════════════════
authRoutes.post(
  '/onboarding',
  requireAuth,
  zValidator('json', onboardingSchema, (result, c) => {
    if (!result.success) {
      const firstError = result.error.errors[0]
      return c.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: firstError?.message ?? 'Invalid input',
          },
        },
        400,
      )
    }
  }),
  async (c) => {
    const auth = c.get('auth')
    const input = c.req.valid('json')

    if (!auth.clerkId) {
      throw new ValidationError('Missing Clerk session')
    }

    // Check if user already onboarded
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.clerkId, auth.clerkId))
      .limit(1)

    if (existing) {
      throw new ValidationError('Account already exists. Please refresh and sign in.')
    }

    // Get email + phone from Clerk
    let clerkUser
    try {
      clerkUser = await clerk.users.getUser(auth.clerkId)
    } catch (err) {
      logger.error({ err, clerkId: auth.clerkId }, 'Failed to fetch Clerk user')
      throw new ValidationError('Failed to load user data from Clerk')
    }

    const email = clerkUser.primaryEmailAddress?.emailAddress
    if (!email) {
      throw new ValidationError('Email is required. Please add an email to your Clerk account.')
    }

    const phoneFromClerk = clerkUser.primaryPhoneNumber?.phoneNumber

    // Generate unique slug
    const baseSlug = input.firmName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'workspace'
    const slug = `${baseSlug}-${Date.now().toString(36)}`

    try {
      // Create workspace
      const [workspace] = await db
        .insert(workspaces)
        .values({
          name: input.firmName,
          slug,
          icaiNumber: input.icaiNumber ?? null,
          gstin: input.gstin ?? null,
          city: input.city ?? null,
          state: input.state ?? null,
          phone: input.phone ?? phoneFromClerk ?? null,
          email,
          defaultLang: input.defaultLang ?? 'en',
          plan: 'starter',
          planStatus: 'trialing',
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        })
        .returning()

      // Create user as workspace owner
      const [user] = await db
        .insert(users)
        .values({
          workspaceId: workspace.id,
          clerkId: auth.clerkId,
          name: input.name,
          email,
          phone: input.phone ?? phoneFromClerk ?? null,
          role: 'owner',
        })
        .returning()

      logger.info({ userId: user.id, workspaceId: workspace.id }, 'Onboarding complete')

      return ok(
        c,
        {
          user: {
            id: user.id,
            workspaceId: user.workspaceId,
            clerkId: user.clerkId,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            isActive: user.isActive,
          },
          workspace: {
            id: workspace.id,
            name: workspace.name,
            slug: workspace.slug,
            plan: workspace.plan,
            planStatus: workspace.planStatus,
            trialEndsAt: workspace.trialEndsAt?.toISOString() ?? null,
            icaiNumber: workspace.icaiNumber,
            gstin: workspace.gstin,
            address: workspace.address,
            city: workspace.city,
            state: workspace.state,
            pincode: workspace.pincode,
            phone: workspace.phone,
            email: workspace.email,
            logoUrl: workspace.logoUrl,
            defaultLang: workspace.defaultLang,
            createdAt: workspace.createdAt.toISOString(),
          },
        },
        201,
      )
    } catch (err) {
      logger.error({ err }, 'Failed to create workspace + user')
      throw new ValidationError('Failed to create workspace. Please try again.')
    }
  },
)
