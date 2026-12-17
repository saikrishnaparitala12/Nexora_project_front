import { useQuery } from '@tanstack/react-query'
import { mockDashboardStats, mockRevenueChart, mockLeadsByStatus, mockRecentActivity, mockInvoiceBreakdown } from '@/mocks/dashboard.mock'
import { customerService } from '@/services/customer.service'
import { taskService } from '@/services/task.service'
import { invoiceService } from '@/services/invoice.service'

function delay(ms = 600) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => { await delay(); return mockDashboardStats },
  })
}

export function useRevenueChart() {
  return useQuery({
    queryKey: ['dashboard', 'revenue'],
    queryFn: async () => { await delay(); return mockRevenueChart },
  })
}

export function useLeadsByStatus() {
  return useQuery({
    queryKey: ['dashboard', 'leads-status'],
    queryFn: async () => { await delay(); return mockLeadsByStatus },
  })
}

export function useRecentActivity() {
  return useQuery({
    queryKey: ['dashboard', 'activity'],
    queryFn: async () => { await delay(); return mockRecentActivity },
  })
}

export function useInvoiceBreakdown() {
  return useQuery({
    queryKey: ['dashboard', 'invoices'],
    queryFn: async () => { await delay(); return mockInvoiceBreakdown },
  })
}

export function useUpcomingTasks() {
  return useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskService.getAll(),
    select: tasks => tasks.filter(t => t.status !== 'completed').slice(0, 5),
  })
}

export function useRecentCustomers() {
  return useQuery({
    queryKey: ['customers'],
    queryFn: () => customerService.getAll(),
    select: customers => customers.slice(0, 5),
  })
}

export function useRecentInvoices() {
  return useQuery({
    queryKey: ['invoices'],
    queryFn: () => invoiceService.getAll(),
    select: invoices => invoices.slice(0, 5),
  })
}
