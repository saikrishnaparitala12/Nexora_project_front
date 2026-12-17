import type { ID } from '@/types/common'

export type QuotationStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'

export interface LineItem {
  id: ID
  description: string
  quantity: number
  unitPrice: number
  discount: number
  total: number
}

export interface Quotation {
  id: ID
  number: string
  customerId: ID
  customerName: string
  status: QuotationStatus
  lineItems: LineItem[]
  subtotal: number
  discountTotal: number
  taxRate: number
  taxAmount: number
  total: number
  notes: string
  validUntil: string
  createdAt: string
  updatedAt: string
}
