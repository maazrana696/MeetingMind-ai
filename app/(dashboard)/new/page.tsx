import TranscriptInput from '@/components/meeting/TranscriptInput'

export default function NewMeetingPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">New Meeting</h1>
        <p className="text-gray-500 text-sm mt-1">Paste a transcript, upload audio, or record live</p>
      </div>
      <TranscriptInput />
    </div>
  )
}
