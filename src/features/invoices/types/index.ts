import type { ID } from '@/types/common'

export type InvoiceStatus = 'draft' | 'unpaid' | 'partially_paid' | 'paid' | 'overdue'

export interface InvoiceLineItem {
  id: ID
  description: string
  quantity: number
  unitPrice: number
  discount: number
  total: number
}

export interface PaymentRecord {
  id: ID
  amount: number
  date: string
  method: string
  note: string
}

export interface Invoice {
  id: ID
  number: string
  customerId: ID
  customerName: string
  status: InvoiceStatus
  lineItems: InvoiceLineItem[]
  subtotal: number
  discountTotal: number
  taxRate: number
  taxAmount: number
  total: number
  amountPaid: number
  amountDue: number
  dueDate: string
  notes: string
  payments: PaymentRecord[]
  createdAt: string
  updatedAt: string
}
