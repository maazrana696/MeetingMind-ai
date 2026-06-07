'use client'
import { Decision } from '@/types'

export default function DecisionsList({ decisions }: { decisions: Decision[] }) {
  if (!decisions?.length) return null

  return (
    <div className="border rounded-xl p-5 bg-white">
      <h2 className="font-semibold mb-4 flex items-center gap-2">
        <span>🎯</span> Key Decisions ({decisions.length})
      </h2>
      <div className="space-y-3">
        {decisions.map((d, i) => (
          <div key={d.id || i} className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm font-medium text-blue-900">{d.decision}</p>
            {(d.made_by || d.context) && (
              <p className="text-xs text-blue-600 mt-1">
                {d.made_by && `Made by: ${d.made_by}`}
                {d.made_by && d.context && ' · '}
                {d.context}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
