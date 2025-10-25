import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from 'https://esm.sh/stripe@14.21.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Security: Get authenticated user from JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeKey) {
      throw new Error('STRIPE_SECRET_KEY not configured');
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: '2023-10-16',
    });

    const { amount, currency = 'gbp', metadata } = await req.json();

    // Security: Validate amount
    if (!amount || amount <= 0 || amount > 1000000) {
      throw new Error('Invalid amount');
    }

    // Security: Validate order if order_id provided
    if (metadata?.order_id) {
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .select('id, total, payment_status, user_id')
        .eq('id', metadata.order_id)
        .single();

      if (orderError || !order) {
        console.error('Invalid order:', metadata.order_id);
        throw new Error('Invalid order');
      }

      // Security: Check if order is already paid
      if (order.payment_status === 'completed') {
        throw new Error('Order already paid');
      }

      // Security: Verify amount matches order total (within 1 penny tolerance)
      if (Math.abs(amount - order.total) > 0.01) {
        console.error(`Amount mismatch: expected ${order.total}, got ${amount}`);
        throw new Error('Amount mismatch');
      }

      // Security: Verify order belongs to authenticated user (if order has user_id)
      if (order.user_id && order.user_id !== user.id) {
        throw new Error('Unauthorized access to order');
      }
    }

    // Security: Log payment intent creation for audit
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      user_id: user.id,
      amount,
      order_id: metadata?.order_id,
      currency
    }));

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata: {
        ...metadata,
        user_id: user.id, // Add user_id to metadata
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return new Response(
      JSON.stringify({ clientSecret: paymentIntent.client_secret }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    );
  } catch (error) {
    console.error('Error creating payment intent:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    );
  }
});
