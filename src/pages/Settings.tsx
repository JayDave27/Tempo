import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import LinkAccountForm from '../components/auth/LinkAccountForm'
import { Bell, Clock, Shield, LogOut, UserPlus } from 'lucide-react'

export default function Settings() {
  const { signOut, isAnonymous, isGuest, user } = useAuth()
  const showGuestMode = isAnonymous || isGuest
  const [notifications, setNotifications] = useState(true)
  const [soundEffects, setSoundEffects] = useState(true)
  const [defaultDuration, setDefaultDuration] = useState('45')
  const [autoStartBreaks, setAutoStartBreaks] = useState(false)

  async function handleSignOut() {
    await signOut()
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-text-primary mb-8">Settings</h1>

      <div className="space-y-6">
        {showGuestMode && (
          <Card className="border-primary/30 bg-primary/5">
            <div className="flex items-center gap-3 mb-4">
              <UserPlus className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-text-primary">Save Your Data</h3>
            </div>
            <p className="text-sm text-text-muted mb-6">
              You're currently using Tempo as a guest. Create an account to sync your data across devices and never lose your focus history.
            </p>
            <LinkAccountForm />
          </Card>
        )}

        <Card>
          <div className="flex items-center gap-3 mb-4">
            <Bell className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-text-primary">Notifications</h3>
          </div>
          
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="font-medium text-text-primary">Push Notifications</p>
                <p className="text-sm text-text-muted">Get notified when sessions end</p>
              </div>
              <button
                onClick={() => setNotifications(!notifications)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  notifications ? 'bg-primary' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    notifications ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="font-medium text-text-primary">Sound Effects</p>
                <p className="text-sm text-text-muted">Play sounds for timer events</p>
              </div>
              <button
                onClick={() => setSoundEffects(!soundEffects)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  soundEffects ? 'bg-primary' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    soundEffects ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </label>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-text-primary">Session Defaults</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="label">Default Duration</label>
              <select
                value={defaultDuration}
                onChange={(e) => setDefaultDuration(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="25">25 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
              </select>
            </div>

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="font-medium text-text-primary">Auto-start Breaks</p>
                <p className="text-sm text-text-muted">Automatically start a break after sessions</p>
              </div>
              <button
                onClick={() => setAutoStartBreaks(!autoStartBreaks)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  autoStartBreaks ? 'bg-primary' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    autoStartBreaks ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </label>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-text-primary">Privacy & Data</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-text-primary">Export Data</p>
                <p className="text-sm text-text-muted">Download all your session data</p>
              </div>
              <Button variant="secondary" size="sm">
                Export
              </Button>
            </div>

            {!showGuestMode && (
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-text-primary">Delete Account</p>
                  <p className="text-sm text-text-muted">Permanently delete your account and data</p>
                </div>
                <Button variant="danger" size="sm">
                  Delete
                </Button>
              </div>
            )}
          </div>
        </Card>

        {!showGuestMode && (
          <Card>
            <div className="flex items-center gap-3 mb-4">
              <LogOut className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-text-primary">Account</h3>
            </div>
            <p className="text-sm text-text-muted mb-4">
              Signed in as {user?.email}
            </p>
            <Button variant="secondary" onClick={handleSignOut} className="w-full">
              Sign Out
            </Button>
          </Card>
        )}
      </div>
    </div>
  )
}
