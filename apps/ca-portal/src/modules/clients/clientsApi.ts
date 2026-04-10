import { api } from '@/services/api'
import type { Client, CreateClientInput, UpdateClientInput } from '@caflow/types'

export interface ClientWithCases extends Client {
  activeCases: number
}

export interface ClientsListParams {
  page?: number
  pageSize?: number
  search?: string
  entityType?: string
  city?: string
}

export interface ClientsListResponse {
  items: ClientWithCases[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export const clientsApi = {
  list: async (params: ClientsListParams = {}): Promise<ClientsListResponse> => {
    const res = await api.get('/api/clients', { params })
    return res.data.data
  },

  get: async (id: string) => {
    const res = await api.get(`/api/clients/${id}`)
    return res.data.data
  },

  create: async (input: CreateClientInput): Promise<Client> => {
    const res = await api.post('/api/clients', input)
    return res.data.data
  },

  update: async (id: string, input: UpdateClientInput): Promise<Client> => {
    const res = await api.put(`/api/clients/${id}`, input)
    return res.data.data
  },

  delete: async (id: string) => {
    const res = await api.delete(`/api/clients/${id}`)
    return res.data.data
  },
}
