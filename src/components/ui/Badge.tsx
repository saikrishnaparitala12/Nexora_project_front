import { cn } from '@/lib/utils'

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'gray'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
  dot?: boolean
}

const variants: Record<BadgeVariant, string> = {
  default: 'bg-neutral-100 text-neutral-700',
  success: 'bg-green-50 text-green-700',
  warning: 'bg-yellow-50 text-yellow-700',
  danger: 'bg-red-50 text-red-700',
  info: 'bg-blue-50 text-blue-700',
  purple: 'bg-purple-50 text-purple-700',
  gray: 'bg-neutral-100 text-neutral-500',
}

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-neutral-400',
  success: 'bg-green-500',
  warning: 'bg-yellow-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
  purple: 'bg-purple-500',
  gray: 'bg-neutral-400',
}

export function Badge({ variant = 'default', children, className, dot }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium', variants[variant], className)}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotColors[variant])} />}
      {children}
    </span>
  )
}

// Status-specific badge helpers
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    // Customer
    active: { label: 'Active', variant: 'success' },
    inactive: { label: 'Inactive', variant: 'gray' },
    prospect: { label: 'Prospect', variant: 'info' },
    // Lead
    new: { label: 'New', variant: 'info' },
    contacted: { label: 'Contacted', variant: 'default' },
    qualified: { label: 'Qualified', variant: 'warning' },
    proposal: { label: 'Proposal', variant: 'purple' },
    won: { label: 'Won', variant: 'success' },
    lost: { label: 'Lost', variant: 'danger' },
    // Task
    todo: { label: 'To Do', variant: 'gray' },
    in_progress: { label: 'In Progress', variant: 'info' },
    review: { label: 'Review', variant: 'warning' },
    completed: { label: 'Completed', variant: 'success' },
    // Invoice / Quotation
    draft: { label: 'Draft', variant: 'gray' },
    sent: { label: 'Sent', variant: 'info' },
    accepted: { label: 'Accepted', variant: 'success' },
    rejected: { label: 'Rejected', variant: 'danger' },
    expired: { label: 'Expired', variant: 'warning' },
    unpaid: { label: 'Unpaid', variant: 'warning' },
    partially_paid: { label: 'Partial', variant: 'purple' },
    paid: { label: 'Paid', variant: 'success' },
    overdue: { label: 'Overdue', variant: 'danger' },
  }
  const config = map[status] ?? { label: status, variant: 'default' as BadgeVariant }
  return <Badge variant={config.variant} dot>{config.label}</Badge>
}

export function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    low: { label: 'Low', variant: 'gray' },
    medium: { label: 'Medium', variant: 'warning' },
    high: { label: 'High', variant: 'danger' },
    urgent: { label: 'Urgent', variant: 'danger' },
  }
  const config = map[priority] ?? { label: priority, variant: 'default' as BadgeVariant }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
