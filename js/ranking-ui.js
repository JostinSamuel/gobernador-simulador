// La parte de la pantalla de logros que muestra el ranking en internet. El servicio está en api/ranking.js.
// Nada se envía hasta que el jugador elige un apodo y entra. Desde ahí, sus récords nuevos se envían solos.
(function (g) {
  const CLAVE = 'gobiernape-ranking', URL_API = '/api/ranking', L = LOGROS, MODO = { rapida: 'Carrera rápida', detallada: 'Gestión detallada' }, CARGO = [['distrito', 'Distrito'], ['lima', 'Lima'], ['pais', 'Presidencia']];
  // J: { e, D (lo guardado de logros), get s }
  g.RANKINGUI = J => {
    const e = J.e, azar = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
    // id: clave secreta de este navegador, para que nadie más cambie tus puntajes. q: cómo te ven los demás. env: lo ya enviado por tabla.
    let R = { id: azar(), q: '', apodo: '', env: {} }; try { const x = JSON.parse(localStorage.getItem(CUENTA.k(CLAVE))); if (x && x.id && x.env) R = x; } catch { }
    const guarda = () => { try { localStorage.setItem(CUENTA.k(CLAVE), JSON.stringify(R)); } catch { } }, marca = t => { const x = J.D.m[t]; return x && x.v === L.VERSION ? x : null; }, falta = t => { const x = marca(t); return x && x.x && !(R.env[t] >= x.puntos) ? x : null; };
    async function llama(url, body) {
      const r = await fetch(url, { ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(12000) }), x = await r.json(); if (!r.ok) throw Object.assign(Error(x.error || 'El ranking no está disponible ahora.'), { codigo: r.status, campo: x.campo, propio: true }); return x;
    }
    async function envia(t, apodo = R.apodo) {
      const x = marca(t); try { const r = await llama(URL_API, { id: R.id, apodo, dist: x.dist, x: x.x }); R.q = r.q; R.apodo = r.apodo; R.env[t] = x.puntos; guarda(); return r; }
      catch (z) { if (z.codigo === 422) { R.env[t] = x.puntos; guarda(); } throw z; }          // si no pasó la revisión, no se insiste
    }
    // Envía en silencio los récords nuevos de quien ya participa. Si falla, se reintenta al abrir el ranking.
    let enviando = false; async function pendientes() { if (enviando || !R.apodo) return; enviando = true; for (const t in J.D.m) if (falta(t)) { try { await envia(t); } catch (z) { console.warn('ranking', z.message); if (z.codigo !== 422) break; } } enviando = false; }

    // ---------- pantalla ----------
    let ve = null, pedido = 0;
    const tabla = () => `${ve.modo}:${ve.cargo === 'distrito' ? 'distrito:' + ve.dist : ve.cargo}`, corto = () => ve.cargo === 'distrito' ? CONTENIDO.DISTRITOS.find(d => d.fuente === ve.dist).corto : ve.cargo === 'lima' ? 'Lima Metropolitana' : 'la presidencia';
    function inicial(t) {
      const l = Object.values(J.D.m), s = J.s, x = t ? { tabla: t } : l.sort((a, b) => a.fecha < b.fecha ? 1 : -1)[0], p = x ? x.tabla.split(':') : [s ? s.modo : 'rapida', 'distrito', s ? s.dist : 'chorrillos']; ve = { modo: p[0], cargo: p[1], dist: p[2] || s && s.dist || 'chorrillos' };
    }
    function dibuja(caja, t) {
      if (t || !ve) inicial(t); const b = (a, k, n, v) => `<button type="button" data-${a}="${k}" aria-pressed="${k === v}">${n}</button>`, orden = CONTENIDO.DISTRITOS.slice().sort((a, b) => a.corto.localeCompare(b.corto, 'es'));
      caja.innerHTML = `<div class="filtros"><div class="plan dos-op" role="group" aria-label="Modo de juego">${Object.keys(MODO).map(k => b('m', k, MODO[k], ve.modo)).join('')}</div><div class="plan" role="group" aria-label="Cargo">${CARGO.map(([k, n]) => b('c', k, n, ve.cargo)).join('')}</div>
        ${ve.cargo === 'distrito' ? `<label class="campo">Distrito<select>${orden.map(d => `<option value="${d.fuente}" ${d.fuente === ve.dist ? 'selected' : ''}>${e(d.alias || d.corto)}</option>`).join('')}</select></label>` : ''}</div><div class="yo"></div><div class="tabla" aria-live="polite"></div>`;
      caja.querySelectorAll('[data-m]').forEach(x => x.addEventListener('click', () => { ve.modo = x.dataset.m; dibuja(caja); caja.querySelector(`[data-m=${ve.modo}]`).focus(); })); caja.querySelectorAll('[data-c]').forEach(x => x.addEventListener('click', () => { ve.cargo = x.dataset.c; dibuja(caja); caja.querySelector(`[data-c=${ve.cargo}]`).focus(); }));
      const sel = caja.querySelector('select'); if (sel) sel.addEventListener('change', () => { ve.dist = sel.value; dibuja(caja); caja.querySelector('select').focus(); }); trae(caja);
    }
    async function trae(caja) {
      const t = tabla(), n = ++pedido, vivo = () => n === pedido && caja.isConnected, T = caja.querySelector('.tabla'); T.innerHTML = '<p class="gris">Cargando el ranking…</p>'; yo(caja, null); let aviso = '';
      if (R.apodo && falta(t)) try { await envia(t); } catch (z) { aviso = z.propio ? z.message : ''; } if (!vivo()) return;
      try { const x = await llama(`${URL_API}?tabla=${encodeURIComponent(t)}${R.q ? '&q=' + R.q : ''}`); if (!vivo()) return; yo(caja, x, aviso); lista(T, x); }
      catch (z) { console.warn('ranking', z.message); if (!vivo()) return; yo(caja, null, aviso); T.innerHTML = '<p>No se pudo cargar el ranking. Revisa tu conexión y vuelve a intentar.</p><button type="button" class="btn sec">Reintentar</button>'; T.querySelector('button').addEventListener('click', () => trae(caja)); }
    }
    const fila = (x, i) => `<li class="${x.q === R.q ? 'mio' : ''}"><b class="num">${i}</b><span><b>${e(x.apodo)}${x.q === R.q ? ' (tú)' : ''}</b><small>${x.aprob != null ? `${x.aprob}% de aprobación, ${x.obras} ${x.obras === 1 ? 'obra' : 'obras'}` : ''}</small></span><strong class="num">${x.puntos}</strong></li>`;
    function lista(T, x) {
      const fuera = x.yo && x.yo.puesto > x.lista.length;
      T.innerHTML = `${x.prueba ? '<p class="nota mal">Ranking de prueba: solo existe en tu computadora y se borra al apagar el juego.</p>' : ''}${x.lista.length ? `<ol>${x.lista.map((y, i) => fila(y, i + 1)).join('')}${fuera ? fila(x.yo, x.yo.puesto) : ''}</ol>${x.total > x.lista.length ? `<p class="chico gris">Se muestran los primeros ${x.lista.length} de ${x.total}.</p>` : ''}` : `<p>Nadie ha entrado todavía. ${marca(tabla()) ? 'Puedes estrenar esta tabla.' : `Termina un mandato en ${e(corto())} para estrenar esta tabla.`}</p>`}`;
    }
    // Tu lugar en esta tabla, o el formulario para entrar
    function yo(caja, x, aviso = '', cambia = false) {
      const Y = caja.querySelector('.yo'), t = tabla(), m = marca(t); if (!m) { Y.innerHTML = x && x.lista.length ? `<p>Termina un mandato en ${e(corto())}, en ${MODO[ve.modo]}, para entrar a esta tabla.</p>` : ''; return; }
      if (!m.x) { Y.innerHTML = '<p>Tu puntaje es de una versión anterior. Termina otro mandato para entrar a esta tabla.</p>'; return; }
      if (R.apodo && !cambia) { Y.innerHTML = `<div class="puesto"><p>${x && x.yo ? `Vas en el puesto <b>${x.yo.puesto}</b> de ${x.total} con <b>${x.yo.puntos}</b> puntos.` : `Tu mejor puntaje aquí es <b>${m.puntos}</b>.`} Juegas como <b>${e(R.apodo)}</b>.</p><button type="button" class="cerrar">Cambiar apodo</button></div>${aviso ? `<p class="nota mal">${e(aviso)}</p>` : ''}`; Y.querySelector('button').addEventListener('click', () => { yo(caja, x, '', true); Y.querySelector('input').focus(); }); return; }
      Y.innerHTML = `<form><p>Tu mejor puntaje aquí es <b>${m.puntos}</b>.${R.apodo ? '' : ' Elige un apodo para entrar al ranking.'}</p><label class="campo">Apodo<input maxlength="16" autocomplete="off" value="${e(R.apodo)}"></label><p class="nota mal" role="alert" hidden></p><button class="btn">${R.apodo ? 'Guardar apodo' : 'Entrar al ranking'}</button><p class="chico gris">Todos verán tu apodo, puntaje, aprobación y obras. No uses tu nombre completo. Tus mejores puntajes en las otras tablas, y los próximos, se envían solos.</p></form>`;
      const f = Y.querySelector('form'), dice = f.querySelector('[role=alert]'), b = f.querySelector('button'); f.addEventListener('submit', async v => {
        v.preventDefault(); b.disabled = true; dice.hidden = true; const n = pedido; try { await envia(t, f.querySelector('input').value); if (n === pedido && caja.isConnected) trae(caja); pendientes(); } catch (z) { b.disabled = false; dice.hidden = false; dice.textContent = z.propio ? z.message : 'No se pudo enviar. Revisa tu conexión y vuelve a intentar.'; if (z.campo) f.querySelector('input').focus(); }
      });
    }
    return { dibuja, pendientes, relee: () => { try { const x = JSON.parse(localStorage.getItem(CUENTA.k(CLAVE))); if (x && x.id && x.env) R = x; } catch { } }, tabla: (s, x) => L.tabla(x, s.dist), get R() { return R; } };
  };
})(globalThis);
