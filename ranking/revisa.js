// Revisa en el servidor un mandato que alguien manda al ranking. No confía en el puntaje que diga el navegador: lo vuelve a calcular con js/logros.js.
// Descarta lo que las reglas del juego no permiten. No es infalible: quien invente un mandato entero y coherente puede pasar.
require('../js/distritos.js'); require('../js/distritos-lima.js'); require('../js/contenido.js'); require('../js/logros.js');
const C = globalThis.CONTENIDO, L = globalThis.LOGROS;
const TURNOS = { rapida: [8, 4, 5], detallada: [48, 48, 60] }, OBRAS = { rapida: [3, 6, 6], detallada: [1, 1, 1] }, PROBLEMAS = { rapida: [3, 4, 4], detallada: [3, 3, 3] }, FINALES = ['completo', 'prision', 'fiscalia', 'quiebra', 'vacancia', 'revocatoria'];
const entero = (n, a, b) => Number.isInteger(n) && n >= a && n <= b, numero = (n, a, b) => typeof n === 'number' && Number.isFinite(n) && n >= a && n <= b;
// x: lo que arma LOGROS.resta (js/logros.js). Devuelve { error } o { tabla, puntos, aprob, obras }.
function revisa(x, dist) {
  const no = error => ({ error }); if (!x || typeof x !== 'object' || !x.m || typeof x.m !== 'object') return no('faltan datos'); const m = x.m, D = C.DISTRITOS.find(d => d.fuente === dist);
  if (!D || !entero(x.ni, 0, 2) || !Object.hasOwn(TURNOS, x.modo) || !FINALES.includes(x.final)) return no('cargo o modo'); const N = x.ni ? C.NIVELES[x.ni] : D, T = TURNOS[x.modo][x.ni], ok = x.final === 'completo';
  if (!entero(x.aprob, 0, 100) || typeof x.cumplida !== 'boolean' || typeof x.caso !== 'boolean' || !numero(x.deuda, 0, 1e6) || !numero(m.debe, 0, 1e6) || !numero(m.r, 0, 100) || !entero(m.osc, 0, 200)) return no('valores');
  // Un punto de aprobación por cierre. Un caso de corrupción puede hundirla después del último
  if (!Array.isArray(m.h) || !m.h.every(h => numero(h, 0, 100)) || (ok ? m.h.length !== T + 1 : m.h.length < 2 || m.h.length > T + 1)) return no('periodos'); const n = m.h.length - 1;
  if (m.h.some((h, i) => i && Math.abs(h - m.h[i - 1]) > 60) || x.aprob - m.h[n] > 16 || !x.caso && m.h[n] - x.aprob > 16) return no('aprobación por periodo');
  // La aprobación es el promedio de las zonas, según su población
  if (!Array.isArray(m.z) || m.z.length !== N.zonas.length) return no('zonas'); let a = 0, p = 0; for (const z of N.zonas) { const y = m.z.find(y => Array.isArray(y) && y[0] === z.id); if (!y || !numero(y[1], 0, 100)) return no('zonas'); a += y[1] * z.pop; p += z.pop; } if (Math.abs(a / p - x.aprob) > 1.2) return no('promedio de zonas');
  if (!entero(x.obras, 0, n * OBRAS[x.modo][x.ni])) return no('obras'); if (!entero(x.resueltos, 0, 999) || !entero(m.olvido, 0, 999) || x.resueltos + m.olvido > n * PROBLEMAS[x.modo][x.ni]) return no('problemas');
  if (!Array.isArray(x.prom) || x.prom.length !== 2 || !entero(x.prom[0], 0, 100) || !entero(x.prom[1], 5, 80) || x.cumplida !== x.prom[0] >= x.prom[1]) return no('promesa');
  if (x.ni && !numero(x.voto, 50, 100)) return no('elección'); if (x.deuda && !m.debe) return no('deuda'); if (x.final === 'fiscalia' && !x.caso) return no('caso');
  if (x.modo === 'detallada' && ok) { if (!Array.isArray(x.plan) || x.plan.length !== 4 || !x.plan.every(q => q && typeof q.ok === 'boolean' && numero(q.hay, -1000, 1e4) && numero(q.pide, -1000, 1e4) && (q.ok ? q.hay >= q.pide - .11 : q.hay <= q.pide + .11))) return no('plan'); } else if (x.plan) return no('plan');
  const t = L.puntaje(x); return { tabla: L.tabla(x, dist), puntos: t.total, aprob: x.aprob, obras: x.obras };
}
// ---------- apodos ----------
const llano = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), clave = t => llano(t).replace(/[^a-z0-9]/g, '');
const MALAS = /mierda|pendej|cojud|conch(a|e)(tu|su|de|m)|cabron|hijodeput|hijadeput|maricon|malpari|hitler|gobiernape|administrador/, SUELTAS = /^(put[ao]|verga|pinga|chucha|ctm|csm|ptm|mrd|nazi|fuck|shit|admin)s?$/;
// Devuelve el apodo limpio o un error que se le muestra al jugador
function apodo(t) {
  const a = String(t || '').normalize('NFC').trim().replace(/\s+/g, ' '); if ([...a].length < 3 || [...a].length > 16) return { error: 'El apodo va de 3 a 16 letras.' }; if (!/^[\p{Script=Latin}\p{M}0-9 ._-]+$/u.test(a) || clave(a).length < 3) return { error: 'Usa solo letras, números, espacios, puntos y guiones.' };
  const s = llano(a).replace(/[0134578]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b' })[c]), junto = s.replace(/[^a-z]/g, ''); if (MALAS.test(junto) || SUELTAS.test(junto) || s.split(/[^a-z]+/).some(p => SUELTAS.test(p))) return { error: 'Elige otro apodo.' }; return { a, k: clave(a) };
}
const TABLAS = new Set(Object.keys(TURNOS).flatMap(m => [...C.DISTRITOS.map(d => `${m}:distrito:${d.fuente}`), `${m}:lima`, `${m}:pais`]));
module.exports = { revisa, apodo, TABLAS, VERSION: L.VERSION };
