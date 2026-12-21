// Production-like static server for dist/ (clean URLs, 404 page, security headers, /api proxy).
// Usage: node scripts/serve.mjs [--port 4173] ; API_URL=http://localhost:5090
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.argv[process.argv.indexOf('--port') + 1]) || Number(process.env.PORT) || 4173;
const api = new URL(process.env.API_URL || 'http://localhost:5090');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.pdf': 'application/pdf' };
export const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://connect.facebook.net; img-src 'self' data: https://www.google-analytics.com https://www.facebook.com; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' https://www.google-analytics.com https://*.analytics.google.com https://www.facebook.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};

function send(req, res, status, file, extra = {}) {
  const ext = path.extname(file);
  const immutable = file.includes(`${path.sep}assets${path.sep}`);
  const headers = { 'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control': immutable ? 'public, max-age=31536000, immutable' : ext === '.html' ? 'no-cache' : 'public, max-age=86400', Vary: 'Accept-Encoding', ...securityHeaders, ...extra };
  // gzip text assets (production: let IIS / nginx compress, see docs/DEPLOYMENT.md)
  if (/\.(html|js|css|svg|xml|txt|json)$/.test(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    const body = zlib.gzipSync(fs.readFileSync(file));
    res.writeHead(status, { ...headers, 'Content-Encoding': 'gzip', 'Content-Length': body.length });
    return res.end(body);
  }
  const size = fs.statSync(file).size;
  const range = ext === '.mp4' && status === 200 && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start >= size || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${size}`, ...securityHeaders }); return res.end(); }
    res.writeHead(206, { ...headers, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(status, { ...headers, 'Content-Length': size, ...(ext === '.mp4' ? { 'Accept-Ranges': 'bytes' } : {}) });
  fs.createReadStream(file).pipe(res);
}

http.createServer((req, res) => {
  try { handle(req, res); } catch { if (!res.headersSent) res.writeHead(500); res.end(); }
}).listen(port, () => console.log(`serving ${root} on http://localhost:${port}`));

function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/')) {
    const p = http.request({ host: api.hostname, port: api.port, path: req.url, method: req.method, headers: { ...req.headers, host: api.host, 'x-forwarded-for': req.socket.remoteAddress, 'x-forwarded-proto': 'http' } }, r => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    p.on('error', () => { res.writeHead(502); res.end('API unavailable'); });
    req.pipe(p);
    return;
  }
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch { res.writeHead(400, { 'Content-Type': 'text/plain', ...securityHeaders }); res.end('Bad request'); return; }
  // Trailing-slash redirect: built from the still-encoded path with leading slashes/backslashes collapsed, so "//evil.example/"
  // or "/%2F%2Fevil.example/" can never become a protocol-relative Location to another site.
  if (rel.length > 1 && rel.endsWith('/')) { res.writeHead(301, { Location: '/' + url.pathname.replace(/^[/\\]+/, '').replace(/\/+$/, '') + url.search }); res.end(); return; }
  const candidates = [rel, path.join(rel, 'index.html')];
  if (rel === '/admin' || rel.startsWith('/admin/')) candidates.unshift('/admin/index.html');
  for (const c of candidates) {
    const f = path.join(root, path.normalize(c));
    if (!f.startsWith(root)) break;
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return send(req, res, 200, f, c.startsWith('/admin') ? { 'X-Robots-Tag': 'noindex, nofollow' } : {});
  }
  send(req, res, 404, path.join(root, rel.startsWith('/en') ? 'en/404.html' : '404.html'));
}
