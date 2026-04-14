import { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { format, parseISO, eachDayOfInterval, subDays } from 'date-fns'
import type { Session } from '../../types'

interface QualityTrendProps {
  sessions: Session[]
  days: number
}

export default function QualityTrend({ sessions, days }: QualityTrendProps) {
  const data = useMemo(() => {
    const today = new Date()
    const startDate = subDays(today, days - 1)
    
    const allDays = eachDayOfInterval({ start: startDate, end: today })
    
    const dailyQuality: Record<string, { total: number; count: number }> = {}
    
    allDays.forEach(day => {
      const key = format(day, 'yyyy-MM-dd')
      dailyQuality[key] = { total: 0, count: 0 }
    })

    sessions.forEach(session => {
      const key = format(parseISO(session.started_at), 'yyyy-MM-dd')
      if (dailyQuality[key]) {
        dailyQuality[key].total += session.quality_score || 0
        dailyQuality[key].count++
      }
    })

    return allDays.map(day => {
      const key = format(day, 'yyyy-MM-dd')
      const dayData = dailyQuality[key]
      return {
        date: format(day, 'EEE'),
        fullDate: format(day, 'MMM d'),
        quality: dayData.count > 0 ? Math.round(dayData.total / dayData.count) : null,
      }
    })
  }, [sessions, days])

  const avgImprovement = useMemo(() => {
    const validData = data.filter(d => d.quality !== null)
    if (validData.length < 2) return 0
    
    const firstHalf = validData.slice(0, Math.floor(validData.length / 2))
    const secondHalf = validData.slice(Math.floor(validData.length / 2))
    
    const firstAvg = firstHalf.reduce((sum, d) => sum + (d.quality || 0), 0) / firstHalf.length
    const secondAvg = secondHalf.reduce((sum, d) => sum + (d.quality || 0), 0) / secondHalf.length
    
    return Math.round(secondAvg - firstAvg)
  }, [data])

  return (
    <div className="bg-white border border-border rounded-none p-10 shadow-sm">
      <h3 className="text-lg font-bold text-text-primary mb-2">Session Quality Trend</h3>
      <p className="text-[13px] text-text-muted mb-12">
        {avgImprovement > 0
          ? `Average quality has improved by ${avgImprovement}% since implementing deep-work blocks.`
          : avgImprovement < 0
          ? `Quality has decreased by ${Math.abs(avgImprovement)}% - consider reviewing your distraction patterns.`
          : 'Quality has remained stable over this period.'}
      </p>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 20, right: -100, bottom: 20, left: 0 }}>
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 600, letterSpacing: '0.05em' }}
              dy={16}
            />
            <YAxis hide domain={[0, 100]} />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload
                  return (
                    <div className="bg-white border border-border rounded-none shadow-lg px-4 py-3">
                      <p className="text-[13px] font-bold text-text-primary mb-1">{data.fullDate}</p>
                      <p className="text-xs text-text-muted">
                        Quality: <span className="font-bold">{data.quality !== null ? `${data.quality}%` : 'No data'}</span>
                      </p>
                    </div>
                  )
                }
                return null
              }}
            />
            <Line
              type="monotone"
              dataKey="quality"
              stroke="#1A3C34"
              strokeWidth={2}
              dot={{ fill: '#fff', stroke: '#1A3C34', strokeWidth: 2, r: 4 }}
              activeDot={{ fill: '#1A3C34', strokeWidth: 2, stroke: '#fff', r: 6 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
