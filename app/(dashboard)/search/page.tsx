'use client'
import { useState, useCallback } from 'react'
import MeetingCard from '@/components/meeting/MeetingCard'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const search = useCallback(async (q: string) => {
    if (q.length < 2) { setResults([]); return }
    setLoading(true)
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
    const data = await res.json()
    setResults(data.meetings || [])
    setLoading(false)
  }, [])

  let debounceTimer: NodeJS.Timeout
  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value
    setQuery(val)
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => search(val), 400)
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Search Meetings</h1>

      <div className="relative mb-6">
        <input
          type="text"
          placeholder="Search by topic, decision, person name, or keyword..."
          value={query}
          onChange={handleInput}
          autoFocus
          className="w-full border rounded-xl px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <svg className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
      </div>

      {loading && (
        <div className="text-center py-8 text-gray-400 text-sm">Searching...</div>
      )}

      {!loading && query.length >= 2 && results.length === 0 && (
        <div className="text-center py-8 text-gray-400 text-sm">
          No meetings found for "{query}"
        </div>
      )}

      <div className="space-y-3">
        {results.map(meeting => (
          <MeetingCard key={meeting.id} meeting={meeting} />
        ))}
      </div>
    </div>
  )
}
