import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Pencil, Receipt, Trash2 } from 'lucide-react'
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
import { useDeleteInvoice, useInvoice } from '../hooks/useInvoices'
import { InvoiceFormModal } from '../components/InvoiceFormModal'

export function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { success, error } = useToast()
  const { data: invoice, isLoading, isError, refetch } = useInvoice(id!)
  const deleteMutation = useDeleteInvoice()
  const canView = usePermission('invoices_view')
  const canEdit = usePermission('invoices_edit')
  const canDelete = usePermission('invoices_delete')
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  async function handleDelete() {
    if (!invoice) return
    try {
      await deleteMutation.mutateAsync(invoice.id)
      success('Invoice deleted')
      navigate('/invoices')
    } catch {
      error('Delete failed')
    }
  }

  if (!canView) return (
    <AppLayout title="Invoice">
      <div className="p-4 sm:p-6"><AccessDenied message="Invoices are available to Owners and Admins only." /></div>
    </AppLayout>
  )

  if (isLoading) return (
    <AppLayout title="Invoice">
      <div className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </AppLayout>
  )

  if (isError || !invoice) return (
    <AppLayout title="Invoice">
      <div className="p-4 sm:p-6"><ErrorState onRetry={refetch} /></div>
    </AppLayout>
  )

  return (
    <AppLayout title={invoice.number}>
      <div className="mx-auto max-w-5xl space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/invoices')} leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Invoices
          </Button>
          <div className="flex items-center gap-2">
            {canEdit && <Button variant="outline" size="sm" onClick={() => setEditOpen(true)} leftIcon={<Pencil className="h-3.5 w-3.5" />}>Edit</Button>}
            {canDelete && <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)} leftIcon={<Trash2 className="h-3.5 w-3.5" />}>Delete</Button>}
          </div>
        </div>

        <Card padding="lg">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-100 bg-brand-50 text-brand-600">
                <Receipt className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-neutral-900">{invoice.number}</h1>
                  <StatusBadge status={invoice.status} />
                </div>
                <p className="mt-1 text-sm text-neutral-600">{invoice.customerName}</p>
                <p className="mt-1 text-xs text-neutral-400">Created {formatDate(invoice.createdAt)}</p>
              </div>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">Amount due</p>
              <p className="mt-1 text-2xl font-bold text-neutral-900">{formatCurrency(invoice.amountDue)}</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-3">
            <div className="flex items-center gap-2 text-sm text-neutral-600"><CalendarDays className="h-4 w-4 text-neutral-400" /><span>Due {formatDate(invoice.dueDate)}</span></div>
            <div className="text-sm text-neutral-600">Total <span className="ml-1 font-semibold text-neutral-900">{formatCurrency(invoice.total)}</span></div>
            <div className="text-sm text-neutral-600">Paid <span className="ml-1 font-semibold text-success-700">{formatCurrency(invoice.amountPaid)}</span></div>
          </div>
        </Card>

        <Card padding="none" className="overflow-hidden">
          <CardHeader className="px-5 pt-5">
            <CardTitle>Line items</CardTitle>
          </CardHeader>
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
                {invoice.lineItems.map(item => (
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
            <div className="flex justify-between text-neutral-600"><span>Subtotal</span><span>{formatCurrency(invoice.subtotal)}</span></div>
            <div className="flex justify-between text-neutral-600"><span>Discount</span><span>−{formatCurrency(invoice.discountTotal)}</span></div>
            <div className="flex justify-between text-neutral-600"><span>Tax ({invoice.taxRate}%)</span><span>{formatCurrency(invoice.taxAmount)}</span></div>
            <div className="flex justify-between border-t border-neutral-200 pt-2 font-bold text-neutral-900"><span>Total</span><span>{formatCurrency(invoice.total)}</span></div>
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Payments</CardTitle></CardHeader>
            {invoice.payments.length ? (
              <div className="space-y-3">
                {invoice.payments.map(payment => (
                  <div key={payment.id} className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-3 last:border-0 last:pb-0">
                    <div><p className="text-sm font-medium text-neutral-800">{payment.method}</p><p className="mt-0.5 text-xs text-neutral-500">{formatDate(payment.date)}{payment.note ? ` · ${payment.note}` : ''}</p></div>
                    <p className="shrink-0 text-sm font-semibold text-success-700">{formatCurrency(payment.amount)}</p>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-neutral-500">No payments recorded yet.</p>}
          </Card>
          <Card>
            <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-600">{invoice.notes || 'No notes added.'}</p>
          </Card>
        </div>
      </div>

      {editOpen && <InvoiceFormModal open onClose={() => setEditOpen(false)} defaultValues={invoice} />}
      <ConfirmDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Invoice" description={`Delete ${invoice.number}? This cannot be undone.`} confirmLabel="Delete" loading={deleteMutation.isPending} />
    </AppLayout>
  )
}
