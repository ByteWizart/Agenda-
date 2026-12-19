// Servidor local sem dependências: serve o index.html e repassa chamadas ao TikTok
// (a API do TikTok não aceita chamadas diretas do navegador por causa do CORS).
// Uso: node server.js   →   abra http://localhost:3000
// Para acessar de outro aparelho da rede: HOST=0.0.0.0 node server.js

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const ALLOWED = /(^|\.)(tiktokapis\.com|tiktok\.com|tiktokv\.com|tiktokcdn\.com)$/i;
const FORWARD = ['authorization', 'content-type', 'content-range', 'content-length'];

const json = (res, code, obj) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
};

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://localhost');

  if (u.pathname === '/' || u.pathname === '/index.html') {
    fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
      if (err) { res.writeHead(500); return res.end('index.html não encontrado'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(data);
    });
    return;
  }

  if (u.pathname === '/ping') return json(res, 200, { ok: true });

  if (u.pathname === '/proxy') {
    // Impede que outros sites usem este proxy pelo navegador do usuário.
    const origin = req.headers.origin;
    if (origin) {
      let same = false;
      try { same = new URL(origin).host === req.headers.host; } catch { /* inválido */ }
      if (!same) return json(res, 403, { error: 'origem não permitida' });
    }

    let target;
    try { target = new URL(u.searchParams.get('url')); } catch { target = null; }
    if (!target || target.protocol !== 'https:' || !ALLOWED.test(target.hostname)) {
      return json(res, 400, { error: 'destino não permitido' });
    }

    const headers = {};
    for (const h of FORWARD) if (req.headers[h]) headers[h] = req.headers[h];

    const out = https.request(
      { method: req.method, hostname: target.hostname, path: target.pathname + target.search, headers },
      (r) => {
        res.writeHead(r.statusCode || 502, { 'Content-Type': r.headers['content-type'] || 'application/json' });
        r.pipe(res);
      }
    );
    out.on('error', (e) => json(res, 502, { error: 'falha no proxy: ' + e.message }));
    req.on('aborted', () => out.destroy());
    req.pipe(out);
    return;
  }

  res.writeHead(404);
  res.end('não encontrado');
});

server.requestTimeout = 0; // envios de vídeo podem demorar
server.listen(PORT, HOST, () =>
  console.log(`AutoPost em http://${HOST === '127.0.0.1' || HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`)
);
