import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'
import { analyzeMeeting } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, meeting_count')
    .eq('id', user.id)
    .single()

  // Free plan: 5 meetings/month
  if (profile?.plan === 'free' && (profile?.meeting_count || 0) >= 5) {
    return NextResponse.json({
      error: 'You have used all 5 free meetings this month. Upgrade to Pro for unlimited.',
      upgrade: true
    }, { status: 403 })
  }

  const { transcript, title, language } = await req.json()

  if (!transcript || transcript.trim().length < 50) {
    return NextResponse.json({ error: 'Transcript too short. Minimum 50 characters.' }, { status: 400 })
  }

  if (transcript.length > 100000) {
    return NextResponse.json({ error: 'Transcript too long. Maximum 100,000 characters (about 8 hours of meeting).' }, { status: 400 })
  }

  // Create pending record
  const { data: meeting } = await supabase
    .from('meetings')
    .insert({
      user_id: user.id,
      title: title || `Meeting ${new Date().toLocaleDateString()}`,
      raw_transcript: transcript,
      language: language || 'english',
      status: 'processing',
      source: 'transcript'
    })
    .select()
    .single()

  // Analyze
  const analysis = await analyzeMeeting(transcript, language)

  if (!analysis.success) {
    await supabase.from('meetings').update({ status: 'error' }).eq('id', meeting.id)
    return NextResponse.json({ error: 'AI analysis failed. Please try again.' }, { status: 500 })
  }

  // Save results
  const d = analysis.data
  await supabase.from('meetings').update({
    summary: d.summary,
    key_decisions: d.key_decisions,
    action_items: d.action_items,
    unresolved_questions: d.unresolved_questions,
    participants: d.participants,
    meeting_type: d.meeting_type,
    sentiment: d.sentiment,
    follow_up_email: d.follow_up_email?.body,
    email_subject: d.follow_up_email?.subject,
    status: 'complete'
  }).eq('id', meeting.id)

  // Save action items to separate table
  if (d.action_items?.length > 0) {
    await supabase.from('action_items').insert(
      d.action_items.map((item: any) => ({
        meeting_id: meeting.id,
        user_id: user.id,
        task: item.task,
        owner_name: item.owner,
        deadline: item.deadline,
        priority: item.priority || 'medium',
        status: 'pending'
      }))
    )
  }

  // Increment count
  await supabase.from('profiles')
    .update({ meeting_count: (profile?.meeting_count || 0) + 1 })
    .eq('id', user.id)

  return NextResponse.json({
    meetingId: meeting.id,
    data: analysis.data
  })
}
