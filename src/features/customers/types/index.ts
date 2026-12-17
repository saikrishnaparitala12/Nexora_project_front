import type { ID } from '@/types/common'

export type CustomerStatus = 'active' | 'inactive' | 'prospect'
export type CustomerType = 'individual' | 'business'

export interface Customer {
  id: ID
  name: string
  email: string
  phone: string
  company: string
  type: CustomerType
  status: CustomerStatus
  address: string
  city: string
  country: string
  notes: string
  createdAt: string
  updatedAt: string
  totalRevenue: number
  tags: string[]
}
