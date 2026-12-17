import { useState, useMemo } from 'react'
import { Plus, MoreHorizontal, Pencil, Trash2, CheckSquare, LayoutGrid, List, AlertCircle } from 'lucide-react'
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
import { TaskForm } from '../components/TaskForm'
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask, useUpdateTaskStatus } from '../hooks/useTasks'
import { useToast } from '@/app/providers/ToastProvider'
import { formatDate, cn } from '@/lib/utils'
import type { Task, TaskStatus } from '../types'
import type { TaskFormData } from '../schemas'

const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'review', 'completed']
const STATUS_COLORS: Record<TaskStatus, string> = { todo: 'bg-neutral-50', in_progress: 'bg-blue-50', review: 'bg-yellow-50', completed: 'bg-green-50' }

function isOverdue(task: Task) {
  return task.status !== 'completed' && new Date(task.dueDate) < new Date()
}

export function TasksPage() {
  const { success, error } = useToast()
  const { data: tasks = [], isLoading, isError, refetch } = useTasks()
  const createMutation = useCreateTask()
  const updateMutation = useUpdateTask()
  const deleteMutation = useDeleteTask()
  const updateStatus = useUpdateTaskStatus()

  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [deleteTask, setDeleteTask] = useState<Task | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const { activeTab, setActiveTab } = useTabs('list')

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return tasks.filter(t => t.title.toLowerCase().includes(q) || t.assignedTo.toLowerCase().includes(q))
  }, [tasks, search])

  async function handleCreate(data: TaskFormData) {
    await createMutation.mutateAsync({ ...data, dueDate: new Date(data.dueDate).toISOString() })
    setCreateOpen(false)
    success('Task created')
  }

  async function handleEdit(data: TaskFormData) {
    if (!editTask) return
    await updateMutation.mutateAsync({ id: editTask.id, data: { ...data, dueDate: new Date(data.dueDate).toISOString() } })
    setEditTask(null)
    success('Task updated')
  }

  async function handleDelete() {
    if (!deleteTask) return
    try {
      await deleteMutation.mutateAsync(deleteTask.id)
      setDeleteTask(null)
      success('Task deleted')
    } catch { error('Delete failed') }
  }

  const tabs = [
    { id: 'list', label: 'List', icon: <List className="h-3.5 w-3.5" /> },
    { id: 'kanban', label: 'Kanban', icon: <LayoutGrid className="h-3.5 w-3.5" /> },
  ]

  const actionMenu = (task: Task) => [
    { label: 'Edit', icon: <Pencil className="h-4 w-4" />, onClick: () => setEditTask(task) },
    { label: 'Delete', icon: <Trash2 className="h-4 w-4" />, onClick: () => setDeleteTask(task), variant: 'danger' as const },
  ]

  return (
    <AppLayout title="Tasks">
      <div className="p-6 max-w-7xl mx-auto">
        <PageHeader
          title="Tasks"
          description={`${tasks.filter(t => t.status !== 'completed').length} pending`}
          action={<Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />Add Task</Button>}
        />

        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          <SearchInput value={search} onChange={setSearch} placeholder="Search tasks…" className="w-56" />
        </div>

        {isLoading ? (
          <div className="p-4"><TableSkeleton rows={6} cols={5} /></div>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : activeTab === 'kanban' ? (
          <div className="flex gap-3 overflow-x-auto pb-4">
            {STATUSES.map(status => {
              const cards = filtered.filter(t => t.status === status)
              return (
                <div key={status} className="flex-shrink-0 w-60"
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => { e.preventDefault(); if (dragging) { updateStatus.mutate({ id: dragging, status }); setDragging(null) } }}
                >
                  <div className="flex items-center gap-1.5 mb-2 px-1">
                    <StatusBadge status={status} />
                    <span className="text-xs text-neutral-400">{cards.length}</span>
                  </div>
                  <div className={cn('min-h-20 rounded-lg p-2 space-y-2', STATUS_COLORS[status])}>
                    {cards.length === 0 && <div className="text-center py-6 text-xs text-neutral-400">Drop here</div>}
                    {cards.map(task => (
                      <div key={task.id} draggable onDragStart={e => { setDragging(task.id); e.dataTransfer.effectAllowed = 'move' }}
                        className="bg-white rounded-md border border-neutral-200 p-3 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <p className="text-xs font-semibold text-neutral-900 leading-snug">{task.title}</p>
                          <DropdownMenu trigger={<button className="text-neutral-300 hover:text-neutral-500 shrink-0"><MoreHorizontal className="h-3.5 w-3.5" /></button>} items={actionMenu(task)} />
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <PriorityBadge priority={task.priority} />
                          {isOverdue(task) && <span className="flex items-center gap-0.5 text-xs text-red-500"><AlertCircle className="h-3 w-3" />Overdue</span>}
                        </div>
                        <div className="flex items-center gap-1.5 mt-2">
                          <Avatar name={task.assignedTo} size="xs" />
                          <span className="text-xs text-neutral-400">{formatDate(task.dueDate)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-neutral-200 shadow-sm">
            {filtered.length === 0 ? (
              <EmptyState icon={<CheckSquare className="h-12 w-12" />} title="No tasks found" action={<Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />Add Task</Button>} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-neutral-50">
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide">Task</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden md:table-cell">Status</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden lg:table-cell">Priority</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden lg:table-cell">Due Date</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wide hidden xl:table-cell">Assigned</th>
                      <th className="px-4 py-3 w-10" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {filtered.map(task => (
                      <tr key={task.id} className="hover:bg-neutral-50 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium text-neutral-900">{task.title}</p>
                          {task.description && <p className="text-xs text-neutral-500 truncate max-w-xs">{task.description}</p>}
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell"><StatusBadge status={task.status} /></td>
                        <td className="px-4 py-3 hidden lg:table-cell"><PriorityBadge priority={task.priority} /></td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className={cn('text-sm', isOverdue(task) ? 'text-red-600 font-medium' : 'text-neutral-500')}>
                            {isOverdue(task) && <AlertCircle className="h-3 w-3 inline mr-1" />}
                            {formatDate(task.dueDate)}
                          </span>
                        </td>
                        <td className="px-4 py-3 hidden xl:table-cell">
                          <div className="flex items-center gap-1.5">
                            <Avatar name={task.assignedTo} size="xs" />
                            <span className="text-xs text-neutral-600">{task.assignedTo}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <DropdownMenu trigger={<button className="h-7 w-7 rounded flex items-center justify-center text-neutral-400 hover:bg-neutral-100"><MoreHorizontal className="h-4 w-4" /></button>} items={actionMenu(task)} />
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

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add Task" size="md">
        <TaskForm onSubmit={handleCreate} onCancel={() => setCreateOpen(false)} submitLabel="Add Task" />
      </Modal>
      <Modal open={!!editTask} onClose={() => setEditTask(null)} title="Edit Task" size="md">
        {editTask && <TaskForm defaultValues={editTask} onSubmit={handleEdit} onCancel={() => setEditTask(null)} submitLabel="Save Changes" />}
      </Modal>
      <ConfirmDialog open={!!deleteTask} onClose={() => setDeleteTask(null)} onConfirm={handleDelete} title="Delete Task" description={`Delete "${deleteTask?.title}"?`} confirmLabel="Delete" loading={deleteMutation.isPending} />
    </AppLayout>
  )
}
