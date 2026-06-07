import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function analyzeMeeting(transcript: string, language = 'english') {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  const prompt = `You are an expert meeting analyst and executive assistant. Analyze the following meeting transcript and extract structured information.

IMPORTANT: Respond ONLY with a valid JSON object. No text before or after. No markdown. No explanation.

The transcript is in ${language}. Respond with all text fields in English unless the user's transcript is in another language, in which case respond in the same language as the transcript.

Extract the following in this exact JSON structure:
{
  "summary": "3-5 sentence paragraph summarizing what the meeting was about, key topics discussed, and overall outcome",
  "meeting_type": "standup" | "planning" | "review" | "sales" | "onboarding" | "other",
  "sentiment": "positive" | "neutral" | "negative",
  "duration_estimate": "estimated meeting length e.g. '45 minutes'",
  "participants": ["name1", "name2"],
  "key_decisions": [
    {
      "id": "d1",
      "decision": "Clear statement of what was decided",
      "made_by": "name or 'team' if collective",
      "context": "brief context for why this decision was made"
    }
  ],
  "action_items": [
    {
      "id": "a1",
      "task": "Specific actionable task description",
      "owner": "person responsible (use 'Unassigned' if unclear)",
      "deadline": "YYYY-MM-DD format if mentioned, null if not",
      "priority": "high" | "medium" | "low",
      "context": "brief context for this task"
    }
  ],
  "unresolved_questions": [
    "Question or topic that was raised but not resolved in this meeting"
  ],
  "follow_up_email": {
    "subject": "Meeting Notes: [topic] - [date]",
    "body": "Professional follow-up email with greeting, summary paragraph, decisions section, action items section with bullet points showing owner and deadline, and closing. Use real names from the meeting. Sign off as 'MeetingMind AI on behalf of [meeting organizer name]'. Keep it clear and professional. Use actual line breaks."
  }
}

Rules for extraction:
- Action items must be SPECIFIC and ACTIONABLE, not vague
- For deadlines, convert "next Friday", "by end of week" etc. to actual dates based on context
- Capture ALL action items, even small ones like "send the document"
- Participants are people who SPOKE in the meeting
- Sentiment is the overall mood and productivity of the meeting
- If a decision contradicts an earlier statement, capture the FINAL decision
- Unresolved questions are things that need a follow-up meeting or decision
- The follow-up email should be ready to send — professional, clear, complete

Transcript to analyze:
---
${transcript}
---`

  try {
    const result = await model.generateContent(prompt)
    const text = result.response.text()

    // Clean and parse
    const cleaned = text.replace(/\`\`\`json\n?/g, '').replace(/\`\`\`\n?/g, '').trim()
    const data = JSON.parse(cleaned)

    return { success: true, data }
  } catch (err: any) {
    // Try to extract JSON if model added extra text
    try {
      const text = err?.response?.text?.() || ''
      const match = text.match(/\{[\s\S]*\}/)
      if (match) return { success: true, data: JSON.parse(match[0]) }
    } catch {}

    console.error('Gemini parse error:', err)
    return { success: false, error: 'Failed to analyze meeting' }
  }
}

export async function searchMeetings(query: string, meetings: any[]) {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  const meetingList = meetings.map(m => ({
    id: m.id,
    title: m.title,
    summary: m.summary,
    date: m.created_at
  }))

  const prompt = `Given these meetings: ${JSON.stringify(meetingList)}

User search query: "${query}"

Return ONLY a JSON array of meeting IDs that are relevant to this query, ordered by relevance.
Example: ["id1", "id2"]
If none match, return: []`

  const result = await model.generateContent(prompt)
  const text = result.response.text().replace(/\`\`\`json\n?/g, '').replace(/\`\`\`\n?/g, '').trim()

  try {
    return JSON.parse(text)
  } catch {
    return []
  }
}
