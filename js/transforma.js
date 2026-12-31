// La ciudad se transforma según cómo se gobierna. Cada zona tiene un nivel: 0 descuidada, 1 arreglada (como se vio siempre), 2 moderna pero limeña, 3 del futuro.
// Aquí se decide el nivel, dónde van las torres y de qué color son el suelo, las calles y el mar. Las casas las dibuja ciudad.js.
(function (g) {
  const lim = (x, a, b) => Math.max(a, Math.min(b, x)), azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const POLOS = [[-77.0095, -12.1765, 420, 1], [-77.0205, -12.1665, 420, .8], [-77.0065, -12.193, 460, .85], [-76.9925, -12.186, 380, .55], [-77.0005, -12.207, 460, .7]];
  // Desde qué puntaje de zona (MOTOR.calidad) empieza cada nivel. Para bajar tiene que caer un poco más, así no va y viene.
  const DESDE = [42, 51, 62], NOMBRE = ['Descuidada', 'Arreglada', 'Moderna', 'Del futuro'], MARGEN = 1.5, ISLA_DE = 'chorrillos';
  const nivelCon = (v, antes) => { let n = DESDE.filter(x => v >= x).length; if (antes > n && v >= DESDE[n] - MARGEN) n++; return n; };
  let T = [], G = new Map(), D = null, nivel = 1, actual = {}, lugar = null, conIsla = false; const cl = (x, y) => Math.floor(x / 60) * 10007 + Math.floor(y / 60);
  const dentro = (a, x, y) => { let r = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) r = !r; return r; };
  // Elige dónde van las torres: al borde de las avenidas, en suelo parejo, fuera de parques, agua y cerro
  function prepara(dd, d) {
    D = dd; T = []; G = new Map(); if (!d.calles) return; const m = D.m, S = new Map(), P = new Map(), l = [], pon = (M, k, v) => M.has(k) ? M.get(k).push(v) : M.set(k, [v]), vec = (M, x, y, R) => { const s = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of M.get(cl(x + i * 60, y + j * 60)) || []) { const h = Math.hypot(q[0] - x, q[1] - y); if (h < R) s.push(q); } return s; };
    const no = ['verde', 'agua', 'humedal', 'arena', 'especial'].flatMap(k => d[k] ? (d[k].type === 'MultiPolygon' ? d[k].coordinates : [d[k].coordinates]).map(p => p[0].map(m)) : []).map(a => ({ a, b: [Math.min(...a.map(q => q[0])), Math.min(...a.map(q => q[1])), Math.max(...a.map(q => q[0])), Math.max(...a.map(q => q[1]))] })), r = azar(4242);
    for (const f of d.calles) if (f.properties.d === 1 && f.properties.k < 3) for (const c of f.geometry.coordinates) { const p = c.map(m); let s = 0; for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], L = Math.hypot(dx, dy) || 1; for (; s < L; s += 12) { const x = p[i - 1][0] + dx * s / L, y = p[i - 1][1] + dy * s / L; pon(S, cl(x, y), [x, y]); if (r() < .4) for (const e of [-1, 1]) l.push([x - dy / L * 31 * e, y + dx / L * 31 * e, Math.atan2(dy, dx)]); } s -= L; } }
    const mu = Object.values(d.sitios || {}).flatMap(x => x.muni || []), polos = (d.meta.edificios === 'datos/edificios.json' ? POLOS : [...d.zonas.filter(z => z.properties.id !== 'morro').map(z => [...z.properties.c, 380, .7]), ...mu.slice(0, 1).map(x => [...x[1], 460, 1])]).map(q => [...m(q), q[2], q[3]]); if (!polos.length) return; for (const q of l) { q[3] = Math.max(...polos.map(p => p[3] * Math.exp(-((Math.hypot(q[0] - p[0], q[1] - p[1]) / p[2]) ** 2)))); q[4] = r(); }
    l.sort((a, b) => b[3] + b[4] * .5 - a[3] - a[4] * .5); let n = 0;
    for (const [x, y, a, c, u] of l) {
      if (n > 520) break; if (vec(P, x, y, 60).length || vec(S, x, y, 25).length || no.some(z => x > z.b[0] && x < z.b[2] && y > z.b[1] && y < z.b[3] && dentro(z.a, x, y))) continue; const z = D.zonas.find(z => z.p.some(p => dentro(p, x, y))); if (!z || z.id === 'morro') continue;
      const h = [[15, 0], [-15, 0], [0, 15], [0, -15]].map(e => D.alt(x + e[0], y + e[1])); if (Math.max(...h) - Math.min(...h) > 4) continue;
      const t = { x, y, a, c, u, n: n++, z: z.id }; T.push(t); pon(P, cl(x, y), t); t[0] = x; t[1] = y; pon(G, cl(x, y), t);
    }
  }
  const vale = (t, n) => n === 3 ? t.n < 440 : n === 2 ? t.n % 7 < 6 && t.n < 440 : false;
  function ocupa(x, y, n) { if (n < 2) return false; const R = n === 3 ? 30 : 25; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const t of G.get(cl(x + i * 60, y + j * 60)) || []) if (vale(t, n) && Math.hypot(t.x - x, t.y - y) < R) return true; return false; }
  const VID = [[92, 176, 224], [120, 206, 226], [84, 146, 214], [160, 218, 226], [96, 200, 200], [206, 226, 236]], CLARO = [[250, 248, 242], [240, 236, 226], [232, 214, 190], [244, 226, 200], [222, 178, 146]];
  // Dibuja una torre con los pinceles de ciudad.js
  function torre(K, t, ox, oy, n) {
    const x = t.x - ox, y = t.y - oy, r = azar(t.n * 7919 + 17); r(); K.pisa(x, y); const poly = (R, g, k, sx = 1) => Array.from({ length: k }, (_, i) => { const f = g + (i + .5) / k * 6.2832, a = Math.cos(f) * R * sx, b = Math.sin(f) * R; return [x + a * Math.cos(t.a) - b * Math.sin(t.a), y + a * Math.sin(t.a) + b * Math.cos(t.a)]; });
    const disco = (R, z, c, k = 14) => { const p = poly(R, 0, k); for (let i = 0; i < k; i++) { K.v(x, y, z, 0, 0, 0, 0, 2, c); for (const q of [p[i], p[(i + 1) % k]]) K.v(q[0], q[1], z, 0, 0, 0, 0, 2, c); } };
    const fuste = (an, c, tipo) => { for (let j = 0; j + 1 < an.length; j++) { const [z0, a] = an[j], [z1, b] = an[j + 1]; let u = 0; for (let i = 0; i < a.length; i++) { const k = (i + 1) % a.length, p = a[i], q = a[k], s = b[k], w = b[i], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || .1, nx = dy / L, ny = -dx / L, V = (e, z, f) => K.v(e[0], e[1], z, nx, ny, f, z, tipo, c); V(p, z0, u); V(q, z0, u + L); V(s, z1, u + L); V(p, z0, u); V(s, z1, u + L); V(w, z1, u); u += L; } } };
    const tapa = (p, z, c) => K.losa(p, z, c, K.corta(p)), arboles = (R, k) => { for (let i = 0; i < k; i++) { const f = i / k * 6.28 + .3; K.arbol(x + Math.cos(f) * R, y + Math.sin(f) * R, .75 + r() * .4, r() < .2 ? [226, 110, 170] : [92, 178, 82], r); } };
    if (n === 2) {        // edificios de 8 a 22 pisos, como los de Miraflores o Barranco: ladrillo claro, balcones con plantas y techo verde
      const h = 30 + 26 * r() + 62 * t.c, R = 16 + r() * 4, c = CLARO[r() * 5 | 0], p = poly(R, 0, 4, 1.15); disco(24, .5, [206, 214, 178]); K.sombra(p, K.corta(p), h); fuste([[0, poly(R + 3, 0, 4, 1.15)], [5, poly(R + 3, 0, 4, 1.15)]], [214, 142, 106], 4); tapa(poly(R + 3, 0, 4, 1.15), 5, [122, 184, 92]); fuste([[5, p], [h, p]], c, 0); tapa(p, h, [240, 238, 230]); tapa(poly(R * .8, 0, 4, 1.15), h + .3, r() < .6 ? [122, 190, 88] : [58, 92, 140]);
      for (let z = 8; z < h - 1; z += 5.8) { const q = poly(R + 1.5, 0, 4, 1.15); fuste([[z, q], [z + 1, q]], r() < .45 ? [116, 178, 86] : [252, 250, 244], 3); tapa(q, z + 1, [236, 232, 220]); } arboles(23, 6); return;
    }
    const gran = t.n === 0, h = gran ? 430 : 40 + 50 * r() + 230 * t.c * (.45 + .55 * r()), c = VID[r() * 6 | 0], R = (gran ? 32 : 15 + r() * 5 + 9 * t.c), forma = gran ? 2 : r() * 6 | 0, A = []; disco(27, .5, [168, 214, 156]); disco(21, .7, [226, 234, 238]);
    if (forma === 0) for (let i = 0; i <= 14; i++) A.push([h * i / 14, poly(R * (1 - .18 * i / 14), i / 14 * 1.7, 4)]);
    else if (forma === 1) for (let i = 0; i <= 10; i++) { const f = i / 10; A.push([h * f, poly(R * Math.sqrt(1 - .82 * f * f), 0, 10, .62)]); }
    else if (forma === 2) { for (let i = 0; i < 6; i++) { const q = poly(R * (1 - i * .155), i * .35, 6); A.push([h * i / 6, q], [h * (i + 1) / 6, q]); } A.push([h * 1.02, poly(R * .06, 0, 6)], [h * 1.22, poly(R * .02, 0, 6)]); }
    else if (forma === 3) for (let i = 0; i <= 12; i++) { const f = i / 12; A.push([h * f, poly(R * (.68 + 1.3 * (f - .55) ** 2), f * .8, 12)]); }
    else if (forma === 4) A.push([0, poly(R, 0, 4, 1.25)], [h * .8, poly(R, 0, 4, 1.25)], [h, poly(R * .45, 0, 4, 1.25)]);
    else A.push([0, poly(R, 0, 8)], [h, poly(R * .85, 0, 8)]);
    const s = poly(R * .9, 0, 6); K.sombra(s, K.corta(s), h * .85); fuste(A, c, 4); const F = A[A.length - 1]; tapa(F[1], F[0], [226, 238, 244]);
    if (forma > 2) { const q = poly(R * .5, 0, 8); fuste([[h, q], [h + 7, q]], [236, 244, 248], 5); tapa(q, h + 7, [120, 196, 110]); } if (forma === 5) for (let z = 10; z < h; z += 11) { const q = poly(R + 2.5, 0, 8); fuste([[z, q], [z + 1.2, q]], [120, 190, 96], 3); tapa(q, z + 1.2, [104, 180, 86]); }
    const p = poly(R + 5, 0, 8); fuste([[0, p], [8, p]], [214, 236, 244], 4); tapa(p, 8, [132, 200, 108]); arboles(25, 7);
  }
  // Isla con forma de palmera frente a la costa: polígonos planos, casas y torres
  const ISLA = [-77.0415, -12.1555];
  function isla() {
    const kx = 108830, ky = 110600, an = 2.62, co = Math.cos(an), s = Math.sin(an), P = (a, b) => [ISLA[0] + (a * co - b * s) / kx, ISLA[1] + (a * s + b * co) / ky], tira = (l, w) => { const I = [], J = []; l.forEach((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); I.push([p[0] - dy / L * w, p[1] + dx / L * w]); J.unshift([p[0] + dy / L * w, p[1] - dx / L * w]); }); const r = [...I, ...J]; r.push(r[0]); return [r.map(q => P(...q))]; }, C = [], ps = [];
    ps.push(tira([[-1050, 0], [720, 0]], 55)); for (let i = 0; i < 8; i++) for (const e of [-1, 1]) { const b = -430 + i * 145, l = [], La = 620 - Math.abs(i - 3) * 62; for (let k = 0; k <= 8; k++) { const f = k / 8; l.push([b + La * .62 * f - 130 * f * f, e * (30 + La * f * .92)]); } ps.push(tira(l, 30)); for (let k = 1; k < 8; k += .5) { const j = k | 0, f = k - j, q = [l[j][0] + (l[j + 1 > 8 ? 8 : j + 1][0] - l[j][0]) * f, l[j][1] + (l[j + 1 > 8 ? 8 : j + 1][1] - l[j][1]) * f]; C.push(P(...q)); } }
    const l = []; for (let i = 0; i <= 40; i++) { const f = -2.15 + i / 40 * 4.3; l.push([110 + Math.cos(f) * 960, Math.sin(f) * 900]); } ps.push(tira(l, 38)); return { ps, C, to: [...Array(9)].map((_, i) => P(-900 + i * 175, i % 2 ? 34 : -34)).concat([P(1070, 0)]) };
  }
  const F = (geometry, properties = {}) => ({ type: 'Feature', properties, geometry });
  const TONO = {
    0: { suelo: '#b9a27a', vias: ['#77706a', '#7c746b', '#82776a', '#9a8464', '#a58d68'], vereda: '#ab9c80', foto: [-.45, .82], lejos: ['#6f5a44', .38], mar: '#577a7e', morro: ['#84705a', .4], tinte: '#b79c70' },
    2: { suelo: '#b7dc8c', vias: ['#4f5664', '#555c6a', '#5a6270', '#69707d', '#d8c7a8'], vereda: '#f6efe0', foto: [.12, .95], lejos: ['#b9d98f', .3], mar: '#2391ab', tinte: '#c4d69a', morro: ['#a9b878', .35], borde: '#e2683a' },
    3: { suelo: '#a5dba0', vias: ['#2c3950', '#2c3950', '#33415a', '#465470', '#dfe9ee'], vereda: '#eaf3f6', foto: [.15, .98], lejos: ['#8fdcaa', .42], mar: '#12a5c0', tinte: '#9fd6a0', morro: ['#63b873', .55], borde: '#19d3f0' }
  };
  // Pinta el suelo, las calles y los parques de cada zona según su nivel, y el mar y la foto según el conjunto. `total`: nivel del conjunto.
  let orig = null, capas = null;
  function pinta(map, total) {
    if (!map.getLayer('suelo') || !map.getLayer('vias')) return; const p = (l, k, v) => map.getLayer(l) && map.setPaintProperty(l, k, v), src = map.getSource('zonas') ? 'zonas' : 'miembros', li = (...a) => ['interpolate', ['linear'], ['zoom'], ...a], ids = Object.keys(actual), en = n => ids.filter(z => actual[z] === n);
    const por = (campo, f, otro) => { const l = [0, 2, 3].flatMap(n => en(n).length ? [en(n), f(n)] : []); return l.length ? ['match', ['get', campo], ...l, otro] : otro; };
    if (!map.getLayer('nivel-suelo')) {
      orig = [['vias', 'line-color'], ['veredas', 'line-color'], ['usos', 'fill-color'], ['canchas', 'fill-color'], ['ejes', 'line-opacity'], ['mar', 'fill-color'], ['mar', 'fill-opacity']].filter(([l]) => map.getLayer(l)).map(([l, k]) => [l, k, map.getPaintProperty(l, k)]);
      map.addLayer({ id: 'nivel-suelo', type: 'fill', source: src, paint: { 'fill-antialias': false, 'fill-color': '#fff', 'fill-opacity': 0 } }, map.getLayer('ladera') ? 'ladera' : 'usos');
      for (const e of [-1, 1]) map.addLayer({ id: 'ciclo' + (e < 0 ? 1 : 2), type: 'line', source: 'vias', minzoom: 13, filter: ['<', ['get', 'k'], 3], layout: { 'line-join': 'round' }, paint: { 'line-opacity': 0, 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 13, .5, 20, 30], 'line-offset': ['interpolate', ['exponential', 2], ['zoom'], 13, .5 * e, 20, 95 * e] } }, 'ejes');
    }
    const o = (l, k) => (orig.find(x => x[0] === l && x[1] === k) || [])[2];
    p('nivel-suelo', 'fill-color', por('id', n => TONO[n].suelo, '#fff')); p('nivel-suelo', 'fill-opacity', li(13.9, ['case', ['==', ['get', 'id'], 'morro'], 0, por('id', n => TONO[n].lejos[1], 0)], 14.5, ['case', ['==', ['get', 'id'], 'morro'], 0, por('id', n => n === 2 ? .5 : .72, 0)]));
    p('vias', 'line-color', por('z', n => ['match', ['get', 'k'], 0, TONO[n].vias[0], 1, TONO[n].vias[1], 2, TONO[n].vias[2], 3, TONO[n].vias[3], TONO[n].vias[4]], o('vias', 'line-color'))); p('veredas', 'line-color', por('z', n => TONO[n].vereda, o('veredas', 'line-color')));
    const seca = en(0), secas = (l, c) => p(l, 'fill-color', seca.length ? ['case', ['in', ['get', 'z'], ['literal', seca]], c, o(l, 'fill-color')] : o(l, 'fill-color')); secas('usos', '#b5a274'); secas('canchas', '#a89062'); p('ejes', 'line-opacity', seca.length ? ['match', ['get', 'z'], seca, .12, .8] : .8);
    for (const l of ['ciclo1', 'ciclo2']) { p(l, 'line-color', por('z', n => TONO[n].borde || '#fff', '#fff')); const u = a => a.length ? ['match', ['get', 'z'], a, 1, 0] : 0; p(l, 'line-opacity', li(15.2, u(en(3)), 15.8, u([...en(2), ...en(3)]))); }
    const t = TONO[total]; if (map.getLayer('mar')) { p('mar', 'fill-color', t ? t.mar : o('mar', 'fill-color')); p('mar', 'fill-opacity', t ? li(11, total === 3 ? .75 : .3, 14.5, 1) : o('mar', 'fill-opacity')); }
    for (const f of ['foto', 'foto-lima']) { p(f, 'raster-saturation', t ? t.foto[0] / 2 : 0); }
    if (conIsla && !map.getSource('isla')) { map.addSource('isla', { type: 'geojson', data: { type: 'FeatureCollection', features: isla().ps.map(c => F({ type: 'Polygon', coordinates: c })) } }); map.addLayer({ id: 'isla-a', type: 'line', source: 'isla', layout: { 'line-join': 'round' }, paint: { 'line-color': '#f6e3b0', 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 11, 1.2, 16, 20] } }, 'suelo'); map.addLayer({ id: 'isla', type: 'fill', source: 'isla', paint: { 'fill-color': '#8ed28c' } }, 'suelo'); }
    if (!conIsla && map.getSource('isla')) { map.removeLayer('isla'); map.removeLayer('isla-a'); map.removeSource('isla'); }
  }
  // vals: { zona: puntaje }. donde: distrito o mapa que se ve. Devuelve qué zonas cambiaron: [{ z, de, a }]. La primera vez en un lugar no hay cambios que contar.
  // `partida` distingue una partida de otra en el mismo lugar.
  let clave = '';
  function estado(donde, vals, partida = '') {
    const nuevo = donde + partida !== clave, l = [], sig = {}; for (const z in vals) { sig[z] = nivelCon(vals[z], nuevo ? -1 : actual[z]); if (!nuevo && actual[z] !== sig[z]) l.push({ z, de: actual[z], a: sig[z] }); }
    clave = donde + partida; lugar = donde; actual = sig; fija(vals, !nuevo); return l;
  }
  function fija(vals, crece) {
    const v = Object.values(vals), me = v.reduce((a, b) => a + b, 0) / (v.length || 1), map = MAPA.map; nivel = nivelCon(me, -1); conIsla = lugar === ISLA_DE && nivel === 3; if (!map) return;
    const f = JSON.stringify([actual, nivel, conIsla]); if (map.getLayer('suelo') && (f !== capas || !map.getLayer('nivel-suelo'))) { capas = f; pinta(map, nivel); } CIUDAD.niveles(actual, crece);
  }
  // Muestra por un momento la ciudad con otros puntajes, sin tocar la partida (ver la foto del antes y después)
  const ensaya = vals => { actual = Object.fromEntries(Object.entries(vals).map(([z, v]) => [z, nivelCon(v, -1)])); fija(vals, false); };
  function extra(K, ox, oy) {        // casas y torres de la isla
    const { C, to } = isla(), r = azar(99); for (const p of C) { const [x, y] = D.m(p); for (const e of [-1, 1]) { const X = x + 16 * e - ox, Y = y + 10 * e - oy; if (Math.abs(X) > 500 || Math.abs(Y) > 500) continue; K.pisa(X, Y); K.cajaG(X, Y, 0, 15, 12, 6 + r() * 4, r() * 3, [252, 250, 244]); K.arbol(X + 11, Y + 6, .8, [92, 178, 82], r); } }
    to.forEach((p, i) => { const [x, y] = D.m(p); if (Math.abs(x - ox) <= 500 && Math.abs(y - oy) <= 500) torre(K, { x, y, a: .4, c: i === 9 ? .75 : .3 + (i % 3) * .12, u: 0, n: 900 + i }, ox, oy, 3); });
  }
  // Frase para la ficha de una zona: cómo se ve y qué falta para el siguiente nivel
  const explica = v => { const n = nivelCon(v, -1); return { n, t: NOMBRE[n], sig: n < 3 ? { t: NOMBRE[n + 1], falta: Math.max(1, Math.ceil(DESDE[n] - v)) } : null }; };
  // Punto del mapa en medio de un grupo de torres
  const lugarDe = l => { const med = i => l.map(t => t[i]).sort((a, b) => a - b)[l.length >> 1]; return [D.O[0] + med('x') / D.kx, D.O[1] + med('y') / D.ky]; };
  g.TRANSFORMA = { lugarDe, prepara, ocupa, torre, vale, extra, isla, estado, ensaya, explica, nivelCon, NOMBRE, DESDE, get torres() { return T; }, get conIsla() { return conIsla; }, get niveles() { return actual; }, get lugar() { return lugar; } };
})(globalThis);
