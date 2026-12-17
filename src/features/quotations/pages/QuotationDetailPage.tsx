import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, FileText, Pencil, Trash2 } from 'lucide-react'
import { AppLayout } from '@/app/layouts/AppLayout'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/Modal'
import { ErrorState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { AccessDenied } from '@/components/common/PermissionGate'
import { useToast } from '@/app/providers/ToastProvider'
import { usePermission } from '@/hooks/usePermission'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useDeleteQuotation, useQuotation } from '../hooks/useQuotations'
import { QuotationFormModal } from '../components/QuotationFormModal'

export function QuotationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { success, error } = useToast()
  const { data: quotation, isLoading, isError, refetch } = useQuotation(id!)
  const deleteMutation = useDeleteQuotation()
  const canView = usePermission('quotations_view')
  const canEdit = usePermission('quotations_edit')
  const canDelete = usePermission('quotations_delete')
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  async function handleDelete() {
    if (!quotation) return
    try {
      await deleteMutation.mutateAsync(quotation.id)
      success('Quotation deleted')
      navigate('/quotations')
    } catch {
      error('Delete failed')
    }
  }

  if (!canView) return (
    <AppLayout title="Quotation">
      <div className="p-4 sm:p-6"><AccessDenied message="Quotations are available to Owners and Admins only." /></div>
    </AppLayout>
  )

  if (isLoading) return (
    <AppLayout title="Quotation">
      <div className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </AppLayout>
  )

  if (isError || !quotation) return (
    <AppLayout title="Quotation">
      <div className="p-4 sm:p-6"><ErrorState onRetry={refetch} /></div>
    </AppLayout>
  )

  return (
    <AppLayout title={quotation.number}>
      <div className="mx-auto max-w-5xl space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/quotations')} leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Quotations
          </Button>
          <div className="flex items-center gap-2">
            {canEdit && <Button variant="outline" size="sm" onClick={() => setEditOpen(true)} leftIcon={<Pencil className="h-3.5 w-3.5" />}>Edit</Button>}
            {canDelete && <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)} leftIcon={<Trash2 className="h-3.5 w-3.5" />}>Delete</Button>}
          </div>
        </div>

        <Card padding="lg">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-100 bg-violet-50 text-violet-600">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-neutral-900">{quotation.number}</h1>
                  <StatusBadge status={quotation.status} />
                </div>
                <p className="mt-1 text-sm text-neutral-600">{quotation.customerName}</p>
                <p className="mt-1 text-xs text-neutral-400">Created {formatDate(quotation.createdAt)}</p>
              </div>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">Quotation total</p>
              <p className="mt-1 text-2xl font-bold text-neutral-900">{formatCurrency(quotation.total)}</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-sm text-neutral-600"><CalendarDays className="h-4 w-4 text-neutral-400" /><span>Valid until {formatDate(quotation.validUntil)}</span></div>
            <div className="text-sm text-neutral-600">Tax rate <span className="ml-1 font-semibold text-neutral-900">{quotation.taxRate}%</span></div>
          </div>
        </Card>

        <Card padding="none" className="overflow-hidden">
          <CardHeader className="px-5 pt-5"><CardTitle>Line items</CardTitle></CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-sm">
              <thead className="bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                <tr>
                  <th className="px-5 py-3 text-left">Description</th>
                  <th className="px-4 py-3 text-right">Qty</th>
                  <th className="px-4 py-3 text-right">Unit price</th>
                  <th className="px-4 py-3 text-right">Discount</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {quotation.lineItems.map(item => (
                  <tr key={item.id}>
                    <td className="px-5 py-3.5 font-medium text-neutral-800">{item.description}</td>
                    <td className="px-4 py-3.5 text-right text-neutral-600">{item.quantity}</td>
                    <td className="px-4 py-3.5 text-right text-neutral-600">{formatCurrency(item.unitPrice)}</td>
                    <td className="px-4 py-3.5 text-right text-neutral-600">{item.discount}%</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-neutral-900">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ml-auto w-full max-w-sm space-y-2 border-t border-neutral-100 p-5 text-sm">
            <div className="flex justify-between text-neutral-600"><span>Subtotal</span><span>{formatCurrency(quotation.subtotal)}</span></div>
            <div className="flex justify-between text-neutral-600"><span>Discount</span><span>−{formatCurrency(quotation.discountTotal)}</span></div>
            <div className="flex justify-between text-neutral-600"><span>Tax ({quotation.taxRate}%)</span><span>{formatCurrency(quotation.taxAmount)}</span></div>
            <div className="flex justify-between border-t border-neutral-200 pt-2 font-bold text-neutral-900"><span>Total</span><span>{formatCurrency(quotation.total)}</span></div>
          </div>
        </Card>

        <Card>
          <CardHeader><CardTitle>Notes and terms</CardTitle></CardHeader>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-600">{quotation.notes || 'No notes added.'}</p>
        </Card>
      </div>

      {editOpen && <QuotationFormModal open onClose={() => setEditOpen(false)} defaultValues={quotation} />}
      <ConfirmDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Quotation" description={`Delete ${quotation.number}? This cannot be undone.`} confirmLabel="Delete" loading={deleteMutation.isPending} />
    </AppLayout>
  )
}
