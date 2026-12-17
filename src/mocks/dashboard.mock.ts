export const mockDashboardStats = {
  totalCustomers: 8,
  activeLeads: 5,
  pendingTasks: 6,
  totalRevenue: 159650,
  outstandingInvoices: 16699.2,
}

export const mockRevenueChart = [
  { month: 'Jun', revenue: 18200, target: 20000 },
  { month: 'Jul', revenue: 22400, target: 22000 },
  { month: 'Aug', revenue: 19800, target: 22000 },
  { month: 'Sep', revenue: 26100, target: 24000 },
  { month: 'Oct', revenue: 31500, target: 28000 },
  { month: 'Nov', revenue: 41650, target: 35000 },
]

export const mockLeadsByStatus = [
  { status: 'New', count: 1, color: '#94a3b8' },
  { status: 'Contacted', count: 1, color: '#60a5fa' },
  { status: 'Qualified', count: 2, color: '#f59e0b' },
  { status: 'Proposal', count: 2, color: '#a78bfa' },
  { status: 'Won', count: 1, color: '#22c55e' },
  { status: 'Lost', count: 1, color: '#ef4444' },
]

export const mockRecentActivity = [
  { id: 'act-1', type: 'lead_won', description: 'Lead "ShopBrooks" marked as Won', user: 'Alex Johnson', time: '2024-11-25T10:00:00Z' },
  { id: 'act-2', type: 'invoice_paid', description: 'Invoice INV-2024-001 paid by Acme Corporation', user: 'System', time: '2024-11-10T10:00:00Z' },
  { id: 'act-3', type: 'customer_added', description: 'New customer David Chen added', user: 'Sarah Kim', time: '2024-11-01T14:00:00Z' },
  { id: 'act-4', type: 'quotation_sent', description: 'Quotation QT-2024-002 sent to Thornton Design Co.', user: 'Alex Johnson', time: '2024-11-18T09:00:00Z' },
  { id: 'act-5', type: 'task_completed', description: 'Task "Update CRM documentation" completed', user: 'Sarah Kim', time: '2024-11-20T16:00:00Z' },
  { id: 'act-6', type: 'lead_created', description: 'New lead "Pierce Consulting" created', user: 'Sarah Kim', time: '2024-11-15T14:00:00Z' },
]

export const mockCustomerGrowth = [
  { month: 'Jun', customers: 3 },
  { month: 'Jul', customers: 4 },
  { month: 'Aug', customers: 5 },
  { month: 'Sep', customers: 5 },
  { month: 'Oct', customers: 6 },
  { month: 'Nov', customers: 8 },
]

export const mockInvoiceBreakdown = [
  { status: 'Paid', count: 2, amount: 15984, color: '#22c55e' },
  { status: 'Unpaid', count: 1, amount: 1620, color: '#f59e0b' },
  { status: 'Partially Paid', count: 1, amount: 9007.2, color: '#60a5fa' },
  { status: 'Overdue', count: 1, amount: 5184, color: '#ef4444' },
  { status: 'Draft', count: 1, amount: 6048, color: '#94a3b8' },
]
