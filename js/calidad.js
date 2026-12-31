// Calidad del mapa: cuánto detalle se dibuja. En automática se mide qué tan seguido sale cada cuadro mientras se mueve el mapa, y se baja o sube un nivel solo.
// Lo usan mapa.js (nitidez), ciudad.js (casas, sombras y árboles) y vida.js (autos y gente).
(function (g) {
  const NIVELES = ['ligera', 'media', 'alta'], MODOS = ['auto', ...NIVELES], movil = () => innerWidth <= 860;
  // nitidez: puntos de pantalla por punto de la página, como máximo. fino: hasta cuántos metros llega el detalle chico (tanques, bordes, toldos, cables, copas).
  // arbol y sombra: hasta dónde se dibujan, en veces la distancia al centro de lo que se mira. lejos: hasta dónde hay casas. vida: parte de los autos y la gente. fps: ritmo de la calle.
  const PC = [
    { nitidez: 1, fino: 60, arbol: .9, sombra: 0, lejos: 1.7, vida: .35, fps: 20 },
    { nitidez: 1.25, fino: 600, arbol: 1.35, sombra: 1.35, lejos: 2.6, vida: .7, fps: 30 },
    { nitidez: 2, fino: 1100, arbol: 9, sombra: 9, lejos: 3.6, vida: 1, fps: 30 }], CEL = [
    { nitidez: 1.25, fino: 0, arbol: .85, sombra: 0, lejos: 1.5, vida: .35, fps: 20 },
    { nitidez: 1.75, fino: 220, arbol: 1.2, sombra: 1.2, lejos: 2, vida: .7, fps: 30 },
    { nitidez: 2.5, fino: 420, arbol: 9, sombra: 9, lejos: 2.4, vida: 1, fps: 30 }];
  const lee = k => { try { return localStorage.getItem(k); } catch { return null; } }, guarda = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
  let modo = MODOS.includes(lee('gobernanza-calidad')) ? lee('gobernanza-calidad') : 'auto', solo = +(lee('gobernanza-calidad-auto') ?? NaN), map = null;
  if (![0, 1, 2].includes(solo)) solo = movil() ? 1 : 2;
  const nivel = () => modo === 'auto' ? solo : NIVELES.indexOf(modo), v = () => (movil() ? CEL : PC)[nivel()], nitidez = () => Math.min(devicePixelRatio || 1, v().nitidez);
  function aplica() { if (!map) return; const n = nitidez(); if (Math.abs(map.getPixelRatio() - n) > .01) map.setPixelRatio(n); map.triggerRepaint(); }
  // ---------- medida ----------
  // Se juntan 30 cuadros con el mapa en movimiento. Más de 34 ms por cuadro: baja. Holgado cuatro veces seguidas: prueba a subir, salvo que ese nivel ya haya ido lento.
  let antes = 0, cuadros = [], bien = 0, techo = 2, salta = 0;
  function mide() {
    const t = performance.now(), d = t - antes; antes = t; if (modo !== 'auto' || document.hidden || !map.isMoving() || d > 400) return; if (salta > 0) return void salta--;
    cuadros.push(d); if (cuadros.length < 30) return; const m = cuadros.sort((a, b) => a - b)[15]; cuadros = [];
    if (m > 34) { bien = 0; if (solo > 0) { techo = solo - 1; cambia(solo - 1); } } else if (m < 18) { if (++bien >= 4 && solo < techo) { bien = 0; cambia(solo + 1); } } else bien = 0;
  }
  function cambia(n) { solo = n; salta = 20; guarda('gobernanza-calidad-auto', n); map.once('moveend', aplica); }      // la nitidez cambia al parar, para que no salte a medio camino
  g.CALIDAD = {
    MODOS, inicia(m) { map = m; map.on('render', mide); }, nitidez, get v() { return v(); }, get modo() { return modo; }, get nivel() { return NIVELES[nivel()]; },
    pon(x) { if (!MODOS.includes(x)) return; modo = x; techo = 2; bien = 0; cuadros = []; guarda('gobernanza-calidad', x); aplica(); }
  };
})(globalThis);
