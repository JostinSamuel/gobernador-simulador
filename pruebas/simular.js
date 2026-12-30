// node pruebas/simular.js  → juega miles de partidas con cinco estilos y muestra hasta dónde llegan
require('../js/distritos.js'); require('../js/distritos-lima.js'); require('../js/contenido.js'); require('../js/rival.js'); require('../js/crisis.js'); require('../js/reclamos.js'); require('../js/causas.js'); require('../js/gerentes.js'); require('../js/ingresos.js'); require('../js/quiebra.js'); require('../js/oscuro.js'); require('../js/calles.js'); require('../js/postes.js'); require('../js/agua.js'); require('../js/comedores.js'); require('../js/detalle.js'); require('../js/cargos.js'); require('../js/altos.js'); require('../js/gestion.js'); require('../js/motor.js'); const fs = require('fs'), M = MOTOR;
for (const d of CONTENIDO.DISTRITOS) {
  const c = JSON.parse(fs.readFileSync(`${__dirname}/../datos/${d.fuente}.json`)), L = M.lugares[d.fuente] = {};
  for (const z in c.sitios) { L[z] = {}; for (const k in c.sitios[z]) L[z][k] = c.sitios[z][k].map(x => [x[0], x[1]]); }
  if (!process.argv[2] || process.argv[2] === d.fuente) { CALLES.carga(d.fuente, c); CALLES.casas(d.fuente, JSON.parse(fs.readFileSync(`${__dirname}/../${c.meta.edificios}`))); if (AGUA.CERROS[d.fuente]) AGUA.carga(d.fuente, JSON.parse(fs.readFileSync(`${__dirname}/../datos/${d.fuente}-alturas.json`))); }
  for (const k in d.puntos || {}) for (const z in d.puntos[k]) L[z][k] = d.puntos[k][z];
}
for (const n of CONTENIDO.NIVELES.slice(1)) { M.lugares[n.fuente] = {}; for (const z of n.zonas) M.lugares[n.fuente][z.id] = { sitio: z.s.map(x => [x[0], [x[1], x[2]]]) }; }
const val = (fx, w) => (fx || '').split(' ').filter(Boolean).reduce((a, x) => { const k = x[0], n = +x.replace(/^[a-zA-Z$][0-3]?(?=[+-])/, ''); return a + n * (w[k] || 0); }, 0);
const W = { q: .5, z: .5, Z: 4, a: .6, A: 5, c: .5, r: -.7, h: 1, $: 5, i: 90, v: 3, f: -.4, w: -1 };
// Valora una opción como la ve el jugador: sabe si le falta algo, y duda si aún no conoce a su gerente
function ev(s, o, pol, z, dim) { const v = M.pinta(M.causas(s, o, z, dim, pol)), p = { si: 1, no: 0, duda: .5, suerte: o[2] }[v]; return p * val(o[3], W) + (1 - p) * val(o[4], W) - o[1] * 4; }
// Lleva la obra al concejo y, si faltan votos, negocia sumando los tratos menos costosos
// Lo que se puede gastar sin quedar en rojo al cerrar. Solo lo mira quien decide bien.
const tope = (s, estilo) => estilo === 'bueno' ? Math.min(s.p, Math.max(0, M.alCerrar(s))) : s.p;
const CNT = { deb: 0, pts: [], fr: [], votadas: 0, solas: 0, tratos: 0, sin: 0, ges: 0, pav: 0, cuida: 0 };
function construye(s, z, id, modo, estilo) {
  const o = M.obrasEn(s, z).find(x => x.id === id), m = o.modos.find(x => x.id === modo); if (!m.vota) return M.construye(s, z, id, modo);
  const t = {}, ob = { z, dim: o.dim, directa: modo === 'directa' }; let v = M.votos(s, ob, t), g = 0; CNT.votadas++; if (v.pasa) CNT.solas++;
  while (!v.pasa && g++ < 8) {
    const op = []; if (!t.lista) for (const x of v.lista.op) op.push(['lista', x, v.lista.dud]); for (const b of v.b) if (!b.si && !b.trato) for (const x of b.op) if (x.ok) op.push([b.i, x, b.k]);
    const f = op.filter(x => x[1].c + v.costo + m.c <= s.p); if (!f.length) break; f.sort((a, b) => peso(a) - peso(b)); const e = estilo === 'azar' ? f[Math.floor(M_r() * f.length)] : f[0]; t[e[0]] = e[1].id; v = M.votos(s, ob, t); CNT.tratos++;
  }
  if (!v.pasa) CNT.sin++; return M.construye(s, z, id, modo, t);
}
let M_r = Math.random; const peso = ([, x, k]) => (x.c * 4 - val(x.fx, W) + (x.compromiso ? 3 : 0) + (x.demora ? 3 : 0) + .5) / k;
// Las crisis se deciden con poco tiempo: hasta quien juega bien se equivoca 1 de cada 5 veces. En pantalla no se ve si te alcanza, solo de qué depende.
const CR = {}; let r0 = Math.random;
function crisis(s, estilo, cerrando) {
  if (process.env.SINCRISIS) { s.cris = null; if (!s.kv.includes('allanamiento')) s.kv.push('allanamiento'); return; }
  if (!M.tocaCrisis(s, cerrando)) return; M.estalla(s); const x = M.crisis(s), op = x.op.map((o, i) => [o, i]).filter(([o]) => o[1] <= s.p), k = r0(), sabe = estilo === 'bueno' && k < .8;
  const i = estilo === 'pasivo' ? -1 : sabe ? op.sort((a, b) => ev(s, b[0], 0, b[0].z || x.z, 0) - ev(s, a[0], 0, a[0].z || x.z, 0))[0][1] : op[Math.floor(r0() * op.length)][1], r = M.enfrenta(s, i);
  const c = CR[x.escena] = CR[x.escena] || { n: 0, mal: 0, op: {} }; c.n++; if (!r.ok) c.mal++; c.op[i] = (c.op[i] || 0) + 1; if (M.falta(s) >= 0) M.nombra(s, M.falta(s), (M.candidatos(s, M.falta(s)), 0));
}
// Lado oscuro, encima de quien decide bien. codicioso: cobra el 20% siempre que puede y gasta en votos, jueces y silencios. descuidado: igual, pero no calla a nadie.
// TORPE=1 los pone encima de quien acierta 6 de cada 10 turnos. apurado: junta el 10% pocas veces y solo lo usa para salvarse de una moción, una audiencia o un testigo.
const TURBIOS = ['codicioso', 'descuidado', 'apurado'];
function turbio(s, e) {
  const X = s.osc, W = () => M.turbios(s), usa = (id, x) => { const r = M.turbio(s, id, x); if (r) CNT[id] = (CNT[id] || 0) + 1; return r; }, juez = () => !W().juez && M.causaJuez(s).every(c => c.ok) && usa('juez'), aud = X.caso && X.caso.fase === 'audiencia';
  if (aud) juez(); if (e !== 'descuidado') for (const y of X.l.slice()) if (M.nervioso(y)) usa('calla', y.uid);
  if (e === 'apurado') { if (s.mocion && s.con < M.vaca(s) || s.con < 24) usa('apoyo'); if (X.din < .5 && X.l.length < 2 && !W().diezmo) usa('diezmo', { obra: M.cobrables(s).sort((a, b) => M.costoObra(s, b) - M.costoObra(s, a))[0].uid, k: 0 }); return; }
  for (let i = 0; i < 3; i++) { if (s.con < 40 && !W().apoyo) usa('apoyo'); else if (X.caso && juez()) continue; else if (!W().diezmo) usa('diezmo', { obra: M.cobrables(s).sort((a, b) => M.costoObra(s, b) - M.costoObra(s, a))[0].uid, k: 1 }); }
}
const r1 = x => Math.round(x * 10) / 10;
if (process.env.INGRESO) M.R.ingreso = +process.env.INGRESO;          // para probar otro ingreso por mes
globalThis.SINCRECER = !!process.env.SINCRECER;          // apaga los reclamos que crecen
function juega(estilo, seed, dist) {
  const s = M.nuevo({ dist, nombre: 'x', perfil: CONTENIDO.PERFILES[seed % 4].id, seed }); let r = Math.random; const rnd = a => a[Math.floor(r() * a.length)];
  let normal = estilo === 'normal'; const gasta = estilo === 'gastador';          // el gastador hace todas las obras que puede, con gasto fuerte, y no mira la cuenta
  const sucio = TURBIOS.includes(estilo) ? estilo : ''; if (sucio) estilo = 'bueno'; if (sucio && process.env.TORPE) { estilo = 'normal'; normal = true; }
  M.empieza(s, 0); s.jura = false; let guard = 0;
  while (s.fase !== 'fin' && guard++ < 200) {
    s.jura = false;
    if (gasta) estilo = 'normal';
    if (normal) estilo = r() < .6 ? 'bueno' : 'azar';          // acierta 6 de cada 10 turnos y en el resto elige cualquier cosa
    if (s.fase === 'gestion') {
      for (let i; (i = M.falta(s)) >= 0;) { const l = M.candidatos(s, i); M.nombra(s, i, estilo === 'bueno' ? (M.rango(l[0])[0] > 60 || s.con > 45 ? 0 : 1) : estilo === 'corrupto' ? 2 : Math.floor(r() * 3)); }
      if (estilo === 'bueno') s.ger.forEach((y, i) => { if (y.sabe && y.def && y.def !== 'lento' && s.p > 3 && s.t < M.turnos(s) - 2 && M.despide(s, i)) M.nombra(s, i, (M.candidatos(s, i), 0)); });
      if (s.deuda) { CNT.deuda = (CNT.deuda || 0) + 1; if (!gasta) { if (estilo !== 'pasivo') M.paga(s); if (s.mora === M.topeMora(s) - 1 && estilo === 'bueno') M.pidePlazo(s); } }
      const op = M.defD(s).op.map((o, i) => [o, i]).filter(([o]) => o[1] <= s.p);
      M.decide(s, (estilo === 'azar' || estilo === 'pasivo' ? rnd(op) : estilo === 'corrupto' ? op.slice().sort((a, b) => val(b[0][3], { r: 9, $: 1 }) - val(a[0][3], { r: 9, $: 1 }))[0] : op.slice().sort((a, b) => ev(s, b[0], 1) - ev(s, a[0], 1))[0])[1]);
      if (s.inc) { s.inc.visto = true; const o = M.defA(s).op.map((o, i) => [o, i]).filter(([o]) => o[1] <= s.p); if (estilo !== 'pasivo') M.atiendeAccidente(s, (estilo === 'azar' ? rnd(o) : o.sort((a, b) => ev(s, b[0], 0, s.inc.z, 2) - ev(s, a[0], 0, s.inc.z, 2))[0])[1]); }
      if (estilo !== 'pasivo' && s.rev && s.rev.fase === 'consulta') M.defiende(s, estilo === 'azar' ? rnd([0, 2]) : 0);
      if (estilo !== 'pasivo' && s.crit) { const o = RIVALES.RESPUESTAS.map((o, i) => [o, i]).filter(([o]) => o[1] <= s.p); M.responde(s, (estilo === 'azar' ? rnd(o) : o.sort((a, b) => ev(s, b[0], 1) - ev(s, a[0], 1))[0])[1]); }
      if (estilo !== 'pasivo') for (const x of s.buzon) if (x.obra) M.inaugura(s, x.uid);
      if (estilo !== 'pasivo' && !process.env.SIN) for (let k = 0; k < 3; k++) {          // busca dinero: el bueno elige lo que más le rinde
        const l = M.gestiones(s).filter(y => y.libre).flatMap(y => y.x.op.map((o, i) => [o, i, y.x.id])).filter(([o]) => o[1] <= s.p && (estilo !== 'bueno' || ev(s, o, 1) > 2)); if (!l.length) break;
        const e = estilo === 'bueno' ? l.sort((a, b) => ev(s, b[0], 1) - ev(s, a[0], 1))[0] : rnd(l); M.gestiona(s, e[2], e[1]); CNT.ges++;
      }
      // Traza una obra en el mapa por periodo: el bueno sigue lo sugerido en una de las zonas peores; al azar, puntos sueltos. SINMANO=1 lo apaga.
      if (estilo !== 'pasivo' && !process.env.SINMANO && M.puedeAMano(s) && r() < .6) {
        const T = (process.env.MANO || 'cu,luz,tubo').split(',').filter(k => k !== 'tubo' || AGUA.zonas(s).length), k = s.promesa.dim === 2 && T.includes('cu') && estilo !== 'azar' ? 'cu' : s.promesa.dim === 0 && T.includes('luz') && estilo !== 'azar' ? 'luz' : s.promesa.dim === 1 && T.includes('tubo') && estilo !== 'azar' ? 'tubo' : rnd(T), dim = M.MANO.tipos[k].dim, azar = estilo === 'azar', zs = s.zonas.filter(q => k !== 'tubo' || AGUA.zonas(s).includes(q.id)).sort((a, b) => a.q[dim] - b.q[dim]), z = azar ? rnd(zs).id : s.promesa.dim === dim && zs.some(q => q.id === s.promesa.z) ? s.promesa.z : zs[Math.floor(r() * Math.min(3, zs.length))].id, X = CALLES.zona(dist, z), max = Math.min(1.9, tope(s, estilo) * .5);
        const o = k === 'cu' ? M.pavimento(s, z, [...new Set(azar ? Array.from({ length: 12 }, () => rnd(X.l).id) : CALLES.sugiere(s, z, [], max))]) : k === 'tubo' ? M.agua(s, z, azar ? (p => ({ r: p, ids: (q => q ? [q.id] : [])(AGUA.salida(s, z, p)) }))(rnd(X.l).pos) : AGUA.sugiere(s, z, null, max)) : M.postes(s, z, azar ? Array.from({ length: 5 }, () => rnd(X.l).pos) : POSTES.sugiere(s, z, [], Math.floor(max / POSTES.GRUPO)));
        if ((k === 'cu' ? o.cu.length : k === 'tubo' ? o.casas : o.ids.length) && !o.modos[0].vota && M.construye(s, z, o, 'licitacion')) { CNT.pav++; CNT[k] = (CNT[k] || 0) + 1; }
      }
      // Reparto a los comedores: el bueno va al más cercano y compra raciones si le sobra; el normal a veces; al azar, en cualquier orden. SINREP=1 lo apaga.
      if (process.env.SINREP) s.rep = { t: s.t }; else if (estilo !== 'pasivo' && COMEDORES.toca(s)) {
        const ex = s.p > 3 && (estilo === 'bueno' || estilo === 'normal' && r() < .4), or = estilo === 'azar' ? COMEDORES.reparto(s).l.map((_, i) => i).sort(() => r() - .5) : []; let i; if (estilo !== 'azar') while ((i = COMEDORES.sigue(s, or, ex)) != null) or.push(i); if (M.reparte(s, or, ex)) { CNT.rep = (CNT.rep || 0) + 1; CNT.comen = (CNT.comen || 0) + s.rep.n; }
      }
      if (estilo !== 'pasivo') for (const o of s.obras) if (M.tipoMano(o) && o.v < 60) CNT.cuida += M.cuida(s, o.uid) ? 1 : 0;
      M.cobra(s); let g = 0;
      while (estilo !== 'pasivo' && g++ < 14) {
        const ab = s.prob.filter(p => !p.hecho && !p.x); if (!ab.length && !s.libres) break; const zs = s.zonas.slice().sort((a, b) => (a.id === s.promesa.z ? -1 : 0) || a.a - b.a);
        const obra = !s.libres || s.obras.some(o => o.z === s.promesa.z && o.dim === s.promesa.dim) ? null : M.obrasEn(s, s.promesa.z).find(o => o.dim === s.promesa.dim && o.modos[0].c <= tope(s, estilo));
        if (estilo !== 'azar' && obra && r() < .8) { construye(s, s.promesa.z, obra.id, estilo === 'corrupto' ? 'directa' : 'licitacion', estilo); continue; }
        if (ab.length) { const p = rnd(ab), cab = M.defP(s, p).op.map((o, i) => [o, i]).filter(([o]) => o[1] <= s.p), sano = cab.filter(([o]) => o[1] <= tope(s, estilo)), o = sano.length ? sano : cab; if (!o.length) { p.x = 1; continue; } crisis(s, estilo); M.atiende(s, p.uid, (estilo === 'azar' ? rnd(o) : o.sort((a, b) => ev(s, b[0], 0, p.z, p.dim) - ev(s, a[0], 0, p.z, p.dim))[0])[1]); M.cobra(s); }
        else if (s.libres) { const z = estilo === 'azar' ? rnd(s.zonas) : zs[Math.floor(r() * 3)], a = M.obrasEn(s, z.id).filter(o => o.modos[0].c <= tope(s, estilo)); if (a.length) construye(s, z.id, rnd(a).id, estilo === 'corrupto' ? 'directa' : 'licitacion', estilo); }
      }
      if (estilo !== 'pasivo' && !gasta) M.paga(s);
      if (gasta) [2, 2, 2].forEach((v, i) => M.gasta(s, i, v));
      else if (estilo === 'bueno') { (M.alCerrar(s) > 5 && !s.deuda ? [2, 2, 1] : [1, 1, 1]).forEach((v, i) => M.gasta(s, i, v)); for (let i = 0; i < 3 && M.alcance(s).base < 0; i++) M.gasta(s, 2 - i, 0); }
      (CNT.fin = CNT.fin || {})[s.ni + '-' + s.t] = ((x, a, f) => [x[0] + 1, x[1] + s.p, x[2] + a, x[3] + f, x[4] + (a < 0)])(CNT.fin[s.ni + '-' + s.t] || [0, 0, 0, 0, 0], M.alCerrar(s), M.fijo(s));
      if (sucio) turbio(s, sucio); crisis(s, estilo, true); if (!M.termina(s)) throw Error('no cierra: ' + JSON.stringify(s.cris));
    } else if (s.fase === 'balance') { CNT.fr.push(s.riv.f); s.puede ? M.campana(s) : M.retira(s); }
    else if (s.fase === 'campana') { s.paso === 0 ? M.prometeCampana(s, 0) : M.juegaCampana(s, (estilo === 'azar' ? rnd([0, 1]) : M.eventoCampana(s).op.map((o, i) => [ev(s, o, 1), i]).sort((a, b) => b[0] - a[0])[0][1])); }
    else if (s.fase === 'debate') {          // el estilo bueno acierta 3 de cada 4; el pasivo se queda callado
      const op = s.deb.r[s.deb.i].op, b = op.reduce((m, o, i) => o.v > op[m].v ? i : m, 0); CNT.deb++; if (M.contesta(s, estilo === 'pasivo' ? -1 : estilo !== 'azar' && r() < .75 ? b : Math.floor(r() * 3)).fin) { CNT.pts.push(s.deb.pts); M.cierraDebate(s); }
    }
    else if (s.fase === 'eleccion') { M.eleccion(s); M.trasEleccion(s); }
  }
  return s;
}
if (require.main === module) for (const d of process.argv[2] ? [process.argv[2]] : CONTENIDO.DISTRITOS.map(d => d.fuente)) for (const e of ['bueno', 'normal', 'azar', 'corrupto', 'pasivo', 'gastador', ...TURBIOS].filter(e => !process.env.ESTILOS || process.env.ESTILOS.split(',').includes(e))) {
  if (e === 'bueno') console.log('\n' + d); const N = +process.argv[3] || 1500, niv = [0, 0, 0], mot = {}; const ap = [0, 0, 0], cu = [0, 0, 0], p = [0, 0, 0];
  for (let i = 0; i < N; i++) { const s = juega(e, i * 7919 + 1, d); niv[s.ni]++; const fin = s.motivo + (s.despues === 'preso' ? ' y preso' : ''); mot[fin] = (mot[fin] || 0) + 1; for (const t of s.tray) { ap[t.ni] += t.aprob; p[t.ni]++; cu[t.ni] += t.cumplida ? 1 : 0; } }
  if (process.env.VERCAJA) { console.log(e, 'cierre: presupuesto antes, después, gasto fijo, % en rojo'); for (const k in CNT.fin) { const x = CNT.fin[k]; console.log(' ', k, r1(x[1] / x[0]), r1(x[2] / x[0]), r1(x[3] / x[0]), Math.round(x[4] / x[0] * 100) + '%'); } } CNT.fin = {};
  console.log(e.padEnd(9), 'llega a:', niv.map((_, i) => Math.round(niv.slice(i).reduce((a, b) => a + b, 0) / N * 100) + '%').join(' '), '| aprob', ap.map((a, i) => p[i] ? Math.round(a / p[i]) : '-').join(' '), '| promesa', cu.map((a, i) => p[i] ? Math.round(a / p[i] * 100) + '%' : '-').join(' '), JSON.stringify(mot));
}
if (process.env.VERCRISIS) console.log(JSON.stringify(CR, null, 1));
module.exports = { juega, CNT, CR, ev, val, W };
