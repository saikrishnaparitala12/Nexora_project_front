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
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import type { Lead, LeadStatus } from '../types'
import type { LeadFormData } from '../schemas'

const STATUSES: LeadStatus[] = ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost']

const COLUMN_STYLES: Record<LeadStatus, { header: string; bg: string; border: string }> = {
  new:       { header: 'text-violet-700 bg-violet-50',  bg: 'bg-violet-50/60',  border: 'border-violet-100' },
  contacted: { header: 'text-brand-700 bg-brand-50',    bg: 'bg-brand-50/60',   border: 'border-brand-100' },
  qualified: { header: 'text-cyan-700 bg-cyan-50',      bg: 'bg-cyan-50/60',    border: 'border-cyan-100' },
  proposal:  { header: 'text-warning-600 bg-warning-50',bg: 'bg-warning-50/60', border: 'border-warning-100' },
  won:       { header: 'text-success-700 bg-success-50',bg: 'bg-success-50/60', border: 'border-success-100' },
  lost:      { header: 'text-danger-600 bg-danger-50',  bg: 'bg-danger-50/60',  border: 'border-danger-100' },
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
  const [dragOver, setDragOver] = useState<LeadStatus | null>(null)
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
    setDragOver(null)
  }

  const tabs = [
    { id: 'kanban', label: 'Kanban', icon: <LayoutGrid className="h-3.5 w-3.5" /> },
    { id: 'list', label: 'List', icon: <List className="h-3.5 w-3.5" /> },
  ]

  return (
    <AppLayout title="Leads">
      <div className="mx-auto max-w-7xl p-4 sm:p-6">
        <PageHeader
          title="Leads"
          description={`${leads.length} total leads`}
          action={
            <Button onClick={() => setCreateOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
              Add Lead
            </Button>
          }
        />

        <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="pills" />
          <SearchInput value={search} onChange={setSearch} placeholder="Search leads…" className="w-56" />
        </div>

        {isLoading ? (
          <div className="p-4"><TableSkeleton rows={5} cols={5} /></div>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : activeTab === 'kanban' ? (
          /* ── Kanban ── */
          <div className="flex gap-4 overflow-x-auto pb-4">
            {STATUSES.map(status => {
              const cards = filtered.filter(l => l.status === status)
              const style = COLUMN_STYLES[status]
              const isOver = dragOver === status
              return (
                <div
                  key={status}
                  className="flex-shrink-0 w-64"
                  onDragOver={e => { e.preventDefault(); setDragOver(status) }}
                  onDragLeave={() => setDragOver(null)}
                  onDrop={e => handleDrop(e, status)}
                >
                  {/* Column header */}
                  <div className={cn('flex items-center justify-between mb-2.5 px-3 py-2 rounded-lg', style.header)}>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={status} />
                      <span className="text-xs font-semibold">{cards.length}</span>
                    </div>
                    <span className="text-xs font-semibold">{formatCurrency(cards.reduce((s, l) => s + l.value, 0))}</span>
                  </div>

                  {/* Cards */}
                  <div
                    className={cn(
                      'min-h-24 rounded-xl border p-2 space-y-2 transition-all',
                      style.bg, style.border,
                      isOver && 'ring-2 ring-brand-400 ring-offset-1'
                    )}
                  >
                    {cards.length === 0 && (
                      <div className="flex items-center justify-center py-8 text-xs text-neutral-400 border-2 border-dashed border-neutral-200 rounded-lg">
                        Drop here
                      </div>
                    )}
                    {cards.map(lead => (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={e => handleDragStart(e, lead.id)}
                        onDragEnd={() => { setDragging(null); setDragOver(null) }}
                        className={cn(
                          'bg-white rounded-xl border border-neutral-200 p-3.5 shadow-card cursor-grab active:cursor-grabbing transition-all',
                          'hover:shadow-card-hover hover:-translate-y-0.5',
                          dragging === lead.id && 'opacity-50 rotate-1'
                        )}
                      >
                        <div className="flex items-start justify-between gap-1 mb-2">
                          <p className="text-xs font-semibold text-neutral-900 leading-snug">{lead.title}</p>
                          <DropdownMenu
                            trigger={
                              <button className="text-neutral-300 hover:text-neutral-600 shrink-0 transition-colors">
                                <MoreHorizontal className="h-3.5 w-3.5" />
                              </button>
                            }
                            items={[
                              { label: 'Edit', icon: <Pencil className="h-4 w-4" />, onClick: () => setEditLead(lead) },
                              { label: 'Delete', icon: <Trash2 className="h-4 w-4" />, onClick: () => setDeleteLead(lead), variant: 'danger' },
                            ]}
                          />
                        </div>
                        <p className="text-xs text-neutral-500 mb-2.5">{lead.contactName} · {lead.company || 'Individual'}</p>
                        <div className="flex items-center justify-between mb-2.5">
                          <PriorityBadge priority={lead.priority} />
                          <span className="text-xs font-bold text-neutral-800">{formatCurrency(lead.value)}</span>
                        </div>
                        <div className="flex items-center justify-between pt-2.5 border-t border-neutral-100">
                          <div className="flex items-center gap-1.5">
                            <Avatar name={lead.assignedTo} size="xs" />
                            <span className="text-xs text-neutral-500">{lead.assignedTo.split(' ')[0]}</span>
                          </div>
                          <span className="text-xs text-neutral-400">{formatDate(lead.followUpDate)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* ── List view ── */
          <div className="bg-white rounded-xl border border-neutral-200 shadow-card overflow-hidden">
            {filtered.length === 0 ? (
              <EmptyState
                icon={<TrendingUp className="h-7 w-7" />}
                title="No leads found"
                action={<Button onClick={() => setCreateOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>Add Lead</Button>}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-neutral-50/50">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Lead</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden md:table-cell">Status</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden lg:table-cell">Priority</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden lg:table-cell">Value</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden xl:table-cell">Follow-up</th>
                      <th className="text-left px-5 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider hidden xl:table-cell">Assigned</th>
                      <th className="px-5 py-3 w-12" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {filtered.map(lead => (
                      <tr key={lead.id} className="table-row-hover transition-colors">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-neutral-900">{lead.title}</p>
                          <p className="text-xs text-neutral-500">{lead.contactName} · {lead.company || 'Individual'}</p>
                        </td>
                        <td className="px-5 py-3.5 hidden md:table-cell"><StatusBadge status={lead.status} /></td>
                        <td className="px-5 py-3.5 hidden lg:table-cell"><PriorityBadge priority={lead.priority} /></td>
                        <td className="px-5 py-3.5 font-semibold text-neutral-900 hidden lg:table-cell">{formatCurrency(lead.value)}</td>
                        <td className="px-5 py-3.5 text-sm text-neutral-500 hidden xl:table-cell">{formatDate(lead.followUpDate)}</td>
                        <td className="px-5 py-3.5 hidden xl:table-cell">
                          <div className="flex items-center gap-2">
                            <Avatar name={lead.assignedTo} size="xs" />
                            <span className="text-xs text-neutral-600">{lead.assignedTo}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <DropdownMenu
                            trigger={<button className="h-7 w-7 rounded-lg flex items-center justify-center text-neutral-400 hover:bg-neutral-100 transition-colors"><MoreHorizontal className="h-4 w-4" /></button>}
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
