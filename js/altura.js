// Altura real del suelo. Alimenta el relieve de MapLibre y, con los mismos datos, dice a qué altura va cada casa, árbol, auto o persona.
// datos/alturas/<z>_<x>_<y>.bin: 257 x 257 puntos por cuadro. Donde no hay cuadro fino se usa el del nivel de arriba.
(function (g) {
  const N = 257, C = new Map(), listos = new Map(); let lista = null, map = null;
  const trae = () => lista || (lista = fetch('datos/alturas/lista.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(x => ({ u: x.u, l: new Set(x.l), mar: new Set(x.mar) })).catch(e => { lista = null; throw e; }));
  // Alturas de un cuadro que existe, o null si es puro mar
  function lee(k, L) {
    if (!C.has(k)) C.set(k, (async () => {
      let h = null; if (!L.mar.has(k)) {
        const r = await fetch(`datos/alturas/${k}.bin`); if (!r.ok) throw Error(r.status); const d = new Int16Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), u = L.u[k.split('_')[0]]; h = new Float32Array(N * N);
        for (let j = 0, c = 0; j < N; j++) { c += d[j * N]; let v = c; h[j * N] = v * u; for (let i = 1; i < N; i++) { v += d[j * N + i]; h[j * N + i] = v * u; } }
      } listos.set(k, h); return h;
    })().catch(e => { C.delete(k); throw e; })); return C.get(k);
  }
  const mira = (h, x, y) => { if (!h) return 0; const i = Math.min(N - 2, x | 0), j = Math.min(N - 2, y | 0), f = x - i, e = y - j, o = j * N + i; return (h[o] * (1 - f) + h[o + 1] * f) * (1 - e) + (h[o + N] * (1 - f) + h[o + N + 1] * f) * e; };
  // El cuadro (z, x, y), o el más cercano hacia arriba que exista
  function sube(L, z, x, y) { for (; z >= 7; z--, x >>= 1, y >>= 1) { const k = `${z}_${x}_${y}`; if (L.l.has(k) || L.mar.has(k)) return k; } return null; }
  async function cuadro(z, x, y) {        // imagen que entiende MapLibre: la altura va en los colores
    const L = await trae(), k = sube(L, z, x, y), h = k && await lee(k, L), m = new ImageData(256, 256), d = m.data; let s = 1, a = 0, b = 0; if (k) { const [zz, xx, yy] = k.split('_'), n = z - zz; s = 1 / 2 ** n; a = (x - xx * 2 ** n) * 256 * s; b = (y - yy * 2 ** n) * 256 * s; }
    for (let j = 0, o = 0; j < 256; j++) for (let i = 0; i < 256; i++, o += 4) { const v = mira(h, a + i * s, b + j * s) + 32768, e = v | 0; d[o] = e >> 8; d[o + 1] = e & 255; d[o + 2] = (v - e) * 256; d[o + 3] = 255; } return createImageBitmap(m);
  }
  const xy = (lo, la, n) => [(lo + 180) / 360 * n, (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * n];
  let ux = -1, uy = -1, uh = null, uz = 0;      // último cuadro usado: casi siempre es el mismo
  // Altura en metros. Solo mira lo que ya se bajó (ver `prepara`).
  function en(lo, la) {
    let [x, y] = xy(lo, la, 4096), a = x | 0, b = y | 0; if (a !== ux || b !== uy) { uz = -1; for (let z = 12, i = a, j = b; z >= 7; z--, i >>= 1, j >>= 1) { const k = `${z}_${i}_${j}`; if (listos.has(k)) { uh = listos.get(k); uz = z; break; } } ux = uz < 12 ? -1 : a; uy = b; }
    if (uz < 0) return 0; if (uz < 12) { const n = 2 ** (12 - uz); x /= n; y /= n; } return mira(uh, (x - (x | 0)) * 256, (y - (y | 0)) * 256);
  }
  async function prepara(o, e, s, n) { const L = await trae(), [a, b] = xy(o, n, 4096), [c, d] = xy(e, s, 4096), l = new Set(); for (let x = a | 0; x <= c; x++) for (let y = b | 0; y <= d; y++) { const k = sube(L, 12, x, y); if (k) l.add(k); } await Promise.all([...l].map(k => lee(k, L))); }
  const FUENTE = { type: 'raster-dem', tiles: ['altura://{z}/{x}/{y}'], tileSize: 256, minzoom: 7, maxzoom: 12, encoding: 'terrarium' };
  let puesto = false;
  // Con el mapa quieto, la cámara se apoya en el suelo que tiene debajo, aunque las alturas lleguen después. MapLibre la deja congelada luego de volar a un lugar.
  function apoya() { if (!puesto || map.isMoving() || !map.terrain) return; map._elevationFreeze = false; const T = map.transform, e = map.terrain.getElevationForLngLatZoom(T.center, T.tileZoom); if (Math.abs(e - T.elevation) > .5) { T.setElevation(e); map.triggerRepaint(); } }
  g.ALTURA = {
    en, prepara, apoya,
    inicia(m) { map = m; maplibregl.addProtocol('altura', async p => ({ data: await cuadro(...p.url.slice(9).split('/').map(Number)) })); },
    // Sombras de las laderas, para que la forma del cerro se note
    sombras(antes, paint) { map.addSource('ladera', FUENTE); map.addLayer({ id: 'ladera', type: 'hillshade', source: 'ladera', paint: { 'hillshade-illumination-direction': 310, 'hillshade-illumination-anchor': 'map', 'hillshade-shadow-color': '#4a3a2c', 'hillshade-highlight-color': '#fff6dc', 'hillshade-accent-color': '#6b553c', ...paint } }, antes); },
    pon() { if (puesto) return; puesto = true; if (!map.getSource('relieve')) map.addSource('relieve', FUENTE); map.setTerrain({ source: 'relieve', exaggeration: 1 }); map.terrain.meshSize = 64; if (innerWidth <= 860) map.terrain.qualityFactor = 1.5; },
    quita() { if (!puesto) return; puesto = false; map.setTerrain(null); }, get puesto() { return puesto; }
  };
})(globalThis);
