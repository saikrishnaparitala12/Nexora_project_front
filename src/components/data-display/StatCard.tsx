import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  icon?: ReactNode
  trend?: { value: number; label: string }
  className?: string
  accent?: 'blue' | 'violet' | 'green' | 'amber' | 'red' | 'cyan'
  iconColor?: string
}

const accents: Record<string, { bg: string; icon: string }> = {
  blue:   { bg: 'stat-accent-blue',   icon: 'bg-brand-100 text-brand-600' },
  violet: { bg: 'stat-accent-violet', icon: 'bg-violet-100 text-violet-600' },
  green:  { bg: 'stat-accent-green',  icon: 'bg-success-100 text-success-600' },
  amber:  { bg: 'stat-accent-amber',  icon: 'bg-warning-100 text-warning-600' },
  red:    { bg: 'stat-accent-red',    icon: 'bg-danger-100 text-danger-600' },
  cyan:   { bg: 'stat-accent-cyan',   icon: 'bg-cyan-100 text-cyan-600' },
}

export function StatCard({
  title,
  value,
  icon,
  trend,
  className,
  accent = 'blue',
  iconColor,
}: StatCardProps) {
  const isPositive = (trend?.value ?? 0) >= 0
  const a = accents[accent]

  return (
    <div
      className={cn(
        'rounded-xl border border-neutral-200 p-5 shadow-card transition-card',
        a.bg,
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">{title}</p>
          <p className="mt-2 text-2xl font-bold text-neutral-900 truncate leading-none">{value}</p>
          {trend && (
            <div
              className={cn(
                'mt-2 flex items-center gap-1 text-xs font-semibold',
                isPositive ? 'text-success-600' : 'text-danger-600'
              )}
            >
              {isPositive ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span>{isPositive ? '+' : ''}{trend.value}%</span>
              <span className="text-neutral-400 font-normal">{trend.label}</span>
            </div>
          )}
        </div>
        {icon && (
          <div
            className={cn(
              'h-11 w-11 rounded-xl flex items-center justify-center shrink-0 shadow-xs',
              iconColor ?? a.icon
            )}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}
