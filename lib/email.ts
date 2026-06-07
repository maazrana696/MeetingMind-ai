import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)

export async function sendEmail({
  to,
  subject,
  body,
  replyTo,
}: {
  to: string
  subject: string
  body: string
  replyTo?: string
}) {
  return resend.emails.send({
    from: 'MeetingMind AI <meetings@yourdomain.com>',
    to,
    replyTo,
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
        </p>
      </div>
    `,
  })
}
