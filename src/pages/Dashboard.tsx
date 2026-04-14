import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { useStats } from '../hooks/useStats'
import { useSession } from '../hooks/useSession'
import { getGreeting, formatDuration } from '../lib/utils'
import StatsCard from '../components/dashboard/StatsCard'
import Timeline from '../components/dashboard/Timeline'
import RecentSessions from '../components/dashboard/RecentSessions'
import Button from '../components/ui/Button'
import { Plus } from 'lucide-react'

export default function Dashboard() {
  const { stats, todaySessions, loading } = useStats()
  const { activeSession } = useSession()
  const hasActiveSession = activeSession.session !== null

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const hasData = todaySessions.length > 0

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-text-primary mb-1">{getGreeting()}</h1>
          <p className="text-text-muted">
            {hasData
              ? `${format(new Date(), 'EEEE, MMMM d, yyyy')}`
              : 'Welcome back. Here is your focus summary for today.'}
          </p>
        </div>
        <Link to={hasActiveSession ? '/session/active' : '/start-session'}>
          <Button className="px-6 py-2.5 text-sm">
            <Plus className="w-4 h-4 mr-2" />
            {hasActiveSession ? 'Go to Session' : 'Start New Session'}
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        <StatsCard
          label="Total Focus Today"
          value={hasData ? formatDuration(stats.totalFocusMinutes * 60) : '--'}
          isEmpty={!hasData}
        />
        <StatsCard
          label="Sessions Today"
          value={hasData ? stats.sessionsCount.toString().padStart(2, '0') : '--'}
          isEmpty={!hasData}
        />
        <StatsCard
          label="Avg Quality"
          value={hasData ? `${stats.avgQuality}%` : '--'}
          isEmpty={!hasData}
        />
        <StatsCard
          label="Current Streak"
          value={hasData ? stats.currentStreak.toString() : '--'}
          unit={hasData ? (stats.currentStreak === 1 ? 'day' : 'days') : undefined}
          isEmpty={!hasData}
        />
      </div>

      <div className="flex flex-col gap-8">
        <div className="w-full">
          <Timeline sessions={todaySessions} />
        </div>
        <div className="w-full">
          <RecentSessions sessions={todaySessions} />
        </div>
      </div>
    </div>
  )
}
