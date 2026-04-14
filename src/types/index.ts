export type SessionType = 'deep-work' | 'creative' | 'admin' | 'meetings' | 'learning';

export type SessionStatus = 'active' | 'paused' | 'completed' | 'cancelled';

export type DistractionType = 'internal' | 'external';

export type DistractionCategory = 
  | 'communication' 
  | 'software' 
  | 'phone' 
  | 'person' 
  | 'thought' 
  | 'other';

export interface Session {
  id: string;
  user_id: string;
  name: string;
  type: SessionType;
  planned_duration_min: number | null;
  actual_duration_sec: number;
  started_at: string;
  ended_at: string | null;
  quality_score: number | null;
  notes: string | null;
  status: SessionStatus;
  created_at: string;
}

export interface Distraction {
  id: string;
  session_id: string;
  logged_at: string;
  type: DistractionType;
  category: DistractionCategory;
  description: string | null;
}

export interface TaskPreset {
  id: string;
  user_id: string;
  name: string;
  use_count: number;
}

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
}

export interface DailyStats {
  totalFocusMinutes: number;
  sessionsCount: number;
  avgQuality: number;
  currentStreak: number;
}

export interface SessionWithDistractions extends Session {
  distractions: Distraction[];
}

export const SESSION_TYPE_LABELS: Record<SessionType, string> = {
  'deep-work': 'Deep Work',
  'creative': 'Creative',
  'admin': 'Admin',
  'meetings': 'Meetings',
  'learning': 'Learning',
};

export const SESSION_TYPE_COLORS: Record<SessionType, string> = {
  'deep-work': 'bg-session-deep',
  'creative': 'bg-session-creative',
  'admin': 'bg-session-admin',
  'meetings': 'bg-session-meetings',
  'learning': 'bg-session-learning',
};

export const DISTRACTION_CATEGORY_LABELS: Record<DistractionCategory, string> = {
  communication: 'Communication',
  software: 'Software',
  phone: 'Phone',
  person: 'Person',
  thought: 'Thought',
  other: 'Other',
};

export const DURATION_OPTIONS = [
  { value: 25, label: '25' },
  { value: 45, label: '45' },
  { value: 60, label: '60' },
  { value: 90, label: '90' },
  { value: null, label: 'Open' },
] as const;
