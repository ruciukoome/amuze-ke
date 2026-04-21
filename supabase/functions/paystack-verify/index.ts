// Paystack payment verification & sync
// Called after a successful inline checkout to verify the transaction
// server-side and update camp_registrations + payments.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface VerifyBody {
  reference: string
  registrationId: string
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const PAYSTACK_SECRET_KEY = Deno.env.get('PAYSTACK_SECRET_KEY')
    if (!PAYSTACK_SECRET_KEY) {
      return new Response(
        JSON.stringify({ success: false, error: 'PAYSTACK_SECRET_KEY not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const body = (await req.json()) as Partial<VerifyBody>
    const reference = String(body.reference || '').trim()
    const registrationId = String(body.registrationId || '').trim()

    if (!reference || !registrationId) {
      return new Response(
        JSON.stringify({ success: false, error: 'reference and registrationId are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // 1. Verify with Paystack
    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    )

    const verifyJson = await verifyRes.json()

    if (!verifyRes.ok || !verifyJson?.status || verifyJson?.data?.status !== 'success') {
      console.error('Paystack verify failed:', verifyJson)
      return new Response(
        JSON.stringify({
          success: false,
          error: verifyJson?.message || 'Payment verification failed',
          paystack: verifyJson?.data ?? null,
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const tx = verifyJson.data
    const amountKES = Math.round((Number(tx.amount) || 0) / 100) // Paystack returns kobo/cents
    const channel = String(tx.channel || '').toLowerCase()
    const paymentMethod =
      channel === 'mobile_money' ? 'mpesa' : channel === 'card' ? 'card' : 'card'

    // 2. Update registration + payments using service role (bypass RLS safely)
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, serviceKey)

    // Fetch registration to compare totals
    const { data: reg, error: regErr } = await supabase
      .from('camp_registrations')
      .select('id, parent_name, email, camp_type, total_amount, payment_status')
      .eq('id', registrationId)
      .maybeSingle()

    if (regErr || !reg) {
      console.error('Registration not found:', regErr)
      return new Response(
        JSON.stringify({ success: false, error: 'Registration not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const totalAmount = Number(reg.total_amount) || 0
    const newStatus =
      amountKES >= totalAmount ? 'paid' : amountKES > 0 ? 'partial' : 'unpaid'

    // Update registration
    const { error: updErr } = await supabase
      .from('camp_registrations')
      .update({
        payment_status: newStatus,
        payment_method: paymentMethod,
        payment_reference: reference,
      })
      .eq('id', registrationId)

    if (updErr) {
      console.error('Failed to update registration:', updErr)
    }

    // Insert payment record (idempotent: delete existing camp_registration source first)
    try {
      await supabase
        .from('payments')
        .delete()
        .eq('registration_id', registrationId)
        .eq('source', 'camp_registration')

      await supabase.from('payments').insert({
        registration_id: registrationId,
        registration_type: 'camp',
        source: 'camp_registration',
        customer_name: reg.parent_name,
        program_name: reg.camp_type,
        amount: amountKES,
        payment_method: paymentMethod,
        payment_reference: reference,
        notes: `Paystack ${channel || 'online'} payment`,
      })
    } catch (e) {
      console.error('Payments insert failed:', e)
    }

    return new Response(
      JSON.stringify({
        success: true,
        status: newStatus,
        amountPaid: amountKES,
        totalAmount,
        reference,
        channel,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error('paystack-verify error:', err)
    const message = err instanceof Error ? err.message : 'Unknown error'
    return new Response(
      JSON.stringify({ success: false, error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
