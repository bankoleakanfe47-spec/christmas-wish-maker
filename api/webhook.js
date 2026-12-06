import { webhooks, BachsWebhookError } from '@bachs/sdk';
import { getCard, markPaid } from '../lib/store.js';

const PRICE = process.env.CARD_PRICE_NGN || '1000.00';

export async function POST(request) {
  const rawBody = await request.text();           // exact bytes: needed for the signature
  let event;
  try {
    event = webhooks.constructEvent(rawBody, request.headers, process.env.BACHS_WEBHOOK_SECRET);
  } catch (err) {
    if (err instanceof BachsWebhookError) return new Response('Invalid signature', { status: 400 });
    console.error('webhook verify error', err?.message);
    return new Response('error', { status: 500 });
  }

  try {
    if (event.type === 'checkout.completed') {
      const d = event.data || {};
      const id = d.reference || d.metadata?.card_id;
      if (d.payment_status === 'paid' && id) {
        const card = await getCard(id);
        const okAmount = d.currency === 'NGN' && Number(d.amount) >= Number(PRICE);
        if (card && okAmount) await markPaid(id, event.id);
        else console.warn('webhook ignored: card or amount mismatch', id, d.currency, d.amount);
      }
    }
  } catch (e) {
    console.error('webhook handling failed', e?.message);
    return new Response('retry', { status: 500 });   // Bachs will retry
  }
  return new Response(null, { status: 200 });
}
