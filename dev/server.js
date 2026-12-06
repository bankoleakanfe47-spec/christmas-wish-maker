// Tiny local server that mimics Vercel: serves /public, runs /api/* handlers, applies rewrites.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost:3000');
  try {
    if (url.pathname.startsWith('/api/')) {
      const mod = await import(pathToFileURL(path.join(root, url.pathname + '.js')).href);
      const fn = mod[req.method];
      if (!fn) { res.writeHead(405); return res.end(); }
      const chunks = []; for await (const c of req) chunks.push(c);
      const body = ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks);
      const r = await fn(new Request(url, { method: req.method, headers: req.headers, body }));
      res.writeHead(r.status, Object.fromEntries(r.headers)); return res.end(Buffer.from(await r.arrayBuffer()));
    }
    let file = url.pathname;
    if (/^\/(c|done)\//.test(file)) file = '/index.html';
    if (file === '/') file = '/index.html';
    const full = path.join(root, 'public', file);
    if (!full.startsWith(path.join(root, 'public')) || !fs.existsSync(full)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': types[path.extname(full)] || 'application/octet-stream' }); res.end(fs.readFileSync(full));
  } catch (e) { console.error(e); res.writeHead(500); res.end('error'); }
}).listen(3000, () => console.log('http://localhost:3000'));
