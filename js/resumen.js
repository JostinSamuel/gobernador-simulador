// Resumen del mandato en pantallas que se pasan una por una, y la tarjeta que se copia como imagen.
(function (g) {
  const M = MOTOR, C = CONTENIDO, e = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const X = { tinta: '#12343b', papel: '#fffaf0', arena: '#f6e9cb', mar: '#0b7f95', rojo: '#b92c25', sol: '#ffc933', rosa: '#c2185b', bien: '#0d7a5f', teja: '#a8480c' };
  const mega = t => { const n = String(t).length; return `<strong class="mega num" style="font-size:min(22vw,${Math.round(160 / n)}vw,${Math.round(900 / n)}px,124px)">${t}</strong>`; };
  const cuenta = (n, a, b) => `${n} ${n === 1 ? a : b}`;

  // ---------- lectura de los datos ----------
  function lee(x, dist) {
    const m = x.m, s = { ni: x.ni, dist }, N = M.cargoDe(s, x.ni), a0 = m.h[0][0], ini = m.h[0][1], fin = m.h[m.h.length - 1][1] - (x.deuda || 0), dif = fin - ini, pct = m.total ? Math.round(m.bien / m.total * 100) : 0;
    let mejor = 1; m.h.forEach((h, i) => { if (i && h[0] > m.h[mejor][0]) mejor = i; });
    const nom = id => N.zonas.find(z => z.id === id).n, zs = m.z.slice().sort((a, b) => b[1] - a[1]), arriba = m.z.filter(z => z[1] >= 50).length;
    const suben = N.temas.map((t, i) => ({ t, a: m.q0[i], b: m.q1[i] })), buenas = m.nota.filter(n => n[1] > 0).slice(0, 3), malas = m.nota.filter(n => n[1] < 0).reverse().slice(0, 3);
    return { x, m, N, s, a0, ini, fin, dif, pct, mejor, nom, zs, arriba, suben, buenas, malas, fallo: (x => x && M.FALLA[x[0]])(Object.entries(m.por || {}).filter(x => x[0] !== 'x').sort((a, b) => b[1] - a[1])[0]), plata: u => M.soles(s, u).replace(/ /g, '\u00a0'), estilo: estilo(x, m, dif, pct) };
  }
  function estilo(x, m, dif, pct) {
    const porTurno = x.obras / Math.max(1, m.h.length - 1);
    if (x.final === 'quiebra') return ['En números rojos', `Dejaste ${x.obras === 1 ? 'una obra' : `${x.obras} obras`} y ni un sol para mantenerlas.`];
    if (x.final === 'prision') return ['Con chaleco de detenido', 'Los atajos terminaron en una celda.'];
    if (m.osc >= 2) return ['Por debajo de la mesa', `Hiciste ${m.osc} trampas y alguien lo sabe.`];
    if (m.r >= 60) return ['Al filo de la ley', 'Tomaste atajos y la Fiscalía tomó nota.'];
    if (m.olvido > x.resueltos) return ['Piloto automático', 'Muchos pendientes se quedaron esperando.'];
    if (x.aprob >= 65 && x.cumplida) return ['Palabra cumplida', 'Prometiste, cumpliste y la gente lo sabe.'];
    if (porTurno >= 1.6) return ['Mano de cemento', 'Donde había un terreno, pusiste una obra.'];
    if (m.azar && m.azar[1] <= .5 && pct >= 60) return ['Apuesta fuerte', 'Jugaste con las probabilidades en contra y ganaste.'];
    if (dif > 6) return ['Cuentas claras', 'Dejaste más dinero del que recibiste.'];
    if (x.resueltos >= 16) return ['Apagaincendios', 'Donde había un problema, llegaste primero.'];
    if (x.aprob < 45) return ['A contracorriente', 'Gobernaste con la calle en contra.'];
    return ['Equilibrista', 'Ni héroe ni villano: mantuviste todo en pie.'];
  }
  // Formas de las zonas en coordenadas 0..1, para el mapa de la tarjeta
  async function formas(N) {
    const de = {}, fs = N.id === 'distrito' ? (await MAPA.lee(`datos/${N.fuente}.json`)).zonas.map(f => [f.properties.id, f.geometry]) : (N.zonas.forEach(z => z.m.forEach(n => de[n] = z.id)), (await MAPA.lee(`datos/${N.fuente}.json`)).filter(f => de[f.properties.n]).map(f => [de[f.properties.n], f.geometry]));
    const y = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 180 / Math.PI; let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const l = fs.map(([id, geo]) => [id, (geo.type === 'MultiPolygon' ? geo.coordinates : [geo.coordinates]).map(p => p[0].map(q => [q[0], y(q[1])]))]);
    for (const [id, ps] of l) if (id !== 'morro') for (const p of ps) for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const k = 1 / Math.max(c - a, d - b), w = (c - a) * k, h = (d - b) * k, f = q => [(q[0] - a) * k + (1 - w) / 2, (d - q[1]) * k + (1 - h) / 2]; return { l: l.map(([id, ps]) => [id, ps.map(p => p.map(f))]), f: p => f([p[0], y(p[1])]) };
  }

  // ---------- tarjeta para copiar ----------
  const W = 1080, H = 1350;
  function lienzo(fondo, alto = H) { const c = document.createElement('canvas'); c.width = W; c.height = alto; const k = c.getContext('2d'); k.fillStyle = fondo; k.fillRect(0, 0, W, alto); k.textBaseline = 'alphabetic'; return [c, k]; }
  function txt(k, t, x, y, px, col, { titulo = false, peso = 400, ancho = 9999, al = 'left' } = {}) {
    k.fillStyle = col; k.textAlign = al; const f = p => k.font = titulo ? `400 ${p}px "Lilita One", Rubik, sans-serif` : `${peso} ${p}px Rubik, sans-serif`; f(px); while (k.measureText(t).width > ancho && px > 18) f(--px); k.fillText(t, x, y); return px;
  }
  function parrafo(k, t, x, y, px, col, ancho, lin, max = 3, peso = 400, al = 'left') {
    k.font = `${peso} ${px}px Rubik, sans-serif`; k.fillStyle = col; k.textAlign = al; const l = ['']; for (const p of t.split(' ')) { const n = l[l.length - 1]; if (n && k.measureText(n + ' ' + p).width > ancho) l.push(p); else l[l.length - 1] = n ? n + ' ' + p : p; }
    if (l.length > max) { l.length = max; while (k.measureText(l[max - 1] + '…').width > ancho) l[max - 1] = l[max - 1].slice(0, -1); l[max - 1] += '…'; } l.forEach((s, i) => k.fillText(s, x, y + i * lin)); return y + l.length * lin;
  }
  const caja = (k, x, y, w, h, r, col) => { k.fillStyle = col; k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); };
  async function letras() { try { await Promise.all(['400 40px "Lilita One"', '400 40px Rubik', '500 40px Rubik', '700 40px Rubik'].map(f => document.fonts.load(f, 'Aá1%'))); } catch { } }
  async function tarjeta(d, nombre, gen) {
    await letras(); const { x, m, N } = d, [c, k] = lienzo(X.mar), claro = '#d5eef2';
    txt(k, nombre, 60, 122, 84, '#fff', { titulo: true, ancho: 960 }); txt(k, `${x.cargo}, ${x.de} a ${x.a}`, 62, 172, 34, claro, { peso: 500, ancho: 956 });
    // mapa con la aprobación de cada zona y las obras
    try {
      const F = await formas(N), S = 500, ox = 530, oy = 205, col = Object.fromEntries(m.z); k.lineJoin = 'round';
      for (const pasa of [0, 1]) for (const [id, ps] of F.l) { if (id === 'morro') continue; k.beginPath(); for (const p of ps) { p.forEach((q, i) => k[i ? 'lineTo' : 'moveTo'](ox + q[0] * S + (pasa ? 0 : 7), oy + q[1] * S + (pasa ? 0 : 9))); k.closePath(); } k.fillStyle = pasa ? MAPA.color(col[id]) : '#07505f'; k.fill('evenodd'); if (pasa) { k.strokeStyle = '#fffaf0'; k.lineWidth = 2.5; k.stroke(); } }
      for (const o of m.obras) if (o[2]) { const q = F.f(o[2]), a = ox + q[0] * S, b = oy + q[1] * S; k.beginPath(); k.arc(a, b, 11, 0, 7); k.fillStyle = X.tinta; k.fill(); k.strokeStyle = '#fff'; k.lineWidth = 4; k.stroke(); }
    } catch (z) { console.warn(z); }
    txt(k, x.aprob + '%', 54, 400, 210, x.aprob >= 45 ? X.sol : '#ffb3a6', { titulo: true, ancho: 470 }); txt(k, 'de aprobación al cerrar', 62, 452, 36, '#fff', { peso: 500 });
    // popularidad por turno
    const gx = 62, gw = 400, gy = 500, gh = 130, mi = Math.min(...m.h.map(h => h[0])) - 5, ma = Math.max(...m.h.map(h => h[0])) + 5, P = m.h.map((h, i) => [gx + gw * i / Math.max(1, m.h.length - 1), gy + gh - (h[0] - mi) / (ma - mi) * gh]);
    k.beginPath(); P.forEach((p, i) => k[i ? 'lineTo' : 'moveTo'](...p)); k.strokeStyle = X.sol; k.lineWidth = 9; k.lineCap = 'round'; k.stroke(); const u = P[P.length - 1]; k.beginPath(); k.arc(u[0], u[1], 13, 0, 7); k.fillStyle = '#fff'; k.fill(); txt(k, `Empezó en ${Math.round(d.a0)}%`, 62, 682, 30, claro);
    // cifras
    const cel = [[d.plata(d.fin), `${d.dif >= 0 ? '+' : ''}${d.plata(d.dif)}`, 'Presupuesto', d.dif >= 0 ? X.bien : X.rojo, '#fff'], [String(x.obras), null, x.obras === 1 ? 'obra' : 'obras', X.sol, X.tinta], [String(x.resueltos), null, x.resueltos === 1 ? 'problema resuelto' : 'problemas resueltos', X.papel, X.tinta], [d.pct + '%', null, 'salió bien', X.papel, X.tinta]], an = [312, 176, 252, 192]; let cx = 60;
    cel.forEach(([v, s, t, f, col], i) => { caja(k, cx, 730, an[i], 158, 26, f); txt(k, v, cx + 22, 802, 58, col, { titulo: true, ancho: an[i] - 40 }); txt(k, t, cx + 22, 840, 26, col, { peso: 500, ancho: an[i] - 40 }); if (s) txt(k, s + ' en el mandato', cx + 22, 871, 23, col, { ancho: an[i] - 40 }); cx += an[i] + 9.4; });
    // aciertos y desaciertos
    [['Aciertos', d.buenas, X.bien, 'Nada que presumir.'], ['Desaciertos', d.malas, X.rojo, 'Ninguno grave.']].forEach(([t, l, col, no], i) => {
      const q = 60 + i * 485; caja(k, q, 912, 475, 268, 26, X.papel); txt(k, t, q + 26, 960, 36, col, { titulo: true }); let y = 1003; if (!l.length) parrafo(k, no, q + 26, y, 27, X.tinta, 425, 32); for (const n of l.slice(0, 3)) { if (y > 1160) break; k.fillStyle = col; k.beginPath(); k.arc(q + 33, y - 9, 7, 0, 7); k.fill(); y = parrafo(k, n[0], q + 54, y, 26, X.tinta, 398, 30, 2) + 10; }
    });
    // cierre
    txt(k, d.estilo[0], 60, 1258, 58, X.sol, { titulo: true, ancho: 600 }); txt(k, x.cumplida ? 'Cumplió su promesa' : 'No cumplió su promesa', 62, 1302, 30, '#fff', { peso: 500 }); txt(k, `${LOGROS.puntaje(x).total} puntos`, 1020, 1258, 58, '#fff', { titulo: true, al: 'right', ancho: 340 }); txt(k, 'GobiernaPe', 1020, 1302, 30, claro, { peso: 500, al: 'right' }); return c;
  }
  async function tarjetaCarrera(s, frase) {
    await letras(); const [c, k] = lienzo(X.tinta); txt(k, s.nombre, 60, 128, 92, '#fff', { titulo: true, ancho: 960 }); parrafo(k, frase + '.', 62, 182, 38, '#cfe3e6', 950, 46, 2);
    const n = s.tray.length, h = 300, tot = s.tray.reduce((a, t) => [a[0] + t.obras, a[1] + t.resueltos, a[2] + (t.cumplida ? 1 : 0)], [0, 0, 0]), F = [X.mar, X.rosa, X.rojo]; let y = 270;
    for (const t of s.tray) {
      caja(k, 60, y, 960, h - 24, 34, F[t.ni]); txt(k, t.cargo, 100, y + 74, 52, '#fff', { titulo: true, ancho: 600 }); txt(k, `${t.de} a ${t.a}${t.voto ? `, con ${t.voto}% de los votos` : ''}`, 100, y + 120, 30, '#ffffffdd', { ancho: 580 });
      txt(k, `${cuenta(t.obras, 'obra', 'obras')} y ${cuenta(t.resueltos, 'problema resuelto', 'problemas resueltos')}`, 100, y + 186, 32, '#fff', { peso: 500, ancho: 600 }); const pt = LOGROS.puntaje(t); txt(k, (pt ? `${pt.total} puntos. ` : '') + (t.cumplida ? 'Cumplió su promesa' : 'No cumplió su promesa'), 100, y + 230, 30, t.cumplida ? '#d8ffe9' : '#ffe0b8', { peso: 500 });
      txt(k, t.aprob + '%', 985, y + 160, 140, X.sol, { titulo: true, al: 'right' }); txt(k, 'aprobación', 985, y + 206, 30, '#fff', { al: 'right' }); y += h;
    }
    for (let i = n ? s.tray[n - 1].ni + 1 : 0; i < 3; i++) { k.setLineDash([14, 12]); k.strokeStyle = '#5b7b83'; k.lineWidth = 4; k.beginPath(); k.roundRect(62, y + 2, 956, h - 28, 34); k.stroke(); k.setLineDash([]); txt(k, C.NIVELES[i].corto === 'Perú' ? 'Presidenciales (Perú)' : C.NIVELES[i].corto, 100, y + 130, 48, '#7f9da4', { titulo: true }); txt(k, 'No llegó esta vez', 100, y + 180, 32, '#7f9da4'); y += h; }
    txt(k, `${cuenta(tot[0], 'obra', 'obras')}, ${cuenta(tot[1], 'problema', 'problemas')}, ${cuenta(tot[2], 'promesa cumplida', 'promesas cumplidas')}`, 60, 1230, 40, X.sol, { titulo: true, ancho: 960 }); txt(k, 'GobiernaPe', 60, 1290, 32, '#cfe3e6', { peso: 500 }); return c;
  }

  // ---------- copiar y descargar ----------
  let baja; const enClaude = () => globalThis.claude && typeof claude.use === 'function';
  const descargas = () => baja || (baja = enClaude() ? claude.use('downloads').catch(() => null) : Promise.resolve({ save: ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); } }));
  const blob = c => new Promise((si, no) => c.toBlob(b => b ? si(b) : no(Error('imagen')), 'image/png'));
  const acciones = '<div class="acciones"><button class="btn" type="button" data-r="copia">Copiar imagen</button><button class="btn sec" type="button" data-r="baja" hidden>Descargar</button><button class="btn sec" type="button" data-r="manda" hidden>Compartir</button></div><p class="redes" hidden>Publicar el texto y el enlace en <a data-r="x" target="_blank" rel="noopener">X</a> o <a data-r="wa" target="_blank" rel="noopener">WhatsApp</a>. La imagen la pegas tú.</p><p class="aviso" role="status"></p>';
  // `caja` contiene los botones; `c` es la tarjeta ya dibujada. `texto`: lo que acompaña a la imagen al compartirla, con el enlace del juego.
  const WEB = 'https://gobiernape.vercel.app/';
  function conecta(caja, c, archivo, texto) {
    const b = blob(c), di = t => caja.querySelector('.aviso').textContent = t, img = caja.querySelector('img'); b.then(x => img.src = URL.createObjectURL(x));
    caja.querySelector('[data-r=copia]').addEventListener('click', async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); di('Imagen copiada. Pégala donde quieras.'); } catch (z) { console.warn(z.message); di('Tu navegador no dejó copiarla. Mantén presionada la imagen, o haz clic derecho, para copiarla o guardarla.'); } });
    if (texto) {
      const q = d => caja.querySelector(`[data-r=${d}]`), u = encodeURIComponent; caja.querySelector('.redes').hidden = false; q('x').href = `https://x.com/intent/post?text=${u(texto)}&url=${u(WEB)}`; q('wa').href = `https://wa.me/?text=${u(`${texto} ${WEB}`)}`;
      b.then(x => { const f = new File([x], archivo, { type: 'image/png' }), m = q('manda'); if (!navigator.canShare || !navigator.canShare({ files: [f] })) return; m.hidden = false; m.addEventListener('click', () => navigator.share({ files: [f], text: `${texto} ${WEB}` }).catch(z => { if (z.name !== 'AbortError') di('No se pudo compartir. Copia la imagen y pégala.'); })); }).catch(z => console.warn(z.message));
    }
    descargas().then(D => { if (!D) return; const q = caja.querySelector('[data-r=baja]'); q.hidden = false; q.addEventListener('click', async () => { try { await D.save({ filename: archivo, data: await b }); } catch { di('No se guardó la imagen.'); } }); });
  }
  const limpio = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // ---------- pantallas ----------
  function curva(d) {
    const h = d.m.h.map(x => x[0]), mi = Math.max(0, Math.min(...h) - 8), ma = Math.min(100, Math.max(...h) + 8), p = h.map((v, i) => [(20 + 360 * i / Math.max(1, h.length - 1)).toFixed(1), (150 - (v - mi) / (ma - mi) * 120).toFixed(1)]), b = p[d.mejor] || p[0];
    return `<svg viewBox="0 0 400 170" role="img" aria-label="Aprobación por periodo: ${h.map(v => Math.round(v) + '%').join(', ')}"><path d="M${p.map(q => q.join(' ')).join('L')}L380 170L20 170Z" fill="#fff" opacity=".18"/><path class="traza" pathLength="1" d="M${p.map(q => q.join(' ')).join('L')}" fill="none" stroke="#ffc933" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${b[0]}" cy="${b[1]}" r="9" fill="#fff"/></svg>`;
  }
  function paginas(d) {
    const { x, m, N } = d, per = m.ultimo, mx = Math.max(...m.h.map(h => h[1]), 1), li = (l, no) => l.length ? l.map(n => `<li><b>${e(n[0])}</b>${n[2] ? `<small>${e(n[2])}</small>` : ''}</li>`).join('') : `<li>${no}</li>`;
    return [
      [X.rosa, '#fff', `<p>Tu popularidad en ${e(x.corto)}</p>${mega(x.aprob + '%')}${curva(d)}<p>Empezaste en ${Math.round(d.a0)}%. Tu mejor momento fue ${N.id === 'distrito' ? 'el' : 'en'} ${e(per[d.mejor - 1])}, con ${Math.round(m.h[d.mejor][0])}%.</p><p>${d.arriba} de ${m.z.length} zonas te aprueban. Donde más te quieren es ${e(d.nom(d.zs[0][0]))}, con ${d.zs[0][1]}%. Donde menos, ${e(d.nom(d.zs[d.zs.length - 1][0]))}, con ${d.zs[d.zs.length - 1][1]}%.</p>`],
      [d.dif >= 0 ? X.bien : X.rojo, '#fff', `<p>${d.dif >= 0 ? 'Cerraste en verde' : 'Cerraste en rojo'}</p>${mega((d.dif >= 0 ? '+' : '') + d.plata(d.dif))}<p>Recibiste ${d.plata(d.ini)} y dejas ${x.deuda ? `una deuda de ${d.plata(x.deuda)}` : d.plata(d.fin)}.${m.fijo ? ` Mantener tus obras costó ${d.plata(m.fijo)}.` : ''}</p><div class="columnas" role="img" aria-label="Presupuesto al cierre de cada periodo: ${m.h.slice(1).map((h, i) => per[i] + ' ' + d.plata(h[1])).join(', ')}">${m.h.slice(1).map((h, i) => `<div><i class="${h[1] >= m.h[i][1] ? 'mas' : 'menos'}" style="height:${Math.max(3, h[1] / mx * 100)}%"></i></div>`).join('')}</div><p class="ejes"><span>${e(per[0])}</span><span>${e(per[per.length - 1])}</span></p><p>En total entraron ${d.plata(m.entra)} y gastaste ${d.plata(m.sale)}.</p>`],
      [X.sol, X.tinta, `<p>${x.obras === 1 ? 'Entregaste' : 'Obras entregadas'}</p>${mega(x.obras === 1 ? '1 obra' : x.obras)}${m.obras.length ? `<ul>${m.obras.slice(0, 3).map(o => `<li><b>${e(o[0])}</b><small>${e(o[1])}</small></li>`).join('')}${m.obras.length > 3 ? `<li>y ${m.obras.length - 3} más</li>` : ''}</ul>` : '<p>No llegaste a inaugurar ninguna.</p>'}${m.vot ? `<p>${m.vot === 1 ? 'Ganaste 1 votación' : `Ganaste ${m.vot} votaciones`} en el ${x.ni === 2 ? 'Congreso' : 'concejo'}.</p>` : ''}${m.fiestas ? `<p>Cortaste la cinta en ${m.fiestas === 1 ? '1 inauguración' : `${m.fiestas} inauguraciones`}.</p>` : ''}<div class="temas">${d.suben.map(t => `<div><span>${t.t}</span><b class="num">${t.a} <span aria-label="a">→</span> ${t.b}</b><em class="${t.b >= t.a ? 'mas' : 'menos'}">${t.b >= t.a ? '+' : '-'}${Math.abs(t.b - t.a)}</em></div>`).join('')}</div>`],
      [X.tinta, '#fff', `<p>De tus decisiones</p>${mega(d.pct + '%')}<p>salió bien. ${d.fallo ? `Cuando algo falló, casi siempre fue porque ${d.fallo}.` : ''}</p><h3 class="ver">Aciertos</h3><ul class="ver">${li(d.buenas, 'Nada que presumir.')}</ul><h3 class="mal">Desaciertos</h3><ul class="mal">${li(d.malas, 'Ninguno grave.')}</ul>`],
      ...(p => [[X.teja, '#fff', `<p>Tu puntaje en ${e(x.corto)}</p>${mega(p.total)}<p>de 1000 puntos. ${x.ant && p.total > x.ant ? `Superaste tu récord de ${x.ant}.` : x.ant > p.total ? `Tu récord es ${x.ant}.` : ''}</p><ul class="puntaje">${p.partes.map(y => `<li><b>${y.n}</b><strong class="num">${y.v < 0 ? '-' : ''}${Math.abs(y.v)}</strong><small>${y.d}</small>${y.max && y.v >= 0 ? `<i><u style="width:${y.v / y.max * 100}%"></u></i>` : ''}</li>`).join('')}</ul>`]])(LOGROS.puntaje(x)),
      [X.mar, '#fff', `<div class="final"><div><p>Tu estilo de gobierno</p><strong class="estilo num">${d.estilo[0]}</strong><p>${d.estilo[1]}</p></div><img alt="Tarjeta con el resumen de tu mandato">${acciones}</div>`]];
  }
  // ---------- antes y después ----------
  // Se puede tomar solo del distrito que está en el mapa. La ciudad se vuelve a dibujar como empezó y como quedó, detrás del resumen, y se le toma una foto a cada una.
  const hayCambio = (x, dist) => !!(x.ni === 0 && x.m.c0 && x.m.c1 && MAPA.vivo && MAPA.cual === dist && MAPA.corazon());
  const pagCambio = (x) => [X.tinta, '#fff', `<div class="final cambio2"><div><p>Así cambió ${e(x.corto)}</p><p class="espera" role="status">Preparando las fotos de la ciudad…</p><p class="cuantas"></p></div><img alt="Tu distrito antes y después de tu mandato" hidden>${acciones}</div>`];
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  async function foto(map, sigue) {
    let q = 0, n = 0; const pasa = () => n++; map.on('render', pasa); await esperar(700); for (let i = 0; i < 45 && q < 3 && sigue(); i++) { map.triggerRepaint(); await esperar(350); q = n > 3 && !CIUDAD.info.falta && CIUDAD.info.cuadros && map.areTilesLoaded() ? q + 1 : 0; } map.off('render', pasa); if (!sigue()) return null;
    return new Promise(r => { const t = setTimeout(() => r(null), 5000); map.once('render', () => { clearTimeout(t); const a = map.getCanvas(), c = document.createElement('canvas'), f = 1080 / 610, w = Math.min(a.width, a.height * f), h = w / f; c.width = 1080; c.height = 610; c.getContext('2d').drawImage(a, (a.width - w) / 2, (a.height - h) / 2, w, h, 0, 0, 1080, 610); r(c); }); map.triggerRepaint(); });
  }
  async function antesDespues(x, nombre, sigue) {
    const map = MAPA.map, vista = { center: map.getCenter(), zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() }, m = innerWidth <= 860, de = Object.fromEntries(x.m.c0), a = Object.fromEntries(x.m.c1); let A, B;
    // Se mira donde más se nota: la zona que más subió de nivel, mejor si ahí caben torres. Si ninguna subió, el centro.
    const n = z => TRANSFORMA.nivelCon(a[z], -1) - TRANSFORMA.nivelCon(de[z], -1), to = z => TRANSFORMA.torres.filter(t => t.z === z && TRANSFORMA.vale(t, TRANSFORMA.nivelCon(a[z], -1))), vale = z => n(z) * 10 + Math.min(20, to(z).length) * (n(z) > 0 ? 1 : 0), top = Object.keys(a).sort((p, q) => vale(q) - vale(p) || a[q] - a[p])[0], l = to(top), f = (await MAPA.lee(`datos/${MAPA.cual}.json`)).zonas.find(f => f.properties.id === top);
    const centro = n(top) <= 0 || !f ? MAPA.corazon() : l.length > 5 ? TRANSFORMA.lugarDe(l) : f.properties.c;
    try { MAPA.fotografia(true); map.jumpTo({ center: centro, zoom: m ? 14.9 : 15.2, pitch: 58, bearing: -28 }); TRANSFORMA.ensaya(de); A = await foto(map, sigue); if (A) { TRANSFORMA.ensaya(a); B = await foto(map, sigue); } } finally { TRANSFORMA.ensaya(a); map.jumpTo(vista); MAPA.fotografia(false); }
    if (!A || !B) return null; await letras(); const [c, k] = lienzo(X.tinta); k.drawImage(A, 0, 0); k.drawImage(B, 0, 618); const placa = (t, y) => { k.font = '400 46px "Lilita One", Rubik, sans-serif'; const w = k.measureText(t).width; caja(k, 24, y, w + 44, 68, 18, X.papel); txt(k, t, 46, y + 50, 46, X.tinta, { titulo: true }); };
    placa(`Antes, ${x.de}`, 24); placa(`Después, ${x.a}`, 642); txt(k, `${nombre} en ${x.corto}`, 40, 1306, 46, X.sol, { titulo: true, ancho: 720 }); txt(k, 'GobiernaPe', 1040, 1306, 38, '#cfe3e6', { peso: 500, al: 'right' }); return c;
  }
  let ab = null;
  function abre(s, x, alCerrar) {
    if (!x || !x.m) return alCerrar && alCerrar(); cierra(true); const d = lee(x, s.dist), P = paginas(d), cambia = hayCambio(x, s.dist), el = document.createElement('div'), foco = document.activeElement; let i = 0; if (cambia) P.splice(P.length - 1, 0, pagCambio(x));
    el.id = 'resumen'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', `Resumen de tu mandato en ${x.corto}`);
    el.innerHTML = `<div class="marco"><div class="puntos" aria-hidden="true">${P.map(() => '<i></i>').join('')}</div><button class="cierra" type="button" aria-label="Cerrar resumen">Cerrar</button>${P.map(p => `<section style="background:${p[0]};color:${p[1]}">${p[2]}</section>`).join('')}<nav><button type="button" class="btn sec" data-n="-1">Atrás</button><button type="button" class="btn" data-n="1">Siguiente</button></nav></div>`;
    document.getElementById('juego').append(el); const S = [...el.querySelectorAll('section')], I = el.querySelectorAll('.puntos i'), [at, si] = el.querySelectorAll('nav button');
    const ve = n => { if (n >= P.length) return cierra(); i = Math.max(0, n); S.forEach((q, j) => q.hidden = j !== i); I.forEach((q, j) => q.className = j <= i ? 'ya' : ''); at.disabled = !i; si.textContent = i === P.length - 1 ? 'Continuar' : 'Siguiente'; el.style.background = P[i][0]; el.querySelector('.marco').style.color = P[i][1]; S[i].scrollTop = 0; };
    at.addEventListener('click', () => ve(i - 1)); si.addEventListener('click', () => ve(i + 1)); el.querySelector('.cierra').addEventListener('click', () => cierra());
    const tecla = v => { if (v.key === 'Escape') cierra(); else if (v.key === 'ArrowRight' && i < P.length - 1) ve(i + 1); else if (v.key === 'ArrowLeft') ve(i - 1); else if (v.key === 'Tab') { const f = [...el.querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled), a = f[0], b = f[f.length - 1]; if (v.shiftKey && document.activeElement === a) { b.focus(); v.preventDefault(); } else if (!v.shiftKey && document.activeElement === b) { a.focus(); v.preventDefault(); } } };
    addEventListener('keydown', tecla); ab = { el, tecla, foco, alCerrar }; ve(0);
    if (cambia) {
      const q = el.querySelector('.cambio2'), ac = q.querySelector('.acciones'), di = t => q.querySelector('.espera').textContent = t, c0 = Object.fromEntries(x.m.c0), l = x.m.c1.map(([z, v]) => TRANSFORMA.nivelCon(v, -1) - TRANSFORMA.nivelCon(c0[z], -1)), su = l.filter(v => v > 0).length, ba = l.filter(v => v < 0).length; ac.hidden = true;
      q.querySelector('.cuantas').textContent = [su ? cuenta(su, 'zona subió de nivel', 'zonas subieron de nivel') : '', ba ? cuenta(ba, 'zona bajó', 'zonas bajaron') : ''].filter(Boolean).join(' y ') + (su || ba ? '.' : 'Ninguna zona cambió de nivel.');
      antesDespues(x, s.nombre, () => el.isConnected).then(c => { if (!el.isConnected) return; if (!c) return di('No se pudieron tomar las fotos en este equipo.'); q.querySelector('.espera').remove(); q.querySelector('img').hidden = false; ac.hidden = false; conecta(q, c, `antes-y-despues-${limpio(x.corto)}.png`, `Así cambió ${x.corto} en mi mandato en GobiernaPe.`); }).catch(z => { console.warn('antes y después', z.message); if (el.isConnected) di('No se pudieron tomar las fotos en este equipo.'); });
    } si.focus(); tarjeta(d, s.nombre, s.gen).then(c => el.isConnected && conecta(el.querySelector('.final:not(.cambio2)'), c, `mandato-${limpio(x.corto)}.png`, `Cerré mi mandato en ${x.corto} con ${LOGROS.puntaje(x).total} puntos y ${x.aprob}% de aprobación en GobiernaPe.`)).catch(z => console.warn('tarjeta', z.message));
  }
  function cierra(callado) { if (!ab) return; const { el, tecla, foco, alCerrar } = ab; ab = null; removeEventListener('keydown', tecla); el.remove(); if (callado) return; if (alCerrar) alCerrar(); else if (foco && foco.isConnected) foco.focus(); }
  // Tarjeta de toda la carrera, dentro del panel final
  async function carrera(caja, s, frase) { const c = await tarjetaCarrera(s, frase); if (caja.isConnected) conecta(caja, c, 'mi-carrera.png', `${frase}. Así fue mi carrera en GobiernaPe.`); }
  g.RESUMEN = { abre, cierra, carrera, acciones, conecta, pincel: { letras, lienzo, txt, parrafo } };
})(globalThis);
