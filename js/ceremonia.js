// La juramentación: se elige alcalde o alcaldesa, se jura (de voz o con un botón) y recién ahí empieza el mandato.
// Como en la vida real, el alcalde recibe una medalla y la banda queda para la presidencia.
(function (g) {
  const M = MOTOR, e = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Colores de la cinta de cada medalla, inventados. La banda presidencial es roja y blanca.
  const COLORES = { chorrillos: ['#0b7f95', '#ffc933'], sjl: ['#1f8a4c', '#ffffff'], miraflores: ['#2457a6', '#ffffff'], ves: ['#e06a10', '#fff3d6'], comas: ['#c2185b', '#ffc933'], ancon: ['#1c7ed6', '#ffffff'], ate: ['#e8590c', '#ffffff'], barranco: ['#862e9c', '#ffc933'], brena: ['#0b7285', '#ffc933'], carabayllo: ['#2b8a3e', '#ffc933'], chaclacayo: ['#5c940d', '#ffffff'], cieneguilla: ['#1b7f4b', '#ffc933'], elagustino: ['#c92a2a', '#ffc933'], independencia: ['#d9480f', '#fff3d6'], jesusmaria: ['#1864ab', '#ffc933'], lamolina: ['#2f9e44', '#ffffff'], lavictoria: ['#1a4fa0', '#ffffff'], lince: ['#a61e4d', '#ffffff'], losolivos: ['#0ca678', '#ffffff'], lurigancho: ['#e67700', '#ffffff'], lurin: ['#087f5b', '#ffc933'], magdalena: ['#364fc7', '#ffc933'], pachacamac: ['#9c5708', '#ffffff'], pucusana: ['#0b7f95', '#ffffff'], pueblolibre: ['#5f3dc4', '#ffc933'], puentepiedra: ['#0b8457', '#ffc933'], puntahermosa: ['#1098ad', '#ffc933'], puntanegra: ['#495057', '#ffc933'], rimac: ['#b02a37', '#ffffff'], sanbartolo: ['#0c8599', '#ffffff'], sanborja: ['#2b8a3e', '#ffffff'], sanisidro: ['#0b5d3b', '#ffffff'], sjm: ['#d6336c', '#ffc933'], sanluis: ['#f08c00', '#ffffff'], smp: ['#1971c2', '#ffc933'], sanmiguel: ['#1c7ed6', '#ffc933'], santaanita: ['#ae3ec9', '#ffffff'], santamaria: ['#0b7f95', '#ffffff'], santarosa: ['#4263eb', '#ffc933'], surco: ['#2f9e44', '#ffc933'], surquillo: ['#e03131', '#ffc933'], vmt: ['#d9480f', '#ffc933'], lima: ['#6a2c91', '#ffc933'], peru: ['#d01f2e', '#ffffff'] };
  const SALA = [['#1b5c69', '#247384', '#a92b25'], ['#5a2f6b', '#6d3d80', '#a92b25'], ['#6b3f26', '#7f4e31', '#8f1f24']];

  const TORSO = 'M-64 306Q-62 276-26 266L26 266Q62 276 64 306L70 560L-70 560Z';
  // Persona de frente, con el cuello en x = 0. brazo: 'jura' (mano derecha en alto), 'entrega' (hacia la derecha), 'abajo' y los gestos del debate: 'pecho', 'dedo', 'hombros' y 'alto'
  function persona({ mujer, piel, pelo, traje, brazo = 'abajo', banda = '', extra = '' }) {
    const br = (d, c = '') => `<path class="${c}" d="${d}" fill="none" stroke="${traje}" stroke-width="29" stroke-linecap="round" stroke-linejoin="round"/>`, mano = (x, y) => `<circle cx="${x}" cy="${y}" r="13.500" fill="${piel}"/>`;
    const largo = mujer ? `<path d="M-41 206Q-46 156 0 154Q46 156 41 206Q42 250 50 276Q28 290 0 288Q-28 290-50 276Q-42 250-41 206Z" fill="${pelo}"/>` : '';
    const corte = mujer ? `<path d="M-37 212Q-40 160 0 158Q40 160 37 212Q32 186 6 178Q-20 184-37 212Z" fill="${pelo}"/>` : `<path d="M-38 208Q-44 158-2 156Q44 154 38 208Q35 190 28 183Q4 190-24 180Q-35 188-38 208Z" fill="${pelo}"/>`;
    const izq = 'M52 302Q72 370 66 452', der = 'M-52 302Q-72 370-66 452';
    const dedos = { // lo que va delante del cuerpo
      pecho: () => `${br(der)}${mano(-66, 466)}<g class="toca">${br('M52 304Q92 362 50 372L14 350')}${mano(4, 344)}</g>`,
      dedo: () => `${br(der)}${mano(-66, 466)}<g class="menea">${br('M52 304Q96 344 94 306L88 268')}${mano(87, 246)}<path d="M87 240v-26" stroke="${piel}" stroke-width="8" stroke-linecap="round"/></g>`,
      hombros: () => `<g class="encoge">${br('M-52 304Q-78 366 -104 326')}${mano(-114, 312)}${br('M52 304Q78 366 104 326')}${mano(114, 312)}</g>`,
      alto: () => `<g class="celebra">${br('M-52 304Q-92 296 -88 240')}${mano(-88, 220)}${br('M52 304Q92 296 88 240')}${mano(88, 220)}</g>`
    };
    return `${largo}<path d="M-13 236h26v36h-26z" fill="${piel}"/><path d="${TORSO}" fill="${traje}"/><path d="M-68 492Q0 506 68 492L70 560L-70 560Z" fill="#00000055"/><path d="M0 350V498" stroke="#00000033" stroke-width="3"/><circle cx="8" cy="388" r="4" fill="#00000055"/><circle cx="8" cy="426" r="4" fill="#00000055"/><path d="M-20 264L0 336L20 264L0 274Z" fill="#fff"/>${mujer ? `<path d="M-13 262Q0 290 13 262" fill="none" stroke="#e8b93c" stroke-width="3"/>` : '<path d="M-6 276h12l5 40-11 16-11-16z" fill="#b92c25"/>'}
      <path d="M-24 264L0 340L-14 350L-40 286ZM24 264L0 340L14 350L40 286Z" fill="#00000026"/>${banda}
      ${dedos[brazo] ? dedos[brazo]() : brazo === 'jura' ? `${br(izq)}${mano(66, 466)}<g class="sube-mano">${br('M-52 304Q-84 348-88 338L-80 266')}${mano(-79, 240)}<path d="M-87 236v-17M-79 233v-20M-71 236v-17" stroke="${piel}" stroke-width="6.500" stroke-linecap="round"/></g>` : brazo === 'entrega' ? `${br(der)}${mano(-66, 466)}<g class="da">${br('M52 304Q74 350 112 336')}${mano(126, 332)}</g>` : `${br(der)}${br(izq)}${mano(-66, 466)}${mano(66, 466)}`}${extra}
      <ellipse cx="-37" cy="214" rx="7" ry="10" fill="${piel}"/><ellipse cx="37" cy="214" rx="7" ry="10" fill="${piel}"/><path d="M-36 200Q-36 166 0 166Q36 166 36 200Q38 250 0 256Q-38 250-36 200Z" fill="${piel}"/>${corte}
      <g fill="#2b1a14"><circle cx="-14" cy="211" r="4"/><circle cx="14" cy="211" r="4"/></g><path d="M-21 200q7-5 13-1M21 200q-7-5-13-1" stroke="${pelo}" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M-12 231Q0 243 12 231" stroke="#7a2e22" stroke-width="3.500" fill="none" stroke-linecap="round"/><circle cx="-23" cy="226" r="6" fill="#e0604a" opacity=".28"/><circle cx="23" cy="226" r="6" fill="#e0604a" opacity=".28"/>`;
  }
  const jugador = (gen, x = {}) => persona(gen === 'm' ? { mujer: true, piel: '#c98a5e', pelo: '#2a1a16', traje: '#22405c', ...x } : { piel: '#c98a5e', pelo: '#1f1512', traje: '#22405c', ...x });
  // La insignia del cargo: banda para la presidencia, medalla con cinta para las alcaldías
  function banda([a, b]) {
    const f = (d, c) => `<path class="banda" pathLength="1" d="M${-46 + d * .87} ${252 - d * .5}L${76 + d * .87} ${464 - d * .5}" stroke="${c}" stroke-width="13" fill="none"/>`;
    return `<clipPath id="torso"><path d="${TORSO}"/></clipPath><g clip-path="url(#torso)">${f(-12, a)}${f(0, b)}${f(12, a)}</g>`;
  }
  const escudo = '<g class="medalla"><circle cx="4" cy="344" r="15" fill="#e8b93c" stroke="#b98614" stroke-width="3"/><path d="M-5 335h18v9q0 8-9 12q-9-4-9-12z" fill="#fff6d8"/></g>';
  const disco = (x, y) => `<g transform="translate(${x} ${y})"><circle r="27" fill="#e8b93c" stroke="#b98614" stroke-width="4"/><circle r="19" fill="none" stroke="#fff6d8" stroke-width="2"/><path d="M0 -15l4.700 9.600 10.600 1.500-7.700 7.400 1.900 10.500L0 9l-9.500 5 1.900-10.500-7.700-7.400 10.600-1.500z" fill="#fff6d8"/></g>`;
  const medalla = ([a, b]) => `${[[a, 15], [b, 5]].map(([c, w]) => ['M-25 262L-2 360', 'M25 262L2 360'].map(d => `<path class="banda" pathLength="1" d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`).join('')).join('')}<g class="medalla">${disco(0, 382)}</g>`;
  const insignia = s => { const c = COLORES[M.nivel(s).fuente]; return s.ni === 2 ? banda(c) + escudo : medalla(c); };
  const bandera = (x, l) => `<g transform="translate(${x} 0)"><path d="M0 130V520" stroke="#d9a93a" stroke-width="7"/><circle cy="126" r="9" fill="#e8b93c"/><g transform="scale(${l} 1)"><path d="M3 142Q40 150 34 250Q30 330 52 392L3 398Z" fill="#d01f2e"/><path d="M12 144Q34 200 24 280Q20 340 34 395L19 397Q8 300 12 144Z" fill="#fff"/></g></g>`;
  function sala(s, dentro) {
    const [p, q, c] = SALA[s.ni], N = M.nivel(s), t = s.ni === 2 ? 'CONGRESO DE LA REPÚBLICA' : s.ni ? 'MUNICIPALIDAD DE LIMA' : 'MUNICIPALIDAD DE ' + N.corto.toUpperCase(), col = x => `<path d="M${x} 60h46v460h-46z" fill="${q}"/><path d="M${x - 7} 52h60v16h-60z" fill="#e8d5a4"/>`;
    const gente = Array.from({ length: 47 }, (_, i) => { const x = -812 + i * 53, y = 560 + (i * 37 % 23), k = ['#1d1412', '#3a2419', '#5b5552', '#2a1a16', '#7a4a2a'][i * 3 % 5], r = ['#0b7f95', '#c2185b', '#e06a10', '#12343b', '#0d7a5f', '#8f6b1e'][i * 5 % 6]; return `<g class="publico" style="animation-delay:-${i * 137 % 700}ms"><path d="M${x - 34} 680Q${x - 32} ${y + 28} ${x} ${y + 26}Q${x + 32} ${y + 28} ${x + 34} 680Z" fill="${r}"/><circle cx="${x}" cy="${y}" r="23" fill="${k}"/>${i % 5 === 2 ? `<path d="M${x + 24} ${y + 50}L${x + 30} ${y - 26}" stroke="#c98a5e" stroke-width="11" stroke-linecap="round"/><rect x="${x + 20}" y="${y - 56}" width="20" height="34" rx="4" fill="#12343b"/><circle class="flash" style="animation-delay:${i * 211 % 1900}ms" cx="${x + 30}" cy="${y - 46}" r="16" fill="#fff"/>` : ''}</g>`; }).join('');
    return `<svg viewBox="0 0 800 640" role="img" aria-label="Ceremonia de juramentación"><rect x="-900" y="-900" width="2600" height="1700" fill="${p}"/>${[-780, -610, -440, -270, -100, 70, 684, 854, 1024, 1194, 1364, 1534].map(col).join('')}<path d="M-900 20H1700V52H-900Z" fill="#e8d5a4"/>
      <path d="M190 70H610V530H190Z" fill="${c}"/><path d="M190 70h420v26q-26 22-52 0q-26 22-53 0q-26 22-52 0q-26 22-53 0q-26 22-52 0q-26 22-53 0q-26 22-52 0q-27 22-53 0z" fill="#00000033"/><path d="M230 110V530M290 110V530M350 110V530M450 110V530M510 110V530M570 110V530" stroke="#00000022" stroke-width="12"/>
      <rect x="215" y="8" width="370" height="54" rx="12" fill="#fffaf0" stroke="#d9a93a" stroke-width="4"/><text x="400" y="43" text-anchor="middle" font-family="'Lilita One',Rubik,sans-serif" font-size="${Math.min(27, Math.floor(610 / t.length))}" fill="#12343b">${e(t)}</text>
      ${bandera(222, 1)}${bandera(578, -1)}<path d="M-900 520H1700V800H-900Z" fill="#3c2517"/><path d="M-900 512H1700v14H-900Z" fill="#e8d5a4"/>${dentro}${gente}</svg>`;
  }
  const confeti = () => Array.from({ length: 70 }, (_, i) => `<i style="left:${(i * 61.8) % 100}%;background:${['#ffc933', '#c8322a', '#fff', '#0b7f95', '#c2185b'][i % 5]};animation-delay:${(i * 73) % 1500}ms;animation-duration:${2400 + (i * 97) % 1600}ms"></i>`).join('');

  // Inauguración sobre el mapa: la cinta, el personaje y los vecinos. `corta()` la parte en dos y suelta el pica pica.
  function inauguracion(s, o) {
    const el = document.createElement('div'), v = document.getElementById('fiesta'); if (v) v.remove(); el.id = 'fiesta';
    const gente = Array.from({ length: 47 }, (_, i) => { const x = -812 + i * 53, y = 566 + (i * 37 % 23); return `<g class="publico" style="animation-delay:-${i * 137 % 700}ms"><path d="M${x - 34} 690Q${x - 32} ${y + 28} ${x} ${y + 26}Q${x + 32} ${y + 28} ${x + 34} 690Z" fill="${['#0b7f95', '#c2185b', '#e06a10', '#12343b', '#0d7a5f', '#8f6b1e'][i * 5 % 6]}"/><circle cx="${x}" cy="${y}" r="23" fill="${['#1d1412', '#3a2419', '#5b5552', '#2a1a16', '#7a4a2a'][i * 3 % 5]}"/></g>`; }).join('');
    const globos = [[150, 220, '#c2185b'], [118, 262, '#ffc933'], [176, 278, '#0b7f95'], [650, 220, '#ffc933'], [682, 262, '#c8322a'], [624, 278, '#0b7f95']].map(([x, y, k], i) => `<g class="publico" style="animation-delay:-${i * 190}ms"><path d="M${x} ${y + 30}L${x < 400 ? 150 : 650} 470" stroke="#fffaf0" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="24" ry="30" fill="${k}"/><ellipse cx="${x - 8}" cy="${y - 10}" rx="5" ry="8" fill="#ffffff88"/></g>`).join('');
    const poste = x => `<path d="M${x} 392V600" stroke="#d9a93a" stroke-width="12"/><circle cx="${x}" cy="386" r="13" fill="#e8b93c"/>`, n = o.n.toUpperCase();
    el.innerHTML = `<svg viewBox="0 0 800 640" role="img" aria-label="Inauguración de la obra"><rect x="190" y="62" width="420" height="62" rx="14" fill="#fffaf0" stroke="#d9a93a" stroke-width="4"/><text x="400" y="101" text-anchor="middle" font-family="'Lilita One',Rubik,sans-serif" font-size="${Math.min(30, Math.floor(680 / n.length))}" fill="#12343b">${e(n)}</text>
      ${globos}<g transform="translate(400 0)">${jugador(s.gen, { banda: insignia(s) })}</g>${poste(150)}${poste(650)}
      <g class="cinta izq"><path d="M150 412Q275 436 400 428V458Q275 466 150 442Z" fill="#d01f2e"/></g><g class="cinta der"><path d="M650 412Q525 436 400 428V458Q525 466 650 442Z" fill="#d01f2e"/></g>
      <g class="lazo"><path d="M400 443Q352 404 346 443Q352 482 400 443Q448 404 454 443Q448 482 400 443Z" fill="#b01824"/><circle cx="400" cy="443" r="12" fill="#ffc933"/></g>${gente}</svg><div class="confeti" aria-hidden="true"></div>`;
    document.getElementById('juego').append(el);
    return { corta() { el.classList.add('cortada'); el.querySelector('.confeti').innerHTML = confeti() + confeti(); }, quita() { el.remove(); } };
  }

  // ---------- jurar con la voz ----------
  // En claude.ai se usa el dictado de la página; en el navegador, SpeechRecognition. Si no hay ninguno, queda solo el botón.
  let dictado = null, oye = null; const Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition, enClaude = globalThis.claude && typeof claude.use === 'function';
  const hayVoz = enClaude ? claude.use('dictation').then(d => { if (!d) return false; dictado = d; d.onPartial(x => oye && oye.texto(x.text)); d.onFinal(x => oye && oye.texto(x.text)); d.onState(x => x.state === 'idle' && oye && oye.fin(x.reason)); return true; }).catch(() => false) : Promise.resolve(!!Rec);
  const juro = t => /(^| )(juro|yuro|huro|duro|juró)( |$)/.test(' ' + t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, ' ') + ' ');
  // Escucha una vez. Llama a `texto` con lo que va entendiendo y a `fin` al terminar (motivo: 'no' si no dieron permiso). Devuelve cómo cortar.
  function escucha(texto, fin) {
    let vivo = true, rec = null; const cierra = m => { if (!vivo) return; vivo = false; clearTimeout(t); oye = null; try { if (rec) rec.abort(); else if (dictado) Promise.resolve(dictado.stop()).catch(() => { }); } catch { } if (m) fin(m); }, t = setTimeout(() => cierra('nada'), 12000);
    oye = { texto: x => vivo && texto(x), fin: () => cierra('nada') };
    if (dictado) dictado.start().catch(x => cierra(/not_granted/.test(`${x && (x.code || x.name)} ${x && x.message}`) ? 'no' : 'nada'));
    else { rec = new Rec(); rec.lang = 'es-PE'; rec.interimResults = true; rec.maxAlternatives = 3; rec.onresult = q => { for (const l of q.results) { const a = [...l].map(y => y.transcript); if (vivo) texto(a.find(juro) || a[0]); } }; rec.onerror = q => cierra(/not-allowed|service|audio-capture/.test(q.error) ? 'no' : q.error === 'network' ? 'red' : 'nada'); rec.onend = () => cierra('nada'); try { rec.start(); } catch { cierra('nada'); } }
    return () => cierra();
  }
  const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a3.500 3.500 0 013.500 3.500v6a3.500 3.500 0 01-7 0v-6A3.500 3.500 0 0112 2zM5 11h2a5 5 0 0010 0h2a7 7 0 01-6 6.900V22h-2v-4.100A7 7 0 015 11z"/></svg>';

  // Muestra la ceremonia del cargo que `s` acaba de ganar. Guarda en s.gen 'm' (mujer) o 'h' (hombre) y llama a `alTerminar`.
  function abre(s, alTerminar) {
    const v = document.getElementById('ceremonia'); if (v) v.remove(); const el = document.createElement('div'), N = M.nivel(s), pais = s.ni === 2, colores = COLORES[N.fuente]; let reloj = 0, corta = () => { };
    el.id = 'ceremonia'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Juramentación'); document.getElementById('juego').append(el);
    const dia = `${pais ? '28 de julio' : '1 de enero'} de ${N.inicio[0]}`, cargo = () => { const t = M.genero(s, N.cargo); return t[0].toLowerCase() + t.slice(1); };
    const fin = () => { clearTimeout(reloj); corta(); el.remove(); alTerminar(); };
    const pon = (html, acc) => { el.innerHTML = html; el.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => acc[b.dataset.j](b.dataset.g))); };
    const quien = pais ? { piel: '#d9a079', pelo: '#6b6461', traje: '#2b2f36' } : { mujer: true, piel: '#a96c45', pelo: '#3a2419', traje: '#7b2d4b' };
    const elige = () => { pon(`<div class="escena">${sala(s, '')}</div><div class="cedula"><h2>Ganaste la elección, ${e(s.nombre)}</h2><p>¿Quién recibe la ${pais ? 'banda' : 'medalla'}?</p><div class="pareja">${[['h', 'Alcalde', 'Presidente'], ['m', 'Alcaldesa', 'Presidenta']].map(([k, a, b]) => `<button type="button" data-j="g" data-g="${k}"><svg viewBox="-86 146 172 190" aria-hidden="true">${jugador(k)}</svg><b>${pais ? b : a}</b></button>`).join('')}</div></div>`, { g: k => { s.gen = k; jura(); } }); el.querySelector('[data-j]').focus(); };
    const jura = () => {
      pon(`<div class="escena">${sala(s, `<g transform="translate(272 0)">${persona(quien)}</g><g transform="translate(430 0)">${jugador(s.gen, { brazo: 'jura' })}</g>`)}</div><div class="cedula"><p class="gris">${dia}. ${pais ? 'El presidente del Congreso te toma juramento.' : 'La primera regidora de tu lista te toma juramento.'}</p><h2>¿Juras cumplir fielmente el cargo de ${e(cargo())}?</h2><p class="oido" role="status" hidden></p><button class="btn mic" type="button" data-j="voz" hidden>${MIC}<span></span></button><button class="btn" type="button" data-j="si">¡Sí, juro!</button><small class="gris" hidden>Tu navegador convierte la voz en texto. El juego no la graba.</small></div>`, { si: () => { corta(); pone(); }, voz: () => habla() });
      const q = x => el.querySelector(x), mic = q('.mic'), oido = q('.oido'), boton = q('[data-j=si]'), dice = t => { oido.hidden = !t; oido.textContent = t; }; boton.focus(); let oyendo = false;
      const calma = () => { oyendo = false; mic.classList.remove('oyendo'); mic.querySelector('span').textContent = 'Decirlo con mi voz'; }; calma();
      const habla = () => {
        if (oyendo) { corta(); calma(); return dice(''); } oyendo = true; let oi = ''; mic.classList.add('oyendo'); mic.querySelector('span').textContent = 'Te escucho…'; dice('Di en voz alta: «¡Sí, juro!»');
        corta = escucha(t => { if (!mic.isConnected) return; if (juro(t)) { corta(); dice('«¡Sí, juro!»'); calma(); mic.disabled = boton.disabled = true; reloj = setTimeout(pone, 700); } else { oi = t.slice(-60); dice(`Escuché «${oi}». Di: «¡Sí, juro!»`); } },
          m => { if (!mic.isConnected) return; calma(); if (m === 'no') { mic.hidden = true; boton.classList.remove('sec'); boton.textContent = '¡Sí, juro!'; } dice({ no: 'No pude usar el micrófono. Jura con el botón.', red: 'El reconocimiento de voz no respondió. Prueba otra vez o jura con el botón.', nada: oi ? `Escuché «${oi}». Prueba otra vez y di: «¡Sí, juro!»` : 'No te escuché bien. Prueba otra vez o jura con el botón.' }[m]); });
      };
      hayVoz.then(v => { if (!v || !mic.isConnected) return; mic.hidden = false; q('small').hidden = false; boton.classList.add('sec'); boton.textContent = 'Jurar con el botón'; mic.focus(); });
    };
    const pone = () => {
      const desde = performance.now(); // el botón sale donde estaba el de jurar: un doble clic no debe saltarse la ceremonia
      SONIDO.toca('fiesta');
      const pleg = pais ? `<g class="doblada"><path d="M98 322h56v30h-56z" fill="${colores[0]}"/><path d="M98 332h56v10h-56z" fill="${colores[1]}"/></g>` : `<g class="doblada"><path d="M112 334L126 388L140 334" fill="none" stroke="${colores[0]}" stroke-width="12" stroke-linejoin="round"/>${disco(126, 402)}</g>`;
      pon(`<div class="escena pone">${sala(s, `<g transform="translate(268 0)"><g class="entra">${persona({ ...quien, brazo: 'entrega', extra: pleg })}</g></g><g transform="translate(452 0)">${jugador(s.gen, { banda: insignia(s) })}</g>`)}<div class="confeti" aria-hidden="true">${confeti()}</div></div>
        <div class="cedula"><h2>${e(s.nombre)}, ${e(cargo())}</h2><p>${pais ? 'Recibes la banda presidencial. El país te mira.' : 'Recibes la medalla de tu comuna. Los vecinos ya hacen cola en tu puerta.'}</p><button class="btn" type="button" data-j="ya">Empezar mi mandato</button></div>`, { ya: () => { if (performance.now() - desde > 600) fin(); } });
      reloj = setTimeout(() => { const b = el.querySelector('.btn'); if (b) b.focus(); }, quieto() ? 0 : 3100);
    };
    s.gen ? jura() : elige();
  }
  // El ícono de la pestaña: el alcalde con la banda. Lo escribe herramientas/icono.js
  const icono = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 190"><clipPath id="m"><rect width="190" height="190" rx="42"/></clipPath><g clip-path="url(#m)"><path d="M0 0h190v190H0z" fill="#ffc933"/><g transform="translate(95 -162) scale(1.06)">${jugador('h', { banda: banda(COLORES.peru) })}</g></g></svg>`;
  g.CEREMONIA = { abre, icono, inauguracion, insignia, persona, jugador, confeti };
})(globalThis);
