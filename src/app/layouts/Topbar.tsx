import { useEffect, useMemo, useState } from 'react'
import { Menu, Bell, Search, LogOut, User, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/app/providers/AuthProvider'
import { Avatar } from '@/components/ui/Avatar'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { useToast } from '@/app/providers/ToastProvider'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { hasPermission, type Permission } from '@/lib/permissions'

const QUICK_LINKS: { label: string; to: string; permission?: Permission }[] = [
  { label: 'Overview', to: '/dashboard' },
  { label: 'Customers', to: '/customers', permission: 'customers_view' },
  { label: 'Leads', to: '/leads', permission: 'leads_view' },
  { label: 'Tasks', to: '/tasks', permission: 'tasks_view' },
  { label: 'Workflows', to: '/workflows', permission: 'workflows_view' },
  { label: 'Quotations', to: '/quotations', permission: 'quotations_view' },
  { label: 'Invoices', to: '/invoices', permission: 'invoices_view' },
  { label: 'Reports', to: '/reports', permission: 'reports_view' },
  { label: 'Settings', to: '/settings' },
]

interface TopbarProps {
  onMenuClick: () => void
  title?: string
}

export function Topbar({ onMenuClick, title }: TopbarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { success, info } = useToast()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const visibleLinks = useMemo(() => QUICK_LINKS.filter(link =>
    (!link.permission || hasPermission(user, link.permission)) &&
    link.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
  ), [searchQuery, user])

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  function openLink(path: string) {
    navigate(path)
    setSearchOpen(false)
    setSearchQuery('')
  }

  async function handleLogout() {
    await logout()
    success('Signed out', 'You have been signed out successfully.')
    navigate('/login')
  }

  return (
    <header className="h-[60px] border-b border-neutral-200 bg-white flex items-center justify-between px-5 gap-4 shrink-0">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation menu"
          onClick={onMenuClick}
          className="lg:hidden h-8 w-8 rounded-lg flex items-center justify-center text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>
        {title && (
          <h1 className="text-sm font-semibold text-neutral-900 hidden sm:block">{title}</h1>
        )}
      </div>

      <div className="flex items-center gap-2">
        {/* Global search */}
        <button type="button" onClick={() => setSearchOpen(true)} className="hidden md:flex items-center gap-2 h-8 px-3 rounded-lg border border-neutral-200 text-sm text-neutral-400 hover:border-neutral-300 hover:bg-neutral-50 transition-all">
          <Search className="h-3.5 w-3.5" />
          <span className="text-xs">Search…</span>
          <kbd className="ml-1 text-xs bg-neutral-100 text-neutral-500 px-1.5 py-0.5 rounded font-mono">Ctrl/⌘ K</kbd>
        </button>

        {/* Notifications */}
        <button type="button" aria-label="Notifications" onClick={() => info('You’re all caught up', 'There are no new notifications in this demo workspace.')} className="relative h-8 w-8 rounded-lg flex items-center justify-center text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-colors">
          <Bell className="h-4 w-4" />
        </button>

        {/* User menu */}
        {user && (
          <DropdownMenu
            trigger={
              <button className="flex items-center gap-2 rounded-lg pl-1 pr-2 py-1 hover:bg-neutral-100 transition-colors">
                <Avatar name={user.name} size="sm" />
                <span className="hidden sm:block text-sm font-medium text-neutral-700">{user.name.split(' ')[0]}</span>
              </button>
            }
            items={[
              {
                label: 'Profile',
                icon: <User className="h-4 w-4" />,
                onClick: () => navigate('/settings'),
              },
              {
                label: 'Settings',
                icon: <Settings className="h-4 w-4" />,
                onClick: () => navigate('/settings'),
              },
              {
                label: 'Sign out',
                icon: <LogOut className="h-4 w-4" />,
                onClick: handleLogout,
                variant: 'danger',
              },
            ]}
          />
        )}
      </div>

      <Modal
        open={searchOpen}
        onClose={() => { setSearchOpen(false); setSearchQuery('') }}
        title="Quick navigation"
        description="Find a page in your workspace."
        size="sm"
      >
        <div className="space-y-3">
          <Input
            autoFocus
            aria-label="Search workspace pages"
            placeholder="Search pages…"
            leftIcon={<Search className="h-4 w-4" />}
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
          />
          {visibleLinks.length ? (
            <div className="space-y-1">
              {visibleLinks.map(link => (
                <button
                  key={link.to}
                  type="button"
                  onClick={() => openLink(link.to)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-neutral-700 transition-colors hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  {link.label}<span className="text-xs text-neutral-400">Open</span>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState title="No pages found" description="Try another search term." className="py-8" />
          )}
          <p className="border-t border-neutral-100 pt-3 text-center text-xs text-neutral-400">Press Esc to close · Ctrl/⌘ K to open</p>
        </div>
      </Modal>
    </header>
  )
}
