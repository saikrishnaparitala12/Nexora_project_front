import { Users, TrendingUp, CheckSquare, DollarSign, Receipt, Activity } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { AppLayout } from '@/app/layouts/AppLayout'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/data-display/StatCard'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { StatusBadge, PriorityBadge } from '@/components/ui/Badge'
import { Skeleton, CardSkeleton } from '@/components/ui/Skeleton'
import { ErrorState } from '@/components/ui/EmptyState'
import { Avatar } from '@/components/ui/Avatar'
import { formatCurrency, formatRelativeDate, formatDate } from '@/lib/utils'
import {
  useDashboardStats, useRevenueChart, useLeadsByStatus,
  useRecentActivity, useUpcomingTasks, useRecentInvoices,
} from '../hooks/useDashboard'

export function DashboardPage() {
  const stats = useDashboardStats()
  const revenue = useRevenueChart()
  const leadStatus = useLeadsByStatus()
  const activity = useRecentActivity()
  const tasks = useUpcomingTasks()
  const invoices = useRecentInvoices()

  return (
    <AppLayout title="Overview">
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <PageHeader
          title="Overview"
          description="Your business at a glance"
        />

        {/* Stat cards */}
        {stats.isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : stats.error ? (
          <ErrorState onRetry={() => stats.refetch()} />
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatCard title="Total Customers" value={stats.data!.totalCustomers} icon={<Users className="h-5 w-5" />} trend={{ value: 14, label: 'vs last month' }} iconColor="text-blue-600 bg-blue-50" />
            <StatCard title="Active Leads" value={stats.data!.activeLeads} icon={<TrendingUp className="h-5 w-5" />} trend={{ value: 8, label: 'vs last month' }} iconColor="text-purple-600 bg-purple-50" />
            <StatCard title="Pending Tasks" value={stats.data!.pendingTasks} icon={<CheckSquare className="h-5 w-5" />} trend={{ value: -2, label: 'vs last week' }} iconColor="text-orange-600 bg-orange-50" />
            <StatCard title="Total Revenue" value={formatCurrency(stats.data!.totalRevenue)} icon={<DollarSign className="h-5 w-5" />} trend={{ value: 22, label: 'vs last month' }} iconColor="text-green-600 bg-green-50" />
            <StatCard title="Outstanding" value={formatCurrency(stats.data!.outstandingInvoices)} icon={<Receipt className="h-5 w-5" />} trend={{ value: -5, label: 'vs last month' }} iconColor="text-red-600 bg-red-50" />
          </div>
        )}

        {/* Charts row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Revenue chart */}
          <Card padding="md" className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Revenue Overview</CardTitle>
              <span className="text-xs text-neutral-400">Last 6 months</span>
            </CardHeader>
            {revenue.isLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={revenue.data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v: unknown) => [typeof v === 'number' ? formatCurrency(v) : String(v), '']} contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                  <Area type="monotone" dataKey="target" stroke="#e2e8f0" strokeWidth={1.5} fill="none" strokeDasharray="4 4" name="Target" />
                  <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fill="url(#revGrad)" name="Revenue" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Lead status */}
          <Card padding="md">
            <CardHeader>
              <CardTitle>Leads by Status</CardTitle>
            </CardHeader>
            {leadStatus.isLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <div className="space-y-2">
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={leadStatus.data} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={2} dataKey="count">
                      {leadStatus.data?.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: unknown) => [String(v), 'leads']} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-1.5">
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
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Recent activity */}
          <Card padding="md" className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <Activity className="h-4 w-4 text-neutral-400" />
            </CardHeader>
            {activity.isLoading ? (
              <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : (
              <div className="space-y-3">
                {activity.data?.map(item => (
                  <div key={item.id} className="flex items-start gap-2.5">
                    <Avatar name={item.user} size="xs" className="mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-neutral-700 leading-snug">{item.description}</p>
                      <p className="text-xs text-neutral-400 mt-0.5">{formatRelativeDate(item.time)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Upcoming tasks */}
          <Card padding="md" className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Upcoming Tasks</CardTitle>
              <CheckSquare className="h-4 w-4 text-neutral-400" />
            </CardHeader>
            {tasks.isLoading ? (
              <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : (
              <div className="space-y-2.5">
                {tasks.data?.map(task => (
                  <div key={task.id} className="flex items-start gap-2.5">
                    <div className="mt-0.5">
                      <PriorityBadge priority={task.priority} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-neutral-800 truncate">{task.title}</p>
                      <p className="text-xs text-neutral-400">{formatDate(task.dueDate)}</p>
                    </div>
                    <StatusBadge status={task.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent invoices */}
          <Card padding="md" className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Recent Invoices</CardTitle>
              <Receipt className="h-4 w-4 text-neutral-400" />
            </CardHeader>
            {invoices.isLoading ? (
              <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : (
              <div className="space-y-2.5">
                {invoices.data?.map(inv => (
                  <div key={inv.id} className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-neutral-800 truncate">{inv.customerName}</p>
                      <p className="text-xs text-neutral-400">{inv.number}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-semibold text-neutral-900">{formatCurrency(inv.total)}</p>
                      <StatusBadge status={inv.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
