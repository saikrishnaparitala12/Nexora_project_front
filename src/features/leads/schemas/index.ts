import { z } from 'zod'

export const leadSchema = z.object({
  title: z.string().min(2, 'Title is required'),
  contactName: z.string().min(2, 'Contact name is required'),
  contactEmail: z.string().email('Enter a valid email'),
  contactPhone: z.string().min(7, 'Enter a valid phone'),
  company: z.string().default(''),
  status: z.enum(['new', 'contacted', 'qualified', 'proposal', 'won', 'lost']),
  priority: z.enum(['low', 'medium', 'high']),
  source: z.enum(['website', 'referral', 'social', 'email', 'cold_call', 'event', 'other']),
  value: z.coerce.number().min(0, 'Value must be positive'),
  assignedTo: z.string().min(1, 'Assign to someone'),
  followUpDate: z.string().min(1, 'Follow-up date is required'),
  notes: z.string().default(''),
})

export type LeadFormData = z.infer<typeof leadSchema>
