import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const query = req.nextUrl.searchParams.get('q') || ''

  if (query.length < 2) {
    return NextResponse.json({ meetings: [] })
  }

  // Full-text search using PostgreSQL tsvector
  const { data: meetings } = await supabase
    .from('meetings')
    .select('id, title, summary, created_at, participants, meeting_type, sentiment')
    .eq('user_id', user.id)
    .eq('status', 'complete')
    .textSearch('search_vector', query, {
      type: 'websearch',
      config: 'english'
    })
    .order('created_at', { ascending: false })
    .limit(20)

  return NextResponse.json({ meetings: meetings || [] })
}
