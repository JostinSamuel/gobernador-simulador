// El ranking en internet. Vercel publica este archivo como /api/ranking; en tu computadora lo atiende servidor.js con una base de mentira.
//   GET  ?tabla=rapida:distrito:comas&q=<quién soy>   → { total, lista: [{ q, apodo, puntos, aprob, obras }], yo }
//   POST { id, apodo, dist, x }                       → { q, apodo, tabla, puntos, puesto } o { error }
// Las claves de la base las pone Vercel al conectar Upstash. No las escribas aquí. Reglas: ranking/revisa.js.
const { createHash } = require('crypto'), { revisa, apodo, TABLAS, VERSION } = require('../ranking/revisa.js');
const env = f => { const k = Object.keys(process.env).find(k => k.endsWith('KV_REST_API_' + f)) || Object.keys(process.env).find(k => k.endsWith('UPSTASH_REDIS_REST_' + f)); return k && process.env[k]; };
const hash = t => createHash('sha256').update(t).digest('hex').slice(0, 24), LISTA = 50, TOPE = 30, VENTANA = 600, NOMBRES = 'gp:nombres', K = t => `gp:v${VERSION}:${t}`;
// Manda varios comandos juntos a la base y devuelve sus resultados
async function base(l) {
  if (globalThis.RANKING_PRUEBA) return globalThis.RANKING_PRUEBA(l); const url = env('URL'), token = env('TOKEN'); if (!url || !token) throw Error('sin base');
  const r = await fetch(url.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(l), signal: AbortSignal.timeout(8000) }); if (!r.ok) throw Error('base ' + r.status);
  return (await r.json()).map(y => { if (y.error) throw Error('base: ' + y.error); return y.result; });
}
function responde(res, codigo, x, cache = 'no-store') { res.statusCode = codigo; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', cache); res.end(JSON.stringify(x)); }

async function lee(req, res) {
  const u = new URL(req.url, 'http://x').searchParams, t = u.get('tabla'), q = u.get('q'); if (!TABLAS.has(t) || q && !/^[0-9a-f]{24}$/.test(q)) return responde(res, 400, { error: 'Esa tabla no existe.' });
  const [z, total, i] = await base([['ZRANGE', K(t), 0, LISTA - 1, 'REV', 'WITHSCORES'], ['ZCARD', K(t)], ...(q ? [['ZREVRANK', K(t), q]] : [])]), ids = z.filter((_, i) => i % 2 === 0), fuera = i != null && i >= LISTA, todos = fuera ? [...ids, q] : ids;
  const [n, d] = todos.length ? await base([['HMGET', NOMBRES, ...todos], ['HMGET', K(t) + ':d', ...todos]]) : [[], []];
  const l = todos.map((q, i) => { let x = {}; try { x = JSON.parse(d[i]) || {}; } catch { } return { q, apodo: n[i] || 'Sin apodo', puntos: x.puntos ?? Math.floor(+z[i * 2 + 1] || 0), aprob: x.aprob, obras: x.obras }; });
  responde(res, 200, { total, lista: l.slice(0, ids.length), yo: i == null ? null : { ...l[fuera ? ids.length : i], puesto: i + 1 }, ...(globalThis.RANKING_PRUEBA ? { prueba: true } : {}) }, q ? 'no-store' : 'public, s-maxage=20');
}
async function guarda(req, res) {
  let b; try { b = req.body; } catch { } if (!b || typeof b !== 'object' || JSON.stringify(b).length > 12000) return responde(res, 400, { error: 'No se entendió el envío.' });
  if (typeof b.id !== 'string' || !/^[0-9a-f-]{32,40}$/.test(b.id)) return responde(res, 400, { error: 'No se entendió el envío.' });
  // De la dirección de quien envía solo se guarda una huella, por diez minutos, para frenar envíos en masa
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim(), kip = 'gp:freno:' + hash((env('TOKEN') || '') + ip), [veces] = await base([['INCR', kip]]); if (veces === 1) await base([['EXPIRE', kip, VENTANA]]); if (veces > TOPE) return responde(res, 429, { error: 'Muchos envíos seguidos. Prueba en diez minutos.' });
  const A = apodo(b.apodo); if (A.error) return responde(res, 400, { error: A.error, campo: 'apodo' }); const r = revisa(b.x, b.dist); if (r.error) { console.warn('Puntaje rechazado:', r.error); return responde(res, 422, { error: 'Este puntaje no pasó la revisión y no entró al ranking.' }); }
  // El apodo queda reservado para el navegador que lo usó primero
  const q = hash(b.id), ka = 'gp:apodo:' + A.k, [libre, antes] = await base([['SET', ka, q, 'NX'], ['HGET', NOMBRES, q]]); if (libre !== 'OK' && (await base([['GET', ka]]))[0] !== q) return responde(res, 409, { error: 'Ese apodo ya está ocupado. Elige otro.', campo: 'apodo' });
  if (antes !== A.a) { const vieja = antes && apodo(antes).k; await base([['HSET', NOMBRES, q, A.a], ...(vieja && vieja !== A.k ? [['DEL', 'gp:apodo:' + vieja]] : [])]); }
  // Con el mismo puntaje queda arriba quien llegó primero: la fecha suma menos de un punto
  const k = K(r.tabla), seg = Math.floor(Date.now() / 1000), [cambia] = await base([['ZADD', k, 'GT', 'CH', r.puntos + (4e9 - seg) / 4e9, q]]); if (cambia) await base([['HSET', k + ':d', q, JSON.stringify({ puntos: r.puntos, aprob: r.aprob, obras: r.obras, f: seg })]]);
  const [i] = await base([['ZREVRANK', k, q]]); responde(res, 200, { q, apodo: A.a, tabla: r.tabla, puntos: r.puntos, puesto: i + 1 });
}
module.exports = async (req, res) => {
  try { if (req.method === 'GET') return await lee(req, res); if (req.method === 'POST') return await guarda(req, res); res.setHeader('Allow', 'GET, POST'); responde(res, 405, { error: 'No permitido.' }); }
  catch (x) { console.error('ranking:', x.message); responde(res, 503, { error: 'El ranking no está disponible ahora.' }); }
};
