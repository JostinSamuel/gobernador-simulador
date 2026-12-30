// Reparto de alimentos a los comedores: dónde están, cuánto demora el camión por las calles reales y qué ruta conviene.
// No toca la pantalla ni el mapa. Los efectos están en motor.js (`reparte`). Los comedores, sus nombres y sus comensales son inventados.
(function (g) {
  const TOTAL = 9, PIDEN = 6, BAJADA = 12, VIAJE = 150, HOLGURA = 1.12, ALCANZA = .72, SALE = 7 * 60, COSTO = .12, EXTRA = .3, bases = {}, rutas = {};
  const NOMBRES = ['Virgen del Carmen', 'Santa Rosa', 'Micaela Bastidas', 'Señor de los Milagros', 'Madres Unidas', 'San Martín de Porres', 'Nueva Esperanza', 'Virgen de la Puerta', 'Corazón de Jesús', 'María Parado de Bellido', 'Las Violetas', 'Sagrada Familia'];
  const VEL = [30, 26, 22, 15, 11], fu = s => MOTOR.nivel(s).fuente, red = s => CALLES.arma(fu(s));
  // Cada año, desde el segundo semestre, toca un reparto. `s.rep.t` guarda el último periodo en que se hizo.
  const toca = s => s.ni === 0 && !!s.zonas && s.fase === 'gestion' && (s.gd ? s.t % 12 === 7 : s.t % 2 === 1) && !(s.rep && s.rep.t === s.t) && !!CALLES.redes[fu(s)];

  // Nueve comedores en las zonas que más lo necesitan, siempre en calles unidas al resto de la red, y el almacén municipal hacia el centro
  function base(s) {
    const D = MOTOR.nivel(s), f = D.fuente, k = f + s.seed; if (bases[f] && bases[f].k === k) return bases[f]; const R = red(s), ad = CALLES.lados(R), gr = new Int32Array(R.cu.length).fill(-1), n = []; let me = 0;
    for (const o of R.cu) if (gr[o.id] < 0) { const q = [o.id], i = n.length; gr[o.id] = i; n.push(0); while (q.length) { const a = q.pop(); n[i]++; for (const v of ad[a]) if (gr[v.id] < 0) { gr[v.id] = i; q.push(v.id); } } if (n[i] > n[me]) me = i; }
    const une = R.cu.filter(o => gr[o.id] === me && o.z), zs = D.zonas.slice().sort((a, b) => a.q.reduce((t, x) => t + x, 0) - b.q.reduce((t, x) => t + x, 0)), az = i => CALLES.ruido(i * 5.7 + .5, 11.3, s.seed + 3), com = [], Q = une.map(o => R.m(o.pos)), ext = j => Math.max(...Q.map(q => q[j])) - Math.min(...Q.map(q => q[j])), aparte = Math.max(220, Math.sqrt(ext(0) * ext(1)) * .19), lejos = o => com.every(c => { const [x, y] = R.m(o.pos), [u, v] = R.m(c.pos); return Math.hypot(x - u, y - v) > aparte; });
    for (let i = 0, vueltas = 0; com.length < TOTAL && vueltas < 40; i++, vueltas++) { const z = zs[i % zs.length].id, l = une.filter(o => o.z === z && o.k > 2); if (!l.length) continue; let o = null; for (let j = 0; j < 40 && !o; j++) { const x = l[Math.floor(az(i * 41 + j) * l.length)]; if (x && (vueltas > 26 && j > 30 || lejos(x))) o = x; } if (o) com.push({ i: com.length, z, cu: o.id, pos: o.pos, n: 'Comedor ' + NOMBRES[(com.length * 5 + s.seed) % NOMBRES.length] }); }
    const c = [0, 1].map(j => une.reduce((t, o) => t + o.pos[j], 0) / une.length), [x, y] = R.m(c); let al = une[0], d = 1e9; for (const o of une) if (o.k < 4) { const [u, v] = R.m(o.pos), e = Math.hypot(u - x, v - y); if (e < d) { d = e; al = o; } }
    return bases[f] = { k, com, al: { cu: al.id, pos: al.pos }, viajes: {} };
  }
  // Minutos desde una cuadra a todas las demás y por dónde se llega
  function desde(s, B, id) {
    if (B.viajes[id]) return B.viajes[id]; const R = red(s), ad = CALLES.lados(R), T = new Float64Array(R.cu.length).fill(1e9), de = new Int32Array(R.cu.length).fill(-1), h = [[0, id]]; T[id] = 0;
    while (h.length) {
      const [c, i] = h[0], u = h.pop(); if (h.length) { h[0] = u; let k = 0; for (;;) { let m = 2 * k + 1; if (m >= h.length) break; if (m + 1 < h.length && h[m + 1][0] < h[m][0]) m++; if (h[k][0] <= h[m][0]) break; [h[m], h[k]] = [h[k], h[m]]; k = m; } }
      if (c > T[i]) continue; for (const v of ad[i]) { const e = c + v.t * .06 / VEL[v.k]; if (e < T[v.id]) { T[v.id] = e; de[v.id] = i; let k = h.length; h.push([e, v.id]); while (k) { const q = k - 1 >> 1; if (h[q][0] <= h[k][0]) break; [h[q], h[k]] = [h[k], h[q]]; k = q; } } }
    }
    return B.viajes[id] = { T, de };
  }
  // El reparto de este periodo: seis comedores que piden, sus comensales, las raciones que hay y la hora límite.
  // El tráfico se ajusta para que la mejor ruta por los seis tome siempre unas dos horas y media de viaje, sea grande o chico el distrito.
  function reparto(s) {
    const k = fu(s) + s.seed + ':' + s.t; if (rutas.k === k) return rutas.r; const B = base(s), az = i => CALLES.ruido(i * 3.3 + .5, s.t * 9.1 + .5, s.seed + 17);
    const l = B.com.map(c => [az(c.i) - (((s.com || {})[c.i] || 0) ? 1 : 0), c]).sort((a, b) => a[0] - b[0]).slice(0, PIDEN).map(x => ({ ...x[1], gente: 60 + Math.round(az(x[1].i + 40) * 9) * 10 })), N = l.length, P = [B.al, ...l], t = P.map(a => { const v = desde(s, B, a.cu); return P.map(b => v.T[b.cu]); });
    const M = 1 << N, dp = Array.from({ length: M }, () => new Float64Array(N).fill(1e9)); for (let i = 0; i < N; i++) dp[1 << i][i] = t[0][i + 1]; for (let m = 1; m < M; m++) for (let i = 0; i < N; i++) if (dp[m][i] < 1e9) for (let j = 0; j < N; j++) if (!(m >> j & 1)) { const q = m | 1 << j, v = dp[m][i] + t[i + 1][j + 1]; if (v < dp[q][j]) dp[q][j] = v; }
    const opt = Math.min(...dp[M - 1]) || 1, x = VIAJE / opt, total = l.reduce((a, c) => a + c.gente, 0), r = { l, al: B.al, x, t: t.map(f => f.map(v => v * x)), hay: Math.round(total * ALCANZA / 10) * 10, total, limite: Math.ceil((SALE + VIAJE * HOLGURA + (N - 1) * BAJADA) / 5) * 5 };
    rutas.k = k; rutas.r = r; return r;
  }
  const hora = m => `${Math.floor(m / 60)}:${String(Math.round(m) % 60).padStart(2, '0')}`;
  // orden: índices de r.l. Dice a qué hora llega a cada uno, quién come y quién no
  function mide(s, orden, extra) {
    const r = reparto(s), hay = extra ? r.total : r.hay; let m = SALE, a = 0, quedan = hay; const paradas = [];
    for (const i of orden) { m += r.t[a][i + 1]; const c = r.l[i], tarde = Math.round(m) > r.limite, falta = !tarde && c.gente > quedan, ok = !tarde && !falta; if (ok) quedan -= c.gente; paradas.push({ i, m, tarde, falta, ok }); if (ok) m += BAJADA; a = i + 1; }
    const bien = paradas.filter(p => p.ok).map(p => p.i); return { r, orden: orden.slice(), extra: !!extra, paradas, bien, sin: r.l.map((_, i) => i).filter(i => !bien.includes(i)), usadas: hay - quedan, hay, c: Math.round((COSTO + (extra ? EXTRA : 0)) * 100) / 100, gente: bien.reduce((t, i) => t + r.l[i].gente, 0), fin: paradas.length ? paradas[paradas.length - 1].m : SALE };
  }
  // La siguiente parada: la más cercana que llega a tiempo y para la que alcanzan las raciones
  function sigue(s, orden, extra) { const x = mide(s, orden, extra), r = x.r, a = orden.length ? orden[orden.length - 1] + 1 : 0, u = x.paradas[x.paradas.length - 1], m = u ? u.m + (u.ok ? BAJADA : 0) : SALE; let me = null; r.l.forEach((c, i) => { if (orden.includes(i) || c.gente > x.hay - x.usadas || Math.round(m + r.t[a][i + 1]) > r.limite) return; if (me == null || r.t[a][i + 1] < r.t[a][me + 1]) me = i; }); return me; }
  // El trazo real por las calles, un tramo por parada
  function trazo(s, orden) {
    const r = reparto(s), B = base(s), R = red(s), P = [r.al, ...orden.map(i => r.l[i])], d = (a, b) => { const x = R.m(a), y = R.m(b); return Math.hypot(x[0] - y[0], x[1] - y[1]); };
    return P.slice(1).map((b, k) => { const v = desde(s, B, P[k].cu), ids = []; for (let i = b.cu; i >= 0; i = v.de[i]) ids.unshift(i); let l = [P[k].pos]; ids.slice(1, -1).forEach(i => { const q = R.cu[i].l, u = l[l.length - 1]; l = l.concat(d(q[0], u) <= d(q[q.length - 1], u) ? q : q.slice().reverse()); }); l.push(b.pos); return l; });
  }
  g.COMEDORES = { toca, base, reparto, mide, sigue, trazo, hora, SALE, EXTRA };
})(globalThis);
