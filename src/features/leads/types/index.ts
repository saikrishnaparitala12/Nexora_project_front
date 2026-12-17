import type { ID } from '@/types/common'

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost'
export type LeadPriority = 'low' | 'medium' | 'high'
export type LeadSource = 'website' | 'referral' | 'social' | 'email' | 'cold_call' | 'event' | 'other'

export interface Lead {
  id: ID
  title: string
  contactName: string
  contactEmail: string
  contactPhone: string
  company: string
  status: LeadStatus
  priority: LeadPriority
  source: LeadSource
  value: number
  assignedTo: string
  followUpDate: string
  notes: string
  createdAt: string
  updatedAt: string
  convertedCustomerId?: ID
}
