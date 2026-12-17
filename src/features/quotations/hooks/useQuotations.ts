import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { quotationService } from '@/services/quotation.service'
import type { Quotation } from '../types'

const KEY = 'quotations'

export function useQuotations() {
  return useQuery({ queryKey: [KEY], queryFn: () => quotationService.getAll() })
}

export function useQuotation(id: string) {
  return useQuery({ queryKey: [KEY, id], queryFn: () => quotationService.getById(id) })
}

export function useCreateQuotation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Quotation, 'id' | 'number' | 'createdAt' | 'updatedAt'>) => quotationService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useUpdateQuotation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Quotation> }) => quotationService.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useDeleteQuotation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => quotationService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}
