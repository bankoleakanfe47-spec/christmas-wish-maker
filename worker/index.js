// Cloudflare Worker entry: sends /api/* to the payment code, everything else to the static site.
const routes = {
  'POST /api/cards': ['../api/cards.js', 'POST'],
  'GET /api/card': ['../api/card.js', 'GET'],
  'POST /api/webhook': ['../api/webhook.js', 'POST'],
  'GET /api/mock-pay': ['../api/mock-pay.js', 'GET']
};
const loaders = {
  '../api/cards.js': () => import('../api/cards.js'),
  '../api/card.js': () => import('../api/card.js'),
  '../api/webhook.js': () => import('../api/webhook.js'),
  '../api/mock-pay.js': () => import('../api/mock-pay.js')
};

export default {
  async fetch(request, env) {
    // make dashboard secrets visible as process.env before any payment code loads
    for (const [k, v] of Object.entries(env)) if (typeof v === 'string') process.env[k] = v;
    const url = new URL(request.url);
    const hit = routes[`${request.method} ${url.pathname}`];
    if (hit) {
      const mod = await loaders[hit[0]]();
      return mod[hit[1]](request);
    }
    if (url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    return env.ASSETS.fetch(request);
  }
};
