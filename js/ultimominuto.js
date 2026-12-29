// La ventana de último minuto: escena animada, opciones y reloj. Qué crisis sale y qué pasa después está en motor.js; los textos, en crisis.js.
(function (g) {
  const e = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), CLAVE = 'gobernanza-sin-reloj';          // la misma preferencia que el debate
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // x: crisis armada por MOTOR.crisis. o.golpe: lo que ya costó (html). o.plata(op): costo escrito. o.puede(op): si alcanza.
  // o.elige(i): aplica la opción (-1 = se acabó el tiempo) y devuelve { ok, tarde, html }. o.alTerminar(): al cerrar la ventana.
  function abre(x, o) {
    const v = document.getElementById('crisis'); if (v) v.remove(); let sinReloj = false, reloj = 0, listo = false; try { sinReloj = localStorage.getItem(CLAVE) === 'si'; } catch { }
    const T = CRISIS.TIEMPO + (x.op.some(y => y.z) ? 5 : 0), antes = document.activeElement, el = document.createElement('div'); el.id = 'crisis'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'crisis-t');
    el.innerHTML = `<div class="ventana"><div class="franja"><b>ÚLTIMO MINUTO</b><h2 id="crisis-t">${e(x.n)}</h2></div><div class="cine">${ESCENAS.dibuja(x.escena, x.cara, e(x.n))}</div>
      <div class="tiempo" ${sinReloj ? 'hidden' : ''}><i></i><b class="num">${T}</b></div><div class="cuerpo"><p>${e(x.t)}${x.pista ? ` <b>${e(x.pista)}</b>` : ''}</p><p class="golpe">Ya te costó: ${o.golpe}</p>
      ${x.op.map((y, i) => `<button class="replica" type="button" data-o="${i}" style="--n:${i}" ${o.puede(y) ? '' : 'disabled'}><span><b>${e(y[0])}</b><small>${e(y[8] || '')}</small></span><span class="num">${y[1] ? o.plata(y) : ''}</span></button>`).join('')}
      <label class="sinreloj"><input type="checkbox" ${sinReloj ? 'checked' : ''}> Decidir sin reloj</label></div></div>`;
    document.getElementById('juego').append(el); const q = s => el.querySelector(s); SONIDO.toca('crisis');
    // El teclado se queda dentro de la ventana
    el.tabIndex = -1; el.focus({ preventScroll: true }); el.addEventListener('keydown', k => {
      if (k.key !== 'Tab') return; const f = [...el.querySelectorAll('button:not(:disabled),input')], a = f.indexOf(document.activeElement); if (!f.length) return;
      if (k.shiftKey ? a <= 0 : a === f.length - 1) { k.preventDefault(); f[k.shiftKey ? f.length - 1 : 0].focus(); }
    });
    // Medio segundo sin aceptar toques, por si la persona estaba tocando el mapa justo cuando salió
    const desde = performance.now(); el.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => { if (performance.now() - desde > 500) decide(+b.dataset.o); }));
    q('.sinreloj input').addEventListener('change', k => { sinReloj = k.target.checked; try { localStorage.setItem(CLAVE, sinReloj ? 'si' : 'no'); } catch { } q('.tiempo').hidden = sinReloj; cancelAnimationFrame(reloj); if (!sinReloj) corre(); });
    function corre() {
      let previo = performance.now(), queda = T, aviso = false; q('.tiempo').classList.remove('poco');
      const paso = t => {
        if (!el.isConnected || listo || sinReloj) return; queda -= Math.max(0, Math.min(t - previo, 1000)) / 1000; previo = t; q('.tiempo b').textContent = Math.max(0, Math.ceil(queda)); q('.tiempo i').style.transform = `scaleX(${Math.max(0, queda / T)})`;
        if (queda <= 5 && !aviso) { aviso = true; q('.tiempo').classList.add('poco'); SONIDO.toca('aviso'); } if (queda <= 0) return decide(-1); reloj = requestAnimationFrame(paso);
      }; reloj = requestAnimationFrame(paso);
    }
    function decide(i) {
      if (listo) return; const r = o.elige(i); if (!r) return; listo = true; cancelAnimationFrame(reloj); q('.tiempo').hidden = true; const c = q('.cine'); c.classList.add('fin'); if (!r.ok) c.classList.add('falla');
      c.insertAdjacentHTML('beforeend', `<div class="sello ${r.ok ? r.seguro ? '' : 'si' : 'no'}"><span class="num">${r.tarde ? 'Sin respuesta' : r.seguro ? 'Decidido' : r.ok ? 'Salió bien' : 'Salió mal'}</span></div>`);
      q('.cuerpo').innerHTML = `${r.html}<button class="btn" type="button">Seguir gobernando</button>`; el.scrollTop = 0; const b = q('.btn'); b.addEventListener('click', () => { el.remove(); if (antes && antes.isConnected) antes.focus({ preventScroll: true }); o.alTerminar(); }); b.focus({ preventScroll: true }); if (r.anima) r.anima(el);
    }
    if (!sinReloj) setTimeout(() => { if (el.isConnected && !listo && !sinReloj) corre(); }, quieto() ? 0 : 900);
  }
  g.ULTIMOMINUTO = { abre, get abierto() { return !!document.getElementById('crisis'); } };
})(globalThis);
