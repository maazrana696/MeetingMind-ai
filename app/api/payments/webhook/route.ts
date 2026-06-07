import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'
import crypto from 'crypto'

function verifySignature(payload: string, signature: string, secret: string) {
  const hmac = crypto.createHmac('sha256', secret)
  const digest = hmac.update(payload).digest('hex')
  return digest === signature
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get('x-signature') || ''

  if (!verifySignature(body, signature, process.env.LEMONSQUEEZY_WEBHOOK_SECRET!)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const event = JSON.parse(body)
  const eventName = event.meta?.event_name

  if (eventName === 'order_created') {
    const userId = event.meta?.custom_data?.user_id
    const plan = event.meta?.custom_data?.plan
    const customerId = event.data?.attributes?.customer_id

    if (userId && plan) {
      const supabase = createClient()
      await supabase.from('profiles').update({
        plan,
        lemonsqueezy_customer_id: String(customerId),
        meeting_count: 0
      }).eq('id', userId)
    }
  }

  if (eventName === 'subscription_cancelled') {
    const customerId = event.data?.attributes?.customer_id
    if (customerId) {
      const supabase = createClient()
      await supabase.from('profiles')
        .update({ plan: 'free' })
        .eq('lemonsqueezy_customer_id', String(customerId))
    }
  }

  return NextResponse.json({ received: true })
}
