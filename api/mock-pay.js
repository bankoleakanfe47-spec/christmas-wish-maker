import { markPaid } from '../lib/store.js';
// LOCAL TESTING ONLY. Does nothing unless MOCK_PAYMENTS=1.
export async function GET(request) {
  if (process.env.MOCK_PAYMENTS !== '1') return new Response('Not found', { status: 404 });
  const u = new URL(request.url); const id = u.searchParams.get('id') || '';
  await markPaid(id, 'mock_' + Date.now());
  return Response.redirect(`${u.origin}/done/${id}`, 302);
}
