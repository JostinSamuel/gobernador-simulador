// Sonidos cortos del juego. Se generan aquí con Web Audio, sin archivos de audio.
// Reglas de diseño: volumen bajo, notas de 200 a 800 Hz, inicio suave, final que se apaga como campana y nada de vibración áspera.
// Un sonido alegre solo acompaña un resultado bueno de verdad.
(function (g) {
  const CLAVE = 'gobernanza-sonido', VOLUMEN = .5;
  // Cada nota: [frecuencia en Hz, inicio en s, duración en s, volumen]
  const NOTAS = {
    logro: [[392, 0, .3, .13], [523.25, .09, .45, .14]],
    falla: [[293.66, 0, .3, .1], [246.94, .13, .45, .09]],
    voto: [[349.23, 0, .3, .11], [440, .09, .3, .12], [523.25, .18, .5, .12]],
    mensaje: [[659.25, 0, .22, .07], [783.99, .1, .4, .07]],
    aviso: [[329.63, 0, .22, .1], [329.63, .2, .4, .1]],
    crisis: [[293.66, 0, .28, .13], [349.23, .16, .28, .13], [293.66, .32, .28, .13], [440, .5, .7, .12]],
    fiesta: [[392, 0, .3, .11], [493.88, .1, .3, .11], [587.33, .2, .35, .11], [783.99, .32, .8, .09]],
    medalla: [[523.25, 0, .3, .1], [659.25, .1, .3, .1], [783.99, .2, .7, .1]],
    triunfo: [[261.63, 0, .5, .1], [329.63, .13, .5, .1], [392, .26, .5, .1], [523.25, .4, 1.1, .11], [659.25, .4, 1.1, .06]],
    derrota: [[329.63, 0, .45, .09], [293.66, .22, .45, .09], [220, .44, .9, .09]]
  };
  let on = true, ctx = null, ultimo = -1; try { on = localStorage.getItem(CLAVE) !== 'no'; } catch { }

  // Escribe un sonido en cualquier contexto de audio, a partir del segundo t
  function programa(c, nombre, t = 0) {
    const filtro = c.createBiquadFilter(), sale = c.createGain(); filtro.type = 'lowpass'; filtro.frequency.value = 2200; sale.gain.value = VOLUMEN; filtro.connect(sale); sale.connect(c.destination);
    for (const [hz, ini, dur, vol] of NOTAS[nombre]) for (const [mult, parte, largo] of [[1, 1, 1], [2, .18, .4]]) {
      const o = c.createOscillator(), v = c.createGain(), a = t + ini, fin = a + dur * largo; o.type = 'sine'; o.frequency.value = hz * mult;
      v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(vol * parte, a + .012); v.gain.exponentialRampToValueAtTime(.0004, fin); v.gain.linearRampToValueAtTime(0, fin + .02);
      o.connect(v); v.connect(filtro); o.start(a); o.stop(fin + .03);
    }
  }
  // El navegador solo permite audio después de que la persona toca la página
  function despierta() {
    if (!on) return; const A = g.AudioContext || g.webkitAudioContext; if (!A) return;
    try { ctx = ctx || new A(); if (ctx.state !== 'running') ctx.resume().catch(() => { }); } catch { }
  }
  function toca(nombre, espera = 0) {
    if (!on || !ctx || ctx.state !== 'running' || document.hidden) return false; const t = ctx.currentTime + espera; if (Math.abs(t - ultimo) < .3) return false;
    ultimo = t; try { programa(ctx, nombre, t + .02); return true; } catch { return false; }
  }
  const ONDAS = 'M15.500 8.500a5 5 0 010 7M18.500 5.500a9 9 0 010 13', EQUIS = 'M16 9.500l5 5M21 9.500l-5 5', b = document.createElement('button');
  function dibuja() {
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9h4l5-4.500v15L7 15H3z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="${on ? ONDAS : EQUIS}"/></svg>`;
    b.title = on ? 'Apagar el sonido' : 'Encender el sonido'; b.setAttribute('aria-label', b.title);
  }
  function activa(x) {
    on = x; try { localStorage.setItem(CLAVE, on ? 'si' : 'no'); } catch { } dibuja();
    if (!on) { if (ctx) ctx.close().catch(() => { }); ctx = null; return; }
    despierta(); ultimo = -1; if (ctx) ctx.resume().then(() => toca('logro')).catch(() => { });
  }
  b.id = 'sonido'; b.type = 'button'; b.addEventListener('click', () => activa(!on)); dibuja(); document.getElementById('juego').append(b);
  for (const k of ['pointerup', 'keydown']) addEventListener(k, despierta, true);
  g.SONIDO = { toca, activa, programa, nombres: Object.keys(NOTAS), get on() { return on; } };
})(globalThis);
