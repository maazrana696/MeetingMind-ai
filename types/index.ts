export interface MeetingAnalysis {
  summary: string
  key_decisions: Decision[]
  action_items: ActionItem[]
  unresolved_questions: string[]
  participants: string[]
  meeting_type: 'standup' | 'planning' | 'review' | 'sales' | 'onboarding' | 'other'
  sentiment: 'positive' | 'neutral' | 'negative'
  duration_estimate: string
  follow_up_email: {
    subject: string
    body: string
  }
}

export interface Decision {
  id: string
  decision: string
  made_by?: string
  context?: string
}

export interface ActionItem {
  id: string
  task: string
  owner: string
  deadline?: string
  priority: 'high' | 'medium' | 'low'
  context?: string
}

export interface Meeting {
  id: string
  title: string
  summary: string
  key_decisions: Decision[]
  action_items: ActionItem[]
  unresolved_questions: string[]
  participants: string[]
  sentiment: string
  meeting_type: string
  follow_up_email: string
  email_subject: string
  duration_minutes: number
  status: string
  source: string
  created_at: string
  raw_transcript?: string
  audio_url?: string
  language?: string
}

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  plan: 'free' | 'pro' | 'team'
  meeting_count: number
  team_id: string | null
  created_at: string
}

export interface Team {
  id: string
  name: string
  owner_id: string
  plan: string
  member_limit: number
  created_at: string
}

export interface TeamMember {
  team_id: string
  user_id: string
  role: 'owner' | 'admin' | 'member'
  joined_at: string
  profiles?: Profile
}

export interface TeamInvite {
  id: string
  team_id: string
  email: string
  token: string
  invited_by: string
  expires_at: string
  accepted: boolean
  created_at: string
}

export interface ActionItemDB {
  id: string
  meeting_id: string
  user_id: string
  team_id: string | null
  task: string
  owner_name: string
  owner_user_id: string | null
  deadline: string | null
  priority: 'high' | 'medium' | 'low'
  status: 'pending' | 'in_progress' | 'done'
  created_at: string
  meetings?: { title: string; id: string }
}

export const LANGUAGES = [
  { code: 'english', label: 'English' },
  { code: 'arabic', label: 'Arabic (العربية)' },
  { code: 'urdu', label: 'Urdu (اردو)' },
  { code: 'french', label: 'French' },
  { code: 'german', label: 'German' },
  { code: 'spanish', label: 'Spanish' },
  { code: 'portuguese', label: 'Portuguese' },
  { code: 'hindi', label: 'Hindi' },
  { code: 'chinese', label: 'Chinese (中文)' },
  { code: 'japanese', label: 'Japanese (日本語)' },
  { code: 'turkish', label: 'Turkish' },
  { code: 'dutch', label: 'Dutch' },
  { code: 'italian', label: 'Italian' },
  { code: 'russian', label: 'Russian' },
] as const
