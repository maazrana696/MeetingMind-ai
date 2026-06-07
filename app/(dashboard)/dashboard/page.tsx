import { createClient } from '@/lib/supabase'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import MeetingCard from '@/components/meeting/MeetingCard'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: meetings } = await supabase
    .from('meetings')
    .select('id, title, summary, created_at, meeting_type, sentiment, key_decisions, action_items')
    .eq('user_id', user.id)
    .eq('status', 'complete')
    .order('created_at', { ascending: false })
    .limit(6)

  const { data: actionItems } = await supabase
    .from('action_items')
    .select('*')
    .eq('user_id', user.id)

  const pendingActions = actionItems?.filter(a => a.status !== 'done') || []
  const doneActions = actionItems?.filter(a => a.status === 'done') || []
  const totalMeetings = meetings?.length || 0

  const stats = [
    { label: 'Total Meetings', value: totalMeetings, icon: '📝' },
    { label: 'Pending Actions', value: pendingActions.length, icon: '⏳' },
    { label: 'Completed', value: doneActions.length, icon: '✅' },
    { label: 'Plan', value: profile?.plan?.toUpperCase() || 'FREE', icon: '💎' },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back, {profile?.full_name || user.email}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(stat => (
          <div key={stat.label} className="bg-white border rounded-xl p-4">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Input */}
      <div className="bg-white border rounded-xl p-5">
        <h2 className="font-semibold mb-3">Quick Analyze</h2>
        <p className="text-sm text-gray-500 mb-4">Paste a transcript to analyze a meeting instantly</p>
        <Link
          href="/new"
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          ➕ New Meeting
        </Link>
      </div>

      {/* Recent Meetings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Recent Meetings</h2>
          <Link href="/meetings" className="text-sm text-blue-600 hover:underline">
            View all →
          </Link>
        </div>

        {meetings && meetings.length > 0 ? (
          <div className="space-y-3">
            {meetings.map(meeting => (
              <MeetingCard key={meeting.id} meeting={meeting} />
            ))}
          </div>
        ) : (
          <div className="bg-white border rounded-xl p-8 text-center">
            <div className="text-4xl mb-3">📝</div>
            <h3 className="font-medium text-gray-900 mb-1">No meetings yet</h3>
            <p className="text-sm text-gray-500 mb-4">Analyze your first meeting to see it here</p>
            <Link
              href="/new"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              Analyze a Meeting
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
