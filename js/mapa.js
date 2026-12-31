// Mapa: dibuja cada nivel con MapLibre. Si el navegador no tiene WebGL, el juego sigue con la lista de zonas.
(function (g) {
  const RAMPA = [[15, [200, 40, 38]], [35, [235, 94, 52]], [50, [250, 184, 60]], [63, [142, 190, 96]], [80, [20, 140, 112]]];
  function color(v, mezcla = 0) {
    let a = RAMPA[0], b = RAMPA[0]; for (const r of RAMPA) { b = r; if (v <= r[0]) break; a = r; }
    const t = a === b ? 0 : Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0])));
    return 'rgb(' + a[1].map((x, i) => Math.round((x + (b[1][i] - x) * t) * (1 - mezcla) + 255 * mezcla)).join(',') + ')';
  }
  const cache = {}, FC = f => ({ type: 'FeatureCollection', features: f }), F = (geometry, properties = {}) => ({ type: 'Feature', properties, geometry });
  const lee = async u => cache[u] || (cache[u] = await fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json(); }));
  let map, listo, vivo = false, nivel = null, cual = null, marcas = [], rotulos = {}, alTocar = () => { }, datos = null, ultimo = null, pad = {};
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- cámara ----------
  // Cómo se mueve el mapa mientras se juega. 'quieta': decidir no lo mueve; el lugar brilla y un botón ofrece ir. 'suave': solo se desliza si el lugar no se ve, y si se decide muy seguido va únicamente al último. 'cine': vuela a cada lugar.
  const CAMARAS = ['quieta', 'suave', 'cine'], LEJOS = 13.3, SIN = { top: 0, left: 0, right: 0, bottom: 0 }; let camara = 'quieta', destino = null, halo = null, boton = null, previa = null, yendo = null, relojCam = 0, relojCorte = 0;
  try { const c = localStorage.getItem('gobernanza-camara'); if (CAMARAS.includes(c)) camara = c; } catch { }
  const cine = () => camara === 'cine', hueco = () => [(pad.left - pad.right) / 2, (pad.top - pad.bottom) / 2], vista = () => ({ center: map.getCenter(), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() });
  const velo = v => { map.getCanvasContainer().style.opacity = v; };
  function espera() { clearTimeout(relojCam); relojCam = 0; }          // olvida lo que estaba por moverse
  function suelta() { espera(); if (relojCorte) { clearTimeout(relojCorte); relojCorte = 0; velo(''); } yendo = null; }
  // Cambia de vista sin recorrer el camino: se funde y aparece en el lugar nuevo
  function corte(c) { suelta(); map.stop(); yendo = c; const pon = () => { relojCorte = 0; map.jumpTo(c); yendo = null; velo(''); }; if (quieto()) return pon(); velo(0); relojCorte = setTimeout(pon, 190); }
  function desliza(c, ms) { suelta(); map.easeTo({ ...c, duration: quieto() ? 0 : ms }); }
  // Centro que deja `pos` en medio de la parte libre del mapa, sin tocar el zoom
  function hacia(pos) { const p = map.project(pos), h = hueco(), e = map.getContainer(); return map.unproject([p.x - h[0], p.y - h[1]].map((v, i) => Math.max(-4 * e.clientWidth, Math.min(5 * e.clientWidth, v)))); }
  const pantalla = pos => { const p = map.project(pos), e = map.getContainer(); return { p, W: e.clientWidth, H: e.clientHeight }; };
  // ¿Se ve ese punto en la parte del mapa que no tapan los paneles?
  function seVe(pos) { const { p, W, H } = pantalla(pos); return p.x > pad.left + 10 && p.x < W - pad.right - 10 && p.y > Math.min(pad.top, H * .25) + 30 && p.y < H - pad.bottom - 6; }
  // Va a un punto: si está cerca se desliza a la misma altura; si está a varias pantallas, corta, para que no pase media ciudad por delante
  function lleva(pos) { const { p, W, H } = pantalla(pos), h = hueco(), d = Math.hypot(p.x - W / 2 - h[0], p.y - H / 2 - h[1]) / Math.max(W, H), c = { center: pos, offset: h, padding: SIN }; if (d > 2.5) return corte(centrado(pos, vista())); desliza(c, 700 + 350 * d); }
  // jumpTo no acepta desplazamiento: calcula el centro que deja `pos` en medio de la parte libre
  function centrado(pos, v) { const t = map.transform, h = hueco(), k = 512 * 2 ** v.zoom, b = -v.bearing * Math.PI / 180, x = -h[0], y = -h[1] / Math.cos((v.pitch || 0) * Math.PI / 180), m = maplibregl.MercatorCoordinate.fromLngLat(pos); return { ...v, padding: SIN, center: new maplibregl.MercatorCoordinate(m.x + (x * Math.cos(b) + y * Math.sin(b)) / k, m.y + (-x * Math.sin(b) + y * Math.cos(b)) / k).toLngLat() }; }
  // Una herramienta, una visita o una ceremonia sí necesitan su propia vista: se recuerda la que había y se devuelve al salir
  function recuerda() { if (!previa) previa = yendo || vista(); }
  function devuelve() { if (!previa) return false; const c = previa; previa = null; camara === 'quieta' ? corte(c) : desliza(c, 800); return true; }
  function enfoca(pos) {
    destino = pos || null; if (halo) { halo.remove(); halo = null; }
    if (destino) { const el = document.createElement('div'); el.className = 'halo'; el.innerHTML = '<i></i>'; halo = new maplibregl.Marker({ element: el }).setLngLat(destino).addTo(map); } ofrece();
  }
  // El botón sale si el lugar no se ve, o si el mapa está tan lejos que no se distingue
  function ofrece() {
    if (!boton) return; if (!destino || modo || cine() || relojCam || relojCorte) { boton.hidden = true; return; } const ve = seVe(destino), lejos = map.getZoom() < LEJOS; boton.hidden = ve && !lejos; if (boton.hidden) return;
    const { p, W, H } = pantalla(destino), h = hueco(); boton.querySelector('span').textContent = ve ? 'Acercar el mapa' : 'Ver en el mapa'; boton.querySelector('svg').style.rotate = ve ? '0deg' : Math.round(Math.atan2(p.y - H / 2 - h[1], p.x - W / 2 - h[0]) * 180 / Math.PI + 90) + 'deg';
  }
  // Ir porque el jugador lo pidió
  function ve(pos) { if (map.getZoom() >= LEJOS) return seVe(pos) || lleva(pos); suelta(); vuelo(pos); }
  function ponCamara(c) { if (!CAMARAS.includes(c)) return; camara = c; try { localStorage.setItem('gobernanza-camara', c); } catch { } if (!vivo) return; previa = null; espera(); enfoca(null); }
  function creaBoton(el) {
    boton = document.createElement('button'); boton.type = 'button'; boton.id = 'vermapa'; boton.hidden = true; boton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3l8 9h-5v9H9v-9H4z"/></svg><span></span>'; boton.addEventListener('click', () => destino && ve(destino)); el.after(boton);
    map.on('moveend', ofrece); map.on('movestart', e => { boton.hidden = true; if (e.originalEvent) espera(); });
  }

  function init(el, toca) {
    alTocar = toca; el = document.getElementById(el);
    try {
      map = new maplibregl.Map({ container: el, pixelRatio: CALIDAD.nitidez(), attributionControl: false, center: [-77.008, -12.192], zoom: 12.2, pitch: 48, bearing: -18, maxPitch: 65, minZoom: 2.5, maxZoom: 19, antialias: true,
        style: { version: 8, sources: {}, layers: [{ id: 'fondo', type: 'background', paint: { 'background-color': '#eadcbf' } }] } });
      vivo = true; ALTURA.inicia(map); CALIDAD.inicia(map); const lejos = () => el.classList.toggle('lejos', nivel === 'distrito' ? map.getZoom() < 13.3 : map.getZoom() < 5.4); map.on('zoom', lejos); map.on('idle', lejos); map.on('moveend', () => { relieve(); sigueCiudad(); }); map.on('render', ALTURA.apoya); listo = new Promise(r => map.once('load', r)); map.on('styleimagemissing', e => dibujaNombre(e.id)); map.on('error', e => /abort/i.test(e.error && e.error.message) || console.warn('mapa', e.error && e.error.message));
      map.on('click', e => { if (modo) return modo.punto ? modo.punto([e.lngLat.lng, e.lngLat.lat], 78271.5 * Math.cos(e.lngLat.lat * Math.PI / 180) / 2 ** map.getZoom()) : tocaCuadra(e.point, true); const c = ['zonas', 'miembros'].filter(l => map.getLayer(l)); if (!c.length) return; const f = map.queryRenderedFeatures(e.point, { layers: c })[0]; if (f && f.properties.id && f.properties.id !== 'morro') alTocar(f.properties.id); });
      escuchaPincel(); creaBoton(el);
    } catch (e) { vivo = false; el.classList.add('sinmapa'); console.warn('Sin WebGL', e.message); }
    return vivo;
  }
  // ---------- cuadras: calles de tierra, en obra y pavimentadas, y el modo para elegirlas ----------
  // `modo`: { z, toca(id, pinta), fuera(id zona), avenida() } mientras se eligen calles; null el resto del tiempo
  let modo = null, firmaCu = '', pincel = false, relojCu = 0;
  const REAL_CU = { t: '#a08360', h: '#857a6a', b: '#6b6f71', o: '#ff7a1a', n: '#3f4447', g: '#7d8a8f' };
  const COLOR_CU = { t: '#a9713f', h: '#d9962e', b: '#8fa3a8', o: '#ff7a1a', n: '#39474e', g: '#7d8a8f' };
  const colorCu = C => ['case', ['boolean', ['feature-state', 'tapa'], false], C.t, ['match', ['get', 'e'], ...Object.entries(C).flat(), '#fff']];
  // Las calles se dibujan solo de cerca: de lejos ya se ven en la foto. Mientras se eligen calles se pinta la red del distrito, a cualquier distancia y con colores que se distinguen.
  const cerca = (a, b) => ['interpolate', ['linear'], ['zoom'], CIUDAD.DESDE, a, CIUDAD.LLENO, b];
  function pistas(m) {
    const p = (l, k, v) => map.getLayer(l) && map.setPaintProperty(l, k, v), v = ['case', ['==', ['get', 'd'], 1], 1, .6];
    p('calles', 'line-opacity', m ? v : 0); p('borde', 'line-opacity', m ? .9 : 0); for (const l of NOMBRES) if (map.getLayer(l)) map.setLayoutProperty(l, 'visibility', m ? 'none' : 'visible'); p('cuadras', 'line-color', colorCu(m ? COLOR_CU : REAL_CU));
  }
  function capasCuadras(L, w) {
    map.addSource('cuadras', { type: 'geojson', data: FC([]), tolerance: .2 }); const tapa = ['boolean', ['feature-state', 'tapa'], false];
    map.addLayer({ id: 'cuadras', type: 'line', source: 'cuadras', layout: L, paint: { 'line-color': colorCu(REAL_CU), 'line-width': w } });
    map.addLayer({ id: 'cuadras-eje', type: 'line', source: 'cuadras', minzoom: 14.5, filter: ['==', ['get', 'e'], 'n'], paint: { 'line-color': '#ffd257', 'line-width': esc(.3, 1.6), 'line-dasharray': [5, 5], 'line-opacity': ['case', tapa, 0, 1] } });
  }
  // l: [{ id, l: coordenadas, e: estado, z }]. Solo vuelve a cargar si algo cambió.
  function cuadras(l) {
    if (!vivo || !map.getSource('cuadras')) return; const f = l.length + ':' + l.reduce((h, c) => (Math.imul(h, 31) + c.id * 7 + c.e.charCodeAt(0)) | 0, 7); if (f === firmaCu) return; firmaCu = f;
    map.getSource('cuadras').setData(FC(l.map(c => ({ ...F({ type: 'LineString', coordinates: c.l }, { e: c.e, i: c.id, z: c.z }), id: c.id }))));
  }
  // Las cuadras pasan de tierra a su estado final una por una
  function asfalta(ids, ms = 1500) {
    clearInterval(relojCu); if (!vivo || quieto() || !ids.length || !map.getSource('cuadras')) return; const pon = (i, v) => map.setFeatureState({ source: 'cuadras', id: i }, { tapa: v }); ids.forEach(i => pon(i, true)); let k = 0;
    relojCu = setInterval(() => { if (k >= ids.length || !map.getSource('cuadras')) return clearInterval(relojCu); pon(ids[k++], false); }, Math.max(35, ms / ids.length));
  }
  function tocaCuadra(p, clic) {
    if (!modo || !map.getLayer('cuadras-toque')) return; const r = clic ? 12 : 5, l = map.queryRenderedFeatures([[p.x - r, p.y - r], [p.x + r, p.y + r]], { layers: ['cuadras-toque'] });
    if (l.length) {          // de las que caen bajo el dedo, la más cercana
      const d = f => { const q = (f.geometry.type[0] === 'M' ? f.geometry.coordinates : [f.geometry.coordinates]).map(c => c.map(x => map.project(x))); let me = 1e9; for (const c of q) for (let i = 1; i < c.length; i++) { const dx = c[i].x - c[i - 1].x, dy = c[i].y - c[i - 1].y, t = Math.max(0, Math.min(1, ((p.x - c[i - 1].x) * dx + (p.y - c[i - 1].y) * dy) / (dx * dx + dy * dy || 1))); me = Math.min(me, Math.hypot(p.x - c[i - 1].x - dx * t, p.y - c[i - 1].y - dy * t)); } return me; };
      return modo.toca(l.map(f => [d(f), f.properties.i]).sort((a, b) => a[0] - b[0])[0][1], !clic);
    }
    if (!clic) return; const av = map.queryRenderedFeatures([[p.x - r, p.y - r], [p.x + r, p.y + r]], { layers: ['calles'] }).some(f => f.properties.k < 3 && f.properties.d === 1); if (av) return modo.avenida();
    const z = map.queryRenderedFeatures(p, { layers: ['zonas'] })[0]; if (z && z.properties.id !== modo.z && z.properties.id !== 'morro') modo.fuera(z.properties.id);
  }
  // Mueve un vehículo por varios tramos seguidos. paso(i): llegó a la parada i. fin(): terminó. Devuelve cómo cortarlo.
  function recorre(tramos, html, ms, paso, fin) {
    if (!vivo || quieto() || !tramos.length) { tramos.forEach((_, i) => paso(i)); fin(); return () => { }; } const el = document.createElement('div'); el.className = 'camion'; el.innerHTML = html; const m = new maplibregl.Marker({ element: el }).setLngLat(tramos[0][0]).addTo(map); let i = 0, t0 = performance.now(), cuadro = 0, on = true;
    const k = Math.cos(tramos[0][0][1] * Math.PI / 180), lar = tramos.map(l => { const s = [0]; for (let j = 1; j < l.length; j++) s.push(s[j - 1] + Math.hypot((l[j][0] - l[j - 1][0]) * k, l[j][1] - l[j - 1][1])); return s; }), dur = lar.map(s => s[s.length - 1]), tot = dur.reduce((a, b) => a + b, 0) || 1;
    const va = t => { if (!on) return; const l = tramos[i], s = lar[i], D = Math.max(350, ms * dur[i] / tot), f = Math.min(1, Math.max(0, (t - t0) / D)), d = f * dur[i]; let j = 1; while (j < s.length - 1 && s[j] < d) j++; const q = (d - s[j - 1]) / (s[j] - s[j - 1] || 1); m.setLngLat([0, 1].map(x => l[j - 1][x] + (l[j][x] - l[j - 1][x]) * Math.min(1, q))); if (f >= 1) { paso(i); i++; t0 = t + 180; if (i >= tramos.length) { on = false; setTimeout(() => m.remove(), 1200); return fin(); } } cuadro = requestAnimationFrame(va); };
    cuadro = requestAnimationFrame(va); return () => { on = false; cancelAnimationFrame(cuadro); m.remove(); };
  }
  // Láminas: dibujos propios de las obras a mano. fs: [[geometría, propiedades]]; vacío la quita. `antes`: capa sobre la que no debe pasar.
  function lamina(id, type, fs, paint, antes, layout = {}) {
    if (!vivo || nivel !== 'distrito' || !map.getSource('zonas')) return; if (!fs || !fs.length) { if (map.getLayer(id)) map.removeLayer(id); if (map.getSource(id)) map.removeSource(id); return; }
    const d = FC(fs.map(([q, p]) => F(q, p))); if (map.getSource(id)) return map.getSource(id).setData(d); map.addSource(id, { type: 'geojson', data: d, tolerance: .1 }); map.addLayer({ id, type, source: id, paint, layout }, antes || undefined);
  }
  // Entra o sale del modo de elegir. Se mira desde arriba y con los edificios casi transparentes, para que no tapen las calles.
  function calles(m, l) {
    if (!vivo) { modo = m; return; } if (!m && !modo) return; const antes = modo; modo = m; pincel = false; map.doubleClickZoom[m ? 'disable' : 'enable'](); map.dragPan.enable(); map.getCanvas().style.cursor = m ? 'pointer' : ''; if (!cine()) { if (m) { espera(); enfoca(null); } else devuelve(); }
    CIUDAD.aclara(m ? .22 : 1); pistas(!!m); rotulosVisibles(!m);
    for (const c of ['cuadras-toque', 'cuadras-elegidas']) if (map.getLayer(c)) map.removeLayer(c); if (!m || !map.getSource('cuadras')) return;
    if (!m.punto) {
    map.addLayer({ id: 'cuadras-elegidas', type: 'line', source: 'cuadras', layout: { 'line-cap': 'round', 'line-join': 'round' }, filter: ['in', ['get', 'i'], ['literal', []]], paint: { 'line-color': '#c2185b', 'line-width': esc(4, 15) } });
    map.addLayer({ id: 'cuadras-toque', type: 'line', source: 'cuadras', filter: ['all', ['==', ['get', 'z'], m.z], ['in', ['get', 'e'], ['literal', ['t', 'h', 'b']]]], paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': esc(6, 20) } });
    }
    if (!antes || antes.z !== m.z) { const x = m.caja, q = m.abierto ? 26 : 0, c = x && map.cameraForBounds(x, { padding: { top: pad.top + q, left: pad.left + q, right: pad.right + q, bottom: pad.bottom + q }, bearing: 0 }); if (c && !cine()) recuerda(); if (c) { const a = m.abierto ? { center: c.center, zoom: c.zoom, pitch: 0, bearing: 0 } : { center: m.centro, zoom: Math.max(c.zoom, 15.2), pitch: 0, bearing: 0 }; if (camara === 'quieta') corte(m.abierto ? { ...a, padding: SIN } : centrado(m.centro, a)); else desliza({ ...a, padding: SIN, ...(m.abierto ? {} : { offset: hueco() }) }, 900); } }
  }
  // Mueve el mapa para que se vea completo lo elegido, sin acercarse de más
  function centra(ps) { if (!vivo || !ps.length || !cine() && ps.every(seVe)) return; suelta(); const c = map.cameraForBounds(ps.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(ps[0], ps[0])), { padding: { top: pad.top + 30, left: pad.left + 30, right: pad.right + 30, bottom: pad.bottom + 30 }, bearing: 0 }); if (c) map.easeTo({ center: c.center, zoom: Math.min(c.zoom, map.getZoom()), padding: { top: 0, left: 0, right: 0, bottom: 0 }, duration: quieto() ? 0 : 600 }); }
  const elegidas = ids => vivo && map.getLayer('cuadras-elegidas') && map.setFilter('cuadras-elegidas', ['in', ['get', 'i'], ['literal', ids]]);
  function ponPincel(v) { pincel = v; if (vivo) { map.dragPan[v ? 'disable' : 'enable'](); map.getCanvas().style.cursor = v ? 'crosshair' : 'pointer'; } }
  // Con el pincel, arrastrar elige todas las cuadras por donde pasa el dedo. Con dos dedos se sigue moviendo el mapa.
  function escuchaPincel() {
    let baja = false; map.on('mousedown', () => baja = true); addEventListener('mouseup', () => baja = false);
    map.on('mousemove', e => { if (pincel && baja) tocaCuadra(e.point); }); map.on('touchmove', e => { if (pincel && e.points.length === 1) tocaCuadra(e.point); });
  }
  const src = (id, d) => map.getSource(id) ? map.getSource(id).setData(d) : map.addSource(id, { type: 'geojson', data: d, tolerance: .2 });
  function limpia() {
    suelta(); previa = null; enfoca(null);
    modo = null; firmaCu = ''; clearInterval(relojCu);
    if (g.VIDA) VIDA.para(); if (map.getLayer('vida')) map.removeLayer('vida'); CIUDAD.quita(); ALTURA.quita();      // getStyle() no lista las capas propias
    for (const l of map.getStyle().layers.slice().reverse()) if (l.id !== 'fondo') map.removeLayer(l.id);
    for (const s of Object.keys(map.getStyle().sources)) map.removeSource(s);
    marcas.forEach(m => m.remove()); marcas = []; Object.values(rotulos).forEach(r => r.m.remove()); rotulos = {};
  }
  function capaFill(id, geo, col, op = 1) { if (!geo || !(geo.coordinates || geo.geometries || []).length) return; src(id, F(geo)); map.addLayer({ id, type: 'fill', source: id, paint: { 'fill-color': col, 'fill-opacity': op } }); }
  const esc = (a, b) => ['interpolate', ['exponential', 1.6], ['zoom'], 11, a, 17, b];

  // Las sombras de los cerros van sobre el suelo y debajo de las calles; de lejos, la foto ya trae las suyas
  const LADERA = () => ({ 'hillshade-exaggeration': cerca(.12, .5) });
  const LL = { 'line-cap': 'round', 'line-join': 'round' };
  function capasCiudad() {
    const de = cerca(0, 1);
    const CAN = ['literal', ['pitch', 'track']];
    map.addLayer({ id: 'usos', type: 'fill', source: 'usos', filter: ['!', ['in', ['get', 'c'], CAN]], paint: { 'fill-color': ['match', ['get', 'c'], ['school', 'pedestrian', 'university', 'hospital'], '#e6dfca', 'beach', '#f3e2b0', 'stadium', '#c4d79a', 'military', '#cdd6a4', 'farmland', '#b9cf86', '#a3d07a'], 'fill-opacity': de } });
    map.addLayer({ id: 'canchas', type: 'fill', source: 'usos', filter: ['in', ['get', 'c'], CAN], paint: { 'fill-color': ['match', ['get', 'c'], 'track', '#c8694a', '#66b255'], 'fill-opacity': de } });
    map.addLayer({ id: 'lcanchas', type: 'line', source: 'usos', minzoom: 14.8, filter: ['==', ['get', 'c'], 'pitch'], paint: { 'line-color': '#fff', 'line-width': 1.4, 'line-offset': 2 } });
    // Calles con su ancho en metros, por tipo: 0 autopista … 4 pasaje de servicio, 5 riel
    const L = LL, ANCHO = [16, 14, 11.5, 7.6, 3.6], met = e => { const v = f => ['match', ['get', 'k'], ...ANCHO.slice(0, 4).flatMap((m, i) => [i, (m + e) * f]), (ANCHO[4] + e) * f]; return ['interpolate', ['exponential', 2], ['zoom'], 12, v(.0535), 20, v(13.7)]; };
    map.addLayer({ id: 'veredas', type: 'line', source: 'vias', layout: L, filter: ['<', ['get', 'k'], 4], paint: { 'line-color': '#efebdf', 'line-width': met(5), 'line-opacity': de } });
    map.addLayer({ id: 'vias', type: 'line', source: 'vias', layout: { ...L, 'line-sort-key': ['-', 5, ['get', 'k']] }, filter: ['<', ['get', 'k'], 5], paint: { 'line-color': ['match', ['get', 'k'], 0, '#565d6b', 1, '#5b6270', 2, '#616876', 3, '#6b7280', '#c4beae'], 'line-width': met(0), 'line-opacity': de } });
    map.addLayer({ id: 'ejes', type: 'line', source: 'vias', minzoom: 14.8, filter: ['<', ['get', 'k'], 3], paint: { 'line-color': '#fff', 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 15, .6, 18, 2.4], 'line-dasharray': [7, 8], 'line-opacity': .8 } });
    map.addLayer({ id: 'rieles', type: 'line', source: 'vias', minzoom: 14, filter: ['==', ['get', 'k'], 5], paint: { 'line-color': '#8a7763', 'line-width': esc(1.5, 7) } }); map.addLayer({ id: 'durmientes', type: 'line', source: 'vias', minzoom: 15, filter: ['==', ['get', 'k'], 5], paint: { 'line-color': '#4d443b', 'line-width': esc(1, 5), 'line-dasharray': [.35, .5] } });
    return { L };
  }
  const foto = (id, q, u) => { map.addSource(id, { type: 'image', url: new URL(u, location.href).href, coordinates: esquinas(q) }); map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-fade-duration': 0 } }); }, esquinas = q => [[q[0], q[3]], [q[2], q[3]], [q[2], q[1]], [q[0], q[1]]];
  async function distrito(N) {
    const [d, FT] = await Promise.all([lee(`datos/${N.fuente}.json`), lee('datos/satelite.json')]), I = d.meta; await listo; if (cual !== N.fuente) return; datos = d; limpia();
    map.setPaintProperty('fondo', 'background-color', '#1d333e');
    // Suelo: foto satelital. Una de toda Lima, liviana, para lo que rodea al distrito, y encima la del distrito con más detalle.
    foto('foto-lima', FT.lima, 'datos/satelite-lima.webp'); foto('foto', FT[N.fuente], `datos/${N.fuente}-satelite.webp`);
    // Lejos de las casas (cerros, arenales, chacras) queda la foto, teñida de a pocos con un tono de tierra porque de cerca se ve borrosa
    src('tinte', F({ type: 'Polygon', coordinates: [[[-78, -13], [-76, -13], [-76, -11], [-78, -11], [-78, -13]]] })); map.addLayer({ id: 'tinte', type: 'fill', source: 'tinte', paint: { 'fill-color': '#d8c69c', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 13.9, 0, 15, .55, 17, .8] } });
    if (d.mar) { capaFill('mar', d.mar, '#2b7f9b'); if (map.getLayer('mar')) map.setPaintProperty('mar', 'fill-opacity', cerca(0, 1)); }
    // El suelo, los usos, las calles y los lugares llegan por cuadros, junto con las casas (ver llega)
    const nada = FC([]); for (const s of ['suelo', 'usos', 'vias', 'lugares']) src(s, nada); const de = cerca(0, 1);
    map.addLayer({ id: 'suelo', type: 'fill', source: 'suelo', paint: { 'fill-color': '#d3e2ac', 'fill-opacity': de, 'fill-antialias': false } });
    src('zonas', FC(d.zonas)); map.addLayer({ id: 'zonas', type: 'fill', source: 'zonas', paint: { 'fill-color': '#fff', 'fill-opacity': cerca(['match', ['get', 'id'], 'morro', 0, .22], ['match', ['get', 'id'], 'morro', 0, .1]) } });
    if (d.agua) { capaFill('agua', d.agua, '#3aa0b8'); if (map.getLayer('agua')) map.setPaintProperty('agua', 'fill-opacity', de); }
    if (d.rio) { src('rio', F({ type: 'MultiLineString', coordinates: d.rio })); map.addLayer({ id: 'rio', type: 'line', source: 'rio', paint: { 'line-color': '#5fa3b0', 'line-width': esc(1, 6), 'line-opacity': de } }); }
    ALTURA.sombras(undefined, LADERA()); const { L } = capasCiudad();
    // Red del propio distrito: solo se pinta mientras se eligen calles
    src('calles', FC(d.calles)); const w = (a, b) => ['interpolate', ['exponential', 1.6], ['zoom'], 11, ['match', ['get', 'k'], 0, 2.6 * a, 1, 2 * a, 2, 1.4 * a, 3, .9 * a, .25 * a], 17, ['match', ['get', 'k'], 0, 22 * b, 1, 18 * b, 2, 14 * b, 3, 12 * b, 9 * b], 20, ['match', ['get', 'k'], 0, 176 * b, 1, 144 * b, 2, 112 * b, 3, 96 * b, 72 * b]];
    map.addLayer({ id: 'borde', type: 'line', source: 'calles', layout: L, filter: ['<', ['get', 'k'], 4], paint: { 'line-color': '#a8a196', 'line-width': w(1.5, 1.15) } });
    map.addLayer({ id: 'calles', type: 'line', source: 'calles', layout: L, paint: { 'line-color': ['match', ['get', 'k'], 0, '#54585b', 1, '#5d6164', 2, '#676b6d', 3, '#707375', '#86857f'], 'line-width': w(1, 1) } });
    capasCuadras(L, ['interpolate', ['exponential', 2], ['zoom'], 11, .5, 13, .9, 15, 3.4, 20, 7.6 * 13.7]); pistas(!!modo);
    src('nuevas', FC([])); map.addLayer({ id: 'nuevas', type: 'line', source: 'nuevas', layout: L, paint: { 'line-color': ['match', ['get', 'e'], 'lista', '#1fa7c4', '#ff7a1a'], 'line-width': esc(4, 22) } });
    map.addLayer({ id: 'lzonas', type: 'line', source: 'zonas', paint: { 'line-color': '#fff', 'line-width': 1.2, 'line-opacity': .6, 'line-dasharray': [3, 2] } });
    map.addLayer({ id: 'elegida', type: 'line', source: 'zonas', filter: ['==', ['get', 'id'], ''], paint: { 'line-color': '#ffc933', 'line-width': 4 } });
    src('distrito', FC([d.distrito])); map.addLayer({ id: 'distrito', type: 'line', source: 'distrito', paint: { 'line-color': '#fff', 'line-width': 2.6 } });
    for (const z of N.zonas) { const f = d.zonas.find(f => f.properties.id === z.id); rotulo(z.id, z.n, f.properties.c); }
    const sigue = () => cual === N.fuente && datos === d; letras(); ALTURA.pon();
    CIUDAD.pon(map, d, () => 'nombres0', llega).then(() => { if (sigue() && modo) CIUDAD.aclara(.22); }).catch(e => console.warn('ciudad', e.message))
      .then(() => g.VIDA && sigue() && VIDA.inicia(map, d, N.fuente, () => pad, sigue)).catch(e => console.warn('calles', e.message)).then(() => { if (sigue()) for (const l of NOMBRES) if (map.getLayer(l)) map.moveLayer(l); });
  }
  // Llegaron o se soltaron cuadros de la ciudad: actualiza el suelo, los usos, las calles y los lugares
  const suZona = new WeakMap(), zonaDe = c => { if (!suZona.has(c)) suZona.set(c, CIUDAD.zonaDe(c[c.length >> 1]) || ''); return suZona.get(c); };      // para pintar cada calle y parque según el nivel de su zona
  function llega(l) {
    if (!map.getSource('vias')) return; const pon = (s, f) => map.getSource(s).setData(FC(l.flatMap(f)));
    pon('suelo', X => X.U.map(c => F({ type: 'Polygon', coordinates: c }))); pon('usos', X => X.Z.map(([c, a]) => F({ type: 'Polygon', coordinates: a }, { c, z: zonaDe(a[0]) })));
    pon('vias', X => X.S.map(([k, n, c]) => F({ type: 'LineString', coordinates: c }, { k, n: n || '', z: zonaDe(c) })));
    pon('lugares', X => X.P.map(([t, n, x, y, c]) => F({ type: 'Point', coordinates: [x, y] }, { i: `p|${t}|${n}`, o: ORDEN.indexOf(t) - c, t })));
  }
  // Nombres de calles y lugares. Cada uno se dibuja en un lienzo la primera vez que hace falta, así no se necesita un servidor de letras.
  const LETRA = "'Rubik','Segoe UI',system-ui,sans-serif", NOMBRES = ['nombres0', 'nombres1', 'lugares2', 'lugares1'], ORDEN = ['estadio', 'salud', 'muni', 'uni', 'mercado', 'super', 'policia', 'bomberos', 'museo', 'parque', 'colegio', 'iglesia', 'grifo', 'banco', 'farmacia', 'hotel', 'comida'];
  const TI = { colegio: ['#e8862e', 'E'], uni: ['#7a4fb0', 'U'], iglesia: ['#8a6a4a', '✝'], salud: ['#d93a3a', '✚'], mercado: ['#2f9a54', 'M'], super: ['#2f9a54', 'T'], banco: ['#2a6fb8', 'B'], farmacia: ['#d0407a', '✚'], comida: ['#d9662a', 'R'], policia: ['#1f6b3f', 'P'], bomberos: ['#c22a22', 'B'], muni: ['#12343b', 'M'], grifo: ['#444a52', 'G'], estadio: ['#1c7f8f', '⚽'], museo: ['#6b5a8a', 'M'], hotel: ['#3a5f9a', 'H'], parque: ['#3f8f3a', '♣'] };
  let lienzo = null;
  function dibujaNombre(id) {
    const [q, t, ...z] = id.split('|'), n = z.join('|'); if (!n || q !== 'v' && q !== 'p' || map.hasImage(id)) return; const c = lienzo || (lienzo = document.createElement('canvas').getContext('2d', { willReadFrequently: true }));
    const via = q === 'v', f = via ? (t === '1' ? '800 15px ' : '700 13px ') + LETRA : '700 12px ' + LETRA, s = via ? n.replace(/^Avenida /, 'Av. ').replace(/^Jir[oó]n /, 'Jr. ').replace(/^Calle /, 'Ca. ').replace(/^Pasaje /, 'Psj. ') : n; c.font = f; const w = Math.ceil(c.measureText(s).width) + (via ? 10 : 34), h = via ? 20 : 28;
    c.canvas.width = w * 2; c.canvas.height = h * 2; c.scale(2, 2); c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (via) { c.font = f; c.lineWidth = 3.5; c.strokeStyle = 'rgba(52,56,64,.9)'; c.strokeText(s, 5, 10); c.fillStyle = t === '1' ? '#ffe9a8' : '#fff'; c.fillText(s, 5, 10); }
    else { const pildora = y => { c.beginPath(); c.arc(12, y + 11, 11, Math.PI / 2, Math.PI * 1.5); c.arc(w - 12, y + 11, 11, -Math.PI / 2, Math.PI / 2); c.fill(); }; c.fillStyle = 'rgba(30,40,50,.25)'; pildora(3); c.fillStyle = '#fff'; pildora(1); c.fillStyle = TI[t][0]; c.beginPath(); c.arc(12, 12, 9, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '800 11px ' + LETRA; c.textAlign = 'center'; c.fillText(TI[t][1], 12, 12.5); c.textAlign = 'left'; c.font = f; c.fillStyle = '#23303c'; c.fillText(n, 26, 12.5); }
    map.addImage(id, c.getImageData(0, 0, w * 2, h * 2), { pixelRatio: 2 });
  }
  function letras() {
    for (const [av, z] of [[0, 15.2], [1, 14.2]]) map.addLayer({ id: 'nombres' + av, type: 'symbol', source: 'vias', minzoom: z, filter: ['all', ['!=', ['get', 'n'], ''], av ? ['<', ['get', 'k'], 3] : ['==', ['get', 'k'], 3]], layout: { 'symbol-placement': 'line', 'symbol-spacing': 420, 'icon-keep-upright': true, 'icon-image': ['concat', `v|${av}|`, ['get', 'n']], 'icon-rotation-alignment': 'map', 'icon-pitch-alignment': 'map', 'icon-size': ['interpolate', ['linear'], ['zoom'], 14, .75, 17, 1.05, 19, 1.6], 'icon-padding': 6 } });
    for (const [id, z, t] of [['lugares2', 16.4, ORDEN.slice(10)], ['lugares1', 14.6, ORDEN.slice(0, 10)]]) map.addLayer({ id, type: 'symbol', source: 'lugares', minzoom: z, filter: ['in', ['get', 't'], ['literal', t]], layout: { 'icon-image': ['get', 'i'], 'symbol-sort-key': ['get', 'o'], 'icon-anchor': 'bottom', 'icon-offset': [0, -14], 'icon-padding': 10 } });
  }
  async function grande(N) {
    const [m, v, p, lz] = await Promise.all([lee(`datos/${N.fuente}.json`), lee('datos/vecinos.json'), lee('datos/peru.json'), lee('datos/limites.json')]); await listo; if (cual !== N.fuente) return; limpia(); datos = null;
    const FT = await lee('datos/satelite.json'), pais = N.id === 'pais'; if (cual !== N.fuente) return; map.setPaintProperty('fondo', 'background-color', '#1d323e');
    const de = {}; N.zonas.forEach(z => z.m.forEach(n => de[n] = z.id));
    // De lejos, la foto satelital. Lo que no se gobierna queda en sombra.
    src('fuera', FC(v)); map.addLayer({ id: 'fuera', type: 'fill', source: 'fuera', paint: { 'fill-color': '#1b3b36' } });
    foto('foto-peru', FT.peru, 'datos/satelite-peru.webp'); if (!pais) foto('foto-lima', FT.lima, 'datos/satelite-lima.webp');
    const fs = m.filter(f => de[f.properties.n]).map(f => F(f.geometry, { n: f.properties.n, id: de[f.properties.n] }));
    src('tierra', FC(v.concat(pais ? [] : p.filter(f => !['Lima', 'Callao'].includes(f.properties.n))))); map.addLayer({ id: 'tierra', type: 'fill', source: 'tierra', paint: { 'fill-color': '#1b3b36', 'fill-opacity': cerca(pais ? .8 : .5, 0) } });
    // Al acercarse, la foto detallada del distrito o de la ciudad que se mira, y encima la ciudad en 3D
    foto('foto', FT.lima, 'datos/satelite-lima.webp'); map.setPaintProperty('foto', 'raster-opacity', pais ? ['interpolate', ['linear'], ['zoom'], 8.6, 0, 9.6, 1] : 1); lugarFoto = 'lima'; fotos = FT;
    for (const s of ['suelo', 'usos', 'vias', 'lugares']) src(s, FC([])); map.addLayer({ id: 'suelo', type: 'fill', source: 'suelo', paint: { 'fill-color': '#d3e2ac', 'fill-opacity': cerca(0, 1), 'fill-antialias': false } }); ALTURA.sombras(undefined, LADERA()); map.setLayerZoomRange('ladera', 10, 24); capasCiudad();
    gobierna = fs; src('miembros', FC(fs)); map.addLayer({ id: 'miembros', type: 'fill', source: 'miembros', paint: { 'fill-color': '#fff', 'fill-opacity': cerca(.36, .05) } });
    map.addLayer({ id: 'lmiembros', type: 'line', source: 'miembros', paint: { 'line-color': '#fff', 'line-width': 1, 'line-opacity': cerca(.55, .3) } });
    src('limites', FC(lz[N.fuente].map(b => F(b)))); map.addLayer({ id: 'limites', type: 'line', source: 'limites', paint: { 'line-color': '#fff', 'line-width': 2.4, 'line-opacity': cerca(.95, .5) } });
    map.addLayer({ id: 'elegida', type: 'line', source: 'miembros', filter: ['==', ['get', 'id'], ''], paint: { 'line-color': '#ffc933', 'line-width': 3.5 } }); letras(); cx = null; sigueCiudad();
    for (const z of N.zonas) rotulo(z.id, z.n, [z.s.reduce((a, x) => a + x[1], 0) / z.s.length, z.s.reduce((a, x) => a + x[2], 0) / z.s.length]);
  }
  // En Lima y el Perú la ciudad 3D se arma alrededor de donde se mira: al ir lejos se cambia de centro, para que las casas no se corran de su sitio
  // El relieve se prende al acercarse: de lejos no se nota y cuesta más
  function relieve() { if (!vivo || !nivel || nivel === 'distrito' || !map.getSource('miembros')) return; const z = map.getZoom(); if (z > 11.2) ALTURA.pon(); else if (z < 10.8) ALTURA.quita(); }
  let gobierna = [], cx = null, fotos = null, lugarFoto = '';
  function sigueCiudad() {
    if (!vivo || !nivel || nivel === 'distrito' || !map.getSource('miembros')) return; const c = map.getCenter(), z = map.getZoom();
    // Foto de la ciudad que se mira y, más cerca, la del distrito: la más chica que contenga el centro
    if (z > 9) {
      const dis = k => g.CONTENIDO.DISTRITOS.some(d => d.fuente === k), area = b => (b[2] - b[0]) * (b[3] - b[1]), q = Object.entries(fotos).filter(([k, b]) => k !== 'peru' && (z >= 12 || !dis(k)) && c.lng > b[0] && c.lng < b[2] && c.lat > b[1] && c.lat < b[3]).sort((a, b) => area(a[1]) - area(b[1]))[0];
      if (q && q[0] !== lugarFoto) { lugarFoto = q[0]; map.getSource('foto').updateImage({ url: new URL(`datos/${dis(q[0]) ? q[0] + '-satelite' : 'satelite-' + q[0]}.webp`, location.href).href, coordinates: esquinas(q[1]) }); }
    }
    if (z < CIUDAD.DESDE - .4) return; if (cx && Math.hypot((c.lng - cx[0]) * 108.8, (c.lat - cx[1]) * 110.6) < 9) return;
    const O = cx = [c.lng, c.lat], sigue = () => cx === O && !!map.getSource('miembros'); let l = []; if (g.VIDA) VIDA.para(); if (map.getLayer('vida')) map.removeLayer('vida'); CIUDAD.quita(); llega([]);
    CIUDAD.pon(map, { meta: { caja: [cx, cx] }, zonas: gobierna }, () => 'nombres0', x => { l = x; llega(x); if (g.VIDA) VIDA.cuadros(x); }).then(() => g.VIDA && sigue() && VIDA.ciudad(map, O, () => pad, sigue)).then(() => sigue() && g.VIDA && VIDA.cuadros(l)).catch(e => console.warn('ciudad', e.message));
  }
  function rotulo(id, n, pos) {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'rotulo'; el.setAttribute('aria-label', n); el.append(Object.assign(document.createElement('span'), { textContent: n }), document.createElement('b'));
    el.addEventListener('click', e => { e.stopPropagation(); alTocar(id); });
    rotulos[id] = { el, m: new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(pos).addTo(map) };
  }
  const CAJA = { lima: [[-77.16, -12.44], [-76.7, -11.72]], pais: [[-81.3, -18.3], [-68.8, -.1]] };
  // En computadora el distrito se encuadra por los lugares donde vive la gente, sin contar los más apartados de cada zona, para que el mar y los cerros no achiquen el mapa.
  let poblado = [null, null];
  function habitado() {
    if (poblado[0] === datos) return poblado[1]; const l = [], mitad = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
    for (const f of datos.zonas) {
      const id = f.properties.id, p = Object.values(datos.sitios[id] || {}).flat().map(x => x[1]); if (id === 'morro') continue; l.push(f.properties.c); if (!p.length) continue;
      const x = mitad(p.map(q => q[0])), y = mitad(p.map(q => q[1])), d = q => Math.hypot(q[0] - x, q[1] - y); l.push(...p.sort((a, b) => d(a) - d(b)).slice(0, Math.ceil(p.length * .9)));
    }
    poblado = [datos, l]; return l;
  }
  // Busca centro y zoom para que los puntos llenen el espacio libre, contando la inclinación de la cámara
  function ajusta(ps, pitch, bearing) {
    const c = map.getContainer(), W = c.clientWidth, H = c.clientHeight, w = Math.max(80, W - pad.left - pad.right), h = Math.max(80, H - pad.top - pad.bottom), D = 1.5 * H, sp = Math.sin(pitch * Math.PI / 180), cp = Math.cos(pitch * Math.PI / 180), sb = Math.sin(bearing * Math.PI / 180), cb = Math.cos(bearing * Math.PI / 180);
    const q = ps.map(p => maplibregl.MercatorCoordinate.fromLngLat(p)).map(m => { const y = -m.y; return [m.x * cb - y * sb, m.x * sb + y * cb]; }), med = i => { const a = q.map(p => p[i]); return (Math.min(...a) + Math.max(...a)) / 2; };
    let x = med(0), y = med(1), z = 12;
    for (let n = 0; n < 60; n++) {
      const k = 512 * 2 ** z; let a = 1e9, b = -1e9, u = 1e9, v = -1e9;
      for (const p of q) { const f = (p[1] - y) * k, e = D / Math.max(D * .25, D + f * sp), X = (p[0] - x) * k * e, Y = f * cp * e; a = Math.min(a, X); b = Math.max(b, X); u = Math.min(u, Y); v = Math.max(v, Y); }
      x += ((a + b) / 2 - (pad.left - pad.right) / 2) / k * .7; y += ((u + v) / 2 - (pad.bottom - pad.top) / 2) / k / cp * .7; z = Math.max(9, Math.min(15, z + Math.log2(Math.min(w / (b - a || 1), h / (v - u || 1))) * .6));
    }
    return { center: new maplibregl.MercatorCoordinate(x * cb + y * sb, -(y * cb - x * sb)).toLngLat(), zoom: z };
  }
  // Vista de la ciudad al gobernar: cerca de la municipalidad, o del lugar más céntrico si no se sabe dónde está
  function corazon() {
    const s = Object.values(datos.sitios), mu = s.flatMap(x => x.muni || [])[0]; if (mu) return mu[1]; const l = habitado(), med = i => l.map(p => p[i]).sort((a, b) => a - b)[l.length >> 1], x = med(0), y = med(1); return l.slice().sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0];
  }
  // todo: el distrito completo. Si no, en el distrito se queda en la ciudad.
  // como: nada si el juego quiere acomodar la vista (solo lo hace la cámara cinemática), 'pide' si lo tocó el jugador, 'fija' al empezar un cargo.
  function encuadra(t = 1400, todo = false, como = '') { if (modo || !vivo || !nivel || nivel === 'distrito' && !datos) return;
    if (!cine()) { enfoca(null); if (!como) { espera(); return devuelve(); } previa = null; if (como === 'fija' && camara === 'quieta') t = 0; } suelta();
    if (nivel === 'distrito' && !todo) { const m = innerWidth <= 860; return map.easeTo({ center: corazon(), zoom: m ? 15.6 : 15.7, pitch: m ? 46 : 50, bearing: (datos.meta.giro || [-24, -50])[m ? 1 : 0], padding: { top: 0, left: 0, right: 0, bottom: 0 }, offset: [(pad.left - pad.right) / 2, (pad.top - pad.bottom) / 2], duration: quieto() ? 0 : t }); } const D = nivel === 'distrito', m = innerWidth <= 860, v = { pitch: D ? (m ? 40 : 50) : nivel === 'pais' ? 0 : 25, bearing: D ? (datos.meta.giro || [-24, -50])[m ? 1 : 0] : 0 }, propio = D && !m, c = propio ? ajusta(habitado(), v.pitch, v.bearing) : map.cameraForBounds(D ? datos.meta.caja : CAJA[nivel], { padding: pad, bearing: v.bearing }); if (c) map.easeTo({ ...c, ...v, padding: { top: 0, left: 0, right: 0, bottom: 0 }, zoom: c.zoom + (D && !propio ? datos.meta.zoom ?? .25 : 0), duration: quieto() ? 0 : t }); }
  async function abre(N) { if (!vivo || cual === N.fuente) return; const antes = [nivel, cual]; cual = N.fuente; ultimo = null;
    try { nivel = N.id; await (N.id === 'distrito' ? distrito(N) : grande(N)); } catch (e) { if (cual === N.fuente) [nivel, cual] = antes; throw e; }
    if (cual !== N.fuente) return; encuadra(0, true, 'fija'); if (ultimo) pinta(ultimo); }
  // vals: {zona: 0..100}
  function pinta(vals) {
    ultimo = vals; if (!vivo) return;
    const m = (mez, otro) => ['match', ['get', 'id'], ...Object.entries(vals).flatMap(([k, v]) => [k, color(v, mez)]), otro];
    if (map.getLayer('zonas')) map.setPaintProperty('zonas', 'fill-color', m(0, '#fff'));
    if (map.getLayer('miembros')) map.setPaintProperty('miembros', 'fill-color', m(.1, '#eee'));
    for (const k in rotulos) if (vals[k] != null) { const b = rotulos[k].el.querySelector('b'); b.textContent = Math.round(vals[k]); b.style.background = color(vals[k]); b.style.color = vals[k] > 42 && vals[k] < 72 ? '#12343b' : '#fff'; }
  }
  function marca(lista) {   // [{pos, html, clase, titulo, toca}]
    if (!vivo) return; marcas.forEach(m => m.remove());
    marcas = lista.filter(x => x.pos).map(x => { const el = document.createElement('button'); el.type = 'button'; el.className = 'pin ' + x.clase; el.innerHTML = x.html; el.setAttribute('aria-label', x.titulo); el.title = x.titulo; el.addEventListener('click', e => { e.stopPropagation(); x.toca && x.toca(); }); return new maplibregl.Marker({ element: el, anchor: x.centro ? 'center' : 'bottom' }).setLngLat(x.pos).addTo(map); });
  }
  function vias(l) {        // [{z, lugar, lista}] pinta el trazo real de la avenida o parque en obra
    if (!vivo || !datos || !map.getSource('nuevas')) return;
    map.getSource('nuevas').setData(FC(l.flatMap(o => { const v = ((datos.sitios[o.z] || {}).via || []).find(x => x[0] === o.lugar); return v ? [F({ type: 'MultiLineString', coordinates: v[2] }, { e: o.lista ? 'lista' : 'obra' })] : []; })));
  }
  const elige = id => vivo && map.getLayer('elegida') && map.setFilter('elegida', ['==', ['get', 'id'], id || '']);
  // Lleva la atención a un lugar. pide: el jugador tocó algo para ir a verlo.
  function vuela(pos, pide) {
    if (!vivo) return; if (cine()) return pos && vuelo(pos); const volvio = devuelve(); espera(); enfoca(pos); if (!pos || volvio) return; if (pide) return ve(pos);
    if (camara === 'suave' && !seVe(pos)) { relojCam = setTimeout(() => { relojCam = 0; if (destino === pos && !seVe(pos)) lleva(pos); else ofrece(); }, 450); ofrece(); }
  }
  function vuelo(pos) { suelta(); if (vivo && pos && map.getSource('miembros')) ALTURA.pon(); if (vivo && pos) map[quieto() ? 'easeTo' : 'flyTo']({ center: pos, padding: { top: 0, left: 0, right: 0, bottom: 0 }, offset: [(pad.left - pad.right) / 2, (pad.top - pad.bottom) / 2], zoom: 15.6, ...(nivel === 'distrito' ? {} : { pitch: innerWidth <= 860 ? 46 : 50, bearing: -24 }), duration: quieto() ? 0 : nivel === 'distrito' ? 1100 : 2400 }); }
  // Entrar a un lugar: hasta el nivel de la calle
  function entra(pos) { if (vivo && pos && !cine()) { espera(); enfoca(null); recuerda(); const v = { zoom: innerWidth <= 860 ? 17.9 : 18.5, pitch: 54, bearing: map.getBearing() }; return camara === 'quieta' ? corte(centrado(pos, v)) : desliza({ ...v, center: pos, padding: SIN, offset: hueco() }, 1600); }
    if (vivo && pos) map[quieto() ? 'jumpTo' : 'flyTo']({ center: pos, padding: { top: 0, left: 0, right: 0, bottom: 0 }, offset: [(pad.left - pad.right) / 2, (pad.top - pad.bottom) / 2], zoom: innerWidth <= 860 ? 17.9 : 18.5, pitch: 54, duration: 2200 }); }
  function votos(l) { if (!vivo || !map.getLayer('miembros')) return; map.setPaintProperty('miembros', 'fill-opacity', .72); map.setPaintProperty('miembros', 'fill-color', l.length ? ['match', ['get', 'n'], ...l.flatMap(x => [x.n, x.v > 50 ? (x.v > 58 ? '#c2185b' : '#e8629a') : (x.v < 42 ? '#4b5f6b' : '#8b9ca6')]), '#fff6e2'] : '#fff6e2'); }
  function salta(id, txt, bueno) { const r = rotulos[id]; if (!r) return; const m = document.createElement('em'); m.textContent = txt; m.className = bueno ? 'gana' : 'pierde'; if (!bueno) m.classList.add('cae'); r.el.append(m); setTimeout(() => m.remove(), 3200); }
  const rotulosVisibles = v => { for (const k in rotulos) rotulos[k].el.hidden = !v; };
  // Suma algo a la etiqueta de cada zona, como cuántas patrullas tiene. Sin `v`, lo quita.
  function junto(v) { for (const k in rotulos) { const el = rotulos[k].el; let u = el.querySelector('u'); if (!v || !v[k]) { if (u) u.remove(); continue; } if (!u) { u = document.createElement('u'); el.append(u); } u.className = v[k].mal ? 'mal' : ''; u.innerHTML = v[k].html; } }
  // Mientras se toma una foto de la ciudad se quitan los nombres
  const fotografia = v => { for (const l of [...NOMBRES, 'lzonas', 'distrito', 'elegida']) if (map.getLayer(l)) map.setLayoutProperty(l, 'visibility', v || modo && NOMBRES.includes(l) ? 'none' : 'visible'); };
  g.MAPA = { fotografia, junto, recorre, lamina, centra, cuadras, asfalta, calles, elegidas, pincel: ponPincel, init, abre, pinta, marca, vias, vuela, entra, elige, votos, salta, encuadra, color, rotulosVisibles, margen: p => { pad = p; if (vivo) { map.resize(); ofrece(); } }, ponCamara, get camara() { return camara; }, lee, corazon: () => nivel === 'distrito' && datos ? corazon() : null, get cual() { return cual; }, get vivo() { return vivo; }, get map() { return map; } };
})(globalThis);
