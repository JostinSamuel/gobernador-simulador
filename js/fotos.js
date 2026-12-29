// Las fotos de las inauguraciones: una por obra, dibujada según lo que se construyó, y el álbum que las pasa una por una.
(function (g) {
  const e = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const caja = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`, bola = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const linea = (d, c, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, masa = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const arbol = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${caja(-4, -34, 8, 36, '#7a4f2c')}${bola(0, -50, 24, '#2f8f4e')}${bola(-15, -38, 16, '#3aa45c')}${bola(15, -40, 17, '#27794199')}</g>`;
  const poste = x => linea(`M${x} 160V42q0-10 12-10h10`, '#51646a', 4) + bola(x + 23, 34, 5, '#ffe9a3');
  const ventanas = (x, y, n, m, w, h, dx, dy, c = '#bfe6ee') => Array.from({ length: n * m }, (_, i) => caja(x + i % n * dx, y + Math.floor(i / n) * dy, w, h, c, 2)).join('');
  const casas = () => [[0, 104, 48, '#d98f5c'], [44, 92, 40, '#e8c07a'], [236, 96, 44, '#7fb3b8'], [276, 106, 46, '#d9805f']].map(([x, y, w, c]) => caja(x, y, w, 160 - y, c) + ventanas(x + 8, y + 12, 2, 1, 9, 11, 17, 0, '#fff3d6')).join('');
  const letrero = (x, y, w, t, c = '#12343b') => `${caja(x, y, w, 17, c, 4)}<text x="${x + w / 2}" y="${y + 13}" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="11" fill="#fff">${t}</text>`;
  const cerro = masa('M0 160V96Q50 40 104 78Q160 22 222 74Q270 44 320 92V160Z', '#b98d5f'), mar = caja(0, 96, 320, 40, '#1c9fb4') + linea('M20 110h34M120 104h40M236 114h46', '#ffffff88', 2);
  const bici = (x, y) => bola(x, y, 9, 'none').replace('fill="none"', 'fill="none" stroke="#12343b" stroke-width="3"') + bola(x + 27, y, 9, 'none').replace('fill="none"', 'fill="none" stroke="#12343b" stroke-width="3"') + linea(`M${x} ${y}l9-14h12l6 14M${x + 9} ${y - 14}l5 14l7-14`, '#c8322a');
  const patrulla = (x, y) => caja(x, y, 62, 16, '#fffaf0', 5) + masa(`M${x + 12} ${y}l8-13h24l9 13z`, '#bfe6ee') + caja(x, y + 6, 62, 5, '#0b7f95') + caja(x + 28, y - 18, 10, 5, '#c8322a', 2) + bola(x + 14, y + 17, 7, '#26343a') + bola(x + 48, y + 17, 7, '#26343a');
  const edificio = (c, t, techo = '#12343b') => caja(64, 46, 192, 114, c) + caja(58, 40, 204, 10, techo, 2) + ventanas(78, 78, 6, 1, 18, 20, 29, 0) + letrero(100, 55, 120, t, techo);

  // Qué se ve detrás del grupo en cada tipo de obra
  const FONDO = {
    pista: () => casas() + caja(0, 150, 320, 70, '#46545a') + caja(0, 145, 320, 7, '#d8d2c0') + linea('M6 198H314', '#ffc933', 5).replace('/>', ' stroke-dasharray="26 20"/>') + poste(94),
    parque: () => casas() + arbol(34, 160, 1.3) + arbol(284, 160, 1.4) + arbol(96, 156, .9) + linea('M196 158L212 96L228 158M204 126h16', '#c2185b', 5) + linea('M212 96L262 152', '#ffc933', 8),
    camaras: () => casas() + linea('M56 160V30H86', '#51646a', 6) + caja(80, 24, 30, 14, '#fffaf0', 4) + bola(110, 31, 6, '#12343b') + caja(214, 84, 62, 76, '#0b7f95', 4) + caja(222, 104, 46, 26, '#bfe6ee', 3) + letrero(208, 74, 74, 'SERENAZGO') + patrulla(4, 138),
    comisaria: () => edificio('#dfe8e2', 'COMISARÍA', '#1f6b45') + patrulla(4, 138),
    contenedores: () => casas() + ['#0d7a5f', '#0b7f95', '#e0a21b'].map((c, i) => caja(16 + i * 34, 112, 27, 44, c, 6) + caja(20 + i * 34, 120, 19, 7, '#12343b', 3)).join('') + arbol(278, 160, 1.1),
    escaleras: () => cerro + [[36, 88], [84, 70], [252, 70], [286, 88]].map(([x, y], i) => caja(x - 14, y, 28, 24, ['#d9805f', '#7fb3b8', '#e8c07a', '#c98a9c'][i]) + caja(x - 5, y + 8, 9, 16, '#fff3d6')).join('') + Array.from({ length: 11 }, (_, i) => caja(142 - i * 2.4, 60 + i * 9.500, 34 + i * 4.800, 7, i % 2 ? '#ffc933' : '#f3ead2')).join('') + linea('M138 58L108 162M180 58L214 162', '#c8322a', 4),
    ciclovia: () => casas() + caja(0, 150, 320, 70, '#46545a') + caja(0, 150, 320, 26, '#2f8f4e') + linea('M4 163H316', '#fff', 3).replace('/>', ' stroke-dasharray="14 12"/>') + bici(28, 146) + bici(258, 146) + poste(236),
    malecon: () => mar + caja(0, 134, 320, 86, '#e7d3a6') + linea('M0 124H320M20 124v14M70 124v14M120 124v14M200 124v14M250 124v14M300 124v14', '#fffaf0', 5) + bici(258, 150) + linea('M44 140Q50 92 40 58', '#8a5f35', 7) + [[-30, 6], [-22, -14], [4, -22], [26, -8], [28, 12]].map(([x, y]) => linea(`M40 58q${x * .6} ${y - 10} ${x} ${y + 10}`, '#2f8f4e', 7)).join(''),
    losa: () => casas() + masa('M18 66Q160 14 302 66L302 78Q160 28 18 78Z', '#0b7f95') + linea('M28 72V160M292 72V160', '#51646a', 6) + caja(0, 150, 320, 70, '#3f9b74') + linea('M0 188H320M160 150V220', '#ffffffaa', 3) + linea('M52 152V104H96V152M52 116H96M66 104V152M81 104V152', '#fff', 3),
    bomberos: () => casas() + caja(186, 100, 118, 46, '#c8322a', 6) + caja(272, 106, 26, 20, '#bfe6ee', 3) + linea('M190 94H268', '#f3ead2', 6) + bola(212, 148, 11, '#26343a') + bola(280, 148, 11, '#26343a') + caja(48, 124, 20, 34, '#e0a21b', 5) + caja(40, 134, 36, 9, '#e0a21b', 4) + bola(58, 122, 10, '#e0a21b'),
    rio: () => cerro + masa('M96 220Q150 170 118 128Q112 104 150 88H176Q160 110 178 130Q222 172 196 220Z', '#3fa9c4') + [0, 1, 2, 3].map(i => [24 + i * 22, 202 + i * 22].map((x, j) => caja(j ? 296 - i * 24 : x, 150 - i * 11, 30, 14, i % 2 ? '#a9b0ac' : '#8b9591', 3)).join('')).join(''),
    quinta: () => caja(30, 50, 260, 110, '#e8b96a') + caja(24, 42, 272, 10, '#fffaf0') + [50, 100, 200, 250].map(x => caja(x - 4, 74, 28, 48, '#7a4f2c', 3) + caja(x, 80, 20, 38, '#bfe6ee', 2) + linea(`M${x - 8} 122h36`, '#fffaf0', 5)).join('') + masa('M142 160V96Q160 74 178 96V160Z', '#5b3a22'),
    bulevar: () => casas() + caja(0, 148, 320, 72, '#d9b98c') + linea('M0 168H320M0 192H320M40 148L10 220M110 148L96 220M210 148L224 220M280 148L310 220', '#c49e6c', 2) + poste(24) + arbol(76, 160, 1) + arbol(250, 160, 1) + caja(268, 138, 44, 6, '#7a4f2c', 2) + linea('M274 144v12M306 144v12', '#51646a', 4),
    lomas: () => masa('M0 160V88Q70 34 130 84Q210 26 320 86V160Z', '#5fa65a') + linea('M10 158Q70 120 44 100T120 82', '#f3ead2', 7) + Array.from({ length: 14 }, (_, i) => bola(16 + i * 71 % 300, 98 + i * 37 % 50, 4, '#ffc933')).join('') + caja(206, 74, 74, 7, '#7a4f2c', 2) + linea('M212 81v34M274 81v34M206 58h74M212 58v18M243 58v18M274 58v18', '#7a4f2c', 4),
    tanques: () => cerro + [50, 104, 262].map(x => linea(`M${x - 16} 160V104M${x + 16} 160V104M${x - 16} 132h32`, '#51646a', 4) + caja(x - 22, 56, 44, 50, '#0b7f95', 8) + caja(x - 22, 70, 44, 6, '#bfe6ee')).join(''),
    corredor: () => casas() + caja(0, 150, 320, 70, '#46545a') + caja(18, 78, 170, 70, '#c8322a', 9) + ventanas(28, 88, 5, 1, 24, 26, 31, 0) + bola(52, 150, 12, '#26343a') + bola(156, 150, 12, '#26343a') + caja(214, 72, 96, 8, '#12343b', 3) + linea('M222 80V156M302 80V156', '#51646a', 5) + letrero(228, 54, 68, 'PARADERO', '#0b7f95'),
    hospital: () => edificio('#fffaf0', 'HOSPITAL', '#0b7f95') + caja(151, 14, 18, 26, '#c8322a', 2) + caja(147, 18, 26, 18, '#c8322a', 2) + caja(157, 17, 6, 20, '#fff') + caja(150, 24, 20, 6, '#fff'),
    escuela: () => edificio('#f3d489', 'COLEGIO', '#c8322a') + linea('M30 160V34', '#d9a93a', 5) + caja(32, 36, 12, 24, '#d01f2e') + caja(44, 36, 12, 24, '#fff') + caja(56, 36, 12, 24, '#d01f2e'),
    tren: () => cerro + caja(0, 122, 320, 12, '#a9b0ac') + [30, 120, 210, 296].map(x => caja(x - 8, 134, 16, 34, '#8b9591')).join('') + masa('M10 120V86Q10 78 20 78H262Q296 82 306 120Z', '#fffaf0') + caja(10, 106, 292, 7, '#c8322a') + ventanas(26, 86, 7, 1, 24, 15, 33, 0, '#12343b')
  };
  FONDO.postes = () => caja(0, 0, 320, 160, '#1b2b52') + bola(286, 26, 12, '#fff3c4') + [[40, 30], [96, 18], [150, 34], [214, 16], [250, 52]].map(([x, y]) => bola(x, y, 1.6, '#fff')).join('') + casas() + [22, 118, 216].map(x => `<path d="M${x + 23} 38L${x - 14} 160H${x + 62}Z" fill="#ecd27c" opacity=".72"/>` + poste(x)).join('');
  FONDO.agua = () => cerro + [[24, 100], [62, 84], [226, 92], [268, 104]].map(([x, y], i) => caja(x, y, 30, 26, ['#d9805f', '#7fb3b8', '#e8c07a', '#c98a9c'][i]) + caja(x + 10, y + 9, 9, 17, '#fff3d6')).join('') + caja(128, 26, 66, 46, '#0b7f95', 8) + caja(128, 40, 66, 8, '#bfe6ee') + linea('M160 72V130H76V112M160 130H242V120', '#1287c4', 7) + [76, 242].map(x => masa(`M${x} 126q9 13 0 19q-9-6 0-19z`, '#1fa7dd')).join('');
  const TIPO = { asfalto: 'pista', pavimento: 'pista', arboles: 'parque', parque_bolsillo: 'parque', bolsillo: 'parque', parquezonal: 'parque', central: 'camaras', centro_monitoreo: 'camaras', penal: 'comisaria', muro: 'escaleras', muros: 'escaleras', talud: 'escaleras', hidrantes: 'bomberos', defensa: 'rio', dique: 'rio', sendero: 'lomas', hospitales: 'hospital', escuelas: 'escuela' };
  const tipoDe = id => { const k = id.replace(/^o_/, ''), t = TIPO[k] || k; return FONDO[t] ? t : 'parque'; };

  // El grupo: tú al centro con la insignia del cargo y vecinos a los lados. Cambian de una foto a otra.
  const PIEL = ['#c98a5e', '#a86a42', '#e0a878', '#8d5636'], PELO = ['#1f1512', '#3a2419', '#8a8580', '#2a1a16'], ROPA = ['#c2185b', '#e06a10', '#0d7a5f', '#8f6b1e', '#6a2c91', '#0b7f95'];
  function dibuja(s, o, n) {
    const P = CEREMONIA.persona, vecino = i => { const k = n * 3 + i * 5 + o.uid; return P({ mujer: (n + i + o.uid) % 2 === 0, piel: PIEL[k % 4], pelo: PELO[(k >> 1) % 4], traje: ROPA[k % 6], brazo: i === 3 || i === 0 ? 'jura' : 'abajo' }); };
    const pone = (x, y, t, k = .25) => `<g transform="translate(${x} ${y}) scale(${k})">${t}</g>`;
    return `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Foto de la inauguración: ${e(o.n)}">${caja(0, 0, 320, 220, '#a9dde6')}${bola(286, 26, 13, '#ffe08a')}${caja(0, 156, 320, 64, '#cdbb8f')}${Array.from({ length: 26 }, (_, i) => `<rect x="${(i * 61.8 + n * 23) % 316}" y="${(i * 37 + n * 11) % 120}" width="5" height="7" transform="rotate(${i * 47 % 90} ${(i * 61.8 + n * 23) % 316} ${(i * 37 + n * 11) % 120})" fill="${['#ffc933', '#c8322a', '#fff', '#0b7f95', '#c2185b'][i % 5]}"/>`).join('')}${FONDO[tipoDe(o.id)]()}
      ${[68, 114, 206, 252].map((x, i) => pone(x, 98 - i % 2 * 3, vecino(i), .24)).join('')}${pone(160, 88, CEREMONIA.jugador(s.gen, { banda: CEREMONIA.insignia(s) }), .27)}
      ${linea('M0 206Q70 216 134 199', '#d01f2e', 9)}${linea('M186 199Q250 216 320 206', '#d01f2e', 9)}${linea('M134 199l-4 17M186 199l5 17', '#d01f2e', 8)}</svg>`;
  }

  // Álbum en el lugar del mapa. Pasa solo hasta la última foto y se detiene apenas alguien lo toca.
  function album(s, l) {
    const v = document.getElementById('fiesta'); if (v) v.remove(); const el = document.createElement('div'); el.id = 'fiesta'; el.className = 'album'; let i = 0, reloj = 0;
    el.innerHTML = `<div class="rollo" tabindex="0" role="group" aria-label="Fotos de las inauguraciones">${l.map((x, n) => `<figure><div class="foto">${dibuja(s, x.obra, n)}<figcaption><b>${e(x.obra.n)}</b><span>${e(x.obra.lugar)}</span><em class="sube">${e(x.pie)}</em></figcaption></div></figure>`).join('')}</div>
      <nav aria-label="Pasar fotos"><button type="button" aria-label="Foto anterior">‹</button><span role="status"></span><button type="button" aria-label="Foto siguiente">›</button></nav>`;
    document.getElementById('juego').append(el); const r = el.querySelector('.rollo'), [antes, luego] = el.querySelectorAll('nav button');
    const marca = () => { i = Math.max(0, Math.min(l.length - 1, Math.round(r.scrollLeft / (r.clientWidth || 1)))); el.querySelector('nav span').textContent = `${i + 1} de ${l.length}`; antes.disabled = !i; luego.disabled = i === l.length - 1; };
    const va = n => r.scrollTo({ left: n * r.clientWidth, behavior: quieto() ? 'auto' : 'smooth' }), para = () => { clearInterval(reloj); reloj = 0; };
    antes.addEventListener('click', () => { para(); va(i - 1); }); luego.addEventListener('click', () => { para(); va(i + 1); }); r.addEventListener('scroll', marca, { passive: true });
    for (const t of ['pointerdown', 'wheel', 'keydown', 'focusin']) el.addEventListener(t, para, { passive: true });
    if (!quieto()) reloj = setInterval(() => { if (!el.isConnected || i >= l.length - 1) return para(); if (!document.hidden) va(i + 1); }, 3400);
    marca(); return { quita() { para(); el.remove(); } };
  }
  g.FOTOS = { album, dibuja, tipoDe, FONDO };
})(globalThis);
