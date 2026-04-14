import { useState, type FormEvent } from 'react'
import { useAuth } from '../../hooks/useAuth'
import Button from '../ui/Button'
import { UserPlus, Mail, Lock, User } from 'lucide-react'

interface LinkAccountFormProps {
  onSuccess?: () => void
  compact?: boolean
}

export default function LinkAccountForm({ onSuccess, compact = false }: LinkAccountFormProps) {
  const { linkAccount, signIn, isAnonymous, isGuest } = useAuth()
  const [mode, setMode] = useState<'link' | 'signin'>('link')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  // Show form for both anonymous users and guest users (no auth)
  if (!isAnonymous && !isGuest) {
    return null
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (mode === 'link') {
      const { error } = await linkAccount(email, password, fullName)
      if (error) {
        setError(error.message)
      } else {
        setSuccess(true)
        onSuccess?.()
      }
    } else {
      const { error } = await signIn(email, password)
      if (error) {
        setError(error.message)
      } else {
        onSuccess?.()
      }
    }

    setLoading(false)
  }

  if (success) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <UserPlus className="w-6 h-6 text-green-600" />
        </div>
        <h3 className="text-lg font-semibold text-green-800 mb-2">Account Created!</h3>
        <p className="text-sm text-green-700">
          Your data has been saved. You can now access your focus sessions from any device.
        </p>
      </div>
    )
  }

  if (compact) {
    return (
      <div className="bg-primary/5 border border-primary/20 rounded-lg p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-text-primary mb-1">Save Your Progress</h3>
            <p className="text-sm text-text-muted mb-4">
              Create an account to sync your data across devices and never lose your focus history.
            </p>
            <Button 
              onClick={() => setMode('link')}
              variant="primary"
              size="sm"
              className="mr-2"
            >
              Create Account
            </Button>
            <Button 
              onClick={() => setMode('signin')}
              variant="secondary"
              size="sm"
            >
              Sign In
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white border border-border rounded-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
          <UserPlus className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-text-primary">
            {mode === 'link' ? 'Save Your Data' : 'Sign In to Existing Account'}
          </h3>
          <p className="text-sm text-text-muted">
            {mode === 'link' 
              ? 'Create an account to sync across devices' 
              : 'Access your existing account'}
          </p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setMode('link')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
            mode === 'link'
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-text-muted hover:bg-gray-200'
          }`}
        >
          Create Account
        </button>
        <button
          onClick={() => setMode('signin')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
            mode === 'signin'
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-text-muted hover:bg-gray-200'
          }`}
        >
          Sign In
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {mode === 'link' && (
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full pl-11 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            />
          </div>
        )}

        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full pl-11 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />
        </div>

        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full pl-11 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading 
            ? 'Please wait...' 
            : mode === 'link' 
              ? 'Create Account & Save Data' 
              : 'Sign In'}
        </Button>

        {mode === 'link' && (
          <p className="text-xs text-text-muted text-center">
            Your existing sessions and data will be preserved.
          </p>
        )}
      </form>
    </div>
  )
}
