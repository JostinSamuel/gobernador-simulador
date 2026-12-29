// Calles que el jugador elige en el mapa para pavimentar. Parte la red real del distrito en cuadras, dice cómo está cada una y mide un proyecto.
// No toca la pantalla ni el mapa. Lo que se construye vive en s.obras: una obra con `cu` (ids de cuadras) es de pavimento.
// La misma base sirve para obras futuras sobre el mapa (postes, agua): cuadras(fuente), cercanía y frente construido.
(function (g) {
  const redes = {}, bases = {}, lim = (x, a, b) => Math.max(a, Math.min(b, x));
  // Soles por metro según cómo está la cuadra, y cuánto se nota arreglarla. Una cuadra buena casi no aporta.
  const ESTADO = { t: { n: 'De tierra', sol: 1500, vale: 1500 }, h: { n: 'Con huecos', sol: 900, vale: 830 }, b: { n: 'En buen estado', sol: 900, vale: 70 } };
  const TRAMO = .12;                              // cada tramo suelto obliga a llevar la maquinaria otra vez
  const GASTADA = 45, CERCA = 45, SITIOS = { colegio: 'colegio', mercado: 'mercado', salud: 'centro de salud', policia: 'comisaría', hospital: 'hospital' };
  const PAREJO = new Set(['miraflores', 'sanisidro', 'sanborja', 'jesusmaria', 'lince', 'magdalena', 'pueblolibre', 'barranco', 'brena', 'surquillo', 'sanmiguel']);          // aquí no hay calles de tierra, solo con huecos

  const dentro = (a, x, y) => { let r = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) r = !r; return r; };
  function carga(fuente, d) { if (!redes[fuente]) redes[fuente] = { d, edif: null, listo: false, zonas: {} }; }
  // Casas del distrito: dan el frente construido de cada cuadra. Sin ellas, todas las cuadras pesan igual.
  function casas(fuente, E) { const R = redes[fuente]; if (R && !R.edif) { R.edif = E; R.zonas = {}; } }

  // ---------- la red partida en cuadras ----------
  function arma(fuente) {
    const R = redes[fuente]; if (!R || R.listo) return R; const d = R.d, c = d.meta.caja, O = [(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2], kx = 111320 * Math.cos(O[1] * Math.PI / 180), ky = 110600;
    R.m = p => [(p[0] - O[0]) * kx, (p[1] - O[1]) * ky]; R.cu = []; R.G = new Map(); const zs = d.zonas.map(z => { const ps = z.geometry.type === 'MultiPolygon' ? z.geometry.coordinates : [z.geometry.coordinates]; return { id: z.properties.id, ps, b: ps.map(p => p[0].reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])], [999, 999, -999, -999])) }; });
    const zona = p => { for (const z of zs) for (let i = 0; i < z.ps.length; i++) { const b = z.b[i]; if (p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3] && dentro(z.ps[i][0], p[0], p[1]) && !z.ps[i].slice(1).some(h => dentro(h, p[0], p[1]))) return z.id; } return null; };
    for (const f of d.calles) {
      const k = f.properties.k; if (f.properties.d !== 1 || k > 4) continue;
      for (const l of f.geometry.type[0] === 'M' ? f.geometry.coordinates : [f.geometry.coordinates]) for (const p of parte(R, l)) {
        const m = p.map(R.m); let t = 0, mitad = p[0]; for (let i = 1; i < m.length; i++) t += Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]);
        let s = 0; for (let i = 1; i < m.length; i++) { const e = Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]); if (s + e >= t / 2) { const q = (t / 2 - s) / (e || 1); mitad = [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * q, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * q]; break; } s += e; }
        const o = { id: R.cu.length, k, l: p, m, t, pos: mitad, z: zona(mitad) }; R.cu.push(o);
        for (let i = 1; i < m.length; i++) { const e = Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]), N = Math.ceil(e / 20) || 1; for (let q = 0; q <= N; q++) { const x = celda(m[i - 1][0] + (m[i][0] - m[i - 1][0]) * q / N, m[i - 1][1] + (m[i][1] - m[i - 1][1]) * q / N); const a = R.G.get(x); if (!a) R.G.set(x, [o]); else if (a[a.length - 1] !== o && !a.includes(o)) a.push(o); } }
      }
    }
    R.listo = true; return R;
  }
  const C = 40, celda = (x, y) => Math.floor(x / C) * 100003 + Math.floor(y / C);
  // Las líneas del mapa ya vienen cortadas en casi todas las esquinas. Las largas se parten en pedazos de hasta 120 m.
  function parte(R, l) {
    const m = l.map(R.m), s = [0]; for (let i = 1; i < m.length; i++) s.push(s[i - 1] + Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]));
    const t = s[s.length - 1]; if (t < 12) return []; const n = Math.ceil(t / 120); if (n === 1) return [l]; const sal = []; let i = 1, ini = l[0];
    for (let k = 1; k <= n; k++) { const f = t * k / n, p = [ini]; while (i < l.length - 1 && s[i] < f - .01) p.push(l[i++]); const q = (f - s[i - 1]) / (s[i] - s[i - 1] || 1), c = k === n ? l[l.length - 1] : [0, 1].map(j => l[i - 1][j] + (l[i][j] - l[i - 1][j]) * Math.min(1, q)); p.push(c); ini = c; sal.push(p); }
    return sal;
  }
  function dist(o, x, y) { let me = 1e9; for (let i = 1; i < o.m.length; i++) { const [ax, ay] = o.m[i - 1], dx = o.m[i][0] - ax, dy = o.m[i][1] - ay, t = lim(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); me = Math.min(me, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return me; }
  function cerca(R, x, y, r) { const v = new Set(); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of R.G.get(celda(x + i * C, y + j * C)) || []) v.add(o); const l = []; for (const o of v) { const d = dist(o, x, y); if (d <= r) l.push([o, d]); } return l; }
  const elegible = o => o.k > 2;                  // las avenidas grandes no las pavimenta el distrito

  // ---------- frente construido y vecindad, zona por zona ----------
  function zona(fuente, z) {
    const R = arma(fuente); if (!R) return null; if (R.zonas[z]) return R.zonas[z];
    const l = R.cu.filter(o => o.z === z && elegible(o)), F = new Map(), i = R.d.meta.orden.indexOf(z), [OX, OY] = R.d.meta.origen;
    if (R.edif) for (const r of R.edif) if (r[0] === i) {
      let x = r[2], y = r[3], a = R.m([x / 1e5 + OX, y / 1e5 + OY]); for (let j = 4; j < r.length; j += 2) { x += r[j]; y += r[j + 1]; const b = R.m([x / 1e5 + OX, y / 1e5 + OY]), e = Math.hypot(b[0] - a[0], b[1] - a[1]); let me = null; for (const c of cerca(R, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 30)) if (!me || c[1] < me[1]) me = c; if (me) F.set(me[0].id, (F.get(me[0].id) || 0) + e); a = b; }
    }
    // La gente de la zona se reparte según el frente. Las avenidas también tienen vecinos, aunque no se puedan elegir.
    const todo = R.cu.reduce((t, o) => t + (o.z === z ? R.edif ? F.get(o.id) || 0 : o.t : 0), 0) || 1, larg = l.reduce((t, o) => t + o.t, 0) || 1, fr = l.reduce((t, o) => t + (F.get(o.id) || 0), 0), media = fr / larg || 1;
    const X = R.zonas[z] = { l, ids: new Set(l.map(o => o.id)), peso: {}, gente: {} };
    for (const o of l) { X.peso[o.id] = R.edif && fr ? lim((F.get(o.id) || 0) / o.t / media, .3, 1.6) : 1; X.gente[o.id] = (R.edif ? F.get(o.id) || 0 : o.t) / todo; }
    return X;
  }
  const PUNTA = 14;          // dos cuadras se tocan si la punta de una llega a la otra
  function vecinas(R, o) { if (!o.v) { const v = new Set(); for (const p of [o.m[0], o.m[o.m.length - 1]]) for (const [q] of cerca(R, p[0], p[1], PUNTA)) if (q !== o) v.add(q); o.v = v; } return o.v; }
  const toca = (R, a, b) => vecinas(R, a).has(b) || vecinas(R, b).has(a);
  // Vecindad en los dos sentidos de toda la red: también une la cuadra que llega a la mitad de otra. Se arma una vez por distrito.
  function lados(R) { if (R.ad) return R.ad; const ad = R.cu.map(() => new Set()); for (const o of R.cu) for (const v of vecinas(R, o)) { ad[o.id].add(v); ad[v.id].add(o); } return R.ad = ad; }
  function tramos(R, os) { const falta = new Set(os); let n = 0; while (falta.size) { n++; const p = [falta.values().next().value]; falta.delete(p[0]); while (p.length) { const a = p.pop(); for (const b of [...falta]) if (toca(R, a, b)) { falta.delete(b); p.push(b); } } } return n; }

  // ---------- cómo está cada cuadra ----------
  // Al empezar: cada zona tiene tantas cuadras malas como dice su puntaje de pistas, juntas por barrios. Es inventado: el mapa no dice qué calle está asfaltada.
  function ruido(x, y, s) { const h = (i, j) => { let t = Math.imul(i * 374761393 + j * 668265263 + s | 0, 1274126177); t = Math.imul(t ^ t >>> 13, 1103515245); return ((t ^ t >>> 16) >>> 0) / 4294967296; }, i = Math.floor(x), j = Math.floor(y), f = x - i, q = y - j, u = f * f * (3 - 2 * f), v = q * q * (3 - 2 * q); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }
  function base(s) {
    const D = MOTOR.nivel(s), R = arma(D.fuente); if (!R) return null; const k = D.fuente + s.seed; if (bases[D.fuente] && bases[D.fuente].k === k) return bases[D.fuente].b; const b = {};
    for (const z of D.zonas) {
      const q = z.q[2], malas = lim(.98 - q * .011, .15, .8), tierra = PAREJO.has(D.fuente) ? 0 : malas * lim((50 - q) / 38, 0, .7), l = R.cu.filter(o => o.z === z.id && elegible(o)).map(o => { const [x, y] = R.m(o.pos); return [ruido(x / 260, y / 260, s.seed) * .8 + ruido(x / 45, y / 45, s.seed + 9) * .2 + (o.k === 3 ? .25 : 0), o]; }).sort((a, b) => a[0] - b[0]), T = l.reduce((t, x) => t + x[1].t, 0); let t = 0;
      for (const [, o] of l) { t += o.t; b[o.id] = t <= T * tierra && o.k === 4 ? 't' : t <= T * malas ? 'h' : 'b'; }
    }
    bases[D.fuente] = { k, b }; return b;
  }
  // Estados de hoy: t, h, b, y los de tus obras: o en obra, n asfalto nuevo, g asfalto gastado
  function estados(s) {
    const b = { ...base(s) };
    for (const o of s.obras) if (o.cu) { const p = o.lista ? 1 : (MOTOR.avance(o).p - 10) / 100, listas = Math.round(o.cu.length * p); o.cu.forEach((c, i) => b[c] = o.lista ? o.v > GASTADA ? 'n' : o.v > 0 ? 'g' : 'h' : i < listas ? 'n' : 'o'); }
    return b;
  }
  const libre = e => e === 't' || e === 'h' || e === 'b';

  // ---------- medir un proyecto ----------
  // Devuelve costo (en unidades del juego), mejora de pistas, aprobación al entregar, vecinos y por qué
  function mide(s, z, ids) {
    const D = MOTOR.nivel(s), R = arma(D.fuente), X = zona(D.fuente, z), E = estados(s), os = ids.map(i => R.cu[i]).filter(o => o && X.ids.has(o.id) && libre(E[o.id])), u = 1e6 * D.escala;
    let sol = 0, vale = 0, metros = 0, gente = 0; const n = { t: 0, h: 0, b: 0 };
    for (const o of os) { const e = E[o.id]; n[e]++; sol += o.t * ESTADO[e].sol; vale += o.t * ESTADO[e].vale * X.peso[o.id]; metros += o.t; gente += X.gente[o.id]; }
    const tr = tramos(R, os), sitios = [], S = R.d.sitios[z] || {};
    if (os.length) for (const k in SITIOS) for (const [nom, pos] of S[k] || []) { const [x, y] = R.m(pos); if (sitios.every(q => q.n !== nom) && os.some(o => dist(o, x, y) < CERCA)) sitios.push({ n: nom, tipo: SITIOS[k] }); }
    const d = Math.round(30 * (1 - Math.exp(-vale / u * 7.6 / 22))), c = os.length ? Math.round((sol / u + TRAMO * Math.max(0, tr - 1)) * 1000) / 1000 : 0;
    return { ids: os.map(o => o.id), n, c, d, a: os.length ? Math.min(12, Math.round(2 + d * .33) + Math.min(3, sitios.length)) : 0, metros, tramos: tr, extra: TRAMO * Math.max(0, tr - 1), sitios, gente: Math.round(gente * D.zonas.find(y => y.id === z).pop * 1000), pos: os.length ? os[os.length >> 1].pos : null };
  }
  // Agrega cuadras seguidas a lo ya elegido, empezando por donde más casas esperan, sin pasar de `tope`
  function sugiere(s, z, ids, tope) {
    const D = MOTOR.nivel(s), R = arma(D.fuente), X = zona(D.fuente, z), E = estados(s), u = 1e6 * D.escala, val = o => ESTADO[E[o.id]].vale * X.peso[o.id] / ESTADO[E[o.id]].sol, sirve = o => X.ids.has(o.id) && (E[o.id] === 't' || E[o.id] === 'h');
    const el = new Set(ids.map(i => R.cu[i])); let c = mide(s, z, ids).c; const borde = new Set(), abre = o => { for (const v of vecinas(R, o)) if (!el.has(v) && sirve(v)) borde.add(v); };
    const semilla = () => X.l.filter(o => sirve(o) && !el.has(o)).map(o => [val(o) + [...vecinas(R, o)].filter(sirve).slice(0, 4).reduce((t, v) => t + val(v) * .25, 0), o]).sort((a, b) => b[0] - a[0])[0];
    el.forEach(abre); let sueltos = 0;
    for (let i = 0; i < 400; i++) {
      let me = null; for (const o of borde) if (!me || val(o) * Math.min(1, o.t / 40) > val(me) * Math.min(1, me.t / 40)) me = o;
      if (!me) { const q = semilla(); if (!q || el.size && ++sueltos > 3) break; me = q[1]; if (el.size) c += TRAMO; }
      borde.delete(me); const e = me.t * ESTADO[E[me.id]].sol / u; if (c + e > tope) { if (!borde.size) break; continue; } c += e; el.add(me); abre(me);
    }
    return [...el].map(o => o.id);
  }
  g.CALLES = { lados, ruido, cerca, vecinas, dentro, redes, carga, casas, arma, zona, estados, mide, sugiere, elegible, libre, ESTADO, GASTADA, cuadra: (f, i) => arma(f).cu[i] };
})(globalThis);
