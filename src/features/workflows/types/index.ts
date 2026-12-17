import type { ID } from '@/types/common'

export interface WorkflowStage {
  id: ID
  name: string
  order: number
  color: string
}

export interface WorkflowCard {
  id: ID
  title: string
  description: string
  stageId: ID
  assignedTo: string
  dueDate?: string
  priority: 'low' | 'medium' | 'high'
  createdAt: string
}

export interface Workflow {
  id: ID
  name: string
  description: string
  stages: WorkflowStage[]
  cards: WorkflowCard[]
  createdAt: string
  updatedAt: string
}
