import { useMemo } from 'react'
import { startOfDay, differenceInMinutes } from 'date-fns'
import { cn } from '../../lib/utils'
import type { Session } from '../../types'
import { SESSION_TYPE_COLORS } from '../../types'

interface TimelineProps {
  sessions: Session[]
}

const HOURS = Array.from({ length: 7 }, (_, i) => i * 4)

export default function Timeline({ sessions }: TimelineProps) {
  const timelineBlocks = useMemo(() => {
    const today = startOfDay(new Date())
    
    return sessions
      .filter(s => s.status === 'completed' && s.actual_duration_sec > 0)
      .map(session => {
        const start = new Date(session.started_at)
        const startMinutes = differenceInMinutes(start, today)
        const durationMinutes = session.actual_duration_sec / 60
        
        const left = (startMinutes / (24 * 60)) * 100
        const width = (durationMinutes / (24 * 60)) * 100
        
        return {
          id: session.id,
          type: session.type,
          left: Math.max(0, Math.min(100, left)),
          width: Math.max(0.5, Math.min(100 - left, width)),
          name: session.name,
        }
      })
  }, [sessions])

  const sessionTypes = useMemo(() => {
    const types = new Set(sessions.map(s => s.type))
    return Array.from(types)
  }, [sessions])

  if (sessions.length === 0) {
    return (
      <div className="bg-white rounded-none border border-border p-8 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-lg font-bold text-text-primary">
            Today's Timeline
          </h3>
        </div>
        <div className="h-32 flex items-center justify-center border-2 border-dashed border-border rounded-lg">
          <p className="text-text-muted italic">Your focus blocks will appear here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-none border border-border p-8 shadow-sm">
      <div className="flex items-center justify-between mb-10">
        <h3 className="text-lg font-bold text-text-primary">
          Today's Timeline
        </h3>
        <div className="flex items-center gap-6">
          {sessionTypes.map(type => (
            <div key={type} className="flex items-center gap-2">
              <div className={cn('w-3 h-3 rounded-sm', SESSION_TYPE_COLORS[type])} />
              <span className="text-xs font-semibold text-text-muted uppercase tracking-widest">{type.replace('-', ' ')}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="relative h-20 bg-white border border-border rounded-none overflow-hidden">
        {/* Background grid lines */}
        <div className="absolute inset-0 flex justify-between pointer-events-none">
          {HOURS.map((_, i) => (
            <div key={i} className="h-full w-px bg-gray-100" />
          ))}
        </div>

        {timelineBlocks.map(block => (
          <div
            key={block.id}
            className={cn(
              'absolute top-1/2 -translate-y-1/2 h-12 rounded-sm',
              SESSION_TYPE_COLORS[block.type]
            )}
            style={{
              left: `${block.left}%`,
              width: `${block.width}%`,
              minWidth: '4px',
            }}
            title={block.name}
          />
        ))}
      </div>
      
      <div className="flex justify-between mt-4">
        {HOURS.map(hour => (
          <span key={hour} className="text-xs font-medium text-text-muted">
            {hour.toString().padStart(2, '0')}:00
          </span>
        ))}
      </div>
    </div>
  )
}
