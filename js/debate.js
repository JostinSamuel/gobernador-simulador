// El debate electoral: un set de televisión con dos atriles, globos de diálogo, reloj y público que reacciona. Las reglas están en motor.js (armaDebate, contesta).
(function (g) {
  const M = MOTOR, C = CEREMONIA, e = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), TIEMPO = 20, CLAVE = 'gobernanza-sin-reloj';
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ROPA = { promesas: '#c2185b', camaras: '#6a3fa0', antiguo: '#5b4636' }, FONDO = { promesas: '#4d2a7a', camaras: '#b8481c', antiguo: '#a8383a' }, corto = s => s.riv.n.split(' ')[1];
  const rival = s => ({ mujer: s.riv.gen === 'm', piel: s.riv.gen === 'm' ? '#d9a079' : '#b87a50', pelo: s.riv.est === 'antiguo' ? '#8a8480' : s.riv.gen === 'm' ? '#5a2a18' : '#2a1a16', traje: ROPA[s.riv.est] });
  const retrato = s => `<svg viewBox="-86 146 172 190" aria-hidden="true">${C.persona(rival(s))}</svg>`;

  // Una persona con sus poses (quieta, señala, celebra y los gestos de cada respuesta) y una boca que se mueve al hablar
  const actor = (k, x, f) => `<g transform="translate(${x} 34)${k === 'riv' ? ' scale(-1 1)' : ''}"><g class="actor ${k}">${[['quieta', 'abajo'], ['habla', 'entrega'], ['gana', 'jura'], ...(k === 'yo' ? ['pecho', 'dedo', 'hombros', 'alto'].map(x => [x, x]) : [])].map(([c, brazo]) => `<g class="pose ${c}">${f(brazo)}</g>`).join('')}
    <g class="labios"><path d="M-14 226h28v18h-28z" fill="var(--piel)"/><ellipse class="boca" cx="0" cy="235" rx="9" ry="7" fill="#7a2e22"/></g>
    <g class="sudor" fill="#8fd6ea"><path d="M44 176q-8 12 0 16q8-4 0-16z"/><path d="M56 200q-7 10 0 14q7-4 0-14z"/></g></g></g>`;
  const atril = (x, c, t) => `<g transform="translate(${x} 0)"><path d="M-84 424H84L66 640H-66Z" fill="${c}"/><path d="M-94 410H94V432H-94Z" fill="#fffaf0"/><path d="M0 410Q-4 384 -16 374" stroke="#12343b" stroke-width="5" fill="none"/><circle cx="-18" cy="370" r="9" fill="#12343b"/><text y="478" text-anchor="middle" font-family="'Lilita One',Rubik,sans-serif" font-size="${Math.min(25, Math.floor(250 / t.length))}" fill="#fff">${e(t)}</text></g>`;
  function set(s) {
    const j = b => C.jugador(s.gen, { brazo: b }), r = b => C.persona({ ...rival(s), brazo: b }), N2 = CONTENIDO.NIVELES[s.ni + 1];
    const focos = [-560, -260, 40, 340, 640, 940].map((x, i) => `<g class="foco" style="animation-delay:-${i * 700}ms"><path d="M${x + 60} -40L${x - 60} 560H${x + 200}Z" fill="#fff" opacity=".07"/><circle cx="${x + 60}" cy="-14" r="17" fill="#ffe9a8"/></g>`).join('');
    const gente = Array.from({ length: 40 }, (_, i) => { const x = -700 + i * 56, y = 592 + (i * 37 % 20); return `<g class="fan" style="--d:${i * 137 % 600}ms"><path class="brazos" d="M${x - 24} ${y + 42}L${x - 30} ${y - 26}M${x + 24} ${y + 42}L${x + 30} ${y - 26}" stroke="#c98a5e" stroke-width="10" stroke-linecap="round"/><path d="M${x - 34} 720Q${x - 32} ${y + 28} ${x} ${y + 26}Q${x + 32} ${y + 28} ${x + 34} 720Z" fill="${['#0b7f95', '#c2185b', '#e06a10', '#2c5560', '#0d7a5f', '#8f6b1e'][i * 5 % 6]}"/><circle cx="${x}" cy="${y}" r="23" fill="${['#1d1412', '#3a2419', '#5b5552', '#2a1a16', '#7a4a2a'][i * 3 % 5]}"/></g>`; }).join('');
    return `<svg viewBox="0 0 800 640" role="img" aria-label="Set del debate"><g class="camara"><rect x="-1200" y="-900" width="3200" height="2000" fill="#14283a"/><path d="M-1200 130H2000V500H-1200Z" fill="#1c3a52"/>${[-900, -620, -340, 1040, 1320, 1600].map((x, i) => `<rect x="${x}" y="170" width="220" height="250" rx="16" fill="${i % 2 ? '#0b7f95' : '#c8322a'}" opacity=".55"/>`).join('')}
      <rect x="-60" y="96" width="920" height="370" rx="26" fill="#0b7f95"/><path d="M400 96H834Q860 96 860 122V440Q860 466 834 466H330Z" fill="${FONDO[s.riv.est]}"/><path d="M412 96L342 466" stroke="#ffc933" stroke-width="9"/>${focos}
      <rect x="190" y="20" width="420" height="62" rx="14" fill="#fffaf0" stroke="#ffc933" stroke-width="5"/><text x="400" y="62" text-anchor="middle" font-family="'Lilita One',Rubik,sans-serif" font-size="${N2.corto === 'Perú' ? 32 : 26}" fill="#12343b">${e(N2.corto === 'Perú' ? 'DEBATE PRESIDENCIAL' : 'DEBATE POR LA ALCALDÍA')}</text>
      <path d="M-1200 560H2000V1200H-1200Z" fill="#0e1d2b"/><path d="M-1200 552H2000v12H-1200Z" fill="#ffc933"/>
      <g class="muestra" transform="translate(284 194)"><g class="marco"><rect x="-7" y="-7" width="246" height="159" rx="14" fill="#ffc933"/><svg class="lamina escena-k" width="232" height="145" viewBox="0 0 240 150"></svg></g></g>
      <g style="--piel:#c98a5e">${actor('yo', 190, j)}</g><g style="--piel:${rival(s).piel}">${actor('riv', 610, r)}</g>${atril(190, '#22405c', s.nombre.toUpperCase().slice(0, 16))}${atril(610, '#2f2438', corto(s).toUpperCase())}${gente}</g></svg>`;
  }
  // Aplausos o pulgares abajo que suben desde el público
  const lluvia = bien => Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 61.8 + 6) % 94}%;animation-delay:${i * 73 % 700}ms"><svg viewBox="0 0 24 24"><path fill="${bien ? ['#ffc933', '#fff', '#7fe0c0'][i % 3] : '#ff9a8f'}" d="${bien ? 'M2 10h4v11H2zM8 21V10l5-8q3 0 2 4l-1 4h6q2 0 2 2l-2 7q-1 2-3 2z' : 'M2 3h4v11H2zM8 3v11l5 8q3 0 2-4l-1-4h6q2 0 2-2l-2-7q-1-2-3-2z'}"/></svg></i>`).join('');

  // Muestra el debate de `s`. `guarda` se llama después de cada respuesta y `alTerminar` al salir.
  function abre(s, guarda, alTerminar) {
    const v = document.getElementById('debate'); if (v) v.remove(); const el = document.createElement('div'); el.id = 'debate'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Debate electoral');
    el.innerHTML = `<div class="escena">${set(s)}<div class="vivo"><b>EN VIVO</b><span></span></div><div class="medidor" role="img"><i></i><span>Tú</span><span>${e(corto(s))}</span></div><p class="globo-d" role="status" hidden></p><div class="lluvia" aria-hidden="true"></div></div><div class="mesa"></div>`;
    document.getElementById('juego').append(el); const q = x => el.querySelector(x), mesa = q('.mesa'), globo = q('.globo-d'); let sinReloj = false, reloj = 0, letra = 0; try { sinReloj = localStorage.getItem(CLAVE) === 'si'; } catch { }
    const plano = (p, yo = 'quieta', riv = 'quieta') => { el.dataset.plano = p; q('.yo').dataset.pose = yo; q('.riv').dataset.pose = riv; };
    const animo = t => { el.dataset.animo = t; }, mide = () => { const x = Math.max(6, Math.min(94, 50 + (s.deb ? s.deb.pts : 0) * 4)); q('.medidor i').style.width = x + '%'; q('.medidor').setAttribute('aria-label', `Apoyo del público: ${Math.round(x)}% para ti`); };
    // Escribe el diálogo letra por letra; un toque en el escenario lo completa
    function dice(quien, t, luego) {
      clearInterval(letra); globo.hidden = false; globo.className = 'globo-d ' + quien; el.classList.add('hablan'); q('.' + quien).classList.add('hablando'); let i = 0;
      const fin = () => { clearInterval(letra); q('.escena').onclick = null; globo.textContent = t; el.classList.remove('hablan'); el.querySelectorAll('.hablando').forEach(x => x.classList.remove('hablando')); if (el.isConnected) luego(); };
      globo.textContent = quieto() ? t : ''; if (quieto()) return fin(); globo.setAttribute('aria-label', t); letra = setInterval(() => { globo.textContent = t.slice(0, i += 2); if (i >= t.length) fin(); }, 45); q('.escena').onclick = () => { if (el.classList.contains('hablan')) fin(); };
    }
    const boton = (t, f) => { mesa.innerHTML += `<button class="btn" type="button" data-s>${t}</button>`; const b = q('[data-s]'); b.addEventListener('click', f); b.focus({ preventScroll: true }); };
    // Espera antes de seguir; un toque en el escenario la salta
    const pausa = (f, ms) => { const E = q('.escena'), ya = () => { clearTimeout(t); E.onclick = null; if (el.isConnected) f(); }, t = setTimeout(ya, quieto() ? 0 : ms); E.onclick = ya; };
    // La animación de lo que respondiste, en la pantalla del set. Sin texto, la guarda
    const lamina = t => { q('.lamina').innerHTML = t ? RESPUESTAS.dibujo(t) : ''; el.classList.toggle('muestra-si', !!t); };
    function presenta() {
      plano('ancho'); animo(''); mide(); mesa.innerHTML = `<h2>${e(s.nombre)} contra ${e(s.riv.n)}</h2><p>Cuatro ataques sobre tu gestión y una pregunta tuya. Tienes ${TIEMPO} segundos por respuesta. Di la verdad: hay periodistas revisando los datos.</p><label class="sinreloj"><input type="checkbox" ${sinReloj ? 'checked' : ''}> Jugar sin reloj</label>`;
      q('.sinreloj input').addEventListener('change', x => { sinReloj = x.target.checked; try { localStorage.setItem(CLAVE, sinReloj ? 'si' : 'no'); } catch { } }); boton('Salir al debate', ronda);
    }
    function ronda() {
      const D = s.deb, r = D.r[D.i]; if (!r) return cierre(); animo(''); lamina(''); q('.lluvia').innerHTML = ''; q('.vivo span').textContent = `Ronda ${D.i + 1}/${D.r.length}`; mesa.innerHTML = '<div class="tiempo" hidden><i></i><b class="num"></b></div>'; mide();
      const opciones = () => {
        plano('ancho'); mesa.innerHTML = `<div class="tiempo" ${sinReloj ? 'hidden' : ''}><i></i><b class="num">${TIEMPO}</b></div><p class="pregunta">${e(r.q)}</p>${r.op.map((o, i) => `<button class="replica" type="button" data-o="${i}" style="--n:${i}">${RESPUESTAS.mini(o.t)}<span>${e(o.t)}</span></button>`).join('')}`; globo.hidden = true;
        mesa.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => contesta(+b.dataset.o)));
        if (sinReloj) return; let antes = performance.now(), queda = TIEMPO, aviso = false;
        const paso = t => { if (!mesa.isConnected) return; const d = t - antes; antes = t; queda -= Math.min(d, 1000) / 1000; const b = q('.tiempo b'); if (!b) return; b.textContent = Math.max(0, Math.ceil(queda)); q('.tiempo i').style.transform = `scaleX(${Math.max(0, queda / TIEMPO)})`; if (queda <= 5 && !aviso) { aviso = true; q('.tiempo').classList.add('poco'); SONIDO.toca('aviso'); } if (queda <= 0) return contesta(-1); reloj = requestAnimationFrame(paso); }; reloj = requestAnimationFrame(paso);
      };
      if (r.tuya) { plano('yo', 'habla'); globo.hidden = true; opciones(); } else { plano('riv', 'quieta', 'habla'); dice('riv', r.q, () => pausa(opciones, 900)); }
    }
    function contesta(i) {
      cancelAnimationFrame(reloj); const x = M.contesta(s, i); if (!x) return; guarda(); mesa.innerHTML = `<p class="pregunta">${x.v === -2 ? 'Te quedaste sin palabras' : 'Respondes…'}</p>`; lamina(x.t); plano('muestra', RESPUESTAS.busca(x.t).gesto);
      const reaccion = () => {
        const bien = x.v > 0, mal = x.v < 0; globo.hidden = true; plano('ancho', bien ? 'gana' : 'quieta', mal ? 'gana' : 'quieta'); animo(bien ? 'bien' : mal ? 'mal' : 'tibio'); mide(); SONIDO.toca(bien ? 'logro' : mal ? 'falla' : 'mensaje'); if (bien || mal) q('.lluvia').innerHTML = lluvia(bien);
        mesa.innerHTML = `<h2 class="${bien ? 'sube' : mal ? 'baja' : ''}">${bien ? '¡Punto para ti!' : mal ? `Punto para ${e(corto(s))}` : 'Ni frío ni calor'}</h2><p>${e(x.r)}</p><p class="num">${x.v ? `${x.v > 0 ? '+' : '-'}${String(Math.abs(x.v)).replace('.', ',')} en intención de voto` : 'La intención de voto no cambia'}</p>`; boton(x.fin ? 'Ver quién ganó' : 'Siguiente ronda', () => x.fin ? cierre() : ronda());
      };
      dice('yo', x.t, () => pausa(() => x.dice ? (plano('riv', 'quieta', 'habla'), dice('riv', x.dice, () => pausa(reaccion, 1000))) : reaccion(), 2000));
    }
    function cierre() {
      const p = s.deb.pts, gana = p >= 2, pierde = p <= -2; lamina(''); globo.hidden = true; plano('ancho', gana ? 'gana' : 'quieta', pierde ? 'gana' : 'quieta'); animo(gana ? 'bien' : pierde ? 'mal' : 'tibio'); mide(); q('.lluvia').innerHTML = ''; q('.vivo span').textContent = 'Final';
      if (gana) q('.lluvia').innerHTML = `<div class="confeti">${C.confeti()}</div>`; SONIDO.toca(gana ? 'fiesta' : pierde ? 'derrota' : 'mensaje');
      mesa.innerHTML = `<h2 class="${gana ? 'sube' : pierde ? 'baja' : ''}">${gana ? 'Ganaste el debate' : pierde ? `${e(s.riv.n)} ganó el debate` : 'El debate quedó en empate'}</h2><p>${p ? `Te ${p > 0 ? 'suma' : 'resta'} ${String(Math.abs(p)).replace('.', ',')} puntos de intención de voto.` : 'No mueve la intención de voto.'}</p>`;
      boton('Ir a la elección', () => { M.cierraDebate(s); el.remove(); alTerminar(); });
    }
    s.deb.i >= s.deb.r.length ? cierre() : s.deb.i ? ronda() : presenta();
  }
  g.DEBATE = { abre, rival, retrato, corto };
})(globalThis);
