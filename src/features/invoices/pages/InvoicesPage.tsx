import { useState, useMemo } from 'react'
import { Plus, MoreHorizontal, Pencil, Trash2, Eye, Receipt } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AppLayout } from '@/app/layouts/AppLayout'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { SearchInput } from '@/components/ui/SearchInput'
import { StatusBadge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/Modal'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { InvoiceFormModal } from '../components/InvoiceFormModal'
import { useInvoices, useDeleteInvoice } from '../hooks/useInvoices'
import { useToast } from '@/app/providers/ToastProvider'
import { usePermission } from '@/hooks/usePermission'
import { AccessDenied } from '@/components/common/PermissionGate'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Invoice } from '../types'

const PAGE_SIZE = 8

export function InvoicesPage() {
  const navigate = useNavigate()
  const { success, error } = useToast()
  const { data: invoices = [], isLoading, isError, refetch } = useInvoices()
  const deleteMutation = useDeleteInvoice()

  const canView = usePermission('invoices_view')
  const canCreate = usePermission('invoices_create')
  const canEdit = usePermission('invoices_edit')
  const canDelete = usePermission('invoices_delete')

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [editInvoice, setEditInvoice] = useState<Invoice | null>(null)
  const [deleteInvoice, setDeleteInvoice] = useState<Invoice | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return invoices.filter(inv =>
      inv.number.toLowerCase().includes(q) || inv.customerName.toLowerCase().includes(q)
    )
  }, [invoices, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  async function handleDelete() {
    if (!deleteInvoice) return
    try {
      await deleteMutation.mutateAsync(deleteInvoice.id)
      setDeleteInvoice(null)
      success('Invoice deleted')
    } catch {
      error('Delete failed')
    }
  }

  if (!canView) {
    return (
      <AppLayout title="Invoices">
        <div className="p-4 sm:p-6"><AccessDenied message="Invoices are available to Owners and Admins only." /></div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Invoices">
      <div className="mx-auto max-w-7xl p-4 sm:p-6">
        <PageHeader
          title="Invoices"
          description={`${invoices.length} total invoices`}
          action={canCreate ? <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />New Invoice</Button> : undefined}
        />

        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-card">
          <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center">
            <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }} placeholder="Search invoices…" className="w-full sm:max-w-xs" />
          </div>

          {isLoading ? (
            <div className="p-4"><TableSkeleton rows={5} cols={6} /></div>
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : paginated.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-12 w-12" />}
              title="No invoices found"
              description={search ? 'Try a different invoice number or customer name.' : 'Create your first invoice to track billing and payments.'}
              action={canCreate ? <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />New Invoice</Button> : undefined}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-neutral-50/70">
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">Number</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">Customer</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500 md:table-cell">Status</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500 lg:table-cell">Total</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500 lg:table-cell">Amount Due</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500 xl:table-cell">Due Date</th>
                      <th className="px-4 py-3 w-10" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {paginated.map(inv => (
                      <tr key={inv.id} className="table-row-hover transition-colors">
                        <td className="px-4 py-3.5"><Link to={`/invoices/${inv.id}`} className="font-mono text-xs font-semibold text-brand-700 hover:text-brand-800 hover:underline">{inv.number}</Link></td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={inv.customerName} size="xs" />
                            <span className="font-medium text-neutral-900">{inv.customerName}</span>
                          </div>
                        </td>
                        <td className="hidden px-4 py-3.5 md:table-cell"><StatusBadge status={inv.status} /></td>
                        <td className="hidden px-4 py-3.5 font-semibold text-neutral-900 lg:table-cell">{formatCurrency(inv.total)}</td>
                        <td className="hidden px-4 py-3.5 lg:table-cell">
                          <span className={inv.amountDue > 0 ? 'font-medium text-danger-600' : 'font-medium text-success-700'}>
                            {formatCurrency(inv.amountDue)}
                          </span>
                        </td>
                        <td className="hidden px-4 py-3.5 text-neutral-500 xl:table-cell">{formatDate(inv.dueDate)}</td>
                        <td className="px-4 py-3.5">
                          <DropdownMenu
                            trigger={<button aria-label={`Actions for ${inv.number}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"><MoreHorizontal className="h-4 w-4" /></button>}
                            items={[
                              { label: 'View', icon: <Eye className="h-4 w-4" />, onClick: () => navigate(`/invoices/${inv.id}`) },
                              ...(canEdit ? [{ label: 'Edit', icon: <Pencil className="h-4 w-4" />, onClick: () => setEditInvoice(inv) }] : []),
                              ...(canDelete ? [{ label: 'Delete', icon: <Trash2 className="h-4 w-4" />, onClick: () => setDeleteInvoice(inv), variant: 'danger' as const }] : []),
                            ]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 border-t border-neutral-100">
                <Pagination page={page} totalPages={totalPages} total={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
              </div>
            </>
          )}
        </div>
      </div>

      {canCreate && createOpen && <InvoiceFormModal open onClose={() => setCreateOpen(false)} />}
      {canEdit && editInvoice && <InvoiceFormModal open onClose={() => setEditInvoice(null)} defaultValues={editInvoice} />}
      <ConfirmDialog
        open={!!deleteInvoice}
        onClose={() => setDeleteInvoice(null)}
        onConfirm={handleDelete}
        title="Delete Invoice"
        description={`Delete ${deleteInvoice?.number}?`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </AppLayout>
  )
}
