import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { taskSchema, type TaskFormData } from '../schemas'
import type { Task } from '../types'
import { Input, TextArea, Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

interface TaskFormProps {
  defaultValues?: Partial<Task>
  onSubmit: (data: TaskFormData) => Promise<void>
  onCancel: () => void
  submitLabel?: string
}

export function TaskForm({ defaultValues, onSubmit, onCancel, submitLabel = 'Save' }: TaskFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<TaskFormData, unknown, TaskFormData>({
    resolver: zodResolver(taskSchema) as never,
    defaultValues: {
      title: defaultValues?.title ?? '',
      description: defaultValues?.description ?? '',
      status: defaultValues?.status ?? 'todo',
      priority: defaultValues?.priority ?? 'medium',
      assignedTo: defaultValues?.assignedTo ?? 'Alex Johnson',
      dueDate: defaultValues?.dueDate ? defaultValues.dueDate.slice(0, 10) : '',
      tags: defaultValues?.tags ?? [],
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Task title *" placeholder="Send proposal to client" error={errors.title?.message} {...register('title')} />
      <TextArea label="Description" placeholder="Describe the task…" rows={3} error={errors.description?.message} {...register('description')} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select label="Status" options={[
          { label: 'To Do', value: 'todo' },
          { label: 'In Progress', value: 'in_progress' },
          { label: 'Review', value: 'review' },
          { label: 'Completed', value: 'completed' },
        ]} error={errors.status?.message} {...register('status')} />
        <Select label="Priority" options={[
          { label: 'Low', value: 'low' },
          { label: 'Medium', value: 'medium' },
          { label: 'High', value: 'high' },
          { label: 'Urgent', value: 'urgent' },
        ]} error={errors.priority?.message} {...register('priority')} />
        <Select label="Assigned to *" options={[
          { label: 'Alex Johnson', value: 'Alex Johnson' },
          { label: 'Sarah Kim', value: 'Sarah Kim' },
        ]} error={errors.assignedTo?.message} {...register('assignedTo')} />
        <Input label="Due date *" type="date" error={errors.dueDate?.message} {...register('dueDate')} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{submitLabel}</Button>
      </div>
    </form>
  )
}
