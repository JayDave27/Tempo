import { useState, useEffect } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { formatDuration, formatTime, getQualityLabel } from '../lib/utils'
import QualityRing from '../components/session/QualityRing'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { Zap, AlertTriangle } from 'lucide-react'
import type { Session, Distraction } from '../types'
import { DISTRACTION_CATEGORY_LABELS } from '../types'

export default function SessionComplete() {
  const location = useLocation()
  const navigate = useNavigate()
  const { sessionId } = useParams()
  const [session, setSession] = useState<Session | null>(location.state?.session || null)
  const [distractions, setDistractions] = useState<Distraction[]>(location.state?.distractions || [])
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!session && sessionId) {
      fetchSession()
    }
  }, [session, sessionId])

  async function fetchSession() {
    const { data: sessionData } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single()

    if (sessionData) {
      setSession(sessionData as Session)
      setNotes(sessionData.notes || '')

      const { data: distractionsData } = await supabase
        .from('distractions')
        .select('*')
        .eq('session_id', sessionId)
        .order('logged_at', { ascending: true })

      if (distractionsData) {
        setDistractions(distractionsData as Distraction[])
      }
    }
  }

  async function handleSaveNotes() {
    if (!session) return
    setSaving(true)

    await supabase
      .from('sessions')
      .update({ notes })
      .eq('id', session.id)

    setSaving(false)
  }

  if (!session) {
    return (
      <div className="h-[calc(100vh-6rem)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const qualityScore = session.quality_score || 0
  const totalDurationHours = Math.floor(session.actual_duration_sec / 3600)
  const totalDurationMinutes = Math.floor((session.actual_duration_sec % 3600) / 60)

  return (
    <div className="font-sans flex flex-col min-h-[calc(100vh-6rem)]">
      <main className="max-w-6xl mx-auto pt-8 pb-8 flex-1 w-full">
        <div className="mb-12">
          <p className="text-sm font-bold text-text-primary mb-3">Session Complete</p>
          <h1 className="text-[2.5rem] font-bold text-text-primary tracking-tight leading-none">{session.name}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="flex flex-col items-start pt-4">
            <div className="mb-10 w-full flex justify-start">
              <QualityRing score={qualityScore} />
            </div>
            <p className="text-xl font-bold text-text-primary mb-4">
              {getQualityLabel(qualityScore)}
            </p>
            <p className="text-[15px] text-text-muted leading-relaxed max-w-sm">
              {qualityScore >= 80 
                ? "Your focus was consistently maintained throughout this session. Flow state achieved early and held for the majority of the duration."
                : qualityScore >= 50
                ? "A solid session with some interruptions. You maintained focus well, but there is room to minimize distractions."
                : "This session was heavily fragmented. Consider adjusting your environment or taking a break before your next deep work attempt."}
            </p>
          </div>

          <div className="space-y-6 pt-4">
            <div className="bg-white border-l-4 border-primary p-10 shadow-sm">
              <p className="text-[11px] font-bold text-text-muted uppercase tracking-[0.15em] mb-4">Total Duration</p>
              <p className="text-[4rem] font-bold text-text-primary leading-none tracking-tighter flex items-baseline gap-2">
                {totalDurationHours > 0 && <>{totalDurationHours.toString().padStart(2, '0')}:</>}
                {totalDurationMinutes.toString().padStart(2, '0')}
                <span className="text-xl font-medium text-text-muted tracking-normal">
                  {totalDurationHours > 0 ? 'hr' : 'min'}
                </span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="bg-[#F8FAF9] p-8">
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-3.5 h-3.5 text-text-muted" />
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em]">Deep Focus Time</p>
                </div>
                <p className="text-3xl font-bold text-text-primary flex items-baseline gap-1.5">
                  {formatDuration(Math.floor(session.actual_duration_sec * (qualityScore / 100)))}
                  <span className="text-sm font-medium text-text-muted">hr</span>
                </p>
              </div>

              <div className="bg-[#F8FAF9] p-8">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#C53030]" />
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em]">Distraction Events</p>
                </div>
                <p className="text-3xl font-bold text-text-primary flex items-baseline gap-1.5">
                  {distractions.length} <span className="text-sm font-medium text-text-muted">events</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-12 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-bold text-text-primary mb-8">Distraction Log</h3>
              <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] mb-8">
                SESSION ID: {session.id.slice(0, 12).toUpperCase()}
              </p>
              
              {distractions.length > 0 ? (
                <div className="space-y-2">
                  {distractions.map((d) => (
                    <div key={d.id} className="flex items-center gap-6 bg-[#F8FAF9] px-6 py-4">
                      <span className="text-xs font-medium text-text-muted w-16">{formatTime(d.logged_at)}</span>
                      <span className="text-sm font-medium text-text-primary flex-1">
                        {d.description || DISTRACTION_CATEGORY_LABELS[d.category]}
                      </span>
                      <Badge variant={d.type === 'internal' ? 'internal' : 'external'}>
                        {d.category}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-[#F8FAF9] px-6 py-8 text-center">
                  <p className="text-sm text-text-muted">No distractions logged.</p>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-bold text-text-primary mb-8">Post-Session Note</h3>
              <div className="relative">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  onBlur={handleSaveNotes}
                  placeholder="What did you achieve? Any blockers or insights for next time..."
                  className="w-full h-32 px-6 py-6 bg-[#F8FAF9] border border-transparent rounded-none resize-none focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-sm text-text-primary placeholder:text-text-muted"
                />
                {saving && <p className="absolute bottom-4 right-4 text-[10px] font-bold text-text-muted uppercase tracking-widest">Saving...</p>}
              </div>
            </div>
          </div>
        </div>
      </main>

      <div className="sticky bottom-0 bg-surface border-t border-border py-6 px-12 z-10 mt-auto">
        <div className="max-w-6xl mx-auto flex justify-end">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => navigate('/dashboard')}
              className="text-sm font-semibold text-text-muted hover:text-text-primary transition-colors"
            >
              Done
            </button>
            <Button onClick={() => navigate('/start-session')} className="px-8 py-3.5 rounded-none text-sm font-bold">
              Start Another Session
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
