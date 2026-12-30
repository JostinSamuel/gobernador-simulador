// Lo que comparten api/ranking.js y api/cuenta.js: la conexión con la base, las respuestas, el freno de pedidos y la reserva de apodos.
// Las claves de la base las pone Vercel al conectar Upstash. No las escribas aquí.
const { createHash } = require('crypto'), { apodo } = require('./revisa.js');
const env = f => { const k = Object.keys(process.env).find(k => k.endsWith('KV_REST_API_' + f)) || Object.keys(process.env).find(k => k.endsWith('UPSTASH_REDIS_REST_' + f)); return k && process.env[k]; };
const hash = t => createHash('sha256').update(t).digest('hex').slice(0, 24), NOMBRES = 'gp:nombres';
// Manda varios comandos juntos a la base y devuelve sus resultados
async function base(l) {
  if (globalThis.RANKING_PRUEBA) return globalThis.RANKING_PRUEBA(l); const url = env('URL'), token = env('TOKEN'); if (!url || !token) throw Error('sin base');
  const r = await fetch(url.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(l), signal: AbortSignal.timeout(8000) }); if (!r.ok) throw Error('base ' + r.status);
  return (await r.json()).map(y => { if (y.error) throw Error('base: ' + y.error); return y.result; });
}
function responde(res, codigo, x, cache = 'no-store') { res.statusCode = codigo; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', cache); res.end(JSON.stringify(x)); }
// De la dirección de quien envía solo se guarda una huella, por diez minutos, para frenar envíos en masa. Devuelve true si se pasó del tope.
async function freno(req, tope, k = 'gp:freno:') {
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim(), kip = k + hash((env('TOKEN') || '') + ip), [veces] = await base([['INCR', kip]]); if (veces === 1) await base([['EXPIRE', kip, 600]]); return veces > tope;
}
// Guarda el apodo del jugador q. Queda reservado para quien lo usó primero: devuelve false si ya es de otro. A: lo que devuelve apodo() en revisa.js.
async function reserva(q, A) {
  const ka = 'gp:apodo:' + A.k, [libre, antes] = await base([['SET', ka, q, 'NX'], ['HGET', NOMBRES, q]]); if (libre !== 'OK' && (await base([['GET', ka]]))[0] !== q) return false;
  if (antes !== A.a) { const vieja = antes && apodo(antes).k; await base([['HSET', NOMBRES, q, A.a], ...(vieja && vieja !== A.k ? [['DEL', 'gp:apodo:' + vieja]] : [])]); } return true;
}
module.exports = { base, hash, responde, freno, reserva, NOMBRES };
