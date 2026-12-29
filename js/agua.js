// Agua para las casas de los cerros: un reservorio en alto y la tubería que baja por las calles. Usa las cuadras de calles.js y la altura real del suelo (datos/<distrito>-alturas.json).
// No toca la pantalla ni el mapa. Una obra con `tubo` ({ r: [lon, lat] del reservorio, ids: cuadras por donde va la tubería }) es de agua.
(function (g) {
  const lim = (x, a, b) => Math.max(a, Math.min(b, x)), alt = {}, bases = {};
  // Costos en unidades del juego, salvo METRO (soles por metro de tubería). SUBE: por cada metro que el agua se bombea hasta el reservorio.
  const TANQUE = .4, SUBE = .006, METRO = 600, PRESION = 6, LEJOS = 260, LADERA = 32;
  // Zonas con casas en ladera donde el juego supone que falta agua. Sale de medir las 42 mallas de calles (pruebas/laderas.js).
  const CERROS = {chorrillos: ['sangenaro', 'navidad', 'delicias', 'pumacahua', 'brisas'], sjl: ['hilarion', 'caceres', 'cantogrande', 'huascar', 'motupe', 'mariategui', 'jicamarca'], ves: ['sector3', 'sector6', 'hoyada', 'sector10', 'lomo', 'venecia'], comas: ['milagros', 'carmenalto', 'anonuevo', 'collique', 'colliquealto'], elagustino: ['cerro'], ate: ['vitarte', 'santaana', 'santaclara', 'gloria', 'zeballos', 'huaycan'], chaclacayo: ['huascaran', 'cuadro', 'villarica'], lurigancho: ['chosica', 'pedregal', 'piedola', 'california', 'huampani', 'carapongo', 'huachipa', 'cajamarquilla', 'jicamarca'], cieneguilla: ['toledo', 'portal', 'collanac', 'chavez', 'rioseco'], rimac: ['amancaes'], independencia: ['tahuantinsuyo', 'independencia', 'ermitano'], smp: ['chuquitanta'], puentepiedra: ['centro', 'shangrila', 'ensenada', 'laderas', 'leoncio', 'zapallal'], carabayllo: ['raulporras', 'progreso', 'montecarlo', 'torreblanca', 'lomas'], ancon: ['villas', 'estela', 'cachuy'], santarosa: ['playa', 'arboleda', 'profam', 'arboledasur'], sjm: ['pamplonaalta', 'pamplonabaja', 'nazareno', 'pacifico', 'panamericanasur'], vmt: ['cercado', 'sangabriel', 'paraiso', 'nuevaesperanza', 'virgen', 'tablada', 'galvez'], pachacamac: ['quebradaverde', 'picapiedra', 'manchay', 'portada', 'retamal', 'collanac'], lurin: ['tello', 'villaalejandro', 'palmas', 'praderas'], puntanegra: ['norte'], pucusana: ['puerto', 'planicie']};
  const carga = (fuente, d) => { if (alt[fuente]) return; let v = 0; const h = d.h.map(x => v += x), ny = h.length / d.nx; alt[fuente] = { ...d, h, ny }; };
  const trae = async fuente => { if (!alt[fuente]) carga(fuente, await MAPA.lee(`datos/${fuente}-alturas.json`)); };
  function altura(fuente, p) {
    const A = alt[fuente], x = lim((p[0] - A.o[0]) / A.d[0], 0, A.nx - 1.001), y = lim((p[1] - A.o[1]) / A.d[1], 0, A.ny - 1.001), i = Math.floor(x), j = Math.floor(y), f = x - i, q = y - j, H = (a, b) => A.h[b * A.nx + a];
    return (H(i, j) * (1 - f) + H(i + 1, j) * f) * (1 - q) + (H(i, j + 1) * (1 - f) + H(i + 1, j + 1) * f) * q;
  }
  // Metros sobre el punto más bajo a 500 m a la redonda: ahí llega la red de Sedapal
  function sobre(fuente, p) {
    const A = alt[fuente], x = Math.round((p[0] - A.o[0]) / A.d[0]), y = Math.round((p[1] - A.o[1]) / A.d[1]), n = Math.max(1, Math.round(500 / (A.d[1] * 110600))); let me = 1e9;
    for (let j = Math.max(0, y - n); j <= Math.min(A.ny - 1, y + n); j++) for (let i = Math.max(0, x - n); i <= Math.min(A.nx - 1, x + n); i++) me = Math.min(me, A.h[j * A.nx + i]); return Math.max(0, altura(fuente, p) - me);
  }
  const fu = s => MOTOR.nivel(s).fuente, red = s => CALLES.arma(fu(s));
  // Altura de cada cuadra y si al empezar no tiene agua: las casas en ladera. Es inventado, salvo la altura.
  function base(s) {
    const f = fu(s), R = red(s), k = f + s.seed; if (!R || !alt[f]) return null; if (bases[f] && bases[f].k === k) return bases[f]; const h = {}, seca = new Set();
    for (const o of R.cu) { h[o.id] = altura(f, o.pos); if (CALLES.elegible(o) && (CERROS[f] || []).includes(o.z)) { const [x, y] = R.m(o.pos); if (sobre(f, o.pos) > LADERA + (CALLES.ruido(x / 200, y / 200, s.seed + 71) - .5) * 24) seca.add(o.id); } }
    return bases[f] = { k, h, seca };
  }
  const zonas = s => s.ni ? [] : CERROS[fu(s)] || [];
  // Cuadras de la zona sin agua hoy. Las de una obra tuya que funciona, o que está en marcha, ya no cuentan.
  function secas(s, z) { const b = base(s), ya = new Set(s.obras.filter(o => o.tubo && (!o.lista || o.v > 0)).flatMap(o => o.tubo.ids)); return CALLES.zona(fu(s), z).l.filter(o => b.seca.has(o.id) && !ya.has(o.id)); }
  const alcanza = (b, H, id) => b.h[id] <= H - PRESION;
  const paso = (R, X, o) => [...CALLES.lados(R)[o.id]].filter(v => X.ids.has(v.id));
  // La cuadra por donde la tubería sale del reservorio: la más cercana que quede más abajo
  function salida(s, z, r) { const R = red(s), X = CALLES.zona(fu(s), z), b = base(s), H = altura(fu(s), r), [x, y] = R.m(r); let me = null, d = LEJOS; for (const o of X.l) { if (!alcanza(b, H, o.id)) continue; const [u, v] = R.m(o.pos), e = Math.hypot(u - x, v - y); if (e < d) { d = e; me = o; } } return me && { id: me.id, d }; }
  // Solo queda lo que sigue unido al reservorio
  function unidas(s, z, t) { const c = salida(s, z, t.r); if (!c || !t.ids.includes(c.id)) return []; const R = red(s), X = CALLES.zona(fu(s), z), b = base(s), H = altura(fu(s), t.r), si = new Set(t.ids), v = new Set([c.id]), l = [c.id]; for (let i = 0; i < l.length; i++) for (const q of paso(R, X, R.cu[l[i]])) if (si.has(q.id) && !v.has(q.id) && alcanza(b, H, q.id)) { v.add(q.id); l.push(q.id); } return l; }

  function mide(s, z, t) {
    const D = MOTOR.nivel(s), R = red(s), X = CALLES.zona(D.fuente, z), u = 1e6 * D.escala, S = new Set(secas(s, z).map(o => o.id)); if (!t || !t.r) return { tubo: { r: null, ids: [] }, casas: 0, c: 0, d: 0, a: 0, gente: 0, metros: 0 };
    const H = altura(D.fuente, t.r), sube = sobre(D.fuente, t.r), sal = salida(s, z, t.r), ids = unidas(s, z, t); let m = ids.length ? sal.d : 0, V = 0, casas = 0, gente = 0;
    for (const i of ids) { const o = R.cu[i]; m += o.t; if (S.has(i)) { casas++; V += o.t * X.peso[i]; gente += X.gente[i]; } }
    const d = casas ? Math.max(1, Math.round(17 * (1 - Math.exp(-V / 1000 / D.escala / 1.9)))) : 0;
    return { tubo: { r: t.r, ids }, casas, alto: Math.round(H), sube: Math.round(sube), tanque: TANQUE + SUBE * sube, metros: Math.round(m), c: Math.round((TANQUE + SUBE * sube + m * METRO / u) * 1000) / 1000, d, a: casas ? Math.min(14, Math.round(2 + d * .8)) : 0, gente: Math.round(gente * D.zonas.find(y => y.id === z).pop * 1000), pos: t.r };
  }
  // Lleva la tubería hasta la cuadra `id` por el camino más corto desde lo ya trazado. Devuelve las cuadras nuevas, o null si no llega.
  function lleva(s, z, t, id) {
    const R = red(s), X = CALLES.zona(fu(s), z), b = base(s), H = altura(fu(s), t.r), sal = salida(s, z, t.r); if (!sal || !X.ids.has(id) || !alcanza(b, H, id)) return null; if (t.ids.includes(id)) return [];
    const d = new Map(), de = new Map(), cola = []; const mete = (i, c, p) => { if (d.has(i) && d.get(i) <= c) return; d.set(i, c); de.set(i, p); let k = cola.length; cola.push([c, i]); while (k) { const q = k - 1 >> 1; if (cola[q][0] <= cola[k][0]) break; [cola[q], cola[k]] = [cola[k], cola[q]]; k = q; } };
    const saca = () => { const a = cola[0], u = cola.pop(); if (cola.length) { cola[0] = u; let k = 0; for (;;) { let m = 2 * k + 1; if (m >= cola.length) break; if (m + 1 < cola.length && cola[m + 1][0] < cola[m][0]) m++; if (cola[k][0] <= cola[m][0]) break; [cola[m], cola[k]] = [cola[k], cola[m]]; k = m; } } return a; };
    if (t.ids.length) t.ids.forEach(i => mete(i, 0, null)); else mete(sal.id, R.cu[sal.id].t, null);
    while (cola.length) { const [c, i] = saca(); if (c > d.get(i)) continue; if (i === id) { const l = []; for (let q = id; q != null && !t.ids.includes(q); q = de.get(q)) l.unshift(q); return l; } for (const v of paso(R, X, R.cu[i])) if (alcanza(b, H, v.id)) mete(v.id, c + v.t, i); }
    return null;
  }
  // Un buen sitio para el reservorio: arriba del grupo con más casas sin agua, lo justo para que baje a casi todas
  function sitio(s, z) {
    const f = fu(s), R = red(s), X = CALLES.zona(f, z), b = base(s), S = secas(s, z); if (!S.length) return null; const Q = S.map(o => [...R.m(o.pos), o.t * X.peso[o.id], o]), paso = Math.max(1, Math.floor(S.length / 60)), A = alt[f]; let grupos = [];
    for (let i = 0; i < Q.length; i += paso) grupos.push([Q.reduce((t, q) => t + (Math.hypot(q[0] - Q[i][0], q[1] - Q[i][1]) < 320 ? q[2] : 0), 0), Q[i]]); grupos.sort((a, b) => b[0] - a[0]); const cand = [];
    for (const [, c] of grupos.filter((q, i) => i < 3 || i % 4 === 0).slice(0, 8)) {
      const G = Q.filter(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < 320), local = [], lista = G.map(q => q[3].pos), k = Math.max(1, Math.round(60 / (A.d[1] * 110600))), [ci, cj] = [0, 1].map(j => Math.round((c[3].pos[j] - A.o[j]) / A.d[j])), n = Math.ceil(420 / (A.d[1] * 110600));
      for (let j = -n; j <= n; j += k) for (let i = -n; i <= n; i += k) lista.push([A.o[0] + (ci + i) * A.d[0], A.o[1] + (cj + j) * A.d[1]]);
      for (const p of lista) { const H = altura(f, p), v = G.reduce((t, q) => t + (alcanza(b, H, q[3].id) ? q[2] : 0), 0); if (v < 200) continue; const q = v / 1000 / MOTOR.nivel(s).escala, x = 1 - Math.exp(-q / 1.3) - (TANQUE + SUBE * sobre(f, p)) * .28; local.push([x, p]); }
      let n0 = 0; for (const [, p] of local.sort((a, b) => b[0] - a[0])) if (salida(s, z, p)) { cand.push(p.map(x => Math.round(x * 1e6) / 1e6)); if (++n0 > 2) break; }
    }
    // Gana el sitio desde donde la tubería, gastando lo mismo, llega a más casas
    let me = null, mv = 0; for (const p of cand) { const v = mide(s, z, sugiere(s, z, { r: p, ids: [] }, 1.8)).d; if (v > mv) { mv = v; me = p; } } return me;
  }
  // Alarga la tubería hacia donde más casas sin agua hay por cada metro, hasta gastar `tope`
  function sugiere(s, z, t, tope) {
    const R = red(s), X = CALLES.zona(fu(s), z), b = base(s), r = t && t.r || sitio(s, z); if (!r) return null; const H = altura(fu(s), r), sal = salida(s, z, r), S = new Set(secas(s, z).map(o => o.id)), u = 1e6 * MOTOR.nivel(s).escala; if (!sal) return { r, ids: [] }; const el = new Set(t && t.r ? t.ids : []); let c = mide(s, z, { r, ids: [...el] }).c;
    const borde = new Map(), abre = i => { for (const v of paso(R, X, R.cu[i])) if (!el.has(v.id) && !borde.has(v.id) && alcanza(b, H, v.id)) borde.set(v.id, v); }, val = o => (S.has(o.id) ? X.peso[o.id] : .02) + paso(R, X, o).filter(v => S.has(v.id) && !el.has(v.id) && alcanza(b, H, v.id)).slice(0, 3).length * .12;
    if (el.size) el.forEach(abre); else { el.add(sal.id); c += (sal.d + R.cu[sal.id].t) * METRO / u; abre(sal.id); }
    for (let i = 0; i < 300 && borde.size; i++) { let me = null, mv = -1; for (const o of borde.values()) { const v = val(o); if (v > mv) { mv = v; me = o; } } borde.delete(me.id); const e = me.t * METRO / u; if (c + e > tope) continue; c += e; el.add(me.id); abre(me.id); }
    // Quita las puntas que no llevan agua a nadie
    for (let otra = true; otra;) { otra = false; for (const i of [...el]) if (i !== sal.id && !S.has(i) && paso(R, X, R.cu[i]).filter(v => el.has(v.id)).length < 2) { el.delete(i); otra = true; } }
    return { r, ids: unidas(s, z, { r, ids: [...el] }) };
  }
  g.AGUA = { CERROS, LADERA, carga, trae, altura, sobre, base, zonas, secas, salida, unidas, mide, lleva, sitio, sugiere, alcanza: (s, r, id) => alcanza(base(s), altura(fu(s), r), id) };
})(globalThis);
