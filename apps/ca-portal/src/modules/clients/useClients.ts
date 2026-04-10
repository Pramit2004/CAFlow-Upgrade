import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { clientsApi, type ClientsListParams } from './clientsApi'
import type { CreateClientInput, UpdateClientInput } from '@caflow/types'

export function useClients(params: ClientsListParams = {}) {
  return useQuery({
    queryKey: ['clients', params],
    queryFn: () => clientsApi.list(params),
    placeholderData: (prev) => prev,
  })
}

export function useClient(id: string | undefined) {
  return useQuery({
    queryKey: ['clients', id],
    queryFn: () => clientsApi.get(id!),
    enabled: !!id,
  })
}

export function useCreateClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateClientInput) => clientsApi.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['clients'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Client created')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message ?? 'Failed to create client')
    },
  })
}

export function useUpdateClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateClientInput }) =>
      clientsApi.update(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['clients'] })
      toast.success('Client updated')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message ?? 'Failed to update client')
    },
  })
}

export function useDeleteClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => clientsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['clients'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Client deleted')
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message ?? 'Failed to delete client')
    },
  })
}
