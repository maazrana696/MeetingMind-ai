import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('team_id')
    .eq('id', user.id)
    .single()

  if (!profile?.team_id) {
    return NextResponse.json({ members: [] })
  }

  const { data: members } = await supabase
    .from('team_members')
    .select('*, profiles(full_name, email, avatar_url)')
    .eq('team_id', profile.team_id)

  return NextResponse.json({ members: members || [] })
}
