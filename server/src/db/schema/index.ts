import { pgTable, uuid, varchar, text, boolean, date, time, numeric, integer, timestamp, jsonb, pgEnum, uniqueIndex, index } from 'drizzle-orm/pg-core'

// ─── Enums ────────────────────────────────────────────────────────────────
export const workspacePlanEnum = pgEnum('workspace_plan', ['starter', 'growth', 'pro'])
export const planStatusEnum = pgEnum('plan_status', ['trialing', 'active', 'past_due', 'cancelled'])
export const userRoleEnum = pgEnum('user_role', ['owner', 'manager', 'staff'])
export const entityTypeEnum = pgEnum('entity_type', ['individual', 'huf', 'partnership', 'llp', 'pvt_ltd', 'public_ltd', 'trust', 'other'])
export const preferredLangEnum = pgEnum('preferred_lang', ['en', 'hi', 'gu'])
export const serviceTypeEnum = pgEnum('service_type', ['itr', 'gst', 'tds', 'roc', 'audit', 'other'])
export const caseStatusEnum = pgEnum('case_status', ['documents_pending', 'docs_received', 'under_preparation', 'filed', 'complete'])
export const docStatusEnum = pgEnum('doc_status', ['pending', 'received', 'accepted', 'rejected', 'resubmit'])
export const docDirectionEnum = pgEnum('doc_direction', ['inbound', 'outbound'])
export const taskStatusEnum = pgEnum('task_status', ['todo', 'done'])
export const taskTypeEnum = pgEnum('task_type', ['todo', 'call_client', 'internal_review', 'waiting_client', 'waiting_govt'])
export const invoiceStatusEnum = pgEnum('invoice_status', ['draft', 'sent', 'paid', 'cancelled'])
export const tokenPurposeEnum = pgEnum('token_purpose', ['upload', 'download', 'onboarding'])
export const notificationTypeEnum = pgEnum('notification_type', ['doc_uploaded', 'doc_verified', 'doc_rejected', 'case_status', 'deadline', 'payment', 'system'])

// ─── Tables ───────────────────────────────────────────────────────────────
export const workspaces = pgTable('workspaces', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 100 }).unique().notNull(),
  plan: workspacePlanEnum('plan').notNull().default('starter'),
  planStatus: planStatusEnum('plan_status').notNull().default('trialing'),
  trialEndsAt: timestamp('trial_ends_at', { withTimezone: true }),
  icaiNumber: varchar('icai_number', { length: 20 }),
  gstin: varchar('gstin', { length: 20 }),
  address: text('address'),
  city: varchar('city', { length: 100 }),
  state: varchar('state', { length: 100 }),
  pincode: varchar('pincode', { length: 10 }),
  phone: varchar('phone', { length: 20 }),
  email: varchar('email', { length: 255 }),
  logoUrl: text('logo_url'),
  defaultLang: preferredLangEnum('default_lang').notNull().default('en'),
  workingHoursStart: time('working_hours_start').default('09:00'),
  workingHoursEnd: time('working_hours_end').default('18:00'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  clerkId: varchar('clerk_id', { length: 255 }).unique().notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  role: userRoleEnum('role').notNull().default('staff'),
  isActive: boolean('is_active').notNull().default(true),
  lastActiveAt: timestamp('last_active_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  workspaceIdx: index('idx_users_workspace').on(t.workspaceId),
  clerkIdx: index('idx_users_clerk').on(t.clerkId),
}))

export const clients = pgTable('clients', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  email: varchar('email', { length: 255 }),
  pan: varchar('pan', { length: 12 }),
  aadhaarLast4: varchar('aadhaar_last4', { length: 4 }),
  gstin: varchar('gstin', { length: 20 }),
  entityType: entityTypeEnum('entity_type').notNull().default('individual'),
  businessName: varchar('business_name', { length: 255 }),
  preferredLang: preferredLangEnum('preferred_lang').notNull().default('en'),
  address: text('address'),
  city: varchar('city', { length: 100 }),
  state: varchar('state', { length: 100 }),
  dob: date('dob'),
  assignedTo: uuid('assigned_to').references(() => users.id, { onDelete: 'set null' }),
  tags: text('tags').array().default([]),
  notes: text('notes'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  workspaceIdx: index('idx_clients_workspace').on(t.workspaceId),
  assignedIdx: index('idx_clients_assigned').on(t.assignedTo),
  panIdx: index('idx_clients_pan').on(t.workspaceId, t.pan),
}))

export const cases = pgTable('cases', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 500 }).notNull(),
  serviceType: serviceTypeEnum('service_type').notNull(),
  financialYear: varchar('financial_year', { length: 12 }),
  status: caseStatusEnum('status').notNull().default('documents_pending'),
  deadline: date('deadline'),
  assignedTo: uuid('assigned_to').references(() => users.id, { onDelete: 'set null' }),
  feeQuoted: numeric('fee_quoted', { precision: 12, scale: 2 }).default('0'),
  feeReceived: numeric('fee_received', { precision: 12, scale: 2 }).default('0'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  workspaceIdx: index('idx_cases_workspace').on(t.workspaceId),
  clientIdx: index('idx_cases_client').on(t.clientId),
  statusIdx: index('idx_cases_status').on(t.workspaceId, t.status),
  deadlineIdx: index('idx_cases_deadline').on(t.workspaceId, t.deadline),
  assignedIdx: index('idx_cases_assigned').on(t.assignedTo),
}))

export const caseDocuments = pgTable('case_documents', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id').notNull().references(() => cases.id, { onDelete: 'cascade' }),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  label: varchar('label', { length: 255 }).notNull(),
  status: docStatusEnum('status').notNull().default('pending'),
  direction: docDirectionEnum('direction').notNull().default('inbound'),
  fileKey: text('file_key'),
  fileName: varchar('file_name', { length: 500 }),
  fileSize: integer('file_size'),
  mimeType: varchar('mime_type', { length: 100 }),
  rejectionReason: text('rejection_reason'),
  uploadedBy: uuid('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
  verifiedBy: uuid('verified_by').references(() => users.id, { onDelete: 'set null' }),
  uploadedAt: timestamp('uploaded_at', { withTimezone: true }),
  verifiedAt: timestamp('verified_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const tasks = pgTable('tasks', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  caseId: uuid('case_id').references(() => cases.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 500 }).notNull(),
  type: taskTypeEnum('type').notNull().default('todo'),
  status: taskStatusEnum('status').notNull().default('todo'),
  assignedTo: uuid('assigned_to').references(() => users.id, { onDelete: 'set null' }),
  dueDate: date('due_date'),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const invoices = pgTable('invoices', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  caseId: uuid('case_id').references(() => cases.id, { onDelete: 'set null' }),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  invoiceNumber: varchar('invoice_number', { length: 50 }).notNull(),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  gstAmount: numeric('gst_amount', { precision: 12, scale: 2 }).default('0'),
  totalAmount: numeric('total_amount', { precision: 12, scale: 2 }).notNull(),
  status: invoiceStatusEnum('status').notNull().default('draft'),
  description: text('description'),
  razorpayLink: text('razorpay_link'),
  razorpayPaymentId: varchar('razorpay_payment_id', { length: 100 }),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  dueDate: date('due_date'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const clientTokens = pgTable('client_tokens', {
  token: varchar('token', { length: 64 }).primaryKey(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  caseId: uuid('case_id').references(() => cases.id, { onDelete: 'cascade' }),
  purpose: tokenPurposeEnum('purpose').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedCount: integer('used_count').notNull().default(0),
  maxUses: integer('max_uses'),
  isRevoked: boolean('is_revoked').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: notificationTypeEnum('type').notNull(),
  title: varchar('title', { length: 500 }).notNull(),
  body: text('body'),
  isRead: boolean('is_read').notNull().default(false),
  link: text('link'),
  metadata: jsonb('metadata').default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const activityLog = pgTable('activity_log', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  action: varchar('action', { length: 100 }).notNull(),
  entityType: varchar('entity_type', { length: 50 }).notNull(),
  entityId: uuid('entity_id'),
  metadata: jsonb('metadata').default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
