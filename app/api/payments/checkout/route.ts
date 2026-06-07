import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'
import { createCheckoutSession } from '@/lib/lemonsqueezy'

const VARIANT_IDS: Record<string, string> = {
  pro: process.env.LEMONSQUEEZY_PRO_VARIANT_ID!,
  team: process.env.LEMONSQUEEZY_TEAM_VARIANT_ID!,
}

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { plan } = await req.json()
  const variantId = VARIANT_IDS[plan]
  if (!variantId) return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })

  const checkoutUrl = await createCheckoutSession(variantId, user.email!, user.id, plan)

  return NextResponse.json({ url: checkoutUrl })
}
