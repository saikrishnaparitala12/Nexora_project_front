import { cn, initials } from '@/lib/utils'

interface AvatarProps {
  name: string
  src?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizes = {
  xs: 'h-6 w-6 text-xs',
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-sm',
  lg: 'h-11 w-11 text-sm',
  xl: 'h-14 w-14 text-base',
}

const colors = [
  'bg-brand-100 text-brand-700',
  'bg-violet-100 text-violet-700',
  'bg-success-100 text-success-700',
  'bg-warning-100 text-warning-600',
  'bg-cyan-100 text-cyan-600',
  'bg-danger-100 text-danger-600',
  'bg-neutral-200 text-neutral-700',
]

function colorFor(name: string) {
  const idx = (name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % colors.length
  return colors[idx]
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-semibold shrink-0 ring-2 ring-white',
        sizes[size],
        !src && colorFor(name),
        className
      )}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full rounded-full object-cover" />
      ) : (
        initials(name)
      )}
    </div>
  )
}
