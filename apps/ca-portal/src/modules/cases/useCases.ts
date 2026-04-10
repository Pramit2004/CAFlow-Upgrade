import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/services/api'
import type { Case, CreateCaseInput, UpdateCaseInput, CaseStatus, CaseTemplate } from '@caflow/types'

export interface CaseListItem {
  id: string
  title: string
  serviceType: string
  financialYear: string | null
  status: CaseStatus
  deadline: string | null
  assignedTo: string | null
  feeQuoted: string
  feeReceived: string
  clientId: string
  clientName: string
  createdAt: string
  docsTotal: number
  docsAccepted: number
}

export const casesApi = {
  list: async (params?: { status?: string; clientId?: string }): Promise<CaseListItem[]> => {
    const res = await api.get('/api/cases', { params })
    return res.data.data
  },

  get: async (id: string) => {
    const res = await api.get(`/api/cases/${id}`)
    return res.data.data
  },

  create: async (input: CreateCaseInput): Promise<Case> => {
    const res = await api.post('/api/cases', input)
    return res.data.data
  },

  update: async (id: string, input: UpdateCaseInput): Promise<Case> => {
    const res = await api.put(`/api/cases/${id}`, input)
    return res.data.data
  },

  updateStatus: async (id: string, status: CaseStatus): Promise<Case> => {
    const res = await api.put(`/api/cases/${id}/status`, { status })
    return res.data.data
  },

  delete: async (id: string) => {
    const res = await api.delete(`/api/cases/${id}`)
    return res.data.data
  },

  templates: async (): Promise<CaseTemplate[]> => {
    const res = await api.get('/api/cases/templates')
    return res.data.data
  },
}

// ─── Hooks ────────────────────────────────────────────────────────────────
export function useCases(params?: { status?: string; clientId?: string }) {
  return useQuery({
    queryKey: ['cases', params],
    queryFn: () => casesApi.list(params),
  })
}

export function useCase(id: string | undefined) {
  return useQuery({
    queryKey: ['cases', id],
    queryFn: () => casesApi.get(id!),
    enabled: !!id,
  })
}

export function useCaseTemplates() {
  return useQuery({
    queryKey: ['cases', 'templates'],
    queryFn: casesApi.templates,
    staleTime: Infinity,
  })
}

export function useCreateCase() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCaseInput) => casesApi.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cases'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['clients'] })
      toast.success('Case created with checklist')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message ?? 'Failed to create case')
    },
  })
}

export function useUpdateCaseStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: CaseStatus }) =>
      casesApi.updateStatus(id, status),
    onMutate: async ({ id, status }) => {
      // Optimistic update
      await qc.cancelQueries({ queryKey: ['cases'] })
      const previous = qc.getQueriesData({ queryKey: ['cases'] })
      qc.setQueriesData<CaseListItem[]>({ queryKey: ['cases'] }, (old) => {
        if (!old) return old
        return old.map((c) => (c.id === id ? { ...c, status } : c))
      })
      return { previous }
    },
    onError: (err: any, _vars, ctx) => {
      if (ctx?.previous) {
        ctx.previous.forEach(([key, data]) => qc.setQueryData(key, data))
      }
      toast.error(err.response?.data?.error?.message ?? 'Failed to update status')
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['cases'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
