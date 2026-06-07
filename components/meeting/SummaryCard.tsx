'use client'

export default function SummaryCard({ summary }: { summary: string }) {
  if (!summary) return null

  return (
    <div className="border rounded-xl p-5 bg-white">
      <h2 className="font-semibold mb-3 flex items-center gap-2">
        <span>📝</span> Summary
      </h2>
      <p className="text-sm text-gray-700 leading-relaxed">{summary}</p>
    </div>
  )
}
