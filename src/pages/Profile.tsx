import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import LinkAccountForm from '../components/auth/LinkAccountForm'
import { Mail, Calendar, User } from 'lucide-react'

interface ProfileStats {
  totalSessions: number
  focusHours: number
  bestStreak: number
}

export default function Profile() {
  const { user, isAnonymous, isGuest } = useAuth()
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [stats, setStats] = useState<ProfileStats>({ totalSessions: 0, focusHours: 0, bestStreak: 0 })

  useEffect(() => {
    if (user) {
      fetchStats()
    }
  }, [user])

  async function fetchStats() {
    if (!user) return
    
    const { data: sessions } = await supabase
      .from('sessions')
      .select('actual_duration_sec')
      .eq('user_id', user.id)
      .eq('status', 'completed')

    if (sessions) {
      const totalSessions = sessions.length
      const totalSeconds = sessions.reduce((sum, s) => sum + (s.actual_duration_sec || 0), 0)
      const focusHours = Math.round(totalSeconds / 3600 * 10) / 10

      setStats({
        totalSessions,
        focusHours,
        bestStreak: 1,
      })
    }
  }

  const initials = (isAnonymous || isGuest)
    ? 'G' 
    : fullName
      ?.split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase() || user?.email?.[0]?.toUpperCase() || '?'

  const createdAt = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Unknown'

  async function handleSave() {
    setSaving(true)
    setMessage(null)

    const { error } = await supabase.auth.updateUser({
      data: { full_name: fullName },
    })

    if (error) {
      setMessage({ type: 'error', text: error.message })
    } else {
      setMessage({ type: 'success', text: 'Profile updated successfully' })
    }

    setSaving(false)
  }

  // Show guest/anonymous user view
  if (isAnonymous || isGuest) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold text-text-primary mb-8">Profile</h1>

        <Card className="mb-6">
          <div className="flex items-center gap-6 mb-8">
            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-2xl font-semibold">
              <User className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-text-primary">Guest User</h2>
              <p className="text-text-muted">Using Tempo without an account</p>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-amber-800">
              <strong>Note:</strong> Create an account to save your sessions and access your data from any device.
            </p>
          </div>

          <LinkAccountForm />
        </Card>

        {user && (
          <Card>
            <h3 className="text-lg font-semibold text-text-primary mb-4">Session Statistics</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-primary">{stats.totalSessions}</p>
                <p className="text-xs text-text-muted uppercase tracking-wider mt-1">Total Sessions</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-primary">{stats.focusHours}h</p>
                <p className="text-xs text-text-muted uppercase tracking-wider mt-1">Focus Hours</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-primary">{stats.bestStreak}</p>
                <p className="text-xs text-text-muted uppercase tracking-wider mt-1">Best Streak</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-text-primary mb-8">Profile</h1>

      <Card className="mb-6">
        <div className="flex items-center gap-6 mb-8">
          <div className="w-20 h-20 rounded-full bg-primary-light flex items-center justify-center text-primary text-2xl font-semibold">
            {initials}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-text-primary">{fullName || 'User'}</h2>
            <p className="text-text-muted">{user?.email}</p>
          </div>
        </div>

        <div className="space-y-6">
          {message && (
            <div
              className={`p-3 rounded-lg text-sm ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {message.text}
            </div>
          )}

          <Input
            id="fullName"
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter your name"
          />

          <div>
            <label className="label">Email</label>
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-lg border border-border">
              <Mail className="w-5 h-5 text-text-muted" />
              <span className="text-text-muted">{user?.email}</span>
            </div>
            <p className="text-xs text-text-muted mt-1">
              Email cannot be changed
            </p>
          </div>

          <div>
            <label className="label">Member Since</label>
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-lg border border-border">
              <Calendar className="w-5 h-5 text-text-muted" />
              <span className="text-text-muted">{createdAt}</span>
            </div>
          </div>

          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Account Statistics</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-primary">{stats.totalSessions}</p>
            <p className="text-xs text-text-muted uppercase tracking-wider mt-1">Total Sessions</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-primary">{stats.focusHours}h</p>
            <p className="text-xs text-text-muted uppercase tracking-wider mt-1">Focus Hours</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-primary">{stats.bestStreak}</p>
            <p className="text-xs text-text-muted uppercase tracking-wider mt-1">Best Streak</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
