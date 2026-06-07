'use client'
import Link from 'next/link'
import { Meeting } from '@/types'

export default function MeetingCard({ meeting }: { meeting: Partial<Meeting> }) {
  const sentimentEmoji = { positive: '😊', neutral: '😐', negative: '😟' }[meeting.sentiment || 'neutral'] || '😐'
  const typeLabel = meeting.meeting_type?.charAt(0).toUpperCase() + meeting.meeting_type?.slice(1)

  return (
    <Link
      href={`/meetings/${meeting.id}`}
      className="block border rounded-xl p-4 hover:shadow-md hover:border-blue-300 transition-all bg-white"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate">{meeting.title}</h3>
          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
            <span>{new Date(meeting.created_at || '').toLocaleDateString()}</span>
            <span>·</span>
            <span>{typeLabel}</span>
            <span>·</span>
            <span>{sentimentEmoji} {meeting.sentiment}</span>
          </div>
          {meeting.summary && (
            <p className="text-sm text-gray-600 mt-2 line-clamp-2">{meeting.summary}</p>
          )}
        </div>
        <div className="flex items-center gap-1 ml-3 text-xs">
          {meeting.key_decisions && (
            <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
              {meeting.key_decisions.length} decisions
            </span>
          )}
          {meeting.action_items && (
            <span className="bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full">
              {meeting.action_items.length} actions
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
