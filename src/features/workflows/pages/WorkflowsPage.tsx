import { useNavigate } from 'react-router-dom'
import { GitBranch, ArrowRight } from 'lucide-react'
import { AppLayout } from '@/app/layouts/AppLayout'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState, ErrorState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { useWorkflows } from '../hooks/useWorkflows'
import { formatDate } from '@/lib/utils'

export function WorkflowsPage() {
  const navigate = useNavigate()
  const { data: workflows = [], isLoading, isError, refetch } = useWorkflows()

  return (
    <AppLayout title="Workflows">
      <div className="p-6 max-w-7xl mx-auto">
        <PageHeader title="Workflows" description="Manage your business processes" />

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[1, 2].map(i => <Skeleton key={i} className="h-40 w-full" />)}
          </div>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : workflows.length === 0 ? (
          <EmptyState icon={<GitBranch className="h-12 w-12" />} title="No workflows yet" description="Create your first workflow to manage business processes." />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {workflows.map(wf => (
              <div
                key={wf.id}
                onClick={() => navigate(`/workflows/${wf.id}`)}
                className="rounded-lg border border-neutral-200 bg-white p-5 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="h-9 w-9 rounded-lg bg-blue-50 flex items-center justify-center">
                    <GitBranch className="h-4 w-4 text-blue-600" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-neutral-300" />
                </div>
                <h3 className="text-sm font-semibold text-neutral-900">{wf.name}</h3>
                <p className="text-xs text-neutral-500 mt-0.5 mb-3">{wf.description}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {wf.stages.map(s => (
                    <span key={s.id} className="flex items-center gap-1 text-xs text-neutral-500">
                      <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                      {s.name}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-100 text-xs text-neutral-400">
                  <span>{wf.cards.length} cards</span>
                  <span>Updated {formatDate(wf.updatedAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
