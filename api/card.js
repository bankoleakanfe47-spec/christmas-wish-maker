import { getCard } from '../lib/store.js';
import { json } from '../lib/validate.js';

// Returns the card content only when it has been paid for.
export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[a-z0-9]{10}$/.test(id)) return json({ error: 'not found' }, 404);
  const c = await getCard(id);
  if (!c) return json({ error: 'not found' }, 404);
  if (c.status !== 'paid') return json({ status: 'pending' });
  return json({ status: 'paid', card: c.data });
}
