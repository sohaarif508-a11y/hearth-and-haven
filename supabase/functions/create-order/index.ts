// Supabase Edge Function: Server-side Order Verification & Payment Gateway Stub
// Deploy with: supabase functions deploy create-order
// Required Secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, STRIPE_SECRET_KEY (optional for cards)

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const orderPayload = await req.json();
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY');

    const supabase = createClient(supabaseUrl, serviceKey);

    let paymentStatus = orderPayload.paymentStatus;
    if ((orderPayload.paymentMethod === 'card' || orderPayload.paymentMethod === 'gateway') && !stripeSecret) {
      paymentStatus = 'requires_gateway_setup';
    }

    const { data, error } = await supabase
      .from('orders')
      .insert({
        order_number: orderPayload.orderNumber,
        user_id: orderPayload.userId || null,
        customer_info: orderPayload.customerInfo,
        shipping_address: orderPayload.shippingAddress,
        shipping_method: orderPayload.shippingMethod,
        payment_method: orderPayload.paymentMethod,
        payment_status: paymentStatus,
        order_status: 'Placed',
        items: orderPayload.items,
        subtotal: orderPayload.subtotal,
        discount_amount: orderPayload.discountAmount,
        coupon_code: orderPayload.couponCode || null,
        shipping_fee: orderPayload.shippingFee,
        total_amount: orderPayload.totalAmount,
      })
      .select()
      .single();

    if (error) throw error;

    return new Response(JSON.stringify({ success: true, order: data }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: String(err) }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
