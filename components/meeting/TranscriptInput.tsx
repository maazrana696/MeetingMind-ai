'use client'
import { useState } from 'react'
import AudioRecorder from './AudioRecorder'
import { LANGUAGES } from '@/types'

export default function TranscriptInput() {
  const [tab, setTab] = useState<'paste' | 'upload' | 'record'>('paste')
  const [transcript, setTranscript] = useState('')
  const [title, setTitle] = useState('')
  const [language, setLanguage] = useState('english')
  const [loading, setLoading] = useState(false)

  async function handleSubmitTranscript() {
    if (!transcript.trim() || transcript.length < 50) {
      alert('Please paste a meeting transcript (at least 50 characters)')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, title, language })
      })
      const data = await res.json()
      if (data.meetingId) {
        window.location.href = `/meetings/${data.meetingId}`
      } else if (data.upgrade) {
        alert(data.error)
        window.location.href = '/settings'
      } else {
        alert(data.error || 'Something went wrong')
      }
    } catch (err) {
      alert('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleAudioUpload(file: File) {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('audio', file)
      formData.append('title', title)

      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData
      })
      const data = await res.json()
      if (data.meetingId) {
        window.location.href = `/meetings/${data.meetingId}`
      } else if (data.error) {
        alert(data.error)
      }
    } catch (err) {
      alert('Audio processing failed. Try pasting the transcript instead.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Title input */}
      <input
        type="text"
        placeholder="Meeting title (optional)"
        value={title}
        onChange={e => setTitle(e.target.value)}
        className="w-full border rounded-lg px-4 py-2 mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* Language selector */}
      <select
        value={language}
        onChange={e => setLanguage(e.target.value)}
        className="w-full border rounded-lg px-4 py-2 mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
      >
        {LANGUAGES.map(lang => (
          <option key={lang.code} value={lang.code}>{lang.label}</option>
        ))}
      </select>

      {/* Tab selector */}
      <div className="flex border-b mb-4">
        {(['paste', 'upload', 'record'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm capitalize ${tab === t ? 'border-b-2 border-blue-600 text-blue-600 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {t === 'paste' ? 'Paste Transcript' : t === 'upload' ? 'Upload Audio' : 'Record Live'}
          </button>
        ))}
      </div>

      {/* Paste tab */}
      {tab === 'paste' && (
        <div>
          <textarea
            rows={14}
            placeholder={`Paste your meeting transcript here...

Example:
John: Let's start the sprint planning.
Sarah: I'll take the login feature, should be done by Friday.
John: Great. We decided to postpone the dark mode to next sprint.`}
            value={transcript}
            onChange={e => setTranscript(e.target.value)}
            className="w-full border rounded-lg px-4 py-3 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex justify-between items-center mt-3">
            <span className="text-xs text-gray-400">{transcript.length} characters</span>
            <button
              onClick={handleSubmitTranscript}
              disabled={loading || transcript.length < 50}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-blue-700 transition-colors"
            >
              {loading ? 'Analyzing...' : 'Analyze Meeting →'}
            </button>
          </div>
        </div>
      )}

      {/* Upload tab */}
      {tab === 'upload' && (
        <div
          className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-colors"
          onDragOver={e => e.preventDefault()}
          onDrop={e => {
            e.preventDefault()
            const file = e.dataTransfer.files[0]
            if (file) handleAudioUpload(file)
          }}
          onClick={() => {
            const input = document.createElement('input')
            input.type = 'file'
            input.accept = 'audio/*,video/mp4'
            input.onchange = e => {
              const file = (e.target as HTMLInputElement).files?.[0]
              if (file) handleAudioUpload(file)
            }
            input.click()
          }}
        >
          {loading ? (
            <div>
              <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-3"/>
              <p className="text-sm text-gray-600">Transcribing audio... this takes 30-60 seconds</p>
            </div>
          ) : (
            <div>
              <p className="text-4xl mb-3">🎙️</p>
              <p className="font-medium text-gray-700">Drop audio file here or click to upload</p>
              <p className="text-sm text-gray-400 mt-1">MP3, MP4, WAV, M4A · Max 25MB</p>
            </div>
          )}
        </div>
      )}

      {/* Record tab */}
      {tab === 'record' && (
        <AudioRecorder onTranscribed={text => {
          setTranscript(text)
          setTab('paste')
        }} />
      )}
    </div>
  )
}
