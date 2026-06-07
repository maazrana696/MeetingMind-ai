'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase-browser'

export default function SettingsPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [upgrading, setUpgrading] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        supabase.from('profiles').select('*').eq('id', user.id).single()
          .then(({ data }) => {
            setProfile(data)
            setLoading(false)
          })
      }
    })
  }, [])

  async function upgrade(plan: string) {
    setUpgrading(true)
    const res = await fetch('/api/payments/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan })
    })
    const data = await res.json()
    setUpgrading(false)
    if (data.url) {
      window.location.href = data.url
    } else {
      alert('Failed to create checkout')
    }
  }

  if (loading) return <div className="text-center py-12">Loading...</div>

  const plans = [
    {
      name: 'Free',
      price: '$0',
      features: ['5 meetings/month', 'Text transcripts only', 'Basic summaries'],
      current: profile?.plan === 'free',
      cta: 'Current Plan'
    },
    {
      name: 'Pro',
      price: '$15/mo',
      features: ['Unlimited meetings', 'Audio upload', 'PDF export', 'Email follow-ups'],
      current: profile?.plan === 'pro',
      cta: upgrading ? 'Loading...' : 'Upgrade to Pro'
    },
    {
      name: 'Team',
      price: '$49/mo',
      features: ['Everything in Pro', 'Up to 5 team members', 'Shared workspace', 'Priority support'],
      current: profile?.plan === 'team',
      cta: upgrading ? 'Loading...' : 'Upgrade to Team'
    }
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account and billing</p>
      </div>

      {/* Profile */}
      <div className="bg-white border rounded-xl p-5">
        <h2 className="font-medium mb-4">Profile</h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Email</label>
            <p className="text-sm">{profile?.email}</p>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Full Name</label>
            <p className="text-sm">{profile?.full_name || 'Not set'}</p>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Meetings This Month</label>
            <p className="text-sm">{profile?.meeting_count || 0} / {profile?.plan === 'free' ? '5' : 'Unlimited'}</p>
          </div>
        </div>
      </div>

      {/* Plans */}
      <div>
        <h2 className="font-medium mb-4">Billing & Plans</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {plans.map(plan => (
            <div key={plan.name} className={`border rounded-xl p-5 ${plan.current ? 'border-blue-500 ring-1 ring-blue-500' : ''}`}>
              <div className="text-sm text-gray-500">{plan.name}</div>
              <div className="text-3xl font-bold text-gray-900 mt-1">{plan.price}</div>
              <ul className="mt-4 space-y-2">
                {plan.features.map(f => (
                  <li key={f} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-green-500 mt-0.5">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              {plan.current ? (
                <div className="mt-4 text-sm text-blue-600 font-medium">Current Plan</div>
              ) : (
                <button
                  onClick={() => upgrade(plan.name.toLowerCase())}
                  disabled={upgrading}
                  className="mt-4 w-full bg-gray-900 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
                >
                  {plan.cta}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
