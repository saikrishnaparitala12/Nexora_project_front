import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, TrendingUp, CheckSquare, GitBranch,
  FileText, Receipt, BarChart2, Settings, X, Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/app/providers/AuthProvider'
import { useRole } from '@/hooks/usePermission'
import { Avatar } from '@/components/ui/Avatar'
import type { Permission } from '@/lib/permissions'
import { hasPermission } from '@/lib/permissions'

interface NavItem {
  to: string
  label: string
  icon: React.ElementType
  permission?: Permission
}

const NAV_GROUPS: { label?: string; items: NavItem[] }[] = [
  {
    items: [
      { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    ],
  },
  {
    label: 'CRM',
    items: [
      { to: '/customers', label: 'Customers', icon: Users, permission: 'customers_view' },
      { to: '/leads', label: 'Leads', icon: TrendingUp, permission: 'leads_view' },
    ],
  },
  {
    label: 'Work',
    items: [
      { to: '/tasks', label: 'Tasks', icon: CheckSquare, permission: 'tasks_view' },
      { to: '/workflows', label: 'Workflows', icon: GitBranch, permission: 'workflows_view' },
    ],
  },
  {
    label: 'Finance',
    items: [
      { to: '/quotations', label: 'Quotations', icon: FileText, permission: 'quotations_view' },
      { to: '/invoices', label: 'Invoices', icon: Receipt, permission: 'invoices_view' },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/reports', label: 'Reports', icon: BarChart2, permission: 'reports_view' },
    ],
  },
  {
    items: [
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
]

const ROLE_BADGE: Record<string, { cls: string; label: string }> = {
  owner:  { cls: 'bg-warning-50 text-warning-600 border border-warning-200',  label: 'Owner' },
  admin:  { cls: 'bg-brand-50 text-brand-700 border border-brand-200',        label: 'Admin' },
  member: { cls: 'bg-neutral-100 text-neutral-600 border border-neutral-200', label: 'Member' },
}

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { user } = useAuth()
  const { role } = useRole()
  const location = useLocation()

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-neutral-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-neutral-200',
          'transition-transform duration-200 ease-in-out',
          'lg:translate-x-0 lg:static lg:z-auto',
          open ? 'translate-x-0' : '-translate-x-full',
          'w-64'
        )}
      >
        {/* Logo */}
        <div className="flex h-[60px] items-center justify-between px-5 border-b border-neutral-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-brand-600 flex items-center justify-center shadow-xs">
              <Zap className="h-4 w-4 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <span className="text-sm font-bold text-neutral-900 tracking-tight">Nexora</span>
              <span className="block text-xs text-neutral-400 leading-none -mt-0.5">Business Suite</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden h-7 w-7 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Org selector */}
        <div className="px-3 py-2.5 border-b border-neutral-100 shrink-0">
          <div className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-neutral-600">
            <div className="h-6 w-6 rounded-md bg-brand-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
              {user?.organizationName?.[0] ?? 'N'}
            </div>
            <span className="flex-1 text-left truncate font-semibold text-neutral-800">
              {user?.organizationName ?? 'Nexora Demo'}
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {NAV_GROUPS.map((group, gi) => {
            const visible = group.items.filter(
              item => !item.permission || hasPermission(user, item.permission)
            )
            if (visible.length === 0) return null
            return (
              <div key={gi}>
                {group.label && (
                  <p className="px-2.5 mb-1 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                    {group.label}
                  </p>
                )}
                <div className="space-y-0.5">
                  {visible.map(({ to, label, icon: Icon }) => {
                    const isActive =
                      to === '/dashboard'
                        ? location.pathname === '/dashboard'
                        : location.pathname.startsWith(to)
                    return (
                      <NavLink
                        key={to}
                        to={to}
                        onClick={onClose}
                        className={cn(
                          'relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-all duration-150',
                          isActive
                            ? 'bg-brand-50 text-brand-700'
                            : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                        )}
                      >
                        {isActive && <span className="nav-active-indicator" />}
                        <Icon
                          className={cn('h-4 w-4 shrink-0', isActive ? 'text-brand-600' : 'text-neutral-400')}
                        />
                        {label}
                      </NavLink>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        {/* User profile */}
        {user && (
          <div className="border-t border-neutral-100 p-3 shrink-0">
            <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2">
              <Avatar name={user.name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-neutral-900 truncate">{user.name}</p>
                <p className="text-xs text-neutral-400 truncate">{user.email}</p>
              </div>
              {role && (
                <span
                  className={cn(
                    'text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 capitalize',
                    ROLE_BADGE[role]?.cls
                  )}
                >
                  {ROLE_BADGE[role]?.label}
                </span>
              )}
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
