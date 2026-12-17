import type { ID } from '@/types/common'

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Task {
  id: ID
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assignedTo: string
  dueDate: string
  relatedTo?: { type: 'customer' | 'lead'; id: ID; name: string }
  tags: string[]
  createdAt: string
  updatedAt: string
  completedAt?: string
}
