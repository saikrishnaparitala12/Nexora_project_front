import { mockLeads } from '@/mocks/leads.mock'
import type { Lead } from '@/features/leads/types'
import { generateId } from '@/lib/utils'

let store = [...mockLeads]

function delay(ms = 400) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export const leadService = {
  async getAll(): Promise<Lead[]> {
    await delay()
    return [...store]
  },

  async getById(id: string): Promise<Lead | undefined> {
    await delay()
    return store.find(l => l.id === id)
  },

  async create(data: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lead> {
    await delay()
    const lead: Lead = {
      ...data,
      id: `lead-${generateId()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    store = [lead, ...store]
    return lead
  },

  async update(id: string, data: Partial<Lead>): Promise<Lead> {
    await delay()
    store = store.map(l => l.id === id ? { ...l, ...data, updatedAt: new Date().toISOString() } : l)
    const updated = store.find(l => l.id === id)
    if (!updated) throw new Error('Lead not found')
    return updated
  },

  async delete(id: string): Promise<void> {
    await delay()
    store = store.filter(l => l.id !== id)
  },

  async updateStatus(id: string, status: Lead['status']): Promise<Lead> {
    return leadService.update(id, { status })
  },
}
