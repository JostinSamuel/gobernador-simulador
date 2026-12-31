// Las pantallas de la cuenta: entrar con Google, elegir apodo, decidir con qué partida seguir, cerrar sesión y borrar la cuenta. Lo demás está en cuenta.js.
(function (g) {
  const Q = CUENTA, LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname), HAY = !!g.GOOGLE_CLIENTE || LOCAL, MODO = { rapida: 'Carrera rápida', detallada: 'Gestión detallada' };
  // Google no deja entrar desde el navegador que traen dentro algunas aplicaciones
  const DENTRO = /FBAN|FBAV|Instagram|musical_ly|BytedanceWebview|TikTok|Twitter|Line\/|; wv\)/i.test(navigator.userAgent), AVISO = '<a href="privacidad.html" target="_blank" rel="noopener">Qué guardamos y cómo borrarlo</a>';
  // Algunos bloqueadores de anuncios dejan la página sin window.open y el botón de Google no hace nada. Ahí se usa la ventana de cuentas del propio navegador (FedCM), si la tiene.
  const VENTANA = () => typeof g.open === 'function', NATIVA = 'IdentityCredential' in g, SIN = 'Tu bloqueador de anuncios impide abrir la ventana de Google. Desactívalo para esta página, recárgala y vuelve a intentar.';
  let guion = null, listo = false, alEntrar = () => { }; const carga = () => guion = guion || new Promise((si, no) => { const x = document.createElement('script'); x.src = 'https://accounts.google.com/gsi/client'; x.async = true; x.onload = si; x.onerror = () => { guion = null; x.remove(); no(Error('No se pudo cargar el botón de Google. Revisa tu conexión o tu bloqueador de anuncios.')); }; document.head.append(x); });
  // J: { M, e, ico, get s, get/set ocupado, abierta(), llega(), alCerrar() }
  g.CUENTAUI = J => {
    const { M, e } = J, juego = document.getElementById('juego'); let ab = null;
    const cuando = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'hace un momento' : m < 60 ? `hace ${m} ${m === 1 ? 'minuto' : 'minutos'}` : new Date(t).toLocaleString('es-PE', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }); };
    const lee = t => { try { return M.migra(JSON.parse(t)); } catch { return null; } };
    // En qué va una partida, en una línea
    function resume(t) { const x = lee(t); if (!x) return ['Partida', '']; if (x.fase === 'fin') return [`Carrera terminada de ${x.nombre}`, '']; const N = M.nivel(x), l = [N.corto]; if (x.fase === 'gestion') l.push(M.periodo(x).toLowerCase()); if (x.zonas) l.push(`${Math.round(M.aprob(x))}% de aprobación`, `${M.soles(x, x.p)} de presupuesto`); return [`${x.nombre}, ${M.genero(x, N.cargo).replace(/^./, c => c.toLowerCase())}`, l.join(', ')]; }
    const guardado = () => Q.estado === 'vencida' ? 'Tu sesión venció. Vuelve a entrar para seguir guardando.' : Q.estado === 'error' ? 'Sin conexión con tu cuenta. Tu partida sigue guardada en este equipo.' : Q.porSubir ? 'Hay cambios por guardar. Se suben solos.' : Q.t ? `Guardado ${cuando(Q.t)}.` : 'Todo está guardado.';

    // ---------- ventana ----------
    function abre(f, fija) {
      if (ab || J.ocupado) return false; J.ocupado = true; const el = document.createElement('div'), foco = document.activeElement; el.id = 'cuenta'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Tu cuenta'); juego.append(el);
      const tecla = v => { if (v.key === 'Escape') return ab.fija ? 0 : cierra(); if (v.key !== 'Tab') return; const l = [...el.querySelectorAll('button,a[href],input,iframe')].filter(b => b.offsetParent && !b.disabled), a = l[0], b = l[l.length - 1]; if (!a) return; if (!el.contains(document.activeElement)) { a.focus(); v.preventDefault(); } else if (v.shiftKey && document.activeElement === a) { b.focus(); v.preventDefault(); } else if (!v.shiftKey && document.activeElement === b) { a.focus(); v.preventDefault(); } };
      addEventListener('keydown', tecla); ab = { el, tecla, foco, fija }; f(); return true;
    }
    function cierra() { if (!ab) return; const { el, tecla, foco } = ab; ab = null; removeEventListener('keydown', tecla); el.remove(); J.ocupado = false; if (foco && foco.isConnected) foco.focus(); J.alCerrar(); }
    // acc: qué hace cada botón. Si falla, el error sale en la misma ventana.
    function arma(t, html, acc = {}) {
      const c = ab.el; c.innerHTML = `<div class="marco"><header><h2>${t}</h2>${ab.fija ? '' : '<button class="cerrar" type="button">Cerrar</button>'}</header>${html}<p class="nota mal" role="alert" hidden></p></div>`; c.scrollTop = 0; const x = c.querySelector('.cerrar'); if (x) x.addEventListener('click', cierra);
      c.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => haz(() => acc[b.dataset.c](b.dataset.v)))); (c.querySelector('input,[data-c],.cerrar') || c).focus();
    }
    function dice(t) { const p = ab && ab.el.querySelector('[role=alert]'); if (p) { p.hidden = !t; p.textContent = t || ''; if (t) p.scrollIntoView({ block: 'nearest' }); } }
    async function haz(f) { if (!ab || ab.va) return; const yo = ab; yo.va = true; dice(''); const l = [...yo.el.querySelectorAll('button')]; l.forEach(b => b.disabled = true); try { await f(); } catch (x) { console.warn('cuenta', x.message); if (ab === yo) { dice(x.message); l.forEach(b => b.disabled = false); if (x.campo) yo.el.querySelector('input').focus(); } } yo.va = false; }
    const recarga = () => { if (ab) arma('Un momento', '<p>Preparando tu partida…</p>'); location.reload(); };

    // ---------- entrar ----------
    function entrar() {
      const otra = Q.activa; arma(otra ? 'Vuelve a entrar' : 'Tu cuenta', `<p>${otra ? 'Tu sesión venció. Entra con la misma cuenta para seguir guardando. Lo que jugaste está en este equipo.' : 'Guarda tu partida y síguela en el celular o en otra computadora. Si comparten este equipo, cada quien entra a la suya.'}</p>
        ${g.GOOGLE_CLIENTE ? DENTRO ? '<p class="nota">Google no permite entrar desde esta aplicación. Abre el juego en Chrome o Safari.</p>' : '<div class="google" aria-live="polite"><p class="gris">Cargando el botón de Google…</p></div>' : ''}
        ${LOCAL ? `<div class="prueba"><b>Solo en tu computadora</b><div class="dos"><button type="button" class="btn sec" data-c="prueba" data-v="uno">Cuenta de prueba 1</button><button type="button" class="btn sec" data-c="prueba" data-v="dos">Cuenta de prueba 2</button></div><small>Las cuentas se borran al apagar el juego. Para simular otro equipo, abre una ventana de incógnito.</small></div>` : ''}
        ${otra ? '<button type="button" class="btn sec" data-c="sin">Seguir sin cuenta en este equipo</button>' : ''}<p class="chico gris">Es opcional. No guardamos tu correo ni tu nombre de Google. ${AVISO}.</p>`, { prueba: v => tras('prueba:' + v), sin: async () => { await Q.salir(); recarga(); } });
      const caja = ab.el.querySelector('.google'), yo = ab; if (!caja) return;
      carga().then(() => {
        if (ab !== yo || !caja.isConnected) return; const G = google.accounts.id; if (!VENTANA() && !NATIVA) throw Error(SIN); caja.innerHTML = '<div></div>'; alEntrar = r => haz(() => tras(r.credential));
        if (!listo) { listo = true; G.initialize({ client_id: g.GOOGLE_CLIENTE, ux_mode: 'popup', auto_select: false, use_fedcm_for_button: !VENTANA(), callback: r => alEntrar(r) }); }          // Google pide iniciarlo una sola vez por página
        G.renderButton(caja.firstChild, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', locale: 'es_419', width: Math.min(320, caja.clientWidth) });
      }).catch(x => { if (ab === yo && caja.isConnected) caja.innerHTML = `<p class="nota mal">${e(x.message)}</p>`; });
    }
    // Desde aquí la ventana no se cierra: al final se recarga la página ya con la cuenta
    async function tras(pase) { const x = await Q.entra(pase); if (!ab) return location.reload(); ab.fija = true; if (x.hay) mio(x); else { await Q.recoge(false); await sigue(); } }
    function mio(x) {
      const l = Object.keys(x.partidas).map(k => { const [a, b] = resume(x.partidas[k]); return `<li><b>${e(a)}</b><small>${MODO[k]}${b ? '. ' + e(b) : ''}</small></li>`; }); if (x.logros) l.push(`<li><b>${x.logros} ${x.logros === 1 ? 'logro' : 'logros'}</b></li>`); if (x.apodo) l.push(`<li><b>${e(x.apodo)}</b><small>Apodo en el ranking</small></li>`);
      arma('¿Esto es tuyo?', `<p>En este equipo hay un avance sin cuenta.</p>${l.length ? `<ul class="partidas">${l.join('')}</ul>` : '<p>Son puntajes de mandatos terminados.</p>'}<button type="button" class="btn" data-c="si">Sí, pásalo a mi cuenta</button><button type="button" class="btn sec" data-c="no">No, déjalo aquí</button><p class="chico gris">Si no es tuyo, se queda para quien juegue sin cuenta en este equipo.</p>`, { si: async () => { await Q.recoge(true); await sigue(); }, no: async () => { await Q.recoge(false); await sigue(); } });
    }
    async function sigue() {
      const k = Object.keys(Q.pend)[0]; if (k) return elige(k, sigue); await Q.sube(); if (Object.keys(Q.pend).length) return sigue(); if (!Q.miApodo) return apodo(recarga, true); recarga();
    }

    // ---------- dos partidas ----------
    function elige(k, luego) {
      const p = Q.pend[k], ficha = (t, de, c) => { const [a, b] = resume(t); return `<button type="button" class="partida" data-c="${c}"><small>${de}</small><b>${e(a)}</b>${b ? `<span>${e(b)}</span>` : ''}<em>Seguir con esta</em></button>`; };
      arma('Tienes dos partidas', `<p>Jugaste ${MODO[k]} en dos equipos. Elige con cuál seguir. La otra se borra.</p><div class="dos-partidas">${ficha(p.aqui, `En este equipo${p.f ? ', ' + cuando(p.f) : ''}`, 'aqui')}${ficha(p.x, `En ${p.eq === 'celular' ? 'un celular' : 'una computadora'}, ${cuando(p.r)}`, 'otro')}</div>`, { aqui: () => { Q.resuelve(k, 'aqui'); return luego(false); }, otro: () => { Q.resuelve(k, 'otro'); return luego(true); } });
    }
    // Mientras juegas: espera a que se cierre lo que esté en pantalla
    let reloj = 0, cambio = false; function choque() {
      clearTimeout(reloj); const k = Object.keys(Q.pend)[0]; if (!k || ab && ab.fija) return; if (ab || J.ocupado || document.hidden) { reloj = setTimeout(choque, 700); return; }
      const otra = async c => { cambio = cambio || c; const k = Object.keys(Q.pend)[0]; if (k) return elige(k, otra); await Q.sube(); if (cambio) return recarga(); cierra(); J.llega(); }; cambio = false; abre(() => elige(k, otra), true);
    }

    // ---------- tu cuenta ----------
    function apodo(luego, primera) {
      arma(primera ? 'Elige tu apodo' : 'Cambiar apodo', `<form><p>Es el nombre con el que sales en el ranking. Tus mejores puntajes entran solos y todos verán tu apodo, puntaje, aprobación y obras.</p><label class="campo">Apodo<input maxlength="16" autocomplete="off" value="${e(Q.miApodo)}"></label><button class="btn">Guardar apodo</button></form>${primera ? '<button type="button" class="btn sec" data-c="no">Ahora no</button>' : '<button type="button" class="btn sec" data-c="no">Volver</button>'}<p class="chico gris">No uses tu nombre completo.</p>`, { no: () => luego() });
      const f = ab.el.querySelector('form'); f.addEventListener('submit', v => { v.preventDefault(); haz(async () => { await Q.apodo(f.querySelector('input').value); if (!primera) J.llega(); luego(); }); });
    }
    function panel() {
      arma(Q.miApodo ? e(Q.miApodo) : 'Tu cuenta', `<p class="nota">${guardado()}</p><p>En otro equipo, entra con la misma cuenta de Google y tu partida aparece en el inicio.</p>
        <button type="button" class="btn sec" data-c="apodo">${Q.miApodo ? 'Cambiar apodo' : 'Elegir apodo'}</button><button type="button" class="btn sec" data-c="salir">Cerrar sesión</button><button type="button" class="volver" data-c="borrar">Borrar mi cuenta</button><p class="chico gris">Al cerrar sesión, tu partida sale de este equipo y queda en tu cuenta. ${AVISO}.</p>`,
        { apodo: () => apodo(panel), salir: async () => { await Q.salir(); ab.fija = true; recarga(); }, borrar: () => confirma() });
    }
    function confirma() { arma('¿Borrar tu cuenta?', '<p>Se borran tus partidas, tus logros, tu apodo y tus puntajes del ranking, aquí y en tus otros equipos. No se puede deshacer.</p><button type="button" class="btn" data-c="si">Sí, borrar todo</button><button type="button" class="btn sec" data-c="no">No, volver</button>', { no: () => panel(), si: async () => { await Q.borrar(); ab.fija = true; recarga(); } }); }

    // ---------- accesos ----------
    const b = document.createElement('button'); b.id = 'nube'; b.type = 'button'; b.innerHTML = J.ico('nube'); b.hidden = !HAY; b.addEventListener('click', () => muestra()); juego.append(b);
    const pinta = () => { b.title = Q.activa ? `Tu cuenta. ${guardado()}` : 'Guardar tu partida en tu cuenta'; b.setAttribute('aria-label', b.title); b.dataset.e = Q.activa ? Q.estado === 'vencida' || Q.estado === 'error' ? 'mal' : 'bien' : ''; }; pinta();
    const muestra = () => abre(() => Q.activa && Q.estado !== 'vencida' ? panel() : entrar()), texto = () => !Q.activa ? ['Continuar con Google', 'Guarda tu partida y síguela en otro equipo'] : Q.estado === 'vencida' ? ['Vuelve a entrar', 'Tu sesión venció y tu partida no se está guardando'] : [Q.miApodo || 'Tu cuenta', guardado()];
    Object.assign(Q.avisa, { choque, cambio: pinta, llega: J.llega, abierta: J.abierta });
    return { abre: muestra, boton: () => { if (!HAY) return ''; const [a, c] = texto(); return `<button class="btn sec entrar" data-a="cuenta">${J.ico('nube')}<span>${e(a)}<small>${e(c)}</small></span></button>`; }, fila: () => { if (!HAY) return ''; const [a, c] = texto(); return `<button class="fila" data-a="cuenta"><span class="ico" style="background:var(--mar)">${J.ico('nube')}</span><span><b>${e(a)}</b><small>${e(c)}</small></span></button>`; } };
  };
})(globalThis);
