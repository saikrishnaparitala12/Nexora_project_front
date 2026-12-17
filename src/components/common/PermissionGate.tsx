import type { ReactNode } from 'react'
import { ShieldOff } from 'lucide-react'
import { useAuth } from '@/app/providers/AuthProvider'
import { hasPermission, type Permission } from '@/lib/permissions'

interface PermissionGateProps {
  permission: Permission
  children: ReactNode
  fallback?: ReactNode
}

/** Renders children only if the current user has the required permission. */
export function PermissionGate({ permission, children, fallback = null }: PermissionGateProps) {
  const { user } = useAuth()
  if (!hasPermission(user, permission)) return <>{fallback}</>
  return <>{children}</>
}

/** Full-page access denied block */
export function AccessDenied({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <div className="h-14 w-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <ShieldOff className="h-6 w-6 text-red-400" />
      </div>
      <h3 className="text-sm font-semibold text-neutral-800">Access Restricted</h3>
      <p className="mt-1 text-sm text-neutral-500 max-w-xs">
        {message ?? "You don't have permission to view this section. Contact your organization owner."}
      </p>
    </div>
  )
}

/** Inline read-only notice shown inside a card */
export function ReadOnlyNotice({ message }: { message?: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-neutral-50 border border-neutral-200 px-3 py-2 mb-4">
      <ShieldOff className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
      <p className="text-xs text-neutral-500">
        {message ?? 'You have read-only access to this section.'}
      </p>
    </div>
  )
}
