import { Menu, Bell, Search, LogOut, User, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/app/providers/AuthProvider'
import { Avatar } from '@/components/ui/Avatar'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { useToast } from '@/app/providers/ToastProvider'

interface TopbarProps {
  onMenuClick: () => void
  title?: string
}

export function Topbar({ onMenuClick, title }: TopbarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { success } = useToast()

  async function handleLogout() {
    await logout()
    success('Signed out', 'You have been signed out successfully.')
    navigate('/login')
  }

  return (
    <header className="h-14 border-b border-neutral-200 bg-white flex items-center justify-between px-4 gap-4 shrink-0">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden text-neutral-500 hover:text-neutral-700">
          <Menu className="h-5 w-5" />
        </button>
        {title && <h1 className="text-sm font-semibold text-neutral-900 hidden sm:block">{title}</h1>}
      </div>

      <div className="flex items-center gap-2">
        {/* Global search hint */}
        <button className="hidden md:flex items-center gap-2 h-8 px-3 rounded-md border border-neutral-200 text-sm text-neutral-400 hover:border-neutral-300 transition-colors">
          <Search className="h-3.5 w-3.5" />
          <span>Search…</span>
          <kbd className="ml-2 text-xs bg-neutral-100 px-1 rounded">⌘K</kbd>
        </button>

        {/* Notifications */}
        <button className="relative h-8 w-8 rounded-md flex items-center justify-center text-neutral-500 hover:bg-neutral-100 transition-colors">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-blue-600" />
        </button>

        {/* User menu */}
        {user && (
          <DropdownMenu
            trigger={
              <button className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-neutral-100 transition-colors">
                <Avatar name={user.name} size="sm" />
                <span className="hidden sm:block text-sm font-medium text-neutral-700">{user.name}</span>
              </button>
            }
            items={[
              { label: 'Profile', icon: <User className="h-4 w-4" />, onClick: () => navigate('/settings/profile') },
              { label: 'Settings', icon: <Settings className="h-4 w-4" />, onClick: () => navigate('/settings') },
              { label: 'Sign out', icon: <LogOut className="h-4 w-4" />, onClick: handleLogout, variant: 'danger' },
            ]}
          />
        )}
      </div>
    </header>
  )
}
