import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { subDays } from 'date-fns'
import Heatmap from '../components/insights/Heatmap'
import BestWindowChart from '../components/insights/BestWindowChart'
import DistractionTriggers from '../components/insights/DistractionTriggers'
import QualityTrend from '../components/insights/QualityTrend'
import type { Session, Distraction, SessionType } from '../types'

type TimeRange = '7' | '30' | 'ytd'

export default function Insights() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState<Session[]>([])
  const [distractions, setDistractions] = useState<Distraction[]>([])
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<TimeRange>('7')
  const [selectedTypes, setSelectedTypes] = useState<Set<SessionType>>(
    new Set(['deep-work', 'creative'])
  )

  const days = timeRange === '7' ? 7 : timeRange === '30' ? 30 : 365

  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user, timeRange])

  async function fetchData() {
    setLoading(true)
    
    const startDate = subDays(new Date(), days).toISOString()

    const { data: sessionsData } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', user!.id)
      .eq('status', 'completed')
      .gte('started_at', startDate)
      .order('started_at', { ascending: true })

    if (sessionsData) {
      setSessions(sessionsData as Session[])

      const sessionIds = sessionsData.map(s => s.id)
      if (sessionIds.length > 0) {
        const { data: distractionsData } = await supabase
          .from('distractions')
          .select('*')
          .in('session_id', sessionIds)

        if (distractionsData) {
          setDistractions(distractionsData as Distraction[])
        }
      }
    }

    setLoading(false)
  }

  const filteredSessions = useMemo(() => {
    return sessions.filter(s => selectedTypes.has(s.type))
  }, [sessions, selectedTypes])

  const filteredDistractions = useMemo(() => {
    const sessionIds = new Set(filteredSessions.map(s => s.id))
    return distractions.filter(d => sessionIds.has(d.session_id))
  }, [distractions, filteredSessions])

  const toggleType = (type: SessionType) => {
    setSelectedTypes(prev => {
      const next = new Set(prev)
      if (next.has(type)) {
        next.delete(type)
      } else {
        next.add(type)
      }
      return next
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="mb-12">
        <h1 className="text-[2rem] font-bold text-text-primary tracking-tight">Insights</h1>
      </div>

      <div className="flex gap-10">
          <div className="w-56 shrink-0 pt-2">
            <div className="mb-12">
              <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] mb-5">
                Time Range
              </h3>
              <div className="space-y-4">
                {[
                  { value: '7' as const, label: 'Last 7 Days' },
                  { value: '30' as const, label: 'Last 30 Days' },
                  { value: 'ytd' as const, label: 'Year to Date' },
                ].map(option => (
                  <label
                    key={option.value}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="relative flex items-center justify-center w-4 h-4">
                      <input
                        type="radio"
                        name="timeRange"
                        checked={timeRange === option.value}
                        onChange={() => setTimeRange(option.value)}
                        className="peer appearance-none w-4 h-4 border border-border rounded-full checked:border-primary transition-colors cursor-pointer"
                      />
                      <div className="absolute w-2 h-2 rounded-full bg-primary opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none"></div>
                    </div>
                    <span className="text-[13px] font-medium text-text-primary group-hover:text-primary transition-colors">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] mb-5">
                Session Type
              </h3>
              <div className="space-y-4">
                {[
                  { value: 'deep-work' as const, label: 'Deep Focus' },
                  { value: 'creative' as const, label: 'Review & Planning' },
                  { value: 'meetings' as const, label: 'Collaboration' },
                ].map(option => (
                  <label
                    key={option.value}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="relative flex items-center justify-center w-4 h-4">
                      <input
                        type="checkbox"
                        checked={selectedTypes.has(option.value)}
                        onChange={() => toggleType(option.value)}
                        className="peer appearance-none w-4 h-4 border border-border rounded-sm checked:bg-primary checked:border-primary transition-colors cursor-pointer"
                      />
                      <svg className="absolute w-2.5 h-2.5 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 5L4.5 8.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <span className="text-[13px] font-medium text-text-primary group-hover:text-primary transition-colors">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-6">
            <Heatmap sessions={filteredSessions} />

            <div className="grid grid-cols-2 gap-6">
              <BestWindowChart sessions={filteredSessions} />
              <DistractionTriggers distractions={filteredDistractions} />
            </div>

            <QualityTrend sessions={filteredSessions} days={days} />
          </div>
        </div>
    </div>
  )
}
