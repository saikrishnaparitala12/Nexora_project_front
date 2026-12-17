import { AppLayout } from '@/app/layouts/AppLayout'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/EmptyState'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { useRevenueChart, useLeadsByStatus, useInvoiceBreakdown } from '@/features/dashboard/hooks/useDashboard'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { mockCustomerGrowth } from '@/mocks/dashboard.mock'
import { usePermission } from '@/hooks/usePermission'
import { AccessDenied } from '@/components/common/PermissionGate'
import { formatCurrency } from '@/lib/utils'

export function ReportsPage() {
  const canView = usePermission('reports_view')
  const revenue = useRevenueChart()
  const leadStatus = useLeadsByStatus()
  const invoiceBreakdown = useInvoiceBreakdown()
  const { data: tasks = [], isLoading: tasksLoading, isError: tasksError, refetch: refetchTasks } = useTasks()

  const taskCompletion = [
    { name: 'Completed', value: tasks.filter(t => t.status === 'completed').length, color: '#22c55e' },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'in_progress').length, color: '#3b82f6' },
    { name: 'Review', value: tasks.filter(t => t.status === 'review').length, color: '#f59e0b' },
    { name: 'To Do', value: tasks.filter(t => t.status === 'todo').length, color: '#94a3b8' },
  ]

  if (!canView) {
    return (
      <AppLayout title="Reports">
        <div className="p-4 sm:p-6">
          <AccessDenied message="Reports are available to Owners and Admins only." />
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Reports">
      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        <PageHeader title="Reports" description="Demo data — sample analytics overview" />

        <div className="rounded-xl border border-brand-100 bg-brand-50 px-4 py-3">
          <p className="text-xs font-medium text-brand-700">Sample data — charts show illustrative figures for this demo workspace.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Revenue Overview (Last 6 Months)</CardTitle>
          </CardHeader>
          {revenue.isLoading ? <Skeleton className="h-56 w-full rounded-lg" /> : revenue.isError ? <ErrorState title="Revenue data unavailable" onRetry={() => revenue.refetch()} /> : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenue.data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: unknown) => [typeof v === 'number' ? formatCurrency(v) : String(v), '']} contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="target" stroke="#e2e8f0" strokeWidth={1.5} fill="none" strokeDasharray="4 4" name="Target" />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} fill="url(#rg)" name="Revenue" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Customer Growth</CardTitle></CardHeader>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={mockCustomerGrowth} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="customers" fill="#2563eb" radius={[4, 4, 0, 0]} name="Customers" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <CardHeader><CardTitle>Lead Status Breakdown</CardTitle></CardHeader>
            {leadStatus.isLoading ? <Skeleton className="h-48 w-full rounded-lg" /> : leadStatus.isError ? <ErrorState title="Lead data unavailable" onRetry={() => leadStatus.refetch()} /> : (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="50%" height={180}>
                  <PieChart>
                    <Pie data={leadStatus.data} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="count">
                      {leadStatus.data?.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: unknown) => [String(v), 'leads']} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {leadStatus.data?.map(item => (
                    <div key={item.status} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
                        <span className="text-neutral-600">{item.status}</span>
                      </div>
                      <span className="font-medium text-neutral-900">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader><CardTitle>Invoice Status Breakdown</CardTitle></CardHeader>
            {invoiceBreakdown.isLoading ? <Skeleton className="h-48 w-full rounded-lg" /> : invoiceBreakdown.isError ? <ErrorState title="Invoice data unavailable" onRetry={() => invoiceBreakdown.refetch()} /> : invoiceBreakdown.data?.length ? (
              <div className="space-y-2.5">
                {invoiceBreakdown.data?.map(item => (
                  <div key={item.status} className="flex items-center gap-3">
                    <span className="w-24 text-xs text-neutral-600 shrink-0">{item.status}</span>
                    <div className="flex-1 h-2 rounded-full bg-neutral-100 overflow-hidden">
                      <div className="h-full rounded-full" style={{ background: item.color, width: `${(item.count / 6) * 100}%` }} />
                    </div>
                    <span className="text-xs font-medium text-neutral-900 w-20 text-right">{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
            ) : <p className="py-8 text-center text-sm text-neutral-500">No invoice data available yet.</p>}
          </Card>

          <Card>
            <CardHeader><CardTitle>Task Completion</CardTitle></CardHeader>
            {tasksLoading ? <Skeleton className="h-48 w-full rounded-lg" /> : tasksError ? <ErrorState title="Task data unavailable" onRetry={() => refetchTasks()} /> : tasks.length === 0 ? <p className="py-8 text-center text-sm text-neutral-500">No tasks available yet.</p> : <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie data={taskCompletion} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
                    {taskCompletion.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {taskCompletion.map(item => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
                      <span className="text-neutral-600">{item.name}</span>
                    </div>
                    <span className="font-medium text-neutral-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>}
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
