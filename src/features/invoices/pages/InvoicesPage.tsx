import { useState, useMemo } from 'react'
import { Plus, MoreHorizontal, Pencil, Trash2, Eye, Receipt } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AppLayout } from '@/app/layouts/AppLayout'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/Button'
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
        <div className="p-6"><AccessDenied message="Invoices are available to Owners and Admins only." /></div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Invoices">
      <div className="p-6 max-w-7xl mx-auto">
        <PageHeader
          title="Invoices"
          description={`${invoices.length} total invoices`}
          action={canCreate ? <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />New Invoice</Button> : undefined}
        />

        <div className="bg-white rounded-lg border border-neutral-200 shadow-sm">
          <div className="flex items-center gap-3 p-4 border-b border-neutral-100">
            <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }} placeholder="Search invoices…" className="w-64" />
          </div>

          {isLoading ? (
            <div className="p-4"><TableSkeleton rows={5} cols={6} /></div>
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : paginated.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-12 w-12" />}
              title="No invoices found"
              action={canCreate ? <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />New Invoice</Button> : undefined}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-neutral-50">
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide">Number</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide">Customer</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden md:table-cell">Status</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden lg:table-cell">Total</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden lg:table-cell">Amount Due</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden xl:table-cell">Due Date</th>
                      <th className="px-4 py-3 w-10" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {paginated.map(inv => (
                      <tr key={inv.id} className="hover:bg-neutral-50 transition-colors cursor-pointer" onClick={() => navigate(`/invoices/${inv.id}`)}>
                        <td className="px-4 py-3 font-mono text-xs font-medium text-neutral-700">{inv.number}</td>
                        <td className="px-4 py-3 font-medium text-neutral-900">{inv.customerName}</td>
                        <td className="px-4 py-3 hidden md:table-cell"><StatusBadge status={inv.status} /></td>
                        <td className="px-4 py-3 font-semibold text-neutral-900 hidden lg:table-cell">{formatCurrency(inv.total)}</td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className={inv.amountDue > 0 ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
                            {formatCurrency(inv.amountDue)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-neutral-500 hidden xl:table-cell">{formatDate(inv.dueDate)}</td>
                        <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                          <DropdownMenu
                            trigger={<button className="h-7 w-7 rounded flex items-center justify-center text-neutral-400 hover:bg-neutral-100"><MoreHorizontal className="h-4 w-4" /></button>}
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

      {canCreate && <InvoiceFormModal open={createOpen} onClose={() => setCreateOpen(false)} />}
      {canEdit && <InvoiceFormModal open={!!editInvoice} onClose={() => setEditInvoice(null)} defaultValues={editInvoice ?? undefined} />}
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
