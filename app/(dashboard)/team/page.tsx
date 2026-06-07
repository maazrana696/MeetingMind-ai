'use client'
import { useEffect, useState } from 'react'
import { TeamMember } from '@/types'

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [inviting, setInviting] = useState(false)

  useEffect(() => {
    fetchMembers()
  }, [])

  async function fetchMembers() {
    const res = await fetch('/api/team/members')
    const data = await res.json()
    setMembers(data.members || [])
    setLoading(false)
  }

  async function inviteMember(e: React.FormEvent) {
    e.preventDefault()
    if (!email.includes('@')) return
    setInviting(true)
    const res = await fetch('/api/team/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    })
    setInviting(false)
    if (res.ok) {
      setEmail('')
      alert('Invitation sent!')
    } else {
      const data = await res.json()
      alert(data.error || 'Failed to send invitation')
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Team</h1>
        <p className="text-gray-500 text-sm mt-1">Invite team members to share meetings</p>
      </div>

      {/* Invite form */}
      <div className="bg-white border rounded-xl p-5 mb-6">
        <h2 className="font-medium mb-3">Invite a member</h2>
        <form onSubmit={inviteMember} className="flex gap-2">
          <input
            type="email"
            placeholder="colleague@company.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <button
            type="submit"
            disabled={inviting}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-blue-700"
          >
            {inviting ? 'Sending...' : 'Invite'}
          </button>
        </form>
        <p className="text-xs text-gray-400 mt-2">Team plan required. Up to 5 members.</p>
      </div>

      {/* Members list */}
      <div className="bg-white border rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b bg-gray-50">
          <h2 className="font-medium text-sm">Team Members ({members.length})</h2>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Loading...</div>
        ) : members.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No team members yet</div>
        ) : (
          <div className="divide-y">
            {members.map(m => (
              <div key={m.user_id} className="px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-700">
                    {(m.profiles?.full_name || m.profiles?.email || '?').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{m.profiles?.full_name || m.profiles?.email}</p>
                    <p className="text-xs text-gray-500">{m.role}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  m.role === 'owner' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {m.role}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
