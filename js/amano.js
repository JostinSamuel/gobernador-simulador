// Pantalla de las obras que se trazan en el mapa: postes de luz y agua para los cerros. (Pavimentar está en ui.js.)
// Recibe de ui.js lo que necesita en `J`. Las reglas están en motor.js y las medidas en postes.js y agua.js.
globalThis.AMANO = J => {
  const { M, e, ico, cuenta } = J, D = () => M.nivel(J.s), red = () => CALLES.arma(D().fuente), linea = l => ({ type: 'LineString', coordinates: l }), punto = p => ({ type: 'Point', coordinates: p }), disco = c => ({ type: 'Polygon', coordinates: [c] });
  const DEL_MODO = ['noche', 'calle-luz', 'halo', 'halo-borde', 'foco', 'calle-agua', 'tubo-borde', 'tubo', 'ruta-borde', 'ruta'];
  let para = () => { };     // corta el recorrido del camión
  let plan = null;          // { k: 'luz' o 'tubo', z, ... } mientras se traza una obra
  const L = (id, tipo, fs, paint, antes, layout) => MAPA.lamina(id, tipo, fs, paint, antes, layout), Z = (a, b) => ['interpolate', ['exponential', 1.6], ['zoom'], 11, a, 17, b];
  const quita = () => { plan = null; para(); para = () => { }; if (MAPA.vivo) DEL_MODO.forEach(i => L(i)); };

  // Lo construido se queda en el mapa: el halo de los postes que funcionan
  function pinta() {
    if (!MAPA.vivo || !J.s || !J.s.zonas || D().id !== 'distrito') return; const s = J.s, luz = s.obras.filter(o => o.luz), prende = o => o.lista && o.v > 0;
    L('luz-halo', 'fill', luz.filter(prende).flatMap(o => o.luz.map(p => [disco(POSTES.circulo(s, p)), {}])), { 'fill-color': '#ffd95c', 'fill-opacity': .34 }, 'lzonas');
    L('luz-foco', 'circle', luz.flatMap(o => o.luz.map(p => [punto(p), { e: !o.lista ? 'o' : o.v > 0 ? 's' : 'n' }])), { 'circle-radius': Z(1.5, 6), 'circle-color': ['match', ['get', 'e'], 's', '#ffe071', 'o', '#ff7a1a', '#5d6b70'], 'circle-stroke-color': '#12343b', 'circle-stroke-width': Z(.5, 2) }); pintaAgua(s);
  }

  // La red de agua: la tubería, naranja en obra, celeste con agua y gris si se malogró, y el reservorio arriba
  function pintaAgua(s) {
    const R = red(), l = s.obras.filter(o => o.tubo), e = o => !o.lista ? 'o' : o.v > 0 ? 's' : 'n', C = ['match', ['get', 'e'], 's', '#1fa7dd', 'o', '#ff7a1a', '#6d7a80'];
    L('red-agua', 'line', l.flatMap(o => o.tubo.ids.map(i => [linea(R.cu[i].l), { e: e(o) }])), { 'line-color': C, 'line-width': Z(1.4, 7) }, 'lzonas', { 'line-cap': 'round' });
    L('red-tanque', 'circle', l.map(o => [punto(o.tubo.r), { e: e(o) }]), { 'circle-radius': Z(3, 11), 'circle-color': C, 'circle-stroke-color': '#fff', 'circle-stroke-width': Z(1, 3) });
  }

  // ---------- lo común: cargar la zona, el panel y el envío ----------
  async function entra(z, k) {
    const s = J.s; if (!s || s.fase !== 'gestion' || J.ocupado || !M.puedeAMano(s)) return null; const N = D(), dim = M.MANO.tipos[k].dim, zonas = s.zonas.slice().sort((a, b) => a.q[dim] - b.q[dim]); if (!z) z = zonas[0].id;
    J.sale(); J.ocupado = true; J.pon('<h2>Midiendo la zona…</h2>'); try { CALLES.casas(N.fuente, await MAPA.lee(CALLES.redes[N.fuente].d.meta.edificios)); if (k === 'tubo') await AGUA.trae(N.fuente); } catch (x) { console.warn(x); } J.ocupado = false; if (J.s !== s) return null;
    MAPA.marca([]); MAPA.elige(z); const X = CALLES.zona(N.fuente, z), P = X.l.flatMap(o => o.l), caja = P.length ? P.reduce((b, p) => [[Math.min(b[0][0], p[0]), Math.min(b[0][1], p[1])], [Math.max(b[1][0], p[0]), Math.max(b[1][1], p[1])]], [[999, 999], [-999, -999]]) : null;
    return { s, N, z, dim, zonas, X, caja, tema: N.temas[dim] };
  }
  const medio = l => [0, 1].map(j => l.reduce((t, p) => t + p[j], 0) / l.length);
  // a: lo de `entra`. v: { titulo, pinta, medidas, vacio, notas, utiles, o, modos } y acc: acciones propias
  function panel(a, v, acc) {
    const { s, z, zonas } = a, T = M.mt(s) === 6 ? ['1 semestre', '2 semestres'] : ['1 año', '2 años'], o = v.o, p = J.panel, y = p.scrollTop, act = document.activeElement, otra = act && p.contains(act) && act.dataset.a;
    J.pon(`<div class="cabeza"><button class="atras" data-a="v" aria-label="Volver">${ico('atras')}</button><div><label class="enzona">${v.titulo} <select id="zmano">${v.zonas.map(q => `<option value="${q.id}" ${q.id === z ? 'selected' : ''}>${e(M.zdef(s, q.id).n)} (${a.tema.toLowerCase()} ${Math.round(q.q[a.dim])})</option>`).join('')}</select></label></div></div>
      <div class="tinta">${v.tinta}</div>${o ? `<div class="medidas m" aria-live="polite">${v.medidas.map(([n, x, c]) => `<div><small>${n}</small><b class="num ${c || ''}">${x}</b></div>`).join('')}</div>` : `<p>${v.vacio}</p>`}
      ${v.notas.filter(Boolean).slice(0, 3).map(([t, mal]) => `<p class="nota ${mal ? 'mal' : ''}">${e(t)}</p>`).join('')}<div class="utiles">${v.utiles.filter(Boolean).map(([k, t, si]) => `<button class="btn sec" data-a="${k}" ${si == null ? '' : `aria-pressed="${si}"`}>${t}</button>`).join('')}</div>
      ${o && !v.falta ? `<p class="chico gris">${J.mantener(o, o.modos[0].c)}.</p><div class="dos">${o.modos.map((m, j) => `<button class="btn ${j ? 'sec' : ''}" data-a="ya" data-v="${j}" ${m.c > s.p ? 'disabled' : ''}>${v.modos[j]}: ${M.soles(s, m.c).replace(/ /g, '\u00a0')}<small>${j ? '' : v.extra || ''}${T[m.turnos - 1]}${m.vota ? ', va a votación' : ''}${j ? ', riesgo legal +13' : ''}</small></button>`).join('')}</div>` : ''}`,
      { ...acc, v: () => { quita(); J.regresa(); J.pinta(); }, ya: j => { quita(); J.envia(z, o, o.modos[+j]); } });
    J.panel.querySelector('#zmano').addEventListener('change', x => abre[plan.k](x.target.value)); p.scrollTop = y; if (otra) { const b = p.querySelector(`[data-a="${otra}"]`); if (b) b.focus({ preventScroll: true }); } if (J.vista() === 'calles') J.margen();
  }
  const quejas = (s, o) => o && o.queja.length && [`${o.queja.map(q => M.zdef(s, q).n).join(' y ')} ${o.queja.length > 1 ? 'están' : 'está'} peor y ${o.queja.length > 1 ? 'reclamarán' : 'reclamará'}: aprobación -3 allí.`, true];

  // ---------- postes de luz ----------
  async function luz(z, ps = []) {
    const a = await entra(z, 'luz'); if (!a) return; z = a.z; const { s, X } = a, B = POSTES.base(s), r = POSTES.radio(s), G = POSTES.grupo(s), O0 = new Set(POSTES.oscuras(s, z).map(o => o.id)), hechos = s.obras.filter(o => o.luz && (!o.lista || o.v > 0)).flatMap(o => o.luz), R = red();
    plan = { k: 'luz', z, ps: ps.slice(), aviso: '' };
    const lejos = (p, q) => { const x = R.m(p), y = R.m(q); return Math.hypot(x[0] - y[0], x[1] - y[1]); }, dice = t => { if (plan) { plan.aviso = t; dibuja(); } };
    function agrega(p) { plan.aviso = ''; if (plan.ps.length >= POSTES.MAXIMO) return dice(`Cada proyecto llega hasta ${POSTES.MAXIMO} puntos.`); const q = POSTES.pega(s, z, p, Math.max(60, r * .7)); if (!q) return dice('Ahí no hay calles de esta zona. Toca más cerca de una.'); plan.ps.push(q); dibuja(); }
    const modo = { z, caja: a.caja, centro: medio(ps.length ? ps : POSTES.sugiere(s, z, [], 3).concat(O0.size ? [] : [M.zdef(s, z).c || X.l[0].pos])),
      punto: (p, mpp) => { if (!plan || J.ocupado) return; let i = -1, d = Math.max(16 * mpp, r * .3); plan.ps.forEach((q, j) => { const x = lejos(p, q); if (x < d) { d = x; i = j; } }); if (i >= 0) { plan.ps.splice(i, 1); plan.aviso = ''; return dibuja(); } agrega(p); } };
    const falso = R.d.distrito;
    function dibuja() {
      const o = M.postes(s, z, plan.ps), n = plan.ps.length, si = new Set(o.ids), T = '#ffe08a';
      L('noche', 'fill', [[falso.geometry || falso, {}]], { 'fill-color': '#0a1636', 'fill-opacity': .62 }, 'lzonas');
      L('halo', 'fill', [...hechos, ...plan.ps].map(p => [disco(POSTES.circulo(s, p)), {}]), { 'fill-color': '#ffd84f', 'fill-opacity': .3 }, 'lzonas');
      L('halo-borde', 'line', plan.ps.map(p => [linea(POSTES.circulo(s, p)), {}]), { 'line-color': '#fff3c4', 'line-width': 2 });
      L('calle-luz', 'line', X.l.map(c => [linea(c.l), { e: si.has(c.id) ? 2 : O0.has(c.id) ? 0 : 1 }]), { 'line-color': ['match', ['get', 'e'], 0, '#ff6b7d', 2, '#fff7d6', T], 'line-opacity': ['match', ['get', 'e'], 1, .55, 1], 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 11, ['match', ['get', 'e'], 1, .6, 1.4], 17, ['match', ['get', 'e'], 1, 4, 8]] }, null, { 'line-cap': 'round' });
      L('foco', 'circle', plan.ps.map(p => [punto(p), {}]), { 'circle-radius': 8, 'circle-color': '#ffd84f', 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 });
      MAPA.marca(B.asalto[z].filter(x => O0.has(x.id)).map(x => ({ pos: x.pos, centro: true, clase: 'asalto' + (si.has(x.id) ? ' si' : ''), html: `<span>${ico(si.has(x.id) ? 'ok' : 'escudo')}</span>`, titulo: si.has(x.id) ? 'Esquina con luz' : 'Aquí asaltan: poner postes', toca: () => !si.has(x.id) && !J.ocupado && agrega(x.pos) })));
      const falta = O0.size - o.ids.length;
      panel(a, { titulo: 'Poner luz en', zonas: a.zonas, o: n ? o : null, falta: !o.ids.length,
        tinta: `<span class="osc">A oscuras: ${cuenta(falta, 'cuadra', 'cuadras')}</span><span class="luz">Con luz</span>${B.asalto[z].some(x => O0.has(x.id)) ? `<span class="asa">Aquí asaltan</span>` : ''}`,
        medidas: [['Postes', n * G], ['Costo', M.soles(s, o.c), o.c > s.p ? 'baja' : ''], ['Vecinos', o.gente.toLocaleString('es-PE')], ['Seguridad', '+' + o.d, 'sube'], ['Aprobación', '+' + o.a, 'sube']],
        vacio: O0.size ? `${MAPA.vivo ? 'Toca una calle a oscuras.' : 'Usa los puntos sugeridos.'} Cada punto pone ${G} postes y alumbra ${r} metros a la redonda.` : 'Aquí ya no quedan calles a oscuras. Prueba en otra zona.',
        notas: [plan.aviso && [plan.aviso, true], n && !o.ids.length && ['Estos postes caen donde ya hay luz.', true], o.doble > .25 && [`Hay luz repetida en ${Math.round(o.doble * 100)}% de las calles que alumbras. Separa los puntos para cubrir más.`, true], o.asaltos && [`Alumbras ${cuenta(o.asaltos, 'esquina donde asaltan', 'esquinas donde asaltan')}: más seguridad y aprobación.`], quejas(s, n && o)],
        utiles: [falta && n < POSTES.MAXIMO && ['sug', 'Sugerir un punto'], n && ['ult', 'Quitar el último'], n && ['nada', 'Borrar']], modos: ['Licitación', 'Directa'] },
        { sug: () => { const l = POSTES.sugiere(s, z, plan.ps, 1); if (l.length === plan.ps.length) return; plan.ps = l; plan.aviso = ''; dibuja(); MAPA.centra(plan.ps.flatMap(p => POSTES.circulo(s, p))); }, ult: () => { plan.ps.pop(); plan.aviso = ''; dibuja(); }, nada: () => { plan.ps = []; plan.aviso = ''; dibuja(); } });
    }
    dibuja(); J.ponVista('calles'); MAPA.calles(modo);
  }
  // ---------- agua a los cerros ----------
  async function tubo(z, t0) {
    const s0 = J.s; if (s0 && !z) { const l = s0.zonas.filter(q => AGUA.zonas(s0).includes(q.id)).sort((a, b) => a.q[1] - b.q[1]); if (!l.length) return; z = l[0].id; }
    const a = await entra(z, 'tubo'); if (!a) return; const { s, X } = a, R = red(), B = AGUA.base(s); if (!B) return J.regresa(); a.zonas = a.zonas.filter(q => AGUA.zonas(s).includes(q.id));
    const seca = new Set(AGUA.secas(s, z).map(o => o.id)), foco = X.l.filter(o => seca.has(o.id)).map(o => o.pos); plan = { k: 'tubo', z, t: t0 ? { r: t0.r, ids: t0.ids.slice() } : { r: null, ids: [] }, aviso: '' };
    const dice = t => { if (plan) { plan.aviso = t; dibuja(); } }, lejos = (p, q) => { const x = R.m(p), y = R.m(q); return Math.hypot(x[0] - y[0], x[1] - y[1]); };
    function pone(p) { plan.t = { r: null, ids: [] }; const sal = AGUA.salida(s, z, p); if (!sal) return dice('Desde ahí el agua no baja a ninguna calle cercana de esta zona. Sube un poco más o acércate a las casas.'); plan.t = { r: p.map(x => Math.round(x * 1e6) / 1e6), ids: [] }; plan.aviso = ''; dibuja(); mira(); }
    // Muestra el reservorio y las calles a las que puede bajar el agua
    const mira = () => { const r = plan.t.r; MAPA.centra([r, ...X.l.filter(o => seca.has(o.id) && lejos(r, o.pos) < 420 && AGUA.alcanza(s, r, o.id)).map(o => o.pos)]); };
    function cuadra(id) {
      if (plan.t.ids.includes(id)) { plan.t.ids = plan.t.ids.filter(i => i !== id); plan.t.ids = AGUA.unidas(s, z, plan.t); plan.aviso = ''; return dibuja(); }
      const l = AGUA.lleva(s, z, plan.t, id); if (!l) return dice(AGUA.alcanza(s, plan.t.r, id) ? 'La tubería no encuentra por dónde llegar a esa calle.' : 'Esa calle está más arriba que el reservorio: el agua no sube sola.'); plan.t.ids.push(...l); plan.aviso = ''; dibuja();
    }
    const modo = { z, caja: a.caja, centro: plan.t.r || medio((q => { const c = q && q.r; return c ? [c] : foco.length ? foco : [X.l[0].pos]; })(AGUA.sugiere(s, z, null, 1.2))),
      punto: (p, mpp) => { if (!plan || J.ocupado) return; if (!plan.t.r) return pone(p); const [x, y] = R.m(p), c = CALLES.cerca(R, x, y, Math.min(38, Math.max(9, 16 * mpp))).filter(q => X.ids.has(q[0].id)).sort((u, v) => u[1] - v[1])[0]; if (c) cuadra(c[0].id); else dice('Toca una calle para llevar la tubería hasta ahí.'); } };
    function dibuja() {
      const o = M.agua(s, z, plan.t), r = plan.t.r, ids = o.tubo.ids, si = new Set(ids), arriba = r && X.l.filter(c => seca.has(c.id) && !AGUA.alcanza(s, r, c.id)).length, falta = seca.size - o.casas; plan.t.ids = ids.slice();
      L('calle-agua', 'line', X.l.map(c => [linea(c.l), { e: !seca.has(c.id) ? 0 : r && !AGUA.alcanza(s, r, c.id) ? 2 : 1 }]), { 'line-color': ['match', ['get', 'e'], 0, '#9fc3cc', 1, '#d2571e', '#6b5a78'], 'line-opacity': ['match', ['get', 'e'], 0, .6, 1], 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 11, ['match', ['get', 'e'], 0, .6, 1.4], 17, ['match', ['get', 'e'], 0, 4, 8]] }, null, { 'line-cap': 'round' });
      const trazo = ids.map(i => [linea(R.cu[i].l), {}]); if (ids.length) { const c = AGUA.salida(s, z, r), q = R.cu[c.id].l, p = lejos(q[0], r) < lejos(q[q.length - 1], r) ? q[0] : q[q.length - 1]; trazo.push([linea([r, p]), {}]); }
      L('tubo-borde', 'line', trazo, { 'line-color': '#fff', 'line-width': Z(4, 16) }, null, { 'line-cap': 'round', 'line-join': 'round' }); L('tubo', 'line', trazo, { 'line-color': '#1287c4', 'line-width': Z(2.4, 10) }, null, { 'line-cap': 'round', 'line-join': 'round' });
      MAPA.marca(r ? [{ pos: r, clase: 'tanque', html: `<span>${ico('gota')}</span><em class="pct">${o.alto} m</em>`, titulo: `Reservorio a ${o.alto} metros de altura` }] : []);
      panel(a, { titulo: 'Llevar agua a', zonas: a.zonas, o: r ? o : null, falta: !o.casas,
        tinta: `<span class="sin">Sin agua: ${cuenta(falta, 'cuadra', 'cuadras')}</span><span class="con">Con agua</span>${arriba ? `<span class="alta">Muy arriba: ${arriba}</span>` : ''}`,
        medidas: [['Tubería', o.metros >= 1000 ? (o.metros / 1000).toFixed(1) + ' km' : o.metros + ' m'], ['Costo', M.soles(s, o.c), o.c * .85 > s.p ? 'baja' : ''], ['Vecinos', o.gente.toLocaleString('es-PE')], ['Limpieza', '+' + o.d, 'sube'], ['Aprobación', '+' + o.a, 'sube']],
        vacio: seca.size ? `${MAPA.vivo ? '<b>1.</b> Toca dónde va el reservorio, arriba de las casas.' : 'Usa el sitio sugerido.'} El agua baja sola: solo llega a las calles que quedan más abajo.` : 'Aquí ya no quedan casas sin agua. Prueba en otra zona.',
        notas: [plan.aviso && [plan.aviso, true], r && !o.casas && !plan.aviso && [`${MAPA.vivo ? 'Ahora toca las calles sin agua para llevarles la tubería.' : 'Ahora alarga la tubería.'}`], r && !plan.aviso && [`Está ${o.sube} metros arriba de la red de Sedapal: subir el agua cuesta ${M.soles(s, o.tanque)}. Más alto, más caro.`]],
        utiles: [seca.size && (r ? falta - (arriba || 0) > 0 && ['sug', o.casas ? 'Alargar tubería' : 'Sugerir tubería'] : ['sug', 'Sugerir un sitio']), r && ['mueve', MAPA.vivo ? 'Mover reservorio' : 'Cambiar el sitio'], ids.length && ['nada', 'Borrar']], modos: ['Con Sedapal', 'Por tu cuenta'], extra: '15% menos, ' },
        { sug: () => { plan.aviso = ''; if (!r) { const p = AGUA.sitio(s, z); if (!p) return dice('No hay un buen sitio aquí. Prueba en otra zona.'); plan.t = { r: p, ids: [] }; dibuja(); return mira(); }
          const l = AGUA.sugiere(s, z, plan.t, Math.min(s.p / .85, o.c + (ids.length ? .3 : .7))); if (l.ids.length <= ids.length) return dice('No se puede alargar más con este presupuesto o desde este reservorio.'); plan.t = l; dibuja(); MAPA.centra([r, ...l.ids.flatMap(i => R.cu[i].l)]); },
          mueve: () => { plan.t = { r: null, ids: [] }; plan.aviso = ''; dibuja(); }, nada: () => { plan.t.ids = []; plan.aviso = ''; dibuja(); } });
    }
    dibuja(); J.ponVista('calles'); MAPA.calles(modo);
  }
  // ---------- reparto a los comedores ----------
  function reparto(orden = [], extra = false) {
    const s = J.s; if (!s || J.ocupado || !COMEDORES.toca(s)) return; const r = COMEDORES.reparto(s), n = r.l.length, H = COMEDORES.hora, P = [r.al, ...r.l].map(p => p.pos); J.sale(); MAPA.elige(''); plan = { k: 'ruta', orden: orden.slice(), extra };
    const caja = P.reduce((b, p) => [[Math.min(b[0][0], p[0]), Math.min(b[0][1], p[1])], [Math.max(b[1][0], p[0]), Math.max(b[1][1], p[1])]], [[999, 999], [-999, -999]]), modo = { z: '-ruta', caja, abierto: true, punto: () => { } }, C = ['#c2185b', '#8a2be2', '#1287c4', '#0d7a5f', '#b8620a', '#5b3a22'];
    const toca = i => { if (!plan || J.ocupado) return; plan.orden = plan.orden.includes(i) ? plan.orden.filter(x => x !== i) : [...plan.orden, i]; dibuja(); };
    const veces = c => (s.com || {})[c.i] || 0, motivo = p => p.tarde ? `llega tarde, a las ${H(p.m)}` : p.falta ? 'no alcanzan las raciones' : `llega a las ${H(p.m)}`;
    function pins(x, hechas = -1) {
      MAPA.marca([{ pos: r.al.pos, clase: 'comedor al', centro: true, html: `<span>${ico('bolsa')}</span><em class="pct">Almacén</em>`, titulo: 'Almacén municipal' }, ...r.l.map((c, i) => { const k = x.paradas.findIndex(p => p.i === i), p = x.paradas[k], cl = !p ? '' : hechas < 0 || k <= hechas ? p.ok ? ' si' : ' no' : ' si espera'; return { pos: c.pos, clase: 'comedor' + cl, centro: true, html: `<span>${p ? hechas >= 0 && k <= hechas ? ico(p.ok ? 'ok' : 'olla') : `<b class="num">${k + 1}</b>` : ico('olla')}</span><em class="pct">${c.gente}</em>`, titulo: `${c.n}, ${M.zdef(s, c.z).n}: ${c.gente} comensales${p ? `, parada ${k + 1}, ${motivo(p)}` : ''}`, toca: () => toca(i) }; })]);
      const t = COMEDORES.trazo(s, x.orden).map((l, k) => [linea(l), { c: x.paradas[k].ok ? C[k % 6] : '#8b8f94' }]); L('ruta-borde', 'line', t, { 'line-color': '#fff', 'line-width': Z(6, 14) }, null, { 'line-join': 'round', 'line-cap': 'round' }); L('ruta', 'line', t, { 'line-color': ['get', 'c'], 'line-width': Z(3.4, 9) }, null, { 'line-join': 'round', 'line-cap': 'round' });
    }
    function dibuja() {
      const x = COMEDORES.mide(s, plan.orden, plan.extra), k = x.paradas.length, q = COMEDORES.sigue(s, plan.orden, plan.extra), p = J.panel, y = p.scrollTop, act = document.activeElement, otra = act && p.contains(act) && act.dataset.a; pins(x);
      J.pon(`<div class="cabeza"><button class="atras" data-a="v" aria-label="Volver">${ico('atras')}</button><div><h2>Ruta del camión</h2><p>Sale del almacén a las ${H(COMEDORES.SALE)}. Los comedores cocinan desde las <b>${H(r.limite)}</b>: después de esa hora ya no sirve.</p></div></div>
        <div class="medidas m" aria-live="polite">${[['Termina', k ? H(x.fin) : '--:--', x.fin > r.limite ? 'baja' : ''], ['Raciones', `${x.usadas} de ${x.hay}`], ['Reciben', `${x.bien.length} de ${n}`, x.bien.length === n ? 'sube' : ''], ['Costo', M.soles(s, x.c), x.c > s.p ? 'baja' : '']].map(([a, b, c]) => `<div><small>${a}</small><b class="num ${c || ''}">${b}</b></div>`).join('')}</div>
        <div class="paradas">${r.l.map((c, i) => { const j = x.paradas.findIndex(p => p.i === i), u = x.paradas[j]; return `<button data-a="c" data-v="${i}" class="${u ? u.ok ? 'si' : 'no' : ''}" aria-pressed="${!!u}"><i class="num">${u ? j + 1 : ''}</i><span><b>${e(c.n)}</b><small>${e(M.zdef(s, c.z).n)}. ${c.gente} comensales${u ? `. ${u.ok ? 'Llega' : 'No recibe:'} ${u.ok ? 'a las ' + H(u.m) : u.tarde ? 'llega a las ' + H(u.m) : 'faltan raciones'}` : veces(c) ? '. <span class="baja">La vez pasada no recibió</span>' : ''}</small></span></button>`; }).join('')}</div>
        ${!k ? '<p class="nota">Toca los comedores en el orden en que irá el camión.</p>' : x.sin.length ? `<p class="nota mal">${`${cuenta(x.sin.length, 'comedor se queda', 'comedores se quedan')} sin alimentos: aprobación -${M.REP.sin} en su zona${x.sin.some(i => veces(r.l[i])) ? `, o -${M.REP.otra} si es la segunda vez seguida` : ''}.`}</p>` : '<p class="nota">Todos reciben a tiempo: sube tu reputación.</p>'}
        <div class="utiles">${q != null ? '<button class="btn sec" data-a="sug">Ir al más cercano</button>' : ''}<button class="btn sec" data-a="ex" aria-pressed="${plan.extra}">${plan.extra ? 'Con raciones extra' : `Comprar ${r.total - r.hay} raciones: ${M.soles(s, COMEDORES.EXTRA)}`}</button>${k ? '<button class="btn sec" data-a="nada">Borrar</button>' : ''}</div>
        ${x.bien.length ? `<button class="btn" data-a="ya" ${x.c > s.p ? 'disabled' : ''}>Que salga el camión</button>` : ''}`, {
        v: () => { quita(); J.regresa(); J.pinta(); }, c: i => toca(+i), sug: () => { plan.orden.push(q); dibuja(); }, ex: () => { plan.extra = !plan.extra; dibuja(); }, nada: () => { plan.orden = []; dibuja(); }, ya: () => sale(x) });
      p.scrollTop = y; if (otra) { const b = p.querySelector(`[data-a="${otra}"]`); if (b) b.focus({ preventScroll: true }); } if (J.vista() === 'ruta') J.margen();
    }
    function sale(x) {
      const a = M.foto(s), y = M.reparte(s, x.orden, x.extra); if (!y) return; J.guarda(); J.ocupado = true; pins(x, -.5); J.pon(`<h2>El camión está repartiendo</h2><p id="va-camion" aria-live="polite">Sale del almacén a las ${H(COMEDORES.SALE)}.</p>`); J.margen(); const yo = plan, vale = () => plan === yo && J.s === s;
      para = MAPA.recorre(COMEDORES.trazo(s, x.orden), ico('camion'), 6500, i => { if (!vale()) return; const p = x.paradas[i], c = x.r.l[p.i]; pins(x, i); const t = document.getElementById('va-camion'); if (t) t.textContent = `${H(p.m)}. ${c.n}: ${p.ok ? `reciben ${c.gente} comensales.` : p.tarde ? 'llegó tarde.' : 'ya no quedaban raciones.'}`; SONIDO.toca(p.ok ? 'mensaje' : 'falla'); },
        () => { if (!vale()) return; J.ocupado = false; const l = M.cambios(s, a, M.foto(s)), z = l.filter(c => c.k === 'za'), sin = x.sin.map(i => x.r.l[i]); J.anima(l); const g = {}; x.r.l.forEach((c, i) => { const v = M.foto(s).z.find(q => q.id === c.z).a - a.z.find(q => q.id === c.z).a; g[c.z] = v; });
          J.pon(`<h2 class="${sin.length ? '' : 'sube'}">${sin.length ? `${x.bien.length} de ${n} comedores recibieron alimentos` : 'Ningún comedor se quedó sin cocinar'}</h2><p>${x.gente} personas comerán gracias al reparto.${sin.length ? ` Se quedaron sin nada: ${e(sin.map(c => c.n).join(', '))}.` : ''}</p><h3>Aprobación por zona</h3><ul class="efectos">${Object.entries(g).map(([q, v]) => `<li><span>${e(M.zdef(s, q).n)}</span><b class="${v >= 0 ? 'sube' : 'baja'}">${v >= 0 ? '+' : ''}${Math.round(v * 10) / 10}</b></li>`).join('')}</ul><button class="btn" data-a="s">Seguir</button>`, { s: () => { quita(); J.regresa(); J.pinta(); } }); J.margen(); });
    }
    dibuja(); J.ponVista('ruta'); J.pintaCuadras(); MAPA.calles(modo);
  }
  const abre = { luz, tubo };
  return { ...abre, reparto, pinta, quita, get activo() { return !!plan; } };
};
