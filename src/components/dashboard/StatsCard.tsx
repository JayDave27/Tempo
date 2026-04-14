import { type ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface StatsCardProps {
  label: string
  value: string | number
  unit?: string
  icon?: ReactNode
  trend?: 'up' | 'down' | 'neutral'
  className?: string
  isEmpty?: boolean
}

export default function StatsCard({
  label,
  value,
  unit,
  icon,
  className,
  isEmpty = false,
}: StatsCardProps) {
  return (
    <div className={cn('bg-white rounded-none border border-border p-8 flex flex-col justify-center shadow-sm', className)}>
      <div className="flex items-start justify-between mb-4">
        <span className="text-xs font-semibold text-text-muted uppercase tracking-widest">
          {label}
        </span>
        {icon && <span className="text-text-muted">{icon}</span>}
      </div>
      {isEmpty ? (
        <div>
          <p className="text-4xl font-bold text-text-muted">--</p>
          <p className="text-xs text-text-muted mt-1">No data yet</p>
        </div>
      ) : (
        <p className="text-4xl font-bold text-text-primary flex items-baseline gap-2">
          {value}
          {unit && <span className="text-sm font-medium text-text-muted">{unit}</span>}
        </p>
      )}
    </div>
  )
}
