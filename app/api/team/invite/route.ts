import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { email } = await req.json()

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, team_id, full_name')
    .eq('id', user.id)
    .single()

  if (profile?.plan !== 'team') {
    return NextResponse.json({ error: 'Team plan required' }, { status: 403 })
  }

  // Get or create team
  let teamId = profile.team_id
  if (!teamId) {
    const { data: team } = await supabase
      .from('teams')
      .insert({ name: `${profile.full_name || 'My'}'s Team`, owner_id: user.id })
      .select()
      .single()
    teamId = team.id
    await supabase.from('profiles').update({ team_id: teamId }).eq('id', user.id)
  }

  // Check member limit
  const { count } = await supabase
    .from('team_members')
    .select('*', { count: 'exact' })
    .eq('team_id', teamId)

  if ((count || 0) >= 5) {
    return NextResponse.json({ error: 'Team member limit reached (5 members)' }, { status: 403 })
  }

  // Create invite
  const { data: invite } = await supabase
    .from('team_invites')
    .insert({ team_id: teamId, email, invited_by: user.id })
    .select()
    .single()

  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/join?token=${invite.token}`

  await resend.emails.send({
    from: 'MeetingMind AI <team@yourdomain.com>',
    to: email,
    subject: `${profile.full_name || 'Someone'} invited you to MeetingMind AI`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
        <h2 style="margin-bottom: 16px;">You're invited! 🎉</h2>
        <p>${profile.full_name || 'Someone'} has invited you to join their team on MeetingMind AI — the AI tool that automatically summarizes meetings and tracks action items.</p>
        <a href="${inviteUrl}" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin: 24px 0; font-weight: 500;">
          Accept Invitation
        </a>
        <p style="color: #6b7280; font-size: 14px;">This invitation expires in 7 days.</p>
      </div>
    `
  })

  return NextResponse.json({ success: true })
}
