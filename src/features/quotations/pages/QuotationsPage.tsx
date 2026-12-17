import { useState, useMemo } from 'react'
import { Plus, MoreHorizontal, Pencil, Trash2, Eye, FileText } from 'lucide-react'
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
import { useQuotations, useDeleteQuotation } from '../hooks/useQuotations'
import { useToast } from '@/app/providers/ToastProvider'
import { usePermission } from '@/hooks/usePermission'
import { AccessDenied } from '@/components/common/PermissionGate'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Quotation } from '../types'
import { QuotationFormModal } from '../components/QuotationFormModal'

const PAGE_SIZE = 8

export function QuotationsPage() {
  const navigate = useNavigate()
  const { success, error } = useToast()
  const { data: quotations = [], isLoading, isError, refetch } = useQuotations()
  const deleteMutation = useDeleteQuotation()

  const canView = usePermission('quotations_view')
  const canCreate = usePermission('quotations_create')
  const canEdit = usePermission('quotations_edit')
  const canDelete = usePermission('quotations_delete')

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [editQuotation, setEditQuotation] = useState<Quotation | null>(null)
  const [deleteQuotation, setDeleteQuotation] = useState<Quotation | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return quotations.filter(qt =>
      qt.number.toLowerCase().includes(q) || qt.customerName.toLowerCase().includes(q)
    )
  }, [quotations, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  async function handleDelete() {
    if (!deleteQuotation) return
    try {
      await deleteMutation.mutateAsync(deleteQuotation.id)
      setDeleteQuotation(null)
      success('Quotation deleted')
    } catch {
      error('Delete failed')
    }
  }

  if (!canView) {
    return (
      <AppLayout title="Quotations">
        <div className="p-4 sm:p-6">
          <AccessDenied message="Quotations are available to Owners and Admins only." />
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Quotations">
      <div className="mx-auto max-w-7xl p-4 sm:p-6">
        <PageHeader
          title="Quotations"
          description={`${quotations.length} total quotations`}
          action={canCreate ? <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />New Quotation</Button> : undefined}
        />

        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-card">
          <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center">
            <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }} placeholder="Search quotations…" className="w-full sm:max-w-xs" />
          </div>

          {isLoading ? (
            <div className="p-4"><TableSkeleton rows={5} cols={5} /></div>
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : paginated.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-12 w-12" />}
              title="No quotations found"
              description={search ? 'Try a different quotation number or customer name.' : 'Create a quotation to share a clear estimate with your customer.'}
              action={canCreate ? <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />New Quotation</Button> : undefined}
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
                      <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500 lg:table-cell">Valid Until</th>
                      <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500 xl:table-cell">Created</th>
                      <th className="px-4 py-3 w-10" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {paginated.map(qt => (
                      <tr key={qt.id} className="table-row-hover transition-colors">
                        <td className="px-4 py-3.5"><Link to={`/quotations/${qt.id}`} className="font-mono text-xs font-semibold text-brand-700 hover:text-brand-800 hover:underline">{qt.number}</Link></td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={qt.customerName} size="xs" />
                            <span className="font-medium text-neutral-900">{qt.customerName}</span>
                          </div>
                        </td>
                        <td className="hidden px-4 py-3.5 md:table-cell"><StatusBadge status={qt.status} /></td>
                        <td className="hidden px-4 py-3.5 font-semibold text-neutral-900 lg:table-cell">{formatCurrency(qt.total)}</td>
                        <td className="hidden px-4 py-3.5 text-neutral-500 lg:table-cell">{formatDate(qt.validUntil)}</td>
                        <td className="hidden px-4 py-3.5 text-neutral-500 xl:table-cell">{formatDate(qt.createdAt)}</td>
                        <td className="px-4 py-3.5">
                          <DropdownMenu
                            trigger={<button aria-label={`Actions for ${qt.number}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"><MoreHorizontal className="h-4 w-4" /></button>}
                            items={[
                              { label: 'View', icon: <Eye className="h-4 w-4" />, onClick: () => navigate(`/quotations/${qt.id}`) },
                              ...(canEdit ? [{ label: 'Edit', icon: <Pencil className="h-4 w-4" />, onClick: () => setEditQuotation(qt) }] : []),
                              ...(canDelete ? [{ label: 'Delete', icon: <Trash2 className="h-4 w-4" />, onClick: () => setDeleteQuotation(qt), variant: 'danger' as const }] : []),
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

      {canCreate && createOpen && <QuotationFormModal open onClose={() => setCreateOpen(false)} />}
      {canEdit && editQuotation && <QuotationFormModal open onClose={() => setEditQuotation(null)} defaultValues={editQuotation} />}
      <ConfirmDialog
        open={!!deleteQuotation}
        onClose={() => setDeleteQuotation(null)}
        onConfirm={handleDelete}
        title="Delete Quotation"
        description={`Delete ${deleteQuotation?.number}?`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </AppLayout>
  )
}
