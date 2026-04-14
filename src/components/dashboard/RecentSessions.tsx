import { Link } from 'react-router-dom'
import { formatDuration, getQualityBgColor, cn } from '../../lib/utils'
import Badge from '../ui/Badge'
import { Clock } from 'lucide-react'
import type { Session } from '../../types'
import { SESSION_TYPE_LABELS } from '../../types'

interface RecentSessionsProps {
  sessions: Session[]
}

export default function RecentSessions({ sessions }: RecentSessionsProps) {
  if (sessions.length === 0) {
    return (
      <div className="bg-white rounded-none border border-border p-8 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-lg font-bold text-text-primary">
            Recent Sessions
          </h3>
        </div>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-6">
            <Clock className="w-8 h-8 text-text-muted" />
          </div>
          <h4 className="text-lg font-semibold text-text-primary mb-2">No activity detected</h4>
          <p className="text-text-muted mb-8 max-w-md">
            You haven't logged any sessions yet. Precision monitoring begins with your first task.
          </p>
          <Link
            to="/start-session"
            className="bg-primary text-white px-8 py-3.5 rounded-none font-medium hover:bg-primary-dark transition-colors"
          >
            Start Your First Session
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-none border border-border p-8 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-lg font-bold text-text-primary">
          Recent Sessions
        </h3>
        <Link to="/history" className="text-sm font-semibold text-primary hover:underline">
          View All
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left text-xs font-semibold text-text-muted uppercase tracking-widest pb-4 px-4">
                Session Name
              </th>
              <th className="text-left text-xs font-semibold text-text-muted uppercase tracking-widest pb-4 px-4">
                Duration
              </th>
              <th className="text-left text-xs font-semibold text-text-muted uppercase tracking-widest pb-4 px-4">
                Distractions
              </th>
              <th className="text-left text-xs font-semibold text-text-muted uppercase tracking-widest pb-4 px-4">
                Quality
              </th>
              <th className="text-left text-xs font-semibold text-text-muted uppercase tracking-widest pb-4 px-4">
                Type
              </th>
            </tr>
          </thead>
          <tbody>
            {sessions.slice(0, 5).map((session) => (
              <tr key={session.id} className="border-b border-border last:border-0 hover:bg-gray-50 transition-colors">
                <td className="py-6 px-4">
                  <span className="font-semibold text-text-primary">{session.name}</span>
                </td>
                <td className="py-6 px-4 text-text-muted font-medium">
                  {formatDuration(session.actual_duration_sec)}
                </td>
                <td className="py-6 px-4 text-text-muted font-medium">
                  {/* Distraction count would need to be fetched */}
                  00
                </td>
                <td className="py-6 px-4">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-gray-100 rounded-none max-w-[120px]">
                      <div
                        className={cn(
                          'h-full rounded-none',
                          getQualityBgColor(session.quality_score || 0)
                        )}
                        style={{ width: `${session.quality_score || 0}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="py-6 px-4">
                  <Badge variant={session.type}>
                    {SESSION_TYPE_LABELS[session.type]}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
