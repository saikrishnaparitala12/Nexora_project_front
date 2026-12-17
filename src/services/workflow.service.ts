import { mockWorkflows } from '@/mocks/workflows.mock'
import type { Workflow, WorkflowCard } from '@/features/workflows/types'
import { generateId } from '@/lib/utils'

let store = [...mockWorkflows]

function delay(ms = 400) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export const workflowService = {
  async getAll(): Promise<Workflow[]> {
    await delay()
    return [...store]
  },

  async getById(id: string): Promise<Workflow | undefined> {
    await delay()
    return store.find(w => w.id === id)
  },

  async create(data: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt'>): Promise<Workflow> {
    await delay()
    const workflow: Workflow = {
      ...data,
      id: `wf-${generateId()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    store = [workflow, ...store]
    return workflow
  },

  async update(id: string, data: Partial<Workflow>): Promise<Workflow> {
    await delay()
    store = store.map(w => w.id === id ? { ...w, ...data, updatedAt: new Date().toISOString() } : w)
    const updated = store.find(w => w.id === id)
    if (!updated) throw new Error('Workflow not found')
    return updated
  },

  async moveCard(workflowId: string, cardId: string, targetStageId: string): Promise<Workflow> {
    await delay(200)
    store = store.map(w => {
      if (w.id !== workflowId) return w
      return {
        ...w,
        cards: w.cards.map(c => c.id === cardId ? { ...c, stageId: targetStageId } : c),
        updatedAt: new Date().toISOString(),
      }
    })
    const updated = store.find(w => w.id === workflowId)
    if (!updated) throw new Error('Workflow not found')
    return updated
  },

  async addCard(workflowId: string, data: Omit<WorkflowCard, 'id' | 'createdAt'>): Promise<Workflow> {
    await delay()
    const card: WorkflowCard = { ...data, id: `card-${generateId()}`, createdAt: new Date().toISOString() }
    store = store.map(w => w.id === workflowId ? { ...w, cards: [...w.cards, card], updatedAt: new Date().toISOString() } : w)
    const updated = store.find(w => w.id === workflowId)
    if (!updated) throw new Error('Workflow not found')
    return updated
  },

  async deleteCard(workflowId: string, cardId: string): Promise<Workflow> {
    await delay()
    store = store.map(w => w.id === workflowId ? { ...w, cards: w.cards.filter(c => c.id !== cardId), updatedAt: new Date().toISOString() } : w)
    const updated = store.find(w => w.id === workflowId)
    if (!updated) throw new Error('Workflow not found')
    return updated
  },
}
