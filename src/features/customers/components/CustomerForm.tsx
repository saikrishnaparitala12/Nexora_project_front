import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { customerSchema, type CustomerFormData } from '../schemas'
import type { Customer } from '../types'
import { Input, TextArea, Select } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

interface CustomerFormProps {
  defaultValues?: Partial<Customer>
  onSubmit: (data: CustomerFormData) => Promise<void>
  onCancel: () => void
  submitLabel?: string
}

export function CustomerForm({ defaultValues, onSubmit, onCancel, submitLabel = 'Save' }: CustomerFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CustomerFormData, unknown, CustomerFormData>({
    resolver: zodResolver(customerSchema) as never,
    defaultValues: {
      name: defaultValues?.name ?? '',
      email: defaultValues?.email ?? '',
      phone: defaultValues?.phone ?? '',
      company: defaultValues?.company ?? '',
      type: defaultValues?.type ?? 'business',
      status: defaultValues?.status ?? 'active',
      address: defaultValues?.address ?? '',
      city: defaultValues?.city ?? '',
      country: defaultValues?.country ?? '',
      notes: defaultValues?.notes ?? '',
      tags: defaultValues?.tags ?? [],
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Full name *" placeholder="Sarah Mitchell" error={errors.name?.message} {...register('name')} />
        <Input label="Email *" type="email" placeholder="sarah@company.com" error={errors.email?.message} {...register('email')} />
        <Input label="Phone *" placeholder="+1 (555) 000-0000" error={errors.phone?.message} {...register('phone')} />
        <Input label="Company" placeholder="Acme Corp" error={errors.company?.message} {...register('company')} />
        <Select label="Type" options={[{ label: 'Business', value: 'business' }, { label: 'Individual', value: 'individual' }]} error={errors.type?.message} {...register('type')} />
        <Select label="Status" options={[{ label: 'Active', value: 'active' }, { label: 'Inactive', value: 'inactive' }, { label: 'Prospect', value: 'prospect' }]} error={errors.status?.message} {...register('status')} />
        <Input label="Address" placeholder="123 Main St" error={errors.address?.message} {...register('address')} />
        <Input label="City" placeholder="San Francisco" error={errors.city?.message} {...register('city')} />
        <Input label="Country" placeholder="US" error={errors.country?.message} {...register('country')} />
      </div>
      <TextArea label="Notes" placeholder="Any additional notes…" rows={3} error={errors.notes?.message} {...register('notes')} />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{submitLabel}</Button>
      </div>
    </form>
  )
}
