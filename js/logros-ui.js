// El aviso al ganar un logro, la pantalla de logros y puntajes, y la imagen para compartir. Las reglas están en logros.js.
(function (g) {
  const CLAVE = 'gobiernape-logros', WEB = 'https://gobiernape.vercel.app/', L = LOGROS, COLOR = { calle: '#0b7f95', gobierno: '#0d7a5f', politica: '#c2185b', carrera: '#b92c25' };
  const P = {
    tijera: 'M6 3a3.500 3.500 0 110 7 3.500 3.500 0 010-7zm0 2a1.500 1.500 0 100 3 1.500 1.500 0 000-3zM6 14a3.500 3.500 0 110 7 3.500 3.500 0 010-7zm0 2a1.500 1.500 0 100 3 1.500 1.500 0 000-3zM9.500 8.500L21 17v3L8 10.500zM8 13.500L21 4v3L9.500 15.500z', corazon: 'M12 21C5 15.500 2 12 2 8.200 2 5 4.500 3 7.200 3 9.200 3 11 4 12 5.800 13 4 14.800 3 16.800 3 19.500 3 22 5 22 8.200 22 12 19 15.500 12 21z',
    sube: 'M2 16l6.500-6.500 4 4L17 9h-3V6h8v8h-3v-3l-6.500 7-4-4L4 18.500z', estrella: 'M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600l-6.200 3.500 1.400-7L2 9.300l7-.8z', micro: 'M12 2a3.500 3.500 0 013.500 3.500v6a3.500 3.500 0 01-7 0v-6A3.500 3.500 0 0112 2zM5 11h2a5 5 0 0010 0h2a7 7 0 01-6 6.900V20h3v2H8v-2h3v-2.100A7 7 0 015 11z',
    mano: 'M10.500 2h2.200v8h1V3.500h2.200V11h1V6h2.100v9c0 4-3 7-6.500 7-3 0-5-1.500-6.500-4.500L3 12l1.900-1 2.400 2.800V4.500h2.200V10h1z', no: 'M12 2a10 10 0 100 20 10 10 0 000-20zm0 3a7 7 0 014 1.300L6.300 16A7 7 0 0112 5zm5.700 3A7 7 0 018 17.700z', calendario: 'M4 4h3V2h2v2h6V2h2v2h3v17H4zM6.500 9v9.500h11V9zM8 11h3v3H8z',
    mapa: 'M12 2a7 7 0 017 7c0 5-7 13-7 13S5 14 5 9a7 7 0 017-7zm0 4.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z', ciudad: 'M3 21V10h5V4h8v8h5v9zM10 6.500v2h1.500v-2zM12.500 6.500v2H14v-2zM10 10.500v2h1.500v-2zM12.500 10.500v2H14v-2zM5 12.500v2h1.500v-2zM17.500 14v2H19v-2zM10.500 16v5h3v-5z', palacio: 'M12 2l10 5v2H2V7zM4 10.500h3V18H4zM10.500 10.500h3V18h-3zM17 10.500h3V18h-3zM2 19.500h20V22H2z',
    trofeo: 'M7 3h10v2h4v3c0 2.500-2 4-4.300 4.200A5.500 5.500 0 0113 15.400V18h3.500v3h-9v-3H11v-2.600a5.500 5.500 0 01-3.700-3.200C5 12 3 10.500 3 8V5h4zM5 7v1c0 1 .7 1.900 2 2.100V7zM17 7v3.100c1.300-.2 2-1.100 2-2.100V7z', laurel: 'M12 2a6.500 6.500 0 014 11.600L17.500 22 12 19l-5.500 3L8 13.600A6.500 6.500 0 0112 2zm0 3.500a3 3 0 100 6 3 3 0 000-6z' };
  // J: { M, e, P (íconos de ui.js), get s, get ocupado, set ocupado, alCerrar }
  g.LOGROSUI = J => {
    const { e, M } = J, juego = document.getElementById('juego'), trazo = k => P[k] || J.P[k], ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${trazo(k)}"/></svg>`;
    let D = L.vacio(); try { const x = JSON.parse(localStorage.getItem(CUENTA.k(CLAVE))); if (x && x.l && x.m) D = x; } catch { }
    const guarda = () => { try { localStorage.setItem(CUENTA.k(CLAVE), JSON.stringify(D)); } catch { } CUENTA.cambio('logros'); }, medalla = x => `<span class="medalla" style="--c:${COLOR[x.g]}">${ico(x.i)}</span>`;
    // Llegaron logros o apodo de otro equipo: se releen sin cambiar el objeto, porque el ranking usa el mismo
    const relee = () => { try { const x = JSON.parse(localStorage.getItem(CUENTA.k(CLAVE))); if (x && x.l && x.m) { D.l = x.l; D.m = x.m; } } catch { } RK.relee(); };
    const van = () => L.LISTA.filter(x => D.l[x.id]).length, cuantos = () => `${van()} de ${L.LISTA.length}`, puntos = n => `${n} ${n === 1 ? 'punto' : 'puntos'}`;

    const RK = RANKINGUI({ e, D, get s() { return J.s; } }); setTimeout(RK.pendientes, 5000);

    // ---------- aviso ----------
    // Espera a que se cierre lo que esté en pantalla (ceremonia, debate, crisis, resumen) para no taparlo ni adelantar un resultado.
    let cola = [], reloj = 0; const tapado = () => J.ocupado || document.hidden || juego.querySelector('#resumen,#ceremonia,#debate,#crisis,#logros,#logro,#cuenta');
    function mira() { const antes = JSON.stringify(D), N = L.revisa(J.s, D, new Date().toISOString().slice(0, 10)); if (JSON.stringify(D) !== antes) { guarda(); RK.pendientes(); } if (!N.length) return; cola.push(...N); clearTimeout(reloj); reloj = setTimeout(avisa, 900); }
    function avisa() {
      clearTimeout(reloj); if (!cola.length) return; if (tapado()) { reloj = setTimeout(avisa, 700); return; }
      const junto = cola.length > 3, x = cola[0], n = cola.length, b = document.createElement('button'); cola = junto ? [] : cola.slice(1); b.id = 'logro'; b.type = 'button'; b.setAttribute('role', 'status');
      b.innerHTML = `${junto ? `<span class="medalla" style="--c:${COLOR.carrera}">${ico('trofeo')}</span>` : medalla(x)}<span><small>${junto ? 'Logros ganados' : 'Logro ganado'}</small><b>${junto ? `Ganaste ${n} logros` : e(x.n)}</b><small>${junto ? 'Toca para verlos' : e(x.d)}</small></span>`;
      const fuera = () => { b.remove(); if (cola.length) reloj = setTimeout(avisa, 500); }, t = setTimeout(fuera, 6500); b.addEventListener('click', () => { if (J.ocupado) return; clearTimeout(t); b.remove(); abre(junto ? null : x.id); }); juego.append(b); SONIDO.toca('medalla');
    }

    // ---------- pantalla ----------
    let ab = null;
    // id: un logro. t: la tabla del ranking que se quiere ver, o true para la última.
    function abre(id, t) {
      if (ab || J.ocupado) return; J.ocupado = true; const el = document.createElement('div'), foco = document.activeElement; el.id = 'logros'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Logros y ranking'); juego.append(el);
      const tecla = v => {
        if (v.key === 'Escape') return cierra(); if (v.key !== 'Tab') return; const f = [...el.querySelectorAll('button,a[href],input,select')].filter(b => b.offsetParent && !b.disabled), a = f[0], b = f[f.length - 1]; if (!el.contains(document.activeElement)) { a.focus(); v.preventDefault(); }
        else if (v.shiftKey && document.activeElement === a) { b.focus(); v.preventDefault(); } else if (!v.shiftKey && document.activeElement === b) { a.focus(); v.preventDefault(); }
      };
      addEventListener('keydown', tecla); ab = { el, tecla, foco }; id ? detalle(id) : t ? ranking(t) : lista();
    }
    function cierra() { if (!ab) return; const { el, tecla, foco } = ab; ab = null; removeEventListener('keydown', tecla); el.remove(); J.ocupado = false; if (foco && foco.isConnected) foco.focus(); sigue(); }
    function sigue() { J.alCerrar(); if (cola.length) avisa(); }
    function arma(html) { ab.el.innerHTML = `<div class="marco">${html}</div>`; ab.el.scrollTop = 0; ab.el.querySelector('.cerrar').addEventListener('click', cierra); }
    const MODO = { rapida: 'Carrera rápida', detallada: 'Gestión detallada' };
    function marcas() {
      const l = Object.values(D.m).filter(x => x.v === L.VERSION); if (!l.length) return '<p>Todavía no terminas un mandato. Al dejar cada cargo recibes hasta 1000 puntos.</p>';
      return Object.keys(MODO).map(k => [k, l.filter(x => x.modo === k).sort((a, b) => b.ni - a.ni || b.puntos - a.puntos)]).filter(x => x[1].length).map(([k, l]) => `<h4>${MODO[k]}</h4><ol>${l.map(x => `<li><span><b>${e(x.ni === 2 ? 'Presidencia' : x.ni ? 'Lima Metropolitana' : x.corto)}</b><small>${e(x.nombre)}, ${x.aprob}% de aprobación</small></span><strong class="num">${x.puntos}</strong></li>`).join('')}</ol>`).join('');
    }
    const cambio = k => `<div class="plan dos-op" role="group" aria-label="Qué ver"><button type="button" data-ir="logros" aria-pressed="${k === 'logros'}">Logros</button><button type="button" data-ir="ranking" aria-pressed="${k === 'ranking'}">Ranking</button></div>`, conecta = () => ab.el.querySelectorAll('[data-ir]').forEach(b => b.addEventListener('click', () => { b.dataset.ir === 'ranking' ? ranking() : lista(); ab.el.querySelector(`[data-ir=${b.dataset.ir}]`).focus(); }));
    function ranking(t) {
      arma(`<header><div><h2>Ranking</h2><p>Los mejores mandatos de todos los jugadores.</p></div><button class="cerrar" type="button">Cerrar</button></header>${cambio('ranking')}<section class="ranking"></section>`); conecta(); RK.dibuja(ab.el.querySelector('.ranking'), typeof t === 'string' ? t : ''); ab.el.querySelector('.cerrar').focus();
    }
    function lista(vuelve) {
      arma(`<header><div><h2>Logros</h2><p>Tienes ${cuantos()}.</p></div><button class="cerrar" type="button">Cerrar</button></header>${cambio('logros')}<div class="barra"><i style="width:${van() / L.LISTA.length * 100}%"></i></div>
        ${L.GRUPOS.map(([k, n]) => `<section><h3>${n}</h3><div class="medallas">${L.LISTA.filter(x => x.g === k).map(x => D.l[x.id] ? `<button type="button" class="ficha" data-l="${x.id}">${medalla(x)}<span><b>${e(x.n)}</b><small>${e(x.d)}</small><em>Compartir</em></span></button>` : `<div class="ficha falta">${medalla(x)}<span><b>${e(x.n)}</b><small>${e(x.d)}</small></span></div>`).join('')}</div></section>`).join('')}
        <section class="marcas"><h3>Tus mejores puntajes</h3>${marcas()}</section><p class="chico">${CUENTA.activa ? 'Tus logros y puntajes se guardan en tu cuenta.' : 'Tus logros y puntajes se guardan en este navegador. Si borras sus datos, se pierden.'} Al ranking solo llega lo que envías con tu apodo.</p>`); conecta();
      ab.el.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => detalle(b.dataset.l))); (vuelve && ab.el.querySelector(`[data-l="${vuelve}"]`) || ab.el.querySelector('.cerrar')).focus();
    }
    function detalle(id) {
      const x = L.LISTA.find(x => x.id === id), yo = ab;
      arma(`<header><button class="volver" type="button">Ver todos los logros</button><button class="cerrar" type="button">Cerrar</button></header><div class="uno"><img alt="${e(`Imagen del logro ${x.n}. ${x.d}`)}">${RESUMEN.acciones}</div>`);
      const v = ab.el.querySelector('.volver'), caja = ab.el.querySelector('.uno'); v.addEventListener('click', () => lista(id)); v.focus();
      imagen(x).then(c => ab === yo && caja.isConnected && RESUMEN.conecta(caja, c, `logro-${x.id}.png`, `Gané el logro «${x.n}» en GobiernaPe.`)).catch(z => console.warn('logro', z.message));
    }

    // ---------- imagen ----------
    async function imagen(x) {
      const { letras, lienzo, txt, parrafo } = RESUMEN.pincel, W = 1080, S = 1080; await letras(); const [c, k] = lienzo(COLOR[x.g], S), y = D.l[x.id], cx = W / 2, cy = 370;
      k.save(); k.globalAlpha = .1; k.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; k.beginPath(); k.moveTo(cx, cy); k.arc(cx, cy, 1100, a, a + Math.PI / 16); k.fill(); } k.restore();
      const cinta = m => { k.fillStyle = m > 0 ? '#e6eef0' : '#fffaf0'; k.beginPath(); k.moveTo(cx + m * 24, cy + 120); k.lineTo(cx + m * 168, cy + 90); k.lineTo(cx + m * 196, cy + 300); k.lineTo(cx + m * 122, cy + 254); k.lineTo(cx + m * 64, cy + 316); k.fill(); }; cinta(-1); cinta(1);
      const disco = (r, col) => { k.fillStyle = col; k.beginPath(); k.arc(cx, cy, r, 0, 7); k.fill(); }; disco(212, '#0000002e'); disco(204, '#ffc933'); disco(172, '#e0a21b'); disco(164, '#12343b');
      k.save(); k.translate(cx - 102, cy - 102); k.scale(8.5, 8.5); k.fillStyle = '#fff'; k.fill(new Path2D(trazo(x.i)), 'evenodd'); k.restore();
      txt(k, 'Logro ganado', cx, 100, 46, '#fff', { peso: 700, al: 'center' }); txt(k, x.n, cx, 790, 92, '#fff', { titulo: true, al: 'center', ancho: 960 });
      parrafo(k, x.d, cx, 848, 38, '#fff', 860, 48, 2, 500, 'center');
      k.fillStyle = '#12343b'; k.fillRect(0, 950, W, 130); txt(k, `${y.nombre}, desde ${y.corto}`, 60, 1028, 36, '#fff', { peso: 700, ancho: 500 }); txt(k, WEB.replace(/https:\/\/|\/$/g, ''), W - 60, 1028, 36, '#ffc933', { peso: 700, al: 'right', ancho: 440 }); return c;
    }

    // Botón flotante, solo en computadora. En el celular se entra desde Más y desde el inicio.
    const b = document.createElement('button'); b.id = 'trofeo'; b.type = 'button'; b.title = 'Logros y ranking'; b.setAttribute('aria-label', b.title); b.innerHTML = ico('trofeo'); b.addEventListener('click', () => abre()); juego.append(b);
    return { mira, relee, sigue, abre, cuantos, puntos, ico, imagen, get D() { return D; }, ranking: t => abre(null, t || true), boton: () => `<div class="dos"><button class="btn sec" data-a="logros">Logros<small>Tienes ${cuantos()}</small></button><button class="btn sec" data-a="ranking">Ranking<small>Mira quién va primero</small></button></div>` };
  };
})(globalThis);
