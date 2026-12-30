// La firma del alcalde: se dibuja con el dedo o el mouse, se recuerda en el navegador y sirve para firmar cada resolución.
(function (g) {
  const CLAVE = 'gobernanza-firma', W = 340, H = 92;
  // Firma de muestra, para quien prefiere no dibujar la suya
  const MUESTRA = 'M22 66C46 12 66 6 60 42S32 90 40 60s46-42 54-20-10 30 6 14 18-20 24-3 11 8 22-8 16 16 30 3 16-20 54-25M34 80c54-11 122-14 190-6';
  const valida = t => typeof t === 'string' && t.length < 9000 && /^[ML\d .]+$/.test(t);
  let mia = ''; try { const x = localStorage.getItem(CUENTA.k(CLAVE)); if (valida(x)) mia = x; } catch { }
  const trazo = d => `<path class="trazo" pathLength="1" d="${d}"/>`;
  const svg = (dentro = '') => `<svg class="rubrica" viewBox="0 0 ${W} ${H}" role="img" aria-label="Espacio para tu firma">${dentro}</svg>`;
  // Deja firmar sobre `el`. Llama a `lista` cuando el dibujo ya parece una firma y se levanta el dedo.
  function abre(el, lista) {
    const s = el.querySelector('.rubrica'), p = s.querySelector('path') || s.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')); let d = '', dedo = null, largo = 0, ult = null, reloj = 0;
    const punto = ev => { const r = s.getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(W, (ev.clientX - r.left) / r.width * W))), Math.round(Math.max(0, Math.min(H, (ev.clientY - r.top) / r.height * H)))]; };
    s.addEventListener('pointerdown', ev => { if (dedo !== null || !s.isConnected || el.classList.contains('firmada')) return; ev.preventDefault(); clearTimeout(reloj); dedo = ev.pointerId; try { s.setPointerCapture(dedo); } catch { } ult = punto(ev); d += `M${ult.join(' ')}`; p.setAttribute('class', 'mano'); p.setAttribute('d', d); el.classList.add('con-tinta'); });
    s.addEventListener('pointermove', ev => { if (ev.pointerId !== dedo) return; const q = punto(ev), k = Math.hypot(q[0] - ult[0], q[1] - ult[1]); if (k < 2 || d.length > 8000) return; largo += k; ult = q; d += `L${q.join(' ')}`; p.setAttribute('d', d); });
    // Se espera un momento por si la firma tiene más de un trazo
    const fin = ev => { if (ev.pointerId !== dedo) return; dedo = null; if (largo > 90) reloj = setTimeout(() => { if (s.isConnected) lista(d); }, 900); };
    s.addEventListener('pointerup', fin); s.addEventListener('pointercancel', fin);
    return { dibujo: () => largo > 90 ? d : '', para: () => clearTimeout(reloj) };
  }
  function guarda(d) { if (!valida(d)) return; mia = d; try { localStorage.setItem(CUENTA.k(CLAVE), d); } catch { } }
  g.FIRMA = { abre, guarda, svg, trazo, get actual() { return mia || MUESTRA; }, get propia() { return !!mia; } };
})(globalThis);
