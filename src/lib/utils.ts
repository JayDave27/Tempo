import { clsx, type ClassValue } from 'clsx'
import { format, formatDistanceToNow, startOfDay, isToday } from 'date-fns'
import type { Session, Distraction } from '../types'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

export function formatDurationLong(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function formatTimerDisplay(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function formatTime(date: Date | string): string {
  return format(new Date(date), 'HH:mm')
}

export function formatDate(date: Date | string): string {
  return format(new Date(date), 'MMM d, yyyy')
}

export function formatDateShort(date: Date | string): string {
  const d = new Date(date)
  if (isToday(d)) {
    return 'Today'
  }
  return format(d, 'MMM d')
}

export function formatRelative(date: Date | string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function calculateQualityScore(
  session: Session,
  distractions: Distraction[]
): number {
  const durationMin = session.actual_duration_sec / 60
  const distractionCount = distractions.length

  if (durationMin === 0) return 0

  const penaltyPerDistraction = 5 * (45 / durationMin)
  const penalty = Math.min(distractionCount * penaltyPerDistraction, 60)

  return Math.round(Math.max(100 - penalty, 20))
}

export function getQualityLabel(score: number): string {
  if (score >= 80) return 'Optimal'
  if (score >= 60) return 'Good'
  if (score >= 40) return 'Fair'
  return 'Needs Improvement'
}

export function getQualityColor(score: number): string {
  if (score >= 80) return 'text-quality-high'
  if (score >= 50) return 'text-quality-medium'
  return 'text-quality-low'
}

export function getQualityBgColor(score: number): string {
  if (score >= 80) return 'bg-quality-high'
  if (score >= 50) return 'bg-quality-medium'
  return 'bg-quality-low'
}

export function calculateStreak(sessions: Session[]): number {
  if (sessions.length === 0) return 0

  const sortedSessions = [...sessions]
    .filter(s => s.status === 'completed')
    .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime())

  if (sortedSessions.length === 0) return 0

  const sessionDates = new Set(
    sortedSessions.map(s => startOfDay(new Date(s.started_at)).getTime())
  )

  const today = startOfDay(new Date()).getTime()
  const yesterday = today - 86400000

  if (!sessionDates.has(today) && !sessionDates.has(yesterday)) {
    return 0
  }

  let streak = 0
  let currentDate = sessionDates.has(today) ? today : yesterday

  while (sessionDates.has(currentDate)) {
    streak++
    currentDate -= 86400000
  }

  return streak
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function getTimeOfDay(date: Date | string): 'morning' | 'afternoon' | 'evening' {
  const hour = new Date(date).getHours()
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}

export function groupSessionsByDate(sessions: Session[]): Record<string, Session[]> {
  return sessions.reduce((groups, session) => {
    const date = format(new Date(session.started_at), 'yyyy-MM-dd')
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(session)
    return groups
  }, {} as Record<string, Session[]>)
}
