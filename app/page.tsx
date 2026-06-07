import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
          <span>🚀</span> AI-Powered Meeting Summaries
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 tracking-tight leading-tight">
          Your meetings,<br />
          <span className="text-blue-600">summarized in 10 seconds</span>
        </h1>
        <p className="mt-6 text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Paste a transcript, upload audio, or record live. MeetingMind AI extracts summaries, 
          decisions, action items, and sends follow-up emails automatically.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/signup"
            className="bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Get Started Free
          </Link>
          <Link
            href="/login"
            className="border px-6 py-3 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Sign In
          </Link>
        </div>
        <p className="mt-3 text-xs text-gray-400">No credit card required · 5 free meetings</p>
      </section>

      {/* Demo */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="bg-gray-900 rounded-2xl p-6 md:p-8 shadow-2xl">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-gray-400 text-xs ml-2">meeting_transcript.txt</span>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Input</p>
              <div className="bg-gray-800 rounded-lg p-4 text-sm text-gray-300 font-mono leading-relaxed">
                <p>John: Let's start the sprint planning.</p>
                <p>Sarah: I'll take the login feature.</p>
                <p>John: Dark mode postponed to next sprint.</p>
                <p>Mike: I'll send the wireframes by Friday.</p>
                <p>...</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-blue-400 mb-2 uppercase tracking-wider">Output</p>
              <div className="bg-gray-800 rounded-lg p-4 text-sm space-y-3">
                <div className="flex items-start gap-2">
                  <span className="text-green-400">✓</span>
                  <div>
                    <p className="text-gray-200 font-medium">Summary</p>
                    <p className="text-gray-400 text-xs mt-0.5">Sprint planning meeting. Login feature assigned to Sarah. Dark mode postponed. Wireframes due Friday.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-yellow-400">⚡</span>
                  <div>
                    <p className="text-gray-200 font-medium">2 Decisions</p>
                    <p className="text-gray-400 text-xs mt-0.5">Postpone dark mode, assign login to Sarah</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-orange-400">📋</span>
                  <div>
                    <p className="text-gray-200 font-medium">2 Action Items</p>
                    <p className="text-gray-400 text-xs mt-0.5">Sarah: Build login · Mike: Send wireframes by Friday</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-purple-400">📧</span>
                  <div>
                    <p className="text-gray-200 font-medium">Follow-up Email</p>
                    <p className="text-gray-400 text-xs mt-0.5">Ready to send with one click</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Everything you need</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: '🤖', title: 'AI Summary', desc: '3-5 sentence summary of every meeting, automatically generated.' },
            { icon: '📋', title: 'Action Items', desc: 'Extract tasks with owners and deadlines. Track across all meetings.' },
            { icon: '📧', title: 'Follow-up Email', desc: 'Ready-to-send email generated instantly. Edit and send in one click.' },
            { icon: '🔍', title: 'Smart Search', desc: 'Search across all past meetings by topic, person, or decision.' },
            { icon: '👥', title: 'Team Workspace', desc: 'Share meetings with your team. Everyone stays aligned.' },
            { icon: '📄', title: 'PDF Export', desc: 'Download professional PDF reports for compliance or records.' },
          ].map(f => (
            <div key={f.title} className="border rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Languages */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Works in 30+ languages</h2>
        <p className="text-center text-gray-500 mb-8">Gemini AI understands your meetings natively</p>
        <div className="flex flex-wrap justify-center gap-3">
          {['🇺🇸 English', '🇩🇪 German', '🇫🇷 French', '🇪🇸 Spanish', '🇵🇹 Portuguese', '🇨🇳 Chinese', '🇯🇵 Japanese', '🇮🇳 Hindi', '🇦🇪 Arabic', '🇹🇷 Turkish', '🇮🇹 Italian', '🇳🇱 Dutch'].map(lang => (
            <span key={lang} className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full text-sm">{lang}</span>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Simple pricing</h2>
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            { name: 'Free', price: '$0', desc: 'For individuals trying it out', features: ['5 meetings/month', 'Text transcripts', 'Basic summaries', 'Action items tracking'] },
            { name: 'Pro', price: '$15/mo', desc: 'For professionals', features: ['Unlimited meetings', 'Audio upload', 'PDF export', 'Email follow-ups', 'Priority support'], popular: true },
            { name: 'Team', price: '$49/mo', desc: 'For small teams', features: ['Everything in Pro', 'Up to 5 members', 'Shared workspace', 'Team analytics', 'Admin controls'] },
          ].map(plan => (
            <div key={plan.name} className={`border rounded-xl p-6 ${plan.popular ? 'border-blue-500 ring-1 ring-blue-500' : ''}`}>
              {plan.popular && <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">Most Popular</span>}
              <h3 className="font-semibold text-lg mt-2">{plan.name}</h3>
              <div className="text-3xl font-bold text-gray-900 mt-1">{plan.price}</div>
              <p className="text-sm text-gray-500 mt-1">{plan.desc}</p>
              <ul className="mt-4 space-y-2">
                {plan.features.map(f => (
                  <li key={f} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-green-500 mt-0.5">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className={`mt-6 block text-center w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                  plan.popular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border hover:bg-gray-50'
                }`}
              >
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Loved by teams</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { quote: "I used to spend 30 minutes writing meeting notes. Now it's done in 10 seconds. Game changer.", author: "Sarah K.", role: "Product Manager" },
            { quote: "My clients love getting follow-up emails right after our calls. Makes me look super professional.", author: "Mike R.", role: "Freelance Consultant" },
            { quote: "We use it for every standup. The action items feature alone is worth the subscription.", author: "Aisha T.", role: "Engineering Lead" },
          ].map(t => (
            <div key={t.author} className="border rounded-xl p-6 bg-gray-50">
              <p className="text-sm text-gray-700 leading-relaxed italic">"{t.quote}"</p>
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-900">{t.author}</p>
                <p className="text-xs text-gray-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-6 py-20 border-t">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">FAQ</h2>
        <div className="space-y-4">
          {[
            { q: "How does the AI work?", a: "We use Google Gemini to analyze your transcript and extract summaries, decisions, action items, and generate follow-up emails. No bots join your calls — you paste the transcript or upload audio after the meeting." },
            { q: "Is my data private?", a: "Yes. Your transcripts and meeting data are stored securely in Supabase and only accessible to you and your team members. We never train AI models on your data." },
            { q: "What audio formats are supported?", a: "MP3, MP4, WAV, and M4A files up to 25MB. We use Groq's Whisper API for fast, free transcription." },
            { q: "Can I cancel anytime?", a: "Absolutely. You can cancel your subscription at any time from your account settings. You'll keep access until the end of your billing period." },
            { q: "Does it work in other languages?", a: "Yes! Gemini understands 30+ languages natively. Just select your language when analyzing a meeting." },
            { q: "How is this different from Otter.ai?", a: "Otter requires a bot to join your call and costs $20+/month. MeetingMind is simpler: paste transcript → get summary → done. No installation, no bots, much cheaper." },
          ].map(faq => (
            <div key={faq.q} className="border rounded-xl p-5">
              <h3 className="font-medium text-gray-900 mb-2">{faq.q}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center border-t">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to never write meeting notes again?</h2>
        <p className="text-gray-500 mb-8">Start free. Upgrade when you need more.</p>
        <Link
          href="/signup"
          className="bg-blue-600 text-white px-8 py-3 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors inline-block"
        >
          Get Started Free →
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center">
        <p className="text-sm text-gray-400">© 2026 MeetingMind AI. Built with Next.js + Supabase + Gemini.</p>
      </footer>
    </div>
  )
}
