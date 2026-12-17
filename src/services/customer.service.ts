import { mockCustomers } from '@/mocks/customers.mock'
import type { Customer } from '@/features/customers/types'
import { generateId } from '@/lib/utils'

let store = [...mockCustomers]

function delay(ms = 400) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export const customerService = {
  async getAll(): Promise<Customer[]> {
    await delay()
    return [...store]
  },

  async getById(id: string): Promise<Customer | undefined> {
    await delay()
    return store.find(c => c.id === id)
  },

  async create(data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalRevenue'>): Promise<Customer> {
    await delay()
    const customer: Customer = {
      ...data,
      id: `cust-${generateId()}`,
      totalRevenue: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    store = [customer, ...store]
    return customer
  },

  async update(id: string, data: Partial<Customer>): Promise<Customer> {
    await delay()
    store = store.map(c => c.id === id ? { ...c, ...data, updatedAt: new Date().toISOString() } : c)
    const updated = store.find(c => c.id === id)
    if (!updated) throw new Error('Customer not found')
    return updated
  },

  async delete(id: string): Promise<void> {
    await delay()
    store = store.filter(c => c.id !== id)
  },
}
