import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { to, subject, body } = await req.json()

  // Verify this meeting belongs to the user
  const { data: meeting } = await supabase
    .from('meetings')
    .select('id, title')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (!meeting) return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .single()

  await resend.emails.send({
    from: 'MeetingMind AI <meetings@yourdomain.com>',
    to,
    replyTo: profile.email,
    subject,
    text: body,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
        ${body.split('\n').map((line: string) =>
          line ? `<p style="margin: 0 0 12px; line-height: 1.6;">${line}</p>` : '<br>'
        ).join('')}
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">
        <p style="color: #9ca3af; font-size: 12px;">
          Sent via <a href="${process.env.NEXT_PUBLIC_APP_URL}" style="color: #3b82f6;">MeetingMind AI</a>
          · <a href="${process.env.NEXT_PUBLIC_APP_URL}/meetings/${params.id}" style="color: #3b82f6;">View meeting notes</a>
        </p>
      </div>
    `
  })

  return NextResponse.json({ success: true })
}
