import { mockTasks } from '@/mocks/tasks.mock'
import type { Task } from '@/features/tasks/types'
import { generateId } from '@/lib/utils'

let store = [...mockTasks]

function delay(ms = 400) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export const taskService = {
  async getAll(): Promise<Task[]> {
    await delay()
    return [...store]
  },

  async getById(id: string): Promise<Task | undefined> {
    await delay()
    return store.find(t => t.id === id)
  },

  async create(data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    await delay()
    const task: Task = {
      ...data,
      id: `task-${generateId()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    store = [task, ...store]
    return task
  },

  async update(id: string, data: Partial<Task>): Promise<Task> {
    await delay()
    store = store.map(t => t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t)
    const updated = store.find(t => t.id === id)
    if (!updated) throw new Error('Task not found')
    return updated
  },

  async delete(id: string): Promise<void> {
    await delay()
    store = store.filter(t => t.id !== id)
  },

  async updateStatus(id: string, status: Task['status']): Promise<Task> {
    const completedAt = status === 'completed' ? new Date().toISOString() : undefined
    return taskService.update(id, { status, completedAt })
  },
}
