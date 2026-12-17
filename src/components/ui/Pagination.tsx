import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PaginationProps {
  page: number
  totalPages: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, totalPages, total, pageSize, onPageChange }: PaginationProps) {
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
    .reduce<(number | '...')[]>((acc, p, i, arr) => {
      if (i > 0 && typeof arr[i - 1] === 'number' && (p as number) - (arr[i - 1] as number) > 1)
        acc.push('...')
      acc.push(p)
      return acc
    }, [])

  return (
    <div className="flex items-center justify-between text-sm text-neutral-500">
      <span className="text-xs text-neutral-500">
        {total === 0 ? 'No results' : `${start}–${end} of ${total}`}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={cn(
            'h-7 w-7 rounded-lg flex items-center justify-center transition-colors text-neutral-500',
            page <= 1 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-neutral-100 hover:text-neutral-900'
          )}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`e-${i}`} className="px-1 text-neutral-400">…</span>
          ) : (
            <button
              key={p}
              type="button"
              aria-label={`Page ${p}`}
              aria-current={p === page ? 'page' : undefined}
              onClick={() => onPageChange(p as number)}
              className={cn(
                'h-7 w-7 rounded-lg text-xs font-medium transition-colors',
                p === page
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'hover:bg-neutral-100 text-neutral-700'
              )}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          aria-label="Next page"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className={cn(
            'h-7 w-7 rounded-lg flex items-center justify-center transition-colors text-neutral-500',
            page >= totalPages ? 'opacity-40 cursor-not-allowed' : 'hover:bg-neutral-100 hover:text-neutral-900'
          )}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
