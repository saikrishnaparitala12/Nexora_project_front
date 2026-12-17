import { z } from 'zod'

export const taskSchema = z.object({
  title: z.string().min(2, 'Title is required'),
  description: z.string().default(''),
  status: z.enum(['todo', 'in_progress', 'review', 'completed']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  assignedTo: z.string().min(1, 'Assign to someone'),
  dueDate: z.string().min(1, 'Due date is required'),
  tags: z.array(z.string()).default([]),
})

export type TaskFormData = z.infer<typeof taskSchema>
