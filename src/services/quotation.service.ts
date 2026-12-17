import { mockQuotations } from '@/mocks/quotations.mock'
import type { Quotation } from '@/features/quotations/types'
import { generateId } from '@/lib/utils'

let store = [...mockQuotations]

function delay(ms = 400) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function nextNumber(): string {
  const max = store.reduce((n, q) => {
    const num = parseInt(q.number.split('-')[2] ?? '0')
    return num > n ? num : n
  }, 0)
  return `QT-2024-${String(max + 1).padStart(3, '0')}`
}

export const quotationService = {
  async getAll(): Promise<Quotation[]> {
    await delay()
    return [...store]
  },

  async getById(id: string): Promise<Quotation | undefined> {
    await delay()
    return store.find(q => q.id === id)
  },

  async create(data: Omit<Quotation, 'id' | 'number' | 'createdAt' | 'updatedAt'>): Promise<Quotation> {
    await delay()
    const quotation: Quotation = {
      ...data,
      id: `quot-${generateId()}`,
      number: nextNumber(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    store = [quotation, ...store]
    return quotation
  },

  async update(id: string, data: Partial<Quotation>): Promise<Quotation> {
    await delay()
    store = store.map(q => q.id === id ? { ...q, ...data, updatedAt: new Date().toISOString() } : q)
    const updated = store.find(q => q.id === id)
    if (!updated) throw new Error('Quotation not found')
    return updated
  },

  async delete(id: string): Promise<void> {
    await delay()
    store = store.filter(q => q.id !== id)
  },
}
