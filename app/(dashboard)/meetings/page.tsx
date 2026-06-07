import { createClient } from '@/lib/supabase'
import { redirect } from 'next/navigation'
import MeetingCard from '@/components/meeting/MeetingCard'
import Link from 'next/link'

export default async function MeetingsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: meetings } = await supabase
    .from('meetings')
    .select('id, title, summary, created_at, meeting_type, sentiment, key_decisions, action_items, status')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Meetings</h1>
          <p className="text-gray-500 text-sm mt-1">{meetings?.length || 0} meetings analyzed</p>
        </div>
        <Link
          href="/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          ➕ New Meeting
        </Link>
      </div>

      {meetings && meetings.length > 0 ? (
        <div className="space-y-3">
          {meetings.map(meeting => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))}
        </div>
      ) : (
        <div className="bg-white border rounded-xl p-12 text-center">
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
  )
}
