import { useState, useMemo } from 'react'
import { Plus, MoreHorizontal, Pencil, Trash2, TrendingUp, LayoutGrid, List } from 'lucide-react'
import { AppLayout } from '@/app/layouts/AppLayout'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/Button'
import { SearchInput } from '@/components/ui/SearchInput'
import { StatusBadge, PriorityBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Modal, ConfirmDialog } from '@/components/ui/Modal'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { Tabs, useTabs } from '@/components/ui/Tabs'
import { LeadForm } from '../components/LeadForm'
import { useLeads, useCreateLead, useUpdateLead, useDeleteLead, useUpdateLeadStatus } from '../hooks/useLeads'
import { useToast } from '@/app/providers/ToastProvider'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Lead, LeadStatus } from '../types'
import type { LeadFormData } from '../schemas'

const STATUSES: LeadStatus[] = ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost']

const STATUS_COLORS: Record<LeadStatus, string> = {
  new: 'bg-neutral-100',
  contacted: 'bg-blue-50',
  qualified: 'bg-yellow-50',
  proposal: 'bg-purple-50',
  won: 'bg-green-50',
  lost: 'bg-red-50',
}

export function LeadsPage() {
  const { success, error } = useToast()
  const { data: leads = [], isLoading, isError, refetch } = useLeads()
  const createMutation = useCreateLead()
  const updateMutation = useUpdateLead()
  const deleteMutation = useDeleteLead()
  const updateStatus = useUpdateLeadStatus()

  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editLead, setEditLead] = useState<Lead | null>(null)
  const [deleteLead, setDeleteLead] = useState<Lead | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const { activeTab, setActiveTab } = useTabs('kanban')

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return leads.filter(l =>
      l.title.toLowerCase().includes(q) ||
      l.contactName.toLowerCase().includes(q) ||
      l.company.toLowerCase().includes(q)
    )
  }, [leads, search])

  async function handleCreate(data: LeadFormData) {
    await createMutation.mutateAsync({ ...data, followUpDate: new Date(data.followUpDate).toISOString() })
    setCreateOpen(false)
    success('Lead created', `${data.title} has been added.`)
  }

  async function handleEdit(data: LeadFormData) {
    if (!editLead) return
    await updateMutation.mutateAsync({ id: editLead.id, data: { ...data, followUpDate: new Date(data.followUpDate).toISOString() } })
    setEditLead(null)
    success('Lead updated')
  }

  async function handleDelete() {
    if (!deleteLead) return
    try {
      await deleteMutation.mutateAsync(deleteLead.id)
      setDeleteLead(null)
      success('Lead deleted')
    } catch {
      error('Delete failed')
    }
  }

  function handleDragStart(e: React.DragEvent, leadId: string) {
    setDragging(leadId)
    e.dataTransfer.effectAllowed = 'move'
  }

  function handleDrop(e: React.DragEvent, status: LeadStatus) {
    e.preventDefault()
    if (!dragging) return
    updateStatus.mutate({ id: dragging, status })
    setDragging(null)
  }

  const tabs = [
    { id: 'kanban', label: 'Kanban', icon: <LayoutGrid className="h-3.5 w-3.5" /> },
    { id: 'list', label: 'List', icon: <List className="h-3.5 w-3.5" /> },
  ]

  return (
    <AppLayout title="Leads">
      <div className="p-6 max-w-7xl mx-auto">
        <PageHeader
          title="Leads"
          description={`${leads.length} total leads`}
          action={<Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />Add Lead</Button>}
        />

        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          <SearchInput value={search} onChange={setSearch} placeholder="Search leads…" className="w-56" />
        </div>

        {isLoading ? (
          <div className="p-4"><TableSkeleton rows={5} cols={5} /></div>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : activeTab === 'kanban' ? (
          /* Kanban board */
          <div className="flex gap-3 overflow-x-auto pb-4">
            {STATUSES.map(status => {
              const cards = filtered.filter(l => l.status === status)
              return (
                <div
                  key={status}
                  className="flex-shrink-0 w-64"
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => handleDrop(e, status)}
                >
                  <div className="flex items-center justify-between mb-2 px-1">
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status={status} />
                      <span className="text-xs text-neutral-400 font-medium">{cards.length}</span>
                    </div>
                    <span className="text-xs font-medium text-neutral-500">{formatCurrency(cards.reduce((s, l) => s + l.value, 0))}</span>
                  </div>
                  <div className={`min-h-24 rounded-lg p-2 space-y-2 ${STATUS_COLORS[status]}`}>
                    {cards.length === 0 && (
                      <div className="text-center py-6 text-xs text-neutral-400">Drop here</div>
                    )}
                    {cards.map(lead => (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={e => handleDragStart(e, lead.id)}
                        className="bg-white rounded-md border border-neutral-200 p-3 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <p className="text-xs font-semibold text-neutral-900 leading-snug">{lead.title}</p>
                          <DropdownMenu
                            trigger={<button className="text-neutral-300 hover:text-neutral-500 shrink-0"><MoreHorizontal className="h-3.5 w-3.5" /></button>}
                            items={[
                              { label: 'Edit', icon: <Pencil className="h-4 w-4" />, onClick: () => setEditLead(lead) },
                              { label: 'Delete', icon: <Trash2 className="h-4 w-4" />, onClick: () => setDeleteLead(lead), variant: 'danger' },
                            ]}
                          />
                        </div>
                        <p className="text-xs text-neutral-500 mt-1">{lead.contactName}</p>
                        <div className="flex items-center justify-between mt-2">
                          <PriorityBadge priority={lead.priority} />
                          <span className="text-xs font-semibold text-neutral-700">{formatCurrency(lead.value)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-2">
                          <Avatar name={lead.assignedTo} size="xs" />
                          <span className="text-xs text-neutral-400">{lead.assignedTo.split(' ')[0]}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* List view */
          <div className="bg-white rounded-lg border border-neutral-200 shadow-sm">
            {filtered.length === 0 ? (
              <EmptyState icon={<TrendingUp className="h-12 w-12" />} title="No leads found" action={<Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />Add Lead</Button>} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-neutral-50">
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide">Lead</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden md:table-cell">Status</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden lg:table-cell">Priority</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden lg:table-cell">Value</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden xl:table-cell">Follow-up</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden xl:table-cell">Assigned</th>
                      <th className="px-4 py-3 w-10" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {filtered.map(lead => (
                      <tr key={lead.id} className="hover:bg-neutral-50 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium text-neutral-900">{lead.title}</p>
                          <p className="text-xs text-neutral-500">{lead.contactName} · {lead.company || 'Individual'}</p>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell"><StatusBadge status={lead.status} /></td>
                        <td className="px-4 py-3 hidden lg:table-cell"><PriorityBadge priority={lead.priority} /></td>
                        <td className="px-4 py-3 font-medium text-neutral-900 hidden lg:table-cell">{formatCurrency(lead.value)}</td>
                        <td className="px-4 py-3 text-neutral-500 hidden xl:table-cell">{formatDate(lead.followUpDate)}</td>
                        <td className="px-4 py-3 hidden xl:table-cell">
                          <div className="flex items-center gap-1.5">
                            <Avatar name={lead.assignedTo} size="xs" />
                            <span className="text-xs text-neutral-600">{lead.assignedTo}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <DropdownMenu
                            trigger={<button className="h-7 w-7 rounded flex items-center justify-center text-neutral-400 hover:bg-neutral-100"><MoreHorizontal className="h-4 w-4" /></button>}
                            items={[
                              { label: 'Edit', icon: <Pencil className="h-4 w-4" />, onClick: () => setEditLead(lead) },
                              { label: 'Delete', icon: <Trash2 className="h-4 w-4" />, onClick: () => setDeleteLead(lead), variant: 'danger' },
                            ]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add Lead" size="lg">
        <LeadForm onSubmit={handleCreate} onCancel={() => setCreateOpen(false)} submitLabel="Add Lead" />
      </Modal>
      <Modal open={!!editLead} onClose={() => setEditLead(null)} title="Edit Lead" size="lg">
        {editLead && <LeadForm defaultValues={editLead} onSubmit={handleEdit} onCancel={() => setEditLead(null)} submitLabel="Save Changes" />}
      </Modal>
      <ConfirmDialog open={!!deleteLead} onClose={() => setDeleteLead(null)} onConfirm={handleDelete} title="Delete Lead" description={`Delete "${deleteLead?.title}"? This cannot be undone.`} confirmLabel="Delete" loading={deleteMutation.isPending} />
    </AppLayout>
  )
}
