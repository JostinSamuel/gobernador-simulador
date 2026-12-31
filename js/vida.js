// Vida en las calles: vehículos, semáforos, personas y accidentes dibujados en 3D sobre el mapa.
// Es una sola capa de MapLibre con cajas instanciadas. Solo existe lo que cae dentro de lo que se está mirando, y lo que sale de vista se reutiliza.
// Todo se calcula en metros desde el centro del distrito: x al este, y al norte.
(function (g) {
  const movil = () => innerWidth <= 860, quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const az = (a = 1, b = 0) => b + Math.random() * (a - b), uno = l => l[Math.floor(Math.random() * l.length)], lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const ROPA = ['#c8322a', '#0b7f95', '#ffc933', '#c2185b', '#3d5a80', '#ffffff', '#e06a10', '#5b8c5a', '#7a4fa3'].map(hex), PIEL = ['#8d5a3b', '#b07850', '#c99069', '#6f452c'].map(hex);
  const AUTO = ['#ffffff', '#d9dde0', '#3b4a54', '#b3261e', '#27548a', '#8a8f94', '#ffc933'].map(hex), NEGRO = hex('#22313a'), VIDRIO = hex('#2d4854'), GRIS = hex('#5c6b73');
  // Largo, ancho, alto en metros; `p` es cuánto aparece
  const TIPOS = {
    auto: { l: 4.3, w: 1.9, h: .85, v: 10, p: 50 }, combi: { l: 5.6, w: 2.1, h: 2.2, v: 9, p: 20 }, bus: { l: 11, w: 2.6, h: 3, v: 8, p: 9 }, moto: { l: 2.7, w: 1.4, h: 1.6, v: 7, p: 16 }, camion: { l: 7.5, w: 2.4, h: 2.6, v: 7, p: 5 }
  };
  const ANCHO = [6.2, 5, 4, 3.2, 2.4];           // del eje al borde de la vereda, por tipo de vía
  let map, capa = null, on = true, reloj = 0, ultimo = 0, cuadro = 0, D = null, listo = false, escena = null, choque = null, estado = {}, pad = () => ({}), fps = 30, lentos = 0, toque = performance.now();
  let autos = [], gente = [], fijos = [], V = null, giro = 0;
  try { on = localStorage.getItem('gobernanza-calles') !== 'no'; } catch { }

  // ---------- red de calles ----------
  const plano = O => { const kx = 111320 * Math.cos(O[1] * Math.PI / 180), ky = 110600; return { O, kx, ky, m: p => [(p[0] - O[0]) * kx, (p[1] - O[1]) * ky], alt: (x, y) => ALTURA.en(O[0] + x / kx, O[1] + y / ky), Q: [], zonas: [], luces: [], parques: [] }; };
  function prepara(d, vida) {
    const c = d.meta.caja; D = plano([(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2]); const m = D.m;
    const Q = grupo(), zonas = d.zonas.map(z => ({ id: z.properties.id, p: (z.geometry.type === 'MultiPolygon' ? z.geometry.coordinates : [z.geometry.coordinates]).map(q => q[0]) }));
    for (const f of d.calles) {
      const k = f.properties.k; if (f.properties.d !== 1 || k > 4) continue; const g = f.geometry, cs = g.type[0] === 'M' ? g.coordinates : [g.coordinates], se = vida.sentido[k] || [];
      cs.forEach((l, j) => via(Q, k, l.map(m), se[j] || 0));
    }
    D.Q = [Q]; D.zonas = zonas;
    D.luces = semaforos(vida.semaforos); if (d.verde) D.parques = (d.verde.type === 'MultiPolygon' ? d.verde.coordinates : [d.verde.coordinates]).map(p => parque(p[0])).filter(Boolean);
  }
  // Un grupo de vías con su índice por celdas de 120 m. El distrito es un solo grupo; en Lima y el Perú hay uno por cuadro de la ciudad.
  const T = 120, celda = (x, y) => Math.floor(x / T) * 100003 + Math.floor(y / T); let cuenta = 0;
  const grupo = () => ({ L: [], G: new Map(), b: [1e9, 1e9, -1e9, -1e9] });
  function via(Q, k, p, se) {
    const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const n = Q.L.length, o = { k, p, s, t: s[s.length - 1], se, n: cuenta++, q: Q, altos: [] }; if (o.t < 8) return; Q.L.push(o);
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]); o.b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; Q.b = [Math.min(Q.b[0], o.b[0]), Math.min(Q.b[1], o.b[1]), Math.max(Q.b[2], o.b[2]), Math.max(Q.b[3], o.b[3])];
    const ya = new Set(); for (let i = 1; i < p.length; i++) { const N = Math.ceil((s[i] - s[i - 1]) / 60) || 1; for (let q = 0; q <= N; q++) { const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * q / N, y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * q / N, c = celda(x, y); if (!ya.has(c)) { ya.add(c); Q.G.has(c) ? Q.G.get(c).push(n) : Q.G.set(c, [n]); } } }
  }
  function cerca(x, y, r) {                    // vías a menos de r metros: [{l, s, d}]
    const sal = []; for (const Q of D.Q) {
      if (x < Q.b[0] - r || x > Q.b[2] + r || y < Q.b[1] - r || y > Q.b[3] + r) continue; const v = new Set(); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const n of Q.G.get(celda(x + i * T, y + j * T)) || []) v.add(n);
      for (const n of v) {
        const l = Q.L[n]; if (x < l.b[0] - r || x > l.b[2] + r || y < l.b[1] - r || y > l.b[3] + r) continue; let me = r, s = -1;
        for (let i = 1; i < l.p.length; i++) { const [ax, ay] = l.p[i - 1], dx = l.p[i][0] - ax, dy = l.p[i][1] - ay, t = lim(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), h = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (h < me) { me = h; s = l.s[i - 1] + (l.s[i] - l.s[i - 1]) * t; } }
        if (s >= 0) sal.push({ l, s, d: me });
      }
    } return sal;
  }
  const semaforos = l => l.map(([lo, la, an, gr, fa]) => { const [x, y] = D.m([lo, la]), q = { x, y, an: an * Math.PI / 180, gr, fa }; for (const c of cerca(x, y, 9)) if (c.l.k < 4) { const h = punto(c.l, c.s)[2]; if (Math.abs(Math.cos(h - q.an)) > .7) c.l.altos.push({ s: c.s, q }); } return q; });
  function parque(l) {
    const a = l.map(D.m), xs = a.map(q => q[0]), ys = a.map(q => q[1]); let ar = 0; for (let i = 1; i < a.length; i++) ar += a[i - 1][0] * a[i][1] - a[i][0] * a[i - 1][1]; ar = Math.abs(ar) / 2;
    return ar > 150 ? { a, ar, b: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] } : null;
  }
  // Lima y el Perú: la red se arma con los cuadros de la ciudad que están a la vista (ver ciudad.js)
  function cuadros(l) {
    if (!D || !D.hechos) return; const Q = l.map(X => {
      const k = X.n.join('_'); let q = D.hechos.get(k); if (q) return q; D.hechos.set(k, q = grupo()); const [se, lu] = D.vida[k] || ['', []];
      X.S.forEach(([k, , c], i) => { if (k < 5) via(q, k, c.map(D.m), [0, 1, -1][se[i]] || 0); }); const antes = D.Q; D.Q = [...antes, q]; q.luces = semaforos(lu); D.Q = antes;
      q.parques = X.Z.filter(z => z[0] === 'park' || z[0] === 'garden').map(z => parque(z[1][0])).filter(Boolean); return q;
    });
    const v = new Set(Q); for (const [k, q] of D.hechos) if (!v.has(q)) D.hechos.delete(k); D.Q = Q; D.luces = Q.flatMap(q => q.luces); D.parques = Q.flatMap(q => q.parques);
    autos = autos.filter(a => v.has(a.l.q)); gente = gente.filter(p => p.l ? v.has(p.l.q) : !p.par || D.parques.includes(p.par)); V = null;
  }
  const dentro = (a, x, y) => { let r = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) r = !r; return r; };
  const zonaDe = (x, y) => { const lo = x / D.kx + D.O[0], la = y / D.ky + D.O[1], z = D.zonas.find(z => z.p.some(p => dentro(p, lo, la))); return z && z.id; };
  const nota = (z, i) => estado[z] ? estado[z].q[i] : 45;
  const enPoli = p => { for (let i = 0; i < 12; i++) { const x = az(p.b[2], p.b[0]), y = az(p.b[3], p.b[1]); if (dentro(p.a, x, y)) return [x, y]; } return null; };
  function punto(l, s) {
    let a = 1, b = l.s.length - 1; while (a < b) { const m = a + b >> 1; l.s[m] < s ? a = m + 1 : b = m; }
    const p = l.p[a - 1], q = l.p[a], d = l.s[a] - l.s[a - 1] || 1, t = (s - l.s[a - 1]) / d; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, Math.atan2(q[1] - p[1], q[0] - p[0])];
  }

  // ---------- qué se está mirando ----------
  function mira() {
    const p = pad(), c = map.getCanvas(), w = c.clientWidth, h = c.clientHeight, x = ((p.left || 0) + w - (p.right || 0)) / 2, y = ((p.top || 0) + h - (p.bottom || 0)) / 2, q = D.m(map.transform.screenPointToLocation(new maplibregl.Point(x, y)).toArray()), z = map.getZoom(), mpp = 78271.5 * .978 / 2 ** z;
    const R = lim(mpp * Math.max(w - (p.left || 0) - (p.right || 0), (h - (p.top || 0) - (p.bottom || 0)) * 1.4) * .62, 110, 9000);
    if (V && Math.hypot(q[0] - V.x, q[1] - V.y) < R * .22 && Math.abs(R / V.R - 1) < .2) { V.mpp = mpp; V.z = z; return; }
    const v = { x: q[0], y: q[1], R, mpp, z, l: [], w: 0, p: [], pw: 0 }, cerca = z > 14.2;
    for (const Q of D.Q) for (const l of Q.L) {
      if (l.k === 4 && !cerca || l.b[2] < v.x - R || l.b[0] > v.x + R || l.b[3] < v.y - R || l.b[1] > v.y + R) continue;
      v.w += Math.min(l.t, R * 2) * [5, 6, 5, 3, cerca ? .55 : 0][l.k]; v.l.push([v.w, l]);
    }
    if (cerca) for (const p of D.parques) if (p.b[2] > v.x - R && p.b[0] < v.x + R && p.b[3] > v.y - R && p.b[1] < v.y + R) { v.pw += Math.min(p.ar, 6000) ** .7; v.p.push([v.pw, p]); }
    V = v; planta();
  }
  const saca = (l, w) => { if (!l.length) return null; const x = Math.random() * w; let a = 0, b = l.length - 1; while (a < b) { const m = a + b >> 1; l[m][0] < x ? a = m + 1 : b = m; } return l[a][1]; };
  const lejos = (x, y, f = 1.25) => Math.hypot(x - V.x, y - V.y) > V.R * f;

  // ---------- vehículos ----------
  let lista = [];
  const tipo = () => { let x = Math.random() * lista.reduce((a, t) => a + TIPOS[t].p, 0); return lista.find(t => (x -= TIPOS[t].p) < 0) || 'auto'; };
  function nace(a = {}) {
    for (let i = 0; i < 8; i++) {
      const l = saca(V.l, V.w); if (!l) return null; const s = az(l.t), q = punto(l, s); if (lejos(q[0], q[1], 1.05)) continue;
      const t = l.k === 4 ? uno(['auto', 'auto', lista.includes('moto') ? 'moto' : 'auto']) : tipo(), dir = l.se || (Math.random() < .5 ? 1 : -1);
      Object.assign(a, { l, s, dir, t, T: TIPOS[t], vel: 0, vm: TIPOS[t].v * az(1.2, .8) * (l.k === 4 ? .6 : 1), col: t === 'auto' ? uno(AUTO) : t === 'moto' ? uno([hex('#c8322a'), hex('#27548a'), hex('#ffc933')]) : t === 'bus' ? uno([hex('#0b7f95'), hex('#c8322a'), hex('#e06a10')]) : uno([hex('#ffffff'), hex('#e8e2d0'), hex('#5b8c5a')]), carril: l.k < 3 && l.se ? uno([-1, 0, 1]) : 0, x: null, f: 0, espera: 0 }); return a;
    } return null;
  }
  function sigueVia(a, q) {
    const c = cerca(q[0], q[1], 7).filter(c => c.l !== a.l), h = q[2] + (a.dir < 0 ? Math.PI : 0), op = [];
    for (const { l, s } of c) for (const dir of [1, -1]) {
      if (l.se && l.se !== dir || (dir > 0 ? l.t - s : s) < 12) continue; if (l.k === 4 && (a.t === 'bus' || a.t === 'camion')) continue;
      op.push([[6, 6, 5, 3, 1][l.k] * (1.15 + Math.cos(punto(l, s)[2] + (dir < 0 ? Math.PI : 0) - h)) ** 2, l, s, dir]);
    }
    if (!op.length) { if (a.l.se) return false; a.dir *= -1; return true; }
    let x = Math.random() * op.reduce((t, o) => t + o[0], 0); const o = op.find(o => (x -= o[0]) < 0) || op[0]; a.l = o[1]; a.s = o[2]; a.dir = o[3]; if (!a.l.se) a.carril = 0; return true;
  }
  const luz = q => { const t = (reloj + q.gr * 3.7 + q.fa * 9) % 18; return t < 7.5 ? 0 : t < 9 ? 1 : 2; };      // 0 verde, 1 ámbar, 2 rojo
  function mueveAutos(dt, esc) {
    const por = new Map(); for (const a of autos) { const k = a.l.n * 2 + (a.dir > 0); por.has(k) ? por.get(k).push(a) : por.set(k, [a]); }
    const rit = esc ** .8, sep = 3 * esc;
    for (const a of autos) {
      let v = a.vm * rit; const largo = a.T.l * esc;
      for (const b of por.get(a.l.n * 2 + (a.dir > 0))) { if (b === a || b.carril !== a.carril) continue; const d = (b.s - a.s) * a.dir; if (d > 0 && d < (largo + b.T.l * esc) / 2 + sep) v = Math.min(v, b.vel * .8); }
      for (const p of a.l.altos) { const d = (p.s - a.s) * a.dir - largo / 2; if (d > -1 && d < 4 + 2 * esc && luz(p.q) > 0) v = 0; }
      let trabado = false; if (choque && choque.l === a.l) { const d = (choque.s - a.s) * a.dir; if (d > -4 && d < largo / 2 + 9 * esc) { v = 0; trabado = true; } }
      a.vel += (v - a.vel) * Math.min(1, dt * (v < a.vel ? 7 : 1.6)); a.espera = a.vel < .5 ? a.espera + dt : 0; a.s += a.vel * a.dir * dt; a.f = Math.min(1, a.f + dt * 2.5);
      if (a.s < 0 || a.s > a.l.t) { const q = punto(a.l, lim(a.s, 0, a.l.t)); a.s = lim(a.s, 0, a.l.t); if (!sigueVia(a, q)) { nace(a); continue; } }
      const q = punto(a.l, a.s), h = q[2] + (a.dir < 0 ? Math.PI : 0), an = ANCHO[a.l.k], des = (a.l.se ? a.carril * an * .52 : an * .48) * Math.max(1, esc * .45);
      const x = q[0] + Math.sin(h) * des, y = q[1] - Math.cos(h) * des; if (a.x == null) { a.x = x; a.y = y; a.h = h; }
      const m = 1 - Math.exp(-dt * 9); a.x += (x - a.x) * m; a.y += (y - a.y) * m; a.h += Math.atan2(Math.sin(h - a.h), Math.cos(h - a.h)) * m;
      if (lejos(a.x, a.y) || a.espera > (trabado ? 14 : 20)) nace(a);
    }
  }

  // ---------- personas ----------
  function llega(p = {}) {
    p.ropa = uno(ROPA); p.piel = uno(PIEL); p.f = 0; p.alto = Math.random() < .22 ? .68 : az(1.08, .92); p.fase = az(6); p.v = az(1.5, .8);
    for (let i = 0; i < 8; i++) {
      const par = escena && escena.parque && Math.random() < .75 ? escena.parque : Math.random() < .5 ? saca(V.p, V.pw) : null;
      if (par) {
        const q = enPoli(par); if (!q || lejos(q[0], q[1], 1.05)) continue; const r = Math.random();
        Object.assign(p, { m: r < .5 ? 'pasea' : r < .8 ? 'charla' : 'juega', par, x: q[0], y: q[1], h: az(6.28), meta: null, espera: 0 }); if (p.m === 'juega') { p.alto = .7; p.v = az(3.4, 2.2); }
        if (p.m === 'charla') { const o = gente.find(o => o !== p && o.m === 'charla' && o.par === par && !o.lleno && !lejos(o.x, o.y)); if (o) { const an = az(6.28); p.x = o.x + Math.cos(an) * 1.7; p.y = o.y + Math.sin(an) * 1.7; p.h = an + Math.PI; o.n = (o.n || 1) + 1; if (o.n > 3) o.lleno = true; p.lleno = true; } } return p;
      }
      let l, s; if (escena && Math.random() < .8) { const c = escena.vias.length && uno(escena.vias); if (!c) continue; l = c.l; s = lim(c.s + az(55, -55), 0, l.t); } else { l = saca(V.l, V.w); if (!l) return null; s = az(l.t); }
      const q = punto(l, s); if (l.k === 0 || lejos(q[0], q[1], 1.05)) continue;
      return Object.assign(p, { m: 'vereda', l, s, dir: Math.random() < .5 ? 1 : -1, lado: Math.random() < .5 ? 1 : -1, ap: az(1.1), x: null, h: 0 });
    } return null;
  }
  function mueveGente(dt, esc) {
    for (const p of gente) {
      p.f = Math.min(1, p.f + dt * 2.5); p.anda = false;
      if (p.m === 'vereda') {
        p.s += p.v * p.dir * dt; if (p.s < 0 || p.s > p.l.t) { p.dir *= -1; p.s = lim(p.s, 0, p.l.t); } const q = punto(p.l, p.s), h = q[2] + (p.dir < 0 ? Math.PI : 0), d = p.lado * (ANCHO[p.l.k] + .7 + p.ap); p.anda = true;
        const x = q[0] - Math.sin(q[2]) * d, y = q[1] + Math.cos(q[2]) * d; p.x = x; p.y = y; p.h = h;
      } else if (p.m !== 'charla') {
        if (!p.meta) { if ((p.espera -= dt) < 0) for (let i = 0; i < 6 && !p.meta; i++) { const r = p.m === 'juega' ? 9 : 26, x = p.x + az(r, -r), y = p.y + az(r, -r); if (dentro(p.par.a, x, y)) p.meta = [x, y]; } }
        else { const dx = p.meta[0] - p.x, dy = p.meta[1] - p.y, d = Math.hypot(dx, dy); if (d < .4) { p.meta = null; p.espera = p.m === 'juega' ? 0 : az(4); } else { p.h = Math.atan2(dy, dx); p.x += dx / d * p.v * dt; p.y += dy / d * p.v * dt; p.anda = true; } }
      }
      if (lejos(p.x, p.y)) llega(p);
    }
  }
  // Lo que no se mueve (los árboles están en ciudad.js): basura según el de limpieza, puestos de venta en el lugar elegido
  function planta() {
    fijos = []; if (V.z < 14.2) return; 
    let b = 0; for (let i = 0; i < 70 && V.l.length && b < 26; i++) { const l = saca(V.l, V.w), q = punto(l, az(l.t)); if (lejos(q[0], q[1], 1)) continue; if (Math.random() * 50 > nota(zonaDe(q[0], q[1]), 1)) { const d = ANCHO[l.k] + .4; fijos.push({ t: 'basura', x: q[0] - Math.sin(q[2]) * d, y: q[1] + Math.cos(q[2]) * d, e: az(1.2, .7) }); b++; } }
    if (escena) for (const c of escena.puestos) fijos.push(c);
  }

  // ---------- dibujo ----------
  const MAX = 5200, F = 11; let buf = new Float32Array(MAX * F), n = 0, base = 0; const pisa = (x, y) => base = D.alt(x, y);      // altura del suelo bajo lo que se dibuja
  function caja(x, y, z, l, w, h, c, s, col, br = 1) { if (n >= MAX) return; const i = n++ * F; buf[i] = x; buf[i + 1] = y; buf[i + 2] = z + base; buf[i + 3] = l; buf[i + 4] = w; buf[i + 5] = h; buf[i + 6] = c; buf[i + 7] = s; buf[i + 8] = col[0] * br; buf[i + 9] = col[1] * br; buf[i + 10] = col[2] * br; }
  function auto(x, y, h, t, col, e) {
    pisa(x, y); const c = Math.cos(h), s = Math.sin(h), T = TIPOS[t], en = (dx, z, l, w, al, k, b) => caja(x + c * dx * e, y + s * dx * e, z * e, l * e, w * e, al * e, c, s, k, b);
    en(0, .05, T.l * .92, T.w * 1.02, .4, NEGRO);
    if (t === 'auto') { en(0, .35, T.l, T.w, T.h * .8, col); en(-.2, 1.02, 2.3, 1.65, .6, VIDRIO); en(-.2, 1.6, 2.1, 1.55, .08, col); }
    else if (t === 'moto') { en(-.35, .3, 1.7, T.w, .6, col); en(-.35, .9, 1.6, 1.3, .55, VIDRIO); en(-.35, 1.45, 1.8, T.w, .18, col); en(1, .3, .8, .4, .7, col, .8); }
    else if (t === 'camion') { en(2.7, .4, 1.9, 2.2, 1.9, col); en(-1, .4, 5.3, 2.4, 2.3, GRIS, 1.25); }
    else { en(0, .35, T.l, T.w, 1, col); en(0, 1.3, T.l * .98, T.w * .98, T.h * .27, VIDRIO); en(0, 1.3 + T.h * .27, T.l, T.w, .5, col, 1.08); }
  }
  function persona(p, e) {
    pisa(p.x, p.y);
    const a = 1.75 * p.alto * e * p.f, c = Math.cos(p.h), s = Math.sin(p.h), b = p.anda ? Math.abs(Math.sin(reloj * 7 + p.fase)) * .07 * a : 0, w = a * .3, z = p.anda ? Math.sin(reloj * 7 + p.fase) * a * .1 : 0;
    caja(p.x + c * z, p.y + s * z, 0, w * .5, w * .5, a * .42, c, s, NEGRO); caja(p.x - c * z, p.y - s * z, 0, w * .5, w * .5, a * .42, c, s, NEGRO, 1.3);
    caja(p.x, p.y, a * .38 + b, w * .7, w * 1.25, a * .4, c, s, p.ropa, 1.2); caja(p.x, p.y, a * .79 + b, w * .75, w * .75, a * .22, c, s, p.piel); caja(p.x - c * w * .06, p.y - s * w * .06, a * .97 + b, w * .82, w * .82, a * .07, c, s, NEGRO);
  }
  const VERDE = [.1, .85, .35], AMBAR = [1, .75, .1], ROJO = [.95, .15, .1];
  function arma() {
    n = 0; const cerca = V.z > 14.2, ea = Math.max(1.05, Math.min(18, 4.5 * V.mpp / 4.4)), ep = lim(4 * V.mpp / 1.75, 1.15, 3);
    for (const a of autos) if (a.x != null) auto(a.x, a.y, a.h, a.t, a.col, ea * a.f);
    if (V.z > 13.6) for (const q of D.luces) if (!lejos(q.x, q.y, 1.1)) {
      const e = lim(9 * V.mpp / 5, 1, 4), k = luz(q), c = Math.cos(q.an), s = Math.sin(q.an), x = q.x - s * (cerca ? 4.5 : 0), y = q.y + c * (cerca ? 4.5 : 0);
      pisa(x, y); caja(x, y, 0, .22 * e, .22 * e, 4 * e, c, s, GRIS); caja(x, y, 3.6 * e, .7 * e, .7 * e, 1.9 * e, c, s, NEGRO);
      [[2, ROJO], [1, AMBAR], [0, VERDE]].forEach(([i, col], j) => caja(x, y, (5 - j * .6) * e, .82 * e, .82 * e, .42 * e, c, s, col, k === i ? 1.15 : .28));
    }
    if (cerca) {
      for (const f of fijos) {
        pisa(f.x, f.y);
        if (f.t === 'basura') { const e = f.e * 1.3; caja(f.x, f.y, 0, 1.3 * e, 1 * e, .7 * e, .8, .6, NEGRO); caja(f.x + .7 * e, f.y + .5 * e, 0, .8 * e, .8 * e, .5 * e, .6, .8, NEGRO, 1.6); caja(f.x - .3 * e, f.y + .2 * e, .6 * e, .7 * e, .6 * e, .45 * e, 1, 0, GRIS); }
        else if (f.t === 'puesto') { const c = Math.cos(f.h), s = Math.sin(f.h); caja(f.x, f.y, 0, 2.6, 1.5, 1.3, c, s, hex('#f2e3bf')); caja(f.x, f.y, 1.3, .15, .15, 1.9, c, s, GRIS); caja(f.x, f.y, 3, 3.4, 3, .3, c, s, f.col); caja(f.x, f.y, 3.3, 1.6, 1.4, .3, c, s, f.col, 1.1); }
      }
      for (const p of gente) if (p.x != null) persona(p, ep);
    }
    if (choque) {
      const e = Math.max(1.4, Math.min(20, 9 * V.mpp / 4.4)), { x, y, h } = choque, pulso = Math.sin(reloj * 9) > 0; auto(x, y, h + .5, 'auto', AUTO[3], e); auto(x + Math.cos(h) * 3.6 * e, y + Math.sin(h) * 3.6 * e, h + 2.2, choque.moto ? 'moto' : 'auto', AUTO[4], e);
      const px = x - Math.cos(h) * 6.5 * e, py = y - Math.sin(h) * 6.5 * e, c = Math.cos(h), s = Math.sin(h); auto(px, py, h, 'combi', AUTO[0], e); caja(px, py, 2.75 * e, .7 * e, 1.6 * e, .4 * e, c, s, pulso ? ROJO : hex('#2f6fe0'));
      if (cerca) for (const p of choque.gente) persona(p, ep);
    }
  }
  const VS = `#version 300 es
  layout(location=0) in vec3 v; layout(location=1) in vec3 nn; layout(location=2) in vec3 p; layout(location=3) in vec3 t; layout(location=4) in vec2 r; layout(location=5) in vec3 c; uniform mat4 m; out vec3 k;
  void main(){ vec3 q=v*t; vec3 o=vec3(q.x*r.x-q.y*r.y, q.x*r.y+q.y*r.x, q.z)+p; gl_Position=m*vec4(o,1.); vec3 w=vec3(nn.x*r.x-nn.y*r.y, nn.x*r.y+nn.y*r.x, nn.z); k=c*(.74+.26*w.z+.13*dot(w.xy,vec2(-.6,.8))); }`;
  const FS = `#version 300 es
  precision mediump float; in vec3 k; out vec4 o; void main(){ o=vec4(k,1.); }`;
  function hazCapa() {
    return {
      id: 'vida', type: 'custom', renderingMode: '3d',
      onAdd(_, gl) {
        if (typeof WebGL2RenderingContext === 'undefined' || !(gl instanceof WebGL2RenderingContext)) return;
        const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }, P = this.P = gl.createProgram();
        gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); this.u = gl.getUniformLocation(P, 'm');
        const q = []; for (const [nx, ny, nz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1]]) { const a = nz ? [1, 0, 0] : [-ny, nx, 0], b = nz ? [0, 1, 0] : [0, 0, 1]; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) q.push((nx + a[0] * i + b[0] * j) / 2, (ny + a[1] * i + b[1] * j) / 2, (nz + a[2] * i + b[2] * j) / 2 + .5, nx, ny, nz); }
        this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); this.a = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.a); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q), gl.STATIC_DRAW);
        for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }
        this.b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
        [[2, 3, 0], [3, 3, 3], [4, 2, 6], [5, 3, 8]].forEach(([i, t, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, t, gl.FLOAT, false, F * 4, o * 4); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null);
      },
      onRemove(_, gl) { sueltaFoto(gl); if (this.P) { gl.deleteProgram(this.P); gl.deleteBuffer(this.a); gl.deleteBuffer(this.b); gl.deleteVertexArray(this.vao); } },
      render(gl, args) {
        if (!this.P || !listo || !on || D.hechos && map.getZoom() < CIUDAD.DESDE) return;
        const M = args.defaultProjectionData ? args.defaultProjectionData.mainMatrix : args, la = D.O[1] * Math.PI / 180, ox = (D.O[0] + 180) / 360, oy = (1 - Math.asinh(Math.tan(la)) / Math.PI) / 2, sx = 1 / (360 * D.kx), sy = -1 / (360 * Math.cos(la) * D.ky), sz = sx, m = new Float32Array(16);
        for (let i = 0; i < 4; i++) { m[i] = M[i] * sx; m[4 + i] = M[4 + i] * sy; m[8 + i] = M[8 + i] * sz; m[12 + i] = M[i] * ox + M[4 + i] * oy + M[12 + i]; }
        this.m = m; if (foto !== 'pide') { paso(); this.dibuja(gl); } else if (!toma(gl)) { sinFoto = true; sueltaFoto(gl); }
      },
      dibuja(gl) {
        if (!n) return; gl.useProgram(this.P); gl.uniformMatrix4fv(this.u, false, this.m); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
        gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf, 0, n * F); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, n); gl.bindVertexArray(null);
      }
    };
  }

  // ---------- mapa en pausa ----------
  // Con el mapa quieto no se vuelve a dibujar la ciudad: se guarda una foto de lo dibujado, con su profundidad, y otra ya con los nombres. Entre las dos solo se mueven autos y gente. Cualquier cambio del mapa las descarta.
  let foto = '', F0 = null, sinFoto = false, seguido = null;      // foto: '' no hay, 'pide' el próximo cuadro se guarda, 'lista'
  const calma = () => !sinFoto && !map.isMoving() && performance.now() - parado > 300 && map.loaded() && !CIUDAD.info.falta && !CIUDAD.info.crecen && !(escena && MAPA.camara === 'cine'); let parado = 0;
  function sueltaFoto(gl) { foto = ''; if (!F0) return; gl.deleteFramebuffer(F0.fb); gl.deleteTexture(F0.c); gl.deleteTexture(F0.d); gl.deleteTexture(F0.n); gl.deleteFramebuffer(F0.fn); gl.deleteProgram(F0.P); gl.deleteVertexArray(F0.v); F0 = null; }
  function copia(gl, a, que) { const { w, h } = F0; gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, a); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, que, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  function toma(gl) {
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight; while (gl.getError()) if (gl.isContextLost()) return false;
    if (F0 && (F0.w !== w || F0.h !== h)) { sueltaFoto(gl); }
    if (!F0) {
      const P = gl.createProgram(), tex = (f, a, b) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); return t; };
      for (const [t, s] of [[gl.VERTEX_SHADER, `#version 300 es
  void main(){ gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.); }`], [gl.FRAGMENT_SHADER, `#version 300 es
  precision highp float; precision highp sampler2D; uniform sampler2D c; uniform sampler2D d; uniform sampler2D n; uniform bool letras; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); o=texelFetch(c,p,0); if(letras){ vec4 e=texelFetch(n,p,0); if(all(lessThan(abs(e-o),vec4(.01)))) discard; o=e; } gl_FragDepth=texelFetch(d,p,0).r; }`]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(P, x); }
      gl.linkProgram(P); gl.activeTexture(gl.TEXTURE0); F0 = { w, h, P, v: gl.createVertexArray(), c: tex(gl.RGBA8), d: tex(gl.DEPTH24_STENCIL8), n: tex(gl.RGBA8), fb: gl.createFramebuffer(), fn: gl.createFramebuffer(), l: gl.getUniformLocation(P, 'letras') }; gl.useProgram(P); gl.uniform1i(gl.getUniformLocation(P, 'c'), 0); gl.uniform1i(gl.getUniformLocation(P, 'd'), 1); gl.uniform1i(gl.getUniformLocation(P, 'n'), 2);
      gl.bindFramebuffer(gl.FRAMEBUFFER, F0.fn); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, F0.n, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, F0.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, F0.c, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.TEXTURE_2D, F0.d, 0);
    }
    copia(gl, F0.fb, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); return F0.ya = !gl.getError() && gl.getProgramParameter(F0.P, gl.LINK_STATUS);
  }
  // Un cuadro barato: la foto de fondo y encima la vida de las calles
  function solo() {
    const pi = map.painter, gl = pi.context.gl; paso(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, F0.w, F0.h); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.colorMask(true, true, true, true);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.ALWAYS); gl.depthRange(0, 1); gl.useProgram(F0.P); gl.uniform1i(F0.l, 0); [F0.c, F0.d, F0.n].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.bindVertexArray(F0.v); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthFunc(gl.LEQUAL); gl.depthRange(...(pi.depthRangeFor3D || [0, 1])); capa.dibuja(gl);
    gl.disable(gl.DEPTH_TEST); gl.useProgram(F0.P); gl.uniform1i(F0.l, 1); gl.bindVertexArray(F0.v); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); for (const i of [2, 1, 0]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); } pi.context.setDirty(); fotos++;
  }
  let fotos = 0;
  function sigueMapa() {
    if (seguido === map) return; seguido = map; map.on('moveend', () => parado = performance.now());
    map.on('render', () => { if (foto !== 'pide' || !F0 || !F0.ya || !capa || !listo || !on) { const p = foto === 'pide'; foto = ''; if (p) map.triggerRepaint(); return; } F0.ya = false; const gl = map.painter.context.gl; copia(gl, F0.fn, gl.COLOR_BUFFER_BIT); foto = 'lista'; solo(); });
  }

  // ---------- ritmo ----------
  function paso() {
    const t = performance.now(), dt = quieto() ? 0 : Math.min(.12, (t - ultimo) / 1000); if (ultimo && dt < .012 && dt > 0) return; ultimo = t; reloj += dt; mira();
    const cerca = V.z > 14.2, m = movil(), na = Math.round((m ? 90 : 210) * CALIDAD.v.vida * (cerca ? lim(V.R / 700, .3, 1) : 1)), np = cerca ? Math.round((m ? 80 : 190) * CALIDAD.v.vida * (escena ? .35 + escena.animo * .9 : .7)) : 0;
    const ajusta = (l, k, crea) => { while (l.length > k) l.pop(); for (let i = l.length; i < k; i++) { const x = crea(); if (!x) break; l.push(x); } };
    if (V.l.length) { ajusta(autos, na, nace); ajusta(gente, np, llega); }
    const esc = Math.max(1.05, Math.min(18, 4.5 * V.mpp / 4.4)); mueveAutos(dt, esc); mueveGente(dt); if (choque) for (const p of choque.gente) p.f = 1; arma();
  }
  // Pide cuadros a un ritmo fijo. Si el equipo no llega, baja el ritmo, y lo recupera cuando vuelve a ir holgado. La cantidad de autos y gente la da CALIDAD.
  let vez = 0;
  function late() {
    clearTimeout(cuadro); const mio = ++vez; if (!capa || !listo || !on || quieto()) return; sigueMapa(); const t0 = performance.now(), dormido = document.hidden || !escena && t0 - toque > 90000 || D.hechos && map.getZoom() < CIUDAD.DESDE;
    if (dormido) { cuadro = setTimeout(late, 700); ultimo = 0; return; }
    if (escena && MAPA.camara === 'cine' && !quieto() && !map.isMoving() && t0 - toque > 2500) map.easeTo({ bearing: map.getBearing() + .12 * 30 / fps, around: escena.pos, duration: 0 });
    const tope = CALIDAD.v.fps; fps = Math.min(fps, tope); const sigue = () => {
      if (mio !== vez) return; const d = performance.now() - t0; if (d < 400) lentos = lentos ? lentos * .92 + d * .08 : d; if (lentos > 1000 / fps * 1.1 && fps > 14) { fps = fps > 24 ? 20 : 13; lentos = 0; } else if (lentos && lentos < 500 / fps && fps < tope) { fps = Math.min(tope, fps < 20 ? 20 : 30); lentos = 0; }
      cuadro = setTimeout(late, Math.max(4, 1000 / fps - d));
    };
    if (foto === 'lista') return void requestAnimationFrame(() => { if (mio !== vez) return; if (foto === 'lista' && capa && listo && on) solo(); sigue(); });
    if (calma()) foto = 'pide'; map.once('render', sigue); map.triggerRepaint();
  }
  ['pointerdown', 'wheel', 'keydown'].forEach(e => addEventListener(e, () => toque = performance.now(), { passive: true }));

  async function inicia(mapa, d, fuente, margen, sigue) {
    para(); map = mapa; pad = margen; const v = await MAPA.lee(`datos/${fuente}-vida.json`); if (!sigue()) return;
    prepara(d, v); lista = Object.keys(TIPOS).filter(t => t !== 'moto' || fuente !== 'miraflores'); listo = true; V = null; capa = hazCapa();
    try { map.addLayer(capa, 'nombres0'); } catch (e) { console.warn('calles', e.message); capa = null; return; } if (choquePos) accidente(choquePos); late();
  }
  // Lo mismo para Lima y el Perú, alrededor de `O`, el punto que se mira
  async function ciudad(mapa, O, margen, sigue) {
    map = mapa; pad = margen; const v = await MAPA.lee('datos/ciudad/vida.json'); if (!sigue()) return; para();
    D = { ...plano(O), hechos: new Map(), vida: v }; lista = Object.keys(TIPOS); listo = true; capa = hazCapa(); try { map.addLayer(capa, 'nombres0'); } catch (e) { console.warn('calles', e.message); capa = null; return; } late();
  }
  function para() { clearTimeout(cuadro); vez++; foto = ''; listo = false; capa = null; D = null; autos = []; gente = []; fijos = []; escena = null; choque = null; V = null; n = 0; }
  let choquePos = null;
  function accidente(o) {         // {pos, moto} o null
    if (o && choque && choquePos && choquePos.pos === o.pos) return; choquePos = o; choque = null; if (!o || !D) { if (map && capa) map.triggerRepaint(); return; }
    const [x, y] = D.m(o.pos), c = cerca(x, y, 40).sort((a, b) => a.d - b.d)[0], q = c ? punto(c.l, c.s) : [x, y, 0];
    choque = { l: c && c.l, s: c ? c.s : 0, x: q[0], y: q[1], h: q[2], moto: o.moto, gente: Array.from({ length: 9 }, () => { const an = az(6.28), r = az(11, 7); return { x: q[0] + Math.cos(an) * r, y: q[1] + Math.sin(an) * r, h: an + Math.PI, ropa: uno(ROPA), piel: uno(PIEL), alto: 1, f: 1, fase: 0 }; }) }; map.triggerRepaint();
  }
  // Abre un lugar: más gente alrededor de `pos`. animo va de 0 a 1 según cómo esté la zona.
  function abre(o) {
    escena = null; if (!o || !D) { V = null; gente = []; if (map && capa) map.triggerRepaint(); return; }
    const [x, y] = D.m(o.pos), parque = D.parques.filter(p => dentro(p.a, x, y)).sort((a, b) => a.ar - b.ar)[0] || (o.tipo === 'parque' ? D.parques.filter(p => Math.hypot((p.b[0] + p.b[2]) / 2 - x, (p.b[1] + p.b[3]) / 2 - y) < 60)[0] : null), vias = cerca(x, y, 75).filter(c => c.l.k > 0).sort((a, b) => a.d - b.d).slice(0, 4), puestos = [];
    if (o.tipo !== 'parque') for (const c of vias.slice(0, 2)) for (const k of [-16, -6, 6, 16]) { const s = c.s + k; if (s < 2 || s > c.l.t - 2) continue; const q = punto(c.l, s), d = ANCHO[c.l.k] + 1.4; puestos.push({ t: 'puesto', x: q[0] - Math.sin(q[2]) * d, y: q[1] + Math.cos(q[2]) * d, h: q[2], col: uno(ROPA) }); }
    escena = { pos: new maplibregl.LngLat(...o.pos), x, y, parque, vias, puestos, animo: o.animo }; V = null; gente = []; toque = 0; map.triggerRepaint(); late();
  }
  g.VIDA = {
    inicia, ciudad, cuadros, para, abre, accidente, estado: z => { estado = z; CIUDAD.parques(z); if (V && listo) planta(); }, get on() { return on; },
    activa(x) { on = x; try { localStorage.setItem('gobernanza-calles', x ? 'si' : 'no'); } catch { } if (map) map.triggerRepaint(); late(); },
    get info() { return { autos: autos.length, gente: gente.length, cajas: n, fps, lentos, foto, fotos, sinFoto, V: V && { R: V.R, z: V.z, l: V.l.length }, luces: D && D.luces.length }; }
  };
})(globalThis);
