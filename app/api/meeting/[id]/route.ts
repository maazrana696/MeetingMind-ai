import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: meeting } = await supabase
    .from('meetings')
    .select('*')
    .eq('id', params.id)
    .or(`user_id.eq.${user.id},team_id.in.(select team_id from team_members where user_id = ${user.id})`)
    .single()

  if (!meeting) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({ meeting })
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await supabase
    .from('meetings')
    .delete()
    .eq('id', params.id)
    .eq('user_id', user.id)

  return NextResponse.json({ success: true })
}
