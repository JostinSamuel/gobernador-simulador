// Las cuentas en el navegador: dónde guarda cada persona lo suyo y cómo viaja a la base (api/cuenta.js). Las pantallas están en cuenta-ui.js.
// Sin cuenta todo queda en este navegador, como siempre. Con cuenta, cada clave lleva al final el código de esa cuenta y así no se mezclan dos personas en la misma computadora.
// Se juega siempre con la copia local; la de la base se actualiza de a pocos, para gastar poco del plan gratis.
(function (g) {
  const REG = 'gobiernape-cuenta', URL_API = '/api/cuenta', CLAVES = { rapida: 'gobernanza-2', detallada: 'gobiernape-detallada', logros: 'gobiernape-logros' }, RK = 'gobiernape-ranking', FIRMA = 'gobernanza-firma', TODAS = [...Object.values(CLAVES), RK, FIRMA];
  const CADA = 120000, PRONTO = 15000, eq = matchMedia('(pointer:coarse)').matches ? 'celular' : 'computadora';
  const lee = k => { try { return localStorage.getItem(k); } catch { return null; } }, pon = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } }, json = t => { try { return JSON.parse(t); } catch { return null; } };
  const registro = () => { const x = json(lee(REG)); return x && /^[0-9a-f]{24}$/.test(x.u) && x.r && x.s ? x : null; };
  // C: la cuenta abierta { u, r: última copia conocida por ranura, s: ranuras con cambios sin subir, f: cuándo cambiaron }. pasando: se está cambiando de cuenta y la página se va a recargar.
  let C = registro(), pasando = false, estado = '', ultima = 0, reloj = 0, enVuelo = null, espera = CADA; const pend = {}, avisa = { choque() { }, cambio() { }, llega() { } };
  const suya = (k, u = C && C.u) => u ? `${k}@${u}` : k, anota = () => { if (C) pon(REG, JSON.stringify(C)); };
  const viva = t => { const x = json(t); return !!x && x.v >= 2 && x.fase !== 'fin'; };

  async function llama(b, opc = {}) {
    let r, x; try { r = await fetch(URL_API + (b ? '' : '?r=' + Object.entries(C.r).map(([k, r]) => `${k}.${r}`).join(',')), { ...(b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : {}), signal: AbortSignal.timeout(opc.ms || 15000), ...(opc.cierre ? { keepalive: true } : {}) }); x = await r.json(); }
    catch { throw Object.assign(Error('No hay conexión. Vuelve a intentar.'), { codigo: 0 }); }
    if (!r.ok) throw Object.assign(Error(x.error || 'Las cuentas no están disponibles ahora.'), { codigo: r.status, campo: x.campo }); return x;
  }
  function marca(e) { if (e !== estado) { estado = e; avisa.cambio(); } }
  const falla = x => { console.warn('cuenta', x.message); marca(x.codigo === 401 ? 'vencida' : 'error'); };

  // ---------- juntar la copia de aquí con la de la base ----------
  // Los logros nunca chocan: se suman los de los dos lados y queda el mejor puntaje de cada tabla
  function junta(a, b) {
    const A = json(a), B = json(b); if (!A || !A.l) return b; if (!B || !B.l) return a; const l = { ...A.l }, m = { ...A.m }; for (const k in B.l) if (!l[k]) l[k] = B.l[k]; for (const k in B.m) { const x = m[k], y = B.m[k]; if (!x || y.v > x.v || y.v === x.v && y.puntos > x.puntos) m[k] = y; } return JSON.stringify({ ...A, l, m });
  }
  // p: { r, eq, x } de la base. usa: true si la partida abierta es la de esa ranura. Devuelve true si cambió lo guardado aquí.
  function recibe(k, p, usa) {
    if (p.x === undefined || p.r === C.r[k]) return false; const K = suya(CLAVES[k]), aqui = lee(K), tope = C.r[k] || 0, pisa = () => { C.r[k] = p.r; delete C.s[k]; pon(K, p.x); return true; };
    if (aqui === p.x) { C.r[k] = p.r; delete C.s[k]; return false; }
    if (k === 'logros') { const t = junta(aqui, p.x); C.r[k] = p.r; if (t === p.x) delete C.s[k]; else C.s[k] = 1; pon(K, t); return t !== aqui; }
    if (p.r < tope && aqui) C.s[k] = 1;          // la cuenta se creó de nuevo: lo de aquí es lo único que queda
    if (!C.s[k] && !usa) return pisa(); if (viva(p.x) && (viva(aqui) || usa)) { pend[k] = { ...p, aqui, f: (C.f || {})[k] }; return false; }
    if (C.s[k] ? viva(aqui) || !viva(p.x) : false) { C.r[k] = p.r; C.s[k] = 1; return false; } return pisa();
  }
  function recibeTodo(l, abierta) { let cambio = false; for (const k in CLAVES) if (l[k]) cambio = recibe(k, l[k], abierta === k) || cambio; anota(); return cambio; }
  // Al elegir la del otro equipo hay que volver a leerla: quien llama recarga la página
  function resuelve(k, cual) { const p = pend[k]; delete pend[k]; C.r[k] = p.r; if (cual === 'aqui') C.s[k] = 1; else { delete C.s[k]; pon(suya(CLAVES[k]), p.x); } anota(); }

  // ---------- subir ----------
  const porSubir = () => C ? Object.keys(CLAVES).filter(k => C.s[k] && !pend[k]) : [];
  function programa() { clearTimeout(reloj); if (porSubir().length && estado !== 'vencida') reloj = setTimeout(sube, Math.max(PRONTO, ultima + espera - Date.now())); }
  // Avisa que cambió una ranura. La subida sale unos segundos después, y como mucho una cada dos minutos.
  function cambio(k) { if (!C || pasando) return; const nuevo = !C.s[k]; C.s[k] = 1; (C.f = C.f || {})[k] = Date.now(); anota(); if (nuevo) { avisa.cambio(); programa(); } }
  async function sube(cierre) {
    if (enVuelo) { await enVuelo; } const l = porSubir(); if (!l.length) return true; clearTimeout(reloj); const u = C.u, va = Object.fromEntries(l.map(k => [k, { r: C.r[k] || 0, x: lee(suya(CLAVES[k])) }])), tam = JSON.stringify(va).length * 1.15;
    let fin; enVuelo = new Promise(si => fin = si); ultima = Date.now(); let bien = false;
    try {
      const x = await llama({ accion: 'guardar', eq, de: va }, { cierre: cierre === true && tam < 60000 }); if (!C || C.u !== u) return false;
      for (const k in x.r) { C.r[k] = x.r[k]; if (lee(suya(CLAVES[k])) === va[k].x) delete C.s[k]; } C.t = Date.now(); espera = CADA; const c = recibeTodo(x.choque, avisa.abierta && avisa.abierta()); if (c) avisa.llega(); marca('bien'); avisa.cambio(); if (Object.keys(pend).length) avisa.choque(); bien = true;
    } catch (x) { espera = Math.min(espera * 2, 1800000); falla(x); } finally { enVuelo = null; fin(); if (!pasando) programa(); } return bien && !porSubir().length;
  }
  // Mira si otro equipo guardó algo nuevo
  async function trae(ms) {
    if (!C || pasando || enVuelo || Object.keys(pend).length) return; const u = C.u; let x; try { x = await llama(null, { ms }); } catch (z) { falla(z); programa(); return; } if (!C || C.u !== u || pasando || enVuelo) return;
    const antes = lee(suya(RK)); identidad(x); const c = recibeTodo(x.p, avisa.abierta && avisa.abierta()); marca('bien'); if (c || lee(suya(RK)) !== antes) avisa.llega(); if (Object.keys(pend).length) avisa.choque(); programa();
  }
  // El lugar en el ranking es de la cuenta: la misma clave y el mismo apodo en todos los equipos
  function identidad(x) { const R = json(lee(suya(RK))) || {}; if (R.id !== x.rid || R.apodo !== x.apodo || R.q !== x.q) pon(suya(RK), JSON.stringify({ id: x.rid, q: x.q, apodo: x.apodo, env: R.id === x.rid && R.env || {} })); }

  // ---------- entrar y salir ----------
  // Lo que hay en este navegador sin cuenta
  function invitado() { const D = json(lee(CLAVES.logros)), R = json(lee(RK)), l = {}; for (const k of ['rapida', 'detallada']) if (viva(lee(CLAVES[k]))) l[k] = lee(CLAVES[k]); const n = D && D.l ? Object.keys(D.l).length : 0, m = D && D.m ? Object.keys(D.m).length : 0; return { partidas: l, logros: n, apodo: R && R.apodo || '', hay: !!(Object.keys(l).length || n || m || R && R.apodo) }; }
  let llego = null;
  async function entra(pase) {
    const x = await llama({ accion: 'entrar', pase }); pasando = true; if (C && C.u !== x.u) pon(suya(REG), JSON.stringify(C)); if (!C || C.u !== x.u) { C = json(lee(suya(REG, x.u))) || { u: x.u, r: {}, s: {} }; pon(suya(REG, x.u), null); } estado = 'bien'; anota(); identidad(x); llego = x; return invitado();
  }
  // mio: lo que había sin cuenta es de esta persona y pasa a su cuenta. Si no, se queda para quien juegue sin cuenta.
  async function recoge(mio) {
    if (mio) {
      for (const k in CLAVES) { const t = lee(CLAVES[k]), K = suya(CLAVES[k]), hay = lee(K); if (!t) continue; if (k === 'logros') pon(K, junta(t, hay)); else if (viva(hay)) continue; else pon(K, t); pon(CLAVES[k], null); C.s[k] = 1; }
      if (!lee(suya(FIRMA))) { pon(suya(FIRMA), lee(FIRMA)); pon(FIRMA, null); } const R = json(lee(RK));
      if (R && R.apodo && !llego.apodo) { const y = await llama({ accion: 'ranking', rid: R.id }); if (y.rid === R.id) { pon(suya(RK), JSON.stringify({ ...R, q: y.q, apodo: y.apodo })); pon(RK, null); llego = { ...llego, ...y }; } } anota();
    }
    recibeTodo(llego.p); return pend;
  }
  const limpia = () => { for (const k of TODAS) pon(suya(k), null); pon(REG, null); C = null; };
  async function salir() {
    if (estado === 'vencida') { pasando = true; pon(suya(REG), JSON.stringify(C)); pon(REG, null); C = null; return; }          // sin sesión no se puede subir: lo suyo espera aquí a que vuelva a entrar
    if (enVuelo) await enVuelo; if (porSubir().length) await sube(); if (Object.keys(pend).length) throw Error('Primero elige con qué partida seguir.'); if (estado === 'vencida') return salir(); if (porSubir().length) throw Error('No se pudo guardar lo último que jugaste. Revisa tu conexión y vuelve a intentar.');
    pasando = true; try { await llama({ accion: 'salir' }); limpia(); } catch (x) { pasando = false; throw x; }
  }
  async function borrar() { if (enVuelo) await enVuelo; pasando = true; try { await llama({ accion: 'borrar' }); limpia(); } catch (x) { pasando = false; throw x; } }
  async function apodo(t) { const x = await llama({ accion: 'apodo', apodo: t }), R = json(lee(suya(RK))) || { env: {} }; pon(suya(RK), JSON.stringify({ ...R, q: x.q, apodo: x.apodo })); return x; }

  // Al esconder la página se sube lo pendiente; al volver después de un rato se mira si se siguió en otro equipo
  let oculta = 0; addEventListener('visibilitychange', () => { if (pasando || !C) return; if (document.hidden) { oculta = Date.now(); if (Date.now() - ultima > 3000) sube(true); } else if (Date.now() - oculta > 60000) trae(); });
  addEventListener('pagehide', () => { if (!pasando && C && !enVuelo && Date.now() - ultima > 3000) sube(true); }); addEventListener('online', programa);
  addEventListener('storage', x => { if (x.key !== REG && x.key !== null) return; const n = registro(); if ((n && n.u) !== (C && C.u)) { pasando = true; location.reload(); } else if (n && !enVuelo) C = n; });
  pon('gobiernape-nada', null);
  g.CUENTA = { k: c => pasando ? 'gobiernape-nada' : suya(c), cambio, sube, trae, entra, recoge, resuelve, salir, borrar, apodo, avisa, pend, eq, get activa() { return !!C; }, get estado() { return estado; }, get porSubir() { return porSubir().length > 0; }, get t() { return C && C.t || 0; }, get miApodo() { const R = C && json(lee(suya(RK))); return R && R.apodo || ''; } };
})(globalThis);
