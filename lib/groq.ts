import Groq from 'groq-sdk'

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!
})

export async function transcribeAudio(audioBuffer: Buffer, filename: string, mimeType: string) {
  // Groq Whisper accepts audio files directly
  const file = new File([audioBuffer], filename, { type: mimeType })

  const transcription = await groq.audio.transcriptions.create({
    file,
    model: 'whisper-large-v3',
    response_format: 'verbose_json',
    timestamp_granularities: ['segment'],
  })

  return {
    text: transcription.text,
    duration: transcription.duration,
    segments: transcription.segments
  }
}
