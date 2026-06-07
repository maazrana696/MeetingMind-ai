'use client'
import { useState } from 'react'
import { ActionItem } from '@/types'

const priorityColors = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-gray-100 text-gray-600'
}

export default function ActionItemsList({ items, meetingId }: { items: ActionItem[], meetingId: string }) {
  const [localItems, setLocalItems] = useState(items)

  async function toggleStatus(itemId: string, currentStatus: string) {
    const newStatus = currentStatus === 'done' ? 'pending' : 'done'

    // Optimistic update
    setLocalItems(prev => prev.map(item =>
      item.id === itemId ? { ...item, status: newStatus as any } : item
    ))

    await fetch('/api/actions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: itemId, status: newStatus })
    })
  }

  const pending = localItems.filter(i => i.status !== 'done')
  const done = localItems.filter(i => i.status === 'done')

  return (
    <div className="border rounded-xl p-5 bg-white">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold flex items-center gap-2">
          <span>✅</span> Action Items
        </h2>
        <span className="text-sm text-gray-500">{done.length}/{localItems.length} done</span>
      </div>

      {/* Progress bar */}
      <div className="bg-gray-100 rounded-full h-1.5 mb-4">
        <div
          className="bg-green-500 h-1.5 rounded-full transition-all"
          style={{ width: `${localItems.length > 0 ? (done.length / localItems.length) * 100 : 0}%` }}
        />
      </div>

      <div className="space-y-2">
        {pending.map((item, i) => (
          <div key={item.id || i} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
            <button
              onClick={() => toggleStatus(item.id || `temp-${i}`, item.status || 'pending')}
              className="w-5 h-5 rounded border-2 border-gray-300 flex-shrink-0 mt-0.5 hover:border-blue-500 transition-colors"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{item.task}</p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-xs text-gray-500">👤 {item.owner}</span>
                {item.deadline && (
                  <span className="text-xs text-gray-500">📅 {new Date(item.deadline).toLocaleDateString()}</span>
                )}
                <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${priorityColors[item.priority as keyof typeof priorityColors] || priorityColors.medium}`}>
                  {item.priority}
                </span>
              </div>
            </div>
          </div>
        ))}

        {done.map((item, i) => (
          <div key={item.id || i} className="flex items-start gap-3 p-3 rounded-lg opacity-50">
            <button
              onClick={() => toggleStatus(item.id || `temp-${i}`, 'done')}
              className="w-5 h-5 rounded bg-green-500 border-2 border-green-500 flex-shrink-0 mt-0.5 flex items-center justify-center"
            >
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
              </svg>
            </button>
            <p className="text-sm line-through text-gray-400">{item.task}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
