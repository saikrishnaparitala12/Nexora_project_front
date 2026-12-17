import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 text-center', className)}>
      {icon && <div className="mb-4 text-neutral-300">{icon}</div>}
      <h3 className="text-sm font-semibold text-neutral-700">{title}</h3>
      {description && <p className="mt-1 text-sm text-neutral-500 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ErrorState({ title = 'Something went wrong', description = 'Failed to load data. Please try again.', onRetry }: { title?: string; description?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 h-12 w-12 rounded-full bg-red-50 flex items-center justify-center">
        <span className="text-red-500 text-xl font-bold">!</span>
      </div>
      <h3 className="text-sm font-semibold text-neutral-700">{title}</h3>
      <p className="mt-1 text-sm text-neutral-500">{description}</p>
      {onRetry && <button onClick={onRetry} className="mt-4 text-sm text-blue-600 hover:underline">Try again</button>}
    </div>
  )
}
