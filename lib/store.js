// Card storage. Uses Supabase (REST) in production, memory when MOCK_PAYMENTS=1 and no Supabase set.
const URL_ = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_KEY;
const mem = globalThis.__cards ||= new Map();
const useDb = !!(URL_ && KEY);

const H = () => KEY.startsWith('sb_')
  ? { apikey: KEY, 'Content-Type': 'application/json' }
  : { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };
export async function createCard(id, data) {
  const row = { id, data, status: 'pending', created_at: new Date().toISOString() };
  if (!useDb) { mem.set(id, { ...row, events: [] }); return; }
  const r = await fetch(`${URL_}/rest/v1/cards`, { method: 'POST', headers: { ...H(), Prefer: 'return=minimal' }, body: JSON.stringify(row) });
  if (!r.ok) throw new Error('db insert failed ' + r.status);
}

export async function getCard(id) {
  if (!useDb) return mem.get(id) || null;
  const r = await fetch(`${URL_}/rest/v1/cards?id=eq.${encodeURIComponent(id)}&select=*`, { headers: H() });
  if (!r.ok) throw new Error('db read failed ' + r.status);
  const rows = await r.json();
  return rows[0] || null;
}

export async function setCheckout(id, checkoutId) {
  if (!useDb) { const c = mem.get(id); if (c) c.checkout_id = checkoutId; return; }
  await fetch(`${URL_}/rest/v1/cards?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', headers: H(), body: JSON.stringify({ checkout_id: checkoutId }) });
}

// Returns true if the event was new (and card marked paid), false if already processed.
export async function markPaid(id, eventId) {
  if (!useDb) {
    const c = mem.get(id); if (!c) return false;
    if (eventId && c.events.includes(eventId)) return false;
    c.events.push(eventId); c.status = 'paid'; c.paid_at = new Date().toISOString(); return true;
  }
  const c = await getCard(id); if (!c) return false;
  if (c.status === 'paid') return false;
  const r = await fetch(`${URL_}/rest/v1/cards?id=eq.${encodeURIComponent(id)}&status=eq.pending`, {
    method: 'PATCH', headers: { ...H(), Prefer: 'return=representation' },
    body: JSON.stringify({ status: 'paid', paid_at: new Date().toISOString(), event_id: eventId })
  });
  const rows = await r.json();
  return Array.isArray(rows) && rows.length > 0;
}
