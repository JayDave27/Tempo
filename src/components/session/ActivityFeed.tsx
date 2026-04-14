import { formatTime } from '../../lib/utils'
import Badge from '../ui/Badge'
import type { Distraction } from '../../types'
import { DISTRACTION_CATEGORY_LABELS } from '../../types'

interface ActivityItem {
  id: string
  time: string
  type: 'start' | 'distraction' | 'milestone'
  label: string
  sublabel?: string
  badge?: string
}

interface ActivityFeedProps {
  sessionStartedAt: string
  distractions: Distraction[]
  elapsedSeconds: number
  plannedDurationMin: number | null
}

export default function ActivityFeed({
  sessionStartedAt,
  distractions,
  elapsedSeconds,
  plannedDurationMin,
}: ActivityFeedProps) {
  const activities: ActivityItem[] = [
    {
      id: 'start',
      time: formatTime(sessionStartedAt),
      type: 'start',
      label: 'Session started',
    },
  ]

  distractions.forEach((d) => {
    activities.push({
      id: d.id,
      time: formatTime(d.logged_at),
      type: 'distraction',
      label: 'Distraction noted',
      sublabel: d.description || DISTRACTION_CATEGORY_LABELS[d.category],
      badge: d.type.toUpperCase(),
    })
  })

  if (plannedDurationMin) {
    const halfwaySeconds = (plannedDurationMin * 60) / 2
    if (elapsedSeconds >= halfwaySeconds) {
      activities.push({
        id: 'milestone-50',
        time: '',
        type: 'milestone',
        label: 'Milestone: 50% completion',
      })
    }
  }

  return (
    <div>
      <h3 className="text-sm font-bold text-text-primary mb-10">Session Activity</h3>
      <div className="space-y-8">
        {activities.map((activity) => (
          <div key={activity.id} className="flex gap-6">
            <span className="text-sm font-medium text-text-muted w-14 shrink-0 pt-0.5">
              {activity.time}
            </span>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <span
                  className={
                    activity.type === 'distraction'
                      ? 'text-sm font-semibold text-text-primary'
                      : 'text-sm font-medium text-text-muted'
                  }
                >
                  {activity.label}
                </span>
                {activity.badge && (
                  <Badge
                    variant={activity.badge === 'INTERNAL' ? 'internal' : 'external'}
                  >
                    {activity.badge}
                  </Badge>
                )}
              </div>
              {activity.sublabel && (
                <p className="text-sm text-text-muted italic mt-1.5 leading-relaxed">"{activity.sublabel}"</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
