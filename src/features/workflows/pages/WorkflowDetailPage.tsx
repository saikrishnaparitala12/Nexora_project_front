import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, MoreHorizontal } from 'lucide-react'
import { AppLayout } from '@/app/layouts/AppLayout'
import { Button } from '@/components/ui/Button'
import { PriorityBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { Input, Select } from '@/components/ui/Input'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/EmptyState'
import { useWorkflow, useMoveCard, useAddCard, useDeleteCard } from '../hooks/useWorkflows'
import { useToast } from '@/app/providers/ToastProvider'
import { formatDate } from '@/lib/utils'
import type { WorkflowCard } from '../types'

export function WorkflowDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { success, error } = useToast()
  const { data: workflow, isLoading, isError, refetch } = useWorkflow(id!)
  const moveCard = useMoveCard()
  const addCard = useAddCard()
  const deleteCard = useDeleteCard()

  const [dragging, setDragging] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState<string | null>(null)
  const [cardToDelete, setCardToDelete] = useState<WorkflowCard | null>(null)
  const [newCard, setNewCard] = useState({ title: '', description: '', assignedTo: 'Alex Johnson', priority: 'medium' as WorkflowCard['priority'], dueDate: '' })

  async function handleAddCard() {
    if (!addOpen || !newCard.title.trim()) return
    try {
      await addCard.mutateAsync({
        workflowId: id!,
        data: { ...newCard, stageId: addOpen, dueDate: newCard.dueDate ? new Date(newCard.dueDate).toISOString() : undefined },
      })
      setAddOpen(null)
      setNewCard({ title: '', description: '', assignedTo: 'Alex Johnson', priority: 'medium', dueDate: '' })
      success('Card added')
    } catch {
      error('Could not add card')
    }
  }

  async function handleDeleteCard() {
    if (!cardToDelete) return
    try {
      await deleteCard.mutateAsync({ workflowId: id!, cardId: cardToDelete.id })
      setCardToDelete(null)
      success('Card deleted')
    } catch {
      error('Could not delete card')
    }
  }

  if (isLoading) return (
    <AppLayout title="Workflow">
      <div className="space-y-4 p-4 sm:p-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /></div>
    </AppLayout>
  )

  if (isError || !workflow) return (
    <AppLayout title="Workflow"><div className="p-4 sm:p-6"><ErrorState onRetry={refetch} /></div></AppLayout>
  )

  const sortedStages = [...workflow.stages].sort((a, b) => a.order - b.order)

  return (
    <AppLayout title={workflow.name}>
      <div className="p-4 sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => navigate('/workflows')} className="flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-brand-700">
              <ArrowLeft className="h-4 w-4" /> Workflows
            </button>
            <span className="text-neutral-300">/</span>
            <h1 className="text-base font-semibold text-neutral-900">{workflow.name}</h1>
          </div>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4">
          {sortedStages.map(stage => {
            const cards = workflow.cards.filter(c => c.stageId === stage.id)
            return (
              <div key={stage.id} className="w-72 flex-shrink-0"
                onDragOver={e => e.preventDefault()}
                onDrop={e => {
                  e.preventDefault()
                  if (dragging) {
                    moveCard.mutate(
                      { workflowId: id!, cardId: dragging, stageId: stage.id },
                      { onError: () => error('Could not move card') }
                    )
                    setDragging(null)
                  }
                }}
              >
                <div className="mb-2.5 flex items-center justify-between rounded-lg border border-neutral-200 bg-white px-3 py-2.5 shadow-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: stage.color }} />
                    <span className="text-xs font-semibold text-neutral-700">{stage.name}</span>
                    <span className="text-xs text-neutral-400">{cards.length}</span>
                  </div>
                    <button type="button" aria-label={`Add a card to ${stage.name}`} onClick={() => setAddOpen(stage.id)} className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700">
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="min-h-24 rounded-xl border border-dashed border-neutral-200 bg-neutral-50/80 p-2.5 space-y-2.5">
                  {cards.length === 0 && <div className="text-center py-6 text-xs text-neutral-400">Drop here</div>}
                  {cards.map(card => (
                    <div key={card.id} draggable onDragStart={e => { setDragging(card.id); e.dataTransfer.effectAllowed = 'move' }}
                      className="rounded-xl border border-neutral-200 bg-white p-3.5 shadow-card transition-card hover:shadow-card-hover cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-start justify-between gap-1">
                        <p className="text-xs font-semibold text-neutral-900 leading-snug">{card.title}</p>
                        <DropdownMenu
                          trigger={<button type="button" aria-label={`Actions for ${card.title}`} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"><MoreHorizontal className="h-4 w-4" /></button>}
                          items={[{ label: 'Delete', icon: <Trash2 className="h-4 w-4" />, onClick: () => setCardToDelete(card), variant: 'danger' }]}
                        />
                      </div>
                      {card.description && <p className="text-xs text-neutral-500 mt-1 leading-snug">{card.description}</p>}
                      <div className="flex items-center justify-between mt-2">
                        <PriorityBadge priority={card.priority} />
                        {card.dueDate && <span className="text-xs text-neutral-400">{formatDate(card.dueDate)}</span>}
                      </div>
                      <div className="flex items-center gap-1.5 mt-2">
                        <Avatar name={card.assignedTo} size="xs" />
                        <span className="text-xs text-neutral-400">{card.assignedTo.split(' ')[0]}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <Modal open={!!addOpen} onClose={() => setAddOpen(null)} title="Add Card" size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAddOpen(null)}>Cancel</Button>
            <Button onClick={handleAddCard} loading={addCard.isPending} disabled={!newCard.title.trim()}>Add Card</Button>
          </div>
        }
      >
        <div className="space-y-3">
          <Input label="Title *" placeholder="Card title" value={newCard.title} onChange={e => setNewCard(v => ({ ...v, title: e.target.value }))} />
          <Input label="Description" placeholder="Optional description" value={newCard.description} onChange={e => setNewCard(v => ({ ...v, description: e.target.value }))} />
          <Select label="Priority" options={[{ label: 'Low', value: 'low' }, { label: 'Medium', value: 'medium' }, { label: 'High', value: 'high' }]}
            value={newCard.priority} onChange={e => setNewCard(v => ({ ...v, priority: e.target.value as WorkflowCard['priority'] }))} />
          <Select label="Assigned to" options={[{ label: 'Alex Johnson', value: 'Alex Johnson' }, { label: 'Sarah Kim', value: 'Sarah Kim' }]}
            value={newCard.assignedTo} onChange={e => setNewCard(v => ({ ...v, assignedTo: e.target.value }))} />
          <Input label="Due date" type="date" value={newCard.dueDate} onChange={e => setNewCard(v => ({ ...v, dueDate: e.target.value }))} />
        </div>
      </Modal>
      <ConfirmDialog
        open={!!cardToDelete}
        onClose={() => setCardToDelete(null)}
        onConfirm={handleDeleteCard}
        title="Delete workflow card"
        description={`Delete “${cardToDelete?.title}”? This cannot be undone.`}
        confirmLabel="Delete card"
        loading={deleteCard.isPending}
      />
    </AppLayout>
  )
}
