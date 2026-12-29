// node pruebas/deudas.js  → comprueba las reglas de deudas y quiebra en muchas partidas y en casos armados a mano
const { juega } = require('./simular.js'), M = MOTOR, ok = (c, t) => { if (!c) { console.error('FALLA:', t); process.exitCode = 1; } };
const D = process.argv[2] || 'chorrillos', nueva = () => { const s = M.nuevo({ dist: D, nombre: 'x', perfil: CONTENIDO.PERFILES[0].id, seed: 7 }); M.empieza(s, 0); s.jura = false; s.kt = []; s.kv = ['allanamiento']; return lista(s); };
const lista = s => { s.jura = false; for (let i; (i = M.falta(s)) >= 0;) { M.candidatos(s, i); M.nombra(s, i, 0); } s.dec.hecha = true; s.cris = null; return s; };
// Tres cierres seguidos en rojo: sueldos impagos, huelga y quiebra; las obras no avanzan mientras haya deuda
let s = nueva(); s.ing = .5; s.p = 5; const z = s.zonas[0].id, o = M.obrasEn(s, z).find(o => !o.modos[0].vota); M.construye(s, z, o.id, 'licitacion'); s.p = 0;
M.termina(s); ok(s.deuda > 0 && s.mora === 1 && s.p === 0, 'primer cierre en rojo deja deuda'); const f = s.obras[0].falta; lista(s); s.p = 5; ok(M.construye(s, s.zonas[1].id, M.obrasEn(s, s.zonas[1].id)[0].id, 'licitacion') === null, 'con deuda no se empiezan obras'); ok(!M.puedeAMano(s), 'con deuda no hay obras a mano'); s.p = 0;
M.termina(s); ok(s.obras[0].falta === f, 'obra paralizada'); ok(s.mora === 2, 'segundo cierre'); lista(s); const cop = JSON.parse(JSON.stringify(s)); M.termina(s); ok(s.fase === 'fin' && s.motivo === 'quiebra' && s.tray[0].deuda > 0, 'tercer cierre quiebra');
s = cop; const d = s.deuda; ok(M.pidePlazo(s) && s.mora === 0 && s.deuda > d && !M.pidePlazo(s), 'plazo una sola vez'); s.p = s.deuda + 1; M.paga(s); ok(s.deuda === 0 && Math.abs(s.p - 1) < .02, 'pagar limpia la deuda'); s.ing = 3; M.termina(s); ok(s.fase === 'gestion' && s.obras[0].falta === f - 1, 'la obra vuelve a avanzar');
// Lo que dice "si cierras hoy" es lo que pasa, y las causas suman el cambio exacto
s = nueva(); for (let i = 0; i < 6; i++) { const c = M.alCerrar(s), a = M.foto(s), r = M.termina(s), b = M.foto(s); if (!r || s.fase !== 'gestion') break; const ahorro = r.cau.p.filter(x => x.n.includes('cuida cada sol')).reduce((t, x) => t + x.d, 0); ok(Math.abs(c + ahorro - (b.p - b.d)) < .01, `pronóstico ${c} contra ${b.p - b.d}`); for (const k of ['p', 'd']) ok(Math.abs((r.cau[k] || []).reduce((t, x) => t + x.d, 0) - (b[k] - a[k])) < .001, 'causas de ' + k); lista(s); }
// Partidas guardadas antes de este cambio
s = nueva(); for (const k of ['deuda', 'mora', 'gas', 'g0', 'plazo', 'avisado']) delete s[k]; s = M.migra(JSON.parse(JSON.stringify(s))); ok(s.deuda === 0 && M.alcance(s).n > 0 && M.termina(s), 'partida vieja sigue');
const n = {}; for (let i = 0; i < 40; i++) for (const e of ['normal', 'gastador']) { const s = juega(e, i * 31 + 5, D); ok(s.p >= 0 && s.deuda >= 0 && !isNaN(s.p + s.deuda + s.h), 'números sanos'); n[e + ' ' + s.motivo] = (n[e + ' ' + s.motivo] || 0) + 1; }
console.log(n, process.exitCode ? '' : 'Todo bien');
