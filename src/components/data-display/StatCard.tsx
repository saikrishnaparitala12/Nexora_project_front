import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  icon?: ReactNode
  trend?: { value: number; label: string }
  className?: string
  iconColor?: string
}

export function StatCard({ title, value, icon, trend, className, iconColor = 'text-blue-600 bg-blue-50' }: StatCardProps) {
  const isPositive = (trend?.value ?? 0) >= 0

  return (
    <div className={cn('rounded-lg border border-neutral-200 bg-white p-5', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-neutral-500 uppercase tracking-wide">{title}</p>
          <p className="mt-1.5 text-2xl font-bold text-neutral-900 truncate">{value}</p>
          {trend && (
            <div className={cn('mt-1.5 flex items-center gap-1 text-xs font-medium', isPositive ? 'text-green-600' : 'text-red-600')}>
              {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              <span>{isPositive ? '+' : ''}{trend.value}%</span>
              <span className="text-neutral-400 font-normal">{trend.label}</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center shrink-0', iconColor)}>
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}
