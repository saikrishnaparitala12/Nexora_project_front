import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { workflowService } from '@/services/workflow.service'
import type { Workflow, WorkflowCard } from '../types'

const KEY = 'workflows'

export function useWorkflows() {
  return useQuery({ queryKey: [KEY], queryFn: () => workflowService.getAll() })
}

export function useWorkflow(id: string) {
  return useQuery({ queryKey: [KEY, id], queryFn: () => workflowService.getById(id) })
}

export function useMoveCard() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ workflowId, cardId, stageId }: { workflowId: string; cardId: string; stageId: string }) =>
      workflowService.moveCard(workflowId, cardId, stageId),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useAddCard() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ workflowId, data }: { workflowId: string; data: Omit<WorkflowCard, 'id' | 'createdAt'> }) =>
      workflowService.addCard(workflowId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useDeleteCard() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ workflowId, cardId }: { workflowId: string; cardId: string }) =>
      workflowService.deleteCard(workflowId, cardId),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useCreateWorkflow() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>) => workflowService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}
