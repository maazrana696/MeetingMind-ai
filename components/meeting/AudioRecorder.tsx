'use client'
import { useState, useRef } from 'react'

export default function AudioRecorder({ onTranscribed }: { onTranscribed: (text: string) => void }) {
  const [recording, setRecording] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const mediaRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout>()

  async function startRecording() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const recorder = new MediaRecorder(stream)
    chunksRef.current = []

    recorder.ondataavailable = e => chunksRef.current.push(e.data)
    recorder.onstop = async () => {
      setProcessing(true)
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
      const formData = new FormData()
      formData.append('audio', blob, 'recording.webm')

      try {
        const res = await fetch('/api/transcribe', { method: 'POST', body: formData })
        const data = await res.json()
        if (data.meetingId) {
          window.location.href = `/meetings/${data.meetingId}`
        } else {
          alert('Transcription failed. Please try again.')
          setProcessing(false)
        }
      } catch {
        alert('Transcription failed. Please try again.')
        setProcessing(false)
      }
    }

    recorder.start()
    mediaRef.current = recorder
    setRecording(true)
    setSeconds(0)
    timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000)
  }

  function stopRecording() {
    mediaRef.current?.stop()
    mediaRef.current?.stream.getTracks().forEach(t => t.stop())
    clearInterval(timerRef.current)
    setRecording(false)
  }

  const formatTime = (s: number) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`

  return (
    <div className="text-center py-12">
      {processing ? (
        <div>
          <div className="animate-spin w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"/>
          <p className="text-gray-600">Transcribing your recording...</p>
        </div>
      ) : recording ? (
        <div>
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 bg-red-500 rounded-full animate-pulse"/>
          </div>
          <p className="text-2xl font-mono font-medium text-red-600">{formatTime(seconds)}</p>
          <p className="text-gray-500 text-sm mt-1 mb-6">Recording in progress...</p>
          <button onClick={stopRecording} className="bg-red-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors">
            Stop & Analyze
          </button>
        </div>
      ) : (
        <div>
          <p className="text-4xl mb-4">🎤</p>
          <p className="font-medium text-gray-700 mb-2">Record your meeting live</p>
          <p className="text-sm text-gray-400 mb-6">Click record, speak, stop when done. We transcribe and analyze automatically.</p>
          <button onClick={startRecording} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
            Start Recording
          </button>
        </div>
      )}
    </div>
  )
}
