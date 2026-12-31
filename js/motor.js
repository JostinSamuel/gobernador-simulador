// Reglas del juego. No toca la pantalla ni el mapa: recibe un estado (JSON simple), lo cambia y devuelve lo que pasó.
// Todo lo que avanza con el tiempo está calculado POR MES, así que un turno puede durar 1, 6 o 12 meses.
(function (g) {
  const C = g.CONTENIDO, RV = g.RIVALES, G = g.GERENTES, I = g.INGRESOS, K = g.CRISIS, Q = g.QUIEBRA, O = g.OSCURO;
  const MODOS = {
    rapida: { n: 'Carrera rápida', meses: { distrito: 6, lima: 12, pais: 12 }, obras: { 6: 3, 12: 6 }, problemas: { 6: 3, 12: 4 }, listo: true },
    // Mes a mes, con reglas propias (gestion.js y altos.js)
    detallada: { n: 'Gestión detallada', meses: { distrito: 1, lima: 1, pais: 1 }, obras: { 1: 1, 12: 6 }, problemas: { 1: 3, 12: 4 }, listo: true }
  };
  // `problemas` llena la agenda (se pueden atender todos). `obras` es el máximo de obras que se inician por turno, sumando todas las zonas.
  const R = { ingreso: 2.1, costoPlan: [.15, .4, .75], efectoPlan: [-1.3, -.25, .65], ritmoAprob: .045, desgaste: .45, mesesObra: 9, exige: [.02, .14, .18], flojo: 50 };
  const lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DT = g.DETALLE, GD = g.GESTION({ get porCobrar() { return porCobrar; }, get servicios() { return servicios; }, get fijo() { return fijo; }, get turnos() { return turnos; }, get cumpleTratos() { return cumpleTratos; }, get defP() { return defP; }, get atiende() { return atiende; }, get obrasEn() { return obrasEn; }, aprob: s => aprob(s), armaConcejo: s => armaConcejo(s),
    R, lim, r2: x => Math.round(x * 100) / 100, aplica: (...a) => aplica(...a), mira: (...a) => mira(...a), mensaje: (...a) => mensaje(...a), azar: s => azar(s), elige: (s, a) => elige(s, a), zest: (s, z) => zest(s, z), zdef: (s, z) => zdef(s, z), nivel: s => nivel(s), media: (s, i) => media(s, i), tira: (...a) => tira(...a), votos: (...a) => votos(...a), causas: (...a) => causas(...a), areaDe: (s, d) => areaDe(s, d), peso: fx => peso(fx), leer: fx => leer(fx) });
  const lugares = {};               // lugares[fuente][zona][tipo] = [[nombre, [lon, lat]], ...]

  function azar(s) { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = Math.imul(s.rng ^ s.rng >>> 15, 1 | s.rng); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const elige = (s, a) => a[Math.floor(azar(s) * a.length)];
  // El primer cargo depende del distrito elegido; los demás son iguales para todos
  const cargoDe = (s, ni) => ni ? C.NIVELES[ni] : C.DISTRITOS.find(d => d.fuente === s.dist) || C.DISTRITOS[0];
  const nivel = s => cargoDe(s, s.ni);
  // Nombre del cargo según lo que se eligió en la juramentación (s.gen: 'm' o 'h')
  const genero = (s, t) => s.gen === 'm' ? t.replace('Alcalde', 'Alcaldesa').replace('alcalde', 'alcaldesa').replace('Presidente', 'Presidenta').replace('presidente', 'presidenta') : t;
  const mt = s => s.anual ? 12 : MODOS[s.modo].meses[nivel(s).id];          // anual: partidas detalladas guardadas cuando Lima y la presidencia iban por años
  const turnos = s => nivel(s).anios * 12 / mt(s);
  const topeObras = s => MODOS[s.modo].obras[mt(s)];
// Partidas guardadas con versiones anteriores. v2 tenía un cargo intermedio, Región Lima, entre Lima y la presidencia.
  function migra(s) {
    if (!s.dist) s.dist = 'chorrillos';
    if (s.modo === 'detallada' && s.ni && s.zonas && !s.gd && s.anual == null) s.anual = true;
    if (!s.osc) s.osc = oscuroNuevo();          // partidas de antes del lado oscuro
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
    if (s.zonas && s.inv == null) s.inv = s.obras.length * 2;
    if (!s.riv && s.fase !== 'promesa' && s.fase !== 'fin') creaRival(s);
    if (s.zonas && !s.ger) { s.ger = [null, null, null]; s.tope = s.plan.slice(); }          // partidas de antes de los gerentes: se eligen al volver
    if (s.zonas && !s.cob) abreIngresos(s);
    if (s.zonas && !s.kt) { abreCrisis(s); planeaCrisis(s); }
    if (s.zonas && s.deuda == null) { abreDeuda(s); s.g0 = propio(s); if (s.fase === 'gestion') { const k = R.ingreso / 1.95; s.ing *= k; for (const f in s.fu) s.fu[f] *= k; } }          // partidas de antes de las deudas: reciben el mismo aumento de ingresos que las nuevas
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
    if (m === 1) return f.mes[0].toUpperCase() + f.mes.slice(1) + ' de ' + f.anio; if (m === 6) return (f.k < 6 ? 'Primer' : 'Segundo') + ' semestre de ' + f.anio;
    return 'Año ' + (t + 1) + ' de ' + nivel(s).anios + (f.k ? '' : ' · ' + f.anio);
  }
  // Etiqueta corta de cada turno jugado, para las gráficas
  const periodos = (s, n) => Array.from({ length: n }, (_, t) => { const f = fecha(s, t); return mt(s) === 12 ? String(f.anio) : mt(s) === 6 ? `${f.k < 6 ? '1.er' : '2.º'} sem. ${f.anio}` : `${f.mes} ${f.anio}`; });
  const soles = (s, u) => { const v = u * nivel(s).escala, a = Math.abs(v), S = v < 0 ? '-' : ''; return v && a < .1 ? `${S}S/ ${Math.round(a * 1000)} mil` : a >= 1000 ? `${S}S/ ${(a / 1000).toFixed(1)} mil M` : `${S}S/ ${a >= 20 ? Math.round(a) : a.toFixed(1)} M`; };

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
      if (e.k === '$') { s.p += e.n; if (s.p < 0) { if (s.fase === 'gestion' && s.deuda != null) s.deuda = r2(s.deuda - s.p); s.p = 0; } }          // lo que no puedes pagar queda como deuda
      if (e.k === 'i') s.ing = Math.max(.6, s.ing + e.n);
      if (e.k === 'v') s.votos += e.n;
      if (e.k === 'm') s.mocion = s.jaque = true;
      if (e.k === 'w' && s.rev) s.rev.w += e.n;
      if (e.k === 'f' && s.riv) s.riv.f = lim(s.riv.f + e.n, 5, 95);
      des.push(e);
    }
    return des;
  }
  // Lo que pasa una vez por cierre pesa menos cuando el cierre es mensual
  const suave = (s, fx, k) => mt(s) === 1 ? GD.fxK(fx, k) : fx;
  // ---------- libro de causas ----------
  // Mientras se cierra un periodo, anota cuánto movió cada cosa a cada indicador. `libro` es null fuera del cierre.
  let libro = null;
  const pesa = s => ({ t: s.osc.pr, n: s.osc.din, p: s.p, d: s.deuda || 0, ing: s.ing, a: aprob(s), con: s.con, r: s.r, h: s.h, f: s.riv ? s.riv.f : 0 });
  function mira(s, causa, fn) {
    if (!libro) return fn(); const x = pesa(s), v = fn(), y = pesa(s);
    for (const k in x) if (Math.abs(y[k] - x[k]) > 1e-6) { const l = libro[k] = libro[k] || [], o = l.find(o => o.n === causa); if (o) o.d += y[k] - x[k]; else l.push({ n: causa, d: y[k] - x[k] }); }
    return v;
  }
  const NOM = { A: 'Aprobación', a: 'Aprobación en la zona', c: 'Apoyo político', r: 'Riesgo legal', h: 'Reputación', $: 'Presupuesto', i: 'Ingresos', v: 'Votos', f: 'Fuerza de tu rival', w: 'Votos para revocarte', d: 'Deuda', m: 'Moción para sacarte del cargo' };
  // Resumen de efectos para mostrar: [{n:'Presupuesto', txt:'+S/ 2.2 M', bueno:true}]
  function resumen(s, fx, dim) {
    return leer(fx).map(e => {
      const n = e.k === 'q' ? nivel(s).temas[dim] : e.k === 'z' ? nivel(s).temas[e.i] : e.k === 'Z' ? nivel(s).temas[e.i] + ' en todas las zonas' : e.k === 'c' ? nivel(s).consejo : NOM[e.k];
      const sig = e.n > 0 ? '+' : '-', a = Math.abs(e.n);
      return { n, k: e.k, sube: e.n > 0, bueno: 'rfwm'.includes(e.k) ? e.n < 0 : e.n > 0, txt: e.k === 'm' ? 'sí' : e.k === '$' ? sig + soles(s, a) : e.k === 'i' ? sig + soles(s, a) + ' al mes' : sig + a };
    });
  }

  // Foto de los indicadores y comparación entre dos momentos, para mostrar cuánto cambió cada uno
  const foto = s => ({ t: s.osc.pr, n: s.osc.din, p: s.p, d: s.deuda || 0, ing: s.ing, a: s.zonas ? aprob(s) : 0, con: s.con, r: s.r, h: s.h, f: s.riv ? s.riv.f : null, w: s.fase === 'gestion' && s.rev && s.rev.fase === 'consulta' ? votoSi(s) : null, v: ['campana', 'debate', 'eleccion'].includes(s.fase) ? intencion(s) : null, z: s.zonas ? s.zonas.map(z => ({ id: z.id, a: z.a, q: z.q.slice() })) : [] });
  function cambios(s, x, y) {
    const l = [], N = nivel(s), W = N.zonas.map(z => z.pop), sum = W.reduce((a, b) => a + b, 0);
    const pon = (k, n, de, a, min = .05, extra) => { if (de != null && a != null && Math.abs(a - de) >= min) l.push({ k, n, de, a, dif: a - de, bueno: 'rfwdt'.includes(k) ? a < de : a > de, ...extra }); };
    pon('p', 'Presupuesto', x.p, y.p, .001); pon('d', 'Deuda', x.d, y.d, .001); pon('ing', 'Ingreso mensual', x.ing, y.ing, .001); pon('v', 'Intención de voto', x.v, y.v); pon('a', 'Aprobación', x.a, y.a);
    const zonal = (k, n, f) => {
      const c = y.z.map((z, i) => [i, f(x.z[i]), f(z)]).filter(c => Math.abs(c[2] - c[1]) >= .05);
      if (c.length === 1) pon(k, `${n} en ${N.zonas[c[0][0]].n}`, c[0][1], c[0][2], .05, { z: N.zonas[c[0][0]].id });
      else if (c.length > 1 && k !== 'za') { const m = F => F.z.reduce((a, z, i) => a + f(z) * W[i], 0) / sum; pon(k, `${n}, promedio`, m(x), m(y)); }
    };
    if (x.z.length === y.z.length) { zonal('za', 'Aprobación', z => z.a); N.temas.forEach((t, i) => zonal('q', t, z => z.q[i])); }
    pon('con', N.consejo, x.con, y.con, .5); pon('r', 'Riesgo legal', x.r, y.r, .5); pon('h', 'Reputación', x.h, y.h, .5); pon('f', 'Fuerza de tu rival', x.f, y.f, .5); pon('w', 'Votos para revocarte', x.w, y.w, .5); pon('n', 'Dinero escondido', x.n, y.n, .001); pon('t', 'Pruebas en tu contra', x.t, y.t, .5); return l;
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
  // La gestión detallada suma reclamos y decisiones propias en Lima y en la presidencia (cargos.js)
  const reclamosDe = s => s.gd ? nivel(s).problemas.concat(GD.X(s).PROBLEMAS) : nivel(s).problemas, decisionesDe = s => s.gd ? nivel(s).decisiones.concat(GD.X(s).DECISIONES) : nivel(s).decisiones;
  const pon = (s, t, x) => art(t.replace('{lugar}', x.lugar || '').replace('{zona}', x.z ? zdef(s, x.z).n : '').replace('{antes}', x.antes || '').replace('{promesa}', x.promesa || '').replace('{obra}', x.obra || ''));

  function problemasNuevos(s) {
    const N = nivel(s), q = MODOS[s.modo].problemas[mt(s)];
    const viejos = GD.on(s) ? s.recien.slice(-6) : []; s.prob = [];
    // Lo que se dejó sin atender vuelve crecido y ocupa el lugar de un problema nuevo
    for (const x of (s.crece || []).slice(0, Math.min(RECLAMOS.TOPE, q - 1))) s.prob.push({ ...x, uid: ++s.uid, hecho: false });
    s.crece = [];
    for (let k = s.prob.length; k < q; k++) {
      let mejor = null;
      for (let j = 0; j < 14; j++) {                      // muestreo: zonas peores tienen más problemas
        const p = elige(s, reclamosDe(s)); if (s.prob.some(x => x.id === p.id) || s.recien.includes(p.id) && j < 9) continue;
        const z = elige(s, N.zonas.filter(z => (!p.zonas || p.zonas.includes(z.id)) && (!p.sitio || ((lugares[N.fuente][z.id] || {})[p.sitio] || []).length)));
        if (s.prob.some(x => x.z === z.id)) continue;
        const v = zest(s, z.id).q[p.dim] - Math.log(z.pop + 5) * 3 + azar(s) * 30 - (p.local ? 8 : 0);
        if (!mejor || v < mejor.v) mejor = { v, p, z: z.id };
      }
      if (!mejor) continue;
      const L = sitio(s, mejor.z, mejor.p.sitio || 'sitio', ocupados(s));
      s.prob.push({ uid: ++s.uid, id: mejor.p.id, z: mejor.z, dim: mejor.p.dim, lugar: L ? L[0] : zdef(s, mejor.z).n, pos: L ? L[1] : null, hecho: false });
    }
    s.recien = viejos.concat(s.prob.map(p => p.id));
  }
  // Un accidente posible por turno. Es más probable cuanto peor están las pistas. `visto` lo activa la pantalla al mostrarlo.
  function accidenteNuevo(s) {
    const N = nivel(s); s.inc = null; if (!N.accidentes || azar(s) > (.85 - media(s, 2) / 100) * (mt(s) === 1 ? .35 : 1)) return;
    let z = null; for (let i = 0; i < 3; i++) { const y = elige(s, s.zonas); if (!z || y.q[2] < z.q[2]) z = y; }
    const L = sitio(s, z.id, 'via', ocupados(s)); if (L) s.inc = { id: elige(s, N.accidentes).id, z: z.id, dim: 2, lugar: L[0], pos: L[1], visto: false, hecho: false };
  }
  const defA = s => { const d = nivel(s).accidentes.find(x => x.id === s.inc.id); return GD.on(s) ? GD.achica(d, DT.ACC) : d; };
  function atiendeAccidente(s, i) { const o = defA(s).op[i]; if (!s.inc || s.inc.hecho || o[1] > s.p) return null; s.inc.hecho = true; return tira(s, o, s.inc.z, 2, false, s.inc.lugar); }
  function decisionNueva(s) {
    if (GD.on(s) && !GD.hayDecision(s)) { s.dec = { id: null, z: s.zonas[0].id, hecha: true, nada: true }; return; }
    const L = decisionesDe(s).filter(d => d.id !== 'vacancia' || !(GD.on(s) && GD.sinDiputados(s))); let d = L.find(d => d.turno === s.t && !s.usadas.includes(d.id));
    if (!d) { let a = L.filter(d => d.turno == null && !s.usadas.includes(d.id)); const l = a.filter(d => d.local); if (l.length && azar(s) < .6) a = l; if (!a.length) a = L.filter(d => d.turno == null); d = elige(s, a); }
    s.usadas.push(d.id);
    const peor = s.zonas.slice().sort((a, b) => a.a - b.a)[0].id;
    s.dec = { id: d.id, z: peor, hecha: false };
  }
  // Memoria del mandato, para el resumen final: popularidad y presupuesto por turno, dinero que entró y salió, aciertos y desaciertos
  function abreMemoria(s) { s.m = { h: [[r1(aprob(s)), r2(s.p)]], entra: 0, sale: 0, bien: 0, total: 0, nota: [], olvido: 0, directas: 0, por: {}, q0: [0, 1, 2, 3].map(i => Math.round(media(s, i))), c0: s.zonas.map(z => [z.id, Math.round(calidad(s, z))]) }; }
  const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
  // Cuánto ayudó o dañó algo, sumando sus efectos con un peso por indicador
  const PESO = { q: .4, z: .4, Z: 2, a: .8, A: 4, c: .4, r: -.7, h: 1.4, $: 2.5, i: 25, v: 0, f: -.3, w: -.4, m: -6 };
  const baja = t => t[0].toLowerCase() + t.slice(1);
  const peso = fx => leer(fx).reduce((t, e) => t + e.n * PESO[e.k], 0);
  function anota(s, t, w, lugar) { if (Math.abs(w) < 1) return; s.m.nota.push([art(t), r1(w), lugar || '']); s.m.nota.sort((a, b) => b[1] - a[1]); if (s.m.nota.length > 12) s.m.nota.splice(6, s.m.nota.length - 12); }
  function abreNivel(s, ni, base) {
    const deE = nivel(s).escala, deM = mt(s); s.ni = ni; if (s.anual) s.anual = false; const N = nivel(s); mudaOscuro(s, deE / N.escala, deM / mt(s));
    s.t = 0; s.usadas = []; s.recien = []; s.crece = []; s.obras = []; s.prob = []; s.plan = [1, 1, 1]; s.tope = [1, 1, 1]; s.ger = [null, null, null]; s.cand = null; s.noticias = [];
    s.gd = null; s.zonas = N.zonas.map(z => ({ id: z.id, q: z.q.slice(), a: 0 }));
    for (const z of s.zonas) z.a = lim(calidad(s, z) * .55 + base * .45 + (azar(s) - .5) * 6);
    s.ing = R.ingreso * (s.perfil === 'empresario' ? 1.08 : 1) * (s.modo === 'detallada' && DT.NIV[ni].INGRESO || 1); abreIngresos(s); abreDeuda(s); s.p = mt(s) > 6 ? 11 : 8;
    s.con = lim(46 + azar(s) * 10); s.votos = 0; s.fase = 'gestion'; s.hechas = 0; s.resueltos = 0;
    s.libres = topeObras(s); s.inv = 0; s.rev = null; s.mocion = s.jaque = false; s.fis = false; abreCrisis(s); s.jura = true; s.buzon = [];      // falta la juramentación
    if (!s.riv) creaRival(s); s.riv.f = 36 + ni * 4; s.crit = null; if (ni) s.riv.ganadas++;
    mensaje(s, { tipo: 'aviso', de: s.riv.n, a: ni ? 'Otra vez ganaste tú' : 'Hoy ganaste tú', t: ni ? 'Felicitaciones, supongo. Voy a estar mirando desde el primer día.' : 'Voy a seguir cada cosa que hagas, y también cada cosa que no hagas. Nos vemos en la próxima elección.' });
    armaConcejo(s); abreMemoria(s); if (s.modo === 'detallada') GD.abre(s); problemasNuevos(s); decisionNueva(s); accidenteNuevo(s);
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
    const s = { v: 3, seed, rng: seed | 0, modo, dist, nombre, perfil, uid: 0, h: 50, r: perfil === 'empresario' ? 12 : 4, tray: [], promesa: null, fase: 'promesa', ni: 0, osc: oscuroNuevo() };
    s.opProm = opcionesPromesa(s, 0); return s;
  }
  function empieza(s, i) { s.promesa = s.opProm[i]; abreNivel(s, 0, s.perfil === 'dirigente' ? 66 : 54); const z = zest(s, s.promesa.z); z.a = lim(z.a + 8); }

  // ---------- de qué depende cada resultado ----------
  // Cada opción tiene marcas (causas.js) y una facilidad. Aquí se comparan con lo que tienes hoy. No hay sorteo, salvo en `x`.
  const areaDe = (s, dim) => nivel(s).planes.findIndex(([, d]) => d.includes(dim));
  const GASTO = ['Mínimo', 'Normal', 'Fuerte'];
  function pide(s, k, o, dos, politica) {
    const d = .9 - lim(o[2] + (dos ? .12 : 0) + (politica && s.perfil === 'comunicador' ? .08 : 0) - R.exige[s.ni], .2, .95);          // 0 = fácil, .7 = casi imposible
    return k === 's' ? (d > .24 ? 2 : 1) : k === 'l' ? Math.max(4, Math.round(46 - d * 72)) : k === 'o' ? Math.max(1, Math.round(1 + d * 20)) : k === 'j' ? Math.round(30 + d * 60) : Math.round({ e: 46, v: 35, p: 36, h: 37 }[k] + d * { e: 60, v: 36, p: 42, h: 38 }[k]);
  }
  // Lista de lo que pide la opción. ok: si se cumple de verdad; ve: lo que sabe el jugador (null = en duda, porque aún no conoce bien a su gerente)
  function causas(s, o, z, dim, politica) {
    const m = (o.cau || '').split(' ').filter(Boolean), N = nivel(s), Z = z && !politica && zest(s, z);
    return m.map(t => {
      const k = t[0]; if (k === 'x') return { k, n: 'Nadie lo controla', hay: '', pide: Math.round(o[2] * 100), ok: null, ve: null };
      if (k === 'k') { const c = !!(s.tray[s.tray.length - 1] || {}).cumplida; return { k, n: 'Cumpliste tu última promesa', hay: c ? 'sí' : 'no', pide: '', ok: c, ve: c }; }
      if (k === 'g') { const y = s.cris && s.ger[s.cris.i], c = !!y && y.def !== 'mano'; return { k, n: y ? `${y.n} es inocente` : 'Es inocente', hay: c ? 'sí' : 'no', pide: '', ok: c, ve: y && y.sabe ? c : null }; }
      if (k === 'd') { const c = !!s.cris && s.cris.modo === 'licitacion'; return { k, n: 'La obra tuvo licitación', hay: c ? 'sí' : 'no', pide: '', ok: c, ve: c }; }
      const min = pide(s, k, o, m.length > 1, politica), i = 'es'.includes(k) ? areaDe(s, t[1] ? +t[1] : dim) : -1;
      if (k === 'e') {
        const y = s.ger[i]; if (!y) return { k, i, n: `Gerente de ${N.planes[i][0]}`, hay: 'nadie', pide: min, ok: false, ve: false };
        const c = Math.round(y.cap), [a, b] = rango(y); return { k, i, n: `${y.n}, ${N.planes[i][0]}`, hay: a === b ? c : `entre ${a} y ${b}`, pide: min, ok: c >= min, ve: a >= min ? true : b < min ? false : null };
      }
      const x = k === 's' ? s.tope[i] : k === 'v' ? (Z ? Z.a : aprob(s)) : k === 'p' ? s.con : k === 'h' ? s.h : k === 'l' ? s.r : k === 'j' ? ejecucion(s) : s.fase === 'gestion' ? s.hechas : (s.tray[s.tray.length - 1] || {}).obras || 0;
      const v = k === 'l' ? Math.ceil(x) : Math.floor(x + 1e-9), ok = k === 'l' ? v <= min : v >= min, pc = 'vpj'.includes(k) ? '%' : '';
      return { k, i, n: { s: `Gasto en ${i >= 0 ? N.planes[i][0] : ''}`, v: Z ? `Vecinos de ${zdef(s, z).n}` : 'Aprobación general', p: N.consejo, h: 'Tu reputación', l: 'Riesgo legal', j: 'Dinero para obras ejecutado', o: 'Obras entregadas' }[k], hay: k === 's' ? GASTO[v] : v + pc, pide: k === 's' ? GASTO[min] : min + pc, tope: k === 'l', ok, ve: ok };
    });
  }
  // 'si', 'no', 'duda' (no conoces bien a tu gerente) o 'suerte'
  function pinta(l) { return l.some(c => c.ve === false) ? 'no' : l.some(c => c.k === 'x') ? 'suerte' : l.some(c => c.ve === null) ? 'duda' : 'si'; }
  const FALLA = { e: 'le quedó grande a tu equipo', s: 'faltó gasto en el servicio', v: 'faltó apoyo de los vecinos', p: 'faltó apoyo político', h: 'faltó reputación', l: 'tu riesgo legal era alto', j: 'había pocas obras en marcha', o: 'tenías pocas obras que mostrar', k: 'no cumpliste tu promesa', g: 'el audio era verdadero', d: 'la obra se dio sin licitación', x: 'nadie lo controla' };
  function tira(s, o, z, dim, politica, lugar, titulo = o[0]) {
    const l = causas(s, o, z, dim, politica); for (const c of l) if (c.k === 'x') c.ok = azar(s) < o[2];
    const ok = l.every(c => c.ok), mal = l.find(c => !c.ok); s.p -= o[1];
    for (const c of l) if (c.k === 'e' && s.ger[c.i]) { const y = s.ger[c.i]; y.duda = Math.max(0, y.duda - 4); }          // trabajando juntos lo conoces mejor
    const fx = ok ? o[3] : o[4], antes = s.p; aplica(s, fx, z, dim);
    if (s.fase === 'gestion') {
      s.m.sale += o[1] + Math.max(0, antes - s.p); s.m.entra += Math.max(0, s.p - antes); anota(s, titulo, peso(fx), lugar);
      if (l.length) { s.m.total++; if (ok) s.m.bien++; else { s.m.por = s.m.por || {}; s.m.por[mal.k] = (s.m.por[mal.k] || 0) + 1; } }
    }
    return { ok, cau: l, txt: ok ? o[5] : o[6], costo: o[1], fx: resumen(s, fx, dim) };
  }

  // Cómo quedarían los indicadores al elegir una opción, sin tocar la partida. Usa el efecto que se muestra: el malo solo si ya se sabe que falta algo.
  function preve(s, o, z, dim, politica) {
    const v = pinta(causas(s, o, z, dim, politica)), x = { ...s, p: s.p - o[1], zonas: s.zonas.map(y => ({ ...y, q: y.q.slice() })), riv: s.riv && { ...s.riv }, rev: s.rev && { ...s.rev } };
    aplica(x, o[v === 'no' ? 4 : 3], z, dim); return { v, x };
  }

  // ---------- gerentes ----------
  const areaN = (s, i) => i === 3 ? s.ni === 2 ? 'el Consejo de Ministros' : 'la gerencia municipal' : nivel(s).planes[i][0], jefe = (s, i) => i === 3 ? s.gd && s.gd.gm : s.ger[i], ponJefe = (s, i, y) => { if (i === 3) s.gd.gm = y; else s.ger[i] = y; }, equipoDe = s => GD.on(s) ? [...s.ger, s.gd.gm] : s.ger;
  const rango = y => [Math.round(lim(y.cap + y.des - y.duda)), Math.round(lim(y.cap + y.des + y.duda))].map((v, i) => y.duda < 2 ? Math.round(y.cap) : v);
  const puesto = (s, gen) => s.ni === 2 ? gen === 'm' ? 'Ministra' : 'Ministro' : gen === 'm' ? 'Gerenta' : 'Gerente';
  const texto = (s, t, i, y) => t.replace('{area}', areaN(s, i)).replace('{quien}', y.n).replace(/([Ll])os regidores/, s.ni === 2 ? '$1os congresistas' : '$1os regidores');
  // Tres candidatos para el área i: técnico, de confianza y cuota de una bancada. Se guardan para que no cambien al volver a mirar.
  function candidatos(s, i) {
    if (s.cand && s.cand.i === i && s.cand.t === s.t) return s.cand.l;
    const usados = equipoDe(s).filter(Boolean).map(y => y.n), b = elige(s, s.cj.b.map((x, j) => j).filter(j => !equipoDe(s).some(y => y && y.b === j)));
    const l = G.TIPOS.map(T => {
      let n, gen; do { const p = elige(s, G.NOMBRES); n = p[0] + ' ' + elige(s, G.APELLIDOS); gen = p[1]; } while (usados.some(u => u.split(' ').some(x => n.split(' ').includes(x)))); usados.push(n);
      const cap = Math.round(T.cap[0] + azar(s) * (T.cap[1] - T.cap[0])), def = azar(s) < T.mal ? elige(s, Object.keys(G.DEFECTOS)) : null, vir = elige(s, T.virtud);
      return { n, gen, tipo: T.id, cap, duda: T.duda, des: Math.round((azar(s) - .5) * T.duda), vir, def: def === 'lento' && vir === 'orden' ? null : def, sabe: false, t: s.t, b: T.id === 'cuota' ? b : null };
    });
    s.cand = { i, t: s.t, l }; return l;
  }
  function nombra(s, i, j) {
    const y = candidatos(s, i)[j]; if (jefe(s, i) || !y) return null; const T = G.TIPOS.find(T => T.id === y.tipo);
    ponJefe(s, i, y); s.cand = null; aplica(s, T.fx); if (y.b != null) s.cj.b[y.b].an = Math.min(1, s.cj.b[y.b].an + 1); return y;
  }
  const falta = s => equipoDe(s).findIndex(y => !y);
  const nomT = (s, y) => G.TIPOS.find(T => T.id === y.tipo).n.replace('{bancada}', y.b != null ? nomB(s, s.cj.b[y.b]) : '');
  function informe(s, i) { const y = jefe(s, i); if (!y || y.sabe || s.p < G.INFORME) return null; s.p -= G.INFORME; s.m.sale += G.INFORME; y.sabe = true; y.duda = 0; return y; }
  // Despedir cuesta la liquidación. Si era cuota, su bancada se molesta.
  function despide(s, i) {
    const y = jefe(s, i); if (!y || y.t === s.t || s.p < G.SALIDA) return null; s.p -= G.SALIDA; s.m.sale += G.SALIDA;
    if (y.b != null) { aplica(s, 'c-6'); s.cj.b[y.b].an -= 1; } ponJefe(s, i, null); return y;
  }
  // Lo que hace el equipo al cerrar cada periodo
  function trabaja(s, n) {
    equipoDe(s).forEach((y, i) => {
      if (!y) return; const m = mt(s) / 6, V = G.VIRTUDES[y.vir], D = y.def && G.DEFECTOS[y.def], por = fx => leer(fx).map(e => `${e.k}${e.n > 0 ? '+' : ''}${r2(e.n * m)}`).join(' ');
      if (V.fx) mira(s, `${y.n}: ${baja(texto(s, V.n, i, y))}`, () => aplica(s, por(V.fx)));
      const visto = mt(s) === 1 ? s.t >= y.t + 5 : s.t > y.t; if (D && visto) {
        if (D.fx) mira(s, texto(s, D.c, i, y), () => aplica(s, por(D.fx)));
        if (!y.sabe) { y.sabe = true; n.push({ m: 1, t: `Descubriste un defecto de ${y.n}: ${baja(texto(s, D.n, i, y))}.` }); mensaje(s, { tipo: 'aviso', de: 'Tu secretaria general', a: `Un problema con ${y.n}`, t: texto(s, D.av, i, y) + ' Puedes cambiarlo en la sección Equipo.' }); }
      }
      if (!D && visto) y.sabe = true;
      y.cap = Math.min(92, y.cap + 1.5 * m); y.duda = Math.max(0, y.duda - 5 * Math.min(1, m));
    });
  }
  // Subir el gasto vale desde ya. Bajarlo rige desde el periodo siguiente, para que no se pueda subir, aprovechar y bajar.
  function gasta(s, i, v) { const era = s.plan[i]; s.plan[i] = v; s.tope[i] = Math.max(s.tope[i], v); if (GD.on(s) && era !== v) GD.alGastar(s, i, era, v); }
  const origen = (s, p) => reclamosDe(s).find(x => x.id === p.id);          // el reclamo tal como empezó
  const defP = (s, p) => { const d = RECLAMOS.def(origen(s, p), p, mt(s), s.t >= turnos(s) - 1); return GD.on(s) ? GD.achica(d, (GD.X(s).PROB || DT.PROB) * lim(s.zonas.length / 8, .5, 1)) : d; };
  // `equipo`: lo atiende un gerente y no gasta tu tiempo
  function atiende(s, uid, i, equipo) {
    const p = s.prob.find(x => x.uid === uid), o = defP(s, p).op[i], D = GD.on(s);
    if (p.hecho || o[1] > s.p || D && (o[1] > GD.resto(s, 'vec') + 1e-6 || !equipo && !GD.tieneHora(s) || GD.refrendo(s, o, areaDe(s, p.dim)))) return null;
    if (D) { s.gd.an.ev = r2(s.gd.an.ev + o[1]); if (!equipo) s.gd.hora++; }
    p.hecho = true; const r = tira(s, o, p.z, p.dim, false, p.lugar); p.ok = r.ok; if (o.acta) { p.firma = r.ok ? 1 : 2; r.vuelve = true; } else if (r.ok) s.resueltos++; return r;
  }
  const defD = s => { const d = decisionesDe(s).find(x => x.id === s.dec.id); return d && GD.on(s) ? GD.achica(d, DT.DEC) : d; };
  function decide(s, i) { const o = defD(s).op[i]; if (s.dec.hecha || o[1] > s.p || GD.refrendo(s, o, 3)) return null; s.dec.hecha = true; return tira(s, o, s.dec.z, 0, true, '', o[0].length < 18 ? `${defD(s).n}: ${baja(o[0])}` : o[0]); }

  // ---------- ingresos ----------
  // s.fu: cuánto da cada fuente al mes. s.cob: cobros del periodo (n cuántos, t dinero ya cobrado, x dinero extra de tus gestiones).
  // s.ges: gestiones hechas en el periodo. s.gu: último turno en que se usó cada una.
  function abreIngresos(s) {
    const N = nivel(s), F = I.FUENTES[N.id], p = I.REPARTO[N.id === 'distrito' ? I.GRUPO[N.fuente] || 'medio' : N.id];
    s.fu = Object.fromEntries(F.map(([id], i) => [id, s.ing * p[i] / 100])); s.cob = { n: 0, t: 0, x: 0 }; s.ges = 0; s.gu = {}; s.pred = -1;
  }
  const servicios = s => (s.tope.reduce((a, x) => a + R.costoPlan[x], 0) + GD.extra(s)) * mt(s), entra = s => s.ing * mt(s) * GD.entrada(s);          // lo que cuestan los servicios y lo que entra en el periodo
  // Fuentes de hoy, de mayor a menor. Lo que cambió el ingreso por otras decisiones va aparte.
  function fuentes(s) {
    const l = I.FUENTES[nivel(s).id].map(([id, n, t]) => ({ id, n, t, v: Math.max(0, s.fu[id]) })).sort((a, b) => b.v - a.v), d = s.ing - l.reduce((a, x) => a + x.v, 0);
    if (Math.abs(d) > .004) l.push({ id: 'dec', n: d > 0 ? 'Acuerdos que firmaste' : 'Rebajas y cuotas que aceptaste', t: 'Lo que tus otras decisiones le suman o le quitan al ingreso.', v: d }); return l;
  }
  // Por cada pendiente atendido entra una parte del ingreso del periodo. Es un adelanto: el total no cambia y siempre queda lo que cuestan los servicios.
  function cobra(s) {
    if (s.fase !== 'gestion' || !s.cob) return null; const hechos = s.prob.filter(p => p.hecho).length + (s.dec && s.dec.hecha && !s.dec.nada ? 1 : 0), L = I.COBROS[nivel(s).id]; let d = 0, k = 0;
    while (s.cob.n < hechos) { const x = Math.min(entra(s) * I.por[mt(s)], entra(s) - servicios(s) - s.cob.t); k = s.cob.n++; if (x > .02) { d += x; s.cob.t += x; } }
    if (!d) return null; s.p += d; s.m.entra += d; return { d, t: L[(k + s.t) % L.length] };
  }
  const porCobrar = s => Math.max(0, entra(s) - s.cob.t);
  const alCerrar = s => s.p + porCobrar(s) + metas(s).reduce((a, m) => a + (m.ok ? m.premio : 0), 0) - servicios(s) - fijo(s) - GD.pagos(s);          // con cuánto te quedarías si cierras ahora
  const gestiones = s => I.GESTIONES[nivel(s).id].map(x => { const u = s.gu[x.id], espera = u == null ? 0 : x.cada > 90 ? 99 : Math.max(0, u + x.cada * (mt(s) === 1 ? s.ni ? 9 : 6 : 1) - s.t); return { x, espera, libre: !espera && s.ges < topeGes(s) && GD.tieneHora(s) }; });
  const topeGes = s => I.tope[mt(s)];
  function gestiona(s, id, i) {
    const y = gestiones(s).find(y => y.x.id === id), o = y && y.x.op[i]; if (!y || !y.libre || s.fase !== 'gestion' || o[1] > s.p || GD.refrendo(s, o, 3)) return null;
    const p = s.p - o[1], ing = s.ing, r = tira(s, o, null, 0, true, '', o[0].length < 24 ? `${y.x.n}: ${baja(o[0])}` : o[0]);
    if (GD.on(s)) { s.gd.hora++; GD.ingresa(s, s.p - p); } s.ges++; s.gu[id] = s.t; s.fu[y.x.f] += s.ing - ing; s.cob.x += Math.max(0, s.p - p); if (r.ok && y.x.f === 'predial') s.pred = s.t; return r;
  }
  // Programa de Incentivos del MEF: premia a las municipalidades que cumplen metas. No existe para la presidencia.
  function metas(s) {
    if (s.ni === 2) return []; const f = s.prob.filter(p => !p.hecho).length, ej = ejecucion(s), premio = I.premio * mt(s) / 6;
    return [{ n: 'No dejar problemas sin atender', hay: f ? `te ${f === 1 ? 'falta 1' : `faltan ${f}`}` : 'cumplida', ok: !f, premio }, { n: `Ejecutar al menos ${I.ejMeta}% del dinero para obras`, hay: `vas en ${ej}%`, ok: ej >= I.ejMeta, premio },
      ...(s.ni ? [] : [{ n: 'Mejorar el cobro del predial', hay: s.pred === s.t ? 'cumplida' : 'haz una gestión del predial que salga bien', ok: s.pred === s.t, premio }])];
  }

  // ---------- gasto fijo, deudas y quiebra ----------
  // Cada obra terminada cuesta todos los periodos: luz, agua, limpieza y personal. La cuenta llega al cerrar. Los textos y números están en quiebra.js.
  // s.deuda: lo que no alcanzaste a pagar. s.mora: cierres seguidos con deuda. s.gas: lo que gastaste por decisión propia en los últimos periodos. s.plazo: ya pediste más tiempo en este mandato.
  function abreDeuda(s) { s.deuda = 0; s.mora = 0; s.gas = []; s.g0 = 0; s.plazo = false; s.avisado = -9; }
  const costoObra = (s, o) => o.c || ((nivel(s).obras.find(x => x.id === o.id) || {}).c || 1);          // las partidas viejas no guardaban el costo
  const fijoObra = (s, o) => o.v === 0 ? 0 : costoObra(s, o) * (Q.FIJO[tipoMano(o)] || Q.FIJO.obra)[s.ni] * mt(s) / 12;
  const fijo = (s, todas) => s.obras.reduce((a, o) => a + (o.lista || todas ? fijoObra(s, o) : 0), 0);
  // Gasto por decisión propia en lo que va del mandato, descontando lo que conseguiste con gestiones
  const propio = s => s.m.sale - s.m.entra + (s.cob ? s.cob.t : 0);
  const topeMora = s => Q.CIERRES[mt(s)];
  const porPlan = s => s.plan.reduce((a, x) => a + R.costoPlan[x], 0) * mt(s);
  // A este ritmo, ¿para cuántos periodos alcanza? Supone que sigues gastando como en los últimos dos periodos y que terminas las obras que empezaste.
  // n: cierres que aguantas (99 = no se acaba). obliga: aunque no hagas nada nuevo, sale más de lo que entra. ritmo: lo que cambia tu presupuesto por periodo.
  function alcance(s) {
    if (GD.on(s)) {          // mes a mes, con lo que falta pagar de cada obra
      const falta = GD.comprometido(s), cada = Math.max(GD.pagos(s), falta / 8), base = s.ing - porPlan(s) - GD.extra(s) - fijo(s, true); let p = s.p - (s.deuda || 0), q = falta, n = 0; for (; n < 24; n++) { const x = Math.min(cada, q); q -= x; p += base - x; if (p < 0) break; }
      return { n: n >= 24 ? 99 : Math.max(1, n), ritmo: base - cada, base, obliga: base < -.05 };
    }
    // Del ritmo se descuenta lo que ya gastaste en este periodo
    const g2 = s.gas.slice(-2), libre = g2.length ? g2.reduce((a, x) => a + x, 0) / g2.length : 0, base = s.ing * mt(s) - porPlan(s) - fijo(s, true), ritmo = base - libre;
    let p = alCerrar(s) - (s.deuda || 0) - Math.max(0, libre - (propio(s) - s.g0)), n = 0; if (p >= 0) { n = ritmo < -.05 ? Math.floor(p / -ritmo) + 1 : 99; }
    return { n: Math.min(99, n), ritmo, base, obliga: base < -.05 };
  }
  // Pagar antes de cerrar evita que se paralicen las obras y te deja empezar otras
  function paga(s) { const x = Math.min(s.p, s.deuda || 0); if (s.fase !== 'gestion' || x <= 0) return null; s.p -= x; s.deuda = r2(s.deuda - x); if (s.deuda < .01) { s.deuda = 0; s.mora = 0; } return x; }
  function pidePlazo(s) { if (s.fase !== 'gestion' || !s.deuda || s.plazo) return null; s.plazo = true; s.mora = 0; s.deuda = r2(s.deuda * (1 + Q.RECARGO)); aplica(s, Q.PLAZO); return true; }
  // Al cerrar, después de cobrar todo: primero lo que ya debías, luego lo que falte pasa a ser deuda. Devuelve true si quebraste.
  function cuentas(s, n) {
    const venia = s.deuda > 0;
    if (venia) mira(s, 'Intereses de lo que debes', () => { s.deuda = r2(s.deuda * (1 + Q.INTERES * mt(s) / 12)); });
    if (s.p < 0) { const x = -s.p; mira(s, 'Lo que faltó pasa a ser deuda', () => { s.deuda = r2(s.deuda + x); s.p = 0; }); }
    else if (s.deuda && s.p > 0) { const x = Math.min(s.p, s.deuda); mira(s, 'Pago de tu deuda', () => { s.p -= x; s.deuda = r2(s.deuda - x); }); }
    if (s.deuda < .01) { s.deuda = 0; s.mora = 0; if (venia) n.push({ m: 0, t: 'Terminaste de pagar lo que debías. Tus obras vuelven a avanzar.' }); return false; }
    s.mora++; const L = topeMora(s), x = Q.PASOS[s.ni === 2 ? 'pais' : 'muni'][s.mora >= L ? 2 : Math.min(1, s.mora - 1)]; mira(s, x.causa, () => aplica(s, suave(s, x.fx, .4))); anota(s, x.causa, -5 - 2 * s.mora);
    if (s.mora >= L) { n.push({ m: 1, t: `${x.t} Debes ${soles(s, s.deuda)} y tienes que dejar el cargo.` }); return true; } const q = L - s.mora;
    n.push({ m: 1, t: `${x.t} Debes ${soles(s, s.deuda)}. Si ${q === 1 ? 'el próximo cierre' : `cierras ${q} veces más y`} ${q === 1 ? 'todavía debes' : 'sigues con deuda'}, quiebras.` });
    mensaje(s, { tipo: 'aviso', de: x.de, a: x.a, t: x.m }); return false;
  }
  // Avisa una vez cuando el dinero se está acabando. No repite el aviso en el periodo siguiente.
  function avisaRitmo(s, n) {
    if (s.deuda) return; const x = alcance(s), u = mt(s) === 12 ? ['año', 'años'] : mt(s) === 6 ? ['semestre', 'semestres'] : ['mes', 'meses']; if (x.n > (mt(s) === 1 ? 4 : 2) || x.n >= turnos(s) - s.t || s.t - s.avisado < (mt(s) === 1 ? 5 : 2)) return;
    s.avisado = s.t; const c = x.n <= 1 ? `un ${u[0]}` : `${x.n} ${u[1]}`; n.push({ m: 1, t: `Si sigues gastando así, el presupuesto te alcanza para ${c} más.` });
    mensaje(s, { tipo: 'aviso', de: 'Oficina de Presupuesto', a: `El dinero alcanza para ${c}`, t: `${x.obliga ? 'Entre servicios y obras por mantener ya sale más de lo que entra.' : 'Estás gastando más de lo que entra.'} Mantener tus obras cuesta ${soles(s, fijo(s, true))} por ${u[0]}. Puedes buscar ingresos, bajar el gasto en servicios o empezar menos obras.` });
  }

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
  const plazo = s => s.t + (mt(s) === 1 ? 10 : mt(s) === 6 ? 2 : 1);          // último turno para cumplir un compromiso
  const dudosos = (s, directa) => Math.min(s.cj.tuyos, Math.round(s.cj.tuyos * .6 * lim((90 - s.con) / 55 + (directa ? .25 : 0), 0, 1)));
  const aliada = (s, b) => b.tipo === 'independientes' ? aprob(s) + b.an * 6 >= 55 : s.con + b.an * 10 >= b.u;
  // Cómo votaría hoy el concejo una obra {z, dim, directa}. Sin obra, solo dice quién es aliado. `tratos`: { índice de bancada o 'lista': id de lo que se le da }
  function votos(s, obra, tratos = {}) {
    const N = nivel(s), n = s.cj.n, dud = dudosos(s, obra && obra.directa), zona = b => zdef(s, b.z).n, tema = b => N.temas[b.dim].toLowerCase();
    const cL = r2(1.1 * dud / s.cj.tuyos), lista = { k: s.cj.tuyos, dud, trato: tratos.lista ? 'pedidos' : null, op: dud ? [{ id: 'pedidos', n: `Atender los pedidos de tu ${N.id === 'pais' ? 'bancada' : 'lista'}`, c: cL, fx: '', ok: true }] : [] };
    let favor = s.cj.tuyos - (tratos.lista ? 0 : dud), costo = tratos.lista && dud ? cL : 0, demora = 0, negro = 0;
    const sobre = x => r2(O.VOTO.c * lim(x.k / n / .2, .5, 1.5)), otros = i => s.cj.b.reduce((a, y, j) => a + (j !== i && tratos[j] === 'sobre' ? sobre(y) : 0), 0);
    const b = s.cj.b.map((x, i) => {
      const d = defB(x), al = aliada(s, x); let si = al, por = al ? 'Hoy son tus aliados' : x.an < 0 ? 'No olvidan que rompiste un compromiso' : obra || s.modo !== 'detallada' ? 'No ganan nada con esta obra' : 'Hoy no están contigo', cerrado = null;
      if (obra) {
        if (!si && obra.z === x.z) { si = true; por = 'La obra es en su zona'; }
        else if (!si && obra.dim === x.dim && s.con >= x.u - 22) { si = true; por = `Les importa este tema: ${tema(x)}`; }
        if (obra.directa && x.tipo === 'fiscales') { si = false; por = 'No apoyan adjudicaciones directas'; cerrado = 'Con una licitación sí negocian.'; }
        else if (obra.directa && si && !al) { si = false; por = 'Desconfían de la adjudicación directa'; }
        if (!si && x.tipo === 'fiscales' && s.r >= 45) cerrado = 'No negocian mientras tu riesgo legal sea alto.';
      }
      const op = cerrado ? [] : d.op.map(o => ({ id: o.id, n: (N.id === 'pais' && o.nPais || o.n).replace('{zona}', zona(x)), c: o.c ? r2(o.c * lim(x.k / n / .2, .5, 1.5)) : 0, fx: o.fx, demora: o.demora || 0, compromiso: !!o.compromiso,
        ok: !o.compromiso || !x.deb && plazo(s) < turnos(s), no: x.deb ? 'Ya les debes una obra.' : 'No queda mandato para cumplirlo.' }));
      if (obra && !si && !cerrado && s.osc.din > 0 && x.tipo !== 'fiscales') { const c = sobre(x); op.push({ id: 'sobre', n: 'Pasarles un sobre', c: 0, negro: c, fx: `r+${O.VOTO.r}`, demora: 0, compromiso: false, ok: c + otros(i) <= s.osc.din + 1e-9, no: `Cuesta ${soles(s, c)} y no te alcanza el dinero escondido.` }); }
      const o = !si && op.find(o => o.id === tratos[i] && o.ok); if (o) { costo += o.c; demora += o.demora; negro += o.negro || 0; }
      if (si || o) favor += x.k;
      return { i, n: nomB(s, x), k: x.k, z: x.z, quiere: d.quiere.replace('{zona}', zona(x)), tema: tema(x), aliada: al, si, por, cerrado, op, trato: o || null, deb: x.deb };
    });
    const hacen = Math.floor(n / 2) + 1; return { n, hacen, favor, falta: Math.max(0, hacen - favor), pasa: favor >= hacen, lista, b, costo: r2(costo), demora, negro: r2(negro) };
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
    if (GD.on(s)) for (const o of sal) { const k = GD.descuento(s, z, o.dim); for (const m of o.modos) { if (k < 1) { m.antes = m.c; m.c = r2(m.c * k); } m.turnos = GD.total(s, m.c, m.id === 'directa'); m.no = trabaObra(s, o.dim, m); } }
    return sal;
  }
  // En la presidencia, lo que impide empezar una obra aunque haya dinero
  const trabaObra = (s, dim, m) => m.vota && GD.sinDiputados(s) ? 'La Cámara de Diputados está disuelta' : m.r ? GD.refrendo(s, [0, 0, 0, 'r+' + m.r], areaDe(s, dim)) : '';
  // Lo que se entrega y se promete en una votación ya ganada
  function cumpleTratos(s, v) {
    for (const y of v.b) if (y.trato) { aplica(s, y.trato.fx + ' c+1', y.z); if (y.trato.compromiso) s.cj.b[y.i].deb = { z: y.z, t: plazo(s) }; if (y.trato.negro) { s.osc.din = r2(Math.max(0, s.osc.din - y.trato.negro)); sabe(s, 'voto', O.VOTO.peso, { a: y.n }); } }
  }
  // ---------- obras a mano: el jugador las traza en el mapa ----------
  // calles.js, postes.js y agua.js miden el proyecto; aquí van las reglas. Son obras como las demás: gastan cupo, se votan si son caras y se inauguran. Solo en el distrito.
  // Cada tipo se reconoce por su campo: `cu` cuadras pavimentadas, `luz` postes, `tubo` agua. `gasta`: vida que pierde por mes según el gasto en el servicio `area`.
  const MANO = { tope: 2, brecha: 8, queja: 'a-3', cuida: .12, vieja: 45, tipos: {
    cu: { dim: 2, area: 2, gasta: [4, 2.4, .8], n: 'Asfalto', cansa: ['El asfalto de {l} ya se está gastando.', 'El asfalto de {z} se gasta', 'Las pistas de {l} ya tienen grietas.', 'antes de que vuelvan los huecos'], muere: 'El asfalto de {l} volvió a llenarse de huecos: nadie le dio mantenimiento.', reclama: ['¿Y nuestras calles?', 'Vimos las máquinas en {z}. Aquí las pistas están peor y nadie ha venido a pavimentar.'] },
    luz: { dim: 0, area: 2, gasta: [3.6, 2.2, .8], n: 'Postes', cansa: ['Ya fallan focos en {l}.', 'Fallan los postes de {z}', 'En {l} hay focos quemados y cables sueltos.', 'antes de que la zona quede a oscuras'], muere: 'Se apagaron {l}: nadie les dio mantenimiento.', reclama: ['Aquí seguimos a oscuras', 'Vimos los postes nuevos en {z}. Aquí hay más robos y las calles siguen sin luz.'] },
    tubo: { dim: 1, area: 2, gasta: [3.2, 2, .7], n: 'Red de agua', cansa: ['Baja la presión del agua en {z}.', 'Llega poca agua a {z}', 'La bomba y la tubería de {z} ya fallan.', 'antes de que las casas vuelvan a quedarse sin agua'], muere: 'Se malogró la red de agua de {z}: las casas de arriba volvieron a quedarse sin agua.' } } };
  const tipoMano = o => ['cu', 'luz', 'tubo'].find(k => o[k]) || null, manoHoy = s => s.obras.filter(o => tipoMano(o) && o.t === s.t).length;
  const puedeAMano = s => s.ni === 0 && s.libres > 0 && !s.deuda && manoHoy(s) < MANO.tope;
  // Zonas bastante peores en ese servicio a las que nunca les hiciste una obra así: reclaman si vas primero a otra
  function reclaman(s, z, k) { const d = MANO.tipos[k].dim, q = zest(s, z).q[d]; return s.zonas.filter(y => y.id !== z && y.q[d] <= q - MANO.brecha && !s.obras.some(o => o[k] && o.z === y.id)).sort((a, b) => a.q[d] - b.q[d]).slice(0, 2).map(y => y.id); }
  const modosMano = (s, c, x = 1) => { const v = c * x >= VOTA_DESDE, T = GD.on(s); return [{ id: 'licitacion', c: r2(c * x), vota: v, turnos: T ? GD.total(s, c * x) : Math.ceil(R.mesesObra / mt(s)) }, { id: 'directa', c: r2(c * 1.1), vota: c * 1.1 >= VOTA_DESDE, turnos: T ? GD.total(s, c * 1.1, true) : Math.ceil(R.mesesObra / 2 / mt(s)), r: 13 }]; };
  function pavimento(s, z, ids) { const x = g.CALLES.mide(s, z, ids), k = x.ids.length; return { ...x, id: 'pavimento', n: 'Pavimentar calles', dim: 2, cu: x.ids, lugar: `${k} ${k === 1 ? 'cuadra' : 'cuadras'} de ${zdef(s, z).n}`, queja: reclaman(s, z, 'cu'), modos: modosMano(s, x.c) }; }
  function postes(s, z, ps) { const x = g.POSTES.mide(s, z, ps), k = x.luz.length * g.POSTES.grupo(s); return { ...x, id: 'postes', n: 'Postes de luz', dim: 0, lugar: `los ${k} postes de ${zdef(s, z).n}`, queja: reclaman(s, z, 'luz'), modos: modosMano(s, x.c) }; }
  // Con Sedapal cuesta menos porque pone una parte. Por cuenta propia es más rápido, pero es una adjudicación directa.
  function agua(s, z, t) { const x = g.AGUA.mide(s, z, t), M = modosMano(s, x.c, .85); return { ...x, id: 'agua', n: 'Agua para los cerros', dim: 1, lugar: `la red de agua de ${zdef(s, z).n}`, queja: [], modos: M }; }
  const proyecto = (s, z, o) => o.cu ? pavimento(s, z, o.cu) : o.luz ? postes(s, z, o.luz) : agua(s, z, o.tubo);
  const vacio = o => o.cu ? !o.cu.length : o.luz ? !o.ids.length : !o.casas;
  const costoCuidar = o => r2(Math.max(.05, o.c * MANO.cuida));
  function cuida(s, uid) { const o = s.obras.find(o => o.uid === uid), c = o && tipoMano(o) && costoCuidar(o); if (!c || !o.lista || o.v <= 0 || o.v > 85 || c > s.p || s.fase !== 'gestion') return null; s.p -= c; s.inv += c; s.m.sale += c; o.v = 100; return { c }; }
  // Lo construido a mano se gasta cada mes. Avisa cuando empieza a fallar y, si nadie lo cuida, deja de servir.
  function desgasta(s, n, m) {
    for (const o of s.obras) { const k = tipoMano(o), T = MANO.tipos[k]; if (!T || !o.lista || o.v <= 0) continue;
      const antes = o.v, z = zdef(s, o.z).n, pon = t => t.replace('{l}', o.lugar).replace('{z}', z); o.v = Math.max(0, o.v - T.gasta[s.tope[areaDe(s, T.area)]] * m);
      if (!o.v) { mira(s, `${T.n} sin mantenimiento en ${z}`, () => aplica(s, `q-${Math.round(o.d * .5)} a-4`, o.z, o.dim)); n.push({ m: 1, z: o.z, c: 1, t: pon(T.muere) }); }
      else if (antes > MANO.vieja && o.v <= MANO.vieja) { n.push({ m: 1, z: o.z, t: pon(T.cansa[0]) }); mensaje(s, { tipo: 'aviso', de: 'Oficina de Obras', a: pon(T.cansa[1]), t: `${pon(T.cansa[2])} Dales mantenimiento en la sección Obras por ${soles(s, costoCuidar(o))}, ${T.cansa[3]}.` }); }
    }
  }
  // `id` es una obra de la lista o un proyecto trazado en el mapa
  function construye(s, z, id, modo, tratos = {}) {
    const k = typeof id === 'object' && tipoMano(id); if (k && !puedeAMano(s)) return null;
    const o = k ? proyecto(s, z, id) : obrasEn(s, z).find(x => x.id === id), m = o && !(k && vacio(o)) && o.modos.find(x => x.id === modo);
    if (!m || m.no || s.libres < 1 || s.deuda) return null; const v = m.vota ? votos(s, { z, dim: o.dim, directa: modo === 'directa' }, tratos) : null, det = GD.on(s), costo = (det ? 0 : m.c) + (v ? v.costo : 0);          // en la gestión detallada la obra se paga por etapas
    if (costo > s.p || v && !v.pasa || det && !GD.cabe(s, m.c)) return null; s.libres--;
    s.p -= costo; if (det) s.gd.an.ev = r2(s.gd.an.ev + costo); else s.inv += m.c; s.m.sale += costo; if (modo === 'directa') s.m.directas++; if (m.r) s.r = lim(s.r + m.r);
    s.obras.push({ uid: ++s.uid, ...(k ? { [k]: o[k], a: o.a, v: 100 } : {}), c: m.c, id: o.id, z, n: o.n, dim: o.dim, d: o.d, lugar: o.lugar, pos: o.pos, t: s.t, falta: m.turnos + (v ? v.demora : 0), modo, lista: false, tot: m.turnos + (v ? v.demora : 0), cede: v && (v.b.find(y => y.trato && y.trato.id === 'foto') || {}).n || null });
    if (det) { const o = GD.prepara(s, s.obras[s.obras.length - 1]); o.q += v ? v.demora : 0; }
    for (const b of s.cj.b) if (b.deb && b.deb.z === z) { b.deb = null; b.an = Math.min(1, b.an + 1); }
    if (v) { s.m.vot = (s.m.vot || 0) + 1; cumpleTratos(s, v); }
    const queja = o.queja || []; for (const y of queja) aplica(s, MANO.queja, y);
    if (queja.length) { const [a, t] = MANO.tipos[k].reclama; mensaje(s, { tipo: 'aviso', de: `Vecinos de ${zdef(s, queja[0]).n}`, a, t: t.replace('{z}', zdef(s, z).n) }); }
    aplica(s, 'a+3', z); return { ok: true, p: 1, x: 0, v, txt: art(`${v ? `Aprobado con ${v.favor} de ${v.n} votos. ` : ''}${det ? `La obra en ${o.lugar} entra al plan. Primero va el expediente técnico.` : `Empieza la obra en ${o.lugar}.`}${queja.length ? ` Reclaman en ${queja.map(y => zdef(s, y).n).join(' y ')}, que están peor.` : ''}`), costo, fx: resumen(s, 'a+3' + (m.r ? ' r+13' : ''), o.dim) };
  }

  // ---------- reparto a los comedores ----------
  // La ruta la mide comedores.js. s.com: cuántas veces seguidas se quedó sin alimentos cada comedor. A la segunda, duele más.
  const REP = { come: 2, vuelve: 3, sin: 4, otra: 6 };
  function dejaSin(s, c) { const v = s.com[c.i] = (s.com[c.i] || 0) + 1; aplica(s, `a-${v > 1 ? REP.otra : REP.sin}`, c.z); return v; }
  function reparte(s, orden, extra) {
    const C = g.COMEDORES; if (!C || !C.toca(s)) return null; const x = C.mide(s, orden, extra); if (!x.bien.length || x.c > s.p) return null; s.com = { ...s.com }; s.p -= x.c; s.m.sale += x.c; s.rep = { t: s.t, n: x.bien.length }; s.m.comen = (s.m.comen || 0) + x.gente;
    for (const i of x.bien) { const c = x.r.l[i]; aplica(s, `a+${s.com[c.i] ? REP.vuelve : REP.come}`, c.z); s.com[c.i] = 0; } for (const i of x.sin) dejaSin(s, x.r.l[i]);
    if (!x.sin.length) aplica(s, 'h+2'); anota(s, 'Repartir alimentos a los comedores', x.bien.length - x.sin.length * 1.5, zdef(s, x.r.l[x.bien[0]].z).n); return x;
  }
  function sinReparto(s, n) {
    const C = g.COMEDORES; if (!C || !C.toca(s)) return; const l = C.reparto(s).l; s.com = { ...s.com }; s.rep = { t: s.t, n: 0 }; mira(s, 'Comedores sin alimentos', () => { l.forEach(c => dejaSin(s, c)); aplica(s, 'h-2'); }); anota(s, 'Dejar sin alimentos a los comedores', -6);
    n.push({ m: 1, c: 1, t: `El camión de alimentos no salió: ${l.length} comedores se quedaron sin cocinar.` });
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
  // Todas las invitaciones pendientes, de la más antigua a la más nueva. Suma lo mismo que ir a una por una.
  const invitaciones = s => s.buzon.filter(x => x.tipo === 'inaugura' && !x.hecho && s.obras.some(o => o.uid === x.obra)).reverse();
  function inauguraTodas(s) {
    return invitaciones(s).map(x => { const o = s.obras.find(o => o.uid === x.obra), a = zest(s, o.z).a, r = inaugura(s, x.uid); return r && { ...r, sube: zest(s, o.z).a - a }; }).filter(Boolean);
  }
  // Porcentaje de avance. Empieza en 10% (trazo y permisos) y sube al cerrar cada periodo.
  const ETAPAS = [[100, 'Terminada'], [70, 'Acabados'], [40, 'Estructura'], [0, 'Trazo y excavación']];
  function avance(o) { if (o.et != null) return GD.avance(o); const tot = Math.max(o.tot || 0, o.falta, 1), p = o.lista ? 100 : Math.round(10 + 90 * (tot - o.falta) / tot); return { p, etapa: ETAPAS.find(x => p >= x[0])[1] }; }

  // ---------- ejecución de obras y revocatoria ----------
  // Ejecución: de todo el dinero que quedó para obras en el mandato, cuánto ya se puso en obras. Guardar el dinero la baja. Al cerrar el periodo se mide antes de que entre dinero nuevo.
  const EJ_MIN = 30;
  // Lo cobrado en este mismo periodo tampoco cuenta: recién podrás ponerlo en obras.
  const ejecucion = s => { if (GD.on(s)) return GD.ejecuta(s); const p = Math.max(0, s.p - (s.cob ? s.cob.t + s.cob.x : 0)); return s.inv + p > .01 ? Math.round(s.inv / (s.inv + p) * 100) : 0; };
  // Revocatoria (Ley 26300, solo alcaldes): una vez por mandato. Los formatos de firmas se venden desde junio del segundo año, hacen falta
  // firmas del 25% de electores y la consulta es en junio del tercer año. Revoca la mitad más uno de los votos válidos si vota al menos el 50%.
  // Aquí son tres cierres seguidos: arranca, se cuentan las firmas y se vota. FASES = turno que se cierra en cada caso.
  const FIRMAS = 25, fases = s => ({ 6: [2, 3, 4], 12: [0, 1, 2], 1: [17, 23, 29] })[mt(s)];
  const firmas = (s, ej = ejecucion(s), a = aprob(s)) => Math.round(lim(10 + Math.max(0, EJ_MIN - ej) * .5 + Math.max(0, 45 - a) + Math.max(0, s.r - 45) * .3, 0, 60));
  const votoSi = (s, ej = ejecucion(s), a = aprob(s)) => lim(50 + (46 - a) + Math.max(0, EJ_MIN - ej) * .4 + (s.rev ? s.rev.w : 0), 5, 95);
  const mal = (s, ej) => ej < EJ_MIN || aprob(s) < 40;
  // Usa la aprobación y la ejecución que se veían justo antes de cerrar (`ap`, `ej`), para que el pronóstico en pantalla se cumpla.
  // Cierra el paso que toque. Devuelve el resultado si hubo consulta.
  function avanzaRevocatoria(s, n, ej, ap) {
    if (s.ni === 2) return null; const [a, b, c] = fases(s), an = nivel(s).inicio[0];
    if (s.t < a && !s.rev && mal(s, ej) && s.t > 0) n.push({ m: 1, t: `Vecinos hablan de revocarte. La ley les permite empezar en junio de ${an + 1}.` });
    if (s.t === a && !s.rev && mal(s, ej)) {
      s.rev = { fase: 'firmas', w: 0 }; n.push({ m: 1, t: `Empieza una campaña para revocarte. Juntarán firmas en ${mt(s) === 1 ? 'los próximos meses' : 'el próximo periodo'}.` });
      mensaje(s, { tipo: 'aviso', de: 'Comité de revocatoria', a: 'Vamos a pedir tu revocatoria', t: `Juntaremos firmas. Si llegamos al ${FIRMAS}% de los electores, habrá consulta en junio de ${an + 2}.` });
    } else if (s.t === b && s.rev && s.rev.fase === 'firmas') {
      s.rev.f = firmas(s, ej, ap);
      if (s.rev.f >= FIRMAS) { s.rev.fase = 'consulta'; n.push({ m: 1, t: `Juntaron firmas del ${s.rev.f}% de los electores. Habrá consulta de revocatoria en junio de ${an + 2}.` }); mensaje(s, { tipo: 'aviso', de: 'Jurado Nacional de Elecciones', a: 'Se convoca a consulta de revocatoria', t: `Los vecinos votarán Sí o No a tu revocatoria. Tienes ${mt(s) === 1 ? 'hasta ese día' : 'este periodo'} para convencerlos.` }); }
      else { s.rev.fase = 'archivada'; n.push({ m: 0, t: `La revocatoria no juntó las firmas: ${s.rev.f}% de ${FIRMAS}%. La ley solo permite un intento por mandato.` }); }
    } else if (s.t === c && s.rev && s.rev.fase === 'consulta') {
      const si = r1(lim(votoSi(s, ej, ap) + (azar(s) + azar(s) - 1) * 3, 4, 96)), x = { si, part: Math.round(lim(66 + Math.abs(si - 50) * .3 + azar(s) * 8, 50, 92)), fuera: si > 50 };
      Object.assign(s.rev, x, { fase: 'votada' }); if (!x.fuera) mira(s, 'Ganaste la consulta de revocatoria', () => aplica(s, 'A+4 h+3')); return x;
    }
    return null;
  }
  // Una sola campaña por consulta
  const DEFENSA = [
    ['Rendir cuentas barrio por barrio', 0, .75, 'w-6 h+2', 'w+1', 'La gente escucha qué se hizo y qué falta.', 'Pocos llegan a las reuniones.'],
    ['Gran campaña por el No', .6, .85, 'w-8', 'w-2', 'Los carteles del No llenan las avenidas.', 'Critican cuánto costó.'],
    ['Decir que todo es una venganza', 0, .45, 'w-9 f-3', 'w+6 f+3', 'Muchos te creen.', 'Suena a que evitas dar explicaciones.']
  ];
  ['j', 'p', 'h v'].forEach((c, i) => DEFENSA[i].cau = c);
  function defiende(s, i) { const o = DEFENSA[i]; if (!s.rev || s.rev.fase !== 'consulta' || s.rev.hizo || o[1] > s.p) return null; s.rev.hizo = true; return tira(s, o, null, 0, true); }

  // ---------- el rival ----------
  // Crece si dejas problemas sin atender o si baja tu aprobación, y se debilita con cada obra terminada. Su fuerza le quita puntos a tu próxima encuesta.
  function creaRival(s) { const [n, gen] = elige(s, RV.NOMBRES); s.riv = { n, gen, est: elige(s, RV.ESTILOS).id, f: 36, ganadas: 0 }; }
  const estilo = s => RV.ESTILOS.find(x => x.id === s.riv.est);
  // Elige de qué te critica, según lo peor que pasó en el periodo que se cierra
  function critica(s, roto) {
    const p = s.prob.find(p => !p.hecho), d = s.obras.find(o => o.modo === 'directa' && o.t === s.t), a = s.obras.find(o => o.atraso && !o.lista), z = s.zonas.slice().sort((a, b) => a.a - b.a)[0];
    const [k, x] = p ? ['olvido', p] : roto ? ['trato', roto] : d ? ['dedo', d] : a ? ['atraso', a] : z.a < 42 ? ['zona', { z: z.id }] : ['humo', { z: z.id }];
    let t = RV.CRITICAS[k]; if (s.ni === 2) t = t.replace('los regidores', 'los congresistas');
    return { z: x.z, hecha: false, t: pon(s, t.replace('{que}', p ? defP(s, p).n : ''), x) };
  }
  function responde(s, i) { const o = RV.RESPUESTAS[i]; if (!s.crit || s.crit.hecha || o[1] > s.p || s.fase !== 'gestion') return null; s.crit.hecha = true; return tira(s, o, s.crit.z, 0, true, '', `Responderle a ${s.riv.n}`); }
  function creceRival(s, olvidos, entregadas, antes) {
    if (s.crit && !s.crit.hecha) mira(s, 'No respondiste su crítica', () => aplica(s, RV.NO));
    const meta = lim(48 + (60 - antes) * 1.1 + olvidos * 7 - Math.min(4, entregadas) * 2, 5, 95); mira(s, olvidos ? 'Aprovecha lo que dejaste sin atender' : antes < 60 ? 'Aprovecha que tu aprobación no despega' : 'Tu gestión le quita espacio', () => s.riv.f = lim(s.riv.f + (meta - s.riv.f) * (mt(s) > 6 ? .45 : mt(s) === 1 ? .06 : .3), 5, 95));
  }

  // ---------- debate ----------
  // Cinco rondas sin azar: cuatro ataques sacados de tu propia gestión y una pregunta tuya. Gana quien recuerda qué hizo de verdad.
  const SILENCIO = -2;
  function armaDebate(s) {
    const x = s.tray[s.tray.length - 1], w = x.m, l = [], uno = n => n === 1, mezcla = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // [bien, reacción], [tibia, reacción], [mal, reacción]
    const mete = (fijo, q, b, m, p) => l.push({ fijo, q: art(q), op: [[b, 2], [m, 0], [p, -2.5]].map(([[t, r], v]) => ({ t: art(t), r, v })) });
    for (const t of s.tray.slice().reverse()) if (t.cumplida === false) mete(true, `En ${t.corto} prometiste mejorar ${baja(t.promesa)}. ¡No cumpliste!`,
      [t.prom ? `Es verdad: llegué a ${t.prom[0]} de ${t.prom[1]}. Me faltó y lo asumo.` : 'Es verdad, me faltó. Lo asumo y lo voy a terminar.', 'El público valora que lo admitas.'], ['Mejor hablemos del futuro.', 'Cambiaste de tema y se notó.'], ['Eso es mentira. Yo sí cumplí.', 'Ponen en pantalla el video de tu promesa.']);
    const debe = (x.plan || []).find(p => !p.ok); if (debe) mete(true, `Tu plan de gobierno decía: ${baja(debe.n)}. ¡Puro papel!`,
      [`Llegué a ${debe.hay}${debe.pct ? '%' : ''} y la meta era ${debe.pide}${debe.pct ? '%' : ''}. Me faltó y lo reconozco.`, 'Das la cifra exacta y el público lo respeta.'], ['Los planes se ajustan en el camino.', 'Suena a excusa.'], ['Esa meta se cumplió.', 'Sacan tu plan de gobierno y leen la cifra en voz alta.']);
    if (x.cumplida) { const [tema, zona] = x.promesa.split(' en '), otro = elige(s, nivel(s).temas.filter(t => t !== tema)); mete(false, 'Prometiste mucho y ya nadie se acuerda de qué.', [`Prometí mejorar ${baja(tema)} en ${zona}, y cumplí.`, 'Exacto. Aplauden los de esa zona.'], ['Mi gestión habla por sí sola.', 'Nadie entendió a qué te referías.'], [`Prometí mejorar ${baja(otro)} en ${zona}, y cumplí.`, 'Esa no era tu promesa. Hay risas en la sala.']); }
    const n = x.obras, mas = n + 3 + Math.floor(azar(s) * 4), sube = n < 6 || azar(s) < .5, otra = sube ? mas : n - 3 - Math.floor(azar(s) * 3), apr = x.aprob + (x.aprob < 84 && azar(s) < .5 ? 1 : -1) * (11 + Math.floor(azar(s) * 8));
    if (n) mete(false, 'Tantos años en el cargo y no se ve ni una obra.', [uno(n) ? 'Entregué una obra terminada.' : `Entregué ${n} obras terminadas.`, 'El dato es correcto y sale en pantalla.'], ['Las obras no lo son todo.', 'Suena a excusa.'], [`Entregué ${otra} obras terminadas.`, sube ? uno(n) ? 'Un periodista te corrige: fue una.' : `Un periodista te corrige: fueron ${n}.` : `Fueron ${n}. No conoces ni tu propia gestión.`]);
    else mete(true, 'No terminaste ni una sola obra.', ['Es cierto. Puse la plata en atender problemas.', 'Una explicación honesta. Asienten.'], ['Gobernar no es poner cemento.', 'La frase no convence a todos.'], [`¡Falso! Entregué ${mas} obras.`, 'Te piden nombrar una. No puedes.']);
    mete(false, `La gente de ${x.corto} ya no te quiere.`, [`Terminé con ${x.aprob}% de aprobación.`, 'La cifra es correcta.'], ['Las encuestas no me importan.', 'A la gente sí le importan.'], [`Terminé con ${apr}% de aprobación.`, apr > x.aprob ? `Un periodista te corrige: fue ${x.aprob}%.` : `Fue ${x.aprob}%. Te quitaste mérito y se notó la duda.`]);
    if (s.r >= 25) mete(true, 'La Fiscalía está revisando tus contratos.', ['Que revisen todo. Hoy publico cada contrato.', 'La sala se queda sin argumentos.'], ['Eso lo verán mis abogados.', 'Dejas la duda en el aire.'], ['Es una persecución en mi contra.', 'Suena a que escondes algo.']);
    if (s.osc.pr) mete(true, 'Un testigo dice que cobrabas por debajo de la mesa.', ['Hay una investigación y voy a ir a declarar.', 'No te salva, pero nadie puede decir que huyes.'], ['De eso no voy a hablar.', 'El silencio dice bastante.'], ['No conozco a esa persona.', 'Ponen en pantalla una foto de los dos juntos.']);
    if (x.deuda) mete(true, 'Te fuiste y dejaste la municipalidad con deudas.', ['Es cierto, y pude evitarlo. No volverá a pasar.', 'Admitirlo cuesta, pero convence.'], ['Todos los alcaldes dejan deudas.', 'Nadie se siente mejor con eso.'], ['No dejé ni un sol de deuda.', 'Muestran las planillas sin pagar.']);
    if (x.ej != null && x.ej < EJ_MIN) mete(true, 'Tuviste plata para obras y la dejaste guardada.', [`Es cierto: ejecuté solo el ${x.ej}%. No volverá a pasar.`, 'Duele, pero suena honesto.'], ['La burocracia no me dejó.', 'Nadie se conmueve.'], ['Falso. Ejecuté más de la mitad.', `Muestran la cifra oficial: ${x.ej}%.`]);
    if (w) {
      const o = w.olvido, res = x.resueltos;
      if (o) mete(false, 'Miraste para otro lado cuando la gente te necesitaba.', [`${uno(o) ? 'Quedó un problema' : `Quedaron ${o} problemas`} sin atender. Resolví ${res}.`, 'Reconoces el error y muestras el trabajo.'], ['Hice lo que pude.', 'Suena a poco.'], ['No dejé ningún problema sin atender.', uno(o) ? 'Un vecino levanta la mano: dejaste uno.' : `Un vecino levanta la mano: dejaste ${o}.`]);
      else mete(false, 'Miraste para otro lado cuando la gente te necesitaba.', ['No dejé ningún problema sin atender.', 'Es verdad, y todos lo saben.'], ['Hice lo que pude.', 'Hiciste más que eso y no lo dijiste.'], ['Dejé algunos, como todos.', 'Regalaste el punto: los atendiste todos.']);
      const d = w.directas; if (d) mete(true, uno(d) ? 'Diste una obra sin licitación.' : `Diste ${d} obras sin licitación.`, ['Sí, por urgencia, y los contratos son públicos.', 'Una respuesta directa. Funciona.'], ['Todos los gobiernos lo hacen.', 'Eso no tranquiliza a nadie.'], ['Todas mis obras tuvieron licitación.', 'Muestran el contrato en pantalla.']);
      else if (n) mete(false, 'Seguro repartiste obras sin licitación.', ['Ninguna. Todas pasaron por licitación.', 'Es verdad. Tu rival mira sus papeles.'], ['No recuerdo todos los contratos.', 'Siembras una duda innecesaria.'], ['Solo algunas, por la urgencia.', 'No hubo ninguna. Te acusaste sin motivo.']);
      const dif = w.q1.map((v, i) => [i, w.q0[i], v]).sort((a, b) => (b[2] - b[1]) - (a[2] - a[1]))[0], T = nivel(s).temas, lleg = dif[2] - dif[1] > 16 && azar(s) < .5 ? dif[2] - 12 : Math.min(99, dif[2] + 13); if (dif[2] - dif[1] >= 3) mete(false, '¿Y qué mejoró contigo? Nada.', [`${T[dif[0]]}: subió de ${dif[1]} a ${dif[2]} puntos.`, 'El dato es correcto y sale en pantalla.'], ['Muchas cosas. No alcanza el tiempo.', 'Sí alcanzaba.'], [`${T[dif[0]]}: subió de ${dif[1]} a ${lleg} puntos.`, `Un periodista te corrige: llegó a ${dif[2]}.`]);
    }
    const fijas = mezcla(l.filter(q => q.fijo)), otras = mezcla(l.filter(q => !q.fijo)), r = mezcla(fijas.slice(0, 3).concat(otras).slice(0, 4));
    const N2 = C.NIVELES[s.ni + 1], z = N2.zonas.find(z => z.id === s.nuevaProm.z).n;
    r.push({ tuya: true, q: 'Te toca preguntar. ¿Por dónde le entras?', op: RV.ESTILOS.map((y, i) => y.id === s.riv.est ? { t: art(y.ataque.replace('{zona}', z)), r: 'Diste justo en su punto débil.', v: 3, dice: y.cae } : { t: art(y.ataque.replace('{zona}', z)), r: 'Tenía la respuesta preparada.', v: -.5, dice: RV.ESQUIVA[i % 2] }) });
    for (const q of r) mezcla(q.op); s.deb = { i: 0, pts: 0, r };
  }
  // j = respuesta elegida, o -1 si se acabó el tiempo
  function contesta(s, j) {
    const D = s.deb, q = D && D.r[D.i]; if (!q || s.fase !== 'debate') return null; const o = q.op[j] || { t: '…', r: 'Se acabó el tiempo. El silencio se hizo largo.', v: SILENCIO };
    D.i++; D.pts += o.v; s.votos += o.v; return { ...o, ronda: D.i, fin: D.i >= D.r.length };
  }
  function cierraDebate(s) { if (s.fase === 'debate') { s.fase = 'eleccion'; s.debPts = s.deb.pts; s.deb = null; } }

  // ---------- crisis ----------
  // Situaciones de improviso (crisis.js). Lo sorpresivo es cuándo llegan; el resultado sale de lo que decides y de cómo gobernaste.
  // s.kt: turnos en que tocan. s.kv: las que ya salieron en este mandato. s.cris: la de este periodo; aparece al resolver `tras` pendientes o, a más tardar, al cerrar.
  // s.eco: consecuencia que llega en un cierre posterior. s.tapado: lo que escondiste y vuelve en campaña.
  function abreCrisis(s) {
    const T = turnos(s), a = Math.round(12 / mt(s)), entre = (x, y) => x + Math.floor(azar(s) * (y - x + 1)), m = Math.floor((a + T) / 2);          // nada en el primer año
    s.kt = [entre(a, m - 1), entre(m + (T > 6 ? 1 : 0), T - 1)]; s.kv = []; s.cris = null; s.eco = null;
  }
  const defK = s => K.LISTA.find(x => x.id === s.cris.id);
  // Qué crisis puede tocar hoy y con cuánta probabilidad, según cómo vienes gobernando
  function pesosCrisis(s) {
    const ob = s.obras.filter(o => !o.lista), dir = s.obras.some(o => o.modo === 'directa'), a = aprob(s), p = {
      audio: s.ger.some(Boolean) ? s.ger.some(y => y && y.def === 'mano') ? 3 : 1.2 : 0, reportaje: s.obras.length ? dir ? 3 : 1.2 : 0, extorsion: ob.length ? 1.5 : 0,
      desalojo: 1, desastre: 1.6, aliado: s.con < 55 ? 2 : 1, paro: a < 55 ? 2.4 : 1, gabinete: s.con < 45 ? 2.4 : 1.2, mocion: s.con < 45 || s.riv.f > 50 ? 2.6 : 1 };
    return K.LISTA.filter(x => p[x.id] && x.en.includes(s.ni) && !s.kv.includes(x.id)).map(x => [x, p[x.id]]);
  }
  const malGobierno = s => aprob(s) < 45 || s.con < 32 || s.r >= 45;
  function planeaCrisis(s) {
    s.cris = null; if (!K || s.t * mt(s) < 12) return; if (s.fis && !s.kv.includes('allanamiento')) return armaCrisis(s, 'allanamiento', 1);          // la Fiscalía ya abrió investigación
    const toca = s.kt.includes(s.t), extra = !toca && s.kv.length < 3 && malGobierno(s) && azar(s) < (mt(s) === 1 ? .07 : .4); if (!toca && !extra) return;
    const l = pesosCrisis(s); let x = azar(s) * l.reduce((a, y) => a + y[1], 0); const e = l.find(y => (x -= y[1]) < 0) || l[0]; if (e) armaCrisis(s, e[0].id, 1 + Math.floor(azar(s) * 3));
  }
  function armaCrisis(s, id, tras) {
    const N = nivel(s), c = s.cris = { id, tras, visto: false, hecha: false, z: null, lugar: null, pos: null, i: -1 }, pone = (z, L) => { c.z = z; c.lugar = L ? L[0] : zdef(s, z).n; c.pos = L ? L[1] : null; };
    if (id === 'audio') { const l = s.ger.map((y, i) => [y, i]).filter(x => x[0]); c.i = (l.find(([y]) => y.def === 'mano') || l.find(([y]) => y.tipo === 'cuota') || elige(s, l))[1]; }
    if (id === 'reportaje' || id === 'extorsion') { const l = s.obras.filter(o => id === 'reportaje' || !o.lista), o = l.find(o => id === 'reportaje' && o.modo === 'directa') || elige(s, l); c.obra = o.uid; c.modo = o.modo; pone(o.z, [o.lugar, o.pos]); }
    if (id === 'desalojo') { const z = s.zonas.slice().sort((a, b) => a.a - b.a)[Math.floor(azar(s) * Math.min(3, s.zonas.length))].id; pone(z, sitio(s, z, 'sitio', ocupados(s))); }
    if (id === 'desastre') {
      const cerros = s.ni || K.QUEBRADAS.includes(s.dist), l = K.DESASTRES.filter(d => (!d.en || d.en.includes(s.ni)) && (!d.quebrada || cerros) && (!d.lluvia || mt(s) > 6 || fecha(s).k < 6)), zs = N.zonas.map(z => z.id);
      const baraja = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; baraja(zs);
      c.tipo = elige(s, l).id; c.partes = baraja([0, 1, 2]).map((k, i) => ({ k, z: zs[i % zs.length], t: Math.floor(azar(s) * 3) }));
    }
  }
  const resueltosHoy = s => s.prob.filter(p => p.hecho).length + (s.dec && s.dec.hecha && !s.dec.nada ? 1 : 0);
  // ¿Ya le toca aparecer? `cerrando`: el jugador quiere cerrar el periodo, así que no se puede esquivar
  function tocaCrisis(s, cerrando) {
    if (!K || s.fase !== 'gestion' || s.jura || falta(s) >= 0) return false;
    if (s.r >= FISCAL && s.t * mt(s) >= 12 && !s.kv.includes('allanamiento') && (!s.cris || !s.cris.visto && s.cris.id !== 'allanamiento')) armaCrisis(s, 'allanamiento', 0);          // riesgo crítico: se adelanta a cualquier otra
    const c = s.cris; if (!c || c.hecha) return false;
    if (c.id === 'extorsion' && !s.obras.some(o => o.uid === c.obra && !o.lista) || c.id === 'audio' && !s.ger[c.i]) { s.cris = null; return false; }
    return cerrando || c.visto || resueltosHoy(s) >= c.tras;
  }
  // Lo que se muestra y las opciones ya armadas
  function crisis(s) {
    const c = s.cris, d = defK(s), y = c.i >= 0 ? s.ger[c.i] : null, o = c.obra && s.obras.find(o => o.uid === c.obra), D = c.tipo && K.DESASTRES.find(x => x.id === c.tipo), min = t => s.ni === 2 ? t.replace('gerente', 'ministro') : t;
    const t = pon(s, d.t.replace('{quien}', y ? y.n : '').replace('{area}', y ? baja(nivel(s).planes[c.i][0]) : '').replace('{que}', D ? D.q : '').replace('{obra}', o ? baja(o.n) : ''), c);
    const op = D ? c.partes.map(p => { const [cu, f, bien, mal, tb, tm, cau] = K.RESCATE[p.k]; return Object.assign([zdef(s, p.z).n, cu > s.p ? 0 : cu, f, bien, mal, tb, tm, cau, K.PARTES[p.k][p.t], {}], { cau, z: p.z }); })
      : d.op.map(o => Object.assign(o.slice(), { cau: o.cau, 8: min(o[8]), 0: y && y.gen === 'm' ? o[0].replace('Botarlo', 'Botarla').replace('Defenderlo', 'Defenderla') : o[0] }));
    const pista = y && y.sabe ? y.def === 'mano' ? 'Tu informe ya hablaba de pagos por debajo.' : 'Tu último informe no encontró pagos raros.' : '';
    return { id: c.id, escena: c.tipo || c.id, n: D ? D.n : d.n, t, pista, op, z: c.z, pos: c.pos, lugar: c.lugar, quien: y };
  }
  // La noticia pega apenas aparece, una sola vez aunque se recargue la página. Devuelve cuánto costó.
  function estalla(s) {
    const c = s.cris, d = defK(s); if (!c.visto) { c.visto = true; const p = s.p; aplica(s, d.golpe, c.z, 0); s.m.sale += Math.max(0, p - s.p); } return resumen(s, d.golpe, 0);
  }
  // i = opción elegida, o -1 si se acabó el tiempo
  function enfrenta(s, i) {
    const c = s.cris; if (!c || c.hecha || s.fase !== 'gestion') return null; const d = defK(s), x = crisis(s), o = x.op[i]; if (o && o[1] > s.p) return null; estalla(s);
    const z = o && o.z || c.z, area = c.i >= 0 ? nivel(s).planes[c.i][1][0] : 0, titulo = `${x.n}: ${o ? baja(o[0]) : 'no reaccionaste a tiempo'}`; let r, ex;
    if (o) { r = tira(s, o, z, area, !c.z && !o.z, c.lugar || '', titulo); ex = o[9] || {}; }
    else { const [fx, txt, e = {}] = d.no; aplica(s, fx, z, 0); s.m.total++; anota(s, titulo, peso(fx), c.lugar || ''); r = { ok: false, tarde: true, cau: [], txt, costo: 0, fx: resumen(s, fx, 0) }; ex = e; }
    const va = v => v === true || v === 'mal' && !r.ok; c.visto = c.hecha = true; s.kv.push(c.id);
    if (va(ex.tapa)) s.tapado = d.tapado; if (ex.eco) s.eco = { t: s.t, n: ex.eco[0], fx: ex.eco[1] };
    if (va(ex.para)) { const y = s.obras.find(y => y.uid === c.obra); if (y) { y.falta++; y.tot = (y.tot || 1) + 1; y.atraso = true; } }
    if (ex.bota) { const y = s.ger[c.i]; if (y && y.b != null) { aplica(s, 'c-6'); s.cj.b[y.b].an -= 1; } s.ger[c.i] = null; }
    s.m.crisis = (s.m.crisis || 0) + 1; return { ...r, tapa: va(ex.tapa), moc: s.jaque };
  }
  // ---------- lado oscuro ----------
  // Los textos y números están en oscuro.js. s.osc acompaña toda la carrera:
  // din: dinero escondido. pr: pruebas en tu contra, de 0 a 100. l: quiénes lo saben ({ falta: cierres que aguanta sin hablar }). hizo: trampas de este periodo.
  // caso: { fase: 'abierto' | 'audiencia', t, freno }. En 'audiencia', si al cerrar sigues con pruebas de sobra y ningún juez la postergó, vas a prisión.
  // vis: visita de este periodo. no: veces que dijiste que no. tot: trampas en toda la carrera. conf: ya confesaste.
  function oscuroNuevo() { return { din: 0, pr: 0, l: [], caso: null, hizo: 0, vis: null, no: 0, tot: 0, conf: false }; }
  // Al cambiar de cargo cambia el valor de cada unidad de dinero y cuánto dura cada periodo
  function mudaOscuro(s, dinero, tiempo) { const X = s.osc; X.din = r2(X.din * dinero); X.hizo = 0; X.vis = null; for (const y of X.l) if (!esLeal(y)) y.falta = Math.max(1, Math.round(y.falta * tiempo)); if (X.caso) X.caso.t = -1; }
  const LEAL = 999, esLeal = y => y.falta > 500;
  function sabe(s, tipo, peso, que) {
    const X = s.osc, [n, gen] = (p => [`${p[0]} ${elige(s, G.APELLIDOS)}`, p[1]])(elige(s, G.NOMBRES)), m = 12 + azar(s) * 18;
    X.l.push({ uid: ++s.uid, n, gen, rol: elige(s, O.ROL[tipo])[gen === 'm' ? 1 : 0], tipo, que, peso, falta: azar(s) < O.LEAL ? LEAL : Math.max(2, Math.round(m / mt(s)) + (mt(s) > 6 ? 1 : 0)), pago: 0 }); X.tot++; if (s.m) s.m.osc = (s.m.osc || 0) + 1;
  }
  const dice = (t, y) => t.replace('{pct}', y.que.pct || '').replace('{obra}', y.que.obra || '').replace('{a}', y.que.a || '');
  const loSabe = y => dice(O.SABE[y.tipo], y), nervioso = y => y.falta <= 1, callarC = y => r2(O.CALLA.c * (1 + y.pago * O.CALLA.sube));
  const quedaT = s => Math.max(0, O.TOPE[mt(s)] - s.osc.hizo), cobrables = s => s.obras.filter(o => !o.lista && !o.dz), diezmo = (s, o, k) => r2(costoObra(s, o) * O.DIEZMO[k].pct);
  const opJuez = Object.assign(O.JUEZ.op.slice(), { cau: O.JUEZ.op[7] }), causaJuez = s => causas(s, opJuez, null, 0, true);
  // Qué se puede hacer hoy y, si no, por qué
  function turbios(s) {
    const X = s.osc, q = quedaT(s), falta = c => X.din + 1e-9 < c ? 'No te alcanza el dinero escondido' : '', lleno = q ? '' : 'Ya te arriesgaste bastante en este periodo';
    return { diezmo: lleno || (cobrables(s).length ? '' : 'Necesitas una obra en marcha que no hayas cobrado'), apoyo: lleno || falta(O.APOYO.c), juez: !X.caso && s.r < O.JUEZ.desde ? 'Todavía no tienes un caso que frenar' : X.caso && X.caso.freno ? 'Ya lo hiciste en este periodo' : lleno && !(X.caso && X.caso.fase === 'audiencia') ? lleno : falta(O.JUEZ.c), confiesa: X.caso ? X.conf ? 'Ya confesaste una vez' : '' : 'No hay un caso abierto' };
  }
  // Hace la trampa. x: { obra, k } para el diezmo, uid para callar a alguien
  function turbio(s, id, x) {
    if (s.fase !== 'gestion') return null; const X = s.osc, W = turbios(s); let ok = true, txt = O.HECHO[id], fx = '';
    if (id === 'calla') { const y = X.l.find(y => y.uid === x), c = y && callarC(y); if (!y || c > X.din + 1e-9) return null; X.din = r2(X.din - c); y.pago++; y.falta += O.CALLA.mas[mt(s)]; aplica(s, O.CALLA.fx); return { ok, txt, id }; }
    if (W[id] == null || W[id]) return null;
    if (id === 'diezmo') {
      const o = cobrables(s).find(o => o.uid === x.obra), D = O.DIEZMO[x.k]; if (!o || !D) return null; X.din = r2(X.din + diezmo(s, o, x.k)); o.dz = D.pct; o.d = Math.max(1, Math.round(o.d * D.rinde)); if (o.a) o.a = Math.max(1, Math.round(o.a * D.rinde));
      fx = `r+${D.r}`; X.hizo++; sabe(s, 'diezmo', D.peso, { pct: D.pct * 100, obra: baja(o.n) });
    } else if (id === 'apoyo') { X.din = r2(X.din - O.APOYO.c); fx = O.APOYO.fx; X.hizo++; sabe(s, 'apoyo', O.APOYO.peso, {}); }
    else if (id === 'juez') {
      ok = causaJuez(s).every(c => c.ok); X.din = r2(X.din - O.JUEZ.c); X.hizo++; const aud = X.caso && X.caso.fase === 'audiencia';
      if (ok) { fx = O.JUEZ.fx; if (X.caso) X.caso.freno = true; if (aud) txt = O.HECHO.juezaplaza; sabe(s, 'juez', O.JUEZ.peso, {}); } else { fx = O.JUEZ.mal; txt = O.HECHO.juezmal; X.pr = lim(X.pr + O.JUEZ.pruebas); X.tot++; }
    } else if (id === 'confiesa') { X.conf = true; X.din = 0; X.l = []; X.pr = Math.min(X.pr, O.CONFIESA.deja); X.caso = null; fx = O.CONFIESA.fx; anota(s, 'Confesar ante la Fiscalía', -6); }
    aplica(s, fx); return { ok, txt, id, cau: id === 'juez' ? causaJuez(s) : [] };
  }
  // Lo que pasa al cerrar: hablan los que se cansaron, avanza el caso. Devuelve true si vas a prisión
  function sombra(s, n, fotos) {
    const X = s.osc, k = X.caso; X.hizo = 0; X.vis = null; if (!X.l.length && !X.pr && !k) return false;
    if (k && k.fase === 'audiencia') {
      if (!k.freno && X.pr >= O.PRESO) { n.push({ m: 1, t: 'Un juez ordenó prisión preventiva. Sales de tu despacho con chaleco de detenido.' }); return true; }
      k.fase = 'abierto'; k.t = s.t; n.push({ m: 0, t: k.freno ? 'Se postergó tu audiencia. La Fiscalía ya pidió otra fecha.' : 'El juez no encontró pruebas suficientes para mandarte a prisión.' });
    }
    if (k) k.freno = false;
    for (const y of X.l) if (!esLeal(y)) y.falta--;
    if (X.pr && !(k && k.fase === 'audiencia')) mira(s, 'Las pruebas se enfrían', () => { X.pr = lim(X.pr - O.OLVIDO * mt(s)); });
    const hablan = X.l.filter(y => y.falta <= 0); X.l = X.l.filter(y => y.falta > 0);
    for (const y of hablan) {
      const [tit, que] = O.DIJO[y.tipo]; mira(s, `${y.n} habló con la Fiscalía`, () => { X.pr = lim(X.pr + y.peso); aplica(s, O.HABLA.find(h => y.peso >= h[0])[1]); }); anota(s, `${y.n} contó lo que sabía`, -7);
      n.push({ m: 1, t: `${y.n} declaró ante la Fiscalía: contó que tu gobierno ${dice(que, y)}.` }); fotos.push({ t: tit, b: `${y.n}, ${baja(y.rol)}, declaró que ${genero(s, nivel(s).cargo).replace(/ de.*/, '').toLowerCase().replace(/^/, s.gen === 'm' ? 'la ' : 'el ')} ${dice(que, y)}.${y.pago ? ' También contó que le pagaron para callar.' : ''}`, esc: 'declara' });
    }
    if (!X.caso && X.pr >= O.ABRE) {
      X.caso = { fase: 'abierto', t: s.t, freno: false }; mira(s, 'La Fiscalía te abrió un caso', () => aplica(s, O.INICIA)); n.push({ m: 1, t: `La Fiscalía te abrió un caso por corrupción. Si junta ${O.PRESO} puntos de pruebas, pedirá tu prisión.` });
      mensaje(s, { tipo: 'aviso', de: 'Tu abogado', a: 'Tienes un caso abierto', t: 'Cuida a quienes saben algo: cada declaración suma pruebas. Mira cómo va en la sección Bajo la mesa.' });
    } else if (X.caso && X.pr < O.CIERRA) { X.caso = null; n.push({ m: 0, t: 'La Fiscalía archivó tu caso: nadie más declaró.' }); }
    else if (X.caso) {
      mira(s, 'Tu caso sigue en las noticias', () => aplica(s, suave(s, O.CASO, .2)));
      if (X.caso.fase === 'abierto' && X.pr >= O.PRESO && X.caso.t < s.t) { X.caso.fase = 'audiencia'; n.push({ m: 1, t: 'La Fiscalía pidió tu prisión preventiva. La audiencia es al cerrar el próximo periodo.' }); mensaje(s, { tipo: 'aviso', de: 'Tu abogado', a: 'Piden tu prisión', t: 'La audiencia es al cerrar este periodo. Si llegas igual que hoy, no sales libre.' }); }
    }
    for (const y of X.l) if (nervioso(y)) n.push({ m: 1, t: `${y.n} está por hablar. ${loSabe(y)}.` });
    return false;
  }
  // Alguien te ofrece algo. Deja de pasar si dijiste que no tres veces
  function visitaNueva(s) {
    const X = s.osc; if (X.no >= 3 || !s.t || azar(s) > O.VISITA * (mt(s) === 1 ? .2 : 1)) return; const W = turbios(s), l = [];
    if (!W.juez) l.push('abogado', 'abogado'); if (!W.apoyo && s.con < 45) l.push('operador', 'operador'); if (!W.diezmo) l.push('contratista'); if (!l.length) return;
    const id = elige(s, l); X.vis = { id, obra: id === 'contratista' ? elige(s, cobrables(s)).uid : null };
  }
  function visita(s) {
    const v = s.osc.vis; if (!v || s.fase !== 'gestion') return null; const D = O.VISITAS[v.id], o = v.obra && cobrables(s).find(o => o.uid === v.obra); if (v.obra && !o || turbios(s)[{ contratista: 'diezmo', operador: 'apoyo', abogado: 'juez' }[v.id]]) return null;
    return { ...D, id: v.id, obra: o, t: D.t.replace('{obra}', o ? baja(o.n) : '') };
  }
  // 'no' te vas sin más; 'denuncia' lo cuentas
  function rechaza(s, denuncia) { const X = s.osc; if (!X.vis) return null; X.vis = null; X.no++; if (denuncia) aplica(s, O.NIEGA); return { ok: true, txt: denuncia ? 'Lo cuentas en la Fiscalía. La gente lo celebra; a varios políticos no les gusta.' : 'Subes la ventana y te vas. Mañana hay que trabajar.' }; }
  // Al dejar el cargo ya no hay quien te cuide. despues: 'preso' o 'libre' (si hubo trampas)
  function epilogo(s) { const X = s.osc; if (s.motivo === 'prision' || !X.tot) return; const t = X.pr + X.l.reduce((a, y) => a + (esLeal(y) ? 0 : y.peso), 0) * O.DESPUES; s.despues = t >= O.PRESO ? 'preso' : 'libre'; }

  // Con una moción nacida de una crisis hace falta más apoyo que con la que nace sola
  const vaca = s => s.jaque ? 36 : VACA;

  const VACA = 18, FISCAL = 70;
  // Cierra el periodo. `cau` explica cada cambio: { indicador: [{ n: causa, d: cuánto }] }
  function termina(s) { if (!s.dec.hecha || falta(s) >= 0 || GD.obliga(s) || tocaCrisis(s, true)) return null; try { const r = cierra(s); r.cau = libro; return r; } finally { libro = null; } }
  function cierra(s) {
    const DET = GD.on(s), n0 = []; libro = {}; if (DET) GD.delega(s, n0);
    const m = mt(s), n = n0, antes = aprob(s), N = nivel(s), olvidos = s.prob.filter(p => !p.hecho).length, hechas = s.hechas, ej = ejecucion(s), logradas = metas(s).filter(m => m.ok); s.ejFin = ej; let roto = null;
    for (const x of s.buzon) if (x.tipo === 'inaugura' && !x.hecho && x.turno < s.t) x.hecho = 'vencida';
    const zon = z => zdef(s, z).n;
    trabaja(s, n); const debia = s.deuda > 0, fijos = fijo(s), gaste = propio(s) - s.g0; let paradas = 0;
    if (s.eco && (s.t > s.eco.t || s.t === turnos(s) - 1)) { const x = s.eco; s.eco = null; mira(s, 'Volvió algo que creías resuelto', () => aplica(s, x.fx)); n.push({ m: 1, t: x.n }); }
    sinReparto(s, n);
    const crece = [], fotos = [], nota = p => ({ id: p.id, z: p.z, dim: p.dim, lugar: p.lugar, pos: p.pos, g: 2 }), queda = s.t < turnos(s) - 1 && !g.SINCRECER;
    for (const p of s.prob) if (!p.hecho) {
      const d = defP(s, p); mira(s, `${p.g ? 'Ignoraste la protesta' : 'Sin atender'}: ${baja(p.g ? origen(s, p).n : d.n)} en ${zon(p.z)}`, () => aplica(s, d.no, p.z, p.dim)); s.m.olvido++; anota(s, (p.g ? 'Ignorar una protesta: ' : 'No atender: ') + baja(origen(s, p).n), peso(d.no), p.lugar);
      n.push({ m: 1, z: p.z, c: 1, t: `Nadie atendió: ${d.n.toLowerCase()} en ${p.lugar}.` });
      if (p.g) fotos.push(RECLAMOS.portada(origen(s, p), p, m, s.ni, zon(p.z))); else if (queda) crece.push(nota(p));
    } else if (p.firma && queda) crece.unshift({ ...nota(p), v: 1, ...(p.firma === 1 ? { acta: 1 } : { sin: 1 }) });
    // Vuelven primero las protestas aplazadas y después los reclamos de las zonas que menos te aprueban
    crece.sort((a, b) => (b.v || 0) - (a.v || 0) || zest(s, a.z).a - zest(s, b.z).a); s.crece = crece.slice(0, RECLAMOS.TOPE);
    for (const x of s.crece) if (!x.v) n.push({ m: 1, z: x.z, t: `Nadie atendió «${baja(origen(s, x).n)}» en ${x.lugar}. Los vecinos ya convocan a una protesta.` });
    for (const f of fotos) f.b = art(f.b);
    s.m.portadas = (s.m.portadas || 0) + fotos.length;
    if (s.inc && s.inc.visto && !s.inc.hecho) { mira(s, `Accidente sin atender en ${zon(s.inc.z)}`, () => aplica(s, defA(s).no, s.inc.z, 2)); n.push({ m: 1, z: s.inc.z, c: 1, t: `Nadie atendió el accidente en ${s.inc.lugar}.` }); }
    if (DET) { s.gd.tot += s.prob.length; s.gd.at += s.prob.filter(p => p.hecho).length; GD.sirve(s); } else N.planes.forEach(([, d], i) => { for (const z of s.zonas) for (const k of d) z.q[k] = lim(z.q[k] + R.efectoPlan[s.tope[i]] * m * (.75 + z.q[k] / 200 * (s.tope[i] < 2 ? 1 : -1) + .25)); });
    const entrega = o => { o.lista = true; s.hechas++; mira(s, `Obra entregada en ${zon(o.z)}: ${baja(o.n)}`, () => aplica(s, `q+${o.d} a+${o.a || 9} h+1`, o.z, o.dim)); anota(s, o.n, o.d * .4 + 8, o.lugar); invita(s, o); n.push({ m: 0, z: o.z, c: 1, t: `Obra entregada en ${o.lugar}: ${o.n.toLowerCase()}.` }); };
    for (const o of s.obras) if (!o.lista) {
      if (debia) { paradas++; continue; }          // sin pago, la constructora se va y este periodo no avanza
      if (DET && o.et != null) { if (GD.trabajaObra(s, o, n)) entrega(o); continue; }
      const y = s.ger[areaDe(s, o.dim)], tarde = !y || y.vir !== 'orden' && (y.def === 'lento' || y.cap < R.flojo - (s.perfil === 'tecnico' ? 12 : 0));
      if (o.modo === 'licitacion' && o.falta === 1 && !o.atraso && tarde) { const por = y ? `${y.n} no llegó con los plazos` : 'no hay gerente a cargo'; o.atraso = true; mensaje(s, { tipo: 'aviso', de: 'Oficina de Obras', a: `Se atrasa: ${o.n.toLowerCase()}`, t: `La obra en ${o.lugar} necesita un periodo más: ${por}. El presupuesto no cambia.` }); n.push({ m: 1, z: o.z, t: `Se atrasa la obra en ${o.lugar}: ${por}.` }); continue; }
      if (--o.falta <= 0) entrega(o);
    }
    if (paradas) n.push({ m: 1, t: `${paradas === 1 ? 'Una obra está paralizada' : `${paradas} obras están paralizadas`}: no le pagas a la constructora.` });
    desgasta(s, n, m);
    for (const b of s.cj.b) if (b.deb && s.t >= b.deb.t) { roto = { z: b.deb.z }; b.deb = null; b.an -= 2; mira(s, `Compromiso roto con ${nomB(s, b)}`, () => aplica(s, 'c-6 h-2')); anota(s, `Romper un compromiso con ${nomB(s, b)}`, -5); n.push({ m: 1, z: b.z, t: `${nomB(s, b)}: no hiciste la obra que prometiste en ${zdef(s, b.z).n}.` }); }
    creceRival(s, olvidos, s.hechas - hechas, antes); s.crit = DET && s.t % 3 !== 2 ? null : critica(s, roto);          // mes a mes, critica una vez por trimestre
    if (N.id === 'pais' && s.riv.f > 60) { mira(s, `${s.riv.n} junta votos en tu contra`, () => aplica(s, suave(s, 'c-4', .1))); if (mt(s) > 1 || s.t % 4 === 0) n.push({ m: 1, c: 1, t: `${s.riv.n} junta votos en tu contra en el Congreso.` }); }
    const gasto = servicios(s), resto = porCobrar(s), premio = r2(logradas.reduce((a, x) => a + x.premio, 0)), neto = entra(s) - gasto - fijos;
    mira(s, s.cob.t ? 'Lo que faltaba cobrar de tus ingresos' : 'Ingresos del periodo', () => s.p += resto); if (premio) mira(s, `Premio del MEF por ${logradas.length === 1 ? 'una meta cumplida' : `${logradas.length} metas cumplidas`}`, () => s.p += premio);
    mira(s, 'Gasto en servicios', () => s.p -= gasto); if (fijos) mira(s, 'Mantener tus obras', () => s.p -= fijos); s.m.entra += resto + premio; s.m.sale += gasto + fijos; s.m.fijo = (s.m.fijo || 0) + fijos;
    s.gas = s.gas.concat(r2(gaste - premio)).slice(-2); s.tope = s.plan.slice(); s.cob = { n: 0, t: 0, x: 0 }; s.ges = 0;
    s.g0 = propio(s); const quiebra = cuentas(s, n); s.m.debe = Math.max(s.m.debe || 0, s.deuda);
    // La opinión de cada zona se acerca poco a poco a la calidad de sus servicios
    const k = 1 - Math.pow(1 - R.ritmoAprob, m), va = s.zonas.map(z => ({ z, d: (calidad(s, z) + 4 - z.a) * k, w: (calidad(s, z) + 4 - z.a) * k * zdef(s, z.id).pop }));
    const lados = [va.filter(x => x.d < 0).sort((a, b) => a.w - b.w), va.filter(x => x.d > 0).sort((a, b) => b.w - a.w)];
    lados.forEach((l, bien) => l.forEach((x, i) => mira(s, i < 2 ? bien ? `${zon(x.z.id)} nota mejores servicios` : `${zon(x.z.id)} espera más en ${N.temas[x.z.q.indexOf(Math.min(...x.z.q))].toLowerCase()}` : bien ? 'Otras zonas notan mejoras' : 'Otras zonas esperan mejores servicios', () => { x.z.a = lim(x.z.a + x.d); })));
    mira(s, 'Desgaste del cargo', () => { for (const z of s.zonas) z.a = lim(z.a - R.desgaste * m / 2); });
    // Guardar el dinero sin hacer obras cuesta apoyo. El primer periodo solo avisa.
    if (DET) { GD.cierraMes(s, n); GD.ingresa(s, premio); } else if (ej < EJ_MIN) { if (s.t) mira(s, `Solo ejecutaste el ${ej}% del dinero para obras`, () => aplica(s, `A-${r1(1 + (EJ_MIN - ej) / 30 * 4)} c-${s.ni === 2 ? 6 : 3}`)); n.push({ m: 1, c: s.t ? 1 : 0, t: `Solo ejecutaste el ${ej}% del dinero para obras. ${s.t ? 'Pierdes aprobación y apoyo político' : `Desde el próximo periodo, menos de ${EJ_MIN}% te costará apoyo`}.` }); }
    mira(s, 'Pasa el tiempo sin líos nuevos', () => s.r = lim(s.r - .25 * m)); mira(s, aprob(s) > 45 ? 'Te respaldan porque la gente te aprueba' : 'Se alejan porque la gente no te aprueba', () => s.con = lim(s.con + (aprob(s) - 45) * .012 * m * (DET && GD.X(s).LAZO || 1)));
    s.m.h.push([r1(aprob(s)), r2(s.p)]);
    if (sombra(s, n, fotos)) return fin(s, 'prision', n);
    if (s.r >= 100) return fin(s, 'fiscalia', n);
    if (quiebra) return fin(s, 'quiebra', n);
    s.fis = s.r >= FISCAL; if (s.fis) { mira(s, 'Investigación de la Fiscalía', () => aplica(s, 'A-7 h-8 r-8')); n.push({ m: 1, t: `La Fiscalía abre una investigación: tu riesgo legal pasó de ${FISCAL}.` }); }
    else if (s.r >= FISCAL - 15) n.push({ m: 1, t: `La Fiscalía mira tus contratos. Si tu riesgo legal llega a ${FISCAL}, abre una investigación.` });
    // Vacancia en dos pasos: primero se presenta la moción y recién en el cierre siguiente se vota
    if (s.con < vaca(s) && s.mocion) return fin(s, 'vacancia', n);
    if (s.mocion && s.con >= vaca(s)) { s.m.salvo = 1; n.push({ m: 0, t: 'La moción de vacancia no juntó los votos.' }); }
    s.jaque = false; s.mocion = s.con < VACA; if (s.mocion) { n.push({ m: 1, t: `Presentaron una moción de vacancia. Si tu apoyo sigue debajo de ${VACA}% al cerrar el próximo periodo, dejas el cargo.` }); }
    else if (s.con < VACA + 8) n.push({ m: 1, t: `${N.consejo}: ya hablan de sacarte del cargo.` });
    const consulta = avanzaRevocatoria(s, n, ej, antes); if (consulta && consulta.fuera) { n.forEach(x => x.t = art(x.t)); return { ...fin(s, 'revocatoria', n), consulta }; }
    n.forEach(x => x.t = art(x.t)); s.noticias = n; const res = { n, neto, fotos, consulta, dif: aprob(s) - antes };
    s.t++;
    if (s.t >= turnos(s)) { balance(s); return res; }
    if (DET) GD.abreMes(s, n); s.libres = topeObras(s); problemasNuevos(s); decisionNueva(s); accidenteNuevo(s); planeaCrisis(s); avisaRitmo(s, n); visitaNueva(s); return res;
  }
  // Deja trabajar al equipo hasta `max` meses. Para antes si algo necesita al alcalde. Junta las causas de todos los cierres.
  const espera = s => s.fase !== 'gestion' || !s.dec.hecha || falta(s) >= 0 || GD.obliga(s) || GD.on(s) && GD.algo(s) || !!s.deuda || s.mocion || !!s.osc.caso || !!(s.rev && s.rev.fase === 'consulta' && !s.rev.hizo) || !!(g.COMEDORES && g.COMEDORES.toca(s)) || tocaCrisis(s, true) || s.osc.l.some(nervioso) || s.prob.some(p => p.g && !p.hecho && !s.gd.del[areaDe(s, p.dim)]);
  function adelanta(s, max) {
    if (!GD.on(s) || espera(s)) return null; const cau = {}, n = [], fotos = []; let k = 0, r, consulta = null;
    while (k < max && s.fase === 'gestion' && !espera(s)) { r = termina(s); if (!r) break; k++; n.push(...r.n); fotos.push(...(r.fotos || [])); consulta = consulta || r.consulta; for (const x in r.cau) for (const c of r.cau[x]) { const l = cau[x] = cau[x] || [], o = l.find(o => o.n === c.n); if (o) o.d += c.d; else l.push({ ...c }); } if (r.consulta || r.fin) break; }
    return k ? { ...r, k, n, cau, fotos, consulta } : null;
  }
  function registra(s, final) {
    const f = nivel(s), z = s.promesa && zest(s, s.promesa.z), cump = z ? z.q[s.promesa.dim] >= s.promesa.meta : null;
    const o = s.obras.filter(o => o.lista).sort((a, b) => b.d - a.d)[0];
    const x = { ni: s.ni, cargo: genero(s, f.cargo), corto: f.corto, de: f.inicio[0], a: fecha(s).anio - (fecha(s).k ? 0 : 1), aprob: Math.round(aprob(s)), obras: s.hechas, resueltos: s.resueltos, deuda: s.deuda || 0, promesa: s.promesa && s.promesa.n, cumplida: cump, ej: s.ejFin, prom: z ? [Math.min(Math.floor(z.q[s.promesa.dim]), cump ? 100 : s.promesa.meta - 1), s.promesa.meta] : null, obra: o && art(`${o.n.toLowerCase()} en ${o.lugar}`), final, voto: s.votoGanado || null, modo: s.anual ? 'rapida' : s.modo, caso: !!s.osc.caso || final === 'fiscalia' };          // `modo` y `caso` son para el puntaje (logros.js)
    x.a = Math.max(x.a, x.de); const w = s.m;
    x.m = { ...w, entra: r2(w.entra), sale: r2(w.sale), q1: [0, 1, 2, 3].map(i => Math.round(media(s, i))), c1: s.zonas.map(z => [z.id, Math.round(calidad(s, z))]), z: s.zonas.map(z => [z.id, Math.round(z.a)]), obras: s.obras.filter(o => o.lista).map(o => [o.n, o.lugar, o.pos]), r: Math.round(s.r), con: Math.round(s.con), ultimo: periodos(s, w.h.length - 1) };
    s.tray.push(x); return x;
  }
  function fin(s, motivo, n) { registra(s, motivo); s.noticias = n || []; s.fase = 'fin'; s.motivo = motivo; mira(s, 'Dejas el cargo antes de tiempo', () => s.h = lim(s.h - 15)); epilogo(s); return { n: n || [], fin: motivo }; }
  function balance(s) {
    const plan = GD.cobraPlan(s), x = registra(s, 'completo'); x.plan = plan; mira(s, x.cumplida ? 'Cumpliste tu promesa' : 'No cumpliste tu promesa', () => s.h = lim(s.h + (x.cumplida ? 8 : -9))); mira(s, 'Balance de tu mandato', () => s.h = lim(s.h + (x.aprob - 50) * .35 + Math.min(6, s.hechas)));
    if (s.deuda) mira(s, 'Dejaste deudas', () => s.h = lim(s.h - 8));
    s.puede = s.ni < C.NIVELES.length - 1 && x.aprob >= 45 && s.h >= 30 && !(s.osc.caso && s.osc.caso.fase === 'audiencia'); s.fase = 'balance';
    if (s.ni === C.NIVELES.length - 1) { s.fase = 'fin'; s.motivo = 'legado'; epilogo(s); }
  }
  function retira(s) { s.fase = 'fin'; s.motivo = s.puede ? 'retiro' : 'sin_partido'; epilogo(s); }

  function campana(s) {
    const x = s.tray[s.tray.length - 1]; s.fase = 'campana'; s.paso = 0; s.votos = 0;
    s.base = 27 + (x.aprob - 54) * .55 + (s.h - 50) * .12 - Math.max(0, s.r - 25) * .12 - s.ni * 4 - (s.riv.f - 40) * .12 - s.osc.pr * .1;
    s.opProm = opcionesPromesa(s, s.ni + 1);
    const hs = s.osc.caso ? 'caso' : s.tapado ? 'tapado' : s.r > 40 ? 'riesgo' : x.obra ? 'obra' : null;
    const c = C.campana.filter(e => !e.viejo).map(e => e.id).sort(() => azar(s) - .5);
    s.camp = hs ? ['h:' + hs, c[0]] : [c[0], c[1]]; if (s.osc.din >= O.CAMPANA) s.camp.push('o:viveres');
  }
  function eventoCampana(s) {
    const id = s.camp[s.paso - 1], x = s.tray[s.tray.length - 1]; if (id === 'o:viveres') return O.evento(O.CAMPANA);
    const e = id.startsWith('h:') ? C.historial[id.slice(2)] : C.campana.find(e => e.id === id);
    return { ...e, t: pon(s, e.t, { antes: x.corto, promesa: x.promesa || '', obra: x.obra || '' }).replace('{tapado}', s.tapado || '') };
  }
  function prometeCampana(s, i) { s.nuevaProm = s.opProm[i]; s.votos += 3; s.paso = 1; }
  function juegaCampana(s, i) { const o = eventoCampana(s).op[i], r = tira(s, o, null, 0, true); if (o.negro) { s.osc.din = r2(Math.max(0, s.osc.din - o.negro)); sabe(s, 'campana', 24, {}); } s.paso++; if (s.paso > s.camp.length) { s.fase = 'debate'; s.tapado = null; armaDebate(s); } return r; }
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
    if (!s.elec.gana) { s.fase = 'fin'; s.motivo = 'derrota'; s.elec = null; epilogo(s); return; }
    const t = s.elec.t; s.votoGanado = Math.round(t * 10) / 10; s.r *= .7; s.promesa = s.nuevaProm; s.elec = null; abreNivel(s, s.ni + 1, 52 + (t - 50) * .8);
  }
  g.MOTOR = { GD, espera, adelanta, entra, jefe, areaN, equipoDe, fases, costoObra, turbios, turbio, visita, visitaNueva, rechaza, loSabe, nervioso, callarC, quedaT, cobrables, diezmo, causaJuez, fijo, fijoObra, porPlan, topeMora, alcance, paga, pidePlazo, reparte, REP, pavimento, postes, agua, puedeAMano, MANO, tipoMano, cuida, costoCuidar, planeaCrisis, tocaCrisis, estalla, crisis, enfrenta, vaca, fuentes, cobra, porCobrar, alCerrar, servicios, gestiones, topeGes, gestiona, metas, ejecucion, EJ_MIN, VACA, FIRMAS, firmas, votoSi, DEFENSA, defiende, estilo, responde, contesta, cierraDebate, inaugura, inauguraTodas, invitaciones, avance, FIESTA, genero, votos, plazo, cargoDe, MODOS, R, lugares, nuevo, empieza, atiende, atiendeAccidente, defA, decide, obrasEn, construye, termina, retira, campana, eventoCampana, prometeCampana, juegaCampana, eleccion, trasEleccion, intencion, aprob, media, calidad, nivel, turnos, mt, periodo, fecha, soles, resumen, preve, topeObras, migra, foto, cambios, causas, pinta, FALLA, FISCAL, candidatos, nombra, falta, nomT, puesto, rango, informe, despide, gasta, texto, areaDe, zdef, zest, defP, defD, pon };
})(globalThis);
