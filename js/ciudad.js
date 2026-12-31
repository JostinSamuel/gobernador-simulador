// Ciudad en 3D: casas con ventanas y techos, tanques de agua, sombras y árboles. Se dibuja en una sola capa propia de MapLibre.
// La ciudad se reparte en celdas. Solo se arman las que caen cerca de lo que se mira, unas pocas por cuadro, y las lejanas se sueltan. Así alcanza para un celular.
// Todo sale de datos/ciudad/<columna>_<fila>.bin, cuadros de 0.02 grados con edificios, calles, usos del suelo y lugares. Solo se bajan los que se miran.
// La forma y el lugar de cada casa y la altura del suelo (altura.js) son reales; los colores, casi todas las alturas, los tanques y los árboles de calle son inventados, pero siempre los mismos.
(function (g) {
  const CELDA = 280, movil = () => innerWidth <= 860, lim = (x, a, b) => Math.max(a, Math.min(b, x)), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  // Desde qué zoom aparece, y hasta dónde llega el detalle. Más lejos se ve la foto satelital.
  const DESDE = 13.9, LLENO = 14.5, SOL = [.62, -.55];
  const HOJA = [[98, 176, 74], [122, 194, 84], [80, 156, 70], [150, 200, 92], [98, 176, 74], [122, 194, 84], [196, 120, 190], [236, 160, 180]], TRONCO = [92, 74, 56], TANQUE = [[41, 43, 48], [64, 107, 153]];
  let notas = {}, map, D = null, gl0 = null, clara = 1, lista = null, alCambiar = () => { };

  // Triángulos de un polígono sin huecos, por recorte de orejas
  function corta(p) {
    const n = p.length, t = []; if (n < 3) return t; if (n === 3) return [0, 1, 2]; const v = [...Array(n).keys()], cruz = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let i = 0, sin = 0;
    while (v.length > 3 && sin < v.length) {
      const m = v.length, a = v[(i + m - 1) % m], b = v[i % m], c = v[(i + 1) % m]; let oreja = cruz(p[a], p[b], p[c]) > 0;
      if (oreja) for (const k of v) if (k !== a && k !== b && k !== c && cruz(p[a], p[b], p[k]) >= 0 && cruz(p[b], p[c], p[k]) >= 0 && cruz(p[c], p[a], p[k]) >= 0) { oreja = false; break; }
      if (oreja) { t.push(a, b, c); v.splice(i % m, 1); sin = 0; if (i >= v.length) i = 0; } else { i = (i + 1) % m; sin++; }
    }
    for (let k = 1; k < v.length - 1; k++) t.push(v[0], v[k], v[k + 1]); return t;
  }
  const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const dentro = (a, x, y) => { let r = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) r = !r; return r; };

  // Prepara el plano del distrito. Los cuadros llegan después, según lo que se mira.
  function prepara(d) {
    const c = d.meta.caja, O = [(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2], kx = 111320 * Math.cos(O[1] * Math.PI / 180), ky = 110600, m = p => [(p[0] - O[0]) * kx, (p[1] - O[1]) * ky];
    const zonas = d.zonas.map(z => ({ id: z.properties.id, p: (z.geometry.type === 'MultiPolygon' ? z.geometry.coordinates : [z.geometry.coordinates]).map(q => q[0].map(m)) })); for (const z of zonas) z.b = z.p.map(a => [Math.min(...a.map(q => q[0])), Math.min(...a.map(q => q[1])), Math.max(...a.map(q => q[0])), Math.max(...a.map(q => q[1]))]);
    return { O, kx, ky, m, alt: (x, y) => ALTURA.en(O[0] + x / kx, O[1] + y / ky), zonas, C: new Map(), T: new Map(), vivas: new Set(), falla: new Map() };
  }
  // Nivel de cada zona, según cómo se gobierna: 0 descuidada, 1 como siempre, 2 moderna, 3 del futuro (ver transforma.js). Lo que cae fuera de las zonas queda en 1.
  let NV = 1, NIV = {}, hitos = [], ola = -1e9; const KIT = {}, nivelDe = id => id == null || NIV[id] == null ? 1 : NIV[id];
  function zonaEn(x, y) { for (const z of D.zonas) for (let i = 0; i < z.p.length; i++) { const b = z.b[i]; if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && dentro(z.p[i], x, y)) return z.id; } return null; }
  // Zonas que toca una celda. Casi siempre es una sola y no hay que preguntar casa por casa.
  function zonasDe(q) { if (!q.zs) { const l = new Set(); for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) l.add(zonaEn((q.i + .5 + a / 4) * CELDA, (q.j + .5 + b / 4) * CELDA)); q.zs = [...l]; } return q.zs; }
  const firma = q => { let f = ''; for (const z of zonasDe(q)) f += nivelDe(z); return f; };
  // Al cambiar de nivel, casas y torres crecen desde el suelo
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches, sube = (q, t) => { if (!q.nace) return 1; const f = (t - q.nace) / (q.t instanceof Map ? 650 : 1700); if (f >= 1 || quieto()) { q.nace = 0; return 1; } crecen = true; return .15 + .85 * (1 - (1 - Math.max(0, f)) ** 3); }; let crecen = false;
  // Celdas grandes, de 1 km, con las torres. Se ven a cualquier distancia. Solo se rehacen las que cambian.
  function armaHitos(gl, crece) {
    const M = new Map(), en = (x, y) => { const c = Math.round(x / 1000) + '_' + Math.round(y / 1000); if (!M.has(c)) M.set(c, { c, x: Math.round(x / 1000) * 1000, y: Math.round(y / 1000) * 1000, t: [], fir: '', hasta: 1e15 }); return M.get(c); };
    for (const t of TRANSFORMA.torres) { const n = nivelDe(t.z); if (TRANSFORMA.vale(t, n)) { const q = en(t.x, t.y); q.t.push([t, n]); q.fir += t.n + ':' + n + ','; } }
    if (TRANSFORMA.conIsla) { const { C, to } = TRANSFORMA.isla(); for (const p of [...C, ...to]) { const q = en(...D.m(p)); if (!q.isla) { q.isla = true; q.fir += 'isla'; } } }
    const van = new Map(hitos.map(q => [q.c, q])); hitos = []; for (const [c, q] of M) { const a = van.get(c); if (a && a.fir === q.fir) { hitos.push(a); van.delete(c); continue; } N = K = 0; S = []; FASE = 0; fino = 0; const z0 = q.z0 = D.alt(q.x, q.y); suelo = (x, y) => D.alt(x + q.x, y + q.y) - z0; for (const [t, n] of q.t) TRANSFORMA.torre(KIT, t, q.x, q.y, n); if (q.isla) TRANSFORMA.extra(KIT, q.x, q.y); guarda(gl, q, q.x, q.y, 0); D.vivas.delete(q); if (crece) q.nace = ola; hitos.push(q); } for (const q of van.values()) suelta(gl, q);
  }
  function niveles(l, crece = true) { const f = JSON.stringify([l, TRANSFORMA.conIsla]); if (f === niveles.f) return; niveles.f = f; NIV = l; if (!D || !gl0 || !D.listas) return; ola = crece ? performance.now() : -1e9; armaHitos(gl0, crece); map.triggerRepaint(); }
  // Pone un cuadro en las celdas de 280 m
  function reparte(X, k) {
    const { m, C } = D, o = m([lista.o[0] + k[0] * lista.p, lista.o[1] + k[1] * lista.p]), ex = D.kx / 1e6, ey = D.ky / 1e6, tocadas = X.celdas = new Set();
    const en = (x, y) => { const i = Math.floor(x / CELDA), j = Math.floor(y / CELDA), k = i * 10007 + j; let q = C.get(k); if (!q) C.set(k, q = { k, i, j, t: new Map(), d: 0, hasta: 0 }); let u = q.t.get(X); if (!u) { q.t.set(X, u = { casas: [], arb: [], postes: [], cables: [], torres: [], gradas: [] }); tocadas.add(q); } return u; };
    X.av = new Set(); for (const [k, , l] of X.S) if (k < 3) for (let i = 1; i < l.length; i++) { const a = m(l[i - 1]), b = m(l[i]), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20) || 1; for (let j = 0; j <= n; j++) X.av.add(Math.floor((a[0] + (b[0] - a[0]) * j / n) / 45) * 10007 + Math.floor((a[1] + (b[1] - a[1]) * j / n) / 45)); }
    X.o = o; X.e = [ex, ey]; for (const b of X.E) en(o[0] + b[2] * ex, o[1] + b[3] * ey).casas.push(b);
    const arb = (x, y, e, z, n) => en(x, y).arb.push([x, y, e, z, n]), est = X.Z.filter(z => z[0] === 'stadium').map(z => m(z[1][0][0])), semilla = k[0] * 971 + k[1] * 389;
    const DEN = { park: 90, garden: 60, cemetery: 200, university: 420, military: 900, golf_course: 260, school: 700, theme_park: 160, orchard: 120 }, topeA = movil() ? 350 : 800;
    X.Z.forEach(([cl, g], n) => {
      const den = DEN[cl] / 1.6; if (!den && cl !== 'pitch') return; const a = g[0].map(m), xs = a.map(q => q[0]), ys = a.map(q => q[1]), b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], w = (b[2] - b[0]) * (b[3] - b[1]), r = azar(semilla + n * 7919 + 13);
      if (den) { const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2, z = (cl === 'park' || cl === 'garden') && (D.zonas.find(z => z.p.some(p => dentro(p, x, y))) || {}).id; for (let i = 0; i < Math.min(topeA, w / den); i++) { const x = b[0] + (b[2] - b[0]) * r(), y = b[1] + (b[3] - b[1]) * r(), e = .7 + r() * .6, u = r(); if (dentro(a, x, y)) arb(x, y, e, z, u); } return; }
      // Graderías y torres de luz en las canchas grandes que están dentro de un estadio
      let L = 0; for (let i = 0; i + 1 < a.length; i++) L = Math.max(L, Math.hypot(a[i + 1][0] - a[i][0], a[i + 1][1] - a[i][1])); if (L < 80 || !est.some(s => Math.hypot(s[0] - a[0][0], s[1] - a[0][1]) < 220)) return;
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; for (let i = 0; i + 1 < a.length; i++) { const d = Math.hypot(a[i + 1][0] - a[i][0], a[i + 1][1] - a[i][1]); if (d < 30) continue; let nx = (a[i + 1][1] - a[i][1]) / d, ny = -(a[i + 1][0] - a[i][0]) / d; const mx = (a[i][0] + a[i + 1][0]) / 2, my = (a[i][1] + a[i + 1][1]) / 2; if ((mx - cx) * nx + (my - cy) * ny < 0) { nx = -nx; ny = -ny; } en(mx, my).gradas.push([...a[i], ...a[i + 1], nx, ny]); }
      for (const [x, y] of [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]) en(x, y).torres.push([x, y, 22]);
    });
    X.A.forEach((p, n) => { const q = m(p); arb(q[0], q[1], .8 + (n % 7) * .08); });
    X.S.forEach(([k, , l], n) => {      // árboles, postes y cables a los lados de la calle
      if (k < 1 || k > 3) return; const r = azar(semilla + n * 104729 + 5), av = k < 3, q = l.map(m), la = k === 3 ? 4.6 : 7; let A = null;
      for (let i = 1; i < q.length; i++) {
        const dx = q[i][0] - q[i - 1][0], dy = q[i][1] - q[i - 1][1], t = Math.hypot(dx, dy) || 1, P = (s, w) => [q[i - 1][0] + dx * s / t - dy / t * w, q[i - 1][1] + dy * s / t + dx / t * w];
        for (let s = r() * 12; s < t; s += av ? 10 : 12) { if (r() < .12) continue; const a = P(s, (r() < .5 ? -1 : 1) * la); arb(a[0], a[1], .5 + r() * .45); }
        for (let s = 4; s < t; s += 34) { const a = P(s, -la - .5); en(a[0], a[1]).postes.push([a[0], a[1], Math.atan2(dx, -dy)]); if (A && Math.hypot(a[0] - A[0], a[1] - A[1]) < 60) en((a[0] + A[0]) / 2, (a[1] + A[1]) / 2).cables.push([...A, ...a]); A = a; }
      }
    });
    for (const q of tocadas) if (q.w) suelta(gl0, q);
  }
  // Baja los cuadros a la vista, los más cercanos primero, y suelta los lejanos cuando ya hay muchos
  // Mientras se mueve el mapa se espera un poco más, para juntar varios cuadros en un solo cambio
  let reloj = 0, desde = 0; const avisa = () => { desde = desde || performance.now(); clearTimeout(reloj); reloj = setTimeout(() => { if (!D) return; if (map.isMoving() && performance.now() - desde < 900) return avisa(); desde = 0; alCambiar([...D.T.values()].filter(x => x.E)); }, 220); };
  async function baja(k, n) {
    const d = D; d.T.set(k, {}); try {
      const r = await fetch(`datos/ciudad/${k}.bin`); if (!r.ok) throw Error(r.status); const X = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json(); if (D !== d || !d.T.has(k)) return;
      const w = lista.o[0] + n[0] * lista.p, z = lista.o[1] + n[1] * lista.p; await ALTURA.prepara(w - .003, w + lista.p + .003, z - .003, z + lista.p + .003).catch(e => console.warn('altura', e.message)); if (D !== d || !d.T.has(k)) return;
      X.n = n; d.T.set(k, X); reparte(X, n); avisa(); map.triggerRepaint();
    } catch (e) { d.T.delete(k); const f = (d.falla.get(k) || 0) + 1; d.falla.set(k, f); if (f === 3) console.warn('ciudad', k, e.message); }
  }
  function pide(cam) {
    if (!lista) return; const b = map.getBounds(), c = map.getCenter(), { o, p, S } = lista, l = [], R = cam * (movil() ? 1.3 : 1.7), dist = (i, j) => { const x = lim(c.lng, o[0] + i * p, o[0] + (i + 1) * p), y = lim(c.lat, o[1] + j * p, o[1] + (j + 1) * p); return Math.hypot((x - c.lng) * D.kx, (y - c.lat) * D.ky); };
    for (let i = Math.floor((b.getWest() - o[0]) / p); i <= (b.getEast() - o[0]) / p; i++) for (let j = Math.floor((b.getSouth() - o[1]) / p); j <= (b.getNorth() - o[1]) / p; j++) { const k = i + '_' + j; if (S.has(k)) { const d = dist(i, j); if (d < R) l.push([d, k, [i, j]]); } }
    l.sort((a, b) => a[0] - b[0]); const tope = movil() ? 8 : 24; let van = 0; for (const x of D.T.values()) if (!x.E) van++;
    for (const [, k, n] of l.slice(0, tope)) if (van < 4 && !D.T.has(k) && (D.falla.get(k) || 0) < 3) { van++; baja(k, n); }
    if (D.T.size > tope + 4) { const v = new Set(l.slice(0, tope).map(x => x[1])), s = [...D.T].filter(([k, x]) => x.E && !v.has(k)).sort((a, b) => dist(...b[1].n) - dist(...a[1].n)).slice(0, D.T.size - tope); for (const [k, x] of s) { D.T.delete(k); for (const q of x.celdas) { q.t.delete(x); if (q.w) suelta(gl0, q); if (!q.t.size) D.C.delete(q.k); } } if (s.length) avisa(); }
  }

  // Altura del suelo bajo lo que se está armando, contada desde la del centro de la celda
  let base = 0, suelo = () => 0; const pisa = (x, y) => base = suelo(x, y);
  // Cada vértice ocupa 20 bytes: x, y, z, ancho y alto de la pared en decímetros, y tipo; luego la dirección de la pared, la altura del suelo y el color.
  // Cada celda tiene dos partes: la base, que se ve siempre, y lo fino (bordes, tanques, toldos, cables), que solo se arma cerca.
  // Los triángulos se arman con una lista de índices (`ix`), así las esquinas que comparten dos triángulos se calculan una sola vez.
  let ind = new Uint32Array(1 << 18), K = 0; function ix(...l) { if (K + l.length > ind.length) { const b = new Uint32Array(ind.length * 2); b.set(ind); ind = b; } for (const i of l) ind[K++] = i; }
  let fino = 0, FASE = 0, N = 0, buf = new ArrayBuffer(1 << 20), i16 = new Int16Array(buf), u8 = new Uint8Array(buf), i8 = new Int8Array(buf), S = [];
  function crece() { const b = new ArrayBuffer(buf.byteLength * 2); new Uint8Array(b).set(u8); buf = b; i16 = new Int16Array(b); u8 = new Uint8Array(b); i8 = new Int8Array(b); }
  const v = (...a) => { if (fino !== FASE) return; ix(N); punto(...a); };      // un vértice suelto: cada tres forman un triángulo
  function punto(x, y, z, nx, ny, u, w, tipo, c, br = 1) {
    const o = N * 20; if (o + 20 > buf.byteLength) crece(); const q = o >> 1; i16[q] = x * 20; i16[q + 1] = y * 20; i16[q + 2] = z * 20; i16[q + 3] = lim(u, 0, 3200) * 10; i16[q + 4] = lim(w, 0, 3200) * 10; i16[q + 5] = tipo;
    i8[o + 12] = nx * 127; i8[o + 13] = ny * 127; i16[q + 7] = base * 20; u8[o + 16] = lim(c[0] * br, 0, 255); u8[o + 17] = lim(c[1] * br, 0, 255); u8[o + 18] = lim(c[2] * br, 0, 255); u8[o + 19] = 255; N++;
  }
  function pared(ax, ay, bx, by, z0, z1, c, tipo) { if (fino !== FASE) return; ix(N, N + 1, N + 2, N, N + 2, N + 3); const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, x = dy / L, y = -dx / L; punto(ax, ay, z0, x, y, 0, z0, tipo, c); punto(bx, by, z0, x, y, L, z0, tipo, c); punto(bx, by, z1, x, y, L, z1, tipo, c); punto(ax, ay, z1, x, y, 0, z1, tipo, c); }
  function plano(q, z, tipo, c) { if (fino !== FASE) return; ix(N, N + 1, N + 2, N, N + 2, N + 3); for (const k of q) punto(k[0], k[1], z, 0, 0, 0, 0, tipo, c); }      // cuatro esquinas a la misma altura
  const menudo = f => (...a) => { const b = fino; fino = 1; const x = f(...a); fino = b; return x; };
  function cajaG(x, y, z, l, w, h, a, c) { if (fino !== FASE) return; const co = Math.cos(a), s = Math.sin(a), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + (i * l * co - j * w * s) / 2, y + (i * l * s + j * w * co) / 2]); for (let i = 0; i < 4; i++) { const b = q[(i + 1) % 4]; pared(q[i][0], q[i][1], b[0], b[1], z, z + h, c, 1); } plano(q, z + h, 2, c); }
  const caja = menudo(cajaG);
  function arbol(x, y, e, c, r) {
    pisa(x, y);
    // De lejos, una copa simple que queda escondida dentro de la copa completa
    if (!FASE) { const h = e * 7, R = h * .25, z = h * .3, q = [[-R, -R], [R, -R], [R, R], [-R, R]], s = [.86, .72, .98, 1.1]; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; for (const [k, f] of [[a, .55], [b, .55], [null, 1]]) v(x + (k ? k[0] : 0), y + (k ? k[1] : 0), k ? h * f : h * .98, 0, 0, 0, 0, 3, c, s[i]); for (const k of [a, b, null]) v(x + (k ? k[0] : 0), y + (k ? k[1] : 0), k ? h * .55 : z, 0, 0, 0, 0, 3, c, s[i] * .8); } }
    const h = e * 7, R = h * .37, cz = h * .66, n = movil() ? 5 : 6, F = [-1.25, -.35, .45, 1.2]; caja(x, y, 0, .35, .35, h * .45, 0, TRONCO);
    if (FASE) { fino = 1;
    const an = F.map(f => Array.from({ length: n }, (_, j) => { const q = j / n * 6.283, m = R * (.84 + r() * .32); return [x + Math.cos(q) * Math.cos(f) * m, y + Math.sin(q) * Math.cos(f) * m, cz + Math.sin(f) * m * .85]; })), l = q => .62 + .5 * Math.max(0, (q[2] - cz) / R) - .16 * ((q[0] - x) * SOL[0] + (q[1] - y) * SOL[1]) / R, p = q => punto(q[0], q[1], q[2], 0, 0, 0, 0, 3, c, l(q)), b = N;
    for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, a = b + i * n; ix(a + j, a + k, a + n + k, a + j, a + n + k, a + n + j); } for (let j = 0; j < n; j++) ix(b + 3 * n + j, b + 3 * n + (j + 1) % n, b + 4 * n); for (const f of an) f.forEach(p); p([x, y, cz + R * .9]); fino = 0; return; }
    const sx = x + SOL[0] * cz, sy = y + SOL[1] * cz; for (let j = 0; j < 6; j++) for (const q of [null, j, j + 1]) S.push(sx + (q == null ? 0 : Math.cos(q / 6 * 6.283) * R * 1.1), sy + (q == null ? 0 : Math.sin(q / 6 * 6.283) * R));
  }
  // Toldo sobre la puerta, en la pared más larga
  function toldo0(p, r) { let k = 0, L = 0; for (let i = 0; i < p.length; i++) { const w = p[(i + 1) % p.length], d = Math.hypot(w[0] - p[i][0], w[1] - p[i][1]); if (d > L) { L = d; k = i; } } const a = p[k], b = p[(k + 1) % p.length], dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L, nx = dy, ny = -dx, co = TOLDO[r() * 5 | 0], n = Math.max(2, Math.min(9, L / 1.3 | 0)); for (let i = 0; i < n; i++) { const f = .12 + .76 * i / n, g = .12 + .76 * (i + 1) / n, A = [a[0] + dx * L * f, a[1] + dy * L * f], B = [a[0] + dx * L * g, a[1] + dy * L * g], c = i % 2 ? BL : co; for (const k of [[...A, 3.1], [...B, 3.1], [B[0] + nx * 1.5, B[1] + ny * 1.5, 2.4], [...A, 3.1], [B[0] + nx * 1.5, B[1] + ny * 1.5, 2.4], [A[0] + nx * 1.5, A[1] + ny * 1.5, 2.4]]) v(...k, 0, 0, 0, 0, 3, c); } }
  const toldo = menudo(toldo0);
  // En los parques, mientras peor el puntaje de la zona, menos árboles
  const cuida = z => notas[z] == null ? .8 : lim(.25 + notas[z] / 80, 0, 1);
  function parques(e) { const n = {}, c = new Set(); for (const z in e) { n[z] = Math.round(e[z].q[3] / 8) * 8; if (n[z] !== notas[z]) c.add(z); } notas = n; if (!c.size || !D || !gl0) return; for (const q of [...D.vivas]) if ([...q.t.values()].some(u => u.arb.some(a => c.has(a[3])))) suelta(gl0, q); map.triggerRepaint(); }
  const FACHADA = ['#fbf7ee','#f7f0e0','#fdfaf4','#f3ead8','#f9e6c2','#f7d6b4','#f8cfc0','#f2b8a4','#e8a48f','#dcecea','#c9e4ee','#cbe5d0','#e2edc6','#fbea9e','#f0dcea','#ebe8e0','#fbf7ee','#d98468'].map(hex), DEPTO = ['#eeeeea','#f4eee0','#e2e7ec','#f6e6cc','#ecd6c2','#dde4e4'].map(hex), TECHO = [[226,222,212],[214,210,202],[234,228,216],[222,196,176],[218,216,210]], CALAMINA = [[142,186,220],[196,206,214],[222,116,84],[150,190,172]], TOLDO = [[208,58,48],[30,120,190],[240,180,40],[40,150,100],[225,110,40]], BL = [246,244,238];
  const SECO = [[150, 138, 84], [128, 122, 78]], LADRILLO = [[178, 104, 78], [164, 94, 72], [186, 116, 88]], CEMENTO = [[158, 152, 142], [140, 135, 127], [172, 164, 150]], GASTADA = [[196, 178, 150], [170, 160, 136], [176, 150, 138], [150, 160, 154]], OXIDO = [[142, 96, 72], [150, 126, 104], [122, 112, 104]], SUCIO = [[150, 140, 124], [134, 126, 114], [166, 154, 134]];
  const VERDES = [[116, 188, 88], [134, 200, 98], [98, 172, 84]], LIMENA = ['#fdf6e6', '#f6c25e', '#e98a5b', '#f4a9a0', '#8fd0cf', '#fbe3a6', '#fffdf6', '#ffffff', '#a9d8b0', '#fff3dc'].map(hex), BLANCA = ['#ffffff', '#f5f8fa', '#eaf1f5', '#f4efe6', '#dfeaf0'].map(hex), PANEL = [40, 74, 132];
  function losa(p, z, c, t) { if (fino !== FASE) return; for (const i of t) ix(N + i); for (const k of p) punto(k[0], k[1], z, 0, 0, 0, 0, 2, c); }
  const cen = p => { let X = 0, Y = 0; for (const k of p) { X += k[0] / p.length; Y += k[1] / p.length; } return [X, Y]; }, escala = (p, c, f) => p.map(k => [c[0] + (k[0] - c[0]) * f, c[1] + (k[1] - c[1]) * f]);
  function bloque(p, t, z0, z1, c, te, tipo = 0) { for (let i = 0; i < p.length; i++) { const u = p[i], w = p[(i + 1) % p.length]; pared(u[0], u[1], w[0], w[1], z0, z1, c, tipo); } losa(p, z1, te, t); }
  // Borde del techo: un murito más claro alrededor
  function borde0(p, c, z, al, co) { const q = escala(p, c, 1 - Math.min(.12, .5 / Math.max(3, Math.hypot(p[0][0] - c[0], p[0][1] - c[1])))); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], d = q[i], e = q[(i + 1) % p.length]; pared(a[0], a[1], b[0], b[1], z, z + al, co, 1); pared(e[0], e[1], d[0], d[1], z, z + al, co, 1); plano([a, b, e, d], z + al, 3, co); } return q; }
  const borde = menudo(borde0);
  function sombra(p, t, h) { if (FASE) return; const sx = SOL[0] * h, sy = SOL[1] * h; for (let i = 0; i < p.length; i++) { const u = p[i], w = p[(i + 1) % p.length]; if ((w[1] - u[1]) * SOL[0] - (w[0] - u[0]) * SOL[1] > 0) S.push(u[0], u[1], w[0], w[1], w[0] + sx, w[1] + sy, u[0], u[1], w[0] + sx, w[1] + sy, u[0] + sx, u[1] + sy); } for (const i of t) S.push(p[i][0] + sx, p[i][1] + sy); }
  // Techo a dos aguas sobre el rectángulo que envuelve la casa
  function aguas(p, c, an, z, al, co) { const co1 = Math.cos(an), s = Math.sin(an); let a = 0, b = 0; for (const k of p) { const x = k[0] - c[0], y = k[1] - c[1]; a = Math.max(a, Math.abs(x * co1 + y * s)); b = Math.max(b, Math.abs(-x * s + y * co1)); } if (b > a) { return aguas(p, c, an + Math.PI / 2, z, al, co); } a += .3; b += .3; const P = (i, j, h) => [c[0] + i * a * co1 - j * b * s, c[1] + i * a * s + j * b * co1, h], q = [P(-1, -1, z), P(1, -1, z), P(1, 1, z), P(-1, 1, z), P(-1, 0, z + al), P(1, 0, z + al)], T = (l, br) => l.forEach(i => v(...q[i], 0, 0, 0, 0, 3, co, br)), luz = s * SOL[0] - co1 * SOL[1]; T([0, 1, 5, 0, 5, 4], .92 - .16 * luz); T([2, 3, 4, 2, 4, 5], .92 + .16 * luz); T([1, 2, 5], .8); T([3, 0, 4], .8); return a; }
  function arma(gl, q, fase) {
    const zs = zonasDe(q), mixta = zs.length > 1; NV = nivelDe(zs[0]); if (!fase) q.nv = firma(q); N = K = 0; S = []; FASE = fase; fino = 0; const ox = (q.i + .5) * CELDA, oy = (q.j + .5) * CELDA; const z0 = q.z0 = D.alt(ox, oy); suelo = (x, y) => D.alt(x + ox, y + oy) - z0; if (!fase) { q.rel = 0; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]]) q.rel = Math.max(q.rel, Math.abs(suelo(i * CELDA / 2, j * CELDA / 2))); } for (const [X, u] of q.t) armaParte(X, u, ox, oy, mixta); if (!fase) q.sb = K; for (const u of q.t.values()) armaArboles(u, ox, oy, mixta); FASE = 0; NV = 1; guarda(gl, q, ox, oy, fase);
  }
  const miraNivel = mixta => (x, y) => { if (mixta) NV = nivelDe(zonaEn(x, y)); };
  function armaParte(X, q, ox, oy, mixta) {
    const mira = miraNivel(mixta);
    for (const b of q.casas) {
      const ti = b[0], r = azar(Math.abs(b[2] * 7 + b[3] * 13 + b.length) * 48271 % 2147483646 + 1); r(); let x = b[2], y = b[3], P = () => [X.o[0] + x * X.e[0], X.o[1] + y * X.e[1]], p = [P()], ar = 0; for (let i = 4; i < b.length; i += 2) { x += b[i]; y += b[i + 1]; p.push(P()); }
      p = p.map(a => [a[0] - ox, a[1] - oy]); for (let i = 0, j = p.length - 1; i < p.length; j = i++) ar += p[j][0] * p[i][1] - p[i][0] * p[j][1]; if (ar < 0) { p.reverse(); ar = -ar; } ar /= 2; if (p.length < 3) continue;
      const c0 = cen(p); mira(c0[0] + ox, c0[1] + oy); if (NV > 1 && TRANSFORMA.ocupa(c0[0] + ox, c0[1] + oy, NV)) continue; const junto = X.av.has(Math.floor((c0[0] + ox) / 45) * 10007 + Math.floor((c0[1] + oy) / 45)), alza = NV > 1 && ti < 2 && ar > 50, q0 = azar(Math.abs(b[2] * 3 + b[3] * 5) % 2147483646 + 1); q0();
      const h = !alza ? b[1] : NV === 2 ? (junto && q0() < .55 ? Math.max(b[1], 15 + q0() * 14) : b[1]) : junto ? Math.max(b[1], 20 + q0() * 26) : b[1] + q0() * 6, t = corta(p), c = c0, den = dentro(p, c[0], c[1]); let L = 0, an = 0; for (let i = 0; i < p.length; i++) { const w = p[(i + 1) % p.length], d = Math.hypot(w[0] - p[i][0], w[1] - p[i][1]); if (d > L) { L = d; an = Math.atan2(w[1] - p[i][1], w[0] - p[i][0]); } } const u = Math.min(22, Math.sqrt(ar)), G = (a, b) => [c[0] + a * Math.cos(an) - b * Math.sin(an), c[1] + a * Math.sin(an) + b * Math.cos(an)];
      let lo = 1e9, hi = -1e9; for (const k of p) { const z = suelo(k[0], k[1]); lo = Math.min(lo, z); hi = Math.max(hi, z); } base = (lo + hi) / 2; const ci = (hi - lo) / 2;
      sombra(p, t, h); if (ci > .15) for (let i = 0; i < p.length; i++) { const w = p[(i + 1) % p.length]; pared(p[i][0], p[i][1], w[0], w[1], -ci - .4, 0, [176, 164, 146], 1); }
      if (ti === 3) { bloque(p, t, 0, h, [240, 226, 196], [190, 110, 84]); aguas(p, c, an, h, Math.min(5, u * .3), [196, 100, 74]); const k = G(-L * .36, 0); cajaG(k[0], k[1], 0, 4.2, 4.2, h + 8, an, [246, 234, 206]); cajaG(k[0], k[1], h + 8, 4.8, 4.8, .7, an, [196, 100, 74]); cajaG(k[0], k[1], h + 8.700, 2.4, 2.4, 2.200, an, [246, 234, 206]); cajaG(k[0], k[1], h + 10.900, .3, .3, 2.6, an, [70, 60, 50]); cajaG(k[0], k[1], h + 12.300, .3, 1.5, .3, an, [70, 60, 50]); continue; }
      if (ti === 2 || ti === 7) { const co = ti === 7 ? [226, 230, 236] : [[250, 236, 190], [214, 232, 244], [246, 214, 196]][r() * 3 | 0]; bloque(p, t, 0, h, co, [186, 198, 208]); borde(p, c, h, .7, ti === 7 ? [90, 110, 150] : [60, 130, 180]); if (ar > 250) { const k = G(L * .3, 0); caja(k[0], k[1], h, .25, .25, 7, an, [120, 120, 120]); caja(k[0] + .9, k[1], h + 5.400, 1.800, .12, 1.4, 0, [205, 40, 40]); } continue; }
      if (ti === 4) { bloque(p, t, 0, h, BL, [232, 236, 236]); borde(p, c, h, .8, [40, 150, 130]); if (den && u > 7) { const e = Math.min(7, u * .4), k = [40, 160, 135]; caja(c[0], c[1], h, e, e * .3, .5, an, k); caja(c[0], c[1], h, e * .3, e, .5, an, k); } continue; }
      if (ti === 5 || ti === 6 || ar > 700 && h < 9) { const te = NV ? CALAMINA[ti === 5 ? 0 : r() * 4 | 0] : OXIDO[r() * 3 | 0]; bloque(p, t, 0, h, ti === 5 ? [246, 238, 220] : [214, 212, 204], te, ti === 5 ? 0 : 1); if (den && p.length <= 6 && ar > 120) { aguas(p, c, an, h, Math.min(3, u * .14), te); } else borde(p, c, h, .6, te.map(k => k * .8)); if (ti === 5) toldo(p, r, 1); continue; }
      if (NV === 0) {          // descuidada: ladrillo sin tarrajear, techos sucios con cachivaches, fierros al aire y basura en la vereda
        const z = q0(), co = (z < .45 ? LADRILLO : z < .72 ? CEMENTO : GASTADA)[q0() * 3 | 0]; bloque(p, t, 0, h, co, SUCIO[q0() * 3 | 0], 0); if (den) { if (q0() < .42) losa(escala(p, G(u * .2, 0), .5), h + .35, OXIDO[q0() * 3 | 0], t); if (q0() < .5) { const g = G(-u * .2, u * .12); caja(g[0], g[1], h, 1.3, 1.1, 1.2, an, [44, 44, 46]); } if (q0() < .6) for (const f of [-.36, .36]) for (const e of [-.3, .3]) { const g = G(u * f, u * e); caja(g[0], g[1], h, .28, .28, 1.9, an, [126, 78, 60]); } }
        if (q0() < .13) { const w = p[1], e = [(p[0][0] + w[0]) / 2, (p[0][1] + w[1]) / 2], L1 = Math.hypot(w[0] - p[0][0], w[1] - p[0][1]) || 1, X1 = e[0] + (w[1] - p[0][1]) / L1 * 2.4, Y1 = e[1] - (w[0] - p[0][0]) / L1 * 2.4; for (let i = 0; i < 4; i++) cajaG(X1 + q0() * 3 - 1.5, Y1 + q0() * 3 - 1.5, 0, 1.2 + q0(), 1 + q0(), .6 + q0() * .9, q0() * 3, [[52, 52, 58], [92, 84, 70], [180, 176, 166], [66, 84, 110]][i]); } continue; }
      if (NV > 1) {          // moderna: casas pintadas de colores, techos con jardín o paneles. futurista: blanco y vidrio
        const f3 = NV === 3, co = f3 ? BLANCA[q0() * 5 | 0] : h > 12 ? DEPTO[q0() * 6 | 0] : LIMENA[q0() * 10 | 0], w = q0(), vid = f3 && (h > 18 || q0() < .3); bloque(p, t, 0, h, vid ? [150, 206, 226] : co, f3 ? [246, 249, 250] : [240, 232, 214], vid ? 4 : 0); if (den) { const q = escala(p, c, .74); if (w < (f3 ? .5 : .46)) losa(q, h + .25, VERDES[w * 60 % 3 | 0], t); else if (w < (f3 ? .72 : .6)) losa(q, h + .3, PANEL, t); else if (!f3 && w < .7) losa(q, h + .2, [206, 112, 78], t); } borde(p, c, h, .7, f3 ? [255, 255, 255] : co.map(k => k * .95)); if (junto && !f3) toldo(p, r); continue; }
      if (h > 14 || ti === 1) { const co = DEPTO[r() * 6 | 0]; bloque(p, t, 0, h, co, TECHO[r() * 3 | 0]); borde(p, c, h, .9, co.map(k => k * .9)); if (den) { let k = G(u * .12, u * .1); caja(k[0], k[1], h, 3.2, 3, 2.8, an, co.map(k => k * .95)); k = G(-u * .18, 0); caja(k[0], k[1], h, 1.6, 1.6, 1.9, an, TANQUE[r() < .6 ? 0 : 1]); } continue; }
      // Casa: fachada de color, segundo o tercer piso a medio construir, techo de calamina, tanque y ropa tendida
      const co = FACHADA[r() * 18 | 0], te = TECHO[r() * 5 | 0], z = r(); if (den && ar > 55 && h > 5 && z < .42) {          // último piso solo en una parte
        const h1 = h - 2.85; bloque(p, t, 0, h1, co, te); borde(p, c, h1, .8, co.map(k => k * .93)); const k = escala(p, G(L * .28 * (r() < .5 ? -1 : 1), 0), .56), te2 = r() < .45 ? CALAMINA[r() * 3 | 0] : te; bloque(k, t, h1, h, r() < .35 ? [214, 134, 106] : co, te2);
        if (r() < .5) { const g = G(0, 0); caja(g[0], g[1], h1, 1.2, 1.2, 1.5, an, TANQUE[r() < .6 ? 0 : 1]); } if (r() < .4) for (const f of [-.34, .34]) { const g = G(L * f, u * .3); caja(g[0], g[1], h1, .22, .22, 1.8, an, [150, 90, 70]); }
      } else { bloque(p, t, 0, h, co, te); if (den && p.length <= 6 && z > .9) aguas(p, c, an, h, Math.min(2.4, u * .2), [[232, 112, 76], [238, 136, 84], [142, 180, 212]][r() * 3 | 0]); else { borde(p, c, h, .7, co.map(k => k * .93)); if (den && ar > 45) { if (r() < .6) { const g = G(u * .16 * (r() < .5 ? -1 : 1), u * .1); caja(g[0], g[1], h, 2.6, 2.4, 2.2, an, co.map(k => k * .97)); if (r() < .6) caja(g[0], g[1], h + 2.2, 1.2, 1.2, 1.4, an, TANQUE[r() < .6 ? 0 : 1]); } else if (r() < .5) { const g = G(-u * .15, 0); caja(g[0], g[1], h, u * .4, u * .4, .25, an, CALAMINA[r() * 3 | 0]); } } } }
      if (r() < .16) toldo(p, r, .5);
    }
    for (const [x, y, w] of q.postes) { pisa(x - ox, y - oy); caja(x - ox, y - oy, 0, .32, .32, 9, 0, [112, 104, 96]); caja(x - ox, y - oy, 8, 1.8, .18, .2, w, [90, 84, 78]); }
    fino = 1; if (FASE) for (const [x, y, X, Y] of q.cables) { mira(x, y); if (NV > 1) continue; for (const e of [-.5, .5]) { const dx = X - x, dy = Y - y, L = Math.hypot(dx, dy), nx = -dy / L * e, ny = dx / L * e, b0 = suelo(x - ox, y - oy), b1 = suelo(X - ox, Y - oy), G = (f, z) => [x + dx * f + nx - ox, y + dy * f + ny - oy, z, f]; for (let i = 0; i < 4; i++) { const a = i / 4, b = (i + 1) / 4, za = 8.2 - 1.3 * 4 * a * (1 - a), zb = 8.2 - 1.3 * 4 * b * (1 - b), A = G(a, za), B = G(b, zb); for (const k of [A, B, [B[0], B[1], zb + .11, b], A, [B[0], B[1], zb + .11, b], [A[0], A[1], za + .11, a]]) { base = b0 + (b1 - b0) * k[3]; v(k[0], k[1], k[2], 0, 0, 0, 0, 3, [70, 66, 64]); } } } }
    fino = 0; for (const s of q.torres) { const [x, y, h] = s; pisa(x - ox, y - oy); cajaG(x - ox, y - oy, 0, .7, .7, h, 0, [170, 174, 178]); cajaG(x - ox, y - oy, h, 5, 1, 2.6, .5, [250, 248, 230]); }
    for (const g of q.gradas) { const [ax, ay, bx, by, nx, ny] = g; pisa((ax + bx) / 2 - ox, (ay + by) / 2 - oy); for (let k = 0; k < 4; k++) { const d = 2 + k * 1.9, al = 1.4 + k * 1.3, P = f => [ax + (bx - ax) * f + nx * d - ox, ay + (by - ay) * f + ny * d - oy], a = P(.5), L = Math.hypot(bx - ax, by - ay); cajaG(a[0], a[1], 0, L, 1.9, al, Math.atan2(by - ay, bx - ax), k % 2 ? [236, 236, 232] : [196, 52, 46]); } }
  }
  // Los árboles quedan al final de la celda, para poder no dibujarlos de lejos
  function armaArboles(q, ox, oy, mixta) {
    const mira = miraNivel(mixta), paso = movil() ? 2 : 1; for (let i = 0; i < q.arb.length; i += paso) { const a = q.arb[i]; mira(a[0], a[1]); if (a[3] && a[4] > cuida(a[3]) || Math.abs(a[0] * 12.9 + a[1] * 78.2) % 1 > [.16, .6, 1, 1][NV]) continue; arbol(a[0] - ox, a[1] - oy, a[2] * (NV ? 1 : .8), NV === 0 ? SECO[a[0] & 1] : HOJA[(a[0] * 7.3 + a[1] * 3.1 & 1023) / 1024 * ((a[0] * 3.7 & 7) ? 5 : 8) | 0], azar(1 + (a[0] * 91 + a[1] * 57 & 1048575))); }
  }
  function guarda(gl, q, ox, oy, fase) {
    const vao = (dato, at, indices) => { const o = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(o); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, dato, gl.STATIC_DRAW); at.forEach(([n, t, no, st, of], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, no, st, of); }); let e = null; if (indices) { e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW); } gl.bindVertexArray(null); return [o, b, e]; }, s = new Int16Array(S.length / 2 * 3); for (let i = 0, j = 0; i < S.length; i += 2) { s[j++] = S[i] * 20; s[j++] = S[i + 1] * 20; s[j++] = (suelo(S[i], S[i + 1]) + .25) * 20; }
    q.o = [ox, oy]; D.vivas.add(q); const w = vao(new Uint8Array(buf, 0, N * 20), [[3, gl.SHORT, false, 20, 0], [2, gl.SHORT, false, 20, 6], [1, gl.SHORT, false, 20, 10], [2, gl.BYTE, true, 20, 12], [3, gl.UNSIGNED_BYTE, true, 20, 16], [1, gl.SHORT, false, 20, 14]], new Uint32Array(ind.buffer, 0, K)); if (fase) { q.f = w; q.nf = K; } else { q.w = w; q.n = K; q.ns = S.length / 2; q.s = vao(s, [[3, gl.SHORT, false, 6, 0]]); } S = [];
  }
  Object.assign(KIT, { v, pared, cajaG, caja, arbol, losa, corta, sombra, pisa });
  function suelta(gl, q) { for (const x of [q.w, q.s, q.f]) if (x) { const [o, b, e] = x; gl.deleteVertexArray(o); gl.deleteBuffer(b); if (e) gl.deleteBuffer(e); } q.w = q.s = q.f = null; D.vivas.delete(q); }

  // `tipo` viaja como número común y no como `flat`: en Windows el navegador traduce `flat` con un paso extra que duplicaba el costo de dibujar la ciudad.
  const VS = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec2 t; layout(location=2) in float q; layout(location=3) in vec2 n; layout(location=4) in vec3 c; layout(location=5) in float b; uniform mat4 m; uniform float alto; out vec3 k; out vec2 uv; out vec2 nn; out vec2 w; out float dd; out float tf;
  void main(){ vec3 a=p/20.; w=a.xy; a.z=a.z*alto+b/20.; gl_Position=m*vec4(a,1.); k=c; uv=t/10.; nn=n; dd=gl_Position.w; tf=q; }`;
  const FS = `#version 300 es
  precision highp float; in vec3 k; in vec2 uv; in vec2 nn; in vec2 w; in float dd; in float tf; out vec4 o; uniform float cam; uniform float op;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
  void main(){
    int tipo=int(tf+.5); vec3 c=k; float s=max(0.,dot(nn,vec2(-.748,.664)));
    if(tipo==0){
      float l=.74+.34*s; vec2 q=vec2(uv.x/3.1,uv.y/2.9),f=fract(q),i=floor(q); float aa=clamp(1.-fwidth(q.x)*1.6,0.,1.)*clamp(1.-fwidth(q.y)*1.6,0.,1.);
      float ve=step(.24,f.x)*step(f.x,.74)*step(.34,f.y)*step(f.y,.8); if(i.y<.5) ve=step(.3,f.x)*step(f.x,.62)*step(f.y,.74);
      vec3 g=mix(vec3(.27,.36,.45),vec3(.5,.66,.78),h(i+floor(w/9.))); c*=l; c=mix(c,g*(.8+.4*s),ve*aa*.85); c*=1.-.06*(1.-aa); c*=mix(1.,step(.045,f.y)*.22+.78,aa); c*=.88+.12*clamp(uv.y/4.,0.,1.);
    } else if(tipo==4){ vec2 q=vec2(uv.x/1.8,uv.y/3.7),f=fract(q); float aa=clamp(1.-fwidth(q.x)*1.4,0.,1.)*clamp(1.-fwidth(q.y)*1.4,0.,1.); float re=clamp(.5+.5*dot(nn,vec2(-.6,.8)),0.,1.); vec3 g=mix(c*.86,mix(vec3(.66,.88,.97),vec3(1.,.98,.92),re*re),.12+.6*re*(.55+.45*sin(uv.y*.02+dot(nn,vec2(3.,2.))))); g*=mix(1.,.82+.3*h(floor(q)),aa*.7); float fr=max(step(f.y,.16),step(f.x,.07)); c=mix(g,vec3(.93,.96,.97)*(.72+.3*s),fr*mix(.18,.75,aa)); }
    else if(tipo==5) c=k; else if(tipo==2) c*=1.03+.06*(h(floor(w/1.5))-.5)*clamp(1.6-fwidth(w.x),0.,1.); else if(tipo==1) c*=.74+.32*s;
    c*=vec3(1.03,1.,.95); c=mix(c,vec3(.78,.8,.8),clamp((dd/cam-1.3)*.12,0.,.16)); o=vec4(c,1.)*op; }`;
  const VSS = `#version 300 es
  layout(location=0) in vec3 p; uniform mat4 m; void main(){ gl_Position=m*vec4(p/20.,1.); gl_Position.z-=.0004*gl_Position.w; }`;
  const FSS = `#version 300 es
  precision mediump float; out vec4 o; uniform float f; void main(){ o=vec4(.05*f,.07*f,.12*f,f); }`;
  function hazCapa() {
    return {
      id: 'ciudad', type: 'custom', renderingMode: '3d',
      onAdd(_, gl) {
        if (typeof WebGL2RenderingContext === 'undefined' || !(gl instanceof WebGL2RenderingContext)) return; const mk = (a, b) => { const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(P, x); } gl.linkProgram(P); const u = {}; for (const k of ['m', 'cam', 'op', 'f', 'alto']) u[k] = gl.getUniformLocation(P, k); return { P, u }; };
        this.c = mk(VS, FS); this.s = mk(VSS, FSS); gl0 = gl;
      },
      onRemove(_, gl) { if (!this.c) return; if (D) for (const q of [...D.vivas, ...hitos]) suelta(gl, q); gl.deleteProgram(this.c.P); gl.deleteProgram(this.s.P); this.c = null; gl0 = null; },
      render(gl, ar) {
        const z = map.getZoom(); if (!this.c || !D || z < DESDE && !hitos.length) { info = { tri: 0, ms: 0, falta: false }; return; } const t0 = performance.now(), M = ar.defaultProjectionData ? ar.defaultProjectionData.mainMatrix : ar, { O, kx, ky } = D, la = O[1] * Math.PI / 180, ax = (O[0] + 180) / 360, ay = (1 - Math.asinh(Math.tan(la)) / Math.PI) / 2, sx = 1 / (360 * kx), sy = -1 / (360 * Math.cos(la) * ky);
        const B = new Float64Array(16); for (let i = 0; i < 4; i++) { B[i] = M[i] * sx; B[4 + i] = M[4 + i] * sy; B[8 + i] = M[8 + i] * sx; B[12 + i] = M[i] * ax + M[4 + i] * ay + M[12 + i]; }
        const c = D.m(map.getCenter().toArray()), zc = D.alt(c[0], c[1]), cam = B[3] * c[0] + B[7] * c[1] + B[11] * zc + B[15], alto = lim((z - DESDE) / (LLENO - DESDE), .02, 1), W = map.getCanvas(), asp = W.width / W.height, mpp = 78271.5 * Math.cos(la) / 2 ** z, camM = 1.5 * W.clientHeight * mpp, mueve = map.isMoving(), V = CALIDAD.v, cercaM = V.fino, lejos = V.lejos, ve = []; if (z >= DESDE && t0 - pedido > 200) { pedido = t0; pide(camM); }
        // Celdas a la vista: las que caen dentro de la pantalla, con un margen, y no pasan de cierta distancia
        const R = CELDA * .75 + 40; if (z >= DESDE) for (const q of D.C.values()) {
          const x = (q.i + .5) * CELDA, y = (q.j + .5) * CELDA, h = q.z0 == null ? q.z0 = D.alt(x, y) : q.z0, w = B[3] * x + B[7] * y + B[11] * h + B[15], r = (q.rel || 0) * Math.abs(B[9]) + R * Math.hypot(B[0], B[4]) + R * .2 * Math.abs(B[3]); if (w < -R * Math.hypot(B[3], B[7]) || w > cam * lejos) continue;
          const X = B[0] * x + B[4] * y + B[8] * h + B[12], Y = B[1] * x + B[5] * y + B[9] * h + B[13], e = Math.max(w, cam * .15) + R * Math.hypot(B[3], B[7]); if (Math.abs(X) > e + r || Math.abs(Y) > e + r * asp) continue; q.d = w; ve.push(q);
        }
        ve.sort((a, b) => a.d - b.d); const tope = movil() ? 1.1e6 : 4.2e6; let n = 0, falta = false; const l = [], rato = mueve ? lim((t0 - antes) * .15, 5, 10) : lim((t0 - antes) * .3, 10, 24);      // milisegundos que se pueden gastar en este cuadro armando casas: pocos, para que el mapa no se trabe al llegar a un lugar
        let cam_ = ''; crecen = false; for (const q of ve) { if (q.w && (cam_ = firma(q)) !== q.nv && t0 - ola > Math.hypot((q.i + .5) * CELDA - c[0], (q.j + .5) * CELDA - c[1]) * .8) { if (performance.now() - t0 > rato) falta = true; else { suelta(gl, q); arma(gl, q, 0); if (ola > 0) q.nace = t0; } } else if (q.w && cam_ !== q.nv) falta = true; if (!q.w) { if (performance.now() - t0 > rato) { falta = true; continue; } arma(gl, q, 0); } q.hasta = t0; q.fi = clara > .5 && q.d / cam * camM - camM * .55 < cercaM && z > 15; n += q.n + (q.fi && q.f ? q.nf : 0); if (n > tope && l.length > 4) break; l.push(q); }
        // Primero están todas las casas; el detalle chico viene después, de lo cercano a lo lejano, y casi todo con el mapa quieto
        if (!falta) for (const q of l) if (q.fi && !q.f && q.nv === firma(q)) { if (performance.now() - t0 > (mueve ? 2 : rato)) { falta = true; break; } arma(gl, q, 1); }
        for (const q of hitos) { l.push(q); n += q.n; }
        for (const q of [...D.vivas]) if (t0 - q.hasta > 6000 && D.vivas.size > (movil() ? 50 : 220)) suelta(gl, q);
        const mat = (P, q) => { const m = new Float32Array(16); for (let i = 0; i < 4; i++) { m[i] = B[i]; m[4 + i] = B[4 + i]; m[8 + i] = B[8 + i]; m[12 + i] = B[i] * q.o[0] + B[4 + i] * q.o[1] + B[8 + i] * q.z0 + B[12 + i]; } gl.uniformMatrix4fv(P.u.m, false, m); };
        gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        if (V.sombra && z > 14.6 && clara > .5) {      // sombras: cada punto del suelo se oscurece una sola vez
          gl.useProgram(this.s.P); gl.uniform1f(this.s.u.f, .42 * lim((z - 14.6) * 2, 0, 1)); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.stencilMask(255); gl.clearStencil(0); gl.clear(gl.STENCIL_BUFFER_BIT); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
          for (const q of l) { if (q.d > cam * V.sombra) continue; mat(this.s, q); gl.bindVertexArray(q.s[0]); gl.drawArrays(gl.TRIANGLES, 0, q.ns); } gl.clear(gl.STENCIL_BUFFER_BIT); gl.disable(gl.STENCIL_TEST);
        }
        gl.useProgram(this.c.P); gl.uniform1f(this.c.u.cam, cam); gl.uniform1f(this.c.u.alto, clara < .5 ? .02 : alto); gl.uniform1f(this.c.u.op, clara); gl.depthFunc(gl.LEQUAL); if (clara < .5) { gl.disable(gl.DEPTH_TEST); gl.depthMask(false); } else { gl.enable(gl.DEPTH_TEST); gl.depthMask(true); if (clara === 1) gl.disable(gl.BLEND); }      // casi transparentes van planas, sin tapar ni hundirse en el cerro
        let tri = 0; for (const q of l) { mat(this.c, q); gl.uniform1f(this.c.u.alto, (clara < .5 ? .02 : q.t instanceof Map ? alto : 1 + lim(14.2 - z, 0, 2) * .9) * sube(q, t0)); const na = q.d > cam * V.arbol ? q.sb : q.n; tri += na; gl.bindVertexArray(q.w[0]); gl.drawElements(gl.TRIANGLES, na, gl.UNSIGNED_INT, 0); if (q.fi && q.f) { tri += q.nf; gl.bindVertexArray(q.f[0]); gl.drawElements(gl.TRIANGLES, q.nf, gl.UNSIGNED_INT, 0); } } gl.bindVertexArray(null); info = { cuadros: D.T.size, falta, celdas: l.length, vivas: D.vivas.size, tri: Math.round(tri / 3), ms: Math.round(performance.now() - t0), crecen };
        if (falta || crecen) map.triggerRepaint(); antes = t0;
      }
    };
  }
    let info = {}, pedido = 0, antes = 0;
  g.CIUDAD = {
    DESDE, LLENO,
    // cambia(cuadros): avisa qué cuadros hay, para que el mapa ponga su suelo, calles y nombres
    async pon(mapa, d, antes, cambia) { map = mapa; clara = 1; const mio = D = prepara(d); alCambiar = cambia; if (!lista) { const r = await fetch('datos/ciudad/lista.json'); if (!r.ok) throw Error(r.status); lista = await r.json(); lista.S = new Set(lista.l); } if (D !== mio) return;
      if (d.calles) { const c = d.meta.caja; await ALTURA.prepara(c[0][0] - .02, c[1][0] + .01, c[0][1] - .01, c[1][1] + .02).catch(e => console.warn('altura', e.message)); if (D !== mio) return; } TRANSFORMA.prepara(D, d); D.listas = true; map.addLayer(hazCapa(), antes()); if (gl0) armaHitos(gl0); },
    niveles, zonaDe: p => D ? zonaEn(...D.m(p)) : null, nivelDe,
    quita() { if (map && map.getLayer('ciudad')) map.removeLayer('ciudad'); D = null; hitos = []; clearTimeout(reloj); desde = 0; },
    aclara(v) { clara = v; if (map) map.triggerRepaint(); },       // casi transparente mientras se eligen calles
    parques, corta, get info() { return { ...info }; }
  };
})(globalThis);
