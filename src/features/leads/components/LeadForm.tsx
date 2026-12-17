import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { leadSchema, type LeadFormData } from '../schemas'
import type { Lead } from '../types'
import { Input, TextArea, Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

interface LeadFormProps {
  defaultValues?: Partial<Lead>
  onSubmit: (data: LeadFormData) => Promise<void>
  onCancel: () => void
  submitLabel?: string
}

const statusOptions = [
  { label: 'New', value: 'new' },
  { label: 'Contacted', value: 'contacted' },
  { label: 'Qualified', value: 'qualified' },
  { label: 'Proposal', value: 'proposal' },
  { label: 'Won', value: 'won' },
  { label: 'Lost', value: 'lost' },
]

const priorityOptions = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
]

const sourceOptions = [
  { label: 'Website', value: 'website' },
  { label: 'Referral', value: 'referral' },
  { label: 'Social Media', value: 'social' },
  { label: 'Email', value: 'email' },
  { label: 'Cold Call', value: 'cold_call' },
  { label: 'Event', value: 'event' },
  { label: 'Other', value: 'other' },
]

const assignees = [
  { label: 'Alex Johnson', value: 'Alex Johnson' },
  { label: 'Sarah Kim', value: 'Sarah Kim' },
]

export function LeadForm({ defaultValues, onSubmit, onCancel, submitLabel = 'Save' }: LeadFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LeadFormData, unknown, LeadFormData>({
    resolver: zodResolver(leadSchema) as never,
    defaultValues: {
      title: defaultValues?.title ?? '',
      contactName: defaultValues?.contactName ?? '',
      contactEmail: defaultValues?.contactEmail ?? '',
      contactPhone: defaultValues?.contactPhone ?? '',
      company: defaultValues?.company ?? '',
      status: defaultValues?.status ?? 'new',
      priority: defaultValues?.priority ?? 'medium',
      source: defaultValues?.source ?? 'website',
      value: defaultValues?.value ?? 0,
      assignedTo: defaultValues?.assignedTo ?? 'Alex Johnson',
      followUpDate: defaultValues?.followUpDate ? defaultValues.followUpDate.slice(0, 10) : '',
      notes: defaultValues?.notes ?? '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Lead title *" placeholder="Enterprise CRM Implementation" error={errors.title?.message} {...register('title')} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Contact name *" placeholder="Tom Bradley" error={errors.contactName?.message} {...register('contactName')} />
        <Input label="Contact email *" type="email" placeholder="tom@company.com" error={errors.contactEmail?.message} {...register('contactEmail')} />
        <Input label="Contact phone *" placeholder="+1 (555) 000-0000" error={errors.contactPhone?.message} {...register('contactPhone')} />
        <Input label="Company" placeholder="GlobalTech Inc." error={errors.company?.message} {...register('company')} />
        <Select label="Status" options={statusOptions} error={errors.status?.message} {...register('status')} />
        <Select label="Priority" options={priorityOptions} error={errors.priority?.message} {...register('priority')} />
        <Select label="Source" options={sourceOptions} error={errors.source?.message} {...register('source')} />
        <Input label="Deal value ($) *" type="number" min="0" placeholder="5000" error={errors.value?.message} {...register('value')} />
        <Select label="Assigned to *" options={assignees} error={errors.assignedTo?.message} {...register('assignedTo')} />
        <Input label="Follow-up date *" type="date" error={errors.followUpDate?.message} {...register('followUpDate')} />
      </div>
      <TextArea label="Notes" placeholder="Any additional notes…" rows={3} error={errors.notes?.message} {...register('notes')} />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{submitLabel}</Button>
      </div>
    </form>
  )
}
