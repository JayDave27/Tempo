import { createContext, useState, useCallback, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { calculateQualityScore } from '../lib/utils'
import type { Session, SessionType, Distraction, DistractionType, DistractionCategory } from '../types'

interface ActiveSessionState {
  session: Session | null
  distractions: Distraction[]
  elapsedSeconds: number
  isPaused: boolean
}

interface EndSessionResult {
  sessionId: string
  session: Session
  distractions: Distraction[]
}

interface SessionContextType {
  activeSession: ActiveSessionState
  startSession: (name: string, type: SessionType, durationMin: number | null) => Promise<void>
  pauseSession: () => void
  resumeSession: () => void
  endSession: () => Promise<EndSessionResult | null>
  logDistraction: (type: DistractionType, category: DistractionCategory, description?: string) => Promise<void>
  updateElapsed: (seconds: number) => void
}

export const SessionContext = createContext<SessionContextType | undefined>(undefined)

export function SessionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeSession, setActiveSession] = useState<ActiveSessionState>({
    session: null,
    distractions: [],
    elapsedSeconds: 0,
    isPaused: false,
  })

  const startSession = useCallback(
    async (name: string, type: SessionType, durationMin: number | null) => {
      if (!user) return

      const { data, error } = await supabase
        .from('sessions')
        .insert({
          user_id: user.id,
          name,
          type,
          planned_duration_min: durationMin,
          started_at: new Date().toISOString(),
          status: 'active',
          actual_duration_sec: 0,
        })
        .select()
        .single()

      if (error) {
        console.error('Error starting session:', error)
        return
      }

      setActiveSession({
        session: data as Session,
        distractions: [],
        elapsedSeconds: 0,
        isPaused: false,
      })

      navigate('/session/active')
    },
    [user, navigate]
  )

  const pauseSession = useCallback(() => {
    setActiveSession(prev => ({ ...prev, isPaused: true }))
  }, [])

  const resumeSession = useCallback(() => {
    setActiveSession(prev => ({ ...prev, isPaused: false }))
  }, [])

  const endSession = useCallback(async (): Promise<EndSessionResult | null> => {
    const { session, distractions, elapsedSeconds } = activeSession
    if (!session) return null

    const qualityScore = calculateQualityScore(
      { ...session, actual_duration_sec: elapsedSeconds },
      distractions
    )

    const { error } = await supabase
      .from('sessions')
      .update({
        ended_at: new Date().toISOString(),
        actual_duration_sec: elapsedSeconds,
        quality_score: qualityScore,
        status: 'completed',
      })
      .eq('id', session.id)

    if (error) {
      console.error('Error ending session:', error)
      return null
    }

    const completedSession = {
      ...session,
      actual_duration_sec: elapsedSeconds,
      quality_score: qualityScore,
      status: 'completed' as const,
    }
    const sessionDistractions = [...distractions]

    setActiveSession({
      session: null,
      distractions: [],
      elapsedSeconds: 0,
      isPaused: false,
    })

    return {
      sessionId: session.id,
      session: completedSession,
      distractions: sessionDistractions,
    }
  }, [activeSession])

  const logDistraction = useCallback(
    async (type: DistractionType, category: DistractionCategory, description?: string) => {
      const { session } = activeSession
      if (!session) return

      const { data, error } = await supabase
        .from('distractions')
        .insert({
          session_id: session.id,
          logged_at: new Date().toISOString(),
          type,
          category,
          description: description || null,
        })
        .select()
        .single()

      if (error) {
        console.error('Error logging distraction:', error)
        return
      }

      setActiveSession(prev => ({
        ...prev,
        distractions: [...prev.distractions, data as Distraction],
      }))
    },
    [activeSession]
  )

  const updateElapsed = useCallback((seconds: number) => {
    setActiveSession(prev => ({ ...prev, elapsedSeconds: seconds }))
  }, [])

  return (
    <SessionContext.Provider
      value={{
        activeSession,
        startSession,
        pauseSession,
        resumeSession,
        endSession,
        logDistraction,
        updateElapsed,
      }}
    >
      {children}
    </SessionContext.Provider>
  )
}
