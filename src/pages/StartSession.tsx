import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { useSession } from '../hooks/useSession'
import { cn } from '../lib/utils'
import Button from '../components/ui/Button'
import LinkAccountForm from '../components/auth/LinkAccountForm'
import Card from '../components/ui/Card'
import type { SessionType, TaskPreset } from '../types'
import { SESSION_TYPE_LABELS } from '../types'
import { UserPlus } from 'lucide-react'

const DURATION_OPTIONS = [
  { value: 25, label: '25' },
  { value: 45, label: '45' },
  { value: 60, label: '60' },
  { value: 90, label: '90' },
  { value: null, label: 'Open' },
] as const

const SESSION_TYPES: SessionType[] = ['deep-work', 'meetings', 'creative', 'admin']

export default function StartSession() {
  const { user } = useAuth()
  const { startSession, activeSession } = useSession()
  const navigate = useNavigate()
  const [taskName, setTaskName] = useState('')
  const [duration, setDuration] = useState<number | null>(45)
  const [sessionType, setSessionType] = useState<SessionType>('deep-work')
  const [taskPresets, setTaskPresets] = useState<TaskPreset[]>([])
  const [loading, setLoading] = useState(false)
  const [showSignUp, setShowSignUp] = useState(false)

  useEffect(() => {
    if (activeSession.session) {
      navigate('/session/active')
    }
  }, [activeSession.session, navigate])

  useEffect(() => {
    if (user) {
      fetchTaskPresets()
    }
  }, [user])

  async function fetchTaskPresets() {
    if (!user) return
    const { data } = await supabase
      .from('task_presets')
      .select('*')
      .eq('user_id', user.id)
      .order('use_count', { ascending: false })
      .limit(4)

    if (data) {
      setTaskPresets(data as TaskPreset[])
    }
  }

  async function handleStartSession() {
    if (!taskName.trim()) return

    // If no user, prompt to sign up
    if (!user) {
      setShowSignUp(true)
      return
    }

    setLoading(true)

    await supabase.rpc('increment_task_preset_usage', {
      preset_name: taskName.trim(),
      uid: user.id,
    })

    await startSession(taskName.trim(), sessionType, duration)
    setLoading(false)
  }

  const suggestedTasks = taskPresets.length > 0 
    ? taskPresets.map(p => p.name)
    : ['Product Strategy', 'Code Review', 'UI Design', 'Email Triage']

  return (
    <div className="h-[calc(100vh-9rem)] overflow-hidden flex flex-col items-center justify-center max-w-4xl mx-auto px-6 py-4">
      <div className="w-full text-center mb-8">
        <h1 className="text-xl font-bold text-text-primary mb-8">New Session</h1>
        
        <input
          type="text"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          placeholder="What are you working on?"
          className="text-[3rem] font-bold text-center w-full border-none outline-none bg-transparent placeholder:text-[#E5E7EB] text-text-primary tracking-tight"
        />
      </div>

      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {suggestedTasks.map((task) => (
          <button
            key={task}
            onClick={() => setTaskName(task)}
            className={cn(
              'px-6 py-2.5 rounded-none border text-xs font-semibold transition-colors',
              taskName === task
                ? 'border-transparent bg-[#F8FAF9] text-text-primary'
                : 'border-transparent bg-[#F8FAF9] text-text-muted hover:text-text-primary'
            )}
          >
            {task}
          </button>
        ))}
      </div>

      <div className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        <div>
          <label className="block text-[11px] font-bold text-text-primary uppercase tracking-[0.2em] mb-6">Duration (min)</label>
          <div className="grid grid-cols-4 gap-0 border border-border mb-0">
            {DURATION_OPTIONS.filter(opt => opt.value !== null).map((opt) => (
              <button
                key={opt.label}
                onClick={() => setDuration(opt.value)}
                className={cn(
                  'py-4 text-xs font-semibold transition-colors border-r border-border last:border-r-0',
                  duration === opt.value
                    ? 'bg-primary text-white'
                    : 'bg-transparent text-text-primary hover:bg-gray-50'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setDuration(null)}
            className={cn(
              'w-full py-4 text-xs font-semibold transition-colors border border-t-0 border-border',
              duration === null
                ? 'bg-primary text-white'
                : 'bg-transparent text-text-primary hover:bg-gray-50'
            )}
          >
            Open
          </button>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-text-primary uppercase tracking-[0.2em] mb-6">Session Type</label>
          <div className="grid grid-cols-2 gap-0 border border-border">
            {SESSION_TYPES.map((type, index) => (
              <button
                key={type}
                onClick={() => setSessionType(type)}
                className={cn(
                  'py-4 text-xs font-semibold transition-colors',
                  index % 2 === 0 ? 'border-r border-border' : '',
                  index < 2 ? 'border-b border-border' : '',
                  sessionType === type
                    ? 'bg-primary text-white'
                    : 'bg-transparent text-text-primary hover:bg-gray-50'
                )}
              >
                {SESSION_TYPE_LABELS[type]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full max-w-3xl flex flex-col items-center">
        <Button
          onClick={handleStartSession}
          disabled={!taskName.trim() || loading}
          className="w-full py-5 text-sm font-bold rounded-none mb-4 shadow-sm"
        >
          <span className="mr-3 text-[10px]">▶</span>
          {loading ? 'Starting...' : 'Start Session'}
        </Button>

        <p className="text-center text-text-muted text-[13px] italic">
          Focus on the task, let Tempo handle the clock.
        </p>
      </div>

      {/* Sign Up Modal for Guest Users */}
      {showSignUp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md relative">
            <button 
              onClick={() => setShowSignUp(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary"
            >
              ✕
            </button>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-text-primary">Create an Account</h3>
                <p className="text-sm text-text-muted">Sign up to start tracking your sessions</p>
              </div>
            </div>
            <LinkAccountForm onSuccess={() => {
              setShowSignUp(false)
              // Try to start session after signup
              if (taskName.trim()) {
                handleStartSession()
              }
            }} />
          </Card>
        </div>
      )}
    </div>
  )
}
