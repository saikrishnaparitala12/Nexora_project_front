import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, Mail, Phone, MapPin, Building2 } from 'lucide-react'
import { AppLayout } from '@/app/layouts/AppLayout'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Card } from '@/components/ui/Card'
import { Modal, ConfirmDialog } from '@/components/ui/Modal'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/EmptyState'
import { CustomerForm } from '../components/CustomerForm'
import { useCustomer, useUpdateCustomer, useDeleteCustomer } from '../hooks/useCustomers'
import { useToast } from '@/app/providers/ToastProvider'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { CustomerFormData } from '../schemas'

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { success, error } = useToast()
  const { data: customer, isLoading, isError, refetch } = useCustomer(id!)
  const updateMutation = useUpdateCustomer()
  const deleteMutation = useDeleteCustomer()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  async function handleEdit(data: CustomerFormData) {
    await updateMutation.mutateAsync({ id: id!, data })
    setEditOpen(false)
    success('Customer updated')
  }

  async function handleDelete() {
    try {
      await deleteMutation.mutateAsync(id!)
      success('Customer deleted')
      navigate('/customers')
    } catch {
      error('Delete failed')
    }
  }

  if (isLoading) return (
    <AppLayout title="Customer">
      <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    </AppLayout>
  )

  if (isError || !customer) return (
    <AppLayout title="Customer">
      <div className="p-4 sm:p-6"><ErrorState onRetry={refetch} /></div>
    </AppLayout>
  )

  return (
    <AppLayout title={customer.name}>
      <div className="mx-auto max-w-4xl p-4 sm:p-6">
        {/* Back + actions */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => navigate('/customers')} className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-700">
            <ArrowLeft className="h-4 w-4" /> Customers
          </button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}><Pencil className="h-3.5 w-3.5" />Edit</Button>
            <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}><Trash2 className="h-3.5 w-3.5" />Delete</Button>
          </div>
        </div>

        {/* Header card */}
        <Card className="mb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Avatar name={customer.name} size="lg" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-semibold text-neutral-900">{customer.name}</h1>
                <StatusBadge status={customer.status} />
                <StatusBadge status={customer.type} />
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-sm text-neutral-600">
                <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-neutral-400" />{customer.email}</span>
                <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-neutral-400" />{customer.phone}</span>
                {customer.company && <span className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5 text-neutral-400" />{customer.company}</span>}
                {customer.city && <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-neutral-400" />{customer.city}, {customer.country}</span>}
              </div>
            </div>
            <div className="shrink-0 sm:ml-auto sm:text-right">
              <p className="text-xs text-neutral-500">Total Revenue</p>
              <p className="text-xl font-bold text-neutral-900">{formatCurrency(customer.totalRevenue)}</p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card>
            <h3 className="text-sm font-semibold text-neutral-900 mb-3">Details</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-neutral-500">Added</dt><dd className="text-neutral-900">{formatDate(customer.createdAt)}</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-500">Last updated</dt><dd className="text-neutral-900">{formatDate(customer.updatedAt)}</dd></div>
              <div className="flex justify-between"><dt className="text-neutral-500">Address</dt><dd className="text-neutral-900 text-right">{customer.address || '—'}</dd></div>
            </dl>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold text-neutral-900 mb-3">Notes</h3>
            <p className="text-sm text-neutral-600">{customer.notes || 'No notes added.'}</p>
          </Card>
        </div>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Customer" size="lg">
        <CustomerForm defaultValues={customer} onSubmit={handleEdit} onCancel={() => setEditOpen(false)} submitLabel="Save Changes" />
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Customer"
        description={`Delete ${customer.name}? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </AppLayout>
  )
}
