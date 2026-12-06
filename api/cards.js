import { Bachs } from '@bachs/sdk';
import { createCard, setCheckout } from '../lib/store.js';
import { cleanCard, rid, json } from '../lib/validate.js';

const PRICE = process.env.CARD_PRICE_NGN || '1000.00';

export async function POST(request) {
  let body; try { body = await request.json(); } catch { return json({ error: 'bad request' }, 400); }
  const data = cleanCard(body);
  if (!data) return json({ error: 'Please fill in both names and all three sentences.' }, 400);

  const id = rid();
  const origin = process.env.SITE_URL || new URL(request.url).origin;
  await createCard(id, data);

  // Local testing only: pretend checkout
  if (process.env.MOCK_PAYMENTS === '1') {
    return json({ id, checkout_url: `${origin}/api/mock-pay?id=${id}` });
  }

  try {
    const bachs = new Bachs({ apiKey: process.env.BACHS_API_KEY });
    const session = await bachs.checkoutSessions.create({
      pricing: { currency: 'NGN', amount: PRICE, price_type: 'fixed' },
      payment_method_types: ['NGN_CARD', 'NGN_BANK_TRANSFER'],
      reference: id,
      metadata: { card_id: id },
      success_url: `${origin}/done/${id}`,
      cancel_url: `${origin}/`,
      expires_in_minutes: 60
    }, { idempotencyKey: `card-${id}` });
    await setCheckout(id, session.checkout_id);
    return json({ id, checkout_url: session.checkout_url });
  } catch (e) {
    console.error('checkout create failed', e?.message);
    return json({ error: 'Could not start payment. Please try again.' }, 502);
  }
}
