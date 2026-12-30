// Las cuentas: entrar con Google, guardar la partida y seguirla en otro equipo. Vercel publica este archivo como /api/cuenta.
//   GET  ?r=rapida.123,logros.45     → { u, rid, q, apodo, p: { rapida: { r, eq, x } } }. x solo viene si tu copia (r) no es la última
//   POST { accion: 'entrar', pase }  → lo mismo, y deja la sesión en una cookie que la página no puede leer
//   POST { accion: 'guardar', eq, de: { rapida: { r, x } } } → { r: { rapida: 124 }, choque: { … } }. choque: otro equipo guardó después de tu copia
//   POST { accion: 'apodo', apodo }, { accion: 'ranking', rid }, { accion: 'salir' }, { accion: 'borrar' }
// En la base no se guardan el correo ni el nombre de Google: solo una huella del identificador, el apodo, las partidas y los logros.
const { randomBytes } = require('crypto'), { gzipSync, gunzipSync } = require('zlib'), { apodo, TABLAS, VERSION } = require('../ranking/revisa.js'), { base, hash, responde, freno, reserva, NOMBRES } = require('../ranking/base.js'), { persona } = require('../cuenta/google.js');
require('../js/cuenta-id.js');
const RANURAS = ['rapida', 'detallada', 'logros'], DIA = 86400, SESION = 90 * DIA, CUENTA = 365 * DIA, MAX = 200000, COOKIE = 'gp_sesion', K = u => 'gp:cuenta:' + u, KS = t => 'gp:sesion:' + hash(t);
const error = (codigo, t, x) => Object.assign(Error(t), { codigo, x });
const galleta = (req, t, dura) => `${COOKIE}=${t}; Path=/api/cuenta; HttpOnly; SameSite=Strict; Max-Age=${dura}${/^(localhost|127\.0\.0\.1)(:|$)/.test(req.headers.host || '') ? '' : '; Secure'}`;
const pase = req => (/(?:^|;\s*)gp_sesion=([0-9a-f]{64})(?:;|$)/.exec(req.headers.cookie || '') || [])[1];
const copia = t => { const [r, eq, hay] = String(t || '').split('|'); return { r: +r || 0, eq: eq || '', hay: hay === '1' }; }, abre = t => t ? gunzipSync(Buffer.from(t, 'base64')).toString() : null;

// Quién es. La sesión apunta a la cuenta y a su fecha de creación: si la cuenta se borró, ya no sirve.
async function quien(req) {
  const t = pase(req); if (!t) throw error(401, 'Entra a tu cuenta.'); const [v] = await base([['GET', KS(t)]]), [u, creada] = String(v || '').split(':'); if (!creada) throw error(401, 'Tu sesión venció. Vuelve a entrar.');
  const [c] = await base([['HMGET', K(u), 'creada', 'rid', ...RANURAS.map(k => 'i:' + k)]]); if (c[0] !== creada) throw error(401, 'Tu sesión venció. Vuelve a entrar.'); return { t, u, rid: c[1], i: Object.fromEntries(RANURAS.map((k, n) => [k, copia(c[n + 2])])) };
}
// Los datos de las ranuras que pide
async function datos(Y, l) { const x = l.filter(k => Y.i[k].hay), p = x.length ? (await base([['HMGET', K(Y.u), ...x.map(k => 'p:' + k)]]))[0] : []; return Object.fromEntries(l.map(k => [k, { r: Y.i[k].r, eq: Y.i[k].eq, x: x.includes(k) ? abre(p[x.indexOf(k)]) : null }])); }
async function ficha(Y, sabe = {}) {
  const q = hash(Y.rid), [n] = await base([['HGET', NOMBRES, q], ['EXPIRE', K(Y.u), CUENTA], ['EXPIRE', KS(Y.t), SESION]]), cambia = RANURAS.filter(k => Y.i[k].r !== sabe[k]);
  return { u: Y.u, rid: Y.rid, q, apodo: n || '', p: { ...Object.fromEntries(RANURAS.map(k => [k, { r: Y.i[k].r }])), ...await datos(Y, cambia) } };
}
// Lo que manda el navegador tiene que parecer una partida o unos logros. Solo lo vuelve a leer su dueño.
function vale(k, x) {
  if (x === null) return true; if (typeof x !== 'string' || x.length > MAX) return false; let d; try { d = JSON.parse(x); } catch { return false; } if (!d || typeof d !== 'object' || Array.isArray(d)) return false;
  return k === 'logros' ? !!d.l && !!d.m : d.v >= 2 && !d.prueba && (d.modo === 'detallada') === (k === 'detallada');
}

const HACE = {
  async entrar(req, res, b) {
    if (await freno(req, 30, 'gp:freno-c:')) throw error(429, 'Muchos intentos seguidos. Prueba en diez minutos.');
    // Las cuentas de prueba solo existen en la computadora de quien desarrolla (servidor.js)
    const prueba = globalThis.CUENTA_PRUEBA && /^prueba:[a-z]{1,10}$/.test(b.pase), id = prueba ? b.pase : await persona(b.pase, globalThis.GOOGLE_CLIENTE); if (!id) throw error(401, 'Google no confirmó tu cuenta. Vuelve a intentar.');
    const u = hash('google:' + id), t = randomBytes(32).toString('hex'), [, , creada] = await base([['HSETNX', K(u), 'rid', randomBytes(16).toString('hex')], ['HSETNX', K(u), 'creada', Date.now().toString(36) + randomBytes(4).toString('hex')], ['HGET', K(u), 'creada']]);
    await base([['SET', KS(t), u + ':' + creada, 'EX', SESION]]); res.setHeader('Set-Cookie', galleta(req, t, SESION)); req.headers.cookie = `${COOKIE}=${t}`; return ficha(await quien(req));
  },
  async guardar(req, res, b) {
    if (!b.de || typeof b.de !== 'object') throw error(400, 'No se entendió el envío.'); const l = RANURAS.filter(k => Object.hasOwn(b.de, k)); if (!l.length || !l.every(k => b.de[k] && Number.isSafeInteger(b.de[k].r) && vale(k, b.de[k].x))) throw error(400, 'No se entendió el envío.');
    const Y = await quien(req), kf = 'gp:freno-g:' + Y.u, [n] = await base([['INCR', kf]]); if (n === 1) await base([['EXPIRE', kf, 600]]); if (n > 60) throw error(429, 'Muchos envíos seguidos. Prueba en diez minutos.');
    // r es la fecha del guardado. Si no coincide con la que conocía el navegador, otro equipo guardó en medio: se le devuelve esa copia y no se pisa nada.
    const eq = b.eq === 'celular' ? 'celular' : 'computadora', pon = [], r = {}, mal = []; for (const k of l) { const { r: de, x } = b.de[k], hoy = Y.i[k].r; if (hoy !== de) { mal.push(k); continue; } r[k] = Math.max(hoy + 1, Date.now()); pon.push('i:' + k, `${r[k]}|${eq}|${x ? 1 : 0}`, 'p:' + k, x ? gzipSync(x).toString('base64') : ''); }
    if (pon.length) await base([['HSET', K(Y.u), ...pon]]); return { r, choque: mal.length ? await datos(Y, mal) : {} };
  },
  async apodo(req, res, b) {
    const Y = await quien(req); if (await freno(req, 30, 'gp:freno-a:')) throw error(429, 'Muchos intentos seguidos. Prueba en diez minutos.'); const A = apodo(b.apodo); if (A.error) throw error(400, A.error, { campo: 'apodo' }); const q = hash(Y.rid); if (!await reserva(q, A)) throw error(409, 'Ese apodo ya está ocupado. Elige otro.', { campo: 'apodo' }); return { apodo: A.a, q };
  },
  // La primera vez, la cuenta puede quedarse con el lugar en el ranking que ya tenía ese navegador. rid es su clave secreta.
  async ranking(req, res, b) {
    const Y = await quien(req); if (typeof b.rid !== 'string' || !/^[0-9a-f]{32}$/.test(b.rid)) throw error(400, 'No se entendió el envío.'); const [mio, suyo] = await base([['HGET', NOMBRES, hash(Y.rid)], ['HGET', NOMBRES, hash(b.rid)]]);
    if (!mio && suyo) { await base([['HSET', K(Y.u), 'rid', b.rid]]); Y.rid = b.rid; } return { rid: Y.rid, q: hash(Y.rid), apodo: mio || suyo || '' };
  },
  async salir(req, res) { const t = pase(req); if (t) await base([['DEL', KS(t)]]); res.setHeader('Set-Cookie', galleta(req, '', 0)); return {}; },
  // Borra la cuenta, sus partidas, el apodo y sus puntajes del ranking. Las demás sesiones dejan de servir solas.
  async borrar(req, res) {
    const Y = await quien(req), q = hash(Y.rid), [n] = await base([['HGET', NOMBRES, q]]), l = [...TABLAS].flatMap(t => Array.from({ length: VERSION }, (_, i) => `gp:v${i + 1}:${t}`));
    if (n) await base([...l.flatMap(k => [['ZREM', k, q], ['HDEL', k + ':d', q]]), ['DEL', 'gp:apodo:' + apodo(n).k], ['HDEL', NOMBRES, q]]);
    await base([['DEL', K(Y.u), KS(Y.t)]]); res.setHeader('Set-Cookie', galleta(req, '', 0)); return {};
  }
};
module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') { const sabe = {}; for (const x of (new URL(req.url, 'http://x').searchParams.get('r') || '').split(',')) { const [k, r] = x.split('.'); if (RANURAS.includes(k)) sabe[k] = +r; } return responde(res, 200, await ficha(await quien(req), sabe)); }
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return responde(res, 405, { error: 'No permitido.' }); }
    // Solo se aceptan pedidos hechos desde la propia página
    let de = ''; try { de = new URL(req.headers.origin).host; } catch { } if (!de || de !== req.headers.host) return responde(res, 403, { error: 'No permitido.' });
    let b; try { b = req.body; } catch { } if (!b || typeof b !== 'object' || !Object.hasOwn(HACE, b.accion)) return responde(res, 400, { error: 'No se entendió el envío.' }); responde(res, 200, await HACE[b.accion](req, res, b));
  } catch (x) { if (x.codigo) return responde(res, x.codigo, { error: x.message, ...x.x }); console.error('cuenta:', x.message); responde(res, 503, { error: 'Las cuentas no están disponibles ahora.' }); }
};
