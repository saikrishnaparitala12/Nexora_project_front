import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, MoreHorizontal, Pencil, Trash2, Eye, Users } from 'lucide-react'
import { AppLayout } from '@/app/layouts/AppLayout'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/Button'
import { SearchInput } from '@/components/ui/SearchInput'
import { StatusBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Modal, ConfirmDialog } from '@/components/ui/Modal'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { CustomerForm } from '../components/CustomerForm'
import { useCustomers, useCreateCustomer, useUpdateCustomer, useDeleteCustomer } from '../hooks/useCustomers'
import { useToast } from '@/app/providers/ToastProvider'
import { usePermission } from '@/hooks/usePermission'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Customer } from '../types'
import type { CustomerFormData } from '../schemas'

const PAGE_SIZE = 8

export function CustomersPage() {
  const navigate = useNavigate()
  const { success, error } = useToast()
  const { data: customers = [], isLoading, isError, refetch } = useCustomers()
  const createMutation = useCreateCustomer()
  const updateMutation = useUpdateCustomer()
  const deleteMutation = useDeleteCustomer()

  const canCreate = usePermission('customers_create')
  const canEdit = usePermission('customers_edit')
  const canDelete = usePermission('customers_delete')

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null)
  const [deleteCustomer, setDeleteCustomer] = useState<Customer | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return customers.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q)
    )
  }, [customers, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  async function handleCreate(data: CustomerFormData) {
    await createMutation.mutateAsync(data)
    setCreateOpen(false)
    success('Customer created', `${data.name} has been added.`)
  }

  async function handleEdit(data: CustomerFormData) {
    if (!editCustomer) return
    await updateMutation.mutateAsync({ id: editCustomer.id, data })
    setEditCustomer(null)
    success('Customer updated', `${data.name} has been updated.`)
  }

  async function handleDelete() {
    if (!deleteCustomer) return
    try {
      await deleteMutation.mutateAsync(deleteCustomer.id)
      setDeleteCustomer(null)
      success('Customer deleted', `${deleteCustomer.name} has been removed.`)
    } catch {
      error('Delete failed', 'Could not delete customer.')
    }
  }

  return (
    <AppLayout title="Customers">
      <div className="mx-auto max-w-7xl p-4 sm:p-6">
        <PageHeader
          title="Customers"
          description={`${customers.length} total customers`}
          action={
            canCreate ? (
              <Button onClick={() => setCreateOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
                Add Customer
              </Button>
            ) : undefined
          }
        />

        <div className="bg-white rounded-xl border border-neutral-200 shadow-card overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center gap-3 px-5 py-3.5 border-b border-neutral-100 bg-neutral-50/50">
            <SearchInput
              value={search}
              onChange={v => { setSearch(v); setPage(1) }}
              placeholder="Search customers…"
              className="w-64"
            />
          </div>

          {isLoading ? (
            <div className="p-5"><TableSkeleton rows={6} cols={5} /></div>
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : paginated.length === 0 ? (
            <EmptyState
              icon={<Users className="h-7 w-7" />}
              title={search ? 'No customers match your search' : 'No customers yet'}
              description={search ? 'Try a different search term.' : 'Add your first customer to get started.'}
              action={
                !search && canCreate ? (
                  <Button onClick={() => setCreateOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
                    Add Customer
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-neutral-50/50">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Customer</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden md:table-cell">Company</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden lg:table-cell">Status</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden lg:table-cell">Revenue</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden xl:table-cell">Added</th>
                      <th className="px-5 py-3 w-12" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {paginated.map(customer => (
                      <tr
                        key={customer.id}
                        className="table-row-hover transition-colors cursor-pointer"
                        onClick={() => navigate(`/customers/${customer.id}`)}
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={customer.name} size="sm" />
                            <div>
                              <p className="font-semibold text-neutral-900 text-sm">{customer.name}</p>
                              <p className="text-xs text-neutral-500">{customer.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-neutral-600 hidden md:table-cell">
                          {customer.company || <span className="text-neutral-300">—</span>}
                        </td>
                        <td className="px-5 py-3.5 hidden lg:table-cell">
                          <StatusBadge status={customer.status} />
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-neutral-900 text-sm hidden lg:table-cell">
                          {formatCurrency(customer.totalRevenue)}
                        </td>
                        <td className="px-5 py-3.5 text-sm text-neutral-500 hidden xl:table-cell">
                          {formatDate(customer.createdAt)}
                        </td>
                        <td className="px-5 py-3.5" onClick={e => e.stopPropagation()}>
                          <DropdownMenu
                            trigger={
                              <button className="h-7 w-7 rounded-lg flex items-center justify-center text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition-colors">
                                <MoreHorizontal className="h-4 w-4" />
                              </button>
                            }
                            items={[
                              { label: 'View', icon: <Eye className="h-4 w-4" />, onClick: () => navigate(`/customers/${customer.id}`) },
                              ...(canEdit ? [{ label: 'Edit', icon: <Pencil className="h-4 w-4" />, onClick: () => setEditCustomer(customer) }] : []),
                              ...(canDelete ? [{ label: 'Delete', icon: <Trash2 className="h-4 w-4" />, onClick: () => setDeleteCustomer(customer), variant: 'danger' as const }] : []),
                            ]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-3.5 border-t border-neutral-100 bg-neutral-50/50">
                <Pagination page={page} totalPages={totalPages} total={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
              </div>
            </>
          )}
        </div>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add Customer" size="lg">
        <CustomerForm onSubmit={handleCreate} onCancel={() => setCreateOpen(false)} submitLabel="Add Customer" />
      </Modal>
      <Modal open={!!editCustomer} onClose={() => setEditCustomer(null)} title="Edit Customer" size="lg">
        {editCustomer && <CustomerForm defaultValues={editCustomer} onSubmit={handleEdit} onCancel={() => setEditCustomer(null)} submitLabel="Save Changes" />}
      </Modal>
      <ConfirmDialog
        open={!!deleteCustomer}
        onClose={() => setDeleteCustomer(null)}
        onConfirm={handleDelete}
        title="Delete Customer"
        description={`Are you sure you want to delete ${deleteCustomer?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </AppLayout>
  )
}
