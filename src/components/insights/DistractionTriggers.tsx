import { useMemo } from 'react'
import { cn } from '../../lib/utils'
import type { Distraction, DistractionCategory } from '../../types'
import { DISTRACTION_CATEGORY_LABELS } from '../../types'

interface DistractionTriggersProps {
  distractions: Distraction[]
}

const CATEGORY_COLORS: Record<DistractionCategory, string> = {
  communication: 'bg-[#0F2A21]',
  software: 'bg-[#1A3C34]',
  phone: 'bg-[#5C8273]',
  person: 'bg-[#8FB5A8]',
  thought: 'bg-[#D1E8E2]',
  other: 'bg-[#E5E7EB]',
}

export default function DistractionTriggers({ distractions }: DistractionTriggersProps) {
  const categoryData = useMemo(() => {
    const counts: Record<DistractionCategory, number> = {
      communication: 0,
      software: 0,
      phone: 0,
      person: 0,
      thought: 0,
      other: 0,
    }

    distractions.forEach(d => {
      counts[d.category]++
    })

    const total = distractions.length || 1
    
    return Object.entries(counts)
      .map(([category, count]) => ({
        category: category as DistractionCategory,
        count,
        percentage: Math.round((count / total) * 100),
      }))
      .filter(d => d.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 4)
  }, [distractions])

  const topTrigger = categoryData[0]

  return (
    <div className="bg-white border border-border rounded-none p-10 shadow-sm flex flex-col h-full">
      <h3 className="text-lg font-bold text-text-primary mb-2">Distraction Triggers</h3>
      <p className="text-[13px] text-text-muted mb-12">
        {topTrigger
          ? `${DISTRACTION_CATEGORY_LABELS[topTrigger.category]} is responsible for ${topTrigger.percentage}% of context switching.`
          : 'No distractions recorded yet.'}
      </p>

      <div className="space-y-8 mt-auto">
        {categoryData.map(({ category, percentage }) => (
          <div key={category}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
                {DISTRACTION_CATEGORY_LABELS[category]}
              </span>
              <span className="text-[10px] font-bold text-text-muted">{percentage}%</span>
            </div>
            <div className="h-2 bg-[#F3F4F6] rounded-none overflow-hidden">
              <div
                className={cn('h-full rounded-none', CATEGORY_COLORS[category])}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        ))}

        {categoryData.length === 0 && (
          <p className="text-[13px] text-text-muted italic text-center py-4">
            Start logging distractions to see your patterns
          </p>
        )}
      </div>
    </div>
  )
}
