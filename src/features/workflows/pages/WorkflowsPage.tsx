import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GitBranch, ArrowRight, Plus, Layers } from 'lucide-react'
import { AppLayout } from '@/app/layouts/AppLayout'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { Input, TextArea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/app/providers/ToastProvider'
import { useCreateWorkflow, useWorkflows } from '../hooks/useWorkflows'
import { formatDate, generateId } from '@/lib/utils'

export function WorkflowsPage() {
  const navigate = useNavigate()
  const { success, error } = useToast()
  const { data: workflows = [], isLoading, isError, refetch } = useWorkflows()
  const createWorkflow = useCreateWorkflow()
  const [createOpen, setCreateOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  async function handleCreate() {
    const cleanName = name.trim()
    if (!cleanName) return
    try {
      await createWorkflow.mutateAsync({
        name: cleanName,
        description: description.trim(),
        stages: [
          { id: generateId(), name: 'New', order: 0, color: '#8b5cf6' },
          { id: generateId(), name: 'In Progress', order: 1, color: '#2563eb' },
          { id: generateId(), name: 'Complete', order: 2, color: '#16a34a' },
        ],
        cards: [],
      })
      setCreateOpen(false)
      setName('')
      setDescription('')
      success('Workflow created')
    } catch {
      error('Could not create workflow')
    }
  }

  return (
    <>
    <AppLayout title="Workflows">
      <div className="mx-auto max-w-7xl p-4 sm:p-6">
        <PageHeader
          title="Workflows"
          description="Manage your business processes"
          action={
              <Button leftIcon={<Plus className="h-4 w-4" />} variant="primary" onClick={() => setCreateOpen(true)}>
              New Workflow
            </Button>
          }
        />

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-44 w-full rounded-xl" />)}
          </div>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : workflows.length === 0 ? (
          <EmptyState
            icon={<GitBranch className="h-7 w-7" />}
            title="No workflows yet"
            description="Create a board to organize work through clear stages."
            action={<Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>New Workflow</Button>}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {workflows.map(wf => (
              <button
                key={wf.id}
                type="button"
                aria-label={`Open ${wf.name} workflow`}
                onClick={() => navigate(`/workflows/${wf.id}`)}
                className="group w-full cursor-pointer rounded-xl border border-neutral-200 bg-white p-5 text-left shadow-card transition-card hover:border-brand-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="h-10 w-10 rounded-xl bg-brand-50 flex items-center justify-center border border-brand-100">
                    <GitBranch className="h-5 w-5 text-brand-600" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-neutral-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all" />
                </div>

                <h3 className="text-sm font-bold text-neutral-900 mb-1">{wf.name}</h3>
                <p className="text-xs text-neutral-500 mb-4 leading-relaxed">{wf.description}</p>

                {/* Stage pills */}
                <div className="flex items-center gap-1.5 flex-wrap mb-4">
                  {wf.stages.map((s, i) => (
                    <div key={s.id} className="flex items-center gap-1">
                      <span
                        className="flex items-center gap-1 text-xs text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded-full"
                      >
                        <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: s.color }} />
                        {s.name}
                      </span>
                      {i < wf.stages.length - 1 && (
                        <ArrowRight className="h-2.5 w-2.5 text-neutral-300 shrink-0" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-neutral-100 text-xs text-neutral-400">
                  <div className="flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5" />
                    <span>{wf.cards.length} cards</span>
                  </div>
                  <span>Updated {formatDate(wf.updatedAt)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
    <Modal
      open={createOpen}
      onClose={() => setCreateOpen(false)}
      title="Create workflow"
      description="Start with three stages and add cards as work comes in."
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} loading={createWorkflow.isPending} disabled={!name.trim()}>Create workflow</Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Input label="Workflow name *" placeholder="Client onboarding" value={name} onChange={event => setName(event.target.value)} autoFocus />
        <TextArea label="Description" placeholder="What does this workflow organize?" rows={3} value={description} onChange={event => setDescription(event.target.value)} />
      </div>
    </Modal>
    </>
  )
}
