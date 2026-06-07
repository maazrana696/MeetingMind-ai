'use client'
import { useState } from 'react'

export default function EmailPreview({
  subject, body, meetingId
}: {
  subject: string
  body: string
  meetingId: string
}) {
  const [editedSubject, setEditedSubject] = useState(subject || '')
  const [editedBody, setEditedBody] = useState(body || '')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [editing, setEditing] = useState(false)

  async function sendEmail() {
    if (!recipientEmail || !recipientEmail.includes('@')) {
      alert('Enter a valid email address')
      return
    }
    setSending(true)
    const res = await fetch(`/api/email/${meetingId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: recipientEmail,
        subject: editedSubject,
        body: editedBody
      })
    })
    setSending(false)
    if (res.ok) {
      setSent(true)
    } else {
      alert('Failed to send. Check the email address.')
    }
  }

  if (!body) return null

  return (
    <div className="border rounded-xl p-5 bg-white">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold flex items-center gap-2">
          <span>📧</span> Follow-up Email
        </h2>
        <button
          onClick={() => setEditing(!editing)}
          className="text-sm text-blue-600 hover:underline"
        >
          {editing ? 'Done editing' : 'Edit'}
        </button>
      </div>

      {/* Subject */}
      <div className="mb-3">
        <label className="text-xs text-gray-500 mb-1 block">Subject</label>
        {editing ? (
          <input
            value={editedSubject}
            onChange={e => setEditedSubject(e.target.value)}
            className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        ) : (
          <p className="text-sm font-medium">{editedSubject}</p>
        )}
      </div>

      {/* Body */}
      <div className="mb-4">
        <label className="text-xs text-gray-500 mb-1 block">Body</label>
        {editing ? (
          <textarea
            rows={10}
            value={editedBody}
            onChange={e => setEditedBody(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        ) : (
          <div className="bg-gray-50 rounded-lg p-4 text-sm whitespace-pre-wrap max-h-64 overflow-y-auto">
            {editedBody}
          </div>
        )}
      </div>

      {/* Send section */}
      {sent ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-700 text-center">
          ✓ Email sent successfully
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            type="email"
            placeholder="recipient@email.com"
            value={recipientEmail}
            onChange={e => setRecipientEmail(e.target.value)}
            className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={sendEmail}
            disabled={sending}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-blue-700 transition-colors"
          >
            {sending ? 'Sending...' : 'Send Email'}
          </button>
        </div>
      )}
    </div>
  )
}
