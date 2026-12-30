// Servidor local sin dependencias. Uso: npm start  (o: node servidor.js 8080)
const http = require('http'), fs = require('fs'), path = require('path');
const puerto = Number(process.argv[2] || process.env.PORT || 5173), raiz = __dirname;
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };
globalThis.RANKING_PRUEBA = require('./ranking/falso.js')(); globalThis.CUENTA_PRUEBA = true; const API = { '/api/ranking': require('./api/ranking.js'), '/api/cuenta': require('./api/cuenta.js') };          // el ranking y las cuentas locales son de prueba: se borran al apagar
http.createServer((q, r) => {
  const api = API[q.url.split('?')[0]]; if (api) { const l = []; let n = 0; q.on('data', d => { if ((n += d.length) < 1e6) l.push(d); }); q.on('end', () => { try { q.body = JSON.parse(Buffer.concat(l)); } catch { } api(q, r); }); return; }
  let ruta; try { ruta = decodeURIComponent(q.url.split('?')[0]); } catch { r.writeHead(400); return r.end(); }
  const f = path.join(raiz, ruta === '/' ? 'index.html' : ruta);
  if (!f.startsWith(raiz + path.sep)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('No encontrado'); } r.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); r.end(d); });
}).listen(puerto, '127.0.0.1', () => console.log(`Juego listo en http://localhost:${puerto}`));
