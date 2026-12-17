import { cn } from '@/lib/utils'

type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'violet'
  | 'cyan'
  | 'gray'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
  dot?: boolean
  size?: 'sm' | 'md'
}

const variants: Record<BadgeVariant, string> = {
  default: 'bg-neutral-100 text-neutral-700 border border-neutral-200',
  success: 'bg-success-50 text-success-700 border border-success-100',
  warning: 'bg-warning-50 text-warning-600 border border-warning-100',
  danger:  'bg-danger-50 text-danger-600 border border-danger-100',
  info:    'bg-brand-50 text-brand-700 border border-brand-100',
  violet:  'bg-violet-50 text-violet-700 border border-violet-100',
  cyan:    'bg-cyan-50 text-cyan-600 border border-cyan-100',
  gray:    'bg-neutral-100 text-neutral-500 border border-neutral-200',
}

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-neutral-400',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  danger:  'bg-danger-500',
  info:    'bg-brand-500',
  violet:  'bg-violet-500',
  cyan:    'bg-cyan-500',
  gray:    'bg-neutral-400',
}

export function Badge({ variant = 'default', children, className, dot, size = 'sm' }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs',
        variants[variant],
        className
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotColors[variant])} />}
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    // Customer
    active:          { label: 'Active',       variant: 'success' },
    inactive:        { label: 'Inactive',      variant: 'gray' },
    prospect:        { label: 'Prospect',      variant: 'cyan' },
    pending:         { label: 'Pending',       variant: 'warning' },
    // Lead
    new:             { label: 'New',           variant: 'violet' },
    contacted:       { label: 'Contacted',     variant: 'info' },
    qualified:       { label: 'Qualified',     variant: 'cyan' },
    proposal:        { label: 'Proposal',      variant: 'warning' },
    won:             { label: 'Won',           variant: 'success' },
    lost:            { label: 'Lost',          variant: 'danger' },
    // Task
    todo:            { label: 'To Do',         variant: 'gray' },
    in_progress:     { label: 'In Progress',   variant: 'info' },
    review:          { label: 'Review',        variant: 'warning' },
    completed:       { label: 'Completed',     variant: 'success' },
    // Invoice / Quotation
    draft:           { label: 'Draft',         variant: 'gray' },
    sent:            { label: 'Sent',          variant: 'info' },
    accepted:        { label: 'Accepted',      variant: 'success' },
    rejected:        { label: 'Rejected',      variant: 'danger' },
    expired:         { label: 'Expired',       variant: 'warning' },
    unpaid:          { label: 'Unpaid',        variant: 'warning' },
    partially_paid:  { label: 'Partial',       variant: 'violet' },
    paid:            { label: 'Paid',          variant: 'success' },
    overdue:         { label: 'Overdue',       variant: 'danger' },
  }
  const config = map[status] ?? { label: status, variant: 'default' as BadgeVariant }
  return <Badge variant={config.variant} dot>{config.label}</Badge>
}

export function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    low:    { label: 'Low',    variant: 'gray' },
    medium: { label: 'Medium', variant: 'warning' },
    high:   { label: 'High',   variant: 'danger' },
    urgent: { label: 'Urgent', variant: 'danger' },
  }
  const config = map[priority] ?? { label: priority, variant: 'default' as BadgeVariant }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
