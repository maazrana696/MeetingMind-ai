import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: items } = await supabase
    .from('action_items')
    .select('*, meetings(title, id)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return NextResponse.json({ items: items || [] })
}

export async function PATCH(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id, status } = await req.json()

  await supabase
    .from('action_items')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id)

  return NextResponse.json({ success: true })
}
