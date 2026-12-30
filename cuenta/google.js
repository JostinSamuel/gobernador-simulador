// Comprueba el pase firmado que Google entrega al navegador (ID token) y devuelve el identificador de la persona. No se leen su nombre ni su correo.
// Reglas: https://developers.google.com/identity/gsi/web/guides/verify-google-id-token
const { createPublicKey, verify } = require('crypto'), LLAVES = 'https://www.googleapis.com/oauth2/v3/certs', DE = ['accounts.google.com', 'https://accounts.google.com'];
let guardadas = { l: [], vence: 0, de: 0 };
// Google cambia sus llaves cada tanto: se guardan el tiempo que Google diga
async function llave(kid) {
  const ya = Date.now(), hay = () => guardadas.l.find(k => k.kid === kid); if (ya < guardadas.vence && (hay() || ya - guardadas.de < 60000)) return hay();
  const r = await fetch(LLAVES, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw Error('llaves de Google ' + r.status); const s = /max-age=(\d+)/.exec(r.headers.get('cache-control') || '');
  guardadas = { l: (await r.json()).keys, vence: ya + (s ? +s[1] : 300) * 1000, de: ya }; return hay();
}
const lee = t => JSON.parse(Buffer.from(t, 'base64url').toString());
// Devuelve el identificador, o null si el pase no vale
async function persona(pase, cliente) {
  if (!cliente || typeof pase !== 'string' || pase.length > 5000) return null; const p = pase.split('.'); if (p.length !== 3) return null; let c, d; try { c = lee(p[0]); d = lee(p[1]); } catch { return null; }
  if (!c || !d || c.alg !== 'RS256' || typeof c.kid !== 'string') return null; const k = await llave(c.kid); if (!k) return null;
  if (!verify('RSA-SHA256', Buffer.from(p[0] + '.' + p[1]), createPublicKey({ key: k, format: 'jwk' }), Buffer.from(p[2], 'base64url'))) return null;
  const ya = Date.now() / 1000; return d.aud === cliente && DE.includes(d.iss) && d.exp > ya && d.iat < ya + 300 && typeof d.sub === 'string' && d.sub ? d.sub : null;
}
module.exports = { persona };
