import { useAuth } from '@/app/providers/AuthProvider'
import { hasPermission, type Permission } from '@/lib/permissions'

export function usePermission(permission: Permission): boolean {
  const { user } = useAuth()
  return hasPermission(user, permission)
}

export function usePermissions(...permissions: Permission[]): Record<Permission, boolean> {
  const { user } = useAuth()
  return Object.fromEntries(
    permissions.map(p => [p, hasPermission(user, p)])
  ) as Record<Permission, boolean>
}

export function useRole() {
  const { user } = useAuth()
  return {
    role: user?.role ?? null,
    isOwner: user?.role === 'owner',
    isAdmin: user?.role === 'admin',
    isMember: user?.role === 'member',
    isAtLeastAdmin: user?.role === 'owner' || user?.role === 'admin',
  }
}
