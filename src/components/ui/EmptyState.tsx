import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { AlertTriangle } from 'lucide-react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-6 text-center', className)}>
      {icon && (
        <div className="mb-4 h-14 w-14 rounded-2xl bg-neutral-100 flex items-center justify-center text-neutral-400">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-semibold text-neutral-800">{title}</h3>
      {description && (
        <p className="mt-1.5 text-sm text-neutral-500 max-w-xs leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'Failed to load data. Please try again.',
  onRetry,
}: {
  title?: string
  description?: string
  onRetry?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="mb-4 h-14 w-14 rounded-2xl bg-danger-50 flex items-center justify-center">
        <AlertTriangle className="h-6 w-6 text-danger-500" />
      </div>
      <h3 className="text-sm font-semibold text-neutral-800">{title}</h3>
      <p className="mt-1.5 text-sm text-neutral-500">{description}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 text-sm font-medium text-brand-600 hover:text-brand-700 hover:underline"
        >
          Try again
        </button>
      )}
    </div>
  )
}
