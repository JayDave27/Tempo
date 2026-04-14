import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { calculateStreak } from '../lib/utils'
import { startOfDay, endOfDay } from 'date-fns'
import type { Session, DailyStats } from '../types'

export function useStats() {
  const { user } = useAuth()
  const [stats, setStats] = useState<DailyStats>({
    totalFocusMinutes: 0,
    sessionsCount: 0,
    avgQuality: 0,
    currentStreak: 0,
  })
  const [loading, setLoading] = useState(true)
  const [todaySessions, setTodaySessions] = useState<Session[]>([])

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    async function fetchStats() {
      const today = new Date()
      const dayStart = startOfDay(today).toISOString()
      const dayEnd = endOfDay(today).toISOString()

      const { data: todayData, error: todayError } = await supabase
        .from('sessions')
        .select('*')
        .eq('user_id', user!.id)
        .eq('status', 'completed')
        .gte('started_at', dayStart)
        .lte('started_at', dayEnd)
        .order('started_at', { ascending: false })

      if (todayError) {
        console.error('Error fetching today sessions:', todayError)
        setLoading(false)
        return
      }

      const sessions = (todayData || []) as Session[]
      setTodaySessions(sessions)

      const totalFocusSeconds = sessions.reduce(
        (sum, s) => sum + (s.actual_duration_sec || 0),
        0
      )
      const avgQuality =
        sessions.length > 0
          ? Math.round(
              sessions.reduce((sum, s) => sum + (s.quality_score || 0), 0) /
                sessions.length
            )
          : 0

      const { data: allSessions, error: allError } = await supabase
        .from('sessions')
        .select('*')
        .eq('user_id', user!.id)
        .eq('status', 'completed')
        .order('started_at', { ascending: false })

      if (allError) {
        console.error('Error fetching all sessions:', allError)
      }

      const streak = calculateStreak((allSessions || []) as Session[])

      setStats({
        totalFocusMinutes: Math.round(totalFocusSeconds / 60),
        sessionsCount: sessions.length,
        avgQuality,
        currentStreak: streak,
      })
      setLoading(false)
    }

    fetchStats()
  }, [user])

  return { stats, todaySessions, loading }
}
