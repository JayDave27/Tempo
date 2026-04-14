import { useMemo } from 'react'
import { cn } from '../../lib/utils'
import type { Session } from '../../types'

interface HeatmapProps {
  sessions: Session[]
}

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const HOURS = ['06:00', '09:00', '12:00', '15:00', '18:00', '21:00', '23:00']

export default function Heatmap({ sessions }: HeatmapProps) {
  const heatmapData = useMemo(() => {
    const data: Record<string, Record<number, number>> = {}
    
    DAYS.forEach(day => {
      data[day] = {}
      for (let hour = 6; hour <= 23; hour++) {
        data[day][hour] = 0
      }
    })

    sessions.forEach(session => {
      const date = new Date(session.started_at)
      const dayIndex = date.getDay()
      const dayName = DAYS[dayIndex === 0 ? 6 : dayIndex - 1]
      const hour = date.getHours()
      
      if (hour >= 6 && hour <= 23 && data[dayName]) {
        data[dayName][hour] += session.actual_duration_sec / 60
      }
    })

    return data
  }, [sessions])

  const maxValue = useMemo(() => {
    let max = 0
    Object.values(heatmapData).forEach(hours => {
      Object.values(hours).forEach(value => {
        if (value > max) max = value
      })
    })
    return max || 1
  }, [heatmapData])

  const getIntensity = (value: number): string => {
    if (value === 0) return 'bg-[#F3F4F6]'
    const ratio = value / maxValue
    if (ratio < 0.25) return 'bg-[#D1E8E2]'
    if (ratio < 0.5) return 'bg-[#8FB5A8]'
    if (ratio < 0.75) return 'bg-[#5C8273]'
    return 'bg-[#2D4A3E]'
  }

  return (
    <div className="bg-white border border-border rounded-none p-10 shadow-sm">
      <div className="flex items-start justify-between mb-10">
        <div>
          <h3 className="text-lg font-bold text-text-primary mb-2">Focus Intensity Heatmap</h3>
          <p className="text-[13px] text-text-muted">
            Your peak cognitive performance occurs consistently between 10 AM and 11:30 AM.
          </p>
        </div>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest mr-2">LESS</span>
          <div className="w-3.5 h-3.5 bg-[#F3F4F6] rounded-sm"></div>
          <div className="w-3.5 h-3.5 bg-[#D1E8E2] rounded-sm"></div>
          <div className="w-3.5 h-3.5 bg-[#8FB5A8] rounded-sm"></div>
          <div className="w-3.5 h-3.5 bg-[#5C8273] rounded-sm"></div>
          <div className="w-3.5 h-3.5 bg-[#2D4A3E] rounded-sm"></div>
          <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest ml-2">MORE</span>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex flex-col gap-2">
          {HOURS.map((hour, hourIndex) => {
            const hourNum = hourIndex === 6 ? 23 : 6 + hourIndex * 3
            return (
              <div key={hour} className="flex items-center gap-4">
                <div className="w-10 text-[10px] font-medium text-text-muted/60 text-right">{hour}</div>
                <div className="flex-1 grid grid-cols-7 gap-2">
                  {DAYS.map(day => (
                    <div className="flex flex-col gap-1" key={`${day}-${hourNum}`}>
                      <div
                        className={cn(
                          'h-2.5 rounded-sm w-full',
                          getIntensity(heatmapData[day]?.[hourNum] || 0)
                        )}
                        title={`${day} ${hour}: ${Math.round(heatmapData[day]?.[hourNum] || 0)} minutes`}
                      />
                      <div
                        className={cn(
                          'h-2.5 rounded-sm w-full',
                          getIntensity(heatmapData[day]?.[hourNum + 1] || 0)
                        )}
                        title={`${day} ${hourNum + 1}:00: ${Math.round(heatmapData[day]?.[hourNum + 1] || 0)} minutes`}
                      />
                      <div
                        className={cn(
                          'h-2.5 rounded-sm w-full',
                          getIntensity(heatmapData[day]?.[hourNum + 2] || 0)
                        )}
                        title={`${day} ${hourNum + 2}:00: ${Math.round(heatmapData[day]?.[hourNum + 2] || 0)} minutes`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        
        <div className="flex mt-4">
          <div className="w-10 gap-4 mr-4"></div>
          <div className="flex-1 grid grid-cols-7 gap-2">
            {DAYS.map(day => (
              <div key={day} className="text-[10px] font-bold text-text-muted/60 uppercase tracking-widest text-center">
                {day}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
