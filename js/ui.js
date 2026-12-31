// Pantallas del juego. Lee el estado, llama a MOTOR y dibuja panel, cifras y mapa.
{
  const M = MOTOR, C = CONTENIDO, $ = i => document.getElementById(i), panel = $('panel'), CLAVE = 'gobernanza-2', CLAVE_D = 'gobiernape-detallada';          // cada modo guarda su partida aparte
  const e = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const P = {
    mesa: 'M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 11a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zm14 0a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM2 13h20v3H2zM5 17h3v5H5zM16 17h3v5h-3z', escudo: 'M12 2l8 3v6c0 5-3.4 9-8 11-4.600-2-8-6-8-11V5z', bolsa: 'M9 3h6l-1.500 4C18 9 20 13 20 16c0 4-3 5-8 5s-8-1-8-5c0-3 2-7 6.500-9z', pista: 'M8 2h3v4h2V2h3l4 20h-7v-5h-2v5H4zM11 9v5h2V9z', arbol: 'M12 2c4 0 7 3 7 6.500S16.500 15 13.500 15v7h-3v-7C7.500 15 5 12 5 8.500S8 2 12 2z',
    bus: 'M5 3h14a2 2 0 012 2v13h-2v3h-3v-3H8v3H5v-3H3V5a2 2 0 012-2zM6 6v6h12V6zM7 14v2h2v-2zM15 14v2h2v-2z', cerro: 'M2 20L9 6l4 7 2-3 7 10z', gota: 'M12 2c4 6 7 9 7 13a7 7 0 01-14 0c0-4 3-7 7-13z', cruz: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', libro: 'M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2z', moneda: 'M12 2a10 10 0 100 20 10 10 0 000-20zm-1 4h2v2h3v2h-5v1h5v5h-3v2h-2v-2H8v-2h5v-1H8V8h3z',
    choque: 'M12 1l2.500 6L20 4l-2 6 5 2-5 3 2 6-6-2-2 4-2-4-6 2 2-6-5-3 5-2-2-6 5.500 3zM11 8v6h2V8zM11 15.500v2h2v-2z', pausa: 'M6 4h4v16H6zM14 4h4v16h-4z',
    grua: 'M4 21V5H2V3h18v2h-3v5h-2V5H8v16zM12 13h8v8h-8z', ok: 'M9.500 19L3 12.500l2.500-2.500 4 4L18.500 5 21 7.500z', voto: 'M3 11h18v10H3zM7 13v2h10v-2zM8 2h8v7H8z' };
  P.olla = 'M5 9h14v7a5 5 0 01-5 5h-4a5 5 0 01-5-5zM2 10h2v4H2zM20 10h2v4h-2zM8 2.500h2V7H8zM14 2.500h2V7h-2z'; P.camion = 'M1 6h13v10H1zM15 9h4l3.500 4v3H15zM5.500 15a2.500 2.500 0 110 5 2.500 2.500 0 010-5zM18 15a2.500 2.500 0 110 5 2.500 2.500 0 010-5z';
  P.foco = 'M12 2a7 7 0 00-4 12.700V17h8v-2.300A7 7 0 0012 2zM8.500 18.500h7V20h-7zM10 21h4v1.500h-4z';
  P.carta = 'M2 5h20v14H2zM4.500 7L12 12.500 19.500 7zM4 9v8h16V9l-8 6z';
  Object.assign(P, { equipo: 'M8 4a3.500 3.500 0 110 7 3.500 3.500 0 010-7zM16.500 5.500a3 3 0 110 6 3 3 0 010-6zM1.500 20c0-4.500 2.500-7.500 6.500-7.500s6.500 3 6.500 7.500zM16 20c0-2.600-.7-4.800-2-6.400.7-.4 1.500-.6 2.500-.6 3.500 0 5.500 2.700 5.500 7z', zonas: 'M2 5l6-2.500 8 3L22 3v16l-6 2.500-8-3L2 21zM8 5v11l8 3V8z', mas: 'M4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4z', lista: 'M4 4h4v4H4zM10 5h10v2.500H10zM4 10h4v4H4zM10 11h10v2.500H10zM4 16h4v4H4zM10 17h10v2.500H10z', atras: 'M15 4l2.500 2.500L12 12l5.500 5.500L15 20l-8-8z', rival: 'M3 10v4h3l9 5V5L6 10zM17 8.500c2 1 2 6 0 7z' });
  P.camara = 'M3 6h11a2 2 0 012 2v2.500l5-3v9l-5-3V16a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2z';
  P.nube = 'M7 19a5 5 0 01-.6-9.960A6 6 0 0118 9.200 5 5 0 0117.500 19zM11 16.500h2V13h2.300L12 9.300 8.700 13H11z';
  P.meta = 'M5 2h2v20H5zM8 3h12l-3 4.500L20 12H8z';
  P.sobre = 'M7.500 3h9l2 7H22v2H2v-2h3.500zM7 14a3.500 3.500 0 013.400 2.700h3.200A3.500 3.500 0 1117 21a3.500 3.500 0 01-3.400-2.700h-3.200A3.500 3.500 0 117 14z';
  const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${P[k]}"/></svg>`;
  const cuenta = (n, a, b) => `${n} ${n === 1 ? a : b}`, PR = n => cuenta(n, 'problema resuelto', 'problemas resueltos');
  let s = null, relojInc = 0, capa = -1, tab = 'agenda', ocupado = false, sel = 0, capasAbiertas = false, previo = null, cerca = false, amplio = false;
  const cuadro = { nombre: '', perfil: 'dirigente', dist: 'chorrillos', modo: 'rapida' };
  const elegido = () => C.DISTRITOS.find(d => d.fuente === cuadro.dist);
  // Lee los lugares reales del distrito (avenidas, parques, colegios) y les suma los puntos propios definidos en distritos.js
  async function traeDistrito(N) {
    if (M.lugares[N.fuente]) return true;
    try {
      const c = await MAPA.lee(`datos/${N.fuente}.json`), L = {}; for (const z in c.sitios) { L[z] = {}; for (const k in c.sitios[z]) L[z][k] = c.sitios[z][k].map(x => [x[0], x[1]]); }
      for (const k in N.puntos || {}) for (const z in N.puntos[k]) L[z][k] = N.puntos[k][z]; M.lugares[N.fuente] = L; CALLES.carga(N.fuente, c); return true;
    } catch (x) { console.warn(x); return false; }
  }
  const sinMapa = N => pon(`<h2>No cargó el mapa de ${e(N.corto)}</h2><p>Revisa tu conexión y vuelve a intentar.</p><div class="pie"><button class="btn" data-a="r">Volver al inicio</button></div>`, { r: () => { s = null; hud(); inicio(); fondo(); } });

  // Las partidas de prueba se guardan aparte, para no tocar la partida de verdad. Los atajos solo aparecen en la computadora de quien desarrolla.
  const PRUEBA = 'gobernanza-prueba', LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname), clave = () => s && s.prueba ? PRUEBA : s && s.modo === 'detallada' ? CLAVE_D : CLAVE;
  const ranura = () => s && !s.prueba ? s.modo === 'detallada' ? 'detallada' : 'rapida' : '';          // cómo se llama en la cuenta
  const guarda = () => { LG.mira(); try { const k = CUENTA.k(clave()), t = JSON.stringify(s); if (t === localStorage.getItem(k)) return; localStorage.setItem(k, t); if (!s.prueba) CUENTA.cambio(ranura()); } catch { } };
  const carga = (k = CLAVE) => { try { const x = JSON.parse(localStorage.getItem(CUENTA.k(k))); return x && x.v >= 2 ? M.migra(x) : null; } catch { return null; } };
  function pon(html, acc = {}) { panel.innerHTML = html; panel.classList.toggle('noche', html.includes('data-noche')); panel.scrollTop = 0; panel.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
    if (ocupado) return;
    // Donde no hay firma, el primer toque elige y el segundo confirma
    if (b.querySelector('.confirma') && b.getAttribute('aria-pressed') !== 'true') return panel.querySelectorAll('.op').forEach(x => x.setAttribute('aria-pressed', x === b));
    acc[b.dataset.a](b.dataset.v);
  })); }
  // ---------- distribución de la pantalla ----------
  // '' panel de lectura, 'mapa' pendientes sobre el mapa, 'tab' secciones, 'decidir' opciones con vista previa, 'papel' la resolución por firmar
  const marco = $('juego'), barra = document.createElement('nav'); barra.id = 'barra'; barra.hidden = true; barra.setAttribute('aria-label', 'Secciones de tu gobierno'); panel.before(barra);
  const cine = () => MAPA.camara === 'cine';          // las otras cámaras no se mueven solas
  const chico = () => innerWidth <= 860, vista = () => marco.dataset.vista || '';
  function ponVista(v) {
    if (previo && v !== 'decidir' && v !== 'papel') { previo = null; hud(); pinta(); }
    const antes = vista(); marco.dataset.vista = v;  barra.hidden = v !== 'mapa' && v !== 'tab'; if (v === antes) return false;
    if (cerca || amplio && cine()) { cerca = false; if (cine()) amplio = false; hud(); pinta(); } margen(); return true;
  }
  const efs = l => l.length ? l.map(x => `<span class="${x.bueno ? 'sube' : 'baja'}">${e(x.n)}\u00a0<b class="monto${x.k === '$' || x.k === 'i' ? ' plata' : ''}">${x.txt.replace(/ /g, '\u00a0')}</b></span>`).join(', ') : '<span class="gris">sin cambios</span>';
  // ---------- qué pide cada opción ----------
  const MARCA = { si: ['Lista', 'si'], no: ['Te falta', 'no'], duda: ['En duda', 'duda'], suerte: ['Suerte', 'duda'] };
  const pideTxt = c => c.k === 'x' ? `Nadie lo controla: ${c.pide}% de que salga bien` : c.k === 'k' ? c.n : `${e(c.n)}: <b>${c.hay}</b>${c.ve && !c.tope ? '' : `, ${c.tope ? 'máximo' : 'pide'} ${c.pide}`}`;
  const requisito = (c, v = c.ve) => `<li class="${v === true ? 'si' : v === false ? 'no' : 'duda'}"><i aria-label="${v === true ? 'Cumple' : v === false ? 'Falta' : 'En duda'}">${v === true ? '✓' : v === false ? '✗' : '?'}</i><span>${pideTxt(c)}</span></li>`;
  const opcion = (o, i, dim, pol, a = 'op', z, dib = '') => {
    const l = M.causas(s, o, z, dim, pol), v = M.pinta(l), bien = efs(M.resumen(s, o[3], dim)), mal = efs(M.resumen(s, o[4], dim));
    return `<button class="op" data-a="${a}" data-v="${i}" ${o[1] > s.p ? 'disabled' : ''}>${dib}<b>${e(o[0])}</b>${l.length ? `<span class="marca ${MARCA[v][1]}">${MARCA[v][0]}</span>` : '<span></span>'}
    <span class="costo">${o.negro ? `Cuesta ${M.soles(s, o.negro)} de tu dinero escondido y alguien más lo sabrá` : o[1] ? 'Cuesta ' + M.soles(s, o[1]) + (o[1] > s.p ? ' (no te alcanza)' : '') : 'Sin costo'}</span><span></span>
    ${l.length ? `<ul class="pide">${l.map(c => requisito(c)).join('')}</ul>` : ''}
    <span class="ef">${logros(v, bien, mal)}</span><span class="confirma">Toca otra vez para confirmar</span></button>`;
  };
  const logros = (v, bien, mal) => v === 'si' ? `Resultado: ${bien}` : v === 'no' ? `Así como estás: ${mal}<br>Con todo listo: ${bien}` : `Si sale bien: ${bien}<br>Si sale mal: ${mal}`;

  // En computadora el mapa ocupa toda la pantalla y la columna de la derecha va encima
  const columna = () => Math.min(640, Math.max(430, innerWidth * .36));      // igual que --zona en estilo.css
  function margen() {
    const m = chico(), alto = panel.offsetHeight;
    marco.style.setProperty('--abajo', (m ? alto + (barra.hidden ? 0 : barra.offsetHeight) : 0) + 'px');
    MAPA.margen(m ? { top: s && s.zonas ? 140 : 20, left: 14, right: 14, bottom: alto + (barra.hidden ? 0 : barra.offsetHeight) + 8 }
      : { top: s && s.zonas ? 145 : 30, left: 30, right: columna() + 30, bottom: 50 });
  }
  // Cuánto demora una obra, dicho en periodos. Y si alcanza para empezarla: en la gestión detallada se paga por etapas, con la partida del año.
  const plazoObra = n => M.mt(s) === 1 ? `unos ${n} meses` : n === 1 ? M.mt(s) === 6 ? '1 semestre' : '1 año' : `${n} ${M.mt(s) === 6 ? 'semestres' : 'años'}`;
  const paraObra = () => M.GD.on(s) ? M.GD.cuanto(s) : s.p, alcanzaObra = c => c <= paraObra() + 1e-6;
  // ---------- animación de indicadores ----------
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enSoles = k => ['p', 'ing', 'd', 'n'].includes(k);
  const num = (k, v) => enSoles(k) ? M.soles(s, v) : k === 'a' || k === 'v' || k === 'w' || k === 'con' || k === 'za' ? Math.round(v) + '%' : String(Math.round(v));
  const dif = c => (c.dif > 0 ? '+' : '-') + (enSoles(c.k) ? M.soles(s, Math.abs(c.dif)) : Math.abs(c.dif) < 10 ? Math.abs(c.dif).toFixed(1).replace('.0', '') : Math.round(Math.abs(c.dif)));
  function corre(el, k, de, a, ms = 1100) {
    if (quieto()) { el.textContent = num(k, a); return; } el.textContent = num(k, de); const t0 = performance.now();
    const paso = t => { if (!el.isConnected) return; const x = Math.max(0, Math.min(1, (t - t0) / ms)), f = 1 - Math.pow(1 - x, 3); el.textContent = num(k, de + (a - de) * f); if (x < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso);
  }
  // Causas de un cambio, de la que más pesó a la que menos. Las que no llegan a una décima se juntan.
  function porQue(k, l) {
    if (!l) return ''; const min = enSoles(k) ? .004 : .05, o = l.filter(c => Math.abs(c.d) >= min).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)), ve = o.slice(0, o.length > 7 ? 6 : 7), resto = l.filter(c => !ve.includes(c)).reduce((t, c) => t + c.d, 0);
    if (Math.abs(resto) >= min) ve.push({ n: 'Otros motivos', d: resto });
    return `<ul class="causas">${ve.map(c => `<li><span>${e(c.n)}</span><b class="${('rfdt'.includes(k) ? c.d < 0 : c.d > 0) ? 'sube' : 'baja'}">${dif({ k, dif: c.d })}</b></li>`).join('')}</ul>`;
  }
  function tabla(l, costo, cau) {
    if (!l.length) return '<p class="gris">Ningún indicador cambió.</p>'; const p = l.find(c => c.k === 'p'), gan = p && costo ? p.dif + costo : 0;
    return `<div class="cambios">${l.map((c, i) => `<div class="cambio ${c.bueno ? 'gana' : 'pierde'}"><span>${e(c.n)}</span><b class="num">${dif(c)}</b>
      ${enSoles(c.k) ? '' : `<div class="barra"><i data-w="${i}" style="width:${c.de}%"></i></div>`}<small>${num(c.k, c.de)} a <span data-n="${i}">${num(c.k, c.a)}</span>${c.k === 'p' && Math.abs(gan) > .001 ? `. Pagaste ${M.soles(s, costo)} y ${gan > 0 ? 'ganaste' : 'perdiste'} ${M.soles(s, Math.abs(gan))}` : ''}</small>${cau ? porQue(c.k, cau[c.k]) : ''}</div>`).join('')}</div>`;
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
    const N = M.nivel(s), r = (q => q < 20 ? 'Bajo' : q < 45 ? 'Medio' : q < 70 ? 'Alto' : 'Crítico')(previo ? previo.x.r : s.r), a = M.aprob(s), x = previo && previo.x, D = x ? Object.fromEntries(M.cambios(s, M.foto(s), M.foto(x)).map(c => [c.k, c])) : {}, y = x || s;
    const pre = k => D[k] ? `<b class="pre ${D[k].bueno ? 'sube' : 'baja'}">${dif(D[k])}</b>` : '';
    $('hud').innerHTML = `<div class="cargo"><h2>${e(M.genero(s, N.cargo))}</h2><span>${s.fase !== 'gestion' ? 'Fin del mandato' : innerWidth <= 860 ? M.periodo(s).replace('Primer semestre de', '1.er sem.').replace('Segundo semestre de', '2.º sem.') : M.periodo(s)}</span></div>
      <div class="cifras">${[[y.deuda ? `Debes ${M.soles(s, y.deuda)}` : 'Presupuesto', M.soles(s, y.p), !!y.deuda], ['Aprobación', Math.round(M.aprob(y)) + '%', a < 40], [s.ni === 2 ? 'Congreso' : 'Concejo', Math.round(y.con) + '%', s.con < 25], ['Riesgo legal', r, s.r >= 45]].map(([t, v, mal], i) => `<dl><dt ${!i && mal ? 'class="debes"' : ''}>${t}</dt><dd data-k="${['p', 'a', 'con', 'r'][i]}" class="num ${mal ? 'baja' : ''}"><span>${v}</span>${pre(['p', 'a', 'con', 'r'][i])}</dd></dl>`).join('')}</div>`;
    const T = ['Aprobación', ...N.temas], c = $('capas'), capa = capaVe();
    c.innerHTML = previo ? `<p class="previa">${previo.v === 'duda' || previo.v === 'suerte' ? 'Si sale bien, a' : 'A'}sí quedaría: ${T[previo.tema + 1].toLowerCase()}</p>` : `<button type="button" class="ver" aria-expanded="${capasAbiertas}">${ico('zonas')}Ver: ${T[capa + 1].toLowerCase()}</button>${capasAbiertas ? T.map((t, i) => `<button type="button" aria-pressed="${capa === i - 1}" data-c="${i - 1}">${t}</button>`).join('') : ''}${MAPA.vivo && vista() === 'mapa' && (cine() ? !chico() && (cerca || s.ni === 0) : true) ? `<button type="button" class="todo">${amplio ? 'Volver a la ciudad' : 'Ver todo el mapa'}</button>` : ''}`;
    c.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.classList.contains('todo')) { const v = !amplio || s.ni > 0; amplio = v && !s.ni; cerca = false; hud(); return MAPA.encuadra(900, v, 'pide'); } if (b.dataset.c) capa = +b.dataset.c; capasAbiertas = !b.dataset.c && !capasAbiertas; hud(); pinta(); }));
  }
  // En la sección Servicios el mapa muestra el tema de ese servicio
  const enCalle = () => tab === 'calle' && vista() === 'tab' && GU.on(), capaVe = () => enCalle() ? GU.dimMapa() : capa;
  const vals = () => { const k = previo ? previo.tema : capaVe(); return Object.fromEntries((previo ? previo.x : s).zonas.map(z => [z.id, k < 0 ? z.a : z.q[k]])); };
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
  function sale() { MAPA.calles(null); AM.quita(); VIDA.abre(null); ponVista(''); }
  function lugar(i) {
    if (!s || s.fase !== 'gestion' || ocupado || sinEquipo()) return; const l = publicos()[i], z = M.zest(s, l.z), N = M.nivel(s), an = Math.max(.1, Math.min(1, (z.q[0] + z.q[3] - 30) / 90));
    const orden = z.q.map((q, k) => [q, k]).sort((a, b) => a[0] - b[0]), voz = ([q, k]) => VOCES[k][q < 40 ? 0 : q < 60 ? 1 : 2], pr = s.prob.find(p => p.z === l.z && !p.hecho), ob = s.obras.find(o => o.z === l.z);
    if (!chico()) tab = 'lugares'; ponVista(''); MAPA.elige(''); MAPA.entra(l.pos); VIDA.abre({ pos: l.pos, tipo: l.tipo, animo: an });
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
    relojInc = setTimeout(() => { if (s !== x || s.t !== t || s.fase !== 'gestion' || !s.inc || s.inc.visto) return; if (ocupado || s.jura || !['mapa', 'tab'].includes(vista())) return; s.inc.visto = true; SONIDO.toca('aviso'); refresca(); agenda(); }, 7000);
  }
  function suceso() {
    if (!hayAccidente() || ocupado || sinEquipo() || vista() === 'papel') return; const d = M.defA(s), p = s.inc;
    decidir({ n: d.n, t: M.pon(s, d.t, p), op: d.op, z: p.z, dim: 2, pos: p.pos, lugar: p.lugar, no: d.no, hace: i => M.atiendeAccidente(s, i) });
  }
  // ---------- crisis ----------
  // Salta unos segundos después de volver al mapa, para que sorprenda. Si el jugador cierra el periodo antes, aparece ahí: no se puede esquivar.
  let relojCrisis = 0;
  function esperaCrisis() {
    clearTimeout(relojCrisis); if (!M.tocaCrisis(s)) return; const x = s, t = s.t;
    relojCrisis = setTimeout(() => { if (s !== x || s.t !== t || s.fase !== 'gestion') return; if (ocupado || document.hidden || !['mapa', 'tab'].includes(vista())) return esperaCrisis(); crisis(); }, s.cris.visto ? 600 : 2000 + Math.random() * 3500);
  }
  function crisis(sigue) {
    if (ocupado || !M.tocaCrisis(s, true)) return false; clearTimeout(relojCrisis); const nueva = !s.cris.visto, a = M.foto(s), golpe = M.estalla(s), x = M.crisis(s), y = x.quien; if (nueva) { refresca(); animaHud(M.cambios(s, a, M.foto(s))); } if (x.pos) MAPA.vuela(x.pos); ocupado = true;
    ULTIMOMINUTO.abre({ ...x, cara: y && rasgos(y) }, { golpe: efs(golpe), plata: o => M.soles(s, o[1]), puede: o => o[1] <= s.p, alTerminar: () => { ocupado = false; if (M.falta(s) < 0 && sigue && !s.jaque) return sigue(); sel = 0; regresa(); },
      elige: i => {
        const b = M.foto(s), r = M.enfrenta(s, i); if (!r) return null; const l = M.cambios(s, b, M.foto(s)), malo = r.cau.find(c => !c.ok); refresca(); animaHud(l); setTimeout(() => SONIDO.toca(!r.ok ? 'falla' : r.cau.length ? 'logro' : 'mensaje'), 350);
        return { ok: r.ok, tarde: r.tarde, seguro: !r.cau.length && !r.tarde, html: `<p><b>${e(r.txt)}</b></p>${malo ? `<p class="porque"><b>Por qué falló:</b> ${M.FALLA[malo.k]}. ${CAUSAS.AYUDA[malo.k]}</p>` : ''}${r.cau.length ? `<ul class="pide">${r.cau.map(c => requisito(c, c.ok)).join('')}</ul>` : ''}
          <ul class="efectos">${l.map(c => linea(c.n, dif(c), c.bueno)).join('') || '<li>Ningún indicador cambió.</li>'}</ul>${r.moc ? `<p class="nota mal">Piden sacarte del cargo. Si cierras este periodo con menos de ${M.vaca(s)}% de apoyo, se acabó. Tienes ${Math.round(s.con)}%.</p>` : ''}${r.tapa ? '<p class="nota mal">Esto puede volver en tu próxima campaña.</p>' : ''}` };
      } }); return true;
  }
  function pinta(nuevos) {
    if (!s || !s.zonas) return; const N = M.nivel(s); MAPA.pinta(vals()); MAPA.junto(enCalle() ? GU.enMapa() : null);
    const caso = vista() === 'mapa' && pendientes()[sel], marcada = u => caso && caso.pos && caso.id === u ? ' sel' : '', toca = (u, f) => () => { const i = pendientes().findIndex(c => c.id === u); if (vista() !== 'mapa' || i < 0 || i === sel && (chico() || cerca)) return f(); if (chico()) { sel = i; agenda(); } else mira(i); };
    if (previo) MAPA.marca(previo.pos ? [{ pos: previo.pos, clase: 'prob' + (previo.marcha ? ' marcha' : ''), html: `<span>${ico(N.iconos[previo.dim])}</span>${previo.marcha ? ESCENAS.grupo() : ''}`, titulo: previo.n }] : []); else if (enCalle()) MAPA.marca([]); else MAPA.marca([...s.obras.map(o => ({ pos: o.pos, clase: o.lista ? 'lista' : 'obra', html: `<span>${ico(o.lista ? 'ok' : 'grua')}</span>${o.lista ? '' : `<em class="pct">${M.avance(o).p}%</em>`}`, titulo: `${o.n}, ${o.lugar}${o.lista ? ' (terminada)' : ` (${M.avance(o).p}% de avance)`}`, toca: () => zona(o.z) })),
      ...s.prob.filter(p => !p.hecho).map(p => ({ pos: p.pos, clase: 'prob' + (p.g ? ' marcha' : '') + (nuevos ? ' nuevo' : '') + marcada(p.uid), html: `<span>${ico(N.iconos[p.dim])}</span>${p.g ? ESCENAS.grupo() : ''}`, titulo: `${M.defP(s, p).n}, ${p.lugar}`, toca: toca(p.uid, () => problema(p.uid)) })),
      ...(hayAccidente() ? [{ pos: s.inc.pos, clase: 'prob choque' + marcada('inc'), html: `<span>${ico('choque')}</span>`, titulo: `${M.defA(s).n}, ${s.inc.lugar}`, toca: toca('inc', suceso) }] : []),
      ...publicos().map((l, i) => ({ pos: l.pos, clase: 'lug', centro: true, html: `<span>${ico(TIPO[l.tipo][0])}</span>`, titulo: `Visitar ${l.n}`, toca: () => lugar(i) }))]);
    pintaCuadras(); AM.pinta(); MAPA.vias(s.obras); VIDA.estado(Object.fromEntries(s.zonas.map(z => [z.id, z]))); VIDA.accidente(hayAccidente() ? { pos: s.inc.pos, moto: M.defA(s).moto } : null); transforma(N);
  }
  // Cada zona se ve según cómo está. Si alguna cambió de nivel, se avisa sobre su nombre en el mapa.
  function transforma(N) {
    const l = TRANSFORMA.estado(N.fuente, Object.fromEntries(s.zonas.map(z => [z.id, M.calidad(s, z)])), '-' + s.seed + '-' + s.ni); if (!l.length) return;
    setTimeout(() => { if (s && MAPA.cual === N.fuente) for (const c of l) MAPA.salta(c.z, c.a > c.de ? `Ahora es ${TRANSFORMA.NOMBRE[c.a].toLowerCase()}` : `Bajó a ${TRANSFORMA.NOMBRE[c.a].toLowerCase()}`, c.a > c.de); }, 700);
  }
  function comoSeVe(z) { const x = TRANSFORMA.explica(M.calidad(s, z)); return `<p class="nota aspecto n${x.n}"><b>Se ve: ${x.t.toLowerCase()}.</b> ${x.sig ? `Sube ${x.sig.falta} ${x.sig.falta === 1 ? 'punto' : 'puntos'} en promedio para que sea ${x.sig.t.toLowerCase()}.` : 'Es el nivel más alto. Mantenla así.'}</p>`; }
  // Calles de tierra, en obra y pavimentadas. Mientras se elige, también las demás cuadras de esa zona.
  function pintaCuadras() {
    const N = M.nivel(s); if (N.id !== 'distrito' || !CALLES.redes[N.fuente]) return MAPA.cuadras([]); const E = CALLES.estados(s), R = CALLES.arma(N.fuente), l = [];
    for (const i in E) { const o = R.cu[i], e = E[i]; if (e !== 'b' && e !== 'h' || plan && o.z === plan.z) l.push({ id: o.id, l: o.l, e, z: o.z }); } MAPA.cuadras(l);
  }
  // Las obras que se trazan en el mapa viven en amano.js y usan estas piezas de la pantalla
  const AM = AMANO({ mantener: (o, c) => mantener(o, c), plazoObra, paraObra, alcanzaObra, M, e, ico, cuenta, panel, pon, sale, vista, ponVista, margen, pinta: () => pinta(), pintaCuadras: () => pintaCuadras(), guarda, anima: l => { hud(); guarda(); animaHud(l); }, regresa: () => regresa(), get s() { return s; }, get ocupado() { return ocupado; }, set ocupado(v) { ocupado = v; },
    envia: (z, o, m) => { if (m.vota) return votacion(z, o, m); const a = M.foto(s), r = M.construye(s, z, o, m.id); sale(); if (r) { MAPA.vuela(o.pos); tirada(o.n, r, regresa, a); } } });
  // Logros y puntajes, en logros-ui.js. Al cerrar esa pantalla vuelven a correr los relojes que se frenaron mientras estaba abierta.
  const LG = LOGROSUI({ M, e, P, get s() { return s; }, get ocupado() { return ocupado; }, set ocupado(v) { ocupado = v; }, alCerrar: () => { if (s && s.fase === 'gestion' && !s.jura && ['mapa', 'tab'].includes(vista())) { esperaAccidente(); esperaCrisis(); } } }), puntosDe = x => { const p = LOGROS.puntaje(x); return p ? LG.puntos(p.total) : ''; };
  // La cuenta de Google, en cuenta-ui.js. Si llega una partida de otro equipo y estás en el inicio, se vuelve a dibujar.
  const CU = CUENTAUI({ M, e, ico, get s() { return s; }, get ocupado() { return ocupado; }, set ocupado(v) { ocupado = v; }, abierta: () => s && s.fase !== 'promesa' ? ranura() : '', llega: () => { LG.relee(); if (!s) { const y = panel.scrollTop; inicio(); panel.scrollTop = y; } }, alCerrar: () => LG.sigue() });
  // La gestión detallada vive en gestion-ui.js y usa estas piezas
  const GU = GESTIONUI({ M, e, ico, cuenta, efs, pon, panel, hud, guarda, animaHud, quien: y => quien(y), capac: y => capac(y), virtud: (y, i) => virtud(y, i), refresca: () => refresca(), sale: () => sale(), agenda: () => agenda(), regresa: () => regresa(), decidir: D => decidir(D), llano: l => llano(l), hemiciclo: v => hemiciclo(v), leyenda: v => leyenda(v), bancas: (v, t) => bancas(v, t).replace(/Explicar la obra en/g, 'Explicar tu decisión en').replace(/veeduría de la obra/g, 'veeduría de tus gastos').replace(/, la obra termina [^<,]* después/g, ''), cuentaVotos: (...a) => cuentaVotos(...a), get s() { return s; }, get ocupado() { return ocupado; } });
  const trazada = o => M.tipoMano(o), otraVez = (z, o) => o.cu ? pavimentar(z, o.cu) : o.luz ? AM.luz(z, o.luz) : AM.tubo(z, o.tubo);
  function refresca(n) { hud(); pinta(n); guarda(); }

  // ---------- inicio ----------
  // El nombre sale en la cédula, así que es obligatorio: al menos dos letras
  const errorNombre = () => { const n = cuadro.nombre.trim(); return !n ? 'Escribe tu nombre para empezar.' : (n.match(/\p{L}/gu) || []).length < 2 ? 'Escribe un nombre con al menos dos letras.' : ''; };
  function avisaNombre(t) { $('falta-nombre').textContent = t; $('nombre').setAttribute('aria-invalid', !!t); }
  function nombreListo() { const t = errorNombre(); avisaNombre(t); if (t) { $('nombre').focus({ preventScroll: true }); $('nombre').scrollIntoView({ block: 'center' }); } return !t; }
  // Los distritos se eligen en el mapa de Lima, por sector o escribiendo el nombre. El Cercado aparece, pero no tiene alcalde propio.
  const CERCADO = 'Lima', SECTORES = C.NIVELES[1].zonas, sinTilde = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const porNombre = n => C.DISTRITOS.find(d => d.corto === n), sectorDe = d => SECTORES.find(z => z.m.includes(d.corto)).id, SIGLAS = { sjl: 'sjl', ves: 'ves', sjm: 'sjm', vmt: 'vmt', smp: 'smp' };
  let sector = '';
  const eligeDistrito = () => `<label class="campo" for="busca">Buscar<input id="busca" type="search" autocomplete="off" placeholder="Por ejemplo, Ate o Chosica"></label>
    <div class="elige"><svg id="mapita" viewBox="0 0 100 170" role="img" aria-label="Mapa de los distritos de Lima"></svg>
    <div><div class="sectores" role="group" aria-label="Sector">${SECTORES.map(z => `<button type="button" data-s="${z.id}">${z.n}</button>`).join('')}</div></div></div>
    <div class="distritos" id="opciones" role="group" aria-label="Distrito"></div>`;
  function activaDistritos() {
    const busca = $('busca'), mapita = $('mapita'); sector = sectorDe(elegido());
    const lista = () => {
      const q = sinTilde(busca.value), va = d => sinTilde(`${d.corto} ${d.alias || ''} ${SIGLAS[d.fuente] || ''}`).split(/[\s()]+/).some((_, i, a) => a.slice(i).join(' ').startsWith(q));
      const ds = q ? C.DISTRITOS.filter(va) : SECTORES.find(z => z.id === sector).m.map(porNombre).filter(Boolean), cerc = q ? ['cercado de lima', 'lima'].some(x => x.startsWith(q)) : sector === 'centro';
      $('opciones').innerHTML = ds.map(d => `<button type="button" data-d="${d.fuente}" aria-pressed="${d.fuente === cuadro.dist}">${e(d.alias || d.corto)}</button>`).join('') + (cerc ? '<button type="button" class="cercado" data-d="">Cercado de Lima</button>' : '') || '<p class="gris">No hay un distrito de Lima con ese nombre.</p>';
      panel.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', !q && b.dataset.s === sector));
      mapita.querySelectorAll('path').forEach(p => p.setAttribute('class', p.dataset.n === elegido().corto ? 'ya' : !q && SECTORES.find(z => z.id === sector).m.includes(p.dataset.n) ? 'sector' : ''));
    };
    const elige = d => {
      if (ocupado) return;
      if (!d) { $('resena').textContent = 'El Cercado no tiene alcalde propio: lo gobierna el alcalde de Lima Metropolitana, que es tu siguiente cargo. Empieza por otro distrito.'; return; }
      cuadro.dist = d.fuente; $('resena').textContent = d.t; panel.querySelector('.escalera span').textContent = 'Alcaldía de ' + d.corto; lista(); fondo();
    };
    busca.addEventListener('input', lista);
    panel.querySelector('.sectores').addEventListener('click', x => { const b = x.target.closest('[data-s]'); if (b) { sector = b.dataset.s; busca.value = ''; lista(); } });
    $('opciones').addEventListener('click', x => { const b = x.target.closest('[data-d]'); if (!b) return; const d = C.DISTRITOS.find(y => y.fuente === b.dataset.d); if (d) sector = sectorDe(d); elige(d); });
    mapita.addEventListener('click', x => { const n = x.target.dataset.n; if (!n) return; const d = porNombre(n); if (!d && n !== CERCADO) return; busca.value = ''; sector = d ? sectorDe(d) : 'centro'; lista(); elige(d); });
    lista();
    // Si el mapita no carga, quedan los sectores y el buscador
    MAPA.lee('datos/lima.json').then(fs => {
      const an = f => f.geometry.type === 'Polygon' ? f.geometry.coordinates : f.geometry.coordinates.flat(), ps = fs.flatMap(an).flat(), k = Math.cos(12 * Math.PI / 180), xs = ps.map(p => p[0] * k), ys = ps.map(p => -p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), u = 100 / (Math.max(...xs) - x0);
      mapita.setAttribute('viewBox', `-1 -1 102 ${((Math.max(...ys) - y0) * u + 2).toFixed(1)}`);
      mapita.innerHTML = fs.map(f => `<path data-n="${e(f.properties.n)}" d="${an(f).map(a => 'M' + a.map(p => `${((p[0] * k - x0) * u).toFixed(1)} ${((-p[1] - y0) * u).toFixed(1)}`).join('L') + 'Z').join('')}"><title>${e(f.properties.n === CERCADO ? 'Cercado de Lima' : f.properties.n)}</title></path>`).join(''); lista();
    }).catch(x => { console.warn(x); mapita.remove(); });
  }
  function inicio() {
    $('juego').classList.add('inicio'); const g = carga(), gd = carga(CLAVE_D), gp = LOCAL ? carga(PRUEBA) : null;
    pon(`<h1>GobiernaPe</h1><p class="lema">De alcalde a presidente</p>
      <div class="escalera">${['Alcaldía de ' + elegido().corto, 'Lima Metropolitana', 'Presidenciales (Perú)'].map((x, i) => `<span class="${i ? '' : 'ya'}">${x}</span>`).join('')}</div>
      ${g && g.fase !== 'fin' ? `<button class="btn sec" data-a="sigue">Continuar como ${e(M.genero(g, M.nivel(g).cargo))}</button>` : ''}
      ${gd && gd.fase !== 'fin' ? `<button class="btn sec" data-a="sigued">Continuar la gestión detallada<small>${e(M.genero(gd, M.nivel(gd).cargo))}${gd.fase === 'gestion' ? ', ' + M.periodo(gd).toLowerCase() : ''}</small></button>` : ''}
      ${CU.boton()}${LG.boton()}
      <h3>Cómo quieres jugar</h3><div class="perfiles modos" role="group" aria-label="Modo de juego">${[['rapida', 'Carrera rápida', 'Pocas decisiones grandes. De alcalde a presidente en una sentada.'], ['detallada', 'Gestión detallada', 'Mes a mes en los tres cargos: presupuesto del año, obras por etapas, servicios por zona, alcaldes, ministros y Congreso.']].map(([k, n, d]) => `<button type="button" data-m="${k}" aria-pressed="${cuadro.modo === k}"><b>${n}</b>${d}</button>`).join('')}</div>
      ${LOCAL ? `<div class="prueba"><b>Solo en tu computadora</b>${gp && gp.fase !== 'fin' ? `<button class="btn sec" data-a="sigueprueba">Seguir la prueba como ${e(M.genero(gp, M.nivel(gp).cargo))}</button>` : ''}<div class="dos"><button class="btn sec" data-a="prueba" data-v="2">Probar la presidencia</button><button class="btn sec" data-a="prueba" data-v="1">Probar la alcaldía de Lima</button></div><small>Empieza de cero en ese cargo. Tu partida guardada no cambia.</small></div>` : ''}
      <h3>Elige tu distrito</h3>${eligeDistrito()}<p id="resena">${e(elegido().t)}</p>
      <label class="campo" for="nombre">Tu nombre<input id="nombre" maxlength="22" autocomplete="off" placeholder="Como saldrá en la cédula" value="${e(cuadro.nombre)}" aria-describedby="falta-nombre"><small id="falta-nombre" role="alert"></small></label>
      <div class="perfiles" role="group" aria-label="Perfil">${C.PERFILES.map(p => `<button type="button" data-p="${p.id}" aria-pressed="${p.id === cuadro.perfil}"><b>${p.n}</b>${p.t}</button>`).join('')}</div>
      <div class="pie"><button class="btn" data-a="ya">Empezar campaña</button></div><p class="creditos">${$('credito').innerHTML}</p>`, {
      cuenta: () => CU.abre(), logros: () => LG.abre(), ranking: () => LG.ranking(), prueba: v => prueba(+v), sigueprueba: () => { s = gp; $('juego').classList.remove('inicio'); entra(); },
      sigued: () => { s = gd; $('juego').classList.remove('inicio'); entra(); },
      sigue: () => { s = g; $('juego').classList.remove('inicio'); entra(); },
      ya: async () => { if (!nombreListo()) return; const N = elegido(); ocupado = true; const ok = await traeDistrito(N); ocupado = false; if (!ok) return sinMapa(N); s = M.nuevo({ dist: N.fuente, nombre: cuadro.nombre.trim().replace(/\s+/g, ' '), perfil: cuadro.perfil, modo: cuadro.modo, seed: Date.now() % 2147483647 }); promesa(); }
    });
    activaDistritos();
    $('nombre').addEventListener('input', x => { cuadro.nombre = x.target.value; if ($('falta-nombre').textContent && !errorNombre()) avisaNombre(''); });
    $('nombre').addEventListener('keydown', x => { if (x.key === 'Enter' && !x.isComposing) panel.querySelector('[data-a=ya]').click(); });
    panel.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { cuadro.modo = b.dataset.m; panel.querySelectorAll('[data-m]').forEach(c => c.setAttribute('aria-pressed', c === b)); }));
    panel.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { cuadro.perfil = b.dataset.p; panel.querySelectorAll('[data-p]').forEach(c => c.setAttribute('aria-pressed', c === b)); }));
  }
  // Entra directo a un cargo superior, como si acabaras de ganar la elección con 57%
  async function prueba(ni) {
    if (ocupado) return; const N = elegido(); ocupado = true; const ok = await traeDistrito(N); ocupado = false; if (!ok) return sinMapa(N);
    const x = M.nuevo({ dist: N.fuente, nombre: cuadro.nombre.trim().replace(/\s+/g, ' ') || 'Prueba', perfil: cuadro.perfil, seed: Date.now() % 2147483647 }); x.prueba = true;
    M.empieza(x, 0); x.ni = ni - 1; x.tray = [{ aprob: 55 }]; M.campana(x); M.prometeCampana(x, 0); x.tray = []; x.elec = { gana: true, t: 57 }; M.trasEleccion(x);
    s = x; $('juego').classList.remove('inicio'); entra(true);
  }
  const promesas = () => s.opProm.map((p, i) => `<button class="op" data-a="op" data-v="${i}"><b>Mejorar ${e(p.n)}</b><span class="num">${p.meta}</span><span class="ef gris">Debe llegar a ${p.meta} de 100 antes de que termine tu mandato.</span></button>`).join('');
  function promesa() {
    pon(`<h2>¿Qué prometes en campaña, ${e(s.nombre)}?</h2><p>Si cumples, tu reputación sube para la siguiente elección. Si no, te lo recordarán.</p><div class="lista">${promesas()}</div>`,
      { op: i => { M.empieza(s, +i); $('juego').classList.remove('inicio'); entra(true); } });
  }
  async function entra(n) {
    if (s.fase === 'promesa') return promesa();
    if (s.ni === 0 && !await traeDistrito(M.nivel(s))) return sinMapa(M.nivel(s));
    capa = -1; tab = 'agenda'; sel = 0; ponVista(''); hud(); pantalla(); margen();
    if (s.fase === 'gestion' && s.jura) CEREMONIA.abre(s, () => { s.jura = false; refresca(true); agenda(); MAPA.encuadra(1600); });
    if (s.fase !== 'eleccion') try { await MAPA.abre(M.nivel(s)); } catch (x) { console.warn(x); }
    refresca(n); margen(); amplio = false; MAPA.encuadra(undefined, false, 'fija'); hud();
  }
  function pantalla() { ({ gestion: agenda, balance, campana, debate, eleccion: urna, fin: final })[s.fase](); }

  // ---------- gestión ----------
  // Obras iniciadas en este periodo, sumando todas las zonas
  function cupo() {
    const T = M.topeObras(s), u = T - s.libres;
    return `<div class="cupo"><span>Obras iniciadas ${M.mt(s) === 6 ? 'este semestre' : M.mt(s) === 12 ? 'este año' : 'este mes'}</span><b>${u} de ${T}</b><div aria-hidden="true">${Array.from({ length: T }, (_, i) => `<i class="${i < u ? 'si' : ''}"></i>`).join('')}</div></div>`;
  }
  // ---------- ejecución de obras y revocatoria ----------
  const medidaEj = () => { if (GU.on()) return GU.medida(); const x = M.ejecucion(s), mal = x < M.EJ_MIN; return `<div class="ejec"><span>Dinero para obras ya ejecutado</span><b class="num ${mal ? 'baja' : 'sube'}">${x}%</b><div class="barra"><i style="width:${x}%;background:${mal ? 'var(--rojo)' : 'var(--bien)'}"></i><u style="left:${M.EJ_MIN}%"></u></div><small>${mal ? `Si cierras con menos de ${M.EJ_MIN}%, ${s.t ? 'pierdes aprobación y apoyo político' : 'te advertirán. Desde el próximo periodo te costará apoyo'}.` : `El mínimo es ${M.EJ_MIN}%.`}</small></div>`; };
  const cuandoVotan = () => M.mt(s) === 1 && M.GD.on(s) && M.fases(s)[2] > s.t ? `Se vota en ${M.periodo(s, M.fases(s)[2]).toLowerCase()}` : 'Se vota al cerrar este periodo';
  const filaRev = () => {
    const R = s.rev, act = R && (R.fase === 'firmas' || R.fase === 'consulta');
    return act ? `<button class="fila accidente" data-a="revocatoria"><span class="ico" style="background:var(--rojo)">${ico('voto')}</span><span><b>${R.fase === 'firmas' ? 'Juntan firmas para revocarte' : 'Consulta de revocatoria'}</b><small>${R.fase === 'firmas' ? `Si cierras hoy: ${M.firmas(s)}% de ${M.FIRMAS}% necesario` : cuandoVotan()}</small></span></button>` : '';
  };
  const siNo = (a, b) => `<div class="voto"><div><b>Sí, que se vaya</b><div class="barra"><i style="width:${a}%;background:var(--rojo)"></i></div><span class="num">${a}%</span></div><div><b>No, que siga</b><div class="barra"><i style="width:${b}%;background:var(--bien)"></i></div><span class="num">${b}%</span></div></div>`;
  function revocatoria() {
    const R = s.rev; if (ocupado || s.fase !== 'gestion' || !R) return; sale(); MAPA.elige(''); const ej = M.ejecucion(s), a = Math.round(M.aprob(s)), f = M.firmas(s), v = Math.round(M.votoSi(s));
    const causas = `<h3>Lo que mueve a los vecinos</h3><div class="lista">${[[`Ejecución de obras: ${ej}%`, ej < M.EJ_MIN, `llega a ${M.EJ_MIN}%`], [`Aprobación: ${a}%`, a < 45, 'llega a 45%'], ...(s.r > 45 ? [['Riesgo legal alto', true, 'bájalo']] : [])].map(([t, m, q]) => `<p class="nota ${m ? 'mal' : ''}">${t}${m ? `. Para calmarlos, ${q}` : ''}.</p>`).join('')}</div>`;
    pon(`<button class="volver" data-a="v">Volver</button><h2>${R.fase === 'firmas' ? 'Quieren revocarte' : 'Consulta de revocatoria'}</h2>
      ${R.fase === 'firmas' ? `<p>Si juntan firmas del ${M.FIRMAS}% de los electores, habrá consulta. Se cuentan ${M.fases(s)[1] > s.t ? `en ${M.periodo(s, M.fases(s)[1]).toLowerCase()}` : 'al cerrar este periodo'}.</p><div class="ejec"><span>Firmas si cerraras hoy</span><b class="num ${f >= M.FIRMAS ? 'baja' : 'sube'}">${f}%</b><div class="barra"><i style="width:${f}%;background:${f >= M.FIRMAS ? 'var(--rojo)' : 'var(--bien)'}"></i><u style="left:${M.FIRMAS}%"></u></div><small>${f >= M.FIRMAS ? 'Alcanzan para convocar la consulta.' : 'No alcanzan. La ley solo permite un intento por mandato.'}</small></div>${causas}<p>Empieza obras y atiende problemas antes de cerrar.</p>`
        : `<p>${cuandoVotan()}. Si gana el Sí, dejas el cargo y te reemplaza tu primer regidor.</p>${siNo(v, 100 - v)}<p class="chico gris">Es la encuesta de hoy. El resultado puede moverse hasta 3 puntos.</p>${R.hizo ? '<p class="nota">Ya hiciste tu campaña por el No.</p>' : `<h3>Tu campaña por el No</h3><div class="lista">${M.DEFENSA.map((o, i) => opcion(o, i, 0, true)).join('')}</div>`}${causas}`}`,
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
  // ---------- tu equipo ----------
  const sinEquipo = () => s && s.fase === 'gestion' && !s.jura && M.falta(s) >= 0;
  // El dibujo sale del nombre, así cada persona se ve siempre igual
  const rasgos = y => { const h = [...y.n].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), q = (l, d) => l[Math.floor(h / d) % l.length]; return { mujer: y.gen === 'm', piel: q(['#c98a5e', '#a86b43', '#e0b08a', '#8a5636'], 1), pelo: q(['#1f1512', '#3b2a20', '#5a5048', '#2a1a16'], 5), traje: q(['#0b7f95', '#7a4a8c', '#0d7a5f', '#8a5a1c', '#22405c'], 23) }; };
  const cara = y => `<svg class="cara" viewBox="-86 146 172 172" aria-hidden="true">${CEREMONIA.persona(rasgos(y))}</svg>`;
  const capac = y => { const [a, b] = M.rango(y); return `<div class="capac"><span>Capacidad</span><b class="num">${a === b ? a : `${a} a ${b}`}</b><div class="barra"><i style="margin-left:${a === b ? 0 : a}%;width:${a === b ? a : b - a}%;background:${a === b ? MAPA.color(a) : 'var(--mar)'}"></i></div></div>`; };
  const quien = y => `<span class="quien">${cara(y)}<span><b>${e(y.n)}</b><small>${e(M.nomT(s, y))}</small></span></span>`;
  const virtud = (y, i) => `<p class="nota">${e(M.texto(s, GERENTES.VIRTUDES[y.vir].n, i, y))}.</p>`;
  // Se elige uno por servicio al empezar cada mandato, y otra vez si despides a alguien
  function equipo() {
    const i = M.falta(s), l = M.candidatos(s, i), E = M.equipoDe(s), van = E.filter(Boolean).length; guarda(); sale(); MAPA.elige('');
    pon(`<div><small class="gris">Tu equipo: ${van + 1} de ${E.length}</small><h2>¿Quién dirige ${e(M.areaN(s, i))}?</h2><p>De su capacidad depende que muchas decisiones salgan bien. Sus defectos se descubren con el tiempo.</p></div>
      <div class="lista">${l.map((y, j) => `<button class="op candidato" data-a="n" data-v="${j}">${quien(y)}${capac(y)}<span class="ef">${e(M.texto(s, GERENTES.TIPOS[j].t, i, y))}</span>${virtud(y, i)}${GERENTES.TIPOS[j].fx ? `<span class="ef">Al nombrarlo: ${efs(M.resumen(s, GERENTES.TIPOS[j].fx, 0))}</span>`.replace('nombrarlo', y.gen === 'm' ? 'nombrarla' : 'nombrarlo') : ''}</button>`).join('')}</div>`, { n: j => { const a = M.foto(s), y = M.nombra(s, i, +j); if (!y) return; SONIDO.toca('mensaje'); const c = M.cambios(s, a, M.foto(s)); refresca(); animaHud(c); if (M.falta(s) < 0 && !s.t) tab = 'agenda'; agenda(); } });
  }
  function tabEquipo(turno) {
    const N = M.nivel(s), g = s.tope.reduce((a, x) => a + M.R.costoPlan[x], 0), m = M.mt(s), G = GERENTES, fijo = M.fijo(s), libre = (s.ing - g) * m - fijo;
    return `${GU.on() ? GU.cabezaEquipo() : ''}<p>Cada servicio depende de quién lo dirige y de cuánto gastas.</p>${s.ger.map((y, i) => { const T = s.tope[i], D = y.def && y.sabe && G.DEFECTOS[y.def]; return `<section class="area"><h3>${e(N.planes[i][0])}</h3>
      ${quien(y)}${capac(y)}${virtud(y, i)}${D ? `<p class="nota mal">${e(M.texto(s, D.n, i, y))}.</p>` : y.sabe ? '<p class="nota">Sin defectos conocidos.</p>' : '<p class="nota duda">Todavía no conoces sus defectos.</p>'}
      <div class="acciones">${y.sabe ? '' : `<button class="btn sec" data-a="informe" data-v="${i}" ${s.p < G.INFORME ? 'disabled' : ''}>Pedir informe<small>${M.soles(s, G.INFORME)}</small></button>`}<button class="btn sec" data-a="cambia" data-v="${i}" ${s.p < G.SALIDA || y.t === s.t ? 'disabled' : ''}>Cambiar<small>${y.t === s.t ? `Desde el próximo ${turno}` : M.soles(s, G.SALIDA) + (y.b != null ? ' y apoyo' : '')}</small></button></div>
      <div class="plan" role="group" aria-label="Gasto en ${e(N.planes[i][0])}">${['Mínimo', 'Normal', 'Fuerte'].map((t, j) => `<button data-a="plan" data-v="${i}${j}" aria-pressed="${s.plan[i] === j}">${t}<small>${M.soles(s, M.R.costoPlan[j] * m)}</small></button>`).join('')}</div>${s.plan[i] < T ? `<p class="chico gris">Bajará el próximo ${turno}. Este ya está pagado.</p>` : ''}${GU.on() ? GU.delega(i) : ''}</section>`; }).join('')}
      ${GU.on() ? '<p class="chico gris">Cambiar el gasto a mitad de año mueve dinero desde o hacia obras y cuenta como un cambio de presupuesto.</p>' : ''}<p>Entran ${GU.on() ? 'en promedio ' : ''}${M.soles(s, s.ing * m)} y gastas ${M.soles(s, g * m)} por ${turno}. ${fijo ? `Mantener tus obras cuesta ${M.soles(s, fijo)}. ` : ''}Te ${libre >= 0 ? 'quedan' : 'faltan'} <b>${M.soles(s, Math.abs(libre))}</b> ${libre >= 0 ? 'para obras y problemas' : `cada ${turno}`}.</p>`;
  }
  function informe(i) {
    const y = M.informe(s, +i); if (!y) return; const D = y.def && GERENTES.DEFECTOS[y.def]; SONIDO.toca(D ? 'aviso' : 'logro'); refresca();
    pon(`<h2>Informe sobre ${e(y.n)}</h2>${capac(y)}<p>${D ? e(M.texto(s, D.av, +i, y)) : `Revisaste ${e(M.areaN(s, +i))} de arriba abajo. No esconde nada.`}</p><div class="pie"><button class="btn" data-a="s">Volver al equipo</button></div>`, { s: agenda });
  }
  function cambia(i) {
    const y = M.jefe(s, +i); pon(`<h2>¿Cambiar a ${e(y.n)}?</h2><p>Pagas ${M.soles(s, GERENTES.SALIDA)} de liquidación y eliges a otra persona.${y.b != null ? ' Su bancada lo va a tomar mal: pierdes apoyo.' : ''}</p><div class="pie"><button class="btn" data-a="si">Sí, cambiar</button><button class="btn sec" data-a="no">No, que siga</button></div>`,
      { no: agenda, si: () => { const a = M.foto(s); if (!M.despide(s, +i)) return agenda(); const l = M.cambios(s, a, M.foto(s)); refresca(); animaHud(l); equipo(); } });
  }
  // ---------- ingresos ----------
  const cierres = n => n === 1 ? 'al próximo cierre' : `en ${n} cierres`;
  // La deuda: qué pasa mientras debes y cómo salir
  function cajaDeuda(turno) {
    if (!s.deuda) return ''; const q = M.topeMora(s) - s.mora, x = Math.min(s.p, s.deuda);
    return `<section class="deuda"><h3>Debes ${M.soles(s, s.deuda)}</h3><p>Tus obras están paralizadas y no puedes empezar otras. Si sigues con deuda, quiebras ${cierres(q)} y dejas el cargo.</p>
      <button class="btn" data-a="paga" ${x > 0 ? '' : 'disabled'}>${x > 0 ? x < s.deuda ? `Pagar ${M.soles(s, x)}` : 'Pagar toda la deuda' : 'No tienes dinero para pagar'}</button>
      <button class="btn sec" data-a="plazo" ${s.plazo ? 'disabled' : ''}>Pedir más tiempo<small>${s.plazo ? 'Ya lo pediste en este mandato' : `La cuenta de cierres vuelve a empezar. Deuda +${QUIEBRA.RECARGO * 100}%, ${llano(M.resumen(s, QUIEBRA.PLAZO, 0))}`}</small></button></section>`;
  }
  // A este ritmo, ¿para cuánto alcanza?
  function ritmoTxt(turno) {
    const x = M.alcance(s), quedan = M.turnos(s) - s.t; if (s.deuda || x.n < 1) return ''; const w = turno === 'mes' ? 'meses' : turno + 's';
    return x.n >= quedan ? `<p class="nota">A este ritmo, el dinero te alcanza hasta el final del mandato.</p>` : `<p class="nota mal">A este ritmo, el dinero te alcanza para ${x.n === 1 ? `este ${turno} y nada más` : `${x.n} ${w}, contando este`}.${x.obliga ? ' Entre servicios y obras por mantener, sale más de lo que entra.' : ''}</p>`;
  }
  // Lo que costará todos los periodos una obra que todavía no empiezas
  const mantener = (o, c) => { const v = M.fijoObra(s, { ...o, c, v: 100 }); return `Al terminarla, mantenerla cuesta ${M.soles(s, v)} por ${NOTURNO()}`; };
  function tabIngresos(turno) {
    const F = M.fuentes(s), m = M.mt(s), G = M.gestiones(s), T = M.topeGes(s), tot = M.entra(s), mt = M.metas(s), fin = M.alCerrar(s), fijo = M.fijo(s), max = Math.max(...F.map(f => Math.abs(f.v)));
    const da = x => { const k = c => Math.max(0, ...x.op.map(o => +((o[3].match(c) || [])[1] || 0))), a = k(/\$\+([\d.]+)/), b = k(/i\+([\d.]+)/); return 'Hasta ' + [a ? `+${M.soles(s, a)} ahora` : '', b ? `+${M.soles(s, b)} al mes` : ''].filter(Boolean).join(' o '); };
    const fila = (n, v, k = '') => `<li><span>${n}</span><b class="${k}">${v}</b></li>`, puesta = (x, w) => x.libre ? da(x.x) : w === 99 ? 'Ya la usaste en este mandato' : w ? w === 1 ? `Disponible el próximo ${turno}` : `Disponible en ${w} ${turno === 'mes' ? 'meses' : turno + 's'}` : GU.oculta() ? 'Ya usaste tus reuniones de este mes' : `Ya hiciste ${T} ${T === 1 ? 'gestión' : 'gestiones'}. Vuelve el próximo ${turno}`;
    return `<ul class="efectos">${fila(`Ya cobraste este ${turno}`, '+' + M.soles(s, s.cob.t), 'sube')}${fila('Falta cobrar', '+' + M.soles(s, M.porCobrar(s)), 'sube')}${fila('Servicios por pagar', M.soles(s, -M.servicios(s)), 'baja')}${fijo ? fila(`Mantener tus obras (${s.obras.filter(o => o.lista && M.fijoObra(s, o)).length})`, M.soles(s, -fijo), 'baja') : ''}${GU.on() && M.GD.pagos(s) ? fila('Avance de obras por pagar', M.soles(s, -M.GD.pagos(s)), 'baja') : ''}${s.deuda ? fila('Lo que debes', M.soles(s, -s.deuda), 'baja') : ''}${fila(fin < s.deuda ? 'Si cierras hoy, quedas debiendo' : 'Si cierras hoy, te queda', M.soles(s, Math.abs(fin - s.deuda)), fin < s.deuda ? 'baja' : '')}</ul>
      ${cajaDeuda(turno)}${ritmoTxt(turno)}
      <p class="chico gris">Cada pendiente que resuelves te toma unas semanas, y en ese tiempo sigue entrando dinero.</p>
      <h3>Conseguir más dinero</h3><div class="cupo"><span>Gestiones este ${turno}</span><b>${s.ges} de ${T}</b><div aria-hidden="true">${Array.from({ length: T }, (_, i) => `<i class="${i < s.ges ? 'si' : ''}"></i>`).join('')}</div></div>
      <div class="lista">${G.map(y => `<button class="fila" data-a="gestion" data-v="${y.x.id}" ${y.libre ? '' : 'disabled'}><span class="ico" style="background:${y.libre ? 'var(--bien)' : 'var(--suave)'}">${ico('moneda')}</span><span><b>${e(y.x.n)}</b><small>${puesta(y, y.espera)}</small></span></button>`).join('')}</div>
      ${mt.length ? `<h3>Premios del Ministerio de Economía</h3><p>El Programa de Incentivos paga ${M.soles(s, mt[0].premio)} por cada meta que cumplas al cerrar el ${turno}.</p><ul class="pide">${mt.map(x => `<li class="${x.ok ? 'si' : 'no'}"><i aria-label="${x.ok ? 'Cumplida' : 'Falta'}">${x.ok ? '✓' : '✗'}</i><span>${e(x.n)}: <b>${e(x.hay)}</b></span></li>`).join('')}</ul>` : ''}
      <h3>De dónde sale tu dinero</h3><p>Entran ${M.soles(s, tot)} ${GU.on() ? 'este mes. ' + (s.ni === 2 ? 'La renta anual se paga entre marzo y abril: son los meses fuertes' : 'Los impuestos se pagan en cuotas: febrero, mayo, agosto y noviembre son los meses fuertes') : `por ${turno}`}.</p><div class="lista fuentes">${F.map(f => `<div class="fuente"><b>${e(f.n)}</b><span class="num ${f.v < 0 ? 'baja' : ''}">${M.soles(s, f.v * m)}</span><div class="barra"><i style="width:${Math.abs(f.v) / max * 100}%;background:${f.v < 0 ? 'var(--rojo)' : 'var(--bien)'}"></i></div><small>${e(f.t)}</small></div>`).join('')}</div>`;
  }
  function gestion(id) {
    if (s.fase !== 'gestion' || ocupado || sinEquipo()) return; const y = M.gestiones(s).find(y => y.x.id === id); if (!y || !y.libre) return;
    decidir({ n: y.x.n, t: y.x.t, op: y.x.op, z: null, dim: 0, pol: true, hace: i => M.gestiona(s, id, i) });
  }
  // Mientras gobiernas entra dinero: se ve en el presupuesto y en un aviso corto
  function avisaCobro(c) {
    const t = $('cobro') || document.createElement('p'); clearTimeout(avisaCobro.r); t.id = 'cobro'; t.setAttribute('role', 'status'); if (!t.isConnected) marco.append(t); if (!s || s.fase !== 'gestion') return t.remove();
    t.innerHTML = `${ico('moneda')}<span><b class="num">+${M.soles(s, c.d)}</b> ${e(c.t)}</span>`; animaHud([{ k: 'p', dif: c.d, de: s.p - c.d, a: s.p, bueno: true }]); SONIDO.toca('mensaje'); avisaCobro.r = setTimeout(() => t.remove(), 4500);
  }
  const NOTURNO = () => M.mt(s) === 6 ? 'semestre' : M.mt(s) === 12 ? 'año' : 'mes';
  // Lo que espera una respuesta tuya en este periodo, en orden de urgencia
  function pendientes() {
    const l = [], N = M.nivel(s), R = s.rev;
    if (s.deuda) l.push({ id: 'deu', n: `Debes ${M.soles(s, s.deuda)}`, d: 'Obras paralizadas y sueldos sin pagar', no: `Si no pagas, quiebras ${cierres(M.topeMora(s) - s.mora)}`, b: 'Ver cómo pagar', f: () => { tab = 'ingresos'; agenda(); MAPA.encuadra(700); }, aparte: true });
    if (R && (R.fase === 'firmas' || R.fase === 'consulta')) l.push({ id: 'rev', n: R.fase === 'firmas' ? 'Juntan firmas para revocarte' : 'Consulta de revocatoria', d: s.ni ? 'Toda la ciudad' : 'Todo el distrito', no: R.fase === 'firmas' ? `Si cierras hoy: ${M.firmas(s)}% de ${M.FIRMAS}% necesario` : cuandoVotan(), b: 'Ver qué hacer', f: revocatoria, aparte: true });
    l.push(...GU.pendientes());
    if (s.mocion) l.push({ id: 'moc', n: 'Moción de vacancia', d: grupo(), no: `Necesitas ${M.vaca(s)}% de apoyo y tienes ${Math.round(s.con)}%`, b: 'Ver los votos', f: concejo, aparte: true });
    if (s.osc.caso && s.osc.caso.fase === 'audiencia') l.push({ id: 'aud', n: 'Piden tu prisión', d: 'La audiencia es al cerrar este periodo', no: s.osc.caso.freno ? 'El juez aceptó postergarla' : 'Si no haces nada, vas a prisión', b: 'Ver qué hacer', f: verOscuro, aparte: true });
    for (const y of s.osc.l) if (M.nervioso(y)) l.push({ id: 'sab' + y.uid, n: `${y.n} está por hablar`, d: M.loSabe(y), no: 'Si lo dejas, irá a la Fiscalía al cerrar', b: 'Ver qué hacer', f: verOscuro, aparte: true });
    if (hayAccidente()) l.push({ id: 'inc', n: M.defA(s).n, d: `Acaba de pasar en ${s.inc.lugar}`, no: 'Si lo dejas: ' + llano(M.resumen(s, M.defA(s).no, 2)), pos: s.inc.pos, f: suceso, aparte: true });
    if (COMEDORES.toca(s)) l.push({ id: 'rep', n: 'Alimentos para los comedores', d: `${COMEDORES.reparto(s).l.length} comedores esperan el camión`, no: `Si lo dejas: aprobación -${M.REP.sin} en cada zona`, b: 'Armar la ruta', f: () => AM.reparto() });
    if (!s.dec.hecha) l.push({ id: 'dec', n: M.defD(s).n, d: { distrito: 'Todo el distrito', lima: 'Toda la ciudad', pais: 'Todo el país' }[N.id], no: `Obligatoria para cerrar el ${NOTURNO()}`, f: decision });
    for (const p of s.prob) if (!p.hecho && !GU.oculta()) { const d = M.defP(s, p), z = M.zdef(s, p.z).n; l.push({ id: p.uid, n: d.n, d: p.lugar === z ? z : `${p.lugar}, ${z}`, no: GU.encargado(p) ? `Si lo dejas, lo puede ver ${GU.encargado(p).n}, de tu equipo` : p.g ? 'Si lo dejas otra vez, sale en las noticias' : `Si lo dejas, puede volver como protesta: ${llano(M.resumen(s, d.no, p.dim))}`, pos: p.pos, aparte: !!p.g, f: () => problema(p.uid) }); }
    const v = M.visita(s); if (v) l.push({ id: 'vis', n: v.n, d: v.d, no: 'Puedes no ir. No cuenta como pendiente', b: 'Ir a verlo', f: cita });
    return l;
  }
  const llano = l => l.map(x => `${x.n.toLowerCase()} ${x.txt}`).join(', ') || 'no cambia nada';
  function dibujaBarra() {
    const N = M.nivel(s), T = M.topeObras(s), n = pendientes().filter(x => x.id !== 'vis').length, c = s.crit && !s.crit.hecha, b = nuevos(), dis = N.id === 'distrito', det = GU.on();
    const l = [['agenda', 'Agenda', 'lista', n], ['obras', `Obras ${T - s.libres}/${T}`, 'grua'], ...(det ? [['calle', 'Servicios', 'camion'], ['anio', 'Presupuesto', 'moneda', M.GD.tocaPIA(s) ? 1 : 0, 'pc'], ...(GU.mesa ? [['mesa', GU.mesa, 'mesa', 0, 'pc']] : []), ['metas', 'Plan de gobierno', 'meta', 0, 'pc']] : [['ingresos', 'Ingresos', 'moneda', 0, 'pc']]), ['zonas', 'Zonas', 'zonas', 0, det ? 'pc' : ''], ['gasto', 'Equipo', 'equipo'], ['concejo', s.ni === 2 ? 'Congreso' : 'Concejo', 'voto', s.mocion ? 1 : 0, 'pc'], ['rival', 'Rival', 'rival', c ? 1 : 0, 'pc'], ['bandeja', 'Mensajes', 'carta', b, 'pc'], ...(dis ? [['lugares', 'Lugares', 'arbol', 0, 'pc']] : []), ['oscuro', 'Bajo la mesa', 'sobre', alerta(), 'pc'], ['mas', 'Más', 'mas', b + (c ? 1 : 0) + alerta(), 'cel']];
    barra.innerHTML = l.map(([k, t, i, g, w]) => `<button type="button" class="${w || ''}" data-t="${k}" aria-pressed="${tab === k || k === 'anio' && tab === 'ingresos'}">${ico(i)}<span>${t}</span>${g ? `<b class="cuenta" aria-label="${g} por ver">${g}</b>` : ''}</button>`).join('');
    barra.querySelectorAll('button').forEach(x => x.addEventListener('click', () => { if (ocupado) return; const k = x.dataset.t, f = { concejo, rival, bandeja }[k]; if (f) return f(); tab = k; agenda(); }));
  }
  let eraCalle = false;
  function agenda() {
    if (M.falta(s) >= 0) return equipo(); if (M.GD.obliga(s)) return GU.eligePlan(); const cobro = M.cobra(s); if (cobro) { guarda(); setTimeout(() => avisaCobro(cobro), 60); }
    esperaAccidente(); esperaCrisis(); MAPA.elige(''); const N = M.nivel(s), pr = s.promesa, zp = M.zest(s, pr.z), turno = NOTURNO(), L = pendientes(); let c = '', h = '';
    if (tab === 'lugares' && N.id !== 'distrito' || tab === 'mas' && !chico() || ['calle', 'anio', 'metas', 'mesa'].includes(tab) && (!GU.on() || !GU.haytab(tab))) tab = 'agenda';
    if (tab === 'agenda') return mapaAgenda(L, turno);
    const promesa = `<p class="nota ${zp.q[pr.dim] >= pr.meta ? '' : 'mal'}">Tu promesa: ${e(pr.n)}. Va en ${Math.round(zp.q[pr.dim])} de ${pr.meta}.</p>`;
    if (tab === 'lugares') { h = 'Lugares'; c = `<p>Entra a un lugar para ver cómo vive la gente alrededor.</p><div class="lista">${publicos().map((l, i) => `<button class="fila" data-a="lugar" data-v="${i}"><span class="ico" style="background:var(--mar)">${ico(TIPO[l.tipo][0])}</span><span><b>${e(l.n)}</b><small>${e(M.zdef(s, l.z).n)}</small></span></button>`).join('')}</div>${botonCalles()}`; }
    if (tab === 'mas') { h = 'Más'; c = `<div class="lista">${filaRev()}${GU.on() ? [['anio', 'moneda', 'Presupuesto', M.GD.tocaPIA(s) ? 'Toca votar el del próximo año' : 'Partidas del año'], ['metas', 'meta', 'Plan de gobierno', `${M.GD.metas(s).filter(m => m.ok).length} de ${DETALLE.CUANTAS} metas van bien`], ...(GU.mesa ? [['mesa', 'mesa', GU.mesa, `${M.GD.acuerdos(s)} de ${s.zonas.length} zonas con acuerdo`]] : []), ['zonas', 'zonas', 'Zonas', 'Cómo está cada una y qué construir']].map(([k, i, n, d]) => `<button class="fila" data-a="tab" data-v="${k}"><span class="ico" style="background:var(--mar)">${ico(i)}</span><span><b>${n}</b><small>${d}</small></span></button>`).join('') : ''}<button class="fila" data-a="tab" data-v="ingresos"><span class="ico" style="background:var(--mar)">${ico('moneda')}</span><span><b>Ingresos</b><small>${M.gestiones(s).some(g => g.libre) ? 'Puedes conseguir más dinero' : 'De dónde sale tu dinero'}</small></span></button>${filaBandeja()}${filaRival()}<button class="fila ${s.mocion ? 'accidente' : ''}" data-a="concejo"><span class="ico" style="background:var(--mar)">${ico('voto')}</span><span><b>${s.mocion ? 'Moción de vacancia' : grupo()}</b><small>${s.mocion ? `Necesitas ${M.vaca(s)}% de apoyo y tienes ${Math.round(s.con)}%` : (v => `${v.favor} de ${v.n} están contigo${s.cj.b.some(b => b.deb) ? '. Tienes un compromiso pendiente' : ''}`)(M.votos(s))}</small></span></button>
      ${N.id === 'distrito' ? `<button class="fila" data-a="tab" data-v="lugares"><span class="ico" style="background:var(--mar)">${ico('arbol')}</span><span><b>Lugares</b><small>Visita parques, mercados y más</small></span></button>` : ''}<button class="fila ${alerta() ? 'accidente' : ''}" data-a="tab" data-v="oscuro"><span class="ico" style="background:#191523">${ico('sobre')}</span><span><b>Bajo la mesa</b><small>${alerta() ? 'Alguien está por hablar' : s.osc.tot ? `Tienes ${M.soles(s, s.osc.din)} escondidos` : 'Lo que nadie debería saber'}</small></span></button><button class="fila" data-a="logros"><span class="ico" style="background:var(--rojo)">${LG.ico('trofeo')}</span><span><b>Logros y ranking</b><small>Tienes ${LG.cuantos()} logros</small></span></button>${CU.fila()}</div>${promesa}${ajusteCamara()}${N.id === 'distrito' ? '' : botonCalles()}`; }
    if (['calle', 'anio', 'metas', 'mesa'].includes(tab)) { h = GU.TAB[tab][0]; c = GU.TAB[tab][1](); }
    if (tab === 'oscuro') { h = 'Bajo la mesa'; c = tabOscuro(turno); }
    if (tab === 'obras') { h = 'Obras'; c = listaObras(); }
    if (tab === 'zonas') { h = 'Zonas'; c = `${promesa}<p>Toca una zona, aquí o en el mapa, para ver cómo está y construir.</p>${cupo()}<div class="lista">${s.zonas.slice().sort((a, b) => a.a - b.a).map(z => `<button class="fila" data-a="zona" data-v="${z.id}"><span class="ico num" style="background:${MAPA.color(z.a)};color:${z.a > 42 && z.a < 72 ? 'var(--tinta)' : '#fff'}">${Math.round(z.a)}</span><span><b>${e(M.zdef(s, z.id).n)}</b><small>Lo más bajo: ${N.temas[z.q.indexOf(Math.min(...z.q))].toLowerCase()}</small></span></button>`).join('')}</div>`; }
    if (tab === 'ingresos') { h = 'Ingresos'; c = tabIngresos(turno); }
    if (tab === 'gasto') { h = 'Equipo'; c = tabEquipo(turno); }
    pon(`<h2>${h}</h2>${c}`, {
      ...GU.acc,
      cuenta: () => CU.abre(), logros: () => LG.abre(), ranking: () => LG.ranking(), tab: t => { tab = t; agenda(); }, zona, concejo, rival, revocatoria, bandeja, invitacion, todas, verobra, pav: z => pavimentar(z), luz: z => AM.luz(z), tubo: z => AM.tubo(z), cuida: u => { const a = M.foto(s), r = M.cuida(s, +u); if (!r) return; SONIDO.toca('logro'); const y = panel.scrollTop; refresca(); animaHud(M.cambios(s, a, M.foto(s))); agenda(); panel.scrollTop = y; }, cobrar, turbio: v => trampa(v), calla: u => trampa('calla', +u), lugar: i => lugar(+i), calles: () => { VIDA.activa(!VIDA.on); agenda(); }, camara: c => { const y = panel.scrollTop; MAPA.ponCamara(c); hud(); agenda(); panel.scrollTop = y; enfocaCamara(panel, c); }, calidad: c => { const y = panel.scrollTop; CALIDAD.pon(c); agenda(); panel.scrollTop = y; enfocaCamara(panel, c, 'calidad'); }, plan: v => { M.gasta(s, +v[0], +v[1]); guarda(); const y = panel.scrollTop; agenda(); panel.scrollTop = y; }, informe, cambia, gestion,
      paga: () => { const a = M.foto(s); if (!M.paga(s)) return; SONIDO.toca('logro'); const l = M.cambios(s, a, M.foto(s)), y = panel.scrollTop; refresca(); animaHud(l); agenda(); panel.scrollTop = y; },
      plazo: () => { const a = M.foto(s); if (!M.pidePlazo(s)) return; SONIDO.toca('mensaje'); const l = M.cambios(s, a, M.foto(s)), y = panel.scrollTop; refresca(); animaHud(l); agenda(); panel.scrollTop = y; }
    }); dibujaBarra(); const calle = eraCalle; if (ponVista('tab')) MAPA.encuadra(700, true); eraCalle = enCalle(); if (eraCalle || calle) { hud(); pinta(); }
  }
  const CAMARAS = [['quieta', 'Quieta', 'El mapa no se mueve al decidir. El lugar brilla y, si no se ve, sale un botón para ir.'], ['suave', 'Suave', 'Se desliza solo cuando el lugar no se ve. Si decides muy seguido, va al último.'], ['cine', 'Cinemática', 'Vuela al lugar de cada decisión.']];
  const CALIDADES = [['auto', 'Automática', 'El juego mide qué tan fluido va el mapa y ajusta el detalle solo.'], ['ligera', 'Ligera', 'Sin sombras ni detalles chicos, y con menos autos, gente y árboles. Para celulares o laptops lentas.'], ['media', 'Media', 'Detalle solo cerca de donde miras.'], ['alta', 'Alta', 'Todo el detalle. Pide un buen equipo.']];
  const ajusteCalidad = () => MAPA.vivo ? `<h3>Calidad del mapa</h3><div class="plan calidad" role="group" aria-label="Calidad del mapa">${CALIDADES.map(c => `<button data-a="calidad" data-v="${c[0]}" aria-pressed="${CALIDAD.modo === c[0]}">${c[1]}</button>`).join('')}</div><p class="chico gris">${CALIDADES.find(c => c[0] === CALIDAD.modo)[2]}${CALIDAD.modo === 'auto' ? ` Ahora está en ${CALIDAD.nivel}.` : ''}</p>` : '';
  const ajusteCamara = () => MAPA.vivo ? `<h3>Cámara del mapa</h3><div class="plan camara" role="group" aria-label="Cámara del mapa">${CAMARAS.map(c => `<button data-a="camara" data-v="${c[0]}" aria-pressed="${MAPA.camara === c[0]}">${c[1]}</button>`).join('')}</div><p class="chico gris">${CAMARAS.find(c => c[0] === MAPA.camara)[2]}</p>${ajusteCalidad()}` : '';
  const enfocaCamara = (el, c, a = 'camara') => { const b = el.querySelector(`[data-a=${a}][data-v=${c}]`); if (b) b.focus({ preventScroll: true }); };
  // En computadora, el ajuste sale de un botón redondo junto al sonido; en el celular está en la sección Más
  function botonCamara() {
    if (!MAPA.vivo) return; const b = document.createElement('button'), c = document.createElement('div'); b.type = 'button'; b.id = 'camara'; b.title = 'Cámara y calidad del mapa'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-expanded', 'false'); b.innerHTML = ico('camara'); c.id = 'ajuste-camara'; c.hidden = true; marco.append(b, c);
    const abre = v => { c.hidden = !v; b.setAttribute('aria-expanded', v); if (!v) return; c.innerHTML = ajusteCamara(); c.querySelectorAll('button').forEach(x => x.addEventListener('click', () => { const { a, v } = x.dataset; a === 'calidad' ? CALIDAD.pon(v) : MAPA.ponCamara(v); hud(); abre(true); enfocaCamara(c, v, a); })); };
    b.addEventListener('click', () => abre(c.hidden)); addEventListener('pointerdown', e => { if (!c.hidden && !c.contains(e.target) && !b.contains(e.target)) abre(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !c.hidden) { abre(false); b.focus(); } });
  }
  const botonCalles = () => `<button class="btn sec" data-a="calles">${VIDA.on ? 'Apagar' : 'Encender'} el movimiento en las calles</button><p class="chico gris">Apágalo si el mapa va lento en tu equipo.</p>`;
  const sinCaja = turno => { const f = M.alCerrar(s) - s.deuda, q = M.topeMora(s) - s.mora; return f < 0 ? `<p class="nota mal">${s.deuda ? `Si cierras ahora, sigues debiendo ${M.soles(s, -f)}${q === 1 ? ' y <b>quiebras: pierdes el cargo</b>' : ''}.` : `Te faltan ${M.soles(s, -f)} para pagar servicios y mantener tus obras este ${turno}. Quedará como deuda: no pagarás sueldos y tus obras se paralizan.`} Consigue dinero en Ingresos.</p>` : ''; };
  // Los pendientes sobre el mapa. En celular se ve uno a la vez; en computadora, todos en una columna: al tocar uno, el mapa va hacia él.
  function mira(i) {
    const c = pendientes()[i]; if (!c || ocupado) return; sel = i; cerca = !!c.pos; if (cine()) amplio = false; hud(); pinta();
    panel.querySelectorAll('.caso').forEach((x, k) => { x.classList.toggle('ya', k === i); if (k === i) x.scrollIntoView({ block: 'nearest', behavior: quieto() ? 'auto' : 'smooth' }); });
    if (c.pos) MAPA.vuela(c.pos); else MAPA.encuadra(900);
  }
  function mapaAgenda(L, turno, cerrando) {
    if (cerrando) L = L.filter(c => c.id !== 'vis');          // una visita no es una obligación
    sel = Math.max(0, Math.min(sel, L.length - 1)); const n = L.length, ej = !GU.on() && M.ejecucion(s) < M.EJ_MIN, fin = `Terminar ${turno}`, libre = GU.on() && !M.espera(s) && M.turnos(s) - s.t > 3, acc = {
      tres: () => cierra(3),
      caso: i => { sel = +i; L[+i].f(); }, mira: i => mira(+i), ir: i => { sel = +i; agenda(); }, plata: () => { tab = 'ingresos'; agenda(); MAPA.encuadra(700); }, obras: () => { tab = 'obras'; agenda(); MAPA.encuadra(700); }, equipo: () => { tab = 'gasto'; agenda(); MAPA.encuadra(700); }, no: agenda, fin: () => cierra(),
      cerrar: () => { const i = L.findIndex(c => c.id === 'dec'); if (i >= 0) { sel = i; agenda(); $('falta-dec').textContent = `Antes de cerrar, resuelve esta: es obligatoria.`; } else mapaAgenda(L, turno, true); } };
    if (cerrando && n) pon(`<h2>¿${fin} con ${cuenta(n, 'pendiente', 'pendientes')}?</h2><p>${L.some(c => c.id === 'aud') && !s.osc.caso.freno ? '<b class="baja">Tu audiencia es ahora: si cierras así, vas a prisión.</b> ' : ''}${s.prob.some(p => p.g && !p.hecho) ? 'La protesta que dejes saldrá en las noticias y tu rival la va a usar.' : s.prob.some(p => !p.hecho) && s.t < M.turnos(s) - 1 ? 'Los reclamos sin atender pueden volver como protesta.' : 'Lo que dejes sin atender empeora.'}${ej ? ` Además, ejecutaste ${M.ejecucion(s)}% del dinero para obras y el mínimo es ${M.EJ_MIN}%.` : ''}</p>${sinCaja(turno)}${GU.sobran()}<div class="dos"><button class="btn sec" data-a="no">Volver</button><button class="btn" data-a="fin">${fin}</button></div>`, acc);
    else if (!n) pon(`<h2>Agenda completa</h2>${GU.on() ? GU.reuniones() + GU.sobran() : ''}${cupo()}${ej ? medidaEj() : ''}${sinCaja(turno)}<div class="dos">${M.gestiones(s).some(g => g.libre) ? '<button class="btn sec" data-a="plata">Conseguir dinero</button>' : ''}${s.libres ? '<button class="btn sec" data-a="obras">Ver obras</button>' : ''}<button class="btn" data-a="fin">${fin}</button></div>${libre ? '<button class="btn sec" data-a="tres">Dejar trabajar a tu equipo 3 meses<small>Se detiene antes si algo te necesita</small></button>' : ''}`, acc);
    else pon(`<div class="cabeza"><h2 class="pc">Te ${n === 1 ? 'falta 1 pendiente' : `faltan ${n} pendientes`}</h2><span class="cel">Pendiente ${sel + 1} de ${n}</span><button class="cerrar" data-a="cerrar">${fin}</button></div><p id="falta-dec" class="baja" role="status"></p>${GU.on() ? `<p class="chico reu">Reuniones usadas este mes: ${s.gd.hora} de ${DETALLE.HORAS}. Los reclamos usan una.</p>` : ''}${GU.sobran()}
      <div class="casos">${L.map((c, i) => `<article class="caso ${i === sel ? 'ya' : ''} ${c.aparte ? 'urge' : ''}"><h2>${chico() ? e(c.n) : `<button class="tit" data-a="mira" data-v="${i}">${e(c.n)}</button>`}</h2><p>${e(c.d)}</p><p class="baja">${e(c.no)}</p><button class="btn" data-a="caso" data-v="${i}">${c.b || 'Resolver'}</button></article>`).join('')}</div>
      ${n > 1 ? `<div class="pasos cel">${L.map((c, i) => `<button data-a="ir" data-v="${i}" aria-label="Ver: ${e(c.n)}" aria-current="${i === sel}"><i></i></button>`).join('')}</div>` : ''}`, acc);
    dibujaBarra(); if (ponVista('mapa')) MAPA.encuadra(700); else { margen(); if (cerca) { cerca = false; MAPA.encuadra(700); } } hud(); pinta();
  }
  function problema(uid) {
    if (s.fase !== 'gestion' || ocupado || sinEquipo() || vista() === 'papel') return; const p = s.prob.find(p => p.uid === uid), d = M.defP(s, p), det = GU.on();
    decidir({ n: d.n, t: M.pon(s, d.t, p), op: d.op, z: p.z, dim: p.dim, pos: p.pos, lugar: p.lugar, no: d.no, marcha: !!p.g, max: det ? M.GD.resto(s, 'vec') : null, noFirma: det ? o => M.GD.refrendo(s, o, M.areaDe(s, p.dim)) : null, traba: GU.oculta() ? 'Ya usaste tus reuniones de este mes' : '', hace: i => M.atiende(s, uid, i) });
  }
  function regresa() { sale(); MAPA.elige(''); agenda(); MAPA.encuadra(900); }
  function decision() {
    const d = M.defD(s); decidir({ n: d.n, t: M.pon(s, d.t, s.dec), op: d.op, noFirma: GU.on() ? o => M.GD.refrendo(s, o, 3) : null, ministro: 3, z: s.dec.z, dim: 0, pol: true, marca: d.t.includes('{zona}'), hace: i => M.decide(s, i) });
  }
  // ---------- decidir: elegir con vista previa, firmar y sellar ----------
  // El mapa muestra el tema que más cambia entre las opciones; si ninguna mueve un servicio, la aprobación.
  function temaDe(D) {
    const n = [0, 0, 0, 0]; let a = 0;
    for (const o of D.op) for (const x of (o[3] || '').split(' ')) { const m = x.match(/^([qzZ])([0-3]?)([+-][\d.]+)$/); if (m) n[m[1] === 'q' ? D.dim : +m[2]] += Math.abs(+m[3]) * (m[1] === 'Z' ? 5 : 1); else if (/^[aA][+-]/.test(x)) a++; }
    const t = Math.max(...n); return t ? n.indexOf(t) : -1;
  }
  function detalle(D, o) {
    const X = D.extra ? D.extra(o) : [], junta = (fx, x) => { const l = M.resumen(s, fx, D.dim); return [l.length || !x ? efs(l) : '', x].filter(Boolean).join(', '); };
    const l = M.causas(s, o, D.z, D.dim, D.pol), v = M.pinta(l), bien = junta(o[3], X[0]), mal = junta(o[4], X[1]);
    return `${l.length ? `<ul class="pide">${l.map(c => requisito(c)).join('')}</ul>` : ''}<p class="ef">${logros(v, bien, mal)}</p>`;
  }
  // Lo que pasa en un lugar se decide mirando ese lugar; lo demás, con todo el mapa a la vista
  const lugarDe = (D, t) => D.pos ? MAPA.vuela(D.pos) : MAPA.encuadra(t, true);
  function decidir(D, i = Math.max(0, D.op.findIndex(o => o[1] <= Math.min(s.p, D.max ?? s.p) && !(D.noFirma && D.noFirma(o))))) {
    VIDA.abre(null); D.i = i; const tema = temaDe(D), niega = o => D.noFirma ? D.noFirma(o) : '', puede = o => o[1] <= Math.min(s.p, D.max ?? s.p) && !niega(o), sinPartida = !D.traba && !D.op.some(puede) && D.op.some(o => o[1] <= s.p && !niega(o));
    pon(`<div class="cabeza"><button class="atras" data-a="v" aria-label="Volver al mapa">${ico('atras')}</button><div><h2>${e(D.n)}</h2><p>${e(D.t)}${D.no ? ` <span class="gris">Si no lo atiendes: ${efs(M.resumen(s, D.no, D.dim))}</span>` : ''}</p></div></div>
      <div class="opciones" style="--n:${D.op.length}">${D.op.map((o, j) => { const l = M.causas(s, o, D.z, D.dim, D.pol), v = M.pinta(l); return `<button class="opc" data-a="op" data-v="${j}" aria-pressed="false" ${puede(o) ? '' : 'disabled'}><b>${e(o[0])}</b><span class="num">${o[1] ? M.soles(s, o[1]) : 'Gratis'}</span>${puede(o) ? l.length ? `<span class="marca ${MARCA[v][1]}">${MARCA[v][0]}</span>` : '' : `<span class="marca no">${niega(o) ? e(niega(o)) : o[1] <= s.p ? 'Sin partida' : 'No te alcanza'}</span>`}<div class="det pc">${detalle(D, o)}</div></button>`; }).join('')}</div>
      <div id="det" class="cel" aria-live="polite"></div>
      <div class="pie">${sinPartida ? '<p class="nota mal">Se acabó la partida para ' + ['vecinos', 'la ciudad', 'las regiones'][s.ni] + '. Puedes pasar dinero desde obras.</p><button class="btn" data-a="part">Ir a Presupuesto</button>' : `<button class="btn" data-a="firma" ${D.traba ? 'disabled' : ''}>${D.traba || D.directo || 'Llevar a la firma'}</button>`}</div>`, { v: regresa, part: () => { tab = 'anio'; agenda(); MAPA.encuadra(700, true); }, firma: () => { if (!D.directo) return papel(D); const a = M.foto(s), o = D.op[D.i], r = D.hace(D.i); if (!r) return; previo = null; sel = 0; sale(); tirada(o[0], r, regresa, a); }, op: j => pone(+j) });
    function pone(j) {
      D.i = j; const o = D.op[j]; panel.querySelectorAll('.opc').forEach((b, k) => b.setAttribute('aria-pressed', k === j)); $('det').innerHTML = detalle(D, o);
      previo = { ...M.preve(s, o, D.z, D.dim, D.pol), tema, marcha: D.marcha, pos: D.pos, dim: D.dim, n: D.n }; hud(); pinta();
    }
    pone(i); ponVista('decidir') || margen(); MAPA.elige(D.z && (D.pos || D.marca) ? D.z : ''); lugarDe(D, 700);
  }
  const linea = (n, t, bueno) => `<li><span>${e(n)}</span><b class="${bueno ? 'sube' : 'baja'}">${t}</b></li>`;
  function papel(D) {
    const o = D.op[D.i], l = M.causas(s, o, D.z, D.dim, D.pol), v = M.pinta(l), fx = M.resumen(s, o[v === 'no' ? 4 : 3], D.dim), falta = l.filter(c => c.ve === false), f = M.fecha(s), nr = s.nres && s.nres[0] === f.anio ? s.nres[1] + 1 : 1, num = String(nr).padStart(3, '0');
    pon(`<div class="hoja"><div class="membrete">${ico('escudo')}<div><h2>${s.ni === 2 ? 'Decreto Supremo' : 'Resolución de Alcaldía'}</h2><p>N.° ${num}-${f.anio}, ${e(M.nivel(s).corto)}</p></div></div>
      <p class="resuelve"><b>Se resuelve:</b> ${e(o[0])}. ${e(D.n)}${D.lugar ? ', ' + e(D.lugar) : ''}.</p>
      <ul class="efectos">${o[1] ? linea('Presupuesto', '-' + M.soles(s, o[1]), false) : ''}${fx.map(x => linea(x.n, x.txt, x.bueno)).join('')}${D.extra ? `<li><span>${D.extra(o)[v === 'no' ? 1 : 0] || 'Sin cambios en la obra'}</span></li>` : ''}</ul>
      <p class="chico" id="ojo">${falta.length ? `<b class="baja">Te falta:</b> ${falta.map(c => pideTxt(c)).join('. ')}.` : v === 'duda' ? '<b>En duda:</b> esto es lo que logras si sale bien.' : v === 'suerte' ? '<b>Suerte:</b> esto es lo que logras si sale bien.' : ''}</p></div>
      <div class="hoja"><div class="firma">${FIRMA.svg()}<span class="pista">${FIRMA.propia ? 'Firma otra vez, o usa tu firma guardada' : 'Firma aquí con el dedo o el mouse'}</span><p>${e(s.nombre)}, ${e(M.genero(s, M.nivel(s).cargo)).replace(/ de.*/, '').toLowerCase()}${GU.on() && s.ni === 2 ? (y => y ? `<br><span class="chico gris">Firma también: ${e(y.n)}, ${D.ministro === 3 ? 'del Consejo de Ministros' : e(M.puesto(s, y.gen).toLowerCase())}</span>` : '')(D.ministro === 3 ? s.gd.gm : s.ger[M.areaDe(s, D.dim)]) : ''}</p></div>
      <div id="resultado" aria-live="polite"></div><div class="dos" id="botones"><button class="btn sec" data-a="v">Cambiar</button><button class="btn" data-a="firma">Firmar y sellar</button></div></div>`, { v: () => { F.para(); decidir(D, D.i); }, firma: () => firma(F.dibujo()) });
    const caja = panel.querySelector('.firma'), F = FIRMA.abre(caja, d => { if (!ocupado) firma(d); }); ponVista('papel') || margen(); lugarDe(D, 500);
    function firma(d) {
      if (ocupado || caja.classList.contains('firmada')) return; F.para(); const antes = M.foto(s), r = D.hace(D.i); if (!r) return; s.nres = [f.anio, nr]; guarda();
      ocupado = true; if (d) FIRMA.guarda(d); caja.classList.add('firmada'); $('botones').hidden = true;
      if (!d) caja.querySelector('.rubrica').innerHTML = FIRMA.trazo(FIRMA.actual);
      setTimeout(() => sella(r, antes), quieto() ? 0 : d ? 250 : 900);
    }
    function sella(r, antes) {
      ocupado = false; previo = null; const l = M.cambios(s, antes, M.foto(s)), malo = (r.cau || []).find(c => !c.ok), x = document.createElement('div');
      const seguro = !(r.cau || []).length; x.className = 'sello ' + (seguro ? '' : r.ok ? 'si' : 'no'); x.innerHTML = `<span class="num">${seguro ? 'Firmado' : r.ok ? 'Salió bien' : 'Salió mal'}</span>`; caja.append(x); suena(r, l); refresca(); animaHud(l);
      panel.querySelector('.efectos').innerHTML = l.map(c => linea(c.n, dif(c), c.bueno)).join('') || '<li>Ningún indicador cambió.</li>'; $('ojo').innerHTML = '';
      $('resultado').innerHTML = `<p><b>${e(r.txt)}</b></p>${malo ? `<p class="chico">${malo.k === 'x' ? 'Fue mala suerte: nadie lo controla.' : `${(t => t[0].toUpperCase() + t.slice(1))(M.FALLA[malo.k])}. ${CAUSAS.AYUDA[malo.k]}`}</p>` : ''}`;
      const b = $('botones'); b.hidden = false; b.innerHTML = '<button class="btn">Seguir</button>'; b.firstChild.addEventListener('click', () => { if (!ocupado) { sel = 0; regresa(); } }); b.firstChild.focus({ preventScroll: true }); margen();
    }
  }
  // Suena según lo que de verdad cambió: si salió bien pero ningún indicador mejoró, no se celebra
  const suena = (r, l) => SONIDO.toca(!r.ok ? 'falla' : r.v ? 'voto' : l.some(c => c.bueno) ? 'logro' : 'mensaje');
  function tirada(titulo, r, sigue, antes, boton = 'Seguir', visto = false, lema = 'Obra aprobada') {
    const l = M.cambios(s, antes, M.foto(s)), C = r.cau || [], malo = C.find(c => !c.ok);
    const lista = n => C.length ? `<ul class="pide grande">${C.map((c, i) => i < n ? requisito(c, c.ok) : `<li class="espera"><i>·</i><span>${c.k === 'x' ? 'Nadie lo controla' : e(c.n)}</span></li>`).join('')}</ul>` : '';
    const porque = malo && malo.k !== 'x' ? `<p class="porque"><b>Por qué falló:</b> ${M.FALLA[malo.k]}. ${CAUSAS.AYUDA[malo.k]}</p>` : malo ? '<p class="porque">Esta vez fue mala suerte: nadie lo controla.</p>' : '';
    const muestra = () => { ocupado = false; if (!visto) suena(r, l); pon(`<h2>${e(titulo)}</h2>${lista(9)}<h2 class="${r.ok ? 'sube' : 'baja'}">${r.v ? lema : r.ok ? 'Salió bien' : 'Salió mal'}</h2><p>${e(r.txt)}</p>${porque}${tabla(l, r.costo)}<div class="pie"><button class="btn" data-a="s">${boton}</button></div>`, { s: sigue }); if (s.fase === 'gestion') { refresca(); animaHud(l); } else guarda(); animaTabla(l); };
    if (quieto() || visto || !C.length) return muestra();
    // Las condiciones se revisan una por una
    ocupado = true; guarda(); let n = 0; const paso = () => { if (n > C.length) return muestra(); pon(`<h2>${e(titulo)}</h2>${lista(n)}`); n++; setTimeout(paso, n > C.length ? 650 : 480); }; paso();
  }
  function zona(id) {
    if (s && s.zonas && enCalle()) return GU.eligeZona(id);
    if (!s || s.fase !== 'gestion' || ocupado || sinEquipo() || !s.zonas || ['decidir', 'papel', 'calles', 'ruta'].includes(vista())) return; sale(); const z = M.zest(s, id), d = M.zdef(s, id), N = M.nivel(s); MAPA.elige(id);
    const ob = M.obrasEn(s, id), pr = s.prob.filter(p => p.z === id && !p.hecho), mias = s.obras.filter(o => o.z === id), T = n => M.mt(s) === 1 ? `en ${plazoObra(n)}` : { 6: ['este semestre', 'el próximo semestre'], 12: ['este año', 'el próximo año'] }[M.mt(s)][n - 1];
    MAPA.vuela((pr[0] || ob[0] || mias[0] || {}).pos);
    pon(`<button class="volver" data-a="v">Volver</button><div><h2>${e(d.n)}</h2><p>Aprobación ${Math.round(z.a)}%. Lo que más les importa: ${N.temas[d.prio].toLowerCase()}.</p></div>
      <div class="lista">${N.temas.map((t, i) => `<div class="ind"><span>${t}</span><div class="barra"><i style="width:${z.q[i]}%;background:${MAPA.color(z.q[i])}"></i></div><b>${Math.round(z.q[i])}</b></div>`).join('')}</div>
      ${comoSeVe(z)}
      ${pr.map(p => `<button class="fila" data-a="prob" data-v="${p.uid}"><span class="ico" style="background:var(--rojo)">${ico(N.iconos[p.dim])}</span><span><b>${e(M.defP(s, p).n)}</b><small>${e(p.lugar)}</small></span></button>`).join('')}
      ${mias.map(o => `<p class="nota">${e(o.n)}, ${e(o.lugar)}: ${o.lista ? 'terminada' : `${M.avance(o).p}% de avance`}.</p>`).join('')}
      <h3>Obras posibles</h3>${cupo()}${GU.on() ? `<p class="chico gris">Se paga por etapas, con tu partida de obras. Puedes comprometer hasta ${M.soles(s, paraObra())}.</p>` : ''}${s.deuda ? '<p class="nota mal">Con deudas no puedes empezar obras. Págalas en Ingresos.</p>' : s.libres ? '' : '<p>Ya iniciaste el máximo de obras de este periodo. Vuelve en el siguiente.</p>'}<p class="chico gris">La licitación se atrasa si a quien dirige el servicio le falta capacidad. La adjudicación directa es rápida, pero sube tu riesgo legal y le gusta menos al ${s.ni === 2 ? 'Congreso' : 'concejo'}.</p>
      ${tarjetaPav(id)}
      ${ob.map((o, i) => `<div class="op" style="cursor:default"><b>${e(o.n)}</b><span></span><span class="ef">${e(o.lugar)}. <span class="sube">${N.temas[o.dim]} +${o.d}</span>. ${mantener(o, o.modos[0].c)}.</span>
        ${o.modos.map((m, j) => `<button class="btn sec" style="grid-column:1/-1;background:var(--papel)" data-a="obra" data-v="${i}${j}" ${!alcanzaObra(m.c) || !s.libres || s.deuda || m.no ? 'disabled' : ''}>${j ? 'Directa' : 'Licitación'}: ${m.antes ? `<s>${M.soles(s, m.antes)}</s> ` : ''}${M.soles(s, m.c)}, ${T(m.turnos)}${m.no ? `<small>${e(m.no)}</small>` : m.vota ? (v => `<small class="va">${v.pasa ? `Ya tiene los votos: ${v.favor} a favor` : `Va a votación: te ${v.falta === 1 ? 'falta 1 voto' : `faltan ${v.falta} votos`}`}</small>`)(M.votos(s, { z: id, dim: o.dim, directa: !!j })) : ''}</button>`).join('')}</div>`).join('') || '<p>No quedan obras por hacer aquí.</p>'}`,
      { v: regresa, pav: z => pavimentar(z), luz: z => AM.luz(z), tubo: z => AM.tubo(z), prob: u => problema(+u), obra: v => { const o = ob[+v[0]], m = o.modos[+v[1]]; if (m.vota) return votacion(id, o, m); const a = M.foto(s), r = M.construye(s, id, o.id, o.modos[+v[1]].id); if (r) { MAPA.vuela(o.pos); tirada(o.n, r, regresa, a); } } });
  }
  // ---------- pavimentar: eliges las cuadras en el mapa ----------
  // plan: { z, ids, pincel } mientras se eligen calles
  let plan = null;
  const tarjetaPav = z => { if (M.nivel(s).id !== 'distrito') return ''; const si = M.puedeAMano(s); return `<div class="amano"><b>Obras que trazas en el mapa</b><small>${si ? `Hasta ${Math.min(M.MANO.tope, M.topeObras(s))} por ${NOTURNO()}. Tú decides dónde.` : s.deuda ? 'Primero paga lo que debes, en Ingresos' : s.libres ? `Ya iniciaste ${M.MANO.tope} en este ${NOTURNO()}` : 'Ya no te quedan obras en este periodo'}</small><div>${[['pav', 'pista', 'Pavimentar calles'], ['luz', 'foco', 'Postes de luz'], ...(!AGUA.zonas(s).length || z && !AGUA.zonas(s).includes(z) ? [] : [['tubo', 'gota', 'Agua a los cerros']])].map(([a, i, t]) => `<button data-a="${a}" data-v="${z}" ${si ? '' : 'disabled'}>${ico(i)}<span>${t}</span></button>`).join('')}</div></div>`; };
  // Pavimento terminado: cuánto le queda y cuánto cuesta cuidarlo
  function asfaltos() {
    const l = s.obras.filter(o => trazada(o) && o.lista); if (!l.length) return ''; const g = M.MANO.vieja, X = { cu: ['En buen estado', 'Ya tiene grietas', 'Volvieron los huecos. Puedes pavimentar estas cuadras otra vez'], luz: ['Todos encendidos', 'Hay focos quemados', 'Se apagaron. Puedes poner postes otra vez'], tubo: ['Llega agua a todas las casas', 'Baja la presión', 'Se cortó el agua. Hay que construir la red otra vez'] };
    return `<h3>Lo que debes cuidar</h3><div class="lista">${l.map(o => { const c = M.costoCuidar(o), v = Math.round(o.v), t = X[trazada(o)]; return `<div class="avance asfalto"><b>${e(o.lugar[0].toUpperCase() + o.lugar.slice(1))}</b><span class="num">${v}%</span><div class="barra"><i style="width:${v}%;background:${v > g ? 'var(--bien)' : 'var(--rojo)'}"></i></div><small>${v > g ? t[0] : `<span class="baja">${t[v ? 1 : 2]}</span>`}.</small>${v && v <= 85 ? `<button class="btn sec" data-a="cuida" data-v="${o.uid}" ${c > s.p ? 'disabled' : ''}>Dar mantenimiento: ${M.soles(s, c)}</button>` : ''}</div>`; }).join('')}</div><p class="chico gris">Con gasto fuerte en ${e(M.nivel(s).planes[M.areaDe(s, 2)][0])}, en la sección Equipo, todo esto dura mucho más.</p>`;
  }
  async function pavimentar(z, ids = []) {
    if (!s || s.fase !== 'gestion' || ocupado || !M.puedeAMano(s)) return; const N = M.nivel(s), zonas = s.zonas.slice().sort((a, b) => a.q[2] - b.q[2]); if (!z) z = zonas[0].id;
    sale(); ocupado = true; const yo = s; pon('<h2>Midiendo las calles…</h2>'); try { CALLES.casas(N.fuente, await MAPA.lee(CALLES.redes[N.fuente].d.meta.edificios)); } catch (x) { console.warn(x); } ocupado = false; if (s !== yo) return;
    const X = CALLES.zona(N.fuente, z), P = X.l.flatMap(o => o.l), caja = P.length ? P.reduce((b, p) => [[Math.min(b[0][0], p[0]), Math.min(b[0][1], p[1])], [Math.max(b[1][0], p[0]), Math.max(b[1][1], p[1])]], [[999, 999], [-999, -999]]) : null;
    plan = { z, ids: ids.slice(), pincel: false, aviso: '' }; MAPA.marca([]); MAPA.elige(z);
    const E = CALLES.estados(s), k = { t: 0, h: 0 }; X.l.forEach(o => { if (k[E[o.id]] != null) k[E[o.id]]++; });
    // Abre donde está el tramo que más conviene, o donde ya elegiste
    const foco = (ids.length ? ids : CALLES.sugiere(s, z, [], .4)).map(i => CALLES.cuadra(N.fuente, i).pos), centro = foco.length ? [0, 1].map(j => foco.reduce((t, p) => t + p[j], 0) / foco.length) : M.zdef(s, z).c;
    const cambia = i => { plan.ids = plan.ids.includes(i) ? plan.ids.filter(x => x !== i) : [...plan.ids, i]; plan.aviso = ''; dibuja(); };
    const modo = { z, caja, centro: centro || P[0], toca: (i, pasa) => { if (!plan || ocupado) return; if (!pasa) cambia(i); else if (!plan.ids.includes(i)) cambia(i); },
      avenida: () => dice('Las avenidas grandes no se eligen aquí: el proyecto es para calles de barrio.'), fuera: y => { if (!plan || ocupado) return; if (plan.ids.length) dice(`Esa calle es de ${M.zdef(s, y).n}. Cada proyecto va en una sola zona.`); else pavimentar(y); } };
    const dice = t => { if (plan) { plan.aviso = t; dibuja(); } };
    function dibuja() {
      const o = M.pavimento(s, z, plan.ids), n = o.cu.length, y = panel.scrollTop, otra = document.activeElement && panel.contains(document.activeElement) && document.activeElement.dataset.a; MAPA.elegidas(plan.ids);
      const notas = [plan.aviso && `<p class="nota mal">${e(plan.aviso)}</p>`, o.tramos > 1 && `<p class="nota mal">Son ${o.tramos} tramos sueltos: mover la maquinaria suma ${M.soles(s, o.extra)}.</p>`, o.sitios.length && `<p class="nota">Pasa por ${e(o.sitios.slice(0, 3).map(x => x.n).join(', '))}: más aprobación.</p>`, n && o.queja.length && `<p class="nota mal">${e(o.queja.map(q => M.zdef(s, q).n).join(' y '))} ${o.queja.length > 1 ? 'están' : 'está'} peor y ${o.queja.length > 1 ? 'reclamarán' : 'reclamará'}: aprobación -3 allí.</p>`, n && o.n.b && `<p class="nota mal">${cuenta(o.n.b, 'cuadra ya está bien', 'cuadras ya están bien')}: arreglarlas casi no ayuda.</p>`].filter(Boolean).slice(0, 3).join('');
      pon(`<div class="cabeza"><button class="atras" data-a="v" aria-label="Volver">${ico('atras')}</button><div><label class="enzona">Pavimentar en <select id="zpav">${zonas.map(q => `<option value="${q.id}" ${q.id === z ? 'selected' : ''}>${e(M.zdef(s, q.id).n)} (pistas ${Math.round(q.q[2])})</option>`).join('')}</select></label></div></div>
        <div class="tinta"><span class="t">De tierra: ${k.t}</span><span class="h">Con huecos: ${k.h}</span><span class="b">Bien</span></div>
        ${n ? `<div class="medidas" aria-live="polite"><div><small>${n === 1 ? 'Cuadra' : 'Cuadras'}</small><b class="num">${n}</b></div><div><small>Costo</small><b class="num ${!alcanzaObra(o.c) ? 'baja' : ''}">${M.soles(s, o.c)}</b></div><div><small>Vecinos</small><b class="num">${o.gente.toLocaleString('es-PE')}</b></div><div><small>Pistas</small><b class="num sube">+${o.d}</b></div><div><small>Aprobación</small><b class="num sube">+${o.a}</b></div></div>` : `<p>${MAPA.vivo ? 'Toca las calles que quieres pavimentar. Las cuadras seguidas y con más casas rinden más.' : 'Usa el tramo sugerido para elegir las calles.'}</p>`}
        ${notas}<div class="utiles"><button class="btn sec" data-a="sug">${n ? 'Alargar el tramo' : 'Sugerir un tramo'}</button>${MAPA.vivo ? `<button class="btn sec" data-a="pin" aria-pressed="${plan.pincel}">${plan.pincel ? 'Mover el mapa' : 'Elegir arrastrando'}</button>` : ''}${n ? '<button class="btn sec" data-a="nada">Borrar</button>' : ''}</div>
        ${n ? `<p class="chico gris">${mantener(o, o.c)}.</p><div class="dos">${o.modos.map((m, j) => `<button class="btn ${j ? 'sec' : ''}" data-a="ya" data-v="${j}" ${!alcanzaObra(m.c) ? 'disabled' : ''}>${j ? 'Directa' : 'Licitación'}: ${M.soles(s, m.c)}<small>${plazoObra(m.turnos)}${m.vota ? ', va a votación' : ''}${j ? ', riesgo legal +13' : ''}</small></button>`).join('')}</div>` : ''}`, {
        v: () => { plan = null; regresa(); pinta(); }, nada: () => { plan.ids = []; plan.aviso = ''; dibuja(); }, pin: () => { plan.pincel = !plan.pincel; MAPA.pincel(plan.pincel); dibuja(); },
        sug: () => { const c = n ? o.c + .5 : 1.2, l = CALLES.sugiere(s, z, plan.ids, Math.min(paraObra(), c)); if (l.length === plan.ids.length) return dice(paraObra() < c ? 'No te alcanza para más cuadras.' : 'No quedan más cuadras malas cerca.'); plan.ids = l; plan.aviso = ''; dibuja(); MAPA.centra(l.flatMap(i => CALLES.cuadra(N.fuente, i).l)); },
        ya: j => { const m = o.modos[+j]; plan = null; if (m.vota) return votacion(z, o, m); const a = M.foto(s), r = M.construye(s, z, o, m.id); sale(); if (r) { MAPA.vuela(o.pos); tirada(o.n, r, regresa, a); } } });
      $('zpav').addEventListener('change', x => pavimentar(x.target.value)); panel.scrollTop = y; if (otra) { const b = panel.querySelector(`[data-a="${otra}"]`); if (b) b.focus({ preventScroll: true }); } if (vista() === 'calles') margen();
    }
    dibuja(); ponVista('calles'); pintaCuadras(); MAPA.calles(modo); MAPA.elegidas(plan.ids);
  }
  // ---------- obras en progreso, bandeja e inauguraciones ----------
  const porInaugurar = o => s.buzon.find(x => x.obra === o.uid && !x.hecho);
  function listaObras() {
    const curso = s.obras.filter(o => !o.lista).sort((a, b) => a.falta - b.falta), listas = s.obras.filter(o => o.lista).reverse(), t = { 6: 'semestre', 12: 'año' }[M.mt(s)] || 'mes';
    const fin = o => o.falta <= 1 ? `Termina al cerrar este ${t}` : o.falta === 2 ? `Termina al cerrar el próximo ${t}` : `Faltan ${o.falta} ${t === 'mes' ? 'meses' : t + 's'}`;
    const v = M.fijo(s), w = M.fijo(s, true);
    return `${cupo()}${medidaEj()}${w ? `<p class="nota">${v ? `Mantener tus obras cuesta ${M.soles(s, v)} por ${t}.` : ''}${w > v + .001 ? ` Cuando termines las que tienes en marcha, costará ${M.soles(s, w)} por ${t}.` : ''}</p>` : ''}${tarjetaPav('')}<h3>En progreso</h3>${curso.length ? `<div class="lista">${curso.map(o => { const a = M.avance(o); return `<button class="avance" data-a="verobra" data-v="${o.uid}"><b>${e(o.n)}</b><span class="num">${a.p}%</span><small>${e(o.lugar)}</small><div class="barra" role="progressbar" aria-valuenow="${a.p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${a.p}%"></i></div><small>${s.deuda ? '<span class="baja">Paralizada: no le pagas a la constructora</span>' : o.et != null ? GU.estadoObra(o) : `${a.etapa}. ${fin(o)}`}.${o.atraso ? ' <span class="baja">Va con atraso.</span>' : ''}</small>${o.et != null ? GU.etapas(o) : ''}</button>`; }).join('')}</div>` : '<p>No tienes obras en marcha. Toca una zona del mapa para empezar una.</p>'}
      ${asfaltos()}${listas.length ? `<h3>Terminadas</h3>${botonTodas()}<div class="lista">${listas.map(o => { const i = porInaugurar(o); return `<button class="fila" data-a="${i ? 'invitacion' : 'verobra'}" data-v="${i ? i.uid : o.uid}"><span class="ico" style="background:var(--mar)">${ico('ok')}</span><span><b>${e(o.n)}</b><small>${e(o.lugar)}. ${i ? '<b class="sube">Te esperan para inaugurarla</b>' : o.fiesta ? 'Inaugurada' : 'Terminada'}</small></span></button>`; }).join('')}</div>` : ''}`;
  }
  function verobra(uid) { const o = s.obras.find(o => o.uid === +uid); if (!o || ocupado) return; if (GU.on() && o.ev && !s.gd.delo) return GU.tramite(o.uid); MAPA.elige(o.z); MAPA.vuela(o.pos, true); }
  const nuevos = () => s.buzon.filter(x => !x.visto || x.tipo === 'inaugura' && !x.hecho).length;
  const filaBandeja = () => { const n = nuevos(); return `<button class="fila ${n ? 'carta' : ''}" data-a="bandeja"><span class="ico" style="background:var(--rosa)">${ico('carta')}</span><span><b>Bandeja de mensajes</b><small>${n ? cuenta(n, 'mensaje pendiente', 'mensajes pendientes') : 'Sin mensajes nuevos'}</small></span>${n ? `<span class="globo num">${n}</span>` : ''}</button>`; };
  function bandeja() {
    if (ocupado) return; sale(); MAPA.elige('');
    pon(`<button class="volver" data-a="v">Volver</button><h2>Bandeja de mensajes</h2>${botonTodas()}<div class="lista">${s.buzon.map(x => x.tipo === 'inaugura' ? `<button class="fila ${x.hecho ? 'hecha' : 'carta'}" data-a="invitacion" data-v="${x.uid}" ${x.hecho ? 'disabled' : ''}><span class="ico" style="background:${x.hecho ? 'var(--mar)' : 'var(--rosa)'}">${ico(x.hecho ? 'ok' : 'carta')}</span><span><b>${e(x.a)}</b><small>${e(x.de)}. ${x.hecho === 'hecha' ? 'La inauguraste' : x.hecho ? 'La inauguraron sin ti' : 'Te invitan a inaugurarla'}</small></span></button>` : `<div class="aviso-msj"><b>${e(x.a)}</b><small>${e(x.de)}</small><p>${e(x.t)}</p></div>`).join('') || '<p>Todavía no hay mensajes. Cuando termines una obra, los vecinos te invitarán a inaugurarla.</p>'}</div>`, { v: regresa, invitacion, todas });
    s.buzon.forEach(x => x.visto = true); guarda();
  }
  // Con dos o más invitaciones se puede cortar todas las cintas en un solo acto
  const botonTodas = () => { const l = M.invitaciones(s), u = l.filter(x => x.turno < s.t).length; return l.length < 2 ? '' : `<div class="invita"><b>Te esperan ${l.length} obras terminadas</b><small>Inaugúralas juntas y sumas lo mismo que yendo a cada una.${u ? ` ${u === 1 ? 'Una vence' : `${u} vencen`} al cerrar este periodo.` : ''}</small><button class="btn" data-a="todas">Inaugurar las ${l.length} obras</button></div>`; };
  function todas() {
    const n = M.invitaciones(s).length; if (ocupado || s.fase !== 'gestion' || n < 2) return; sale(); MAPA.elige(''); MAPA.encuadra(700); MAPA.marca([]); MAPA.rotulosVisibles(false);
    let F = CEREMONIA.inauguracion(s, { n: `${n} obras nuevas` }), reloj = 0; const cierra = f => { clearTimeout(reloj); F.quita(); MAPA.rotulosVisibles(true); f(); };
    pon(`<h2>Inauguración de ${n} obras</h2><p>Llegaron vecinos de todos los barrios con obra nueva. Una sola cinta vale por todas.</p><div class="pie"><button class="btn" data-a="corta">Cortar la cinta</button></div>`, { corta: () => {
      const a = M.foto(s), r = M.inauguraTodas(s); if (!r.length) return cierra(regresa); F.corta(); SONIDO.toca('fiesta'); const l = M.cambios(s, a, M.foto(s)); hud(); guarda(); animaHud(l);
      const sube = x => `+${String(Math.round(x * 10) / 10)}`, zonas = [...new Set(r.map(x => x.obra.z))].map(z => { const y = r.filter(x => x.obra.z === z); return { n: M.zdef(s, z).n, k: y.length, d: y.reduce((t, x) => t + x.sube, 0) }; });
      pon(`<h2 class="sube">¡${r.length} obras inauguradas!</h2>${tabla(l.filter(c => c.k !== 'za'))}<div><h3>Aprobación por zona</h3><ul class="efectos">${zonas.map(z => `<li><span>${e(z.n)}${z.k > 1 ? ` (${z.k} obras)` : ''}</span><b class="sube">${sube(z.d)}</b></li>`).join('')}</ul></div><div class="pie"><button class="btn" data-a="s">Seguir</button></div>`, { s: () => cierra(() => { pinta(); regresa(); }) }); animaTabla(l.filter(c => c.k !== 'za'));
      reloj = setTimeout(() => { F.quita(); F = FOTOS.album(s, r.map(x => ({ obra: x.obra, pie: `${sube(x.sube)} de aprobación en ${M.zdef(s, x.obra.z).n}` }))); }, quieto() ? 0 : 1700);
    } });
  }
  function invitacion(uid) {
    if (ocupado || s.fase !== 'gestion') return; const x = s.buzon.find(x => x.uid === +uid), o = x && s.obras.find(o => o.uid === x.obra); if (!o || x.hecho) return; x.visto = true; sale(); MAPA.elige(o.z); MAPA.vuela(o.pos); if (o.cu) MAPA.asfalta(o.cu, 2600);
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
  // ---------- lado oscuro ----------
  // Lo que puede explotar al cerrar este periodo
  const alerta = () => s.osc.l.filter(M.nervioso).length + (s.osc.caso && s.osc.caso.fase === 'audiencia' ? 1 : 0);
  const verOscuro = () => { tab = 'oscuro'; agenda(); MAPA.encuadra(700); };
  function tabOscuro(turno) {
    const X = s.osc, O = OSCURO, W = M.turbios(s), T = O.TOPE[M.mt(s)], plata = c => M.soles(s, c), aud = X.caso && X.caso.fase === 'audiencia', pr = Math.round(X.pr);
    const carta = (id, n, costo, ef, extra = '') => `<button class="op" data-a="${id === 'diezmo' ? 'cobrar' : 'turbio'}" data-v="${id}" ${W[id] ? 'disabled' : ''}><b>${n}</b><span></span><span class="costo">${W[id] || costo}</span><span></span>${extra}<span class="ef">${ef}</span>${id === 'diezmo' ? '' : '<span class="confirma">Toca otra vez para confirmar</span>'}</button>`;
    return `<div class="cine" data-noche>${BAJOMESA.dibuja(aud ? 'juez' : X.l.some(M.nervioso) ? 'declara' : 'maletin', s, 'Un maletín cambia de manos de noche')}</div>
      <p>${X.tot ? 'Cada trampa ayuda hoy y deja a alguien que lo sabe.' : 'Aquí hay atajos: dinero rápido, votos comprados, jueces que miran a otro lado. Cada uno deja a alguien que lo sabe. Puedes ganar el juego sin entrar nunca.'}</p>
      <div class="escondido"><span><b>Dinero escondido</b><small>No es del presupuesto: no paga obras ni deudas.</small></span><span class="num">${plata(X.din)}</span></div>
      ${X.pr || X.caso ? `<div class="pruebas"><span><b>${aud ? 'Piden tu prisión' : X.caso ? 'Tienes un caso abierto' : 'Pruebas en tu contra'}</b></span><b class="num ${pr >= O.ABRE ? 'baja' : ''}">${pr} de 100</b><div class="barra"><i style="width:${pr}%"></i><u style="left:${O.PRESO}%"></u></div><small>${aud ? X.caso.freno ? 'El juez aceptó postergar la audiencia. Habrá otra fecha.' : `La audiencia es al cerrar este ${turno}. Con ${O.PRESO} o más, vas a prisión.` : X.caso ? `Con ${O.PRESO}, la Fiscalía pide tu prisión. Mientras siga abierto, pierdes aprobación y apoyo en cada cierre.` : `Con ${O.ABRE}, la Fiscalía te abre un caso. Con ${O.PRESO}, pide tu prisión.`}</small></div>` : ''}
      ${X.l.length ? `<h3>Quién lo sabe</h3><div class="lista">${X.l.slice().sort((a, b) => M.nervioso(b) - M.nervioso(a) || a.uid - b.uid).map(y => { const c = M.callarC(y), ya = M.nervioso(y); return `<div class="sabe ${ya ? 'ya' : ''}"><span class="ico">${cara(y)}</span><span><b>${e(y.n)}</b><small>${e(y.rol)}. ${e(M.loSabe(y))}.</small><small>${ya ? '<b class="baja">Está por hablar: irá a la Fiscalía al cerrar.</b>' : 'Por ahora está en silencio.'}</small></span><button class="btn sec" data-a="calla" data-v="${y.uid}" ${c > X.din + 1e-9 ? 'disabled' : ''}>${c > X.din + 1e-9 ? `Callar cuesta ${plata(c)} escondidos` : `Pagar su silencio: ${plata(c)}`}</button></div>`; }).join('')}</div>` : ''}
      <h3>Qué puedes hacer</h3><div class="cupo"><span>Trampas este ${turno}</span><b>${X.hizo} de ${T}</b><div aria-hidden="true">${Array.from({ length: T }, (_, i) => `<i class="${i < X.hizo ? 'si' : ''}"></i>`).join('')}</div></div>
      <div class="lista">${carta('diezmo', 'Cobrar el diezmo de una obra', 'Eliges la obra y cuánto pedir', 'Entra dinero escondido. La obra sale peor y sube tu riesgo legal.')}
      ${carta('apoyo', `Comprar votos en el ${s.ni === 2 ? 'Congreso' : 'concejo'}`, `Cuesta ${plata(O.APOYO.c)} escondidos`, efs(M.resumen(s, O.APOYO.fx, 0)))}
      ${carta('juez', 'Presionar a un juez', `Cuesta ${plata(O.JUEZ.c)} escondidos`, `Si acepta: ${efs(M.resumen(s, O.JUEZ.fx, 0))}${aud ? ' y posterga tu audiencia' : ''}<br>Si te graba: ${efs(M.resumen(s, O.JUEZ.mal, 0))} y <span class="baja">pruebas <b>+${O.JUEZ.pruebas}</b></span>`, `<ul class="pide">${M.causaJuez(s).map(c => requisito(c)).join('')}</ul>`)}
      ${X.caso ? carta('confiesa', 'Confesar y devolver el dinero', 'Solo una vez en tu carrera', `Se cierra el caso y ya nadie puede delatarte. ${efs(M.resumen(s, O.CONFIESA.fx, 0))}`) : ''}</div>
      <p class="chico gris">También puedes pasar sobres cuando una obra va a votación y pagar víveres en campaña. Personajes y casos inventados.</p>`;
  }
  // Elegir de qué obra cobrar y cuánto
  function cobrar() {
    if (ocupado || M.turbios(s).diezmo) return;
    pon(`<button class="volver" data-a="v">Volver</button><h2 data-noche>Cobrar el diezmo</h2><p>La constructora te paga y recupera el dinero gastando menos en la obra. Alguien de adentro lo sabrá.</p>
      ${M.cobrables(s).map(o => `<h3>${e(o.n)}</h3><p class="chico gris">${e(o.lugar)}. Al terminar suma ${o.d} en ${M.nivel(s).temas[o.dim].toLowerCase()}.</p><div class="lista">${OSCURO.DIEZMO.map((D, k) => `<button class="op" data-a="si" data-v="${o.uid}:${k}"><b>${D.n}</b><span class="num sube">+${M.soles(s, M.diezmo(s, o, k))}</span><span class="ef">${D.t}: suma ${Math.max(1, Math.round(o.d * D.rinde))} en vez de ${o.d}. <span class="baja">Riesgo legal <b>+${D.r}</b></span></span><span class="confirma">Toca otra vez para confirmar</span></button>`).join('')}</div>`).join('')}`,
      { v: agenda, si: v => { const [u, k] = v.split(':'); trampa('diezmo', { obra: +u, k: +k }); } });
  }
  const ESCENA_DE = { diezmo: 'maletin', apoyo: 'sobre', calla: 'sobre', juez: 'juez', confiesa: 'confiesa' }, TITULO_DE = { diezmo: 'Cobraste el diezmo', apoyo: 'Votos comprados', calla: 'Silencio pagado', juez: 'Una llamada al juez', confiesa: 'Confesaste' };
  // Hace la trampa y devuelve la pantalla con lo que pasó
  function hecha(id, x) {
    const a = M.foto(s), n = s.osc.l.length, r = M.turbio(s, id, x); if (!r) return null; const l = M.cambios(s, a, M.foto(s)), y = s.osc.l.length > n && s.osc.l[s.osc.l.length - 1]; refresca(); animaHud(l); SONIDO.toca(r.ok ? 'mensaje' : 'falla');
    return { escena: ESCENA_DE[id], franja: r.ok ? 'NADIE VIO NADA' : 'TE GRABARON', t: r.ok ? TITULO_DE[id] : 'El juez no aceptó', html: `<p><b>${e(r.txt)}</b></p><ul class="efectos">${l.map(c => linea(c.n, dif(c), c.bueno)).join('')}</ul>${y ? `<p class="nota mal"><b>${e(y.n)}</b> ahora lo sabe. ${e(y.rol)}.</p>` : ''}`, ...(id === 'confiesa' ? { franja: 'ANTE LA FISCALÍA' } : {}) };
  }
  function trampa(id, x) { if (ocupado) return; const p = hecha(id, x); if (!p) return; ocupado = true; BAJOMESA.abre(s, p, () => { ocupado = false; verOscuro(); }); }
  // Alguien te espera para ofrecerte algo
  function cita() {
    const v = M.visita(s); if (ocupado || !v) return; ocupado = true; SONIDO.toca('aviso'); const X = s.osc, quita = p => { if (p) { X.vis = null; guarda(); } return p; }, dice = d => { const a = M.foto(s), r = M.rechaza(s, d), l = M.cambios(s, a, M.foto(s)); refresca(); animaHud(l); return { escena: v.escena, franja: 'TE FUISTE', t: d ? 'Lo denunciaste' : 'Dijiste que no', html: `<p><b>${e(r.txt)}</b></p>${l.length ? `<ul class="efectos">${l.map(c => linea(c.n, dif(c), c.bueno)).join('')}</ul>` : ''}` }; }, llanoFx = fx => llano(M.resumen(s, fx, 0));
    const si = v.id === 'contratista' ? OSCURO.DIEZMO.map((D, k) => ({ n: D.n, d: `${D.t}. Riesgo legal +${D.r}`, plata: '+' + M.soles(s, M.diezmo(s, v.obra, k)), f: () => quita(hecha('diezmo', { obra: v.obra.uid, k })) }))
      : v.id === 'operador' ? [{ n: 'Darle los sobres', d: llanoFx(OSCURO.APOYO.fx), plata: M.soles(s, OSCURO.APOYO.c), f: () => quita(hecha('apoyo')) }] : [{ n: 'Que haga la llamada', d: `Depende de tu apoyo político. Si sale bien: ${llanoFx(OSCURO.JUEZ.fx)}`, plata: M.soles(s, OSCURO.JUEZ.c), f: () => quita(hecha('juez')) }];
    BAJOMESA.abre(s, { escena: v.escena, franja: 'A SOLAS', t: v.n, html: `<p>${e(v.t)}</p>`, op: [...si, { n: 'Irme', d: 'No pasa nada', f: () => dice(false) }, { n: 'Denunciarlo', d: llanoFx(OSCURO.NIEGA), f: () => dice(true) }] }, () => { ocupado = false; sel = 0; regresa(); });
  }
  // ---------- concejo municipal y Congreso ----------
  const grupo = () => s.ni === 2 ? 'Congreso' : s.ni ? 'Concejo Metropolitano' : 'Concejo municipal';
  const mia = () => s.ni === 2 ? 'Tu bancada' : 'Tu lista', apoyo = () => `tu apoyo en el ${s.ni === 2 ? 'Congreso' : 'concejo'} (${Math.round(s.con)}%)`;
  const gente = n => s.ni === 2 ? cuenta(n, 'diputado', 'diputados') : cuenta(n, 'regidor', 'regidores');
  const cuando = t => M.mt(s) === 1 && t > s.t + 1 ? M.periodo(s, t).toLowerCase() : t > s.t ? { 6: 'el próximo semestre', 12: 'el próximo año' }[M.mt(s)] || 'el próximo mes' : { 6: 'este semestre', 12: 'este año' }[M.mt(s)] || 'este mes';
  // Hemiciclo: un punto por voto. Primero tu lista, luego las demás bancadas a favor y al final los votos en contra.
  function hemiciclo(v, hasta = 1e9) {
    const F = v.n > 100 ? 6 : v.n > 20 ? 3 : 2, r0 = v.n > 100 ? 52 : v.n > 20 ? 62 : 66, paso = v.n > 100 ? 14 : v.n > 20 ? 20 : 30, R = v.n > 100 ? 4.6 : v.n > 20 ? 7.5 : 11;
    const radios = Array.from({ length: F }, (_, i) => r0 + i * paso), tot = radios.reduce((a, b) => a + b, 0), p = []; let q = v.n;
    radios.forEach((r, i) => { const k = i === F - 1 ? q : Math.round(v.n * r / tot); q -= k; for (let j = 0; j < k; j++) { const a = Math.PI * (k === 1 ? .5 : j / (k - 1)); p.push([a, 150 - Math.cos(a) * r, 134 - Math.sin(a) * r]); } });
    p.sort((a, b) => a[0] - b[0]); const mios = v.lista.k - (v.lista.trato ? 0 : v.lista.dud);
    return `<svg class="hemi" viewBox="0 0 300 150" role="img" aria-label="${v.favor} votos a favor de ${v.n}">${p.map((x, i) => `<circle cx="${x[1].toFixed(1)}" cy="${x[2].toFixed(1)}" r="${R}" class="${i >= hasta ? 'espera' : i < mios ? 'mio' : i < v.favor ? 'si' : 'no'}"/>`).join('')}</svg>`;
  }
  const leyenda = v => { const mios = v.lista.k - (v.lista.trato ? 0 : v.lista.dud); return `<p class="leyenda"><span class="mio">${mia()}: ${mios}</span><span class="si">Otros a favor: ${v.favor - mios}</span><span class="no">En contra: ${v.n - v.favor}</span></p>`; };
  const pide = o => [o.c ? 'cuesta ' + M.soles(s, o.c) : '', o.negro ? `cuesta ${M.soles(s, o.negro)} de tu dinero escondido y alguien más lo sabrá` : '', ...M.resumen(s, o.fx, 0).map(x => `${x.n.toLowerCase()} ${x.txt}`), o.compromiso ? `plazo: hasta ${cuando(M.plazo(s))}` : '', o.demora ? `la obra termina ${{ 6: 'un semestre', 12: 'un año' }[M.mt(s)] || 'un mes'} después` : ''].filter(Boolean).join(', ');
  const trato = (o, i, puesto) => `<button class="trato ${o.negro ? 'negro' : ''}" data-a="trato" data-v="${i}:${o.id}" aria-pressed="${!!puesto}" ${o.ok ? '' : 'disabled'}><b>${e(o.n)}</b><small>${e(o.ok ? pide(o) : o.no)}</small></button>`;
  // Quién vota qué y los tratos que puedes hacer
  const bancas = (v, tratos) => { const L = v.lista; return `${L.dud ? `<div class="banca ${L.trato ? 'si' : ''}"><b>Dudosos de ${mia().toLowerCase()}</b><span class="num">${L.dud}</span><p>Son de los tuyos, pero ${L.trato ? 'con esto votan contigo' : 'hoy no te siguen'}. Habrá menos si sube ${apoyo()}.</p>${trato(L.op[0], 'lista', L.trato)}</div>` : ''}
        ${v.b.slice().sort((a, b) => a.si - b.si).map(b => `<div class="banca ${b.si || b.trato ? 'si' : ''}"><b>${e(b.n)}</b><span class="num">${b.k}</span><p>${b.si ? `Votan a favor. ${e(b.por)}.` : b.trato ? 'Votan a favor si cumples el trato.' : `Votan en contra. ${e(b.cerrado ? b.por + '. ' + b.cerrado : b.por + '. ' + b.quiere)}`}</p>${b.si ? '' : b.op.map(o => trato(o, b.i, b.trato && b.trato.id === o.id)).join('')}</div>`).join('')}`; };
  function votacion(id, o, m) {
    const N = M.nivel(s), ob = { z: id, dim: o.dim, directa: m.id === 'directa' }, tratos = {}; sale(); MAPA.vuela(o.pos);
    const dibuja = () => {
      const v = M.votos(s, ob, tratos), y = panel.scrollTop, total = m.c + v.costo, alcanza = GU.on() ? v.costo <= s.p && alcanzaObra(m.c) : total <= s.p;
      pon(`<button class="volver" data-a="v">${trazada(o) ? 'Volver al mapa' : 'Volver a la zona'}</button><div><h2>${e(o.n)}</h2><p>${m.id === 'directa' ? 'Adjudicación directa' : 'Licitación'} en ${e(o.lugar)}. ${s.ni === 2 ? 'Cambia el presupuesto del país' : 'Cambia el presupuesto'} y necesita <b>${v.hacen} de ${v.n} votos</b>.</p></div>
        <div>${hemiciclo(v)}${leyenda(v)}</div>
        ${bancas(v, tratos)}
        <div class="pie"><button class="btn" data-a="ya" ${v.pasa && alcanza ? '' : 'disabled'}>${!v.pasa ? `Te ${v.falta === 1 ? 'falta 1 voto' : `faltan ${v.falta} votos`}` : alcanza ? `Llevar a votación con ${v.favor} votos` : 'No te alcanza el presupuesto'}</button><span class="gris chico">Obra ${M.soles(s, m.c)}${v.costo ? ` más acuerdos ${M.soles(s, v.costo)}. Total ${M.soles(s, total)}` : ''}. ${GU.on() ? `La obra se paga por etapas y puedes comprometer ${M.soles(s, paraObra())}` : `Tienes ${M.soles(s, s.p)}`}. ${mantener(o, m.c)}.</span></div>`, {
        v: () => trazada(o) ? otraVez(id, o) : zona(id), trato: x => { const [i, t] = x.split(':'); if (tratos[i] === t) delete tratos[i]; else tratos[i] = t; dibuja(); },
        ya: () => { const a = M.foto(s), r = M.construye(s, id, trazada(o) ? o : o.id, m.id, tratos); if (r) cuentaVotos(o, r, a); } }); panel.scrollTop = y;
    }; dibuja(); panel.scrollTop = 0;
  }
  function cuentaVotos(o, r, antes, lema) {
    const v = r.v, sigue = () => tirada(o.n, r, regresa, antes, 'Seguir', false, lema); if (quieto()) return sigue();
    ocupado = true; guarda(); const t0 = performance.now(), D = 2200; pon(`<h2>Votación: ${e(o.n)}</h2><div id="sala"></div><p class="num conteo" id="cta"></p>`); let ya = -1;
    const paso = t => {
      const k = Math.min(v.n, Math.floor((t - t0) / D * v.n)); if (k !== ya && k >= 0) { ya = k; const f = Math.min(k, v.favor); $('sala').innerHTML = hemiciclo(v, k); $('cta').textContent = `${f} a favor, ${k - f} en contra`; }
      k < v.n ? requestAnimationFrame(paso) : setTimeout(() => { ocupado = false; sigue(); }, 900);
    }; requestAnimationFrame(paso);
  }
  // ---------- el rival ----------
  const filaRival = () => { const c = s.crit && !s.crit.hecha; return `<button class="fila ${c ? 'carta' : ''}" data-a="rival"><span class="ico cara">${DEBATE.retrato(s)}</span><span><b>${e(s.riv.n)}</b><small>${c ? 'Tu rival acaba de criticarte' : 'Tu rival'}. Fuerza: ${Math.round(s.riv.f)} de 100</small></span></button>`; };
  function rival() {
    if (ocupado || s.fase !== 'gestion') return; sale(); const R = s.riv, E = M.estilo(s), c = s.crit && !s.crit.hecha ? s.crit : null; MAPA.elige(c ? c.z : ''); const nz = c ? (M.nivel(s).zonas.find(x => x.id === c.z) || { n: M.nivel(s).corto }).n : '';
    pon(`<button class="volver" data-a="v">Volver</button><div class="ficha"><span class="cara">${DEBATE.retrato(s)}</span><div><h2>${e(R.n)}</h2><p>${e(E.n)}. ${R.ganadas ? `Ya le ganaste ${cuenta(R.ganadas + 1, 'elección', 'elecciones')}.` : 'Perdió contra ti y quiere la revancha.'}</p></div></div>
      <div class="lista"><div class="ind"><span>Fuerza</span><div class="barra"><i style="width:${R.f}%;background:var(--rosa)"></i></div><b>${Math.round(R.f)}</b></div></div>
      ${c ? `<div class="cita"><b>Declaró a la prensa:</b>«${e(c.t)}»</div><div class="lista">${RIVALES.RESPUESTAS.map((o, i) => opcion(o, i, 0, true, 'op', undefined, RESPUESTAS.miniLugar(s, i, nz))).join('')}</div><p class="chico gris">Responder no gasta agenda. Si no respondes: ${efs(M.resumen(s, RIVALES.NO, 0))}</p>` : `<p>${s.crit ? 'Ya le respondiste en este periodo.' : 'Todavía no dice nada de ti.'}</p>`}
      <p class="nota">${e(E.t)}</p><p class="nota mal">Punto débil: ${e(baja(E.debil))} Recuérdalo para el debate.</p>
      <p class="chico gris">Crece cuando dejas problemas sin atender o baja tu aprobación. ${s.ni === 2 ? 'Si pasa de 60, junta votos contra ti en el Congreso.' : 'Mientras más fuerte llegue, menos votos tendrás en la siguiente elección.'}</p>`,
      { v: regresa, op: i => { const o = RIVALES.RESPUESTAS[+i], a = M.foto(s), r = M.responde(s, +i); if (!r) return; ocupado = true; guarda(); RESPUESTAS.actua(s, +i, nz, r, () => { ocupado = false; tirada(o[0], r, regresa, a, 'Seguir', true); }); } });
  }
  const baja = t => t[0].toLowerCase() + t.slice(1);
  function debate() {
    if (!$('hud').hidden) mapaVotos(); pon(`<h2>El debate</h2>${tendencia()}`); DEBATE.abre(s, guarda, () => { guarda(); urna(); });
  }
  function concejo() {
    if (GU.on() && s.ni === 2 && M.GD.sinDiputados(s)) { if (ocupado) return; sale(); MAPA.elige(''); return pon(`<button class="volver" data-a="v">Volver</button><h2>${grupo()}</h2>${GU.enCongreso()}`, { v: regresa }); }
    if (ocupado) return; sale(); MAPA.elige(''); const v = M.votos(s), g = s.ni === 2 ? 'diputados' : 'regidores';
    pon(`<button class="volver" data-a="v">Volver</button><div><h2>${grupo()}</h2><p>${gente(v.n)}. Para aprobar una obra grande necesitas ${v.hacen} votos.</p>${s.mocion ? `<p class="nota mal">Hay una moción de vacancia. Si al cerrar este periodo tu apoyo (${Math.round(s.con)}%) sigue debajo de ${M.vaca(s)}%, ${s.ni === 2 ? 'Diputados y el Senado te vacan' : 'dejas el cargo'}. Súbelo con acuerdos y mejor aprobación.</p>` : ''}</div>
      <div>${hemiciclo(v)}${leyenda(v)}</div>
      <div class="banca si"><b>${mia()}</b><span class="num">${v.lista.k}</span><p>${v.lista.dud ? `${v.lista.k - v.lista.dud} te siguen siempre y ${v.lista.dud} ${v.lista.dud === 1 ? 'duda' : 'dudan'}. Dudan menos si sube ${apoyo()}.` : 'Hoy todos te siguen.'}</p></div>
      ${v.b.map(b => `<div class="banca ${b.aliada ? 'si' : ''}"><b>${e(b.n)}</b><span class="num">${b.k}</span><p>${b.aliada ? 'Aliados.' : 'Opositores.'} ${e(b.quiere)} Les importa: ${e(b.tema)}.</p>${b.deb ? `<p class="nota mal">Les debes una obra en ${e(M.zdef(s, b.deb.z).n)}. Plazo: ${cuando(b.deb.t)}.</p>` : ''}</div>`).join('')}
      <p class="chico gris">${s.ni === 2 ? 'Tú no votas en el Congreso ni tienes mayoría asegurada.' : `La ley le da a la lista ganadora más de la mitad de los ${g}, pero cada uno vota por su cuenta. Tú solo votas para desempatar.`} Las obras chicas no pasan por aquí: ya están en tu presupuesto.</p>${GU.enCongreso()}`, { v: regresa, dis: GU.disuelve });
  }
  // La portada del día siguiente, cuando se ignoró una protesta
  const portada = (f, i) => `<article class="portada"><header><b>Portada del día</b><span>${e(M.periodo(s, Math.max(0, s.t - 1)))}</span></header><h3>${e(f.t)}</h3>${f.esc && !i ? `<div class="retrato">${BAJOMESA.dibuja(f.esc, s, 'Un testigo declara ante la Fiscalía')}</div>` : i ? '' : `<div class="retrato">${ESCENAS.dibuja('vecinos', null, 'Vecinos protestan con carteles')}</div>`}<p>${e(f.b)}</p></article>`;
  function cierra(k = 1) {
    if (crisis(() => cierra())) return; sale(); const t0 = s.t, x = M.foto(s); let antes = M.periodo(s); const r = k > 1 ? M.adelanta(s, k) : M.termina(s); if (!r) return agenda(); if (r.k > 1) antes = `${antes.split(' ')[0]} a ${M.periodo(s, t0 + r.k - 1).toLowerCase()}`; const l = M.cambios(s, x, M.foto(s)).filter(c => c.k !== 'q'); refresca(true); animaHud(l); MAPA.encuadra();
    const ap = l.find(c => c.k === 'a'), invitan = s.fase === 'gestion' && !r.consulta && s.obras.some(o => o.lista && porInaugurar(o)); if (ap) SONIDO.toca(ap.bueno ? 'logro' : 'falla'); if (invitan) SONIDO.toca('mensaje', 1);
    const no = r.n.filter(n => !n.c); pon(`<h2>${e(antes)}</h2>${l.length ? '<p>Qué cambió al cerrar y por qué.</p>' : ''}${(r.fotos || []).map(portada).join('')}${tabla(l, 0, r.cau)}
      ${no.length ? `<h3>Noticias</h3><div class="lista">${no.map(n => `<p class="nota ${n.m ? 'mal' : ''}">${e(n.t)}</p>`).join('')}</div>` : ''}<div class="pie">${invitan ? `<button class="btn sec" data-a="b">Te invitaron a inaugurar ${M.invitaciones(s).length > 1 ? M.invitaciones(s).length + ' obras' : 'una obra'}</button>` : ''}<button class="btn" data-a="s">Seguir</button></div>`, { b: () => { tab = 'agenda'; hud(); bandeja(); }, s: () => { const va = () => { tab = 'agenda'; hud(); pantalla(); }; r.consulta ? consulta(r.consulta, va) : va(); } }); animaTabla(l);
  }

  // ---------- ascenso ----------
  function balance() {
    ponVista('');
    const x = s.tray[s.tray.length - 1], N2 = C.NIVELES[s.ni + 1];
    pon(`<h2>Termina tu mandato en ${e(x.corto)}</h2><p>Cierras con <b>${x.aprob}% de aprobación</b>, ${cuenta(x.obras, 'obra entregada', 'obras entregadas')} y ${PR(x.resueltos)}.${x.m ? ` Tu puntaje: <b>${puntosDe(x)}</b> de 1000.` : ''}</p>
      <p class="nota ${x.cumplida ? '' : 'mal'}">${x.cumplida ? 'Cumpliste' : 'No cumpliste'} tu promesa: ${e(x.promesa)}.</p>${GU.cobrado(x.plan)}
      ${s.puede ? `<p>Un partido te invita a postular a <b>${e(M.genero(s, N2.cargo))}</b>. Tu historial viaja contigo.</p>` : '<p>Para postular a un cargo mayor necesitas al menos 45% de aprobación y buena reputación. Esta vez ningún partido te llama.</p>'}
      ${x.m ? `<div class="dos"><button class="btn sec" data-a="ver">Ver el resumen</button>${s.prueba ? '' : '<button class="btn sec" data-a="rk">Ver el ranking</button>'}</div>` : ''}
      <div class="pie">${s.puede ? '<button class="btn" data-a="si">Postular</button>' : ''}<button class="btn sec" data-a="no">Retirarme aquí</button></div>`,
      { si: () => { M.campana(s); entraCampana(); }, no: () => { M.retira(s); refresca(); final(); }, ver: () => RESUMEN.abre(s, x), rk: () => LG.ranking(LOGROS.tabla(x, s.dist)) });
    if (x.m && !x.visto) { x.visto = true; guarda(); RESUMEN.abre(s, x); }
  }
  async function entraCampana() { hud(); campana(); guarda(); await mapaVotos(); }
  async function mapaVotos() { ponVista(''); try { await MAPA.abre(C.NIVELES[s.ni + 1]); } catch (x) { console.warn(x); } MAPA.marca([]); MAPA.rotulosVisibles(false); MAPA.votos([]); margen(); MAPA.encuadra(undefined, false, 'fija'); $('hud').hidden = true; $('capas').hidden = true; }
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
  const FIN = { revocatoria: 'Los vecinos te revocaron', legado: 'Completaste la carrera hasta la presidencia', retiro: 'Te retiraste con la puerta abierta', sin_partido: 'Ningún partido te llamó', derrota: 'Te quedaste a una elección', vacancia: 'Te sacaron del cargo', quiebra: 'Te quedaste sin dinero y quebraste', fiscalia: 'Terminaste en la Fiscalía', prision: 'Terminaste en prisión' };
  const finTxt = () => FIN[s.motivo] + (s.despues === 'preso' ? ' y dos años después caíste en prisión' : '');
  function final() {
    ponVista('');
    if (s.motivo === 'legado') SONIDO.toca('triunfo'); else if (s.motivo === 'vacancia' || s.motivo === 'quiebra' || s.motivo === 'fiscalia' || s.motivo === 'prision') SONIDO.toca('derrota');
    hud(); $('hud').hidden = true; $('capas').hidden = true; const u = s.tray[s.tray.length - 1];
    pon(`<h2>${finTxt()}</h2>${s.despues === 'libre' ? `<p class="nota">${s.osc.l.length ? `${cuenta(s.osc.l.length, 'persona sabe', 'personas saben')} lo que hiciste. Hasta hoy, no hubo cárcel para ti.` : 'Lo que hiciste bajo la mesa no te llevó a la cárcel. Esta vez.'}</p>` : ''}<div class="tarjeta"><img alt="Tarjeta con tu carrera completa">${RESUMEN.acciones}</div>
      <div class="lista">${s.tray.map((t, i) => t.m ? `<button class="fila" data-a="ver" data-v="${i}"><span class="ico num" style="background:${MAPA.color(t.aprob)};color:${t.aprob > 42 && t.aprob < 72 ? 'var(--tinta)' : '#fff'}">${t.aprob}</span><span><b>${e(t.cargo)}</b><small>${puntosDe(t)}. Ver el resumen de ${t.de} a ${t.a}</small></span></button>` : `<p class="nota">${e(t.cargo)}, ${t.de} a ${t.a}: ${t.aprob}% de aprobación.</p>`).join('')}</div>
      ${LG.boton()}
      <div class="pie"><button class="btn" data-a="n">Jugar otra vez</button></div>`, {
      logros: () => LG.abre(), ranking: () => LG.ranking(),
      ver: i => RESUMEN.abre(s, s.tray[+i]),
      n: async () => { try { localStorage.removeItem(CUENTA.k(clave())); } catch { } if (ranura()) CUENTA.cambio(ranura()); cuadro.dist = s.dist; s = null; ponVista(''); hud(); inicio(); margen(); fondo(); }
    });
    RESUMEN.carrera(panel.querySelector('.tarjeta'), s, finTxt()).catch(x => console.warn(x));
    const resumen = () => { if (u && u.m && !u.visto) { u.visto = true; guarda(); RESUMEN.abre(s, u); } };
    if ((s.motivo === 'prision' || s.despues === 'preso') && !s.vioReja) {
      s.vioReja = true; guarda(); ocupado = true; SONIDO.toca('derrota'); const x = s.motivo === 'prision';
      BAJOMESA.abre(s, { escena: 'reja', franja: x ? 'PRISIÓN PREVENTIVA' : 'DOS AÑOS DESPUÉS', t: x ? 'Se cerró la reja' : 'Ya sin el cargo, hablaron', html: `<p>${x ? `La Fiscalía juntó ${Math.round(s.osc.pr)} puntos de pruebas y el juez no dudó. Esperarás el juicio en una celda.` : 'Sin poder no hubo quien callara a nadie. Los que sabían contaron todo y un juez ordenó tu captura.'}</p><p class="chico gris">Hiciste ${cuenta(s.osc.tot, 'trampa', 'trampas')} en tu carrera. Personajes y hechos inventados.</p>`, boton: 'Ver mi carrera' }, () => { ocupado = false; resumen(); });
    } else resumen();
  }

  // ---------- arranque ----------
  async function fondo() { try { MAPA.marca([]); MAPA.cuadras([]); const N = elegido(); await MAPA.abre(N); if (N !== elegido()) return; MAPA.vias([]); if (!s) { const v = Object.fromEntries(N.zonas.map(z => [z.id, M.calidad({ ni: 0, dist: N.fuente }, { id: z.id, q: z.q })])); MAPA.pinta(v); TRANSFORMA.estado(N.fuente, v); } } catch (x) { console.warn(x); } MAPA.encuadra(undefined, true, 'fija'); }
  async function arranca(d) {
    if (CUENTA.activa && !(d && d.s)) await CUENTA.trae(4000);          // si seguiste en otro equipo, primero llega esa partida
    if (typeof maplibregl === 'undefined') globalThis.maplibregl = {}; MAPA.init('mapa', zona); botonCamara();
    for (const n of C.NIVELES.slice(1)) { M.lugares[n.fuente] = {}; for (const z of n.zonas) M.lugares[n.fuente][z.id] = { sitio: z.s.map(x => [x[0], [x[1], x[2]]]) }; }
    if (d && d.s) { s = M.migra(d.s); entra(); } else { inicio(); margen(); fondo(); }
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { margen(); if (cine() || !s || !s.zonas) MAPA.encuadra(0, !s || amplio, 'fija'); }, 150); });
  }
  const h = globalThis.claude && claude.hot; if (h && h.snapshot) h.snapshot(() => ({ s: s && s.fase !== 'promesa' ? s : null }));
  if (h && h.ready) h.ready(arranca); else arranca(h && h.data);
  globalThis.JUEGO = { get s() { return s; }, set s(x) { s = x; }, entra };
}
