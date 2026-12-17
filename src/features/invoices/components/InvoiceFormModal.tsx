import { useState, useCallback } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input, Select, TextArea } from '@/components/ui/Input'
import { useCreateInvoice, useUpdateInvoice } from '../hooks/useInvoices'
import { useToast } from '@/app/providers/ToastProvider'
import { generateId } from '@/lib/utils'
import type { Invoice, InvoiceLineItem } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  defaultValues?: Invoice
}

const CUSTOMERS = [
  { label: 'Acme Corporation', value: 'cust-001|Acme Corporation' },
  { label: 'Thornton Design Co.', value: 'cust-002|Thornton Design Co.' },
  { label: 'Priya Sharma', value: 'cust-003|Priya Sharma' },
  { label: 'Bright Coaching', value: 'cust-005|Bright Coaching' },
  { label: 'Park Studio', value: 'cust-007|Park Studio' },
  { label: 'Foster & Associates Law', value: 'cust-008|Foster & Associates Law' },
]

function calcItem(item: InvoiceLineItem): InvoiceLineItem {
  const total = item.quantity * item.unitPrice * (1 - item.discount / 100)
  return { ...item, total: Math.round(total * 100) / 100 }
}

function calcTotals(items: InvoiceLineItem[], taxRate: number) {
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const discountTotal = items.reduce((s, i) => s + i.quantity * i.unitPrice * (i.discount / 100), 0)
  const taxAmount = (subtotal - discountTotal) * (taxRate / 100)
  const total = subtotal - discountTotal + taxAmount
  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discountTotal: Math.round(discountTotal * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    total: Math.round(total * 100) / 100,
  }
}

export function InvoiceFormModal({ open, onClose, defaultValues }: Props) {
  const { success } = useToast()
  const createMutation = useCreateInvoice()
  const updateMutation = useUpdateInvoice()

  const [customer, setCustomer] = useState(
    defaultValues ? `${defaultValues.customerId}|${defaultValues.customerName}` : ''
  )
  const [status, setStatus] = useState<Invoice['status']>(defaultValues?.status ?? 'draft')
  const [taxRate, setTaxRate] = useState(defaultValues?.taxRate ?? 8)
  const [dueDate, setDueDate] = useState(defaultValues?.dueDate?.slice(0, 10) ?? '')
  const [notes, setNotes] = useState(defaultValues?.notes ?? '')
  const [items, setItems] = useState<InvoiceLineItem[]>(
    defaultValues?.lineItems ?? [{ id: generateId(), description: '', quantity: 1, unitPrice: 0, discount: 0, total: 0 }]
  )
  const [saving, setSaving] = useState(false)

  const totals = calcTotals(items, taxRate)

  const updateItem = useCallback((id: string, field: keyof InvoiceLineItem, value: string | number) => {
    setItems(prev => prev.map(item => item.id === id ? calcItem({ ...item, [field]: value }) : item))
  }, [])

  const addItem = () => setItems(prev => [...prev, { id: generateId(), description: '', quantity: 1, unitPrice: 0, discount: 0, total: 0 }])
  const removeItem = (id: string) => setItems(prev => prev.filter(i => i.id !== id))

  async function handleSave() {
    if (!customer || items.some(i => !i.description)) return
    const [customerId, customerName] = customer.split('|')
    setSaving(true)
    try {
      const payload = {
        customerId, customerName, status, lineItems: items, ...totals, taxRate, notes,
        dueDate: dueDate ? new Date(dueDate).toISOString() : new Date().toISOString(),
        amountPaid: defaultValues?.amountPaid ?? 0,
        amountDue: totals.total - (defaultValues?.amountPaid ?? 0),
        payments: defaultValues?.payments ?? [],
      }
      if (defaultValues) {
        await updateMutation.mutateAsync({ id: defaultValues.id, data: payload })
        success('Invoice updated')
      } else {
        await createMutation.mutateAsync(payload)
        success('Invoice created')
      }
      onClose()
    } finally { setSaving(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title={defaultValues ? 'Edit Invoice' : 'New Invoice'} size="xl"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} loading={saving} disabled={!customer}>Save Invoice</Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Customer *" options={CUSTOMERS} placeholder="Select customer…" value={customer} onChange={e => setCustomer(e.target.value)} />
          <Select label="Status" options={[
            { label: 'Draft', value: 'draft' }, { label: 'Unpaid', value: 'unpaid' },
            { label: 'Partially Paid', value: 'partially_paid' }, { label: 'Paid', value: 'paid' }, { label: 'Overdue', value: 'overdue' },
          ]} value={status} onChange={e => setStatus(e.target.value as Invoice['status'])} />
          <Input label="Due date" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          <Input label="Tax rate (%)" type="number" min="0" max="100" value={taxRate} onChange={e => setTaxRate(Number(e.target.value))} />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-neutral-700">Line Items</p>
            <Button type="button" variant="ghost" size="sm" onClick={addItem}><Plus className="h-3.5 w-3.5" />Add Item</Button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full min-w-[540px] text-xs">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="text-left px-3 py-2 font-medium text-neutral-500">Description</th>
                  <th className="text-right px-3 py-2 font-medium text-neutral-500 w-16">Qty</th>
                  <th className="text-right px-3 py-2 font-medium text-neutral-500 w-24">Unit Price</th>
                  <th className="text-right px-3 py-2 font-medium text-neutral-500 w-16">Disc %</th>
                  <th className="text-right px-3 py-2 font-medium text-neutral-500 w-24">Total</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {items.map(item => (
                  <tr key={item.id}>
                    <td className="px-2 py-1.5">
                      <input aria-label="Item description" className="w-full rounded px-1.5 py-1 text-xs bg-transparent placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" placeholder="Item description" value={item.description} onChange={e => updateItem(item.id, 'description', e.target.value)} />
                    </td>
                    <td className="px-2 py-1.5">
                      <input aria-label="Quantity" type="number" min="1" className="w-full rounded px-1.5 py-1 text-xs text-right bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" value={item.quantity} onChange={e => updateItem(item.id, 'quantity', Number(e.target.value))} />
                    </td>
                    <td className="px-2 py-1.5">
                      <input aria-label="Unit price" type="number" min="0" step="0.01" className="w-full rounded px-1.5 py-1 text-xs text-right bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" value={item.unitPrice} onChange={e => updateItem(item.id, 'unitPrice', Number(e.target.value))} />
                    </td>
                    <td className="px-2 py-1.5">
                      <input aria-label="Discount percentage" type="number" min="0" max="100" className="w-full rounded px-1.5 py-1 text-xs text-right bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" value={item.discount} onChange={e => updateItem(item.id, 'discount', Number(e.target.value))} />
                    </td>
                    <td className="px-3 py-1.5 text-right font-medium text-neutral-900">${item.total.toFixed(2)}</td>
                    <td className="px-2 py-1.5">
                      <button type="button" aria-label="Remove line item" onClick={() => removeItem(item.id)} disabled={items.length === 1} className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-400 hover:bg-danger-50 hover:text-danger-600 disabled:opacity-30">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end">
          <div className="w-56 space-y-1.5 text-sm">
            <div className="flex justify-between text-neutral-600"><span>Subtotal</span><span>${totals.subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-neutral-600"><span>Discount</span><span>-${totals.discountTotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-neutral-600"><span>Tax ({taxRate}%)</span><span>${totals.taxAmount.toFixed(2)}</span></div>
            <div className="flex justify-between font-semibold text-neutral-900 border-t border-neutral-200 pt-1.5"><span>Total</span><span>${totals.total.toFixed(2)}</span></div>
          </div>
        </div>

        <TextArea label="Notes" placeholder="Payment terms or additional notes…" rows={2} value={notes} onChange={e => setNotes(e.target.value)} />
      </div>
    </Modal>
  )
}
