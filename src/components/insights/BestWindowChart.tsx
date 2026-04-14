import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts'
import type { Session } from '../../types'

interface BestWindowChartProps {
  sessions: Session[]
}

export default function BestWindowChart({ sessions }: BestWindowChartProps) {
  const data = useMemo(() => {
    const windows = {
      morning: { totalMinutes: 0, count: 0, avgQuality: 0 },
      afternoon: { totalMinutes: 0, count: 0, avgQuality: 0 },
      evening: { totalMinutes: 0, count: 0, avgQuality: 0 },
    }

    sessions.forEach(session => {
      const hour = new Date(session.started_at).getHours()
      let window: keyof typeof windows
      
      if (hour < 12) window = 'morning'
      else if (hour < 17) window = 'afternoon'
      else window = 'evening'

      windows[window].totalMinutes += session.actual_duration_sec / 60
      windows[window].count++
      windows[window].avgQuality += session.quality_score || 0
    })

    return [
      {
        name: 'Morning',
        minutes: windows.morning.totalMinutes,
        quality: windows.morning.count > 0 ? windows.morning.avgQuality / windows.morning.count : 0,
      },
      {
        name: 'Afternoon',
        minutes: windows.afternoon.totalMinutes,
        quality: windows.afternoon.count > 0 ? windows.afternoon.avgQuality / windows.afternoon.count : 0,
      },
      {
        name: 'Evening',
        minutes: windows.evening.totalMinutes,
        quality: windows.evening.count > 0 ? windows.evening.avgQuality / windows.evening.count : 0,
      },
    ]
  }, [sessions])

  const bestWindow = data.reduce((best, current) => 
    current.quality > best.quality ? current : best
  , data[0])

  const getBarColor = (name: string) => {
    if (name === bestWindow.name) return '#1A3C34' // Primary green for best window
    if (name === 'Morning') return '#E5E7EB'
    return '#9CA3AF'
  }

  return (
    <div className="bg-white border border-border rounded-none p-10 shadow-sm flex flex-col h-full">
      <h3 className="text-lg font-bold text-text-primary mb-2">Your Best Window</h3>
      <p className="text-[13px] text-text-muted mb-12">
        {bestWindow.name} sessions show {Math.round(bestWindow.quality - (data.reduce((sum, d) => sum + d.quality, 0) / 3))}% higher task completion rates.
      </p>

      <div className="h-48 mt-auto">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={64}>
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 600, letterSpacing: '0.05em' }}
              dy={16}
            />
            <YAxis hide />
            <Bar dataKey="minutes" radius={[0, 0, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry.name)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
