// ═══════════════════════════════════════════════════════════════════════════
// @caflow/types — Shared type contracts
// ═══════════════════════════════════════════════════════════════════════════

// ─── Enums ────────────────────────────────────────────────────────────────
export type WorkspacePlan = 'starter' | 'growth' | 'pro'
export type PlanStatus = 'trialing' | 'active' | 'past_due' | 'cancelled'
export type UserRole = 'owner' | 'manager' | 'staff'
export type EntityType = 'individual' | 'huf' | 'partnership' | 'llp' | 'pvt_ltd' | 'public_ltd' | 'trust' | 'other'
export type PreferredLang = 'en' | 'hi' | 'gu'
export type ServiceType = 'itr' | 'gst' | 'tds' | 'roc' | 'audit' | 'other'
export type CaseStatus = 'documents_pending' | 'docs_received' | 'under_preparation' | 'filed' | 'complete'
export type DocStatus = 'pending' | 'received' | 'accepted' | 'rejected' | 'resubmit'
export type DocDirection = 'inbound' | 'outbound'
export type TaskStatus = 'todo' | 'done'
export type TaskType = 'todo' | 'call_client' | 'internal_review' | 'waiting_client' | 'waiting_govt'
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'cancelled'
export type TokenPurpose = 'upload' | 'download' | 'onboarding'
export type NotificationType = 'doc_uploaded' | 'doc_verified' | 'doc_rejected' | 'case_status' | 'deadline' | 'payment' | 'system'

// ─── Entities ─────────────────────────────────────────────────────────────
export interface Workspace {
  id: string
  name: string
  slug: string
  plan: WorkspacePlan
  planStatus: PlanStatus
  trialEndsAt: string | null
  icaiNumber: string | null
  gstin: string | null
  address: string | null
  city: string | null
  state: string | null
  pincode: string | null
  phone: string | null
  email: string | null
  logoUrl: string | null
  defaultLang: PreferredLang
  createdAt: string
}

export interface User {
  id: string
  workspaceId: string
  clerkId: string
  name: string
  email: string
  phone: string | null
  role: UserRole
  isActive: boolean
}

export interface Client {
  id: string
  workspaceId: string
  name: string
  phone: string | null
  email: string | null
  pan: string | null
  aadhaarLast4: string | null
  gstin: string | null
  entityType: EntityType
  businessName: string | null
  preferredLang: PreferredLang
  address: string | null
  city: string | null
  state: string | null
  dob: string | null
  assignedTo: string | null
  tags: string[]
  notes: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Case {
  id: string
  workspaceId: string
  clientId: string
  title: string
  serviceType: ServiceType
  financialYear: string | null
  status: CaseStatus
  deadline: string | null
  assignedTo: string | null
  feeQuoted: number
  feeReceived: number
  notes: string | null
  createdAt: string
  updatedAt: string
}

export interface CaseDocument {
  id: string
  caseId: string
  workspaceId: string
  label: string
  status: DocStatus
  direction: DocDirection
  fileKey: string | null
  fileName: string | null
  fileSize: number | null
  mimeType: string | null
  rejectionReason: string | null
  uploadedBy: string | null
  verifiedBy: string | null
  uploadedAt: string | null
  verifiedAt: string | null
  createdAt: string
}

export interface Task {
  id: string
  workspaceId: string
  caseId: string | null
  title: string
  type: TaskType
  status: TaskStatus
  assignedTo: string | null
  dueDate: string | null
  completedAt: string | null
  createdAt: string
}

export interface Invoice {
  id: string
  workspaceId: string
  caseId: string | null
  clientId: string
  invoiceNumber: string
  amount: number
  gstAmount: number
  totalAmount: number
  status: InvoiceStatus
  description: string | null
  razorpayLink: string | null
  paidAt: string | null
  dueDate: string | null
  createdAt: string
}

export interface Notification {
  id: string
  workspaceId: string
  userId: string
  type: NotificationType
  title: string
  body: string | null
  isRead: boolean
  link: string | null
  createdAt: string
}

// ─── API Response Wrappers ────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean
  data: T
}

export interface ApiError {
  success: false
  error: {
    code: string
    message: string
  }
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

// ─── Auth ─────────────────────────────────────────────────────────────────
export interface OnboardingInput {
  firmName: string
  name: string
  icaiNumber?: string
  gstin?: string
  city?: string
  state?: string
  phone?: string
  defaultLang?: PreferredLang
}

export interface OnboardingResponse {
  user: User
  workspace: Workspace
}

export interface MeResponse {
  user: User
  workspace: Workspace
}

// ─── Dashboard ────────────────────────────────────────────────────────────
export interface DashboardStats {
  totalClients: number
  activeCases: number
  pendingDocs: number
  overdueCases: number
  newClientsThisMonth: number
}

export interface DashboardFees {
  totalBilled: number
  totalReceived: number
  outstanding: number
  collectionRate: number
}

export interface UpcomingDeadline {
  id: string
  title: string
  serviceType: ServiceType
  status: CaseStatus
  deadline: string
  clientName: string
  daysLeft: number
}

export interface DashboardData {
  stats: DashboardStats
  fees: DashboardFees
  upcomingDeadlines: UpcomingDeadline[]
  myTasks: Task[]
}

// ─── Client mutations ─────────────────────────────────────────────────────
export interface CreateClientInput {
  name: string
  phone?: string
  email?: string
  pan?: string
  entityType?: EntityType
  businessName?: string
  preferredLang?: PreferredLang
  city?: string
  state?: string
  assignedTo?: string
  tags?: string[]
}

export interface UpdateClientInput extends Partial<CreateClientInput> {
  aadhaarLast4?: string
  gstin?: string
  address?: string
  dob?: string
  notes?: string
}

// ─── Case mutations ───────────────────────────────────────────────────────
export interface CreateCaseInput {
  clientId: string
  serviceType: ServiceType
  financialYear?: string
  title?: string
  deadline?: string
  assignedTo?: string
  feeQuoted?: number
  checklist?: string[]
}

export interface UpdateCaseInput {
  title?: string
  status?: CaseStatus
  deadline?: string
  assignedTo?: string
  feeQuoted?: number
  feeReceived?: number
  notes?: string
}

// ─── Task mutations ───────────────────────────────────────────────────────
export interface CreateTaskInput {
  caseId?: string
  title: string
  type?: TaskType
  assignedTo?: string
  dueDate?: string
}

export interface UpdateTaskInput {
  title?: string
  type?: TaskType
  status?: TaskStatus
  assignedTo?: string
  dueDate?: string
}

// ─── Document mutations ───────────────────────────────────────────────────
export interface RequestUploadUrlInput {
  caseId: string
  fileName: string
  mimeType: string
  fileSize: number
  label: string
  direction?: DocDirection
}

export interface VerifyDocumentInput {
  status: 'accepted' | 'rejected' | 'resubmit'
  rejectionReason?: string
}

// ─── Case Templates ───────────────────────────────────────────────────────
export interface CaseTemplate {
  serviceType: ServiceType
  label: string
  defaultChecklist: string[]
  defaultDeadline?: string
}

export const CASE_TEMPLATES: CaseTemplate[] = [
  {
    serviceType: 'itr',
    label: 'Income Tax Return',
    defaultChecklist: [
      'Form 16 / Salary Certificate',
      'Bank Statements (all accounts)',
      'Investment Proofs (80C, 80D)',
      'Rental Income Details',
      'Capital Gains Statement',
      'Previous Year ITR Acknowledgment',
      'Aadhaar Card',
      'PAN Card',
    ],
  },
  {
    serviceType: 'gst',
    label: 'GST Return',
    defaultChecklist: [
      'Sales Invoices',
      'Purchase Invoices',
      'GSTR-2B Download',
      'Bank Statement',
      'E-way Bills (if applicable)',
      'Credit/Debit Notes',
    ],
  },
  {
    serviceType: 'tds',
    label: 'TDS Return',
    defaultChecklist: [
      'TDS Challan Receipts',
      'Salary Register',
      'Vendor Payment Details',
      'Form 26AS',
      'Previous Quarter Return',
    ],
  },
  {
    serviceType: 'roc',
    label: 'ROC Filing',
    defaultChecklist: [
      'Board Resolution',
      'DIN Details',
      'DSC Token',
      'Annual Return Draft',
      'Financial Statements',
      'Auditor Report',
    ],
  },
  {
    serviceType: 'audit',
    label: 'Audit',
    defaultChecklist: [
      'Trial Balance',
      'Bank Statements (all accounts)',
      'Fixed Asset Register',
      'Loan Agreements',
      'Debtors & Creditors List',
      'Stock Statement',
      'Tax Audit Questionnaire',
    ],
  },
  {
    serviceType: 'other',
    label: 'Other Service',
    defaultChecklist: [],
  },
]
