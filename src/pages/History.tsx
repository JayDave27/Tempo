import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { formatDate, formatDuration, getQualityBgColor, cn } from '../lib/utils'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { Search, Download } from 'lucide-react'
import type { Session, Distraction, SessionType } from '../types'
import { SESSION_TYPE_LABELS, DISTRACTION_CATEGORY_LABELS } from '../types'

interface SessionWithDistractions extends Session {
  distractions: Distraction[]
}

export default function History() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState<SessionWithDistractions[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<SessionType | 'all'>('all')
  const [dateFilter, setDateFilter] = useState<'7' | '30' | '90' | 'all'>('30')
  const [expandedSession, setExpandedSession] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  useEffect(() => {
    if (user) {
      fetchSessions()
    }
  }, [user, dateFilter])

  async function fetchSessions() {
    setLoading(true)

    let query = supabase
      .from('sessions')
      .select('*')
      .eq('user_id', user!.id)
      .eq('status', 'completed')
      .order('started_at', { ascending: false })

    if (dateFilter !== 'all') {
      const daysAgo = new Date()
      daysAgo.setDate(daysAgo.getDate() - parseInt(dateFilter))
      query = query.gte('started_at', daysAgo.toISOString())
    }

    const { data: sessionsData, error } = await query

    if (error) {
      console.error('Error fetching sessions:', error)
      setLoading(false)
      return
    }

    const sessionsWithDistractions: SessionWithDistractions[] = []

    for (const session of sessionsData || []) {
      const { data: distractions } = await supabase
        .from('distractions')
        .select('*')
        .eq('session_id', session.id)
        .order('logged_at', { ascending: true })

      sessionsWithDistractions.push({
        ...session,
        distractions: (distractions || []) as Distraction[],
      } as SessionWithDistractions)
    }

    setSessions(sessionsWithDistractions)
    setLoading(false)
  }

  const filteredSessions = useMemo(() => {
    return sessions.filter(session => {
      const matchesSearch = searchQuery === '' || 
        session.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesType = typeFilter === 'all' || session.type === typeFilter
      return matchesSearch && matchesType
    })
  }, [sessions, searchQuery, typeFilter])

  const paginatedSessions = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredSessions.slice(start, start + pageSize)
  }, [filteredSessions, currentPage])

  const totalPages = Math.ceil(filteredSessions.length / pageSize)

  const stats = useMemo(() => {
    const totalSessions = filteredSessions.length
    const avgQuality = totalSessions > 0
      ? Math.round(filteredSessions.reduce((sum, s) => sum + (s.quality_score || 0), 0) / totalSessions)
      : 0
    return { totalSessions, avgQuality }
  }, [filteredSessions])

  function exportCSV() {
    const headers = ['Date', 'Name', 'Type', 'Duration (min)', 'Quality', 'Distractions', 'Notes']
    const rows = filteredSessions.map(s => [
      formatDate(s.started_at),
      s.name,
      SESSION_TYPE_LABELS[s.type],
      Math.round(s.actual_duration_sec / 60),
      s.quality_score || 0,
      s.distractions.length,
      s.notes || '',
    ])

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tempo-sessions-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="pt-4 pb-12">
        <div className="flex items-start justify-between mb-8">
          <div className="max-w-lg">
            <h1 className="text-[2rem] font-bold text-text-primary mb-4 tracking-tight">History</h1>
            <p className="text-[15px] text-text-muted leading-relaxed">
              Review your focus patterns and session performance over time to optimize your deep work architecture.
            </p>
          </div>
          <div className="flex gap-12 text-right">
            <div>
              <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] mb-3">Total Sessions</p>
              <p className="text-[2.5rem] font-bold text-text-primary leading-none">{stats.totalSessions}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] mb-3">Avg Quality</p>
              <p className="text-[2.5rem] font-bold text-primary leading-none">{stats.avgQuality}%</p>
            </div>
          </div>
        </div>

      <div className="mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sessions..."
              className="w-full pl-12 pr-4 py-3.5 bg-white border-none rounded-none text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
            className="px-6 py-3.5 bg-white border-none rounded-none text-sm font-semibold text-text-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer appearance-none pr-10 relative"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="all">All Time</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="px-6 py-3.5 bg-white border-none rounded-none text-sm font-semibold text-text-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer appearance-none pr-10 relative"
          >
            <option value="all">All Types</option>
            <option value="deep-work">Deep Work</option>
            <option value="creative">Creative</option>
            <option value="admin">Admin</option>
            <option value="meetings">Meetings</option>
            <option value="learning">Learning</option>
          </select>
          <Button variant="secondary" onClick={exportCSV} className="py-3.5 px-6 rounded-none text-sm font-semibold border-none bg-[#E8F0ED] text-primary hover:bg-[#D1E8E2]">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="bg-white border border-border rounded-none shadow-sm relative">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-[#F8FAF9]">
              <th className="text-left text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] px-6 py-4">
                Date
              </th>
              <th className="text-left text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] px-6 py-4">
                Session Name
              </th>
              <th className="text-left text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] px-6 py-4">
                Duration
              </th>
              <th className="text-left text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] px-6 py-4">
                Type
              </th>
              <th className="text-left text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] px-6 py-4">
                Distractions
              </th>
              <th className="text-left text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] px-6 py-4">
                Quality
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedSessions.map((session) => (
              <>
                <tr
                  key={session.id}
                  className={cn(
                    "border-b border-border hover:bg-[#F8FAF9] cursor-pointer transition-colors",
                    expandedSession === session.id ? "bg-[#F8FAF9] border-l-4 border-l-primary" : "border-l-4 border-l-transparent"
                  )}
                  onClick={() => setExpandedSession(expandedSession === session.id ? null : session.id)}
                >
                  <td className="px-6 py-4 text-sm font-medium text-text-muted w-32">
                    {new Date(session.started_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-text-primary">
                    {session.name}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-text-muted">
                    {formatDuration(session.actual_duration_sec)}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={session.type}>
                      {SESSION_TYPE_LABELS[session.type]}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-text-muted">
                    {session.distractions.length}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-100 rounded-none max-w-[80px]">
                        <div
                          className={cn('h-full rounded-none', getQualityBgColor(session.quality_score || 0))}
                          style={{ width: `${session.quality_score || 0}%` }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
                {expandedSession === session.id && (
                  <tr className="bg-[#F8FAF9] border-b border-border border-l-4 border-l-primary">
                    <td colSpan={6} className="px-8 py-8">
                      <div className="grid grid-cols-12 gap-8">
                        <div className="col-span-4">
                          <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] mb-6 flex items-center gap-3">
                            <span className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-text-muted"></span>
                            Distraction Log
                          </h4>
                          {session.distractions.length > 0 ? (
                            <div className="space-y-4">
                              {session.distractions.map((d) => (
                                <div key={d.id} className="flex items-center justify-between text-sm">
                                  <span className="font-medium text-text-primary">
                                    {d.description || DISTRACTION_CATEGORY_LABELS[d.category]}
                                  </span>
                                  <span className="text-xs font-medium text-text-muted tracking-wider">
                                    {new Date(d.logged_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-text-muted italic">No distractions logged</p>
                          )}
                        </div>
                        <div className="col-span-4">
                          <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] mb-6 flex items-center gap-3">
                            <span className="w-3 h-[2px] bg-text-muted"></span>
                            <span className="w-2 h-[2px] bg-text-muted -ml-2 mt-2"></span>
                            <span className="w-1 h-[2px] bg-text-muted -ml-1 mt-4"></span>
                            Session Note
                          </h4>
                          <p className="text-[13px] leading-relaxed text-text-primary">
                            {session.notes || <span className="text-text-muted italic">No notes added</span>}
                          </p>
                        </div>
                        <div className="col-span-4">
                          <div className="bg-white p-8 shadow-sm">
                            <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em] mb-6">
                              Flow Analysis
                            </h4>
                            <div className="space-y-5">
                              <div className="flex justify-between items-center">
                                <span className="text-[13px] text-text-muted">Time to Flow</span>
                                <span className="text-[13px] font-bold text-text-primary">
                                  {session.distractions.length > 0 ? '18m 40s' : '5m 00s'}
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-[13px] text-text-muted">Peak Focus</span>
                                <span className="text-[13px] font-bold text-text-primary">
                                  {formatDuration(Math.floor(session.actual_duration_sec * 0.6))}
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-[13px] text-text-muted">Avg Recovery</span>
                                <span className="text-[13px] font-bold text-text-primary">
                                  {session.distractions.length > 0 ? '2m 15s' : '0m 00s'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>

        {filteredSessions.length === 0 && (
          <div className="py-24 text-center">
            <p className="text-sm font-medium text-text-muted">No sessions found matching your filters.</p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-white">
            <p className="text-xs font-medium text-text-muted">
              Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredSessions.length)} of {filteredSessions.length} sessions
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-8 h-8 flex items-center justify-center text-text-muted hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                &lt;
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    'w-8 h-8 text-xs font-bold transition-colors',
                    currentPage === page
                      ? 'bg-primary text-white'
                      : 'text-text-primary hover:bg-gray-50'
                  )}
                >
                  {page}
                </button>
              ))}
              {totalPages > 5 && <span className="w-8 h-8 flex items-center justify-center text-xs text-text-muted">...</span>}
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="w-8 h-8 flex items-center justify-center text-text-muted hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                &gt;
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
    </div>
  )
}
