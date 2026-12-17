import { mockInvoices } from '@/mocks/invoices.mock'
import type { Invoice } from '@/features/invoices/types'
import { generateId } from '@/lib/utils'

let store = [...mockInvoices]

function delay(ms = 400) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function nextNumber(): string {
  const max = store.reduce((n, inv) => {
    const num = parseInt(inv.number.split('-')[2] ?? '0')
    return num > n ? num : n
  }, 0)
  return `INV-2024-${String(max + 1).padStart(3, '0')}`
}

export const invoiceService = {
  async getAll(): Promise<Invoice[]> {
    await delay()
    return [...store]
  },

  async getById(id: string): Promise<Invoice | undefined> {
    await delay()
    return store.find(i => i.id === id)
  },

  async create(data: Omit<Invoice, 'id' | 'number' | 'createdAt' | 'updatedAt'>): Promise<Invoice> {
    await delay()
    const invoice: Invoice = {
      ...data,
      id: `inv-${generateId()}`,
      number: nextNumber(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    store = [invoice, ...store]
    return invoice
  },

  async update(id: string, data: Partial<Invoice>): Promise<Invoice> {
    await delay()
    store = store.map(i => i.id === id ? { ...i, ...data, updatedAt: new Date().toISOString() } : i)
    const updated = store.find(i => i.id === id)
    if (!updated) throw new Error('Invoice not found')
    return updated
  },

  async delete(id: string): Promise<void> {
    await delay()
    store = store.filter(i => i.id !== id)
  },
}
