// Las escenas del lado oscuro y la ventana que las muestra. Qué pasa y cuánto cuesta está en motor.js; los textos, en oscuro.js.
(function (g) {
  const { P, gente, caja, bola, linea, masa, txt, mueve, en, van, fondo } = ESCENAS.piezas, e = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const yo = (gen, x = {}) => ({ mujer: gen === 'm', piel: '#c98a5e', pelo: gen === 'm' ? '#2a1a16' : '#1f1512', traje: '#22405c', ...x });
  const OTRO = { piel: '#a86b43', pelo: '#3b2a20', traje: '#6b4a24' }, espejo = (x, y, k, o, c = '') => `<g transform="translate(${x} 0) scale(-1 1)">${P(0, y, k, o, c)}</g>`;
  const sobre = (k = 1) => `<g transform="scale(${k})">${caja(-34, -20, 68, 42, '#f1ddb0', 5)}${linea('M-34 -18L0 6L34 -18', '#b99a5a', 3)}${txt(0, 18, 'S/', 18, '#8f6b1e')}</g>`;
  const cono = (x, a = .2) => masa(`M${x - 26} 0L${x - 170} 300H${x + 170}L${x + 26} 0Z`, '#ffe9a3', `opacity="${a}"`) + caja(x - 34, -8, 68, 14, '#3a4552', 5);
  const ESCENA = {
    // Estacionamiento de noche: el maletín pasa de una mano a otra
    maletin: s => `${fondo('#0d131c', '#273240')}${van(4, i => caja(40 + i * 180, 0, 34, 230, '#1a232e') + caja(40 + i * 180, 150, 34, 26, '#c79a1c'))}${caja(-10, 226, 660, 90, '#1b222b')}${van(5, i => linea(`M${20 + i * 150} 300L${60 + i * 130} 236`, '#c9d6d844', 4))}<g class="k-parpadea">${cono(320, .22)}</g>
      ${en(470, 262, `${masa('M-20 0V-34Q-18 -44 0 -46L26 -78H112L140 -46Q168 -42 170 -30V0Z', '#0a0e14')}${masa('M34 -72H68V-48H16ZM76 -72H108L126 -48H76Z', '#33475a')}${bola(20, 2, 18, '#05070a')}${bola(20, 2, 8, '#66747c')}${bola(130, 2, 18, '#05070a')}${bola(130, 2, 8, '#66747c')}${bola(-16, -26, 8, '#fff3b8')}${masa('M-16 -34L-240 -62V26Z', '#fff3b8', 'opacity=".16"')}`)}
      ${P(170, -76, .86, yo(s.gen, { brazo: 'entrega' }), 'k-nervio')}${espejo(446, -76, .86, { ...OTRO, brazo: 'entrega' }, 'k-habla')}
      ${mueve('k-pasa', 0, en(308, 214, linea('M-14 -24V-36H14V-24', '#3a2413', 6) + caja(-40, -26, 80, 54, '#7a4f2c', 7) + caja(-40, -4, 80, 6, '#5a3622') + caja(-8, -8, 16, 14, '#ffc933', 3)))}`,
    // La mesa cortada por la mitad: arriba sonríen, abajo pasan los sobres
    sobre: s => `${fondo('#3a1720', '#1d0b12')}${cono(320, .2)}${van(2, i => caja(40 + i * 440, 24, 120, 74, '#5a2a30', 4) + caja(50 + i * 440, 34, 100, 54, '#7c4a3a'))}
      ${P(180, -118, .8, yo(s.gen), 'k-habla')}${espejo(460, -118, .8, { piel: '#e0b08a', pelo: '#5a5048', traje: '#3b2a44' }, 'k-nervio')}
      ${en(320, 176, bola(0, -16, 9, '#7b1f3a') + linea('M0 -8V8M-9 9H9', '#e8d9b0', 3))}${caja(60, 184, 520, 16, '#a9713f', 6)}${caja(76, 200, 488, 110, '#0d060a')}${masa('M60 200H580V212Q548 226 515 212Q482 226 450 212Q417 226 385 212Q352 226 320 212Q287 226 255 212Q222 226 190 212Q157 226 125 212Q92 226 60 212Z', '#e8d9b0')}
      ${linea('M112 306V262Q112 244 134 244H190', '#22405c', 24)}${bola(208, 246, 12, '#c98a5e')}${linea('M528 306V262Q528 244 506 244H450', '#3b2a44', 24)}${bola(432, 246, 12, '#e0b08a')}${van(3, i => mueve('k-desliza', -i * 1.1, sobre(.8)))}`,
    // El despacho del juez: la balanza se inclina con dinero y suena el teléfono
    juez: s => `${fondo('#2c1a10', '#4a2c18')}${van(6, i => caja(16 + i * 34, 30, 26, 120, ['#7d1f27', '#22405c', '#0d5a48', '#8f6b1e'][i % 4], 2) + caja(16 + i * 34, 52, 26, 5, '#ffffff55'))}${caja(8, 150, 216, 8, '#7f4e31')}${cono(330, .15)}
      ${P(330, -106, .88, { piel: '#c98a5e', pelo: '#8b8680', traje: '#15151b', brazo: 'pecho' }, 'k-nervio')}${en(500, 214, `${linea('M0 0V-128M-30 4H30', '#d9a93a', 8)}${bola(0, -132, 9, '#e8b93c')}<g transform="translate(0 -118)"><g class="k-balanza">${linea('M-74 0H74', '#d9a93a', 7)}</g></g><g class="k-sube">${linea('M-74 -118L-98 -66M-74 -118L-50 -66', '#d9a93a', 3)}${masa('M-104 -66H-44Q-50 -46 -74 -46Q-98 -46 -104 -66Z', '#e8b93c')}${caja(-86, -84, 24, 18, '#fffaf0', 2)}</g><g class="k-bajab">${linea('M74 -118L98 -66M74 -118L50 -66', '#d9a93a', 3)}${masa('M44 -66H104Q98 -46 74 -46Q50 -46 44 -66Z', '#e8b93c')}${van(3, i => caja(52, -76 - i * 10, 44, 9, '#7be0b4', 2) + bola(74, -72 - i * 10, 3, '#0d7a5f'))}</g>`)}
      ${caja(-10, 232, 660, 90, '#5a3622')}${caja(-10, 224, 660, 12, '#8a5a38')}${mueve('k-cae', 0, en(180, 0, caja(-34, -22, 68, 46, '#c99a5b', 3) + caja(-34, -30, 28, 10, '#c99a5b', 3) + txt(0, 10, 'CASO', 17, '#6b4a24')))}${caja(116, 252, 128, 50, '#3c2517', 5)}${bola(180, 278, 7, '#ffc933')}
      ${en(424, 224, `<g class="k-tiembla">${masa('M-34 0L-24 -26H24L34 0Z', '#1d2a30')}${linea('M-32 -32Q0 -46 32 -32', '#1d2a30', 13)}${bola(0, -12, 8, '#c9d6d8')}</g>`)}`,
    // Alguien cuenta lo que sabe
    declara: (s, yoMismo) => `${fondo('#1d3038', '#0f1c22')}${caja(360, 26, 190, 110, '#0a1418', 4)}${caja(368, 34, 174, 94, '#27434e')}${gente(430, 128, 1, { ropa: '#1d2f4a', k: .8 })}${gente(486, 128, 2, { ropa: '#1d2f4a', k: .8 })}${cono(230, .26)}
      ${P(220, -92, .9, yoMismo ? yo(s.gen, { brazo: 'pecho' }) : { piel: '#e0b08a', pelo: '#3b2a20', traje: '#5d6d74', brazo: 'dedo' }, 'k-habla')}<g class="k-sudor" fill="#8fd6ea"><path d="M182 88q-7 10 0 14q7-4 0-14z"/><path d="M262 82q-7 10 0 14q7-4 0-14z"/></g>${caja(-10, 238, 660, 80, '#3a4a52')}${caja(-10, 230, 660, 12, '#566a74')}
      ${en(400, 232, caja(-46, -34, 92, 36, '#12181c', 7) + van(9, i => `<rect class="k-barra" style="--d:${-(i * .17 % .9)}s" x="${-14 + i * 6}" y="-26" width="4" height="20" rx="2" fill="#7be0b4"/>`) + mueve('k-late', 0, bola(-30, -16, 8, '#ff3b30')))}${mueve('k-papel2', 0, en(520, 226, caja(-30, -8, 60, 8, '#fffaf0', 2) + caja(-34, -16, 60, 8, '#f3ead2', 2)))}`,
    // Quien confiesa eres tú
    confiesa: s => ESCENA.declara(s, true),
    // La reja se cierra. El chaleco es el que usan con los detenidos
    reja: s => `${fondo('#39434a', '#1b2227')}${van(24, i => caja(-20 + i % 6 * 116 + (Math.floor(i / 6) % 2) * 50, 6 + Math.floor(i / 6) * 58, 108, 50, '#ffffff08', 3))}${caja(456, 26, 110, 66, '#8fb8cc', 3)}${van(4, i => caja(470 + i * 26, 26, 7, 66, '#12181c'))}${masa('M456 92H566L420 300H240Z', '#cfe6f2', 'opacity=".12"')}${caja(-10, 262, 660, 50, '#11171b')}
      ${P(320, -88, .98, yo(s.gen, { brazo: 'abajo', extra: `<path d="M-46 270L-20 262L0 330L20 262L46 270L52 420H-52Z" fill="#e06a10"/><path d="M-50 362H50v32h-50z" fill="#fffaf0"/><path d="M-50 362h100v32h-100z" fill="#fffaf0"/>${txt(0, 385, 'DETENIDO', 19, '#12242a')}` }), 'k-nervio')}
      <g class="k-reja">${van(6, i => caja(35 + i * 110, -10, 15, 330, '#0b1013', 4) + caja(38 + i * 110, -10, 4, 330, '#5d6d74', 2))}${caja(-10, 40, 660, 14, '#0b1013')}${caja(-10, 236, 660, 14, '#0b1013')}${caja(566, 128, 46, 54, '#2a363d', 6)}${bola(589, 150, 6, '#ffc933')}</g>`
  };
  const dibuja = (id, s, t) => `<svg class="escena-k oscura" viewBox="0 0 640 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${e(t)}">${ESCENA[id](s)}</svg>`;
  // x: { escena, franja, t, html, op: [{ n, d, plata, no, malo, f }], boton }. `f` devuelve otra pantalla para seguir ahí mismo, o nada para cerrar.
  function abre(s, x, sigue) {
    const v = document.getElementById('crisis'), antes = document.activeElement, el = document.createElement('div'); if (v) v.remove(); el.id = 'crisis'; el.className = 'turbia'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'turbia-t');
    document.getElementById('juego').append(el); el.addEventListener('keydown', k => { if (k.key !== 'Tab') return; const f = [...el.querySelectorAll('button:not(:disabled)')], a = f.indexOf(document.activeElement); if (!f.length) return k.preventDefault(); if (k.shiftKey ? a <= 0 : a === f.length - 1) { k.preventDefault(); f[k.shiftKey ? f.length - 1 : 0].focus(); } });
    const cierra = () => { el.remove(); if (antes && antes.isConnected) antes.focus({ preventScroll: true }); sigue(); };
    function pone(x) {
      const op = x.op || []; el.innerHTML = `<div class="ventana"><div class="franja"><b>${e(x.franja)}</b><h2 id="turbia-t">${e(x.t)}</h2></div><div class="cine">${dibuja(x.escena, s, x.t)}</div><div class="cuerpo">${x.html}${op.map((o, i) => `<button class="replica" type="button" data-o="${i}" ${o.no ? 'disabled' : ''}><span><b>${e(o.n)}</b><small>${e(o.no || o.d || '')}</small></span><span class="num">${o.plata || ''}</span></button>`).join('')}${op.length ? '' : `<button class="btn" type="button">${e(x.boton || 'Seguir')}</button>`}</div></div>`;
      el.scrollTop = 0; const desde = performance.now(), b = el.querySelector('.btn'); if (b) { b.addEventListener('click', cierra); b.focus({ preventScroll: true }); } else el.focus({ preventScroll: true });
      el.querySelectorAll('[data-o]').forEach(q => q.addEventListener('click', () => { if (performance.now() - desde < 400) return; const y = op[+q.dataset.o].f(); y ? pone(y) : cierra(); }));
    }
    pone(x);
  }
  g.BAJOMESA = { abre, dibuja, ids: Object.keys(ESCENA) };
})(globalThis);
