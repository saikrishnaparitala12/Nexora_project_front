import { Users, TrendingUp, CheckSquare, DollarSign, Receipt, Activity, ArrowUpRight } from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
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
      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        <PageHeader
          title="Overview"
          description="Your business at a glance"
        />

        {/* Stat cards */}
        {stats.isLoading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : stats.error ? (
          <ErrorState onRetry={() => stats.refetch()} />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            <StatCard
              title="Total Customers"
              value={stats.data!.totalCustomers}
              icon={<Users className="h-5 w-5" />}
              trend={{ value: 14, label: 'vs last month' }}
              accent="blue"
            />
            <StatCard
              title="Active Leads"
              value={stats.data!.activeLeads}
              icon={<TrendingUp className="h-5 w-5" />}
              trend={{ value: 8, label: 'vs last month' }}
              accent="violet"
            />
            <StatCard
              title="Pending Tasks"
              value={stats.data!.pendingTasks}
              icon={<CheckSquare className="h-5 w-5" />}
              trend={{ value: -2, label: 'vs last week' }}
              accent="amber"
            />
            <StatCard
              title="Total Revenue"
              value={formatCurrency(stats.data!.totalRevenue)}
              icon={<DollarSign className="h-5 w-5" />}
              trend={{ value: 22, label: 'vs last month' }}
              accent="green"
            />
            <StatCard
              title="Outstanding"
              value={formatCurrency(stats.data!.outstandingInvoices)}
              icon={<Receipt className="h-5 w-5" />}
              trend={{ value: -5, label: 'vs last month' }}
              accent="red"
            />
          </div>
        )}

        {/* Charts row */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Revenue chart */}
          <Card padding="md" className="lg:col-span-2">
            <CardHeader>
              <div>
                <CardTitle>Revenue Overview</CardTitle>
                <p className="text-xs text-neutral-400 mt-0.5">Last 6 months</p>
              </div>
              <span className="flex items-center gap-1 text-xs font-semibold text-success-600 bg-success-50 px-2 py-1 rounded-full">
                <ArrowUpRight className="h-3 w-3" />+22%
              </span>
            </CardHeader>
            {revenue.isLoading ? (
              <Skeleton className="h-52 w-full rounded-lg" />
            ) : revenue.isError ? (
              <ErrorState title="Revenue data unavailable" onRetry={() => revenue.refetch()} />
            ) : (
              <ResponsiveContainer width="100%" height={210}>
                <AreaChart data={revenue.data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.12} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="targetGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#e2e8f0" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#e2e8f0" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    formatter={(v: unknown) => [typeof v === 'number' ? formatCurrency(v) : String(v), '']}
                    contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgb(0 0 0 / 0.08)' }}
                    cursor={{ stroke: '#e2e8f0', strokeWidth: 1 }}
                  />
                  <Area type="monotone" dataKey="target" stroke="#cbd5e1" strokeWidth={1.5} fill="url(#targetGrad)" strokeDasharray="4 4" name="Target" />
                  <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2.5} fill="url(#revGrad)" name="Revenue" dot={false} activeDot={{ r: 4, fill: '#2563eb' }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Lead status donut */}
          <Card padding="md">
            <CardHeader>
              <CardTitle>Leads by Status</CardTitle>
            </CardHeader>
            {leadStatus.isLoading ? (
              <Skeleton className="h-52 w-full rounded-lg" />
            ) : leadStatus.isError ? (
              <ErrorState title="Lead data unavailable" onRetry={() => leadStatus.refetch()} />
            ) : (
              <div className="space-y-3">
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie
                      data={leadStatus.data}
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={62}
                      paddingAngle={3}
                      dataKey="count"
                      strokeWidth={0}
                    >
                      {leadStatus.data?.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip
                      formatter={(v: unknown) => [String(v), 'leads']}
                      contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e2e8f0' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {leadStatus.data?.map(item => (
                    <div key={item.status} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full shrink-0" style={{ background: item.color }} />
                        <span className="text-neutral-600 capitalize">{item.status}</span>
                      </div>
                      <span className="font-semibold text-neutral-900">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Recent activity */}
          <Card padding="md">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <Activity className="h-4 w-4 text-neutral-400" />
            </CardHeader>
            {activity.isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}
              </div>
            ) : activity.isError ? (
              <div className="py-4 text-center">
                <p className="text-xs text-neutral-500">Activity could not be loaded.</p>
                <button type="button" onClick={() => activity.refetch()} className="mt-2 text-xs font-semibold text-brand-600 hover:underline">Try again</button>
              </div>
            ) : activity.data?.length ? (
              <div className="space-y-3">
                {activity.data.map(item => (
                  <div key={item.id} className="flex items-start gap-3">
                    <Avatar name={item.user} size="xs" className="mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-neutral-700 leading-snug">{item.description}</p>
                      <p className="text-xs text-neutral-400 mt-0.5">{formatRelativeDate(item.time)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="py-4 text-center text-xs text-neutral-500">No recent activity yet.</p>}
          </Card>

          {/* Upcoming tasks */}
          <Card padding="md">
            <CardHeader>
              <CardTitle>Upcoming Tasks</CardTitle>
              <CheckSquare className="h-4 w-4 text-neutral-400" />
            </CardHeader>
            {tasks.isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}
              </div>
            ) : tasks.isError ? (
              <div className="py-4 text-center">
                <p className="text-xs text-neutral-500">Tasks could not be loaded.</p>
                <button type="button" onClick={() => tasks.refetch()} className="mt-2 text-xs font-semibold text-brand-600 hover:underline">Try again</button>
              </div>
            ) : tasks.data?.length ? (
              <div className="space-y-2.5">
                {tasks.data.map(task => (
                  <div key={task.id} className="flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-neutral-50 transition-colors">
                    <div className="mt-0.5 shrink-0">
                      <PriorityBadge priority={task.priority} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-neutral-800 truncate">{task.title}</p>
                      <p className="text-xs text-neutral-400">{formatDate(task.dueDate)}</p>
                    </div>
                    <StatusBadge status={task.status} />
                  </div>
                ))}
              </div>
            ) : <p className="py-4 text-center text-xs text-neutral-500">No upcoming tasks.</p>}
          </Card>

          {/* Recent invoices */}
          <Card padding="md">
            <CardHeader>
              <CardTitle>Recent Invoices</CardTitle>
              <Receipt className="h-4 w-4 text-neutral-400" />
            </CardHeader>
            {invoices.isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}
              </div>
            ) : invoices.isError ? (
              <div className="py-4 text-center">
                <p className="text-xs text-neutral-500">Invoices could not be loaded.</p>
                <button type="button" onClick={() => invoices.refetch()} className="mt-2 text-xs font-semibold text-brand-600 hover:underline">Try again</button>
              </div>
            ) : invoices.data?.length ? (
              <div className="space-y-2.5">
                {invoices.data.map(inv => (
                  <div key={inv.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg hover:bg-neutral-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-neutral-800 truncate">{inv.customerName}</p>
                      <p className="text-xs text-neutral-400 font-mono">{inv.number}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-neutral-900">{formatCurrency(inv.total)}</p>
                      <StatusBadge status={inv.status} />
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="py-4 text-center text-xs text-neutral-500">No invoices yet.</p>}
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
