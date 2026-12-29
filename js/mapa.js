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
      map.on('click', e => { const c = ['zonas', 'miembros'].filter(l => map.getLayer(l)); if (!c.length) return; const f = map.queryRenderedFeatures(e.point, { layers: c })[0]; if (f && f.properties.id && f.properties.id !== 'morro') alTocar(f.properties.id); });
    } catch (e) { vivo = false; el.classList.add('sinmapa'); console.warn('Sin WebGL', e.message); }
    return vivo;
  }
  const src = (id, d) => map.getSource(id) ? map.getSource(id).setData(d) : map.addSource(id, { type: 'geojson', data: d, tolerance: .2 });
  function limpia() {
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
    src('nuevas', FC([])); map.addLayer({ id: 'nuevas', type: 'line', source: 'nuevas', layout: L, paint: { 'line-color': ['match', ['get', 'e'], 'lista', '#0b6f86', '#ff7a1a'], 'line-width': esc(4, 22) } });
    map.addLayer({ id: 'lzonas', type: 'line', source: 'zonas', paint: { 'line-color': '#12343b', 'line-width': 1.2, 'line-opacity': .45, 'line-dasharray': [3, 2] } });
    map.addLayer({ id: 'elegida', type: 'line', source: 'zonas', filter: ['==', ['get', 'id'], ''], paint: { 'line-color': '#12343b', 'line-width': 4 } });
    src('distrito', FC([d.distrito])); map.addLayer({ id: 'distrito', type: 'line', source: 'distrito', paint: { 'line-color': '#12343b', 'line-width': 2.4 } });
    for (const z of N.zonas) { const f = d.zonas.find(f => f.properties.id === z.id); rotulo(z.id, z.n, f.properties.c); }
    lee(I.edificios).then(E => {
      if (cual !== N.fuente || map.getSource('edif')) return;
      const fs = E.map(r => { let x = r[2], y = r[3]; const c = [[x, y]]; for (let i = 4; i < r.length; i += 2) c.push([x += r[i], y += r[i + 1]]); c.push(c[0]); return F({ type: 'Polygon', coordinates: [c.map(p => [p[0] / 1e5 + OX, p[1] / 1e5 + OY])] }, { z: r[0], h: r[1] }); });
      map.addSource('edif', { type: 'geojson', data: FC(fs), tolerance: .1, maxzoom: 15 });
      map.addLayer({ id: 'edif', type: 'fill-extrusion', source: 'edif', minzoom: 11.5, paint: { 'fill-extrusion-color': '#fff6e2', 'fill-extrusion-height': ['*', ['get', 'h'], 1.6], 'fill-extrusion-opacity': .95, 'fill-extrusion-vertical-gradient': true } }, 'lzonas');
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
  function encuadra(t = 1400) { if (!vivo || !nivel || nivel === 'distrito' && !datos) return; const D = nivel === 'distrito', m = innerWidth <= 860, v = { pitch: D ? (m ? 40 : 50) : nivel === 'pais' ? 0 : 25, bearing: D ? (datos.meta.giro || [-24, -50])[m ? 1 : 0] : 0 }, c = map.cameraForBounds(D ? datos.meta.caja : CAJA[nivel], { padding: pad, bearing: v.bearing }); if (c) map.easeTo({ ...c, ...v, padding: { top: 0, left: 0, right: 0, bottom: 0 }, zoom: c.zoom + (D ? datos.meta.zoom ?? .25 : 0), duration: quieto() ? 0 : t }); }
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
  g.MAPA = { init, abre, pinta, marca, vias, vuela, entra, elige, votos, salta, encuadra, color, rotulosVisibles, margen: p => { pad = p; if (vivo) map.resize(); }, lee, get vivo() { return vivo; }, get map() { return map; } };
})(globalThis);
