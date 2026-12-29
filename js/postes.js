// Postes de luz que el jugador coloca en el mapa. Dice qué cuadras están a oscuras, qué alumbra cada grupo de postes y dónde conviene ponerlos.
// No toca la pantalla ni el mapa. Una obra con `luz` (lista de puntos [lon, lat]) es de postes. Usa las cuadras de calles.js.
(function (g) {
  const lim = (x, a, b) => Math.max(a, Math.min(b, x)), bases = {}, GRUPO = .2, SOL = 9000, MAXIMO = 14;          // GRUPO: costo de cada punto, en unidades del juego. SOL: soles por poste puesto y conectado
  const red = s => CALLES.arma(MOTOR.nivel(s).fuente);
  // Cada punto del mapa es un grupo de postes. En los distritos grandes el grupo es mayor y alumbra más lejos.
  const grupo = s => Math.max(3, Math.round(GRUPO * MOTOR.nivel(s).escala * 1e6 / SOL)), radio = s => Math.round(26 * Math.sqrt(grupo(s)));

  // Al empezar: cada zona tiene tantas cuadras a oscuras como dice su puntaje de seguridad, juntas por barrios. Es inventado: el mapa no dice dónde falta luz.
  // `asalto`: hasta cuatro esquinas oscuras por zona donde más se denuncia
  function base(s) {
    const D = MOTOR.nivel(s), R = red(s); if (!R) return null; const k = D.fuente + s.seed; if (bases[D.fuente] && bases[D.fuente].k === k) return bases[D.fuente]; const osc = new Set(), asalto = {};
    for (const z of D.zonas) {
      const parte = lim(.92 - z.q[0] * .011, .15, .72), l = R.cu.filter(o => o.z === z.id && CALLES.elegible(o)).map(o => { const [x, y] = R.m(o.pos); return [CALLES.ruido(x / 230, y / 230, s.seed + 31) * .8 + CALLES.ruido(x / 60, y / 60, s.seed + 47) * .2 + (o.k === 3 ? .16 : 0), o]; }).sort((a, b) => a[0] - b[0]), T = l.reduce((t, x) => t + x[1].t, 0), dz = []; let t = 0;
      for (const [, o] of l) { t += o.t; if (t > T * parte) break; osc.add(o.id); dz.push(o); }
      const a = asalto[z.id] = []; for (let i = 0; i < 60 && a.length < 4 && dz.length; i++) { const o = dz[Math.floor(CALLES.ruido(i * 7.3 + .5, 3.1, s.seed + 5) * dz.length)], [x, y] = R.m(o.pos); if (a.every(b => { const [u, v] = R.m(b.pos); return Math.hypot(x - u, y - v) > 160; })) a.push({ id: o.id, pos: o.pos }); }
    }
    return bases[D.fuente] = { k, osc, asalto };
  }
  const alumbra = (R, ps, r) => { const q = ps.map(R.m); return o => { const [x, y] = R.m(o.pos); let n = 0; for (const [u, v] of q) if (Math.hypot(x - u, y - v) <= r) n++; return n; }; };
  // Cuadras de la zona que siguen a oscuras. Las que ya alumbra una obra tuya, aunque esté en marcha, no cuentan. Si se apagó, sí.
  function oscuras(s, z) {
    const b = base(s), R = red(s), X = CALLES.zona(MOTOR.nivel(s).fuente, z), ps = s.obras.filter(o => o.luz && (!o.lista || o.v > 0)).flatMap(o => o.luz), f = alumbra(R, ps, radio(s)); return X.l.filter(o => b.osc.has(o.id) && !(ps.length && f(o)));
  }
  const vale = (R, X, o) => o.t * X.peso[o.id];
  // Devuelve costo, mejora de seguridad, aprobación al entregar, vecinos con luz y cuánto se repite
  function mide(s, z, ps) {
    ps = ps.slice(0, MAXIMO); const D = MOTOR.nivel(s), R = red(s), X = CALLES.zona(D.fuente, z), O = oscuras(s, z), f = alumbra(R, ps, radio(s)); let V = 0, m = 0, gente = 0, doble = 0; const ids = [];
    for (const o of O) { const n = f(o); if (!n) continue; ids.push(o.id); V += vale(R, X, o); m += o.t; gente += X.gente[o.id]; if (n > 1) doble += o.t; }
    const si = new Set(ids), as = base(s).asalto[z].filter(a => si.has(a.id)), c = Math.round(ps.length * GRUPO * 1000) / 1000, d = Math.round(24 * (1 - Math.exp(-(V / (940 * D.escala) + as.length * .6) / 11)));
    return { luz: ps, ids, asaltos: as.length, metros: m, falta: O.length - ids.length, doble: m ? doble / m : 0, c, d, a: ids.length ? Math.min(12, Math.round(2 + d * .33) + Math.min(3, as.length)) : 0, gente: Math.round(gente * D.zonas.find(y => y.id === z).pop * 1000), pos: ps.length ? ps[ps.length >> 1] : null };
  }
  // El punto de la calle más cercano a donde se tocó, o null si queda lejos
  function pega(s, z, p, max = 60) {
    const R = red(s), X = CALLES.zona(MOTOR.nivel(s).fuente, z), [x, y] = R.m(p); let me = null, d = max;
    for (const o of X.l) for (let i = 1; i < o.m.length; i++) { const [ax, ay] = o.m[i - 1], dx = o.m[i][0] - ax, dy = o.m[i][1] - ay, t = lim(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), e = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (e < d) { d = e; me = [0, 1].map(j => Math.round((o.l[i - 1][j] + (o.l[i][j] - o.l[i - 1][j]) * t) * 1e6) / 1e6); } }
    return me;
  }
  // Agrega `n` puntos donde más calles a oscuras quedan sin cubrir
  function sugiere(s, z, ps, n = 1) {
    const D = MOTOR.nivel(s), R = red(s), X = CALLES.zona(D.fuente, z), r = radio(s), sal = ps.slice(), f = alumbra(R, sal, r); let O = oscuras(s, z).filter(o => !sal.length || !f(o)); const as = new Set(base(s).asalto[z].map(a => a.id));
    while (n-- > 0 && O.length && sal.length < MAXIMO) {
      const M = O.map(o => [...R.m(o.pos), vale(R, X, o) + (as.has(o.id) ? 400 * D.escala : 0)]), paso = Math.max(1, Math.floor(O.length / 160)); let me = null, mv = 0;
      for (let i = 0; i < M.length; i += paso) { let v = 0; for (const q of M) if (Math.abs(q[0] - M[i][0]) <= r && Math.hypot(q[0] - M[i][0], q[1] - M[i][1]) <= r) v += q[2]; if (v > mv) { mv = v; me = O[i]; } }
      if (!me) break; sal.push(me.pos.map(x => Math.round(x * 1e6) / 1e6)); const c = R.m(me.pos); O = O.filter((o, i) => Math.hypot(M[i][0] - c[0], M[i][1] - c[1]) > r);
    } return sal;
  }
  // Círculo de `r` metros para el mapa
  function circulo(s, p, r = radio(s)) { const k = 111320 * Math.cos(p[1] * Math.PI / 180); return Array.from({ length: 37 }, (_, i) => { const a = i / 36 * Math.PI * 2; return [p[0] + Math.cos(a) * r / k, p[1] + Math.sin(a) * r / 110600]; }); }
  g.POSTES = { GRUPO, MAXIMO, grupo, radio, base, oscuras, mide, pega, sugiere, circulo };
})(globalThis);
