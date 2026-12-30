// Puntaje de cada mandato y logros. No toca la pantalla: lee la partida y dice cuánto vale y qué se ganó.
// El puntaje sale solo de lo que `registra` (motor.js) guarda al dejar el cargo, así que se puede volver a calcular con los mismos datos.
(function (g) {
  const VERSION = 1;          // súbela si cambias los números de abajo: los puntajes viejos dejan de ser comparables
  // Hasta 1000 puntos. La aprobación suma `aprob` por cada punto sobre `piso`. OBRAS: cuántas entregadas dan el máximo, por modo y cargo (distrito, Lima, presidencia)
  const P = { aprob: 5, piso: 20, obras: 200, OBRAS: { rapida: [22, 18, 20], detallada: [18, 18, 20] }, promesa: 100, metas: 100, cuentas: 200, pagada: 100, debe: -100, trampa: -60, caso: -150, antes: -200 };
  const modoDe = x => x.modo || (x.plan ? 'detallada' : 'rapida'), cuenta = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  // x: un mandato terminado (s.tray). Devuelve { total, partes: [{ n, d, v, max }] } o null si es de una versión que no guardaba los datos.
  function puntaje(x) {
    if (!x || !x.m) return null; const m = x.m, modo = modoDe(x), ref = P.OBRAS[modo][x.ni], l = [], pon = (n, d, v, max) => l.push({ n, d, v: Math.round(v), max });
    pon('Aprobación', `Cerraste con ${x.aprob}%`, Math.max(0, x.aprob - P.piso) * P.aprob, (100 - P.piso) * P.aprob);
    pon('Obras', `${cuenta(x.obras, 'entregada', 'entregadas')} de ${ref} para el máximo`, Math.min(1, x.obras / ref) * P.obras, P.obras);
    pon('Promesa', x.cumplida ? 'La cumpliste' : 'No la cumpliste', x.cumplida ? P.promesa : 0, P.promesa);
    if (modo === 'detallada') { const p = x.plan || [], k = p.filter(y => y.ok).length, n = p.length || 4; pon('Plan de gobierno', `${k} de ${n} metas cumplidas`, k / n * P.metas, P.metas); }
    else { const t = x.resueltos + m.olvido, f = t ? x.resueltos / t : 0; pon('Problemas', `Resolviste ${x.resueltos} de ${t}`, f * P.metas, P.metas); }
    pon('Cuentas', x.deuda ? 'Dejaste una deuda' : m.debe ? 'Tuviste deudas, pero las pagaste' : 'Nunca tuviste deudas', x.deuda ? P.debe : m.debe ? P.pagada : P.cuentas, P.cuentas);
    if (m.osc) pon('Trampas', cuenta(m.osc, 'trampa bajo la mesa', 'trampas bajo la mesa'), m.osc * P.trampa, 0);
    if (x.caso) pon('Corrupción', 'Terminaste con un caso en la Fiscalía', P.caso, 0);
    if (x.final !== 'completo') pon('Mandato', 'No lo terminaste', P.antes, 0);
    return { total: Math.max(0, Math.min(1000, l.reduce((a, y) => a + y.v, 0))), partes: l };
  }
  // Cada puntaje compite solo con los de su modo y su cargo. En el distrito, además, con los del mismo distrito.
  const tabla = (x, dist) => `${modoDe(x)}:${['distrito:' + dist, 'lima', 'pais'][x.ni]}`;
  // Solo lo que hace falta para volver a calcular y revisar el puntaje en el servidor (ranking/revisa.js)
  const resta = ({ ni, aprob, obras, resueltos, deuda, cumplida, prom, final, voto, caso, plan, m, ...x }) => ({ ni, modo: modoDe({ ...x, plan }), aprob, obras, resueltos, deuda: deuda || 0, cumplida: !!cumplida, prom, final, voto, caso: !!caso, plan: plan ? plan.map(({ ok, hay, pide }) => ({ ok, hay, pide })) : null, m: { olvido: m.olvido, debe: m.debe || 0, osc: m.osc || 0, r: m.r, z: m.z, h: m.h.map(h => h[0]) } });
  // Lo que se manda o se guarda de un mandato. Sirve igual para tus mejores puntajes y, más adelante, para un ranking en internet.
  function ficha(s, x, fecha) { const p = puntaje(x); return p && { v: VERSION, tabla: tabla(x, s.dist), modo: modoDe(x), ni: x.ni, dist: s.dist, corto: x.corto, nombre: s.nombre, puntos: p.total, aprob: x.aprob, obras: x.obras, fecha, x: resta(x) }; }

  // ---------- logros ----------
  // f(s, D): s es la partida y D lo guardado de todas ({ m: mejores puntajes por tabla }). Al volver a mirar tiene que dar lo mismo: no uses azar ni cambies nada.
  const todo = s => (s.tray || []).filter(x => x.m), hechos = s => todo(s).filter(x => x.final === 'completo'), alguno = f => s => hechos(s).some(f);
  // Memorias de cada mandato, también el que está en marcha
  const memorias = s => todo(s).map(x => x.m).concat(s.fase === 'gestion' && s.m ? [s.m] : []), mano = (s, k) => (s.obras || []).filter(o => o[k] && o.lista);
  const GRUPOS = [['calle', 'En la calle'], ['gobierno', 'Buen gobierno'], ['politica', 'Política'], ['carrera', 'Tu carrera']];
  const LISTA = [
    { id: 'cinta', g: 'calle', i: 'tijera', n: 'Primera cinta', d: 'Inaugura una obra.', f: s => memorias(s).some(m => m.fiestas) },
    { id: 'obras', g: 'calle', i: 'grua', n: 'Mano de cemento', d: 'Entrega 15 obras en un solo mandato.', f: s => s.fase === 'gestion' && s.hechas >= 15 || todo(s).some(x => x.obras >= 15) },
    { id: 'asfalto', g: 'calle', i: 'pista', n: 'Adiós, huecos', d: 'Termina de pavimentar 15 cuadras en un mandato.', f: s => mano(s, 'cu').reduce((a, o) => a + o.cu.length, 0) >= 15 },
    { id: 'luz', g: 'calle', i: 'foco', n: 'Se hizo la luz', d: 'Pon postes en una zona oscura y termina la obra.', f: s => mano(s, 'luz').length > 0 },
    { id: 'agua', g: 'calle', i: 'gota', n: 'Agua para los cerros', d: 'Lleva agua a las casas de una ladera. Solo en distritos con cerros.', f: s => mano(s, 'tubo').length > 0 },
    { id: 'olla', g: 'calle', i: 'olla', n: 'Olla llena', d: 'Haz que el camión llegue a los 6 comedores en un reparto.', f: s => !!s.rep && s.rep.n >= 6 },
    { id: 'palabra', g: 'gobierno', i: 'ok', n: 'Palabra cumplida', d: 'Termina un mandato con tu promesa cumplida.', f: alguno(x => x.cumplida) },
    { id: 'querido', g: 'gobierno', i: 'corazon', n: 'Te quieren en el barrio', d: 'Termina un mandato con 70% de aprobación o más.', f: alguno(x => x.aprob >= 70) },
    { id: 'parejo', g: 'gobierno', i: 'zonas', n: 'Nadie se queda atrás', d: 'Termina un mandato con 50% de aprobación o más en todas las zonas.', f: alguno(x => x.m.z.every(z => z[1] >= 50)) },
    { id: 'sano', g: 'gobierno', i: 'moneda', n: 'Cuentas sanas', d: 'Termina un mandato sin haber tenido deudas.', f: alguno(x => !x.deuda && !x.m.debe) },
    { id: 'hoyo', g: 'gobierno', i: 'sube', n: 'Salir del hoyo', d: 'Cae en deuda, págala y termina tu mandato sin deber nada.', f: alguno(x => x.m.debe > 0 && !x.deuda) },
    { id: 'atento', g: 'gobierno', i: 'lista', n: 'Puerta abierta', d: 'Termina un mandato sin dejar ni un problema sin atender.', f: alguno(x => !x.m.olvido) },
    { id: 'plan', g: 'gobierno', i: 'meta', n: 'Plan completo', d: 'Cumple las 4 metas de tu plan en la Gestión detallada.', f: alguno(x => !!x.plan && x.plan.length > 0 && x.plan.every(p => p.ok)) },
    { id: 'puntos', g: 'gobierno', i: 'estrella', n: 'Gestión de 800', d: 'Consigue 800 puntos o más en un mandato.', f: s => todo(s).some(x => puntaje(x).total >= 800) },
    { id: 'revoca', g: 'politica', i: 'voto', n: 'Me quedo', d: 'Gana la consulta con la que querían revocarte.', f: s => !!s.rev && s.rev.fase === 'votada' && !s.rev.fuera },
    { id: 'salvado', g: 'politica', i: 'escudo', n: 'Por un pelo', d: 'Sobrevive a una moción para sacarte del cargo.', f: s => memorias(s).some(m => m.salvo) },
    { id: 'votos', g: 'politica', i: 'mesa', n: 'Con los votos en la mano', d: 'Gana 12 votaciones en un mandato.', f: s => memorias(s).some(m => m.vot >= 12) },
    { id: 'debate', g: 'politica', i: 'micro', n: 'Micrófono de oro', d: 'Gana un debate sin fallar ninguna respuesta.', f: s => s.debPts >= 11 },
    { id: 'limpio', g: 'politica', i: 'mano', n: 'Manos limpias', d: 'Termina un mandato sin trampas y con riesgo legal menor a 20.', f: alguno(x => !x.m.osc && !x.caso && x.m.r < 20) },
    { id: 'nogracias', g: 'politica', i: 'no', n: 'No, gracias', d: 'Rechaza 3 ofertas bajo la mesa en la misma carrera.', f: s => !!s.osc && s.osc.no >= 3 },
    { id: 'detalle', g: 'carrera', i: 'calendario', n: 'Mes a mes', d: 'Termina un mandato en la Gestión detallada.', f: alguno(x => modoDe(x) === 'detallada') },
    { id: 'tres', g: 'carrera', i: 'mapa', n: 'Vecino de tres distritos', d: 'Termina mandatos en 3 distritos distintos, en una o más partidas.', f: (s, D) => new Set(Object.values(D.m).filter(x => x.ni === 0 && x.fin).map(x => x.dist)).size >= 3 },
    { id: 'lima', g: 'carrera', i: 'ciudad', n: 'Toda Lima', d: 'Gana la alcaldía de Lima Metropolitana.', f: s => !!s.zonas && s.ni >= 1 },
    { id: 'palacio', g: 'carrera', i: 'palacio', n: 'Del barrio a Palacio', d: 'Gana la presidencia empezando desde tu distrito.', f: s => !!s.zonas && s.ni >= 2 },
    { id: 'legado', g: 'carrera', i: 'trofeo', n: 'Carrera completa', d: 'Termina tu mandato en la presidencia.', f: s => s.motivo === 'legado' },
    { id: 'honrado', g: 'carrera', i: 'laurel', n: 'Llegar limpio', d: 'Termina la presidencia sin una sola trampa en toda tu carrera.', f: s => s.motivo === 'legado' && !!s.osc && !s.osc.tot }
  ];

  // ---------- lo guardado ----------
  const vacio = () => ({ v: 1, l: {}, m: {} });
  // Mira la partida, guarda lo nuevo en D y devuelve los logros recién ganados. Las partidas de prueba no cuentan.
  function revisa(s, D, fecha) {
    if (!s || s.prueba) return [];
    for (const x of todo(s)) {
      const f = ficha(s, x, fecha), era = D.m[f.tabla], vale = era && era.v === VERSION ? era : null; if (x.ant == null) x.ant = vale ? vale.puntos : 0;          // tu récord de antes, para saber si lo superaste
      const fin = x.final === 'completo' || !!(era && era.fin); if (!vale || f.puntos > vale.puntos) D.m[f.tabla] = { ...f, fin }; else { if (fin && !vale.fin) vale.fin = true; if (!vale.x && f.puntos === vale.puntos) vale.x = f.x; }
    }
    const N = LISTA.filter(L => !D.l[L.id] && L.f(s, D)); for (const L of N) D.l[L.id] = { f: fecha, nombre: s.nombre, corto: MOTOR.cargoDe(s, 0).corto, ni: s.ni, modo: s.modo }; return N;
  }
  g.LOGROS = { VERSION, P, GRUPOS, LISTA, puntaje, tabla, ficha, resta, revisa, vacio, modoDe };
})(globalThis);
