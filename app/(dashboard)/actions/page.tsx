'use client'
import { useEffect, useState } from 'react'
import { ActionItemDB } from '@/types'

export default function ActionsPage() {
  const [items, setItems] = useState<ActionItemDB[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all')

  useEffect(() => {
    fetch('/api/actions')
      .then(r => r.json())
      .then(data => {
        setItems(data.items || [])
        setLoading(false)
      })
  }, [])

  async function toggleStatus(id: string, current: string) {
    const next = current === 'done' ? 'pending' : 'done'
    setItems(prev => prev.map(i => i.id === id ? { ...i, status: next as any } : i))
    await fetch('/api/actions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: next })
    })
  }

  const filtered = items.filter(item => {
    if (filter !== 'all' && item.status !== filter) return false
    if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false
    return true
  })

  const priorityColors = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-amber-100 text-amber-700',
    low: 'bg-gray-100 text-gray-600'
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Action Items</h1>
        <p className="text-gray-500 text-sm mt-1">Track tasks across all meetings</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(['all', 'pending', 'done'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-white border hover:bg-gray-50'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
        <div className="w-px h-8 bg-gray-200 mx-1" />
        {(['all', 'high', 'medium', 'low'] as const).map(p => (
          <button
            key={p}
            onClick={() => setPriorityFilter(p)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              priorityFilter === p ? 'bg-blue-600 text-white' : 'bg-white border hover:bg-gray-50'
            }`}
          >
            {p === 'all' ? 'All Priorities' : p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border rounded-xl p-12 text-center">
          <div className="text-4xl mb-3">✅</div>
          <h3 className="font-medium text-gray-900 mb-1">No action items</h3>
          <p className="text-sm text-gray-500">All caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(item => (
            <div key={item.id} className={`bg-white border rounded-xl p-4 flex items-start gap-3 ${item.status === 'done' ? 'opacity-50' : ''}`}>
              <button
                onClick={() => toggleStatus(item.id, item.status)}
                className={`w-5 h-5 rounded flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${
                  item.status === 'done'
                    ? 'bg-green-500 border-green-500'
                    : 'border-2 border-gray-300 hover:border-blue-500'
                }`}
              >
                {item.status === 'done' && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                  </svg>
                )}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${item.status === 'done' ? 'line-through text-gray-400' : ''}`}>
                  {item.task}
                </p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-xs text-gray-500">👤 {item.owner_name}</span>
                  {item.deadline && (
                    <span className="text-xs text-gray-500">📅 {new Date(item.deadline).toLocaleDateString()}</span>
                  )}
                  <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${priorityColors[item.priority]}`}>
                    {item.priority}
                  </span>
                  {item.meetings && (
                    <span className="text-xs text-blue-600">📄 {item.meetings.title}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
