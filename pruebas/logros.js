// node pruebas/logros.js [distrito] [partidas]  → comprueba el puntaje y los logros, y muestra qué tan difícil es cada uno. Con `reglas` solo comprueba.
// Con ESTILOS=bueno,normal elige quién juega. MODO=rapida o detallada juega solo ese modo.
const { juega } = require('./simular.js'); require('../js/logros.js'); const L = LOGROS, M = MOTOR, ok = (c, t) => { if (!c) { console.error('FALLA:', t); process.exitCode = 1; } };
const N = +process.argv[3] || 40, dist = process.argv[2] || 'comas', pct = (a, b) => Math.round(a / Math.max(1, b) * 100) + '%', q = (l, p) => l.slice().sort((a, b) => a - b)[Math.floor(p * (l.length - 1))];
const copia = x => JSON.parse(JSON.stringify(x));
if (process.argv[2] !== 'reglas') {
  // Juega partidas y junta puntajes por cargo. `mira` se llama también a mitad de la partida para ver los logros que no esperan al final.
  const gana = {}, pts = {}, obras = {}; let n = {};
  const cuenta = (e, s, modo) => {
    const D = L.vacio(), k = `${modo} ${e}`; n[k] = (n[k] || 0) + 1; for (const x of L.revisa(s, D, 'hoy')) (gana[x.id] = gana[x.id] || {})[k] = (gana[x.id][k] || 0) + 1; ok(!L.revisa(s, D, 'hoy').length, 'un logro no se gana dos veces');
    for (const x of s.tray) { const p = L.puntaje(x), t = `${modo} ${['distrito', 'lima', 'pais'][x.ni]} ${e}`; ok(p.total >= 0 && p.total <= 1000 && p.partes.every(y => Number.isFinite(y.v)), 'puntaje roto: ' + JSON.stringify(p)); ok(L.puntaje(copia(x)).total === p.total, 'el puntaje se recalcula igual'); (pts[t] = pts[t] || []).push(p.total); if (x.final === 'completo') (obras[t] = obras[t] || []).push(x.obras); }
  };
  for (const e of (process.env.ESTILOS || 'bueno,normal,azar').split(',')) {
    if (process.env.MODO !== 'detallada') for (let i = 0; i < N; i++) cuenta(e, juega(e, i * 7919 + 1, dist), 'rapida');
    if (process.env.MODO !== 'rapida') { const { juega: det } = require('./detalle.js'); for (const d of [dist, 'lima', 'pais']) for (let i = 0; i < N / 4; i++) cuenta(e, det(e, i * 7919 + 1, d), 'detallada'); }
  }
  console.log('Puntaje (10%, mitad, 90%, máximo) y obras en mandatos terminados (mitad, 90%)'); for (const t in pts) console.log(' ', t.padEnd(28), [.1, .5, .9, 1].map(p => q(pts[t], p)).join(' '), '|', obras[t] ? [.5, .9].map(p => q(obras[t], p)).join(' ') : '-');
  console.log('Quién gana cada logro'); for (const x of L.LISTA) console.log(' ', x.n.padEnd(26), Object.keys(n).map(k => `${k} ${pct((gana[x.id] || {})[k] || 0, n[k])}`).join(', '));
}
// ---------- casos armados a mano ----------
{
  const x = (y = {}, m = {}) => ({ ni: 0, corto: 'Comas', aprob: 60, obras: 11, resueltos: 20, deuda: 0, cumplida: true, final: 'completo', modo: 'rapida', caso: false, ...y, m: { olvido: 0, debe: 0, r: 5, z: [['a', 60]], h: [[50, 1]], ...m } }), P = L.P, t = y => L.puntaje(y).total, base = t(x());
  ok(base === 40 * P.aprob + 100 + P.promesa + P.metas + P.cuentas, 'suma del puntaje'); ok(t(x({ deuda: 2 }, { debe: 2 })) === base - P.cuentas + P.debe, 'la deuda resta'); ok(t(x({}, { debe: 2 })) === base - P.cuentas + P.pagada, 'deuda pagada');
  ok(t(x({}, { osc: 2 })) === base + 2 * P.trampa, 'cada trampa resta'); ok(t(x({ caso: true })) === base + P.caso, 'un caso abierto resta'); ok(t(x({ final: 'quiebra' })) === base + P.antes, 'irse antes resta'); ok(t(x({ obras: 99 })) === base + 100, 'las obras tienen tope'); ok(t(x({ aprob: 5, obras: 0, cumplida: false, deuda: 9, caso: true })) === 0, 'nunca baja de cero');
  ok(t(x({ modo: 'detallada', obras: 9, plan: [1, 1, 0, 0].map(ok => ({ ok })) })) === base - 50, 'en la detallada cuentan las metas del plan'); ok(L.puntaje({ ni: 0 }) === null, 'sin datos no hay puntaje');
  const s = (dist, l, y = {}) => ({ dist, nombre: 'Ana', modo: 'rapida', ni: 0, fase: 'balance', tray: l, ...y }), D = L.vacio(), ids = l => l.map(y => y.id);
  ok(!L.revisa(s('comas', [x()], { prueba: true }), D, 'hoy').length && !Object.keys(D.m).length, 'las partidas de prueba no cuentan');
  ok(ids(L.revisa(s('comas', [x()]), D, 'hoy')).includes('palabra'), 'gana al terminar'); ok(!ids(L.revisa(s('comas', [x()]), D, 'hoy')).length, 'no se repite');
  const peor = x({ aprob: 40 }), mejor = x({ aprob: 80 }); L.revisa(s('comas', [peor]), D, 'hoy'); ok(D.m['rapida:distrito:comas'].puntos === base && peor.ant === base, 'un puntaje peor no borra el mejor'); L.revisa(s('comas', [mejor]), D, 'hoy'); ok(D.m['rapida:distrito:comas'].puntos === t(mejor) && mejor.ant === base, 'uno mejor sí'); L.revisa(s('comas', [mejor]), D, 'hoy'); ok(mejor.ant === base, 'el récord anterior no cambia al volver a mirar');
  ok(!ids(L.revisa(s('ate', [x({ final: 'quiebra' })]), D, 'hoy')).includes('tres') && !ids(L.revisa(s('ves', [x()]), D, 'hoy')).includes('tres'), 'un mandato sin terminar no cuenta para los tres distritos'); ok(ids(L.revisa(s('miraflores', [x()]), D, 'hoy')).includes('tres'), 'tres distritos distintos');
  const malo = L.revisa(s('comas', [x({ final: 'prision', cumplida: true, aprob: 90 })]), L.vacio(), 'hoy'); ok(!malo.some(y => ['palabra', 'querido', 'sano', 'limpio'].includes(y.id)), 'perder el cargo no da logros de fin de mandato'); ok(new Set(L.LISTA.map(y => y.id)).size === L.LISTA.length, 'logros sin repetir'); ok(L.LISTA.every(y => L.GRUPOS.some(z => z[0] === y.g)), 'cada logro tiene su grupo');
  if (!process.exitCode) console.log('Reglas del puntaje y los logros: bien');
}
