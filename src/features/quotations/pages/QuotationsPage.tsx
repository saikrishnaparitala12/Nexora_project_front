import { useState, useMemo } from 'react'
import { Plus, MoreHorizontal, Pencil, Trash2, Eye, FileText } from 'lucide-react'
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
        <div className="p-6">
          <AccessDenied message="Quotations are available to Owners and Admins only." />
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Quotations">
      <div className="p-6 max-w-7xl mx-auto">
        <PageHeader
          title="Quotations"
          description={`${quotations.length} total quotations`}
          action={canCreate ? <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />New Quotation</Button> : undefined}
        />

        <div className="bg-white rounded-lg border border-neutral-200 shadow-sm">
          <div className="flex items-center gap-3 p-4 border-b border-neutral-100">
            <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }} placeholder="Search quotations…" className="w-64" />
          </div>

          {isLoading ? (
            <div className="p-4"><TableSkeleton rows={5} cols={5} /></div>
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : paginated.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-12 w-12" />}
              title="No quotations found"
              action={canCreate ? <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />New Quotation</Button> : undefined}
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
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden lg:table-cell">Valid Until</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden xl:table-cell">Created</th>
                      <th className="px-4 py-3 w-10" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {paginated.map(qt => (
                      <tr key={qt.id} className="hover:bg-neutral-50 transition-colors cursor-pointer" onClick={() => navigate(`/quotations/${qt.id}`)}>
                        <td className="px-4 py-3 font-mono text-xs font-medium text-neutral-700">{qt.number}</td>
                        <td className="px-4 py-3 font-medium text-neutral-900">{qt.customerName}</td>
                        <td className="px-4 py-3 hidden md:table-cell"><StatusBadge status={qt.status} /></td>
                        <td className="px-4 py-3 font-semibold text-neutral-900 hidden lg:table-cell">{formatCurrency(qt.total)}</td>
                        <td className="px-4 py-3 text-neutral-500 hidden lg:table-cell">{formatDate(qt.validUntil)}</td>
                        <td className="px-4 py-3 text-neutral-500 hidden xl:table-cell">{formatDate(qt.createdAt)}</td>
                        <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                          <DropdownMenu
                            trigger={<button className="h-7 w-7 rounded flex items-center justify-center text-neutral-400 hover:bg-neutral-100"><MoreHorizontal className="h-4 w-4" /></button>}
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

      {canCreate && <QuotationFormModal open={createOpen} onClose={() => setCreateOpen(false)} />}
      {canEdit && <QuotationFormModal open={!!editQuotation} onClose={() => setEditQuotation(null)} defaultValues={editQuotation ?? undefined} />}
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
