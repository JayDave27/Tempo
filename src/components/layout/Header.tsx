import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, User } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useSession } from '../../hooks/useSession'
import Button from '../ui/Button'

export default function Header() {
  const { user, isAnonymous, isGuest } = useAuth()
  const { activeSession, pauseSession, resumeSession, endSession } = useSession()
  const navigate = useNavigate()
  const [showNotifications, setShowNotifications] = useState(false)
  const notificationRef = useRef<HTMLDivElement>(null)

  const hasActiveSession = activeSession.session !== null
  const showGuestIcon = isAnonymous || isGuest || !user

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleEndSession = async () => {
    const result = await endSession()
    if (result) {
      navigate(`/session/complete/${result.sessionId}`, {
        state: { session: result.session, distractions: result.distractions },
      })
    }
  }

  const handleTogglePause = () => {
    if (activeSession.isPaused) {
      resumeSession()
    } else {
      pauseSession()
    }
  }

  const initials =
    user?.user_metadata?.full_name
      ?.split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    ''

  return (
    <header className="h-24 bg-background flex items-center justify-between px-12">
      <div className="flex-1" />
      
      <div className="flex items-center gap-4">
        {hasActiveSession && (
          <div className="flex items-center gap-6 mr-6">
            <button 
              onClick={handleTogglePause}
              className="text-sm font-semibold text-text-muted hover:text-text-primary transition-colors"
            >
              {activeSession.isPaused ? 'Resume' : 'Pause'}
            </button>
            <Button 
              onClick={handleEndSession} 
              className="px-6 py-2.5 rounded-none text-sm font-bold"
            >
              End Session
            </Button>
          </div>
        )}
        
        <div className="relative" ref={notificationRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-text-muted hover:text-text-primary hover:bg-gray-100 rounded-full transition-colors relative"
          >
            <Bell className="w-5 h-5" />
          </button>
          
          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-lg shadow-lg border border-border z-50">
              <div className="p-4 border-b border-border">
                <h3 className="text-sm font-bold text-text-primary">Notifications</h3>
              </div>
              <div className="p-6 text-center">
                <Bell className="w-8 h-8 text-text-muted mx-auto mb-3 opacity-50" />
                <p className="text-sm text-text-muted">No new notifications</p>
                <p className="text-xs text-text-muted mt-1">You're all caught up!</p>
              </div>
            </div>
          )}
        </div>
        
        <button 
          onClick={() => navigate('/profile')}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ml-2 transition-colors cursor-pointer ${
            showGuestIcon 
              ? 'bg-gray-200 text-gray-600 hover:bg-gray-300' 
              : 'bg-primary text-white hover:bg-primary/90'
          }`}
        >
          {showGuestIcon ? <User className="w-5 h-5" /> : initials}
        </button>
      </div>
    </header>
  )
}
