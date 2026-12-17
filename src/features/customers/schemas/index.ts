import { z } from 'zod'

export const customerSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  company: z.string().default(''),
  type: z.enum(['individual', 'business']),
  status: z.enum(['active', 'inactive', 'prospect']),
  address: z.string().default(''),
  city: z.string().default(''),
  country: z.string().default(''),
  notes: z.string().default(''),
  tags: z.array(z.string()).default([]),
})

export type CustomerFormData = z.infer<typeof customerSchema>
