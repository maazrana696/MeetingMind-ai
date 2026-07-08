import { createClient } from '@/lib/supabase'
import { notFound, redirect } from 'next/navigation'
import SummaryCard from '@/components/meeting/SummaryCard'
import ActionItemsList from '@/components/meeting/ActionItemsList'
import DecisionsList from '@/components/meeting/DecisionsList'
import EmailPreview from '@/components/meeting/EmailPreview'

export default async function MeetingPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: meeting } = await supabase
    .from('meetings')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

 if (!meeting) notFound()

const sentimentEmojiMap: Record<string, string> = { 
  positive: '😊', 
  neutral: '😐', 
  negative: '😟' 
}
const sentimentEmoji = sentimentEmojiMap[meeting.sentiment] || '😐'

const typeLabel = meeting.meeting_type?.charAt(0).toUpperCase() + meeting.meeting_type?.slice(1)
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{meeting.title}</h1>
          <div className="flex items-center gap-3 mt-2 text-sm text-gray-500 flex-wrap">
            <span>{new Date(meeting.created_at).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <span>·</span>
            <span>{typeLabel}</span>
            <span>·</span>
            <span>{sentimentEmoji} {meeting.sentiment}</span>
            {meeting.participants?.length > 0 && (
              <>
                <span>·</span>
                <span>{meeting.participants.join(', ')}</span>
              </>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <a
            href={`/api/export/${meeting.id}`}
            className="border rounded-lg px-3 py-1.5 text-sm hover:bg-gray-50 transition-colors"
          >
            📄 Download PDF
          </a>
        </div>
      </div>

      {/* Summary */}
      <SummaryCard summary={meeting.summary} />

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Decisions', value: meeting.key_decisions?.length || 0, color: 'blue' },
          { label: 'Action Items', value: meeting.action_items?.length || 0, color: 'orange' },
          { label: 'Open Questions', value: meeting.unresolved_questions?.length || 0, color: 'purple' },
        ].map(stat => (
          <div key={stat.label} className="bg-white border rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-gray-800">{stat.value}</div>
            <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Decisions */}
      {meeting.key_decisions?.length > 0 && (
        <DecisionsList decisions={meeting.key_decisions} />
      )}

      {/* Action Items */}
      <ActionItemsList
        items={meeting.action_items || []}
        meetingId={meeting.id}
      />

      {/* Unresolved Questions */}
      {meeting.unresolved_questions?.length > 0 && (
        <div className="bg-white border rounded-xl p-5">
          <h2 className="font-semibold mb-3">❓ Unresolved Questions</h2>
          <ul className="space-y-2">
            {meeting.unresolved_questions.map((q: string, i: number) => (
              <li key={i} className="text-sm text-gray-600 flex gap-2">
                <span className="text-gray-300">•</span>
                {q}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Follow-up Email */}
      <EmailPreview
        subject={meeting.email_subject}
        body={meeting.follow_up_email}
        meetingId={meeting.id}
      />
    </div>
  )
}
