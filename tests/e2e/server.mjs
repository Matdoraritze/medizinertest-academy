// Statischer Server unter demselben Unterpfad wie GitHub Pages
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
export const BASE = '/medizinertest-academy/';
export function serve(port = 0, root = 'dist') {
  return new Promise(res => { const s = createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (!p.startsWith(BASE)) { r.writeHead(404).end(); return; } p = p.slice(BASE.length) || 'index.html'; const f = join(root, normalize(p)); if (!existsSync(f) || !statSync(f).isFile()) { r.writeHead(404).end('not found'); return; } r.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' }); createReadStream(f).pipe(r); }); s.listen(port, '127.0.0.1', () => res({ url: `http://127.0.0.1:${s.address().port}${BASE}`, close: () => new Promise(c => { s.closeAllConnections?.(); s.close(c); }) })); });
}
