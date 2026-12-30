// node pruebas/detalle.js [distrito | lima | pais] [partidas]  → juega un mandato del modo Gestión detallada y muestra cómo termina cada estilo
// CARRERA=1: juega los tres cargos seguidos desde ese distrito, con campaña y elecciones.
const { ev, val, W } = require('./simular.js'), M = MOTOR, GD = M.GD, D = DETALLE; if (process.env.D) eval(process.env.D);          // para probar otros números: D='D.PROB=.4'
// bueno: elige bien, reparte unidades, delega y cuida el presupuesto. normal: acierta 6 de cada 10 veces. azar: cualquier cosa. solo: no delega ni usa equipo. pasa: delega todo y solo cierra.
function juega(estilo0, seed, dist, ojo, sigue) {
  const alto = { lima: 1, pais: 2 }[dist];
  const s = sigue || M.nuevo({ dist: alto ? 'chorrillos' : dist, nombre: 'x', perfil: CONTENIDO.PERFILES[seed % 4].id, seed, modo: 'detallada' }), rnd = a => a[Math.floor(Math.random() * a.length)]; if (!sigue) M.empieza(s, 0); if (alto) { s.ni = alto - 1; s.h = 58; s.nuevaProm = (N => { const z = N.zonas[seed % N.zonas.length], d = z.q.indexOf(Math.min(...z.q)); return { z: z.id, dim: d, meta: Math.min(80, Math.round((z.q[d] + 24) / 5) * 5), n: N.temas[d] + ' en ' + z.n }; })(M.cargoDe(s, alto)); s.elec = { gana: true, t: 54 }; M.trasEleccion(s); } let guard = 0; const V = GD.X(s);
  const mejor = (op, pol, z, dim, e, tope = s.p) => { const l = op.map((o, i) => [o, i]).filter(([o]) => o[1] <= Math.min(s.p, tope) && !GD.refrendo(s, o, pol ? 3 : M.areaDe(s, dim))); return !l.length ? -1 : (e === 'azar' ? rnd(l) : l.sort((a, b) => ev(s, b[0], pol, z, dim) - ev(s, a[0], pol, z, dim))[0])[1]; };
  while (s.fase === 'gestion' && guard++ < 70) {
    const e = estilo0 === 'normal' ? (Math.random() < .6 ? 'bueno' : 'azar') : estilo0 === 'solo' ? 'bueno' : estilo0, vago = estilo0 === 'pasa', azar = e === 'azar'; s.jura = false;
    for (let i; (i = M.falta(s)) >= 0;) { const l = M.candidatos(s, i); M.nombra(s, i, azar ? rnd([0, 1, 2]) : l[0].cap ? 0 : 1); }
    if (e === 'bueno' && s.ni) M.equipoDe(s).forEach((y, i) => { if (y && y.sabe && ['mano', 'pelea'].includes(y.def) && s.p > 2) { M.despide(s, i); if (M.falta(s) === i) M.nombra(s, i, (M.candidatos(s, i), 0)); } });
    if (!s.gd.pg) { const l = V.METAS.slice().sort(() => Math.random() - .5), q = azar || vago ? l.slice(0, 4) : ['obr', 'ate', 'eje', s.ni ? 'mesa' : 'lim'].map(id => V.METAS.find(m => m.id === id)); GD.eligePlan(s, q.map(m => ({ id: m.id, amb: azar ? Math.random() < .5 : 0 }))); }
    if (estilo0 !== 'solo' && !s.t) { s.gd.del = [true, true, true]; if (e !== 'azar') ['legal', 'presupuesto'].forEach(a => GD.contrata(s, a)); }
    s.gd.delo = vago || estilo0 === 'normal';
    if (!azar && !vago && s.t === 1) { [0, 1, 2].forEach(i => GD.reparte(s, i, 'peor')); const i = Math.min(2, s.promesa.dim), z = s.promesa.z; for (let k = 0; k < 9 && GD.cubre(s, i, z) < 1.4; k++) { const de = s.zonas.filter(q => q.id !== z && GD.tiene(s, i, q.id)).sort((a, b) => GD.cubre(s, i, b.id) - GD.cubre(s, i, a.id))[0]; if (!de) break; GD.mueve(s, i, de.id, -1); GD.mueve(s, i, z, 1); } }
    if (s.dec && !s.dec.hecha) M.decide(s, vago ? mejor(M.defD(s).op, 1, null, 0, 'azar') : mejor(M.defD(s).op, 1, null, 0, e));
    if (s.inc) { s.inc.visto = true; if (!vago) M.atiendeAccidente(s, mejor(M.defA(s).op, 0, s.inc.z, 2, e)); }
    if (s.deuda) M.paga(s); if (!vago && s.crit) M.responde(s, mejor(RIVALES.RESPUESTAS, 1, null, 0, e));
    if (GD.tocaAud(s) && !vago) GD.audiencia(s, mejor(GD.defAud(s).op, 1, null, 0, e)); if (GD.tocaPP(s) && !vago) GD.prioriza(s, 0);
    if (GD.tocaPIA(s) && GD.faseP(s) === 'envia') { if (!vago) GD.enviaPIA(s, azar ? [0, 1, 2].map(() => rnd([0, 1, 2])) : [1, 1, 1], azar ? .5 : .65); }
    else if (GD.tocaPIA(s) && !vago) { const t = {}, plan = azar ? [0, 1, 2].map(() => rnd([0, 1, 2])) : [1, 1, 1]; let v = M.votos(s, null, t), g = 0; while (!v.pasa && g++ < 8) { const op = [...(t.lista ? [] : v.lista.op.map(x => ['lista', x])), ...v.b.filter(b => !b.si && !b.trato).flatMap(b => b.op.filter(x => x.ok).map(x => [b.i, x]))].filter(x => x[1].c + v.costo <= s.p); if (!op.length) break; const x = op.sort((a, b) => a[1].c - b[1].c)[0]; t[x[0]] = x[1].id; v = M.votos(s, null, t); } GD.votaPIA(s, plan, azar ? rnd([.3, .5, .7]) : .65, t); }
    if (!vago) {
      for (const x of s.buzon) if (x.obra) M.inaugura(s, x.uid); for (const o of s.obras) { if (o.ev && !s.gd.delo) { const E = GD.evento(s, o.uid), i = azar ? Math.floor(Math.random() * E.op.length) : E.bien; GD.resuelve(s, o.uid, i) || GD.resuelve(s, o.uid, E.op.findIndex(a => !a[1])); } if (M.tipoMano(o) && o.v < 60) M.cuida(s, o.uid); }
      if (s.ni && !vago) {          // Lima y presidencia
        if (GD.tocaATU(s)) { const p = rnd(GD.propuestas(s)), z = p.id === 'corredor' ? GD.zonaATU(s)[0] : null, t = {}; for (const y of ['callao', 'mef', 'mtc', 'viv']) if (!GD.directorio(s, p.id, z, t).pasa) t[y] = true; (azar && Math.random() < .5) || GD.votaATU(s, p.id, z, t) || GD.pasaATU(s); }
        if (s.gd.cens) { const v = M.votos(s); azar ? GD.respondeCensura(s, rnd(['renuncia', 'confianza'])) : v.pasa ? GD.respondeCensura(s, 'confianza') : GD.respondeCensura(s, 'renuncia'); for (let i; (i = M.falta(s)) >= 0;) M.nombra(s, i, (M.candidatos(s, i), 0)); }
        if (s.ni === 2 && !s.gd.eme && !azar) { const z = s.zonas.slice().sort((a, b) => a.q[0] - b.q[0])[0]; GD.declara(s, z.id); }
        if (GD.acuerdos(s) < s.zonas.length && s.prob.length < 3 + (s.t % 2) && Math.random() < .5) { const l = s.zonas.filter(z => !GD.defM(s, z.id)), z = rnd(l), f = GD.formas(s, z.id).find(f => !f.no); if (f) GD.acuerda(s, z.id, rnd(V.MESA.tipos).id, f.id); }
      }
      for (const c of V.CONVENIOS) if (!azar && s.p > 3) GD.firma(s, c.id);
      const ab = s.prob.filter(p => !p.hecho).sort((a, b) => (b.g || 0) - (a.g || 0)); for (const p of ab.slice(0, estilo0 === 'solo' ? 2 : 1)) { const i = mejor(M.defP(s, p).op, 0, p.z, p.dim, e, GD.resto(s, 'vec')); if (i >= 0) M.atiende(s, p.uid, i); }
      const l = M.gestiones(s).filter(y => y.libre).flatMap(y => y.x.op.map((o, i) => [o, i, y.x.id])).filter(([o]) => o[1] <= s.p && (azar || ev(s, o, 1) > 2) && !GD.refrendo(s, o, 3)); if (l.length) { const x = azar ? rnd(l) : l.sort((a, b) => ev(s, b[0], 1) - ev(s, a[0], 1))[0]; M.gestiona(s, x[2], x[1]); }
      if (COMEDORES.toca(s)) { const or = []; let i; while ((i = COMEDORES.sigue(s, or, s.p > 3)) != null) or.push(i); M.reparte(s, or, s.p > 3); }
      if (s.libres && !s.deuda && s.t < M.turnos(s) - 10) {
        const pp = s.gd.pp, pr = s.promesa, debe = s.ni && !azar ? [...s.cj.b.filter(b => b.deb).map(b => b.deb.z), ...Object.keys(s.gd.mesa || {}).filter(z => s.gd.mesa[z].deb != null && !GD.cumplioMesa(s, z))] : [], zs = debe.length ? [M.zest(s, debe[0])] : pp && !GD.cumplePP(s) ? [M.zest(s, pp.z)] : M.zest(s, pr.z).q[pr.dim] >= pr.meta || s.obras.some(o => !o.lista && o.z === pr.z && o.dim === pr.dim) ? s.zonas.slice().sort((a, b) => a.a - b.a).slice(0, 4) : [M.zest(s, pr.z)], z = azar ? rnd(s.zonas) : rnd(zs);
        const ob = M.obrasEn(s, z.id).filter(o => GD.cabe(s, o.modos[0].c) && !o.modos[0].no && (azar || debe.length || !(pp && z.id === pp.z) || o.dim === pp.dim) && (azar || debe.length || zs.length > 1 || pp && z.id === pp.z || o.dim === pr.dim)); if (ob.length) { const o = rnd(ob), t = {}, q = { z: z.id, dim: o.dim }; let v = M.votos(s, q, t), g = 0; while (o.modos[0].vota && !v.pasa && g++ < 8) { const op = [...(t.lista ? [] : v.lista.op.map(x => ['lista', x])), ...v.b.filter(b => !b.si && !b.trato).flatMap(b => b.op.filter(x => x.ok).map(x => [b.i, x]))]; if (!op.length) break; const x = op.sort((a, b) => a[1].c - b[1].c)[0]; t[x[0]] = x[1].id; v = M.votos(s, q, t); } M.construye(s, z.id, o.id, 'licitacion', t); }
      }
    }
    for (const c of [1]) if (M.tocaCrisis(s, true)) { M.estalla(s); const x = M.crisis(s), i = vago || Math.random() < .2 ? 0 : mejor(x.op, 0, x.op[0].z || x.z, 0, e); M.enfrenta(s, x.op[i] && x.op[i][1] <= s.p ? i : -1); if (M.falta(s) >= 0) M.nombra(s, M.falta(s), (M.candidatos(s, M.falta(s)), 0)); }
    if (ojo) ojo(s); const r = M.termina(s); if (!r) throw Error('no cierra: ' + JSON.stringify([s.t, s.dec, s.cris])); if (ojo) ojo(s, r);
    for (const k of ['p', 'con', 'r', 'h', 'ing', 'deuda']) if (!Number.isFinite(s[k])) throw Error('número roto en ' + k);
  }
  return s;
}
// Campaña y elección con la mejor respuesta, para pasar al cargo siguiente
function sube(s) { M.campana(s); M.prometeCampana(s, 0); let g = 0; while (s.fase === 'campana' && g++ < 9) { const op = M.eventoCampana(s).op; let i = op.findIndex(o => o[1] <= s.p); M.juegaCampana(s, i); } while (s.fase === 'debate' && g++ < 30) { const q = s.deb.r[s.deb.i]; if (!q) M.cierraDebate(s); else { const r = M.contesta(s, q.op.map((o, i) => [o.v, i]).sort((a, b) => b[0] - a[0])[0][1]); if (r.fin) M.cierraDebate(s); } } M.eleccion(s); M.trasEleccion(s); }
if (process.env.CARRERA) { const f = {}; for (let i = 0; i < (+process.argv[3] || 20); i++) { const d = process.argv[2] || 'chorrillos', s = juega('bueno', i * 7919 + 1, d); while (s.fase === 'balance' && s.puede) { sube(s); if (s.fase === 'gestion') juega('bueno', i + 5, d, null, s); } const k = ['distrito', 'Lima', 'presidencia'][s.ni] + ': ' + (s.motivo || s.fase); f[k] = (f[k] || 0) + 1; } console.log('Carrera completa', f); process.exit(); }
module.exports = { juega };
if (require.main === module) for (const d of process.argv[2] ? [process.argv[2]] : ['chorrillos', 'comas', 'ate', 'miraflores', 'sanbartolo']) for (const e of (process.env.ESTILOS || 'bueno,normal,solo,azar,pasa').split(',')) {
  const N = +process.argv[3] || 100, a = { ap: 0, p: 0, ob: 0, n: 0, puede: 0, h: 0, plan: 0, prom: 0, at: 0 }, fin = {}, q = [0, 0, 0, 0], metas = {};
  for (let i = 0; i < N; i++) { const s = juega(e, i * 7919 + 1, d), t = s.tray[s.tray.length - 1]; fin[s.motivo || 'completo'] = (fin[s.motivo || 'completo'] || 0) + 1; if (s.fase !== 'balance' && s.motivo !== 'legado') continue; a.n++; a.ap += t.aprob; a.p += s.p; a.ob += t.obras; a.h += s.h; a.puede += s.puede ? 1 : 0; a.prom += t.cumplida ? 1 : 0; a.at += s.gd.at / s.gd.tot; t.plan.forEach(m => { a.plan += m.ok ? 1 : 0; const x = metas[m.n + (m.amb ? '*' : '')] = metas[m.n + (m.amb ? '*' : '')] || [0, 0, 0]; x[0]++; x[1] += m.ok; x[2] += m.hay; }); t.m.q1.forEach((v, k) => q[k] += v - t.m.q0[k]); }
  const f = x => (x / Math.max(1, a.n)).toFixed(1); console.log(d.padEnd(11), e.padEnd(7), 'puede subir', Math.round(a.puede / N * 100) + '%', '| aprob', f(a.ap), 'obras', f(a.ob), 'dinero', f(a.p), 'reput', f(a.h), 'metas', f(a.plan) + '/4', 'promesa', f(a.prom), 'atendidos', f(a.at), 'servicios', q.map(f).join(' '), JSON.stringify(fin));
  if (process.env.METAS) console.log(Object.entries(metas).map(([k, x]) => `   ${k}: ${Math.round(x[1] / x[0] * 100)}% (va ${(x[2] / x[0]).toFixed(1)})`).join('\n'));
}
