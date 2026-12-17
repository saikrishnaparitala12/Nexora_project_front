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

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/customers', label: 'Customers', icon: Users, permission: 'customers_view' },
  { to: '/leads', label: 'Leads', icon: TrendingUp, permission: 'leads_view' },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare, permission: 'tasks_view' },
  { to: '/workflows', label: 'Workflows', icon: GitBranch, permission: 'workflows_view' },
  { to: '/quotations', label: 'Quotations', icon: FileText, permission: 'quotations_view' },
  { to: '/invoices', label: 'Invoices', icon: Receipt, permission: 'invoices_view' },
  { to: '/reports', label: 'Reports', icon: BarChart2, permission: 'reports_view' },
  { to: '/settings', label: 'Settings', icon: Settings },
]

const ROLE_BADGE: Record<string, string> = {
  owner: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
  admin: 'bg-blue-50 text-blue-700 border border-blue-200',
  member: 'bg-neutral-100 text-neutral-600 border border-neutral-200',
}

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { user } = useAuth()
  const { role } = useRole()
  const location = useLocation()

  const visibleItems = navItems.filter(item =>
    !item.permission || hasPermission(user, item.permission)
  )

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={onClose} />}

      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-60 flex-col bg-white border-r border-neutral-200 transition-transform duration-200',
        'lg:translate-x-0 lg:static lg:z-auto',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="flex h-14 items-center justify-between px-4 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-blue-600 flex items-center justify-center">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-bold text-neutral-900 tracking-tight">Nexora</span>
          </div>
          <button onClick={onClose} className="lg:hidden text-neutral-400 hover:text-neutral-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Org selector */}
        <div className="px-3 py-2 border-b border-neutral-100">
          <button className="w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-neutral-600 hover:bg-neutral-50 transition-colors">
            <div className="h-5 w-5 rounded bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
              {user?.organizationName?.[0] ?? 'N'}
            </div>
            <span className="flex-1 text-left truncate font-medium">{user?.organizationName ?? 'Nexora Demo'}</span>
            <svg className="h-3 w-3 text-neutral-400" viewBox="0 0 12 12" fill="none">
              <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
          {visibleItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => cn(
                'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive || location.pathname.startsWith(to)
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        {user && (
          <div className="border-t border-neutral-100 p-3">
            <div className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
              <Avatar name={user.name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-neutral-900 truncate">{user.name}</p>
                <p className="text-xs text-neutral-400 truncate">{user.email}</p>
              </div>
              {role && (
                <span className={cn('text-xs font-medium px-1.5 py-0.5 rounded-full shrink-0 capitalize', ROLE_BADGE[role])}>
                  {role}
                </span>
              )}
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
