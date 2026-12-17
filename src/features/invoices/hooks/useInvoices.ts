import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { invoiceService } from '@/services/invoice.service'
import type { Invoice } from '../types'

const KEY = 'invoices'

export function useInvoices() {
  return useQuery({ queryKey: [KEY], queryFn: () => invoiceService.getAll() })
}

export function useInvoice(id: string) {
  return useQuery({ queryKey: [KEY, id], queryFn: () => invoiceService.getById(id) })
}

export function useCreateInvoice() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Invoice, 'id' | 'number' | 'createdAt' | 'updatedAt'>) => invoiceService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useUpdateInvoice() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Invoice> }) => invoiceService.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useDeleteInvoice() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => invoiceService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}
