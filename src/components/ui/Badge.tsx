import { type ReactNode } from 'react'
import { cn } from '../../lib/utils'
import type { DistractionType, SessionType } from '../../types'

interface BadgeProps {
  children: ReactNode
  variant?: 'default' | 'success' | 'warning' | 'error' | SessionType | DistractionType
  className?: string
}

const variantStyles: Record<string, string> = {
  default: 'bg-gray-100 text-gray-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-700',
  error: 'bg-red-100 text-red-700',
  'deep-work': 'bg-[#C5E1D4] text-[#1A3C34]',
  creative: 'bg-[#E2D4F7] text-[#3B2A7C]',
  admin: 'bg-[#D0E1F9] text-[#3B5B85]',
  meetings: 'bg-[#FAD4D4] text-[#7C2A2A]',
  learning: 'bg-[#E8F0B3] text-[#4A541C]',
  internal: 'bg-[#C5E1D4] text-[#1A3C34]',
  external: 'bg-[#D0E1F9] text-[#3B5B85]',
}

export default function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.15em]',
        variantStyles[variant] || variantStyles.default,
        className
      )}
    >
      {children}
    </span>
  )
}
