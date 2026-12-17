import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { leadService } from '@/services/lead.service'
import type { Lead } from '../types'

const KEY = 'leads'

export function useLeads() {
  return useQuery({ queryKey: [KEY], queryFn: () => leadService.getAll() })
}

export function useLead(id: string) {
  return useQuery({ queryKey: [KEY, id], queryFn: () => leadService.getById(id) })
}

export function useCreateLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => leadService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useUpdateLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Lead> }) => leadService.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useDeleteLead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => leadService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useUpdateLeadStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Lead['status'] }) => leadService.updateStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}
