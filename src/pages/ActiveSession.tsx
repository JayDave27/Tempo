import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../hooks/useSession'
import { useTimer } from '../hooks/useTimer'
import Timer from '../components/session/Timer'
import DistractionLogger from '../components/session/DistractionLogger'
import ActivityFeed from '../components/session/ActivityFeed'
import Button from '../components/ui/Button'
import { SESSION_TYPE_LABELS } from '../types'
import type { DistractionType, DistractionCategory } from '../types'

export default function ActiveSession() {
  const navigate = useNavigate()
  const { activeSession, logDistraction, updateElapsed, endSession } = useSession()
  const [showDistractionModal, setShowDistractionModal] = useState(false)
  const hasStartedRef = useRef(false)

  const session = activeSession.session
  const distractions = activeSession.distractions

  const { seconds, start, pause, resume } = useTimer({
    initialSeconds: activeSession.elapsedSeconds,
    countDown: false,
    onTick: (secs) => {
      updateElapsed(secs)
    },
    onComplete: () => {
      if (session?.planned_duration_min) {
        handleEndSession()
      }
    },
  })

  useEffect(() => {
    if (!session) {
      navigate('/start-session')
      return
    }
    if (!hasStartedRef.current) {
      hasStartedRef.current = true
      start()
    }
  }, [session, navigate, start])

  useEffect(() => {
    if (activeSession.isPaused) {
      pause()
    } else if (session && hasStartedRef.current) {
      resume()
    }
  }, [activeSession.isPaused, session, pause, resume])

  const handleLogDistraction = async (
    type: DistractionType,
    category: DistractionCategory,
    description?: string
  ) => {
    await logDistraction(type, category, description)
  }

  const handleEndSession = async () => {
    const result = await endSession()
    if (result) {
      navigate(`/session/complete/${result.sessionId}`, {
        state: { session: result.session, distractions: result.distractions },
      })
    }
  }

  if (!session) {
    return null
  }

  return (
    <div className="pt-8 pb-16">
      <div className="text-center mb-10">
        <span className="text-xs font-bold text-text-muted uppercase tracking-[0.2em]">
          {SESSION_TYPE_LABELS[session.type]} — {session.name}
        </span>
        {activeSession.isPaused && (
          <div className="mt-3">
            <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider">
              Paused
            </span>
          </div>
        )}
      </div>

      <div className="mb-16">
        <Timer seconds={seconds} plannedDurationMin={session.planned_duration_min} />
      </div>

      <div className="border-t border-border pt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-24">
          <div className="pt-2">
            <Button
              variant="primary"
              onClick={() => setShowDistractionModal(true)}
              className="w-full py-5 text-sm font-bold rounded-none mb-6"
            >
              Log Distraction
            </Button>
            <p className="text-sm text-text-muted leading-relaxed pr-8">
              Quickly log any internal or external interruptions to refine your focus data.
            </p>
          </div>

          <ActivityFeed
            sessionStartedAt={session.started_at}
            distractions={distractions}
            elapsedSeconds={seconds}
            plannedDurationMin={session.planned_duration_min}
          />
        </div>
      </div>

      <DistractionLogger
        isOpen={showDistractionModal}
        onClose={() => setShowDistractionModal(false)}
        onLog={handleLogDistraction}
      />
    </div>
  )
}
