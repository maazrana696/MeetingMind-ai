import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'
import { transcribeAudio } from '@/lib/groq'
import { analyzeMeeting } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Check plan limits
  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, meeting_count')
    .eq('id', user.id)
    .single()

  if (profile?.plan === 'free' && (profile?.meeting_count || 0) >= 5) {
    return NextResponse.json({ error: 'Free limit reached. Upgrade to Pro.' }, { status: 403 })
  }

  const formData = await req.formData()
  const audioFile = formData.get('audio') as File
  const title = formData.get('title') as string

  if (!audioFile) {
    return NextResponse.json({ error: 'No audio file provided' }, { status: 400 })
  }

  // Check file size (25MB max for Groq)
  if (audioFile.size > 25 * 1024 * 1024) {
    return NextResponse.json({ error: 'File too large. Maximum 25MB.' }, { status: 400 })
  }

  // Upload audio to Supabase Storage (for reference/replay)
  const audioBuffer = Buffer.from(await audioFile.arrayBuffer())
  const filename = `${user.id}/${Date.now()}-${audioFile.name}`

  const { data: storageData } = await supabase.storage
    .from('meeting-audio')
    .upload(filename, audioBuffer, { contentType: audioFile.type })

  // Create pending meeting record
  const { data: meeting } = await supabase
    .from('meetings')
    .insert({
      user_id: user.id,
      title: title || `Meeting ${new Date().toLocaleDateString()}`,
      audio_url: storageData?.path,
      status: 'processing',
      source: 'audio'
    })
    .select()
    .single()

  // Transcribe audio
  let transcriptText = ''
  try {
    const result = await transcribeAudio(audioBuffer, audioFile.name, audioFile.type)
    transcriptText = result.text

    // Update with transcript
    await supabase.from('meetings').update({
      raw_transcript: transcriptText,
      duration_minutes: result.duration ? Math.round(result.duration / 60) : null
    }).eq('id', meeting.id)
  } catch (err) {
    await supabase.from('meetings').update({ status: 'error' }).eq('id', meeting.id)
    return NextResponse.json({ error: 'Audio transcription failed' }, { status: 500 })
  }

  // Now analyze the transcript
  const analysis = await analyzeMeeting(transcriptText)

  if (!analysis.success) {
    await supabase.from('meetings').update({ status: 'error' }).eq('id', meeting.id)
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
  }

  // Save everything
  await saveMeetingResult(supabase, meeting.id, user.id, analysis.data)
  await incrementMeetingCount(supabase, user.id, profile?.meeting_count || 0)

  return NextResponse.json({ meetingId: meeting.id })
}

async function saveMeetingResult(supabase: any, meetingId: string, userId: string, data: any) {
  await supabase.from('meetings').update({
    summary: data.summary,
    key_decisions: data.key_decisions,
    action_items: data.action_items,
    unresolved_questions: data.unresolved_questions,
    participants: data.participants,
    meeting_type: data.meeting_type,
    sentiment: data.sentiment,
    follow_up_email: data.follow_up_email?.body,
    email_subject: data.follow_up_email?.subject,
    status: 'complete'
  }).eq('id', meetingId)

  // Save action items to separate table for cross-meeting tracking
  if (data.action_items?.length > 0) {
    const actionRows = data.action_items.map((item: any) => ({
      meeting_id: meetingId,
      user_id: userId,
      task: item.task,
      owner_name: item.owner,
      deadline: item.deadline || null,
      priority: item.priority || 'medium',
      status: 'pending'
    }))
    await supabase.from('action_items').insert(actionRows)
  }
}

async function incrementMeetingCount(supabase: any, userId: string, currentCount: number) {
  await supabase.from('profiles')
    .update({ meeting_count: currentCount + 1 })
    .eq('id', userId)
}
