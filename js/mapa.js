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

  function init(el, toca) {
    alTocar = toca; el = document.getElementById(el);
    try {
      map = new maplibregl.Map({ container: el, attributionControl: false, center: [-77.008, -12.192], zoom: 12.2, pitch: 48, bearing: -18, maxPitch: 65, minZoom: 2.5, maxZoom: 19, antialias: true,
        style: { version: 8, sources: {}, layers: [{ id: 'fondo', type: 'background', paint: { 'background-color': '#eadcbf' } }] } });
      vivo = true; const lejos = () => el.classList.toggle('lejos', nivel === 'distrito' ? map.getZoom() < 13.3 : map.getZoom() < 5.4); map.on('zoom', lejos); map.on('idle', lejos); listo = new Promise(r => map.once('load', r)); map.on('error', e => console.warn('mapa', e.error && e.error.message));
      map.on('click', e => { if (modo) return modo.punto ? modo.punto([e.lngLat.lng, e.lngLat.lat], 78271.5 * Math.cos(e.lngLat.lat * Math.PI / 180) / 2 ** map.getZoom()) : tocaCuadra(e.point, true); const c = ['zonas', 'miembros'].filter(l => map.getLayer(l)); if (!c.length) return; const f = map.queryRenderedFeatures(e.point, { layers: c })[0]; if (f && f.properties.id && f.properties.id !== 'morro') alTocar(f.properties.id); });
      escuchaPincel();
    } catch (e) { vivo = false; el.classList.add('sinmapa'); console.warn('Sin WebGL', e.message); }
    return vivo;
  }
  // ---------- cuadras: calles de tierra, en obra y pavimentadas, y el modo para elegirlas ----------
  // `modo`: { z, toca(id, pinta), fuera(id zona), avenida() } mientras se eligen calles; null el resto del tiempo
  let modo = null, firmaCu = '', pincel = false, relojCu = 0;
  const COLOR_CU = { t: '#a9713f', h: '#d9962e', b: '#8fa3a8', o: '#ff7a1a', n: '#39474e', g: '#7d8a8f' };
  function capasCuadras(L, w) {
    map.addSource('cuadras', { type: 'geojson', data: FC([]), tolerance: .2 }); const tapa = ['boolean', ['feature-state', 'tapa'], false];
    map.addLayer({ id: 'cuadras', type: 'line', source: 'cuadras', layout: L, paint: { 'line-color': ['case', tapa, COLOR_CU.t, ['match', ['get', 'e'], ...Object.entries(COLOR_CU).flat(), '#fff']], 'line-width': w } });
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
    if (!vivo) { modo = m; return; } if (!m && !modo) return; const antes = modo; modo = m; pincel = false; map.doubleClickZoom[m ? 'disable' : 'enable'](); map.dragPan.enable(); map.getCanvas().style.cursor = m ? 'pointer' : '';
    if (map.getLayer('edif')) map.setPaintProperty('edif', 'fill-extrusion-opacity', m ? .22 : .95); rotulosVisibles(!m);
    for (const c of ['cuadras-toque', 'cuadras-elegidas']) if (map.getLayer(c)) map.removeLayer(c); if (!m || !map.getSource('cuadras')) return;
    if (!m.punto) {
    map.addLayer({ id: 'cuadras-elegidas', type: 'line', source: 'cuadras', layout: { 'line-cap': 'round', 'line-join': 'round' }, filter: ['in', ['get', 'i'], ['literal', []]], paint: { 'line-color': '#c2185b', 'line-width': esc(4, 15) } });
    map.addLayer({ id: 'cuadras-toque', type: 'line', source: 'cuadras', filter: ['all', ['==', ['get', 'z'], m.z], ['in', ['get', 'e'], ['literal', ['t', 'h', 'b']]]], paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': esc(6, 20) } });
    }
    if (!antes || antes.z !== m.z) { const x = m.caja, q = m.abierto ? 26 : 0, c = x && map.cameraForBounds(x, { padding: { top: pad.top + q, left: pad.left + q, right: pad.right + q, bottom: pad.bottom + q }, bearing: 0 }); if (c && m.abierto) map.easeTo({ center: c.center, zoom: c.zoom, padding: { top: 0, left: 0, right: 0, bottom: 0 }, pitch: 0, bearing: 0, duration: quieto() ? 0 : 900 }); else if (c) map.easeTo({ center: m.centro, zoom: Math.max(c.zoom, 15.2), offset: [(pad.left - pad.right) / 2, (pad.top - pad.bottom) / 2], pitch: 0, bearing: 0, duration: quieto() ? 0 : 900 }); }
  }
  // Mueve el mapa para que se vea completo lo elegido, sin acercarse de más
  function centra(ps) { if (!vivo || !ps.length) return; const c = map.cameraForBounds(ps.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(ps[0], ps[0])), { padding: { top: pad.top + 30, left: pad.left + 30, right: pad.right + 30, bottom: pad.bottom + 30 }, bearing: 0 }); if (c) map.easeTo({ center: c.center, zoom: Math.min(c.zoom, map.getZoom()), padding: { top: 0, left: 0, right: 0, bottom: 0 }, duration: quieto() ? 0 : 600 }); }
  const elegidas = ids => vivo && map.getLayer('cuadras-elegidas') && map.setFilter('cuadras-elegidas', ['in', ['get', 'i'], ['literal', ids]]);
  function ponPincel(v) { pincel = v; if (vivo) { map.dragPan[v ? 'disable' : 'enable'](); map.getCanvas().style.cursor = v ? 'crosshair' : 'pointer'; } }
  // Con el pincel, arrastrar elige todas las cuadras por donde pasa el dedo. Con dos dedos se sigue moviendo el mapa.
  function escuchaPincel() {
    let baja = false; map.on('mousedown', () => baja = true); addEventListener('mouseup', () => baja = false);
    map.on('mousemove', e => { if (pincel && baja) tocaCuadra(e.point); }); map.on('touchmove', e => { if (pincel && e.points.length === 1) tocaCuadra(e.point); });
  }
  const src = (id, d) => map.getSource(id) ? map.getSource(id).setData(d) : map.addSource(id, { type: 'geojson', data: d, tolerance: .2 });
  function limpia() {
    modo = null; firmaCu = ''; clearInterval(relojCu);
    if (g.VIDA) VIDA.para(); if (map.getLayer('vida')) map.removeLayer('vida');      // getStyle() no lista las capas propias
    for (const l of map.getStyle().layers.slice().reverse()) if (l.id !== 'fondo') map.removeLayer(l.id);
    for (const s of Object.keys(map.getStyle().sources)) map.removeSource(s);
    marcas.forEach(m => m.remove()); marcas = []; Object.values(rotulos).forEach(r => r.m.remove()); rotulos = {};
  }
  function capaFill(id, geo, col, op = 1) { if (!geo || !(geo.coordinates || geo.geometries || []).length) return; src(id, F(geo)); map.addLayer({ id, type: 'fill', source: id, paint: { 'fill-color': col, 'fill-opacity': op } }); }
  const esc = (a, b) => ['interpolate', ['exponential', 1.6], ['zoom'], 11, a, 17, b];

  async function distrito(N) {
    const d = await lee(`datos/${N.fuente}.json`), I = d.meta, [OX, OY] = I.origen, [o, s, e, n] = I.cajaRelieve; await listo; if (cual !== N.fuente) return; datos = d; limpia();
    map.setPaintProperty('fondo', 'background-color', '#eadcbf');
    map.addSource('relieve', { type: 'image', url: new URL(I.relieve, location.href).href, coordinates: [[o, n], [e, n], [e, s], [o, s]] });
    map.addLayer({ id: 'relieve', type: 'raster', source: 'relieve', paint: { 'raster-opacity': .85 } });
    capaFill('especial', d.especial, '#d9cda9', .7); capaFill('verde', d.verde, '#8fbf6a', .9); capaFill('humedal', d.humedal, '#6fae7d', .75);
    src('zonas', FC(d.zonas)); map.addLayer({ id: 'zonas', type: 'fill', source: 'zonas', paint: { 'fill-color': '#fff', 'fill-opacity': ['match', ['get', 'id'], 'morro', 0, .34] } });
    capaFill('mar', d.mar, '#1c9fb4'); capaFill('arena', d.arena, '#f7e3ab'); capaFill('agua', d.agua, '#3fb2c4');
    if (d.rio) { src('rio', F({ type: 'MultiLineString', coordinates: d.rio })); map.addLayer({ id: 'rio', type: 'line', source: 'rio', paint: { 'line-color': '#3fb2c4', 'line-width': esc(1, 6) } }); }
    src('calles', FC(d.calles)); const L = { 'line-cap': 'round', 'line-join': 'round' };
    const w = (a, b, x) => ['interpolate', ['exponential', 1.6], ['zoom'], 11, ['match', ['get', 'k'], 0, 2.6 * a, 1, 2 * a, 2, 1.4 * a, 3, .9 * a, .25 * a], 17, ['match', ['get', 'k'], 0, 22 * b + x, 1, 18 * b + x, 2, 14 * b + x, 3, 12 * b + x, 9 * b + x], 20, ['match', ['get', 'k'], 0, 176 * b + x, 1, 144 * b + x, 2, 112 * b + x, 3, 96 * b + x, 72 * b + x]];
    map.addLayer({ id: 'borde', type: 'line', source: 'calles', layout: L, filter: ['<', ['get', 'k'], 4], paint: { 'line-color': '#b99f6f', 'line-width': w(1.5, 1.15, 0), 'line-opacity': .6 } });
    map.addLayer({ id: 'calles', type: 'line', source: 'calles', layout: L, paint: { 'line-color': ['match', ['get', 'k'], 0, '#ffd257', 1, '#ffe08a', '#fffaf0'], 'line-width': w(1, 1, 0), 'line-opacity': ['case', ['==', ['get', 'd'], 1], 1, .45] } });
    capasCuadras(L, w(1, 1, 0));
    src('nuevas', FC([])); map.addLayer({ id: 'nuevas', type: 'line', source: 'nuevas', layout: L, paint: { 'line-color': ['match', ['get', 'e'], 'lista', '#0b6f86', '#ff7a1a'], 'line-width': esc(4, 22) } });
    map.addLayer({ id: 'lzonas', type: 'line', source: 'zonas', paint: { 'line-color': '#12343b', 'line-width': 1.2, 'line-opacity': .45, 'line-dasharray': [3, 2] } });
    map.addLayer({ id: 'elegida', type: 'line', source: 'zonas', filter: ['==', ['get', 'id'], ''], paint: { 'line-color': '#12343b', 'line-width': 4 } });
    src('distrito', FC([d.distrito])); map.addLayer({ id: 'distrito', type: 'line', source: 'distrito', paint: { 'line-color': '#12343b', 'line-width': 2.4 } });
    for (const z of N.zonas) { const f = d.zonas.find(f => f.properties.id === z.id); rotulo(z.id, z.n, f.properties.c); }
    lee(I.edificios).then(E => {
      if (cual !== N.fuente || map.getSource('edif')) return;
      const fs = E.map(r => { let x = r[2], y = r[3]; const c = [[x, y]]; for (let i = 4; i < r.length; i += 2) c.push([x += r[i], y += r[i + 1]]); c.push(c[0]); return F({ type: 'Polygon', coordinates: [c.map(p => [p[0] / 1e5 + OX, p[1] / 1e5 + OY])] }, { z: r[0], h: r[1] }); });
      map.addSource('edif', { type: 'geojson', data: FC(fs), tolerance: .1, maxzoom: 15 });
      map.addLayer({ id: 'edif', type: 'fill-extrusion', source: 'edif', minzoom: 11.5, paint: { 'fill-extrusion-color': '#fff6e2', 'fill-extrusion-height': ['*', ['get', 'h'], 1.6], 'fill-extrusion-opacity': modo ? .22 : .95, 'fill-extrusion-vertical-gradient': true } }, ['luz-halo', 'noche', 'lzonas'].find(i => map.getLayer(i)));
      if (ultimo) pinta(ultimo);
    }).catch(e => console.warn('edificios', e.message)).then(() => g.VIDA && cual === N.fuente && VIDA.inicia(map, d, N.fuente, () => pad, () => cual === N.fuente)).catch(e => console.warn('calles', e.message));
  }
  async function grande(N) {
    const [m, v, p, lz] = await Promise.all([lee(`datos/${N.fuente}.json`), lee('datos/vecinos.json'), lee('datos/peru.json'), lee('datos/limites.json')]); await listo; if (cual !== N.fuente) return; limpia(); datos = null;
    map.setPaintProperty('fondo', 'background-color', '#1c9fb4');
    const de = {}; N.zonas.forEach(z => z.m.forEach(n => de[n] = z.id));
    src('tierra', FC(v.concat(N.id === 'pais' ? [] : p))); map.addLayer({ id: 'tierra', type: 'fill', source: 'tierra', paint: { 'fill-color': '#eadcbf' } });
    map.addLayer({ id: 'ltierra', type: 'line', source: 'tierra', paint: { 'line-color': '#cdb98d', 'line-width': 1 } });
    const fs = m.filter(f => de[f.properties.n]).map(f => F(f.geometry, { n: f.properties.n, id: de[f.properties.n] }));
    src('sombra', FC(fs)); map.addLayer({ id: 'sombra', type: 'fill', source: 'sombra', paint: { 'fill-color': '#12343b', 'fill-opacity': .35, 'fill-translate': [5, 7] } });
    src('miembros', FC(fs)); map.addLayer({ id: 'miembros', type: 'fill', source: 'miembros', paint: { 'fill-color': '#fff' } });
    map.addLayer({ id: 'lmiembros', type: 'line', source: 'miembros', paint: { 'line-color': '#fffaf0', 'line-width': 1.4 } });
    src('limites', FC(lz[N.fuente].map(b => F(b)))); map.addLayer({ id: 'limites', type: 'line', source: 'limites', paint: { 'line-color': '#12343b', 'line-width': 1.8, 'line-opacity': .7 } });
    map.addLayer({ id: 'elegida', type: 'line', source: 'miembros', filter: ['==', ['get', 'id'], ''], paint: { 'line-color': '#12343b', 'line-width': 3 } });
    for (const z of N.zonas) rotulo(z.id, z.n, [z.s.reduce((a, x) => a + x[1], 0) / z.s.length, z.s.reduce((a, x) => a + x[2], 0) / z.s.length]);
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
  function encuadra(t = 1400) { if (modo || !vivo || !nivel || nivel === 'distrito' && !datos) return; const D = nivel === 'distrito', m = innerWidth <= 860, v = { pitch: D ? (m ? 40 : 50) : nivel === 'pais' ? 0 : 25, bearing: D ? (datos.meta.giro || [-24, -50])[m ? 1 : 0] : 0 }, propio = D && !m, c = propio ? ajusta(habitado(), v.pitch, v.bearing) : map.cameraForBounds(D ? datos.meta.caja : CAJA[nivel], { padding: pad, bearing: v.bearing }); if (c) map.easeTo({ ...c, ...v, padding: { top: 0, left: 0, right: 0, bottom: 0 }, zoom: c.zoom + (D && !propio ? datos.meta.zoom ?? .25 : 0), duration: quieto() ? 0 : t }); }
  async function abre(N) { if (!vivo || cual === N.fuente) return; const antes = [nivel, cual]; cual = N.fuente; ultimo = null;
    try { nivel = N.id; await (N.id === 'distrito' ? distrito(N) : grande(N)); } catch (e) { if (cual === N.fuente) [nivel, cual] = antes; throw e; }
    if (cual !== N.fuente) return; encuadra(0); if (ultimo) pinta(ultimo); }
  // vals: {zona: 0..100}
  function pinta(vals) {
    ultimo = vals; if (!vivo) return;
    const m = (mez, otro) => ['match', ['get', 'id'], ...Object.entries(vals).flatMap(([k, v]) => [k, color(v, mez)]), otro];
    if (map.getLayer('zonas')) map.setPaintProperty('zonas', 'fill-color', m(0, '#fff'));
    if (map.getLayer('miembros')) map.setPaintProperty('miembros', 'fill-color', m(.1, '#eee'));
    if (map.getLayer('edif')) map.setPaintProperty('edif', 'fill-extrusion-color', ['match', ['get', 'z'], ...(datos ? datos.meta.orden : []).flatMap((k, i) => vals[k] == null ? [] : [i, color(vals[k], .5)]), '#f4e8cf']);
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
  function vuela(pos) { if (vivo && pos) map[quieto() ? 'easeTo' : 'flyTo']({ center: pos, padding: { top: 0, left: 0, right: 0, bottom: 0 }, offset: [(pad.left - pad.right) / 2, (pad.top - pad.bottom) / 2], zoom: { distrito: 15.6, lima: 10.4, pais: 5.6 }[nivel], duration: quieto() ? 0 : 1100 }); }
  function entra(pos) { if (vivo && pos) map[quieto() ? 'jumpTo' : 'flyTo']({ center: pos, padding: { top: 0, left: 0, right: 0, bottom: 0 }, offset: [(pad.left - pad.right) / 2, (pad.top - pad.bottom) / 2], zoom: innerWidth <= 860 ? 17.9 : 18.5, pitch: 54, duration: 2200 }); }
  function votos(l) { if (!vivo || !map.getLayer('miembros')) return; map.setPaintProperty('miembros', 'fill-color', l.length ? ['match', ['get', 'n'], ...l.flatMap(x => [x.n, x.v > 50 ? (x.v > 58 ? '#c2185b' : '#e8629a') : (x.v < 42 ? '#4b5f6b' : '#8b9ca6')]), '#fff6e2'] : '#fff6e2'); }
  function salta(id, txt, bueno) { const r = rotulos[id]; if (!r) return; const m = document.createElement('em'); m.textContent = txt; m.className = bueno ? 'gana' : 'pierde'; if (!bueno) m.classList.add('cae'); r.el.append(m); setTimeout(() => m.remove(), 3200); }
  const rotulosVisibles = v => { for (const k in rotulos) rotulos[k].el.hidden = !v; };
  g.MAPA = { recorre, lamina, centra, cuadras, asfalta, calles, elegidas, pincel: ponPincel, init, abre, pinta, marca, vias, vuela, entra, elige, votos, salta, encuadra, color, rotulosVisibles, margen: p => { pad = p; if (vivo) map.resize(); }, lee, get vivo() { return vivo; }, get map() { return map; } };
})(globalThis);
