// Reglas del juego. No toca la pantalla ni el mapa: recibe un estado (JSON simple), lo cambia y devuelve lo que pasó.
// Todo lo que avanza con el tiempo está calculado POR MES, así que un turno puede durar 1, 6 o 12 meses.
(function (g) {
  const C = g.CONTENIDO;
  const MODOS = {
    rapida: { n: 'Carrera rápida', meses: { distrito: 6, lima: 12, pais: 12 }, obras: { 6: 3, 12: 6 }, problemas: { 6: 3, 12: 4 }, listo: true },
    // Base para después: mismas reglas, un turno por mes. Falta más contenido para 48 meses.
    detallada: { n: 'Gestión detallada', meses: { distrito: 1, lima: 1, pais: 1 }, obras: { 1: 1 }, problemas: { 1: 1 }, listo: false }
  };
  // `problemas` llena la agenda (se pueden atender todos). `obras` es el máximo de obras que se inician por turno, sumando todas las zonas.
  const R = { ingreso: 2.6, costoPlan: [.15, .4, .75], efectoPlan: [-1.3, -.25, .65], ritmoAprob: .045, desgaste: .22, mesesObra: 9, atraso: .28 };
  const lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const lugares = {};               // lugares[fuente][zona][tipo] = [[nombre, [lon, lat]], ...]

  function azar(s) { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = Math.imul(s.rng ^ s.rng >>> 15, 1 | s.rng); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const elige = (s, a) => a[Math.floor(azar(s) * a.length)];
  // El primer cargo depende del distrito elegido; los demás son iguales para todos
  const cargoDe = (s, ni) => ni ? C.NIVELES[ni] : C.DISTRITOS.find(d => d.fuente === s.dist) || C.DISTRITOS[0];
  const nivel = s => cargoDe(s, s.ni);
  // Nombre del cargo según lo que se eligió en la juramentación (s.gen: 'm' o 'h')
  const genero = (s, t) => s.gen === 'm' ? t.replace('Alcalde', 'Alcaldesa').replace('alcalde', 'alcaldesa').replace('Presidente', 'Presidenta').replace('presidente', 'presidenta') : t;
  const mt = s => MODOS[s.modo].meses[nivel(s).id];
  const turnos = s => nivel(s).anios * 12 / mt(s);
  const topeObras = s => MODOS[s.modo].obras[mt(s)];
// Partidas guardadas con versiones anteriores. v2 tenía un cargo intermedio, Región Lima, entre Lima y la presidencia.
  function migra(s) {
    if (!s.dist) s.dist = 'chorrillos';
    if (s.zonas && s.libres == null) { s.libres = topeObras(s); delete s.acc; }
    if (s.v === 2) {
      const enRegion = s.ni === 2, haciaRegion = s.ni === 1 && (s.fase === 'campana' || s.fase === 'eleccion');
      for (const t of s.tray) if (t.ni === 3) t.ni = 2;
      if (s.ni === 3) s.ni = 2;
      else if ((enRegion || haciaRegion) && s.fase !== 'fin') {          // vuelve al cierre de Lima, listo para postular a la presidencia
        const x = s.tray.filter(t => t.ni === 1).pop(); s.tray = s.tray.filter(t => t.ni < 2);
        s.ni = 1; s.zonas = C.NIVELES[1].zonas.map(z => ({ id: z.id, q: z.q.slice(), a: x.aprob })); s.obras = []; s.prob = []; s.elec = null; s.fase = 'balance'; s.puede = true;
      } else if (enRegion) s.ni = 1;
      if (s.zonas && mt(s) === 12) s.libres = Math.min(topeObras(s), s.libres + 3);
      s.v = 3;
    }
    if (s.zonas && !s.m && s.fase !== 'fin') abreMemoria(s);
    if (s.fase === 'gestion' && !s.cj) armaConcejo(s);
    if (!s.buzon) s.buzon = [];
    return s;
  }
  const zdef = (s, id) => nivel(s).zonas.find(z => z.id === id);
  const zest = (s, id) => s.zonas.find(z => z.id === id);
  const aprob = s => { let a = 0, p = 0; for (const z of s.zonas) { const w = zdef(s, z.id).pop; a += z.a * w; p += w; } return a / p; };
  const media = (s, i) => { let a = 0, p = 0; for (const z of s.zonas) { const w = zdef(s, z.id).pop; a += z.q[i] * w; p += w; } return a / p; };
  function calidad(s, z) { const d = zdef(s, z.id).prio; return (z.q.reduce((a, b) => a + b, 0) + z.q[d]) / 5; }
  function fecha(s, t = s.t) { const [a, m] = nivel(s).inicio, k = m - 1 + t * mt(s); return { anio: a + Math.floor(k / 12), mes: MES[k % 12], k: k % 12 }; }
  function periodo(s, t = s.t) {
    const f = fecha(s, t), m = mt(s);
    if (m === 1) return f.mes + ' ' + f.anio; if (m === 6) return (f.k < 6 ? 'Primer' : 'Segundo') + ' semestre de ' + f.anio;
    return 'Año ' + (t + 1) + ' de ' + nivel(s).anios + (f.k ? '' : ' · ' + f.anio);
  }
  // Etiqueta corta de cada turno jugado, para las gráficas
  const periodos = (s, n) => Array.from({ length: n }, (_, t) => { const f = fecha(s, t); return mt(s) === 12 ? String(f.anio) : mt(s) === 6 ? `${f.k < 6 ? '1.er' : '2.º'} sem. ${f.anio}` : `${f.mes} ${f.anio}`; });
  const soles = (s, u) => { const v = u * nivel(s).escala, a = Math.abs(v), S = v < 0 ? '-' : ''; return a >= 1000 ? `${S}S/ ${(a / 1000).toFixed(1)} mil M` : `${S}S/ ${a >= 20 ? Math.round(a) : a.toFixed(1)} M`; };

  function leer(fx) {
    return (fx || '').split(' ').filter(Boolean).map(x => { const m = x.match(/^([a-zA-Z$])([0-3]?)([+-].*)$/); 
      // q, a, A, c, r, h, $, i, v no llevan índice; z y Z sí
      if ('zZ'.includes(x[0])) return { k: x[0], i: +x[1], n: +x.slice(2) };
      return m ? { k: x[0], n: +x.slice(1) } : null; }).filter(Boolean);
  }
  function aplica(s, fx, z, dim) {
    const Z = z && zest(s, z), des = [];
    for (const e of leer(fx)) {
      if (e.k === 'q' && Z) Z.q[dim] = lim(Z.q[dim] + e.n);
      if (e.k === 'z' && Z) Z.q[e.i] = lim(Z.q[e.i] + e.n);
      if (e.k === 'Z') for (const y of s.zonas) y.q[e.i] = lim(y.q[e.i] + e.n);
      if (e.k === 'a' && Z) Z.a = lim(Z.a + e.n);
      if (e.k === 'A') for (const y of s.zonas) y.a = lim(y.a + e.n);
      if (e.k === 'c') s.con = lim(s.con + e.n);
      if (e.k === 'r') s.r = lim(s.r + e.n);
      if (e.k === 'h') s.h = lim(s.h + e.n);
      if (e.k === '$') s.p = Math.max(0, s.p + e.n);
      if (e.k === 'i') s.ing = Math.max(.6, s.ing + e.n);
      if (e.k === 'v') s.votos += e.n;
      des.push(e);
    }
    return des;
  }
  const NOM = { A: 'Aprobación', a: 'Aprobación en la zona', c: 'Apoyo político', r: 'Riesgo legal', h: 'Reputación', $: 'Presupuesto', i: 'Ingresos', v: 'Votos' };
  // Resumen de efectos para mostrar: [{n:'Presupuesto', txt:'+S/ 2.2 M', bueno:true}]
  function resumen(s, fx, dim) {
    return leer(fx).map(e => {
      const n = e.k === 'q' ? nivel(s).temas[dim] : e.k === 'z' ? nivel(s).temas[e.i] : e.k === 'Z' ? nivel(s).temas[e.i] + ' en todas las zonas' : e.k === 'c' ? nivel(s).consejo : NOM[e.k];
      const sig = e.n > 0 ? '+' : '-', a = Math.abs(e.n);
      return { n, k: e.k, sube: e.n > 0, bueno: e.k === 'r' ? e.n < 0 : e.n > 0, txt: e.k === '$' ? sig + soles(s, a) : e.k === 'i' ? sig + soles(s, a) + ' al mes' : sig + a };
    });
  }

  // Foto de los indicadores y comparación entre dos momentos, para mostrar cuánto cambió cada uno
  const foto = s => ({ p: s.p, ing: s.ing, a: s.zonas ? aprob(s) : 0, con: s.con, r: s.r, h: s.h, v: s.fase === 'campana' || s.fase === 'eleccion' ? intencion(s) : null, z: s.zonas ? s.zonas.map(z => ({ id: z.id, a: z.a, q: z.q.slice() })) : [] });
  function cambios(s, x, y) {
    const l = [], N = nivel(s), W = N.zonas.map(z => z.pop), sum = W.reduce((a, b) => a + b, 0);
    const pon = (k, n, de, a, min = .05, extra) => { if (de != null && a != null && Math.abs(a - de) >= min) l.push({ k, n, de, a, dif: a - de, bueno: k === 'r' ? a < de : a > de, ...extra }); };
    pon('p', 'Presupuesto', x.p, y.p, .001); pon('ing', 'Ingreso mensual', x.ing, y.ing, .001); pon('v', 'Intención de voto', x.v, y.v); pon('a', 'Aprobación', x.a, y.a);
    const zonal = (k, n, f) => {
      const c = y.z.map((z, i) => [i, f(x.z[i]), f(z)]).filter(c => Math.abs(c[2] - c[1]) >= .05);
      if (c.length === 1) pon(k, `${n} en ${N.zonas[c[0][0]].n}`, c[0][1], c[0][2], .05, { z: N.zonas[c[0][0]].id });
      else if (c.length > 1 && k !== 'za') { const m = F => F.z.reduce((a, z, i) => a + f(z) * W[i], 0) / sum; pon(k, `${n}, promedio`, m(x), m(y)); }
    };
    if (x.z.length === y.z.length) { zonal('za', 'Aprobación', z => z.a); N.temas.forEach((t, i) => zonal('q', t, z => z.q[i])); }
    pon('con', N.consejo, x.con, y.con, .5); pon('r', 'Riesgo legal', x.r, y.r, .5); pon('h', 'Reputación', x.h, y.h, .5); return l;
  }

  function sitio(s, z, tipo, evita) {
    const L = (lugares[nivel(s).fuente] || {})[z] || {}, a = L[tipo] || L.sitio || L.via || L.parque || [];
    if (!a.length) return null;
    const b = a.filter(x => !evita.includes(x[0])); return elige(s, b.length ? b : a);
  }
  const ocupados = s => s.prob.filter(p => !p.hecho).map(p => p.lugar).concat(s.obras.map(o => o.lugar));
  // "de Avenida X" → "de la Avenida X", "en Parque Y" → "en el Parque Y"
  const FEM = 'Avenida|Av\\.|Calle|Institución|I\\.E\\.|Playa|Prolongación|Loza|Carretera|Panamericana|Vía|Plaza|Quebrada|Costa|Feria|Alameda|Estación|Fortaleza|Bajada|Huaca', MAS = 'Parque|Mercado|Jirón|Colegio|Malecón|Bosque|Paseo|Cerro|Valle|Instituto|Ovalo|Óvalo|Hospital|Puente|Terminal|Penal';
  const art = t => t.replace(RegExp(`(^|\\s)(de|en|sobre|cruzar|aísla|dos) (${FEM})(?=\\s)`, 'g'), '$1$2 la $3').replace(RegExp(`(^|\\s)de (${MAS})(?=\\s)`, 'g'), '$1del $2').replace(RegExp(`(^|\\s)(en|sobre|cruzar|aísla|dos) (${MAS})(?=\\s)`, 'g'), '$1$2 el $3');
  const pon = (s, t, x) => art(t.replace('{lugar}', x.lugar || '').replace('{zona}', x.z ? zdef(s, x.z).n : '').replace('{antes}', x.antes || '').replace('{promesa}', x.promesa || '').replace('{obra}', x.obra || ''));

  function problemasNuevos(s) {
    const N = nivel(s), q = MODOS[s.modo].problemas[mt(s)];
    s.prob = [];
    for (let k = 0; k < q; k++) {
      let mejor = null;
      for (let j = 0; j < 14; j++) {                      // muestreo: zonas peores tienen más problemas
        const p = elige(s, N.problemas); if (s.prob.some(x => x.id === p.id) || s.recien.includes(p.id) && j < 9) continue;
        const z = elige(s, N.zonas.filter(z => (!p.zonas || p.zonas.includes(z.id)) && (!p.sitio || ((lugares[N.fuente][z.id] || {})[p.sitio] || []).length)));
        if (s.prob.some(x => x.z === z.id)) continue;
        const v = zest(s, z.id).q[p.dim] - Math.log(z.pop + 5) * 3 + azar(s) * 30 - (p.local ? 8 : 0);
        if (!mejor || v < mejor.v) mejor = { v, p, z: z.id };
      }
      if (!mejor) continue;
      const L = sitio(s, mejor.z, mejor.p.sitio || 'sitio', ocupados(s));
      s.prob.push({ uid: ++s.uid, id: mejor.p.id, z: mejor.z, dim: mejor.p.dim, lugar: L ? L[0] : zdef(s, mejor.z).n, pos: L ? L[1] : null, hecho: false });
    }
    s.recien = s.prob.map(p => p.id);
  }
  // Un accidente posible por turno. Es más probable cuanto peor están las pistas. `visto` lo activa la pantalla al mostrarlo.
  function accidenteNuevo(s) {
    const N = nivel(s); s.inc = null; if (!N.accidentes || azar(s) > .85 - media(s, 2) / 100) return;
    let z = null; for (let i = 0; i < 3; i++) { const y = elige(s, s.zonas); if (!z || y.q[2] < z.q[2]) z = y; }
    const L = sitio(s, z.id, 'via', ocupados(s)); if (L) s.inc = { id: elige(s, N.accidentes).id, z: z.id, dim: 2, lugar: L[0], pos: L[1], visto: false, hecho: false };
  }
  const defA = s => nivel(s).accidentes.find(x => x.id === s.inc.id);
  function atiendeAccidente(s, i) { const o = defA(s).op[i]; if (!s.inc || s.inc.hecho || o[1] > s.p) return null; s.inc.hecho = true; return tira(s, o, s.inc.z, 2, false, s.inc.lugar); }
  function decisionNueva(s) {
    const N = nivel(s); let d = N.decisiones.find(d => d.turno === s.t && !s.usadas.includes(d.id));
    if (!d) { let a = N.decisiones.filter(d => d.turno == null && !s.usadas.includes(d.id)); const l = a.filter(d => d.local); if (l.length && azar(s) < .6) a = l; if (!a.length) a = N.decisiones.filter(d => d.turno == null); d = elige(s, a); }
    s.usadas.push(d.id);
    const peor = s.zonas.slice().sort((a, b) => a.a - b.a)[0].id;
    s.dec = { id: d.id, z: peor, hecha: false };
  }
  // Memoria del mandato, para el resumen final: popularidad y presupuesto por turno, dinero que entró y salió, aciertos y desaciertos
  function abreMemoria(s) { s.m = { h: [[r1(aprob(s)), r2(s.p)]], entra: 0, sale: 0, bien: 0, total: 0, nota: [], olvido: 0, directas: 0, azar: null, q0: [0, 1, 2, 3].map(i => Math.round(media(s, i))) }; }
  const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
  // Cuánto ayudó o dañó algo, sumando sus efectos con un peso por indicador
  const PESO = { q: .4, z: .4, Z: 2, a: .8, A: 4, c: .4, r: -.7, h: 1.4, $: 2.5, i: 25, v: 0 };
  const baja = t => t[0].toLowerCase() + t.slice(1);
  const peso = fx => leer(fx).reduce((t, e) => t + e.n * PESO[e.k], 0);
  function anota(s, t, w, lugar) { if (Math.abs(w) < 1) return; s.m.nota.push([art(t), r1(w), lugar || '']); s.m.nota.sort((a, b) => b[1] - a[1]); if (s.m.nota.length > 12) s.m.nota.splice(6, s.m.nota.length - 12); }
  function abreNivel(s, ni, base) {
    s.ni = ni; const N = nivel(s);
    s.t = 0; s.usadas = []; s.recien = []; s.obras = []; s.prob = []; s.plan = [1, 1, 1]; s.noticias = [];
    s.zonas = N.zonas.map(z => ({ id: z.id, q: z.q.slice(), a: 0 }));
    for (const z of s.zonas) z.a = lim(calidad(s, z) * .55 + base * .45 + (azar(s) - .5) * 6);
    s.ing = R.ingreso * (s.perfil === 'empresario' ? 1.08 : 1); s.p = mt(s) > 6 ? 11 : 8;
    s.con = lim(46 + azar(s) * 10); s.votos = 0; s.fase = 'gestion'; s.hechas = 0; s.resueltos = 0;
    s.libres = topeObras(s); s.jura = true; s.buzon = [];      // falta la juramentación
    armaConcejo(s); abreMemoria(s); problemasNuevos(s); decisionNueva(s); accidenteNuevo(s);
  }
  function opcionesPromesa(s, ni) {
    const N = cargoDe(s, ni), v = N.zonas.slice().sort((a, b) => b.pop - a.pop).slice(0, 6), sal = [];
    while (sal.length < 3) {
      const z = elige(s, v), dim = z.q.indexOf(Math.min(...z.q)), d = azar(s) < .6 ? dim : z.prio;
      if (sal.some(x => x.z === z.id)) continue;
      sal.push({ z: z.id, dim: d, meta: Math.min(80, Math.round((z.q[d] + 24) / 5) * 5), n: N.temas[d] + ' en ' + z.n });
    }
    return sal;
  }
  function nuevo({ nombre, perfil, seed, dist = 'chorrillos', modo = 'rapida' }) {
    const s = { v: 3, seed, rng: seed | 0, modo, dist, nombre, perfil, uid: 0, h: 50, r: perfil === 'empresario' ? 12 : 4, tray: [], promesa: null, fase: 'promesa', ni: 0 };
    s.opProm = opcionesPromesa(s, 0); return s;
  }
  function empieza(s, i) { s.promesa = s.opProm[i]; abreNivel(s, 0, s.perfil === 'dirigente' ? 66 : 54); const z = zest(s, s.promesa.z); z.a = lim(z.a + 8); }

  const bono = s => s.perfil === 'comunicador' ? .06 : 0;
  const prob = (s, o, politica) => o[2] >= 1 ? 1 : lim(o[2] + (politica ? bono(s) : 0), .03, .97);
  function tira(s, o, z, dim, politica, lugar, titulo = o[0]) {
    const p = prob(s, o, politica), x = azar(s), ok = x < p; s.p -= o[1];
    const fx = ok ? o[3] : o[4], antes = s.p; aplica(s, fx, z, dim);
    if (s.fase === 'gestion') {
      s.m.sale += o[1] + Math.max(0, antes - s.p); s.m.entra += Math.max(0, s.p - antes); anota(s, titulo, peso(fx), lugar);
      if (p < 1) { s.m.total++; if (ok) { s.m.bien++; if (!s.m.azar || p < s.m.azar[1]) s.m.azar = [titulo, r2(p)]; } }
    }
    return { ok, p, x, txt: ok ? o[5] : o[6], costo: o[1], fx: resumen(s, fx, dim) };
  }
  const defP = (s, p) => nivel(s).problemas.find(x => x.id === p.id);
  function atiende(s, uid, i) {
    const p = s.prob.find(x => x.uid === uid), o = defP(s, p).op[i];
    if (p.hecho || o[1] > s.p) return null;
    p.hecho = true; const r = tira(s, o, p.z, p.dim, false, p.lugar); p.ok = r.ok; if (r.ok) s.resueltos++; return r;
  }
  const defD = s => nivel(s).decisiones.find(x => x.id === s.dec.id);
  function decide(s, i) { const o = defD(s).op[i]; if (s.dec.hecha || o[1] > s.p) return null; s.dec.hecha = true; return tira(s, o, s.dec.z, 0, true, '', o[0].length < 18 ? `${defD(s).n}: ${baja(o[0])}` : o[0]); }

  // ---------- concejo municipal y Congreso ----------
  // Las obras grandes cambian el presupuesto y necesitan acuerdo del concejo: más de la mitad de los votos. No hay azar: se ve quién vota qué.
  // La ley da a la lista ganadora la mitad más uno de los regidores (21 de 39 en Lima). En el Congreso, en cambio, el presidente no tiene mayoría asegurada.
  const VOTA_DESDE = 2;
  function armaConcejo(s) {
    const N = nivel(s), n = N.regidores, tuyos = N.id === 'pais' ? Math.round(n * (.12 + (s.votoGanado || 52) * .0035)) : Math.max(Math.floor(n / 2) + 2, Math.round(n * (s.votoGanado || 0) / 100));
    const parte = n > 100 ? [.3, .25, .2, .15, .1] : n > 20 ? [.42, .28, .18, .12] : n > 13 ? [.5, .3, .2] : [.55, .45];
    const mezcla = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const tipos = mezcla(C.BANCADAS), zs = mezcla(N.zonas.slice().sort((a, b) => b.pop - a.pop).slice(0, 6)), us = mezcla(n > 100 ? [48, 58, 68, 78, 88] : [62, 72, 82, 90].slice(0, parte.length));
    let queda = n - tuyos; const b = parte.map((p, i) => { const k = i === parte.length - 1 ? queda : Math.max(1, Math.min(queda - (parte.length - 1 - i), Math.round((n - tuyos) * p))); queda -= k; return { tipo: tipos[i].id, k, z: zs[i % zs.length].id, dim: Math.floor(azar(s) * 4), u: us[i], an: 0, deb: null }; });
    s.cj = { n, tuyos, b };
  }
  const defB = b => C.BANCADAS.find(x => x.id === b.tipo);
  const nomB = (s, b) => defB(b).n[s.ni];
  const plazo = s => s.t + (mt(s) === 6 ? 2 : 1);          // último turno para cumplir un compromiso
  const dudosos = (s, directa) => Math.min(s.cj.tuyos, Math.round(s.cj.tuyos * .6 * lim((90 - s.con) / 55 + (directa ? .25 : 0), 0, 1)));
  const aliada = (s, b) => b.tipo === 'independientes' ? aprob(s) + b.an * 6 >= 55 : s.con + b.an * 10 >= b.u;
  // Cómo votaría hoy el concejo una obra {z, dim, directa}. Sin obra, solo dice quién es aliado. `tratos`: { índice de bancada o 'lista': id de lo que se le da }
  function votos(s, obra, tratos = {}) {
    const N = nivel(s), n = s.cj.n, dud = dudosos(s, obra && obra.directa), zona = b => zdef(s, b.z).n, tema = b => N.temas[b.dim].toLowerCase();
    const cL = r2(1.1 * dud / s.cj.tuyos), lista = { k: s.cj.tuyos, dud, trato: tratos.lista ? 'pedidos' : null, op: dud ? [{ id: 'pedidos', n: `Atender los pedidos de tu ${N.id === 'pais' ? 'bancada' : 'lista'}`, c: cL, fx: '', ok: true }] : [] };
    let favor = s.cj.tuyos - (tratos.lista ? 0 : dud), costo = tratos.lista && dud ? cL : 0, demora = 0;
    const b = s.cj.b.map((x, i) => {
      const d = defB(x), al = aliada(s, x); let si = al, por = al ? 'Hoy son tus aliados' : x.an < 0 ? 'No olvidan que rompiste un compromiso' : 'No ganan nada con esta obra', cerrado = null;
      if (obra) {
        if (!si && obra.z === x.z) { si = true; por = 'La obra es en su zona'; }
        else if (!si && obra.dim === x.dim && s.con >= x.u - 22) { si = true; por = `Les importa este tema: ${tema(x)}`; }
        if (obra.directa && x.tipo === 'fiscales') { si = false; por = 'No apoyan adjudicaciones directas'; cerrado = 'Con una licitación sí negocian.'; }
        else if (obra.directa && si && !al) { si = false; por = 'Desconfían de la adjudicación directa'; }
        if (!si && x.tipo === 'fiscales' && s.r >= 45) cerrado = 'No negocian mientras tu riesgo legal sea alto.';
      }
      const op = cerrado ? [] : d.op.map(o => ({ id: o.id, n: (N.id === 'pais' && o.nPais || o.n).replace('{zona}', zona(x)), c: o.c ? r2(o.c * lim(x.k / n / .2, .5, 1.5)) : 0, fx: o.fx, demora: o.demora || 0, compromiso: !!o.compromiso,
        ok: !o.compromiso || !x.deb && plazo(s) < turnos(s), no: x.deb ? 'Ya les debes una obra.' : 'No queda mandato para cumplirlo.' }));
      const o = !si && op.find(o => o.id === tratos[i] && o.ok); if (o) { costo += o.c; demora += o.demora; }
      if (si || o) favor += x.k;
      return { i, n: nomB(s, x), k: x.k, z: x.z, quiere: d.quiere.replace('{zona}', zona(x)), tema: tema(x), aliada: al, si, por, cerrado, op, trato: o || null, deb: x.deb };
    });
    const hacen = Math.floor(n / 2) + 1; return { n, hacen, favor, falta: Math.max(0, hacen - favor), pasa: favor >= hacen, lista, b, costo: r2(costo), demora };
  }
  function obrasEn(s, z) {
    const sal = []; const usados = ocupados(s);
    for (const o of nivel(s).obras) {
      if (o.zonas && !o.zonas.includes(z)) continue;
      const L = (lugares[nivel(s).fuente] || {})[z] || {}, a = (L[o.sitio] || L.sitio || L.via || L.parque || []);
      if (s.obras.some(x => x.id === o.id && x.z === z)) continue;
      const l = a.find(x => !usados.includes(x[0]) && !sal.some(y => y.lugar === x[0])) || a[0]; if (!l) continue;
      sal.push({ id: o.id, n: o.n, dim: o.dim, d: o.d, lugar: l[0], pos: l[1],
        modos: [{ id: 'licitacion', c: o.c, vota: o.c >= VOTA_DESDE, turnos: Math.ceil(R.mesesObra / mt(s)) }, { id: 'directa', c: o.c * 1.1, vota: o.c >= VOTA_DESDE, turnos: Math.ceil(R.mesesObra / 2 / mt(s)), r: 13 }] });
    }
    return sal;
  }
  function construye(s, z, id, modo, tratos = {}) {
    const o = obrasEn(s, z).find(x => x.id === id), m = o && o.modos.find(x => x.id === modo);
    if (!m || s.libres < 1) return null; const v = m.vota ? votos(s, { z, dim: o.dim, directa: modo === 'directa' }, tratos) : null, costo = m.c + (v ? v.costo : 0);
    if (costo > s.p || v && !v.pasa) return null; s.libres--;
    s.p -= costo; s.m.sale += costo; if (modo === 'directa') s.m.directas++; if (m.r) s.r = lim(s.r + m.r);
    s.obras.push({ uid: ++s.uid, id, z, n: o.n, dim: o.dim, d: o.d, lugar: o.lugar, pos: o.pos, falta: m.turnos + (v ? v.demora : 0), modo, lista: false, tot: m.turnos + (v ? v.demora : 0), cede: v && (v.b.find(y => y.trato && y.trato.id === 'foto') || {}).n || null });
    for (const b of s.cj.b) if (b.deb && b.deb.z === z) { b.deb = null; b.an = Math.min(1, b.an + 1); }
    if (v) { s.m.vot = (s.m.vot || 0) + 1; for (const y of v.b) if (y.trato) { aplica(s, y.trato.fx + ' c+1', y.z); if (y.trato.compromiso) s.cj.b[y.i].deb = { z: y.z, t: plazo(s) }; } }
    aplica(s, 'a+3', z); return { ok: true, p: 1, x: 0, v, txt: art(`${v ? `Aprobado con ${v.favor} de ${v.n} votos. ` : ''}Empieza la obra en ${o.lugar}.`), costo, fx: resumen(s, 'a+3' + (m.r ? ' r+13' : ''), o.dim) };
  }

  // ---------- bandeja de mensajes e inauguraciones ----------
  // Cada obra terminada manda una invitación. Vale hasta el final del periodo siguiente, no gasta agenda y suma aprobación en la zona.
  const FIESTA = 'a+3';
  function mensaje(s, x) { s.buzon.unshift({ uid: ++s.uid, turno: s.t + 1, visto: false, ...x, a: art(x.a), t: art(x.t) }); if (s.buzon.length > 20) s.buzon.length = 20; }
  function invita(s, o) {
    const z = zdef(s, o.z).n;
    if (o.cede) return mensaje(s, { tipo: 'aviso', de: o.cede, a: `Ya inauguramos: ${o.n.toLowerCase()}`, t: `Cortamos la cinta en ${o.lugar}, como acordamos. Gracias por cumplir el trato.` });
    mensaje(s, { tipo: 'inaugura', obra: o.uid, hecho: null, de: `Vecinos de ${z}`, a: `Terminó la obra: ${o.n.toLowerCase()}`, t: `La obra en ${o.lugar} está lista. Queremos que vengas a cortar la cinta. Habrá banda de músicos y pica pica.` });
  }
  function inaugura(s, uid) {
    const x = s.buzon.find(x => x.uid === uid), o = x && s.obras.find(o => o.uid === x.obra); if (!o || x.hecho || s.fase !== 'gestion') return null;
    x.hecho = 'hecha'; o.fiesta = true; s.m.fiestas = (s.m.fiestas || 0) + 1; aplica(s, FIESTA, o.z); return { obra: o, fx: resumen(s, FIESTA, 0) };
  }
  // Porcentaje de avance. Empieza en 10% (trazo y permisos) y sube al cerrar cada periodo.
  const ETAPAS = [[100, 'Terminada'], [70, 'Acabados'], [40, 'Estructura'], [0, 'Trazo y excavación']];
  function avance(o) { const tot = Math.max(o.tot || 0, o.falta, 1), p = o.lista ? 100 : Math.round(10 + 90 * (tot - o.falta) / tot); return { p, etapa: ETAPAS.find(x => p >= x[0])[1] }; }

  function termina(s) {
    if (!s.dec.hecha) return null;
    const m = mt(s), n = [], antes = aprob(s), N = nivel(s);
    for (const x of s.buzon) if (x.tipo === 'inaugura' && !x.hecho && x.turno < s.t) x.hecho = 'vencida';
    for (const p of s.prob) if (!p.hecho) { aplica(s, defP(s, p).no, p.z, p.dim); s.m.olvido++; anota(s, 'No atender: ' + baja(defP(s, p).n), peso(defP(s, p).no), p.lugar); n.push({ m: 1, z: p.z, t: `Nadie atendió: ${defP(s, p).n.toLowerCase()} en ${p.lugar}.` }); }
    if (s.inc && s.inc.visto && !s.inc.hecho) { aplica(s, defA(s).no, s.inc.z, 2); n.push({ m: 1, z: s.inc.z, t: `Nadie atendió el accidente en ${s.inc.lugar}.` }); }
    N.planes.forEach(([, d], i) => { for (const z of s.zonas) for (const k of d) z.q[k] = lim(z.q[k] + R.efectoPlan[s.plan[i]] * m * (.75 + z.q[k] / 200 * (s.plan[i] < 2 ? 1 : -1) + .25)); });
    for (const o of s.obras) if (!o.lista) {
      if (o.modo === 'licitacion' && o.falta === 1 && !o.atraso && azar(s) < R.atraso * (s.perfil === 'tecnico' ? .25 : 1)) { o.atraso = true; mensaje(s, { tipo: 'aviso', de: 'Gerencia de Obras', a: `Se atrasa: ${o.n.toLowerCase()}`, t: `La obra en ${o.lugar} necesita un periodo más. El presupuesto no cambia.` }); n.push({ m: 1, z: o.z, t: `Se atrasa la obra en ${o.lugar}.` }); continue; }
      if (--o.falta <= 0) { o.lista = true; s.hechas++; aplica(s, `q+${o.d} a+9 h+1`, o.z, o.dim); anota(s, o.n, o.d * .4 + 8, o.lugar); invita(s, o); n.push({ m: 0, z: o.z, t: `Obra entregada en ${o.lugar}: ${o.n.toLowerCase()}.` }); }
    }
    for (const b of s.cj.b) if (b.deb && s.t >= b.deb.t) { b.deb = null; b.an -= 2; aplica(s, 'c-6 h-2'); anota(s, `Romper un compromiso con ${nomB(s, b)}`, -5); n.push({ m: 1, z: b.z, t: `${nomB(s, b)}: no hiciste la obra que prometiste en ${zdef(s, b.z).n}.` }); }
    const gasto = s.plan.reduce((a, x) => a + R.costoPlan[x], 0), neto = (s.ing - gasto) * m; s.p += neto; s.m.entra += s.ing * m; s.m.sale += gasto * m;
    if (s.p < 0) { s.p = 0; aplica(s, 'A-6 c-5'); n.push({ m: 1, t: 'No alcanzó para pagar planillas. Hay protestas frente a tu oficina.' }); }
    for (const z of s.zonas) { const c = calidad(s, z), k = 1 - Math.pow(1 - R.ritmoAprob, m); z.a = lim(z.a + (c + 4 - z.a) * k - R.desgaste * m / 2); }
    s.r = lim(s.r - .25 * m); s.con = lim(s.con + (aprob(s) - 45) * .012 * m);
    s.m.h.push([r1(aprob(s)), r2(s.p)]);
    if (s.r >= 100) return fin(s, 'fiscalia', n);
    if (s.r > 55 && azar(s) < (s.r - 55) / 100) { aplica(s, 'A-7 h-8 r-8'); n.push({ m: 1, t: 'La Fiscalía abre una investigación por tus contratos.' }); }
    if (s.con < 15 && azar(s) < .4) return fin(s, 'vacancia', n);
    if (s.con < 25) n.push({ m: 1, t: `${N.consejo}: ya hablan de sacarte del cargo.` });
    n.forEach(x => x.t = art(x.t)); s.noticias = n; const res = { n, neto, dif: aprob(s) - antes };
    s.t++;
    if (s.t >= turnos(s)) { balance(s); return res; }
    s.libres = topeObras(s); problemasNuevos(s); decisionNueva(s); accidenteNuevo(s); return res;
  }
  function registra(s, final) {
    const f = nivel(s), z = s.promesa && zest(s, s.promesa.z), cump = z ? z.q[s.promesa.dim] >= s.promesa.meta : null;
    const o = s.obras.filter(o => o.lista).sort((a, b) => b.d - a.d)[0];
    const x = { ni: s.ni, cargo: genero(s, f.cargo), corto: f.corto, de: f.inicio[0], a: fecha(s).anio - (fecha(s).k ? 0 : 1), aprob: Math.round(aprob(s)), obras: s.hechas, resueltos: s.resueltos, promesa: s.promesa && s.promesa.n, cumplida: cump, obra: o && art(`${o.n.toLowerCase()} en ${o.lugar}`), final, voto: s.votoGanado || null };
    x.a = Math.max(x.a, x.de); const w = s.m;
    x.m = { ...w, entra: r2(w.entra), sale: r2(w.sale), q1: [0, 1, 2, 3].map(i => Math.round(media(s, i))), z: s.zonas.map(z => [z.id, Math.round(z.a)]), obras: s.obras.filter(o => o.lista).map(o => [o.n, o.lugar, o.pos]), r: Math.round(s.r), con: Math.round(s.con), ultimo: periodos(s, w.h.length - 1) };
    s.tray.push(x); return x;
  }
  function fin(s, motivo, n) { registra(s, motivo); s.noticias = n || []; s.fase = 'fin'; s.motivo = motivo; s.h = lim(s.h - 15); return { n: n || [], fin: motivo }; }
  function balance(s) {
    const x = registra(s, 'completo');
    s.h = lim(s.h + (x.cumplida ? 8 : -9) + (x.aprob - 50) * .35 + Math.min(6, s.hechas));
    s.puede = s.ni < C.NIVELES.length - 1 && x.aprob >= 45 && s.h >= 30; s.fase = 'balance';
    if (s.ni === C.NIVELES.length - 1) { s.fase = 'fin'; s.motivo = 'legado'; }
  }
  function retira(s) { s.fase = 'fin'; s.motivo = s.puede ? 'retiro' : 'sin_partido'; }

  function campana(s) {
    const x = s.tray[s.tray.length - 1]; s.fase = 'campana'; s.paso = 0; s.votos = 0;
    s.base = 33 + (x.aprob - 54) * .55 + (s.h - 50) * .12 - Math.max(0, s.r - 25) * .12 - s.ni * 4;
    s.opProm = opcionesPromesa(s, s.ni + 1);
    const hs = s.r > 40 ? 'riesgo' : x.cumplida === false && azar(s) < .8 ? 'rota' : x.obra ? 'obra' : null;
    const c = C.campana.map(e => e.id).sort(() => azar(s) - .5);
    s.camp = hs ? ['h:' + hs, c[0]] : [c[0], c[1]];
  }
  function eventoCampana(s) {
    const id = s.camp[s.paso - 1], x = s.tray[s.tray.length - 1];
    const e = id.startsWith('h:') ? C.historial[id.slice(2)] : C.campana.find(e => e.id === id);
    return { ...e, t: pon(s, e.t, { antes: x.corto, promesa: x.promesa || '', obra: x.obra || '' }) };
  }
  function prometeCampana(s, i) { s.nuevaProm = s.opProm[i]; s.votos += 3; s.paso = 1; }
  function juegaCampana(s, i) { const r = tira(s, eventoCampana(s).op[i], null, 0, true); s.paso++; if (s.paso > s.camp.length) s.fase = 'eleccion'; return r; }
  const intencion = s => lim(s.base + s.votos, 12, 82);
  function eleccion(s) {
    const N = C.NIVELES[s.ni + 1], T = lim(intencion(s) + (azar(s) + azar(s) - 1) * 5, 10, 85), m = [];
    for (const z of N.zonas) for (const n of z.m || [z.id]) m.push({ n, z: z.id, w: z.pop / (z.m || [1]).length, v: T + (azar(s) - .5) * 26 + (z.id === s.nuevaProm.z ? 6 : 0) + (s.ni === 0 && n === nivel(s).corto ? 14 : 0) });
    const W = m.reduce((a, x) => a + x.w, 0), M = m.reduce((a, x) => a + x.w * x.v, 0) / W;
    for (const x of m) x.v = lim(x.v + T - M, 4, 96);
    const t = m.reduce((a, x) => a + x.w * x.v, 0) / W; for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(azar(s) * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; }
    s.elec = { m, t, gana: t > 50 }; return s.elec;
  }
  function trasEleccion(s) {
    if (!s.elec.gana) { s.fase = 'fin'; s.motivo = 'derrota'; s.elec = null; return; }
    const t = s.elec.t; s.votoGanado = Math.round(t * 10) / 10; s.r *= .7; s.promesa = s.nuevaProm; s.elec = null; abreNivel(s, s.ni + 1, 52 + (t - 50) * .8);
  }
  g.MOTOR = { inaugura, avance, FIESTA, genero, votos, plazo, cargoDe, MODOS, R, lugares, nuevo, empieza, atiende, atiendeAccidente, defA, decide, obrasEn, construye, termina, retira, campana, eventoCampana, prometeCampana, juegaCampana, eleccion, trasEleccion, intencion, aprob, media, calidad, nivel, turnos, mt, periodo, fecha, soles, resumen, topeObras, migra, foto, cambios, prob, zdef, zest, defP, defD, pon };
})(globalThis);
