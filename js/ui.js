// Pantallas del juego. Lee el estado, llama a MOTOR y dibuja panel, cifras y mapa.
{
  const M = MOTOR, C = CONTENIDO, $ = i => document.getElementById(i), panel = $('panel'), CLAVE = 'gobernanza-2';
  const e = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const P = {
    escudo: 'M12 2l8 3v6c0 5-3.4 9-8 11-4.600-2-8-6-8-11V5z', bolsa: 'M9 3h6l-1.500 4C18 9 20 13 20 16c0 4-3 5-8 5s-8-1-8-5c0-3 2-7 6.500-9z', pista: 'M8 2h3v4h2V2h3l4 20h-7v-5h-2v5H4zM11 9v5h2V9z', arbol: 'M12 2c4 0 7 3 7 6.500S16.500 15 13.500 15v7h-3v-7C7.500 15 5 12 5 8.500S8 2 12 2z',
    bus: 'M5 3h14a2 2 0 012 2v13h-2v3h-3v-3H8v3H5v-3H3V5a2 2 0 012-2zM6 6v6h12V6zM7 14v2h2v-2zM15 14v2h2v-2z', cerro: 'M2 20L9 6l4 7 2-3 7 10z', gota: 'M12 2c4 6 7 9 7 13a7 7 0 01-14 0c0-4 3-7 7-13z', cruz: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', libro: 'M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2z', moneda: 'M12 2a10 10 0 100 20 10 10 0 000-20zm-1 4h2v2h3v2h-5v1h5v5h-3v2h-2v-2H8v-2h5v-1H8V8h3z',
    choque: 'M12 1l2.500 6L20 4l-2 6 5 2-5 3 2 6-6-2-2 4-2-4-6 2 2-6-5-3 5-2-2-6 5.500 3zM11 8v6h2V8zM11 15.500v2h2v-2z', pausa: 'M6 4h4v16H6zM14 4h4v16h-4z',
    grua: 'M4 21V5H2V3h18v2h-3v5h-2V5H8v16zM12 13h8v8h-8z', ok: 'M9.500 19L3 12.500l2.500-2.500 4 4L18.500 5 21 7.500z', voto: 'M3 11h18v10H3zM7 13v2h10v-2zM8 2h8v7H8z' };
  P.carta = 'M2 5h20v14H2zM4.500 7L12 12.500 19.500 7zM4 9v8h16V9l-8 6z';
  const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${P[k]}"/></svg>`;
  const cuenta = (n, a, b) => `${n} ${n === 1 ? a : b}`, PR = n => cuenta(n, 'problema resuelto', 'problemas resueltos');
  let s = null, relojInc = 0, capa = -1, tab = 'agenda', ocupado = false;
  const cuadro = { nombre: '', perfil: 'dirigente', dist: 'chorrillos' };
  const elegido = () => C.DISTRITOS.find(d => d.fuente === cuadro.dist);
  // Lee los lugares reales del distrito (avenidas, parques, colegios) y les suma los puntos propios definidos en distritos.js
  async function traeDistrito(N) {
    if (M.lugares[N.fuente]) return true;
    try {
      const c = await MAPA.lee(`datos/${N.fuente}.json`), L = {}; for (const z in c.sitios) { L[z] = {}; for (const k in c.sitios[z]) L[z][k] = c.sitios[z][k].map(x => [x[0], x[1]]); }
      for (const k in N.puntos || {}) for (const z in N.puntos[k]) L[z][k] = N.puntos[k][z]; M.lugares[N.fuente] = L; return true;
    } catch (x) { console.warn(x); return false; }
  }
  const sinMapa = N => pon(`<h2>No cargó el mapa de ${e(N.corto)}</h2><p>Revisa tu conexión y vuelve a intentar.</p><div class="pie"><button class="btn" data-a="r">Volver al inicio</button></div>`, { r: () => { s = null; hud(); inicio(); fondo(); } });

  const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(s)); } catch { } };
  const carga = () => { try { const x = JSON.parse(localStorage.getItem(CLAVE)); return x && x.v >= 2 ? M.migra(x) : null; } catch { return null; } };
  function pon(html, acc = {}) { panel.innerHTML = html; panel.scrollTop = 0; panel.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { if (!ocupado) acc[b.dataset.a](b.dataset.v); })); }
  const efs = l => l.length ? l.map(x => `<span class="${x.bueno ? 'sube' : 'baja'}">${e(x.n)}\u00a0<b class="monto${x.k === '$' || x.k === 'i' ? ' plata' : ''}">${x.txt.replace(/ /g, '\u00a0')}</b></span>`).join(', ') : '<span class="gris">sin cambios</span>';
  const pct = p => p >= 1 ? 'Seguro' : Math.round(p * 100) + '%';
  const opcion = (o, i, dim, pol, a = 'op') => `<button class="op" data-a="${a}" data-v="${i}" ${o[1] > s.p ? 'disabled' : ''}><b>${e(o[0])}</b><span class="num">${pct(M.prob(s, o, pol))}</span>
    <span class="costo">${o[1] ? 'Cuesta ' + M.soles(s, o[1]) + (o[1] > s.p ? ' (no te alcanza)' : '') : 'Sin costo'}</span><span></span>
    <span class="ef">Si sale bien: ${efs(M.resumen(s, o[3], dim))}${o[2] < 1 ? `<br>Si sale mal: ${efs(M.resumen(s, o[4], dim))}` : ''}</span></button>`;

  function margen() {
    const m = innerWidth <= 860, h = innerHeight;
    MAPA.margen(m ? { top: s && s.zonas ? 140 : 20, left: 14, right: 14, bottom: panel.offsetHeight + 8 } : { top: 130, left: 30, right: 440, bottom: 40 });
  }
  // ---------- animación de indicadores ----------
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num = (k, v) => k === 'p' || k === 'ing' ? M.soles(s, v) : k === 'a' || k === 'v' || k === 'w' || k === 'con' || k === 'za' ? Math.round(v) + '%' : String(Math.round(v));
  const dif = c => (c.dif > 0 ? '+' : '-') + (c.k === 'p' || c.k === 'ing' ? M.soles(s, Math.abs(c.dif)) : Math.abs(c.dif) < 10 ? Math.abs(c.dif).toFixed(1).replace('.0', '') : Math.round(Math.abs(c.dif)));
  function corre(el, k, de, a, ms = 1100) {
    if (quieto()) { el.textContent = num(k, a); return; } el.textContent = num(k, de); const t0 = performance.now();
    const paso = t => { if (!el.isConnected) return; const x = Math.max(0, Math.min(1, (t - t0) / ms)), f = 1 - Math.pow(1 - x, 3); el.textContent = num(k, de + (a - de) * f); if (x < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso);
  }
  function tabla(l, costo) {
    if (!l.length) return '<p class="gris">Ningún indicador cambió.</p>'; const p = l.find(c => c.k === 'p'), gan = p && costo ? p.dif + costo : 0;
    return `<div class="cambios">${l.map((c, i) => `<div class="cambio ${c.bueno ? 'gana' : 'pierde'}"><span>${e(c.n)}</span><b class="num">${dif(c)}</b>
      ${c.k === 'p' || c.k === 'ing' ? '' : `<div class="barra"><i data-w="${i}" style="width:${c.de}%"></i></div>`}<small>${num(c.k, c.de)} a <span data-n="${i}">${num(c.k, c.a)}</span>${c.k === 'p' && Math.abs(gan) > .001 ? `. Pagaste ${M.soles(s, costo)} y ${gan > 0 ? 'ganaste' : 'perdiste'} ${M.soles(s, Math.abs(gan))}` : ''}</small></div>`).join('')}</div>`;
  }
  function animaTabla(l) {
    panel.querySelectorAll('[data-n]').forEach(x => { const c = l[+x.dataset.n]; corre(x, c.k, c.de, c.a); });
    requestAnimationFrame(() => requestAnimationFrame(() => panel.querySelectorAll('[data-w]').forEach(x => x.style.width = l[+x.dataset.w].a + '%')));
  }
  function animaHud(l) {
    for (const c of l) {
      const d = $('hud').querySelector(`[data-k="${c.k}"]`); if (!d) { if (c.k === 'za') MAPA.salta(c.z, dif(c), c.bueno); continue; }
      if (c.k !== 'r') corre(d.querySelector('span'), c.k, c.de, c.a);
      d.classList.add(c.bueno ? 'gana' : 'pierde'); const m = document.createElement('em'); m.textContent = dif(c); m.className = c.bueno ? 'gana' : 'pierde'; if (c.dif < 0) m.classList.add('cae'); d.append(m);
      setTimeout(() => { m.remove(); d.classList.remove('gana', 'pierde'); }, 3200);
    }
  }
  function hud() {
    const on = s && s.zonas && s.fase !== 'promesa'; $('hud').hidden = !on; $('capas').hidden = !on || s.fase !== 'gestion'; if (!on) return;
    const N = M.nivel(s), r = s.r < 20 ? 'Bajo' : s.r < 45 ? 'Medio' : s.r < 70 ? 'Alto' : 'Crítico', a = M.aprob(s);
    $('hud').innerHTML = `<div class="cargo"><h2>${e(M.genero(s, N.cargo))}</h2><span>${s.fase !== 'gestion' ? 'Fin del mandato' : innerWidth <= 860 ? M.periodo(s).replace('Primer semestre de', '1.er sem.').replace('Segundo semestre de', '2.º sem.') : M.periodo(s)}</span></div>
      <div class="cifras">${[['Presupuesto', M.soles(s, s.p)], ['Aprobación', Math.round(a) + '%', a < 40], [s.ni === 2 ? 'Congreso' : 'Concejo', Math.round(s.con) + '%', s.con < 25], ['Riesgo legal', r, s.r >= 45]].map(([t, v, mal], i) => `<dl><dt>${t}</dt><dd data-k="${['p', 'a', 'con', 'r'][i]}" class="num ${mal ? 'baja' : ''}"><span>${v}</span></dd></dl>`).join('')}</div>`;
    $('capas').innerHTML = ['Aprobación', ...N.temas].map((t, i) => `<button type="button" aria-pressed="${capa === i - 1}" data-c="${i - 1}">${t}</button>`).join('');
    $('capas').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { capa = +b.dataset.c; hud(); pinta(); }));
  }
  const vals = () => Object.fromEntries(s.zonas.map(z => [z.id, capa < 0 ? z.a : z.q[capa]]));
  // ---------- lugares públicos y accidentes ----------
  const TIPO = { parque: ['arbol', 'Parque'], mercado: ['bolsa', 'Mercado'], playa: ['gota', 'Playa'], estacion: ['bus', 'Estación'], hospital: ['cruz', 'Hospital'], plaza: ['arbol', 'Plaza'], noche: ['moneda', 'Zona de paseo'], huaca: ['cerro', 'Huaca'], costa: ['gota', 'Playa'], terminal: ['bus', 'Terminal'], acantilado: ['gota', 'Mirador'], puente: ['pista', 'Puente'], taller: ['grua', 'Talleres'] };
  function publicos() {
    const N = s && s.zonas && M.nivel(s); if (!N || N.id !== 'distrito' || !M.lugares[N.fuente]) return []; const ya = new Set(), sal = [];
    for (const z of N.zonas) for (const t in TIPO) for (const x of ((M.lugares[N.fuente][z.id] || {})[t] || []).filter(x => x[0] !== 'Parque de barrio').slice(0, t === 'parque' ? 1 : t === 'mercado' || t === 'playa' ? 1 : 9)) if (!ya.has(x[0])) { ya.add(x[0]); sal.push({ z: z.id, tipo: t, n: x[0], pos: x[1] }); }
    return sal;
  }
  // Lo que dicen los vecinos depende de cómo está la zona: [mal, regular, bien] por tema
  const VOCES = [
    ['De noche ya no vengo: asaltan en la esquina.', 'Pasa el sereno, pero solo a veces.', 'Ahora mis hijos vienen solos.'],
    ['La basura lleva días en la vereda.', 'Limpian, aunque el fin de semana se olvidan.', 'Da gusto lo limpio que está.'],
    ['Para llegar hay que esquivar huecos.', 'La pista aguanta, pero ya pide mantenimiento.', 'Hasta los taxistas elogian la pista.'],
    ['Aquí no hay ni una banca con sombra.', 'Está bien, pero faltan árboles y luz.', 'Venimos todas las tardes, está hermoso.']];
  function sale() { VIDA.abre(null); }
  function lugar(i) {
    if (!s || s.fase !== 'gestion' || ocupado) return; const l = publicos()[i], z = M.zest(s, l.z), N = M.nivel(s), an = Math.max(.1, Math.min(1, (z.q[0] + z.q[3] - 30) / 90));
    const orden = z.q.map((q, k) => [q, k]).sort((a, b) => a[0] - b[0]), voz = ([q, k]) => VOCES[k][q < 40 ? 0 : q < 60 ? 1 : 2], pr = s.prob.find(p => p.z === l.z && !p.hecho), ob = s.obras.find(o => o.z === l.z);
    tab = 'lugares'; MAPA.elige(''); MAPA.entra(l.pos); VIDA.abre({ pos: l.pos, tipo: l.tipo, animo: an });
    pon(`<button class="volver" data-a="v">Volver a los lugares</button><div><h2>${e(l.n)}</h2><p>${TIPO[l.tipo][1]} en ${e(M.zdef(s, l.z).n)}. ${an < .35 ? 'Hay poca gente: muchos prefieren no venir.' : an < .65 ? 'Hay movimiento, como cualquier tarde.' : 'Está lleno de vecinos.'}</p></div>
      <h3>Qué dicen aquí</h3><div class="lista">${[orden[0], orden[3], orden[1]].map(o => `<p class="voz ${o[0] < 40 ? 'mal' : ''}">${voz(o)}</p>`).join('')}${pr ? `<p class="voz mal">¿Y cuándo arreglan lo de «${e(M.defP(s, pr).n.toLowerCase())}»?</p>` : ''}${ob ? `<p class="voz">${ob.lista ? 'Se nota la obra' : 'Vamos a ver si terminan la obra'}: ${e(ob.n.toLowerCase())}.</p>` : ''}</div>
      <div class="lista">${N.temas.map((t, k) => `<div class="ind"><span>${t}</span><div class="barra"><i style="width:${z.q[k]}%;background:${MAPA.color(z.q[k])}"></i></div><b>${Math.round(z.q[k])}</b></div>`).join('')}</div>
      <p class="chico gris">Con mejores parques y seguridad, viene más gente. Con mala limpieza, se junta basura en las veredas.</p>
      <div class="pie"><button class="btn" data-a="z">Ver obras para esta zona</button></div>`, { v: regresa, z: () => zona(l.z) });
  }
  const hayAccidente = () => s && s.fase === 'gestion' && s.inc && s.inc.visto && !s.inc.hecho;
  // El accidente del turno aparece unos segundos después, mientras el jugador mira la agenda
  function esperaAccidente() {
    clearTimeout(relojInc); if (!s.inc || s.inc.visto) return; const t = s.t, x = s;
    relojInc = setTimeout(() => { if (s !== x || s.t !== t || s.fase !== 'gestion' || !s.inc || s.inc.visto) return; if (ocupado || s.jura || !panel.querySelector('.tabs')) return; s.inc.visto = true; SONIDO.toca('aviso'); refresca(); agenda(); }, 7000);
  }
  function suceso() {
    if (!hayAccidente() || ocupado) return; sale(); const d = M.defA(s), p = s.inc; MAPA.elige(''); MAPA.entra(p.pos);
    pon(`<button class="volver" data-a="v">Volver a la agenda</button><h2>${e(d.n)}</h2><p>${e(M.pon(s, d.t, p))}</p><div class="lista">${d.op.map((o, i) => opcion(o, i, 2)).join('')}</div><p class="chico gris">Si no lo atiendes: ${efs(M.resumen(s, d.no, 2))}</p>`,
      { v: regresa, op: i => { const o = d.op[+i], a = M.foto(s), r = M.atiendeAccidente(s, +i); if (r) tirada(o[0], r, regresa, a); } });
  }
  function pinta(nuevos) {
    if (!s || !s.zonas) return; const N = M.nivel(s); MAPA.pinta(vals());
    MAPA.marca([...s.obras.map(o => ({ pos: o.pos, clase: o.lista ? 'lista' : 'obra', html: `<span>${ico(o.lista ? 'ok' : 'grua')}</span>${o.lista ? '' : `<em class="pct">${M.avance(o).p}%</em>`}`, titulo: `${o.n}, ${o.lugar}${o.lista ? ' (terminada)' : ` (${M.avance(o).p}% de avance)`}`, toca: () => zona(o.z) })),
      ...s.prob.filter(p => !p.hecho).map(p => ({ pos: p.pos, clase: 'prob' + (nuevos ? ' nuevo' : ''), html: `<span>${ico(N.iconos[p.dim])}</span>`, titulo: `${M.defP(s, p).n}, ${p.lugar}`, toca: () => problema(p.uid) })),
      ...(hayAccidente() ? [{ pos: s.inc.pos, clase: 'prob choque', html: `<span>${ico('choque')}</span>`, titulo: `${M.defA(s).n}, ${s.inc.lugar}`, toca: suceso }] : []),
      ...publicos().map((l, i) => ({ pos: l.pos, clase: 'lug', centro: true, html: `<span>${ico(TIPO[l.tipo][0])}</span>`, titulo: `Visitar ${l.n}`, toca: () => lugar(i) }))]);
    MAPA.vias(s.obras); VIDA.estado(Object.fromEntries(s.zonas.map(z => [z.id, z]))); VIDA.accidente(hayAccidente() ? { pos: s.inc.pos, moto: M.defA(s).moto } : null);
  }
  function refresca(n) { hud(); pinta(n); guarda(); }

  // ---------- inicio ----------
  // El nombre sale en la cédula, así que es obligatorio: al menos dos letras
  const errorNombre = () => { const n = cuadro.nombre.trim(); return !n ? 'Escribe tu nombre para empezar.' : (n.match(/\p{L}/gu) || []).length < 2 ? 'Escribe un nombre con al menos dos letras.' : ''; };
  function avisaNombre(t) { $('falta-nombre').textContent = t; $('nombre').setAttribute('aria-invalid', !!t); }
  function nombreListo() { const t = errorNombre(); avisaNombre(t); if (t) { $('nombre').focus({ preventScroll: true }); $('nombre').scrollIntoView({ block: 'center' }); } return !t; }
  function inicio() {
    $('juego').classList.add('inicio'); const g = carga();
    pon(`<h1>GobiernaPe</h1><p class="lema">De alcalde a presidente</p>
      <div class="escalera">${['Alcaldía de ' + elegido().corto, 'Lima Metropolitana', 'Presidenciales (Perú)'].map((x, i) => `<span class="${i ? '' : 'ya'}">${x}</span>`).join('')}</div>
      ${g && g.fase !== 'fin' ? `<button class="btn sec" data-a="sigue">Continuar como ${e(M.genero(g, M.nivel(g).cargo))}</button>` : ''}
      <h3>Elige tu distrito</h3><div class="distritos" role="group" aria-label="Distrito">${C.DISTRITOS.map(d => `<button type="button" data-d="${d.fuente}" aria-pressed="${d.fuente === cuadro.dist}">${d.corto}</button>`).join('')}</div><p id="resena">${e(elegido().t)}</p>
      <label class="campo" for="nombre">Tu nombre<input id="nombre" maxlength="22" autocomplete="off" placeholder="Como saldrá en la cédula" value="${e(cuadro.nombre)}" aria-describedby="falta-nombre"><small id="falta-nombre" role="alert"></small></label>
      <div class="perfiles" role="group" aria-label="Perfil">${C.PERFILES.map(p => `<button type="button" data-p="${p.id}" aria-pressed="${p.id === cuadro.perfil}"><b>${p.n}</b>${p.t}</button>`).join('')}</div>
      <div class="pie"><button class="btn" data-a="ya">Empezar campaña</button></div><p class="creditos">${$('credito').innerHTML}</p>`, {
      sigue: () => { s = g; $('juego').classList.remove('inicio'); entra(); },
      ya: async () => { if (!nombreListo()) return; const N = elegido(); ocupado = true; const ok = await traeDistrito(N); ocupado = false; if (!ok) return sinMapa(N); s = M.nuevo({ dist: N.fuente, nombre: cuadro.nombre.trim().replace(/\s+/g, ' '), perfil: cuadro.perfil, seed: Date.now() % 2147483647 }); promesa(); }
    });
    panel.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { if (ocupado) return; cuadro.dist = b.dataset.d; panel.querySelectorAll('[data-d]').forEach(c => c.setAttribute('aria-pressed', c === b)); $('resena').textContent = elegido().t; panel.querySelector('.escalera span').textContent = 'Alcaldía de ' + elegido().corto; fondo(); }));
    $('nombre').addEventListener('input', x => { cuadro.nombre = x.target.value; if ($('falta-nombre').textContent && !errorNombre()) avisaNombre(''); });
    $('nombre').addEventListener('keydown', x => { if (x.key === 'Enter' && !x.isComposing) panel.querySelector('[data-a=ya]').click(); });
    panel.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { cuadro.perfil = b.dataset.p; panel.querySelectorAll('[data-p]').forEach(c => c.setAttribute('aria-pressed', c === b)); }));
  }
  const promesas = () => s.opProm.map((p, i) => `<button class="op" data-a="op" data-v="${i}"><b>Mejorar ${e(p.n)}</b><span class="num">${p.meta}</span><span class="ef gris">Debe llegar a ${p.meta} de 100 antes de que termine tu mandato.</span></button>`).join('');
  function promesa() {
    pon(`<h2>¿Qué prometes en campaña, ${e(s.nombre)}?</h2><p>Si cumples, tu reputación sube para la siguiente elección. Si no, te lo recordarán.</p><div class="lista">${promesas()}</div>`,
      { op: i => { M.empieza(s, +i); $('juego').classList.remove('inicio'); entra(true); } });
  }
  async function entra(n) {
    if (s.fase === 'promesa') return promesa();
    if (s.ni === 0 && !await traeDistrito(M.nivel(s))) return sinMapa(M.nivel(s));
    capa = -1; tab = 'agenda'; hud(); pantalla(); margen();
    if (s.fase === 'gestion' && s.jura) CEREMONIA.abre(s, () => { s.jura = false; refresca(true); agenda(); MAPA.encuadra(1600); });
    if (s.fase !== 'eleccion') try { await MAPA.abre(M.nivel(s)); } catch (x) { console.warn(x); }
    refresca(n); margen(); MAPA.encuadra();
  }
  function pantalla() { ({ gestion: agenda, balance, campana, debate, eleccion: urna, fin: final })[s.fase](); }

  // ---------- gestión ----------
  // Obras iniciadas en este periodo, sumando todas las zonas
  function cupo() {
    const T = M.topeObras(s), u = T - s.libres;
    return `<div class="cupo"><span>Obras iniciadas ${M.mt(s) === 6 ? 'este semestre' : M.mt(s) === 12 ? 'este año' : 'este mes'}</span><b>${u} de ${T}</b><div aria-hidden="true">${Array.from({ length: T }, (_, i) => `<i class="${i < u ? 'si' : ''}"></i>`).join('')}</div></div>`;
  }
  // ---------- ejecución de obras y revocatoria ----------
  const medidaEj = () => { const x = M.ejecucion(s), mal = x < M.EJ_MIN; return `<div class="ejec"><span>Dinero para obras ya ejecutado</span><b class="num ${mal ? 'baja' : 'sube'}">${x}%</b><div class="barra"><i style="width:${x}%;background:${mal ? 'var(--rojo)' : 'var(--bien)'}"></i><u style="left:${M.EJ_MIN}%"></u></div><small>${mal ? `Si cierras con menos de ${M.EJ_MIN}%, ${s.t ? 'pierdes aprobación y apoyo político' : 'te advertirán. Desde el próximo periodo te costará apoyo'}.` : `El mínimo es ${M.EJ_MIN}%.`}</small></div>`; };
  const filaRev = () => {
    const R = s.rev, act = R && (R.fase === 'firmas' || R.fase === 'consulta');
    return act ? `<button class="fila accidente" data-a="revocatoria"><span class="ico" style="background:var(--rojo)">${ico('voto')}</span><span><b>${R.fase === 'firmas' ? 'Juntan firmas para revocarte' : 'Consulta de revocatoria'}</b><small>${R.fase === 'firmas' ? `Si cierras hoy: ${M.firmas(s)}% de ${M.FIRMAS}% necesario` : 'Se vota al cerrar este periodo'}</small></span></button>` : '';
  };
  const siNo = (a, b) => `<div class="voto"><div><b>Sí, que se vaya</b><div class="barra"><i style="width:${a}%;background:var(--rojo)"></i></div><span class="num">${a}%</span></div><div><b>No, que siga</b><div class="barra"><i style="width:${b}%;background:var(--bien)"></i></div><span class="num">${b}%</span></div></div>`;
  function revocatoria() {
    const R = s.rev; if (ocupado || s.fase !== 'gestion' || !R) return; sale(); MAPA.elige(''); const ej = M.ejecucion(s), a = Math.round(M.aprob(s)), f = M.firmas(s), v = Math.round(M.votoSi(s));
    const causas = `<h3>Lo que mueve a los vecinos</h3><div class="lista">${[[`Ejecución de obras: ${ej}%`, ej < M.EJ_MIN, `llega a ${M.EJ_MIN}%`], [`Aprobación: ${a}%`, a < 45, 'llega a 45%'], ...(s.r > 45 ? [['Riesgo legal alto', true, 'bájalo']] : [])].map(([t, m, q]) => `<p class="nota ${m ? 'mal' : ''}">${t}${m ? `. Para calmarlos, ${q}` : ''}.</p>`).join('')}</div>`;
    pon(`<button class="volver" data-a="v">Volver a la agenda</button><h2>${R.fase === 'firmas' ? 'Quieren revocarte' : 'Consulta de revocatoria'}</h2>
      ${R.fase === 'firmas' ? `<p>Si juntan firmas del ${M.FIRMAS}% de los electores, habrá consulta. Se cuentan al cerrar este periodo.</p><div class="ejec"><span>Firmas si cerraras hoy</span><b class="num ${f >= M.FIRMAS ? 'baja' : 'sube'}">${f}%</b><div class="barra"><i style="width:${f}%;background:${f >= M.FIRMAS ? 'var(--rojo)' : 'var(--bien)'}"></i><u style="left:${M.FIRMAS}%"></u></div><small>${f >= M.FIRMAS ? 'Alcanzan para convocar la consulta.' : 'No alcanzan. La ley solo permite un intento por mandato.'}</small></div>${causas}<p>Empieza obras y atiende problemas antes de cerrar.</p>`
        : `<p>Los vecinos votan al cerrar este periodo. Si gana el Sí, dejas el cargo y te reemplaza tu primer regidor.</p>${siNo(v, 100 - v)}<p class="chico gris">Es la encuesta de hoy. El resultado puede moverse hasta 3 puntos.</p>${R.hizo ? '<p class="nota">Ya hiciste tu campaña por el No.</p>' : `<h3>Tu campaña por el No</h3><div class="lista">${M.DEFENSA.map((o, i) => opcion(o, i, 0, true)).join('')}</div>`}${causas}`}`,
      { v: regresa, op: i => { const o = M.DEFENSA[+i], x = M.foto(s), r = M.defiende(s, +i); if (r) tirada(o[0], r, revocatoria, x); } });
  }
  // La noche de la consulta: el conteo avanza y al final se sabe si sigues
  function consulta(c, sigue) {
    ocupado = true; const D = quieto() ? 1 : 3200, t0 = performance.now(), f = x => x.toFixed(1); pon('<h2>Consulta de revocatoria</h2><div id="sino"></div><p class="num conteo" id="cta"></p>');
    const paso = t => {
      const k = Math.max(0, Math.min(1, (t - t0) / D)), v = k < 1 ? Math.max(3, Math.min(97, c.si + Math.sin(k * 17) * 9 * (1 - k))) : c.si; if (!$('sino')) return; $('sino').innerHTML = siNo(f(v), f(100 - +f(v))); $('cta').textContent = `Actas contadas: ${Math.round(k * 100)}%`;
      if (k < 1) return requestAnimationFrame(paso); ocupado = false; SONIDO.toca(c.fuera ? 'derrota' : 'triunfo');
      pon(`<h2 class="${c.fuera ? 'baja' : 'sube'}">${c.fuera ? 'Los vecinos te revocaron' : 'Sigues en el cargo'}</h2>${siNo(f(c.si), f(100 - c.si))}<p>Votó el ${c.part}% de los electores. La consulta vale si participa al menos la mitad.</p><p>${c.fuera ? 'Tu primer regidor asume hasta terminar el mandato. No puedes postular a este cargo en la próxima elección.' : 'No pueden volver a pedir tu revocatoria en este mandato. Ganaste aire: no lo desperdicies.'}</p><div class="pie"><button class="btn" data-a="s">${c.fuera ? 'Ver mi carrera' : 'Seguir gobernando'}</button></div>`, { s: sigue });
    }; requestAnimationFrame(paso);
  }
  function agenda() {
    esperaAccidente(); MAPA.elige(''); const N = M.nivel(s), D = M.defD(s), pend = !s.dec.hecha, pr = s.promesa, zp = M.zest(s, pr.z);
    const turno = M.mt(s) === 6 ? 'semestre' : M.mt(s) === 12 ? 'año' : 'mes';
    const falta = (pend ? 1 : 0) + s.prob.filter(p => !p.hecho).length; let c = '';
    if (tab === 'lugares' && N.id !== 'distrito') tab = 'agenda';
    if (tab === 'lugares') c = `<p>Entra a un lugar para ver cómo vive la gente alrededor.</p><div class="lista">${publicos().map((l, i) => `<button class="fila" data-a="lugar" data-v="${i}"><span class="ico" style="background:var(--mar)">${ico(TIPO[l.tipo][0])}</span><span><b>${e(l.n)}</b><small>${e(M.zdef(s, l.z).n)}</small></span></button>`).join('')}</div><button class="btn sec" data-a="calles">${VIDA.on ? 'Apagar' : 'Encender'} el movimiento en las calles</button><p class="chico gris">Apágalo si el mapa va lento en tu equipo.</p>`;
    if (tab === 'agenda') c = `<div class="lista">
      ${filaRev()}${filaBandeja()}
      ${hayAccidente() ? `<button class="fila accidente" data-a="suceso"><span class="ico" style="background:#e06a10">${ico('choque')}</span><span><b>${e(M.defA(s).n)}</b><small>Acaba de pasar en ${e(s.inc.lugar)}</small></span></button>` : ''}
      <button class="fila clave ${pend ? '' : 'hecha'}" data-a="dec" ${pend ? '' : 'disabled'}><span class="ico" style="background:var(--tinta)">${ico(pend ? 'voto' : 'ok')}</span><span><b>${e(D.n)}</b><small>${pend ? 'Decisión obligatoria' : 'Decidido'}</small></span></button>
      ${s.prob.map(p => { const d = M.defP(s, p); return `<button class="fila ${p.hecho ? 'hecha' : ''}" data-a="prob" data-v="${p.uid}" ${p.hecho ? 'disabled' : ''}><span class="ico" style="background:${p.hecho ? 'var(--mar)' : 'var(--rojo)'}">${ico(p.hecho ? 'ok' : N.iconos[p.dim])}</span><span><b>${e(d.n)}</b><small>${e(p.lugar === M.zdef(s, p.z).n ? p.lugar : p.lugar + ', ' + M.zdef(s, p.z).n)}</small></span></button>`; }).join('')}
      ${filaRival()}
      <button class="fila ${s.mocion ? 'accidente' : ''}" data-a="concejo"><span class="ico" style="background:var(--mar)">${ico('voto')}</span><span><b>${s.mocion ? 'Moción de vacancia' : grupo()}</b><small>${s.mocion ? `Necesitas ${M.VACA}% de apoyo y tienes ${Math.round(s.con)}%` : (v => `${v.favor} de ${v.n} están contigo${s.cj.b.some(b => b.deb) ? '. Tienes un compromiso pendiente' : ''}`)(M.votos(s))}</small></span></button></div>
      ${cupo()}${M.ejecucion(s) < M.EJ_MIN ? medidaEj() : ''}<p class="chico"><b>Toca una zona del mapa</b> para construir. Las obras van aparte de la agenda. Tu promesa: ${e(pr.n)}, va en ${Math.round(zp.q[pr.dim])} de ${pr.meta}.</p>`;
    if (tab === 'obras') c = listaObras();
    if (tab === 'zonas') c = `${cupo()}<div class="lista">${s.zonas.slice().sort((a, b) => a.a - b.a).map(z => `<button class="fila" data-a="zona" data-v="${z.id}"><span class="ico num" style="background:${MAPA.color(z.a)};color:${z.a > 42 && z.a < 72 ? 'var(--tinta)' : '#fff'}">${Math.round(z.a)}</span><span><b>${e(M.zdef(s, z.id).n)}</b><small>Lo más bajo: ${N.temas[z.q.indexOf(Math.min(...z.q))].toLowerCase()}</small></span></button>`).join('')}</div>`;
    if (tab === 'gasto') {
      const g = s.plan.reduce((a, x) => a + M.R.costoPlan[x], 0), m = M.mt(s);
      c = `<p>Cuánto gastas cada mes en servicios. Con el mínimo, el servicio empeora en todas las zonas.</p>${N.planes.map(([n], i) => `<div class="lista"><b>${n}</b><div class="plan" role="group" aria-label="${n}">${['Mínimo', 'Normal', 'Fuerte'].map((t, j) => `<button data-a="plan" data-v="${i}${j}" aria-pressed="${s.plan[i] === j}">${t}</button>`).join('')}</div></div>`).join('')}
      <p>Entran ${M.soles(s, s.ing * m)} y gastas ${M.soles(s, g * m)} por ${turno}. Te ${s.ing >= g ? 'quedan' : 'faltan'} <b>${M.soles(s, Math.abs(s.ing - g) * m)}</b> para obras.</p>`;
    }
    pon(`<div class="tabs">${[['agenda', 'Agenda'], ['obras', 'Obras'], ['zonas', 'Zonas'], ['gasto', 'Gasto'], ...(N.id === 'distrito' ? [['lugares', 'Lugares']] : [])].map(([k, t]) => `<button data-a="tab" data-v="${k}" aria-pressed="${tab === k}">${t}</button>`).join('')}</div>${c}
      <div class="pie">${pend ? `<button class="btn" data-a="dec">Tomar la decisión del ${turno}</button>` : `<button class="btn" data-a="fin">Terminar ${turno}</button>`}<span class="gris chico">${falta ? `Te ${falta === 1 ? 'falta 1 pendiente' : `faltan ${falta} pendientes`} de la agenda. Lo que dejes sin atender empeora.` : 'Agenda completa.'}</span></div>`, {
      tab: t => { tab = t; agenda(); }, dec: decision, prob: u => problema(+u), zona, concejo, rival, revocatoria, bandeja, invitacion, verobra, fin: cierra, lugar: i => lugar(+i), suceso, calles: () => { VIDA.activa(!VIDA.on); agenda(); }, plan: v => { s.plan[+v[0]] = +v[1]; guarda(); agenda(); }
    });
  }
  function problema(uid) {
    if (s.fase !== 'gestion' || ocupado) return; sale(); const p = s.prob.find(p => p.uid === uid), d = M.defP(s, p); MAPA.elige(p.z); MAPA.vuela(p.pos);
    pon(`<button class="volver" data-a="v">Volver a la agenda</button><h2>${e(d.n)}</h2><p>${e(M.pon(s, d.t, p))}</p>
      <div class="lista">${d.op.map((o, i) => opcion(o, i, p.dim)).join('')}</div><p class="chico gris">Si no lo atiendes: ${efs(M.resumen(s, d.no, p.dim))}</p>`,
      { v: regresa, op: i => { const o = d.op[+i], a = M.foto(s), r = M.atiende(s, uid, +i); if (r) tirada(o[0], r, regresa, a); } });
  }
  function regresa() { sale(); MAPA.elige(''); MAPA.encuadra(900); agenda(); }
  function decision() {
    sale();     const d = M.defD(s); if (d.t.includes('{zona}')) MAPA.elige(s.dec.z);
    pon(`<button class="volver" data-a="v">Volver a la agenda</button><h2>${e(d.n)}</h2><p>${e(M.pon(s, d.t, s.dec))}</p><div class="lista">${d.op.map((o, i) => opcion(o, i, 0, true)).join('')}</div>`,
      { v: regresa, op: i => { const o = d.op[+i], a = M.foto(s), r = M.decide(s, +i); if (r) tirada(o[0], r, regresa, a); } });
  }
  // Suena según lo que de verdad cambió: si salió bien pero ningún indicador mejoró, no se celebra
  const suena = (r, l) => SONIDO.toca(!r.ok ? 'falla' : r.v ? 'voto' : l.some(c => c.bueno) ? 'logro' : 'mensaje');
  function tirada(titulo, r, sigue, antes, boton = 'Seguir') {
    const directo = quieto() || r.p >= 1, l = M.cambios(s, antes, M.foto(s));
    const muestra = () => { ocupado = false; suena(r, l); pon(`<h2>${e(titulo)}</h2>${barra(r.x)}<h2 class="${r.ok ? 'sube' : 'baja'}">${r.v ? 'Obra aprobada' : r.ok ? 'Salió bien' : 'Salió mal'}</h2><p>${e(r.txt)}</p>${tabla(l, r.costo)}<div class="pie"><button class="btn" data-a="s">${boton}</button></div>`, { s: sigue }); if (s.fase === 'gestion') { refresca(); animaHud(l); } else guarda(); animaTabla(l); };
    const barra = x => r.p >= 1 ? '' : `<div class="tiro"><i style="width:${r.p * 100}%"></i><u id="aguja" style="left:${x * 100}%"></u><span>${pct(r.p)} de salir bien</span></div>`;
    if (directo || r.x == null) return muestra();
    ocupado = true; pon(`<h2>${e(titulo)}</h2>${barra(0)}`); const a = $('aguja'), t0 = performance.now(), D = 1300;
    const paso = t => { const k = Math.min(1, (t - t0) / D), f = 1 - Math.pow(1 - k, 3), v = (r.x + 4) * f % 2; a.style.left = (v > 1 ? 2 - v : v) * 100 + '%'; k < 1 ? requestAnimationFrame(paso) : setTimeout(muestra, 260); }; requestAnimationFrame(paso);
  }
  function zona(id) {
    if (!s || s.fase !== 'gestion' || ocupado || !s.zonas) return; sale(); const z = M.zest(s, id), d = M.zdef(s, id), N = M.nivel(s); MAPA.elige(id);
    const ob = M.obrasEn(s, id), pr = s.prob.filter(p => p.z === id && !p.hecho), mias = s.obras.filter(o => o.z === id), T = M.mt(s) === 6 ? ['este semestre', 'el próximo semestre'] : ['este año', 'el próximo año'];
    MAPA.vuela((pr[0] || ob[0] || mias[0] || {}).pos);
    pon(`<button class="volver" data-a="v">Volver a la agenda</button><div><h2>${e(d.n)}</h2><p>Aprobación ${Math.round(z.a)}%. Lo que más les importa: ${N.temas[d.prio].toLowerCase()}.</p></div>
      <div class="lista">${N.temas.map((t, i) => `<div class="ind"><span>${t}</span><div class="barra"><i style="width:${z.q[i]}%;background:${MAPA.color(z.q[i])}"></i></div><b>${Math.round(z.q[i])}</b></div>`).join('')}</div>
      ${pr.map(p => `<button class="fila" data-a="prob" data-v="${p.uid}"><span class="ico" style="background:var(--rojo)">${ico(N.iconos[p.dim])}</span><span><b>${e(M.defP(s, p).n)}</b><small>${e(p.lugar)}</small></span></button>`).join('')}
      ${mias.map(o => `<p class="nota">${e(o.n)}, ${e(o.lugar)}: ${o.lista ? 'terminada' : `${M.avance(o).p}% de avance`}.</p>`).join('')}
      <h3>Obras posibles</h3>${cupo()}${s.libres ? '' : '<p>Ya iniciaste el máximo de obras de este periodo. Vuelve en el siguiente.</p>'}<p class="chico gris">La licitación puede atrasarse. La adjudicación directa es rápida, pero sube tu riesgo legal y le gusta menos al ${s.ni === 2 ? 'Congreso' : 'concejo'}.</p>
      ${ob.map((o, i) => `<div class="op" style="cursor:default"><b>${e(o.n)}</b><span></span><span class="ef">${e(o.lugar)}. <span class="sube">${N.temas[o.dim]} +${o.d}</span></span>
        ${o.modos.map((m, j) => `<button class="btn sec" style="grid-column:1/-1;background:var(--papel)" data-a="obra" data-v="${i}${j}" ${m.c > s.p || !s.libres ? 'disabled' : ''}>${j ? 'Directa' : 'Licitación'}: ${M.soles(s, m.c)}, ${T[m.turnos - 1]}${m.vota ? (v => `<small class="va">${v.pasa ? `Ya tiene los votos: ${v.favor} a favor` : `Va a votación: te ${v.falta === 1 ? 'falta 1 voto' : `faltan ${v.falta} votos`}`}</small>`)(M.votos(s, { z: id, dim: o.dim, directa: !!j })) : ''}</button>`).join('')}</div>`).join('') || '<p>No quedan obras por hacer aquí.</p>'}`,
      { v: regresa, prob: u => problema(+u), obra: v => { const o = ob[+v[0]], m = o.modos[+v[1]]; if (m.vota) return votacion(id, o, m); const a = M.foto(s), r = M.construye(s, id, o.id, o.modos[+v[1]].id); if (r) { MAPA.vuela(o.pos); tirada(o.n, r, regresa, a); } } });
  }
  // ---------- obras en progreso, bandeja e inauguraciones ----------
  const porInaugurar = o => s.buzon.find(x => x.obra === o.uid && !x.hecho);
  function listaObras() {
    const curso = s.obras.filter(o => !o.lista).sort((a, b) => a.falta - b.falta), listas = s.obras.filter(o => o.lista).reverse(), t = { 6: 'semestre', 12: 'año' }[M.mt(s)] || 'mes';
    const fin = o => o.falta <= 1 ? `Termina al cerrar este ${t}` : o.falta === 2 ? `Termina al cerrar el próximo ${t}` : `Faltan ${o.falta} ${t === 'mes' ? 'meses' : t + 's'}`;
    return `${cupo()}${medidaEj()}<h3>En progreso</h3>${curso.length ? `<div class="lista">${curso.map(o => { const a = M.avance(o); return `<button class="avance" data-a="verobra" data-v="${o.uid}"><b>${e(o.n)}</b><span class="num">${a.p}%</span><small>${e(o.lugar)}</small><div class="barra" role="progressbar" aria-valuenow="${a.p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${a.p}%"></i></div><small>${a.etapa}. ${fin(o)}.${o.atraso ? ' <span class="baja">Va con atraso.</span>' : ''}</small></button>`; }).join('')}</div>` : '<p>No tienes obras en marcha. Toca una zona del mapa para empezar una.</p>'}
      ${listas.length ? `<h3>Terminadas</h3><div class="lista">${listas.map(o => { const i = porInaugurar(o); return `<button class="fila" data-a="${i ? 'invitacion' : 'verobra'}" data-v="${i ? i.uid : o.uid}"><span class="ico" style="background:var(--mar)">${ico('ok')}</span><span><b>${e(o.n)}</b><small>${e(o.lugar)}. ${i ? '<b class="sube">Te esperan para inaugurarla</b>' : o.fiesta ? 'Inaugurada' : 'Terminada'}</small></span></button>`; }).join('')}</div>` : ''}`;
  }
  function verobra(uid) { const o = s.obras.find(o => o.uid === +uid); if (!o || ocupado) return; MAPA.elige(o.z); MAPA.vuela(o.pos); }
  const nuevos = () => s.buzon.filter(x => !x.visto || x.tipo === 'inaugura' && !x.hecho).length;
  const filaBandeja = () => { const n = nuevos(); return `<button class="fila ${n ? 'carta' : ''}" data-a="bandeja"><span class="ico" style="background:var(--rosa)">${ico('carta')}</span><span><b>Bandeja de mensajes</b><small>${n ? cuenta(n, 'mensaje pendiente', 'mensajes pendientes') : 'Sin mensajes nuevos'}</small></span>${n ? `<span class="globo num">${n}</span>` : ''}</button>`; };
  function bandeja() {
    if (ocupado) return; sale(); MAPA.elige('');
    pon(`<button class="volver" data-a="v">Volver a la agenda</button><h2>Bandeja de mensajes</h2><div class="lista">${s.buzon.map(x => x.tipo === 'inaugura' ? `<button class="fila ${x.hecho ? 'hecha' : 'carta'}" data-a="invitacion" data-v="${x.uid}" ${x.hecho ? 'disabled' : ''}><span class="ico" style="background:${x.hecho ? 'var(--mar)' : 'var(--rosa)'}">${ico(x.hecho ? 'ok' : 'carta')}</span><span><b>${e(x.a)}</b><small>${e(x.de)}. ${x.hecho === 'hecha' ? 'La inauguraste' : x.hecho ? 'La inauguraron sin ti' : 'Te invitan a inaugurarla'}</small></span></button>` : `<div class="aviso-msj"><b>${e(x.a)}</b><small>${e(x.de)}</small><p>${e(x.t)}</p></div>`).join('') || '<p>Todavía no hay mensajes. Cuando termines una obra, los vecinos te invitarán a inaugurarla.</p>'}</div>`, { v: regresa, invitacion });
    s.buzon.forEach(x => x.visto = true); guarda();
  }
  function invitacion(uid) {
    if (ocupado || s.fase !== 'gestion') return; const x = s.buzon.find(x => x.uid === +uid), o = x && s.obras.find(o => o.uid === x.obra); if (!o || x.hecho) return; x.visto = true; sale(); MAPA.elige(o.z); MAPA.vuela(o.pos);
    pon(`<button class="volver" data-a="v">Volver a la bandeja</button><div class="invita"><small>De: ${e(x.de)}</small><h2>${e(x.a)}</h2><p>${e(x.t)}</p></div><p>Si vas: ${efs(M.resumen(s, M.FIESTA, 0))}. No gasta agenda ni cuenta como obra.</p>
      <div class="pie"><button class="btn" data-a="va">Ir a inaugurar</button><span class="gris chico">${x.turno < s.t ? 'Último periodo para ir.' : 'Puedes ir hasta el final de este periodo.'}</span></div>`, { v: bandeja, va: () => fiesta(x, o) });
  }
  function fiesta(x, o) {
    ocupado = true; if (M.nivel(s).id === 'distrito') { MAPA.entra(o.pos); VIDA.abre({ pos: o.pos, tipo: o.dim === 3 ? 'parque' : 'via', animo: 1 }); } MAPA.marca([]); MAPA.rotulosVisibles(false);
    const F = CEREMONIA.inauguracion(s, o), cierra = f => { F.quita(); MAPA.rotulosVisibles(true); f(); }; ocupado = false;
    pon(`<h2>Inauguración en ${e(M.zdef(s, o.z).n)}</h2><p>${e(M.pon(s, 'Los vecinos se juntaron en {lugar}. Todos miran la cinta.', { lugar: o.lugar }))}</p><div class="pie"><button class="btn" data-a="corta">Cortar la cinta</button></div>`, { corta: () => {
      const a = M.foto(s), r = M.inaugura(s, x.uid); if (!r) return cierra(regresa); F.corta(); SONIDO.toca('fiesta'); const l = M.cambios(s, a, M.foto(s)); hud(); guarda(); animaHud(l);
      pon(`<h2 class="sube">¡Obra inaugurada!</h2><p>Suena la banda y llueve pica pica. ${e(o.n)}: ya es de los vecinos.</p>${tabla(l)}<div class="pie"><button class="btn" data-a="s">Seguir</button></div>`, { s: () => cierra(() => { pinta(); regresa(); }) }); animaTabla(l);
    } });
  }
  // ---------- concejo municipal y Congreso ----------
  const grupo = () => s.ni === 2 ? 'Congreso' : s.ni ? 'Concejo Metropolitano' : 'Concejo municipal';
  const mia = () => s.ni === 2 ? 'Tu bancada' : 'Tu lista', apoyo = () => `tu apoyo en el ${s.ni === 2 ? 'Congreso' : 'concejo'} (${Math.round(s.con)}%)`;
  const gente = n => s.ni === 2 ? cuenta(n, 'diputado', 'diputados') : cuenta(n, 'regidor', 'regidores');
  const cuando = t => t > s.t ? { 6: 'el próximo semestre', 12: 'el próximo año' }[M.mt(s)] || 'el próximo mes' : { 6: 'este semestre', 12: 'este año' }[M.mt(s)] || 'este mes';
  // Hemiciclo: un punto por voto. Primero tu lista, luego las demás bancadas a favor y al final los votos en contra.
  function hemiciclo(v, hasta = 1e9) {
    const F = v.n > 100 ? 6 : v.n > 20 ? 3 : 2, r0 = v.n > 100 ? 52 : v.n > 20 ? 62 : 66, paso = v.n > 100 ? 14 : v.n > 20 ? 20 : 30, R = v.n > 100 ? 4.6 : v.n > 20 ? 7.5 : 11;
    const radios = Array.from({ length: F }, (_, i) => r0 + i * paso), tot = radios.reduce((a, b) => a + b, 0), p = []; let q = v.n;
    radios.forEach((r, i) => { const k = i === F - 1 ? q : Math.round(v.n * r / tot); q -= k; for (let j = 0; j < k; j++) { const a = Math.PI * (k === 1 ? .5 : j / (k - 1)); p.push([a, 150 - Math.cos(a) * r, 134 - Math.sin(a) * r]); } });
    p.sort((a, b) => a[0] - b[0]); const mios = v.lista.k - (v.lista.trato ? 0 : v.lista.dud);
    return `<svg class="hemi" viewBox="0 0 300 150" role="img" aria-label="${v.favor} votos a favor de ${v.n}">${p.map((x, i) => `<circle cx="${x[1].toFixed(1)}" cy="${x[2].toFixed(1)}" r="${R}" class="${i >= hasta ? 'espera' : i < mios ? 'mio' : i < v.favor ? 'si' : 'no'}"/>`).join('')}</svg>`;
  }
  const leyenda = v => { const mios = v.lista.k - (v.lista.trato ? 0 : v.lista.dud); return `<p class="leyenda"><span class="mio">${mia()}: ${mios}</span><span class="si">Otros a favor: ${v.favor - mios}</span><span class="no">En contra: ${v.n - v.favor}</span></p>`; };
  const pide = o => [o.c ? 'cuesta ' + M.soles(s, o.c) : '', ...M.resumen(s, o.fx, 0).map(x => `${x.n.toLowerCase()} ${x.txt}`), o.compromiso ? `plazo: hasta ${cuando(M.plazo(s))}` : '', o.demora ? `la obra termina ${{ 6: 'un semestre', 12: 'un año' }[M.mt(s)] || 'un mes'} después` : ''].filter(Boolean).join(', ');
  const trato = (o, i, puesto) => `<button class="trato" data-a="trato" data-v="${i}:${o.id}" aria-pressed="${!!puesto}" ${o.ok ? '' : 'disabled'}><b>${e(o.n)}</b><small>${e(o.ok ? pide(o) : o.no)}</small></button>`;
  function votacion(id, o, m) {
    const N = M.nivel(s), ob = { z: id, dim: o.dim, directa: m.id === 'directa' }, tratos = {}; MAPA.vuela(o.pos);
    const dibuja = () => {
      const v = M.votos(s, ob, tratos), y = panel.scrollTop, total = m.c + v.costo, L = v.lista, alcanza = total <= s.p;
      const orden = v.b.slice().sort((a, b) => a.si - b.si);
      pon(`<button class="volver" data-a="v">Volver a la zona</button><div><h2>${e(o.n)}</h2><p>${m.id === 'directa' ? 'Adjudicación directa' : 'Licitación'} en ${e(o.lugar)}. ${s.ni === 2 ? 'Cambia el presupuesto del país' : 'Cambia el presupuesto'} y necesita <b>${v.hacen} de ${v.n} votos</b>.</p></div>
        <div>${hemiciclo(v)}${leyenda(v)}</div>
        ${L.dud ? `<div class="banca ${L.trato ? 'si' : ''}"><b>Dudosos de ${mia().toLowerCase()}</b><span class="num">${L.dud}</span><p>Son de los tuyos, pero ${L.trato ? 'con esto votan contigo' : 'hoy no te siguen'}. Habrá menos si sube ${apoyo()}.</p>${trato(L.op[0], 'lista', L.trato)}</div>` : ''}
        ${orden.map(b => `<div class="banca ${b.si || b.trato ? 'si' : ''}"><b>${e(b.n)}</b><span class="num">${b.k}</span><p>${b.si ? `Votan a favor. ${e(b.por)}.` : b.trato ? 'Votan a favor si cumples el trato.' : `Votan en contra. ${e(b.cerrado ? b.por + '. ' + b.cerrado : b.por + '. ' + b.quiere)}`}</p>${b.si ? '' : b.op.map(o => trato(o, b.i, b.trato && b.trato.id === o.id)).join('')}</div>`).join('')}
        <div class="pie"><button class="btn" data-a="ya" ${v.pasa && alcanza ? '' : 'disabled'}>${!v.pasa ? `Te ${v.falta === 1 ? 'falta 1 voto' : `faltan ${v.falta} votos`}` : alcanza ? `Llevar a votación con ${v.favor} votos` : 'No te alcanza el presupuesto'}</button><span class="gris chico">Obra ${M.soles(s, m.c)}${v.costo ? ` más acuerdos ${M.soles(s, v.costo)}. Total ${M.soles(s, total)}` : ''}. Tienes ${M.soles(s, s.p)}.</span></div>`, {
        v: () => zona(id), trato: x => { const [i, t] = x.split(':'); if (tratos[i] === t) delete tratos[i]; else tratos[i] = t; dibuja(); },
        ya: () => { const a = M.foto(s), r = M.construye(s, id, o.id, m.id, tratos); if (r) cuentaVotos(o, r, a); } }); panel.scrollTop = y;
    }; dibuja(); panel.scrollTop = 0;
  }
  function cuentaVotos(o, r, antes) {
    const v = r.v, sigue = () => tirada(o.n, r, regresa, antes); if (quieto()) return sigue();
    ocupado = true; guarda(); const t0 = performance.now(), D = 2200; pon(`<h2>Votación: ${e(o.n)}</h2><div id="sala"></div><p class="num conteo" id="cta"></p>`); let ya = -1;
    const paso = t => {
      const k = Math.min(v.n, Math.floor((t - t0) / D * v.n)); if (k !== ya && k >= 0) { ya = k; const f = Math.min(k, v.favor); $('sala').innerHTML = hemiciclo(v, k); $('cta').textContent = `${f} a favor, ${k - f} en contra`; }
      k < v.n ? requestAnimationFrame(paso) : setTimeout(() => { ocupado = false; sigue(); }, 900);
    }; requestAnimationFrame(paso);
  }
  // ---------- el rival ----------
  const filaRival = () => { const c = s.crit && !s.crit.hecha; return `<button class="fila ${c ? 'carta' : ''}" data-a="rival"><span class="ico cara">${DEBATE.retrato(s)}</span><span><b>${e(s.riv.n)}</b><small>${c ? 'Tu rival acaba de criticarte' : 'Tu rival'}. Fuerza: ${Math.round(s.riv.f)} de 100</small></span></button>`; };
  function rival() {
    if (ocupado || s.fase !== 'gestion') return; sale(); const R = s.riv, E = M.estilo(s), c = s.crit && !s.crit.hecha ? s.crit : null; MAPA.elige(c ? c.z : '');
    pon(`<button class="volver" data-a="v">Volver a la agenda</button><div class="ficha"><span class="cara">${DEBATE.retrato(s)}</span><div><h2>${e(R.n)}</h2><p>${e(E.n)}. ${R.ganadas ? `Ya le ganaste ${cuenta(R.ganadas + 1, 'elección', 'elecciones')}.` : 'Perdió contra ti y quiere la revancha.'}</p></div></div>
      <div class="lista"><div class="ind"><span>Fuerza</span><div class="barra"><i style="width:${R.f}%;background:var(--rosa)"></i></div><b>${Math.round(R.f)}</b></div></div>
      ${c ? `<div class="cita"><b>Declaró a la prensa:</b>«${e(c.t)}»</div><div class="lista">${RIVALES.RESPUESTAS.map((o, i) => opcion(o, i, 0, true)).join('')}</div><p class="chico gris">Responder no gasta agenda. Si no respondes: ${efs(M.resumen(s, RIVALES.NO, 0))}</p>` : `<p>${s.crit ? 'Ya le respondiste en este periodo.' : 'Todavía no dice nada de ti.'}</p>`}
      <p class="nota">${e(E.t)}</p><p class="nota mal">Punto débil: ${e(baja(E.debil))} Recuérdalo para el debate.</p>
      <p class="chico gris">Crece cuando dejas problemas sin atender o baja tu aprobación. ${s.ni === 2 ? 'Si pasa de 60, junta votos contra ti en el Congreso.' : 'Mientras más fuerte llegue, menos votos tendrás en la siguiente elección.'}</p>`,
      { v: regresa, op: i => { const o = RIVALES.RESPUESTAS[+i], a = M.foto(s), r = M.responde(s, +i); if (r) tirada(o[0], r, regresa, a); } });
  }
  const baja = t => t[0].toLowerCase() + t.slice(1);
  function debate() {
    if (!$('hud').hidden) mapaVotos(); pon(`<h2>El debate</h2>${tendencia()}`); DEBATE.abre(s, guarda, () => { guarda(); urna(); });
  }
  function concejo() {
    if (ocupado) return; sale(); MAPA.elige(''); const v = M.votos(s), g = s.ni === 2 ? 'diputados' : 'regidores';
    pon(`<button class="volver" data-a="v">Volver a la agenda</button><div><h2>${grupo()}</h2><p>${gente(v.n)}. Para aprobar una obra grande necesitas ${v.hacen} votos.</p>${s.mocion ? `<p class="nota mal">Hay una moción de vacancia. Si al cerrar este periodo tu apoyo (${Math.round(s.con)}%) sigue debajo de ${M.VACA}%, ${s.ni === 2 ? 'Diputados y el Senado te vacan' : 'dejas el cargo'}. Súbelo con acuerdos y mejor aprobación.</p>` : ''}</div>
      <div>${hemiciclo(v)}${leyenda(v)}</div>
      <div class="banca si"><b>${mia()}</b><span class="num">${v.lista.k}</span><p>${v.lista.dud ? `${v.lista.k - v.lista.dud} te siguen siempre y ${v.lista.dud} ${v.lista.dud === 1 ? 'duda' : 'dudan'}. Dudan menos si sube ${apoyo()}.` : 'Hoy todos te siguen.'}</p></div>
      ${v.b.map(b => `<div class="banca ${b.aliada ? 'si' : ''}"><b>${e(b.n)}</b><span class="num">${b.k}</span><p>${b.aliada ? 'Aliados.' : 'Opositores.'} ${e(b.quiere)} Les importa: ${e(b.tema)}.</p>${b.deb ? `<p class="nota mal">Les debes una obra en ${e(M.zdef(s, b.deb.z).n)}. Plazo: ${cuando(b.deb.t)}.</p>` : ''}</div>`).join('')}
      <p class="chico gris">${s.ni === 2 ? 'Tú no votas en el Congreso ni tienes mayoría asegurada.' : `La ley le da a la lista ganadora más de la mitad de los ${g}, pero cada uno vota por su cuenta. Tú solo votas para desempatar.`} Las obras chicas no pasan por aquí: ya están en tu presupuesto.</p>`, { v: regresa });
  }
  function cierra() {
    sale();     const antes = M.periodo(s), x = M.foto(s), r = M.termina(s); if (!r) return; const l = M.cambios(s, x, M.foto(s)).filter(c => c.k !== 'q'); refresca(true); animaHud(l); MAPA.encuadra();
    const ap = l.find(c => c.k === 'a'), invitan = s.fase === 'gestion' && !r.consulta && s.obras.some(o => o.lista && porInaugurar(o)); if (ap) SONIDO.toca(ap.bueno ? 'logro' : 'falla'); if (invitan) SONIDO.toca('mensaje', 1);
    pon(`<h2>${e(antes)}</h2>${tabla(l)}
      <div class="lista">${r.n.map(n => `<p class="nota ${n.m ? 'mal' : ''}">${e(n.t)}</p>`).join('') || '<p class="nota">Un periodo tranquilo. No quedó nada pendiente.</p>'}</div><div class="pie">${invitan ? '<button class="btn sec" data-a="b">Te invitaron a inaugurar una obra</button>' : ''}<button class="btn" data-a="s">Seguir</button></div>`, { b: () => { tab = 'agenda'; hud(); bandeja(); }, s: () => { const va = () => { tab = 'agenda'; hud(); pantalla(); }; r.consulta ? consulta(r.consulta, va) : va(); } }); animaTabla(l);
  }

  // ---------- ascenso ----------
  function balance() {
    const x = s.tray[s.tray.length - 1], N2 = C.NIVELES[s.ni + 1];
    pon(`<h2>Termina tu mandato en ${e(x.corto)}</h2><p>Cierras con <b>${x.aprob}% de aprobación</b>, ${cuenta(x.obras, 'obra entregada', 'obras entregadas')} y ${PR(x.resueltos)}.</p>
      <p class="nota ${x.cumplida ? '' : 'mal'}">${x.cumplida ? 'Cumpliste' : 'No cumpliste'} tu promesa: ${e(x.promesa)}.</p>
      ${s.puede ? `<p>Un partido te invita a postular a <b>${e(M.genero(s, N2.cargo))}</b>. Tu historial viaja contigo.</p>` : '<p>Para postular a un cargo mayor necesitas al menos 45% de aprobación y buena reputación. Esta vez ningún partido te llama.</p>'}
      ${x.m ? '<button class="btn sec" data-a="ver">Ver el resumen de mi mandato</button>' : ''}
      <div class="pie">${s.puede ? '<button class="btn" data-a="si">Postular</button>' : ''}<button class="btn sec" data-a="no">Retirarme aquí</button></div>`,
      { si: () => { M.campana(s); entraCampana(); }, no: () => { M.retira(s); refresca(); final(); }, ver: () => RESUMEN.abre(s, x) });
    if (x.m && !x.visto) { x.visto = true; guarda(); RESUMEN.abre(s, x); }
  }
  async function entraCampana() { hud(); campana(); guarda(); await mapaVotos(); }
  async function mapaVotos() { try { await MAPA.abre(C.NIVELES[s.ni + 1]); } catch (x) { console.warn(x); } MAPA.marca([]); MAPA.rotulosVisibles(false); MAPA.votos([]); margen(); MAPA.encuadra(); $('hud').hidden = true; $('capas').hidden = true; }
  const tendencia = () => { const v = Math.round(M.intencion(s)); return voto(v, 100 - v); };
  const voto = (a, b) => `<div class="voto"><div><b>Tú</b><div class="barra"><i style="width:${a}%;background:var(--rosa)"></i></div><span class="num">${a}%</span></div><div><b>${e(DEBATE.corto(s))}</b><div class="barra"><i style="width:${b}%;background:#4b5f6b"></i></div><span class="num">${b}%</span></div></div>`;
  function campana() {
    const N = C.NIVELES[s.ni + 1];
    if ($('hud').hidden === false) mapaVotos();
    if (s.paso === 0) return pon(`<h2>${e(N.postula)}</h2><p>${e(s.riv.n)} compite contigo otra vez. La encuesta parte de tu gestión, tu reputación, tu riesgo legal y la fuerza que ganó tu rival.</p>${tendencia()}<h3>Elige tu promesa</h3><div class="lista">${promesas()}</div>`, { op: i => { M.prometeCampana(s, +i); guarda(); campana(); } });
    const ev = M.eventoCampana(s);
    pon(`<h2>${e(ev.n)}</h2><p>${e(ev.t)}</p>${tendencia()}<div class="lista">${ev.op.map((o, i) => opcion(o, i, 0, true)).join('')}</div>`, { op: i => { const a = M.foto(s), r = M.juegaCampana(s, +i); tirada(ev.op[+i][0], r, () => pantalla(), a, s.fase === 'debate' ? 'Ir al debate' : 'Seguir'); } });
  }
  function urna() {
    if (!$('hud').hidden) mapaVotos();
    pon(`<h2>Día de la elección</h2><p>Última encuesta:</p>${tendencia()}<p>El resultado puede moverse algunos puntos.</p><div class="pie"><button class="btn" data-a="c">Contar los votos</button></div>`, { c: conteo });
  }
  function conteo() {
    const E = M.eleccion(s), N = C.NIVELES[s.ni + 1], W = E.m.reduce((a, x) => a + x.w, 0); let i = 0, w = 0, v = 0; ocupado = true;
    const rapido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paso = () => {
      if (rapido) i = E.m.length - 1;
      i++; const l = E.m.slice(0, i); w = l.reduce((a, x) => a + x.w, 0); v = l.reduce((a, x) => a + x.w * x.v, 0) / w; MAPA.votos(l);
      const a = Math.round(v * 10) / 10, u = E.m[i - 1];
      if (i < E.m.length) { pon(`<h2>Actas contadas: ${Math.round(w / W * 100)}%</h2>${voto(a.toFixed(1), (100 - a).toFixed(1))}<p>${e(u.n)}: ${u.v > 50 ? 'ganas' : 'pierdes'} con ${Math.round(u.v)}%.</p>`); return setTimeout(paso, Math.max(90, 4200 / E.m.length)); }
      ocupado = false; const t = (Math.round(E.t * 10) / 10).toFixed(1), g = E.m.filter(x => x.v > 50).length;
      M.trasEleccion(s); guarda(); SONIDO.toca(E.gana ? 'triunfo' : 'derrota');
      pon(`<h2 class="${E.gana ? 'sube' : 'baja'}">${E.gana ? 'Ganaste la elección' : 'Perdiste la elección'}</h2>${voto(t, (100 - t).toFixed(1))}<p>${E.gana ? `Le ganaste a ${e(s.riv.n)}` : `Ganó ${e(s.riv.n)}`}. Ganaste en ${g} de ${E.m.length} ${{ lima: 'distritos', pais: 'regiones' }[N.id]}.</p><div class="pie"><button class="btn" data-a="s">${E.gana ? 'Asumir el cargo' : 'Ver mi carrera'}</button></div>`,
        { s: () => { MAPA.rotulosVisibles(E.gana); if (E.gana) entra(true); else { hud(); final(); } } });
    }; paso();
  }
  const FIN = { revocatoria: 'Los vecinos te revocaron', legado: 'Completaste la carrera hasta la presidencia', retiro: 'Te retiraste con la puerta abierta', sin_partido: 'Ningún partido te llamó', derrota: 'Te quedaste a una elección', vacancia: 'Te sacaron del cargo', fiscalia: 'Terminaste en la Fiscalía' };
  function final() {
    if (s.motivo === 'legado') SONIDO.toca('triunfo'); else if (s.motivo === 'vacancia' || s.motivo === 'fiscalia') SONIDO.toca('derrota');
    hud(); $('hud').hidden = true; $('capas').hidden = true; const u = s.tray[s.tray.length - 1];
    pon(`<h2>${FIN[s.motivo]}</h2><div class="tarjeta"><img alt="Tarjeta con tu carrera completa">${RESUMEN.acciones}</div>
      <div class="lista">${s.tray.map((t, i) => t.m ? `<button class="fila" data-a="ver" data-v="${i}"><span class="ico num" style="background:${MAPA.color(t.aprob)};color:${t.aprob > 42 && t.aprob < 72 ? 'var(--tinta)' : '#fff'}">${t.aprob}</span><span><b>${e(t.cargo)}</b><small>Ver el resumen de ${t.de} a ${t.a}</small></span></button>` : `<p class="nota">${e(t.cargo)}, ${t.de} a ${t.a}: ${t.aprob}% de aprobación.</p>`).join('')}</div>
      <div class="pie"><button class="btn" data-a="n">Jugar otra vez</button></div>`, {
      ver: i => RESUMEN.abre(s, s.tray[+i]),
      n: async () => { try { localStorage.removeItem(CLAVE); } catch { } cuadro.dist = s.dist; s = null; hud(); inicio(); margen(); fondo(); }
    });
    RESUMEN.carrera(panel.querySelector('.tarjeta'), s, FIN[s.motivo]).catch(x => console.warn(x));
    if (u && u.m && !u.visto) { u.visto = true; guarda(); RESUMEN.abre(s, u); }
  }

  // ---------- arranque ----------
  async function fondo() { try { MAPA.marca([]); const N = elegido(); await MAPA.abre(N); if (N !== elegido()) return; MAPA.vias([]); if (!s) MAPA.pinta(Object.fromEntries(N.zonas.map(z => [z.id, M.calidad({ ni: 0, dist: N.fuente }, { id: z.id, q: z.q })]))); } catch (x) { console.warn(x); } MAPA.encuadra(); }
  async function arranca(d) {
    if (typeof maplibregl === 'undefined') globalThis.maplibregl = {}; MAPA.init('mapa', zona);
    for (const n of C.NIVELES.slice(1)) { M.lugares[n.fuente] = {}; for (const z of n.zonas) M.lugares[n.fuente][z.id] = { sitio: z.s.map(x => [x[0], [x[1], x[2]]]) }; }
    if (d && d.s) { s = M.migra(d.s); entra(); } else { inicio(); margen(); fondo(); }
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { margen(); MAPA.encuadra(0); }, 150); });
  }
  const h = globalThis.claude && claude.hot; if (h && h.snapshot) h.snapshot(() => ({ s: s && s.fase !== 'promesa' ? s : null }));
  if (h && h.ready) h.ready(arranca); else arranca(h && h.data);
  globalThis.JUEGO = { get s() { return s; }, set s(x) { s = x; }, entra };
}
