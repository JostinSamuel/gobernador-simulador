// Pantallas de la Gestión detallada: servicios en la calle, presupuesto del año, plan de gobierno, convenios y trámites de obras.
// Recibe de ui.js lo que necesita en `J`. Las reglas están en gestion.js y los textos en detalle.js.
globalThis.GESTIONUI = J => {
  const { M, e, ico, cuenta, efs, pon } = J, D = DETALLE, G = M.GD, sol = u => M.soles(J.s, u).replace(/ /g, '\u00a0'), on = () => !!J.s && G.on(J.s), baja = t => t[0].toLowerCase() + t.slice(1);
  const XC = () => G.X(J.s), alto = () => J.s.ni > 0, cuerpo = () => XC().cuerpo;
  let serv = 0, zonaVe = '', idea = null, meta = null;
  const meses = n => cuenta(n, 'mes', 'meses'), linea = (n, v, k = '') => `<li><span>${n}</span><b class="${k}">${v}</b></li>`;
  const puntos = (n, de) => `<div aria-hidden="true">${Array.from({ length: de }, (_, i) => `<i class="${i < n ? 'si' : ''}"></i>`).join('')}</div>`;
  const reuniones = () => `<div class="cupo"><span>Reuniones usadas este mes</span><b>${J.s.gd.hora} de ${D.HORAS}</b>${puntos(J.s.gd.hora, D.HORAS)}</div>`;
  // Repite una acción sin perder el lugar en el panel
  const queda = f => { const y = J.panel.scrollTop, a = document.activeElement, k = a && J.panel.contains(a) && a.dataset.a, v = k && a.dataset.v; f(); J.panel.scrollTop = y; if (k) { const b = J.panel.querySelector(`[data-a="${k}"][data-v="${v}"]`); if (b) b.focus({ preventScroll: true }); } };
  const cambia = f => { const s = J.s, a = M.foto(s), r = f(); if (!r) return null; const l = M.cambios(s, a, M.foto(s)); J.refresca(); J.animaHud(l); return r; };

  const AL = ALTOSUI({ M, e, ico, efs, pon, queda, cambia, sol, meses, llano: J.llano, sale: J.sale, agenda: J.agenda, regresa: J.regresa, guarda: J.guarda, hemiciclo: J.hemiciclo, leyenda: J.leyenda, bancas: J.bancas, get s() { return J.s; }, get ocupado() { return J.ocupado; } });

  // ---------- lo que espera respuesta ----------
  function pendientes() {
    const s = J.s, l = [];
    if (!on()) return l;
    if (G.tocaPIA(s)) { const k = G.faseP(s), y = G.enAnio(s) + 1;
      l.push({ id: 'pia', n: `Presupuesto de ${y}`, d: { arma: 'Lo vota el concejo antes del 31 de diciembre', envia: 'Tienes hasta el 30 de agosto para enviarlo al Congreso', vota: G.sinDiputados(s) ? 'No hay diputados que lo voten' : 'El Congreso lo vota hasta el 30 de noviembre' }[k], no: { arma: 'Si lo dejas, lo apruebas solo, igual al de este año: ' + J.llano(M.resumen(s, D.PIA_SOLO, 0)), envia: 'Si lo dejas, va uno igual al de este año: ' + J.llano(M.resumen(s, 'c-5 h-3', 0)), vota: G.sinDiputados(s) ? 'Al cerrar el mes rige por decreto legislativo' : 'Sin votación, rige por decreto legislativo: ' + J.llano(M.resumen(s, 'c-4', 0)) }[k], b: k === 'vota' ? 'Ir a la votación' : 'Armarlo', f: pia, aparte: true }); }
    if (G.tocaAud(s)) { const U = G.defAud(s); l.push({ id: 'cuentas', n: U.n, d: U.d || 'La ley pide dos al año', no: 'Si no lo haces: ' + J.llano(M.resumen(s, U.falta || D.FALTA_AUD, 0)), b: 'Preparar todo', f: audiencia, aparte: true }); }
    if (G.tocaPP(s)) l.push({ id: 'part', n: XC().PP.n, d: XC().PP.d, no: 'Si no respondes: ' + J.llano(M.resumen(s, D.PP.noHace, 0)), b: XC().PP.b, f: participativo });
    l.push(...AL.pendientes());
    if (!s.gd.delo) for (const o of s.obras) { const E = o.ev && !o.lista && G.evento(s, o.uid); if (E) l.push({ id: 'ev' + o.uid, n: E.n, d: `${o.n}, ${o.lugar}`, no: 'Mientras no decidas, la obra no avanza', pos: o.pos, f: () => tramite(o.uid) }); }
    return l;
  }
  // Los reclamos piden una reunión tuya. Sin reuniones, los ve tu equipo o esperan al mes siguiente.
  const oculta = () => on() && !G.tieneHora(J.s), encargado = p => { const s = J.s, i = M.areaDe(s, p.dim); return on() && s.gd.del[i] && s.ger[i]; };
  const sobran = () => { const l = J.s.prob.filter(p => !p.hecho), a = l.filter(encargado).length; return !on() || !oculta() || !l.length ? '' : `<p class="nota ${a === l.length ? '' : 'mal'}">${l.length === 1 ? 'Queda 1 reclamo' : `Quedan ${l.length} reclamos`} y ya usaste tus ${D.HORAS} reuniones. ${a === l.length ? `Tu equipo ${l.length === 1 ? 'lo' : 'los'} puede ver al cerrar el mes.` : a ? 'Tu equipo puede ver una parte.' : 'Puedes delegar en tus gerentes, en la sección Equipo.'}</p>`; };

  // ---------- trámites de una obra ----------
  function tramite(uid) {
    const s = J.s, E = G.evento(s, uid); if (!E || J.ocupado) return; const o = E.obra, txt = x => G.dice(s, o, x).map(([t, b]) => `<span class="${b ? 'sube' : 'baja'}">${e(t)}</span>`).join(', ');
    J.decidir({ n: E.n, t: M.pon(s, E.t, { lugar: o.lugar }), op: E.op, noFirma: a => G.refrendo(s, a, M.areaDe(s, o.dim)), z: o.z, dim: o.dim, pos: o.pos, lugar: o.lugar, extra: a => [txt(a.x.si), txt(a.x.no)], hace: i => G.resuelve(s, uid, i) });
  }
  // Las cinco etapas de una obra y dónde está
  const etapas = o => `<ol class="etapas" aria-label="Etapas de la obra">${D.ETAPAS.map((t, i) => `<li class="${o.lista || i < o.et ? 'ya' : i === o.et ? 'aqui' : ''}"><i></i>${t.split(' ')[0]}</li>`).join('')}</ol>`;
  const estadoObra = o => { const s = J.s, n = G.quedan(s, o); return `${M.avance(o).etapa}. ${o.ev && !s.gd.delo ? '<b class="baja">Espera tu decisión</b>' : o.sin ? '<b class="baja">Parada por falta de dinero</b>' : `Faltan unos ${meses(n)}`}. Pagado ${sol(o.pag || 0)} de ${sol(o.c)}${o.emp ? `, a ${e(o.emp)}` : ''}`; };
  const medida = () => {
    const s = J.s, A = s.gd.an, x = Math.min(100, A.obras > .05 ? Math.round(A.eo / A.obras * 100) : 100);
    return `<div class="ejec"><span>Dinero para obras de ${G.enAnio(s)}, ya gastado</span><b class="num">${x}%</b><div class="barra"><i style="width:${x}%;background:var(--bien)"></i><u style="left:50%"></u></div><small>${sol(A.eo)} de ${sol(A.obras)}. ${A.n && A.n < 12 ? 'Este año es corto, así que nadie te castiga por la ejecución.' : 'Si en diciembre no llegas a 50%, pierdes aprobación y apoyo.'} Todavía puedes comprometer ${sol(G.cuanto(s))} en obras nuevas.</small></div>`;
  };

  // ---------- audiencia y presupuesto participativo ----------
  function audiencia() { if (!J.ocupado) { const U = G.defAud(J.s); J.decidir({ n: U.n, t: U.t, op: U.op, z: null, dim: 0, pol: true, directo: U.directo || 'Empezar la audiencia', hace: i => G.audiencia(J.s, i) }); } }
  function participativo() {
    const s = J.s; if (J.ocupado || !G.tocaPP(s)) return; J.sale(); const l = s.gd.ppo, t = M.nivel(s).temas; MAPA.marca(l.map((x, i) => ({ pos: x.pos, clase: 'prob', html: `<span class="num">${i + 1}</span>`, titulo: x.n }))); MAPA.encuadra(700);
    pon(`<button class="volver" data-a="v">Volver</button><h2>${e(XC().PP.n)}</h2><p>${e(XC().PP.t)} Eliges un pedido y tienes ${meses(D.PP.plazo)} para empezarla. El dinero sale de tu partida de obras.</p>
      <div class="lista">${l.map((x, i) => `<button class="op" data-a="op" data-v="${i}"><b>${i + 1}. ${e(x.n)}</b><span class="num">${sol(x.c)}</span><span class="ef">${e(x.lugar)}, ${e(M.zdef(s, x.z).n)}. ${t[x.dim]} está en ${Math.round(M.zest(s, x.z).q[x.dim])}.</span><span class="ef">Al elegirla: ${efs(M.resumen(s, D.PP.elige, 0))} y ${efs(M.resumen(s, D.PP.dentro, 0))}</span><span class="confirma">Toca otra vez para confirmar</span></button>`).join('')}</div>
      <p class="chico gris">Si no la empiezas a tiempo: ${efs(M.resumen(s, D.PP.falla, 0))}.</p>`, { v: J.regresa, op: i => { if (!cambia(() => G.prioriza(s, +i))) return; SONIDO.toca('logro'); J.regresa(); } });
  }

  // ---------- plan de gobierno ----------
  const num = (m, v) => Math.floor(v + 1e-6) + (m.pct ? '%' : '');
  function eligePlan() {
    const s = J.s; meta = meta && meta.s === s ? meta : { s, l: {} }; J.sale(); MAPA.elige(''); const n = Object.keys(meta.l).length, falta = D.CUANTAS - n;
    pon(`<h2>Tu plan de gobierno</h2><p>Elige ${D.CUANTAS} metas. Al terminar tu mandato se revisan una por una. Las ambiciosas dan más reputación.</p>
      <div class="lista">${XC().METAS.map(m => { const k = meta.l[m.id]; return `<div class="meta ${k == null ? '' : 'ya'}"><b>${e(m.n)}</b><small>${e(m.d)}${m.fijo ? '' : `. Hoy: ${Math.round(G.inicial(s, m))}`}</small><div class="plan dos-op" role="group" aria-label="${e(m.n)}">${D.NIVEL.map((t, j) => `<button data-a="m" data-v="${m.id}:${j}" aria-pressed="${k === j}" ${k == null && !falta ? 'disabled' : ''}>${t}<small>Llegar a ${num(m, G.objetivo(s, m.id, j))}</small></button>`).join('')}</div></div>`; }).join('')}</div>
      <p class="chico gris">Prudente cumplida: ${efs(M.resumen(s, D.COBRO.si[0], 0))}. Ambiciosa cumplida: ${efs(M.resumen(s, D.COBRO.si[1], 0))}. Si fallas: ${efs(M.resumen(s, D.COBRO.no[0], 0))}.</p>
      <div class="pie"><button class="btn" data-a="ya" ${falta ? 'disabled' : ''}>${falta ? `Elige ${falta} más` : 'Presentar mi plan'}</button></div>`, {
      m: v => { const [id, j] = v.split(':'); if (meta.l[id] === +j) delete meta.l[id]; else meta.l[id] = +j; queda(eligePlan); },
      ya: () => { if (!G.eligePlan(s, Object.entries(meta.l).map(([id, amb]) => ({ id, amb })))) return; meta = null; SONIDO.toca('logro'); J.guarda(); J.agenda(); MAPA.encuadra(700); } });
  }
  const filaMeta = m => `<div class="meta"><b>${e(m.M.n)}</b><span class="marca ${m.ok ? 'si' : 'duda'}">${m.ok ? 'Vas bien' : 'Falta'}</span><small>${D.NIVEL[m.amb]}. ${e(m.M.d)}</small><div class="barra"><i style="width:${Math.max(2, m.va)}%;background:${m.ok ? 'var(--bien)' : '#e06a10'}"></i></div><small>Va en <b>${num(m.M, m.hay)}</b> y debe llegar a <b>${num(m.M, m.pide)}</b></small></div>`;
  const tabPlan = () => { const s = J.s, q = M.turnos(s) - s.t; return `<p>Te ${q === 1 ? 'queda 1 mes' : `quedan ${q} meses`}. Lo que cuenta es cómo termine cada meta, no cómo va hoy.</p><div class="lista">${G.metas(s).map(filaMeta).join('')}</div>`; };
  const cobrado = l => l ? `<h3>Tu plan de gobierno</h3><div class="lista">${l.map(m => `<p class="nota ${m.ok ? '' : 'mal'}">${e(m.n)}: ${m.ok ? 'cumplida' : 'no cumplida'}. Llegaste a ${Math.floor(m.hay)}${m.pct ? '%' : ''} y prometiste ${m.pide}${m.pct ? '%' : ''}.</p>`).join('')}</div>` : '';

  // ---------- servicios en la calle ----------
  const dimMapa = () => M.nivel(J.s).planes[serv][1][0];
  const enMapa = () => { const s = J.s, U = XC().UNIDADES[serv]; return Object.fromEntries(s.zonas.map(z => [z.id, { mal: G.estado(s, serv, z.id) === 'empeora', html: ico(U.ico) + G.tiene(s, serv, z.id) }])); };
  const eligeZona = id => { zonaVe = id; J.agenda(); const f = J.panel.querySelector('.reparto.ya'); if (f) f.scrollIntoView({ block: 'center' }); };
  function tabCalle() {
    const s = J.s, U = XC().UNIDADES[serv], N = M.nivel(s), tot = G.dotacion(s, serv), pu = G.puestas(s, serv), libres = tot - pu, dims = N.planes[serv][1], modo = s.gd.rep[serv];
    const q = z => dims.reduce((a, d) => a + z.q[d], 0) / dims.length, COL = { mejora: 'si', 'se mantiene': 'duda', empeora: 'no' }, pega = s.gd.compro === s.t || D.FLOTA.compra > Math.min(s.p, G.resto(s, 'obras'));
    return `<div class="plan" role="group" aria-label="Servicio">${XC().UNIDADES.map((x, i) => `<button data-a="serv" data-v="${i}" aria-pressed="${i === serv}">${ico(x.ico)}<span>${x.t.split(' ')[0]}</span></button>`).join('')}</div>
      <div class="cupo"><span>${U.p[0].toUpperCase() + U.p.slice(1)} en la calle</span><b>${pu} de ${tot}</b></div><p class="${libres ? 'nota mal' : 'chico gris'}">${libres ? `Tienes ${cuenta(libres, U.n, U.p)} sin enviar.` : U.que}</p>
      <div class="plan" role="group" aria-label="Cómo repartir">${[['parejo', 'Parejo', 'Igual para todas'], ['peor', 'Al que está peor', 'Refuerza lo más bajo'], ['mano', 'A mano', 'Usa los botones']].map(([k, t, d]) => `<button data-a="modo" data-v="${k}" aria-pressed="${modo === k}">${t}<small>${d}</small></button>`).join('')}</div>
      <div class="lista">${s.zonas.slice().sort((a, b) => q(a) - q(b)).map(z => { const n = G.tiene(s, serv, z.id), es = G.estado(s, serv, z.id), nom = e(M.zdef(s, z.id).n); return `<div class="reparto ${z.id === zonaVe ? 'ya' : ''}"><span><b>${nom}</b><small>${dims.map(d => `${N.temas[d]} ${Math.round(z.q[d])}`).join(', ')}</small></span><span class="marca ${COL[es]}">${es}</span><span class="mm"><button data-a="menos" data-v="${z.id}" ${n ? '' : 'disabled'} aria-label="Quitar ${U.n} de ${nom}">−</button><b class="num">${n}</b><button data-a="mas1" data-v="${z.id}" ${libres ? '' : 'disabled'} aria-label="Enviar ${U.n} a ${nom}">+</button></span></div>`; }).join('')}</div>
      <button class="btn sec" data-a="compra" ${pega ? 'disabled' : ''}>${s.ni === 2 ? 'Sumar' : 'Comprar'} ${U.un}: ${sol(D.FLOTA.compra)}<small>${s.gd.compro === s.t ? 'Ya compraste este mes' : `Sale de la partida de obras. Después cuesta ${sol(D.FLOTA.mes)} por mes`}</small></button>
      ${AL.enCalle(serv)}<p class="chico gris">Con más gasto en el servicio tienes más ${U.p}. El gasto se cambia en Equipo. Lo que se ve en cada zona es lo que pasará si sigues así.</p>`;
  }

  // ---------- presupuesto del año ----------
  const partida = (n, t, gas, tot, col) => `<div class="fuente"><b>${n}</b><span class="num">${sol(Math.max(0, tot - gas))}</span><div class="barra"><i style="width:${tot > .01 ? Math.min(100, gas / tot * 100) : 0}%;background:${col}"></i></div><small>${t}. Gastaste ${sol(gas)} de ${sol(tot)}.</small></div>`;
  function tabAnio() {
    const s = J.s, F = G.faseP(s), A = s.gd.an, y = G.enAnio(s), q = G.restan(s), lib = G.libresMod(s) - A.mod, x = G.paso(s), dic = G.tocaPIA(s), P = s.gd.prox;
    return `${dic ? `<div class="invita"><b>${F === 'envia' ? 'Toca enviar' : 'Toca votar'} el presupuesto de ${y + 1}</b><small>${{ arma: 'El concejo lo decide antes del 31 de diciembre.', envia: 'La Constitución te da hasta el 30 de agosto.', vota: 'El Congreso tiene hasta el 30 de noviembre.' }[F]}</small><button class="btn" data-a="pia">${F === 'vota' ? 'Ir a la votación' : 'Armar el presupuesto'}</button></div>` : P ? `<p class="nota">El presupuesto de ${y + 1} ya está aprobado${P.v ? `, con ${P.v[0]} de ${P.v[1]} votos` : ''}.</p>` : s.gd.proy ? `<p class="nota">El proyecto de ${y + 1} ya está en el Congreso. Se vota en noviembre.</p>` : ''}
      <p>Es lo que puedes gastar en ${y}. ${q === 1 ? 'Queda solo este mes' : `Quedan ${q} meses`} y lo que sobre pasa al año siguiente.</p>
      <div class="lista fuentes">${partida('Obras', 'Obras y unidades nuevas', A.eo, A.obras, '#e06a10')}${partida(s.ni === 2 ? 'Regiones' : s.ni ? 'Ciudad' : 'Vecinos', s.ni === 2 ? 'Regiones, tratados y acuerdos' : 'Reclamos, convenios y acuerdos', A.ev, A.vec, 'var(--mar)')}</div>
      <h3>Mover dinero</h3><p>${lib > 0 ? `Te ${lib === 1 ? 'queda 1 cambio' : `quedan ${lib} cambios`} este año por resolución tuya.` : '<b class="baja">Ya no te quedan cambios libres: cada uno te cuesta 3 puntos de apoyo en ${cuerpo()}.</b>'}</p>
      <div class="dos"><button class="btn sec" data-a="pasa" data-v="vec" ${G.resto(s, 'vec') < .05 ? 'disabled' : ''}>A obras<small>Pasar ${sol(Math.min(x, G.resto(s, 'vec')))}</small></button><button class="btn sec" data-a="pasa" data-v="obras" ${G.resto(s, 'obras') < .05 ? 'disabled' : ''}>A ${s.ni === 2 ? 'regiones' : s.ni ? 'ciudad' : 'vecinos'}<small>Pasar ${sol(Math.min(x, G.resto(s, 'obras')))}</small></button></div>
      ${medida()}
      ${s.gd.hist.length ? `<h3>Años anteriores</h3><ul class="efectos">${s.gd.hist.map(h => linea(`${h.anio}: dinero para obras gastado`, h.ej + '%', h.ej < 50 ? 'baja' : 'sube')).join('')}</ul>` : ''}
      <button class="fila" data-a="tab" data-v="ingresos"><span class="ico" style="background:var(--bien)">${ico('moneda')}</span><span><b>Cuentas del mes</b><small>Lo que entra, lo que sale y cómo conseguir más</small></span></button>`;
  }
  // El presupuesto del año siguiente: lo armas y lo vota el concejo
  function pia() {
    const s = J.s; if (J.ocupado || !G.tocaPIA(s)) return; if (!idea || idea.t !== s.t || idea.s !== s) idea = { s, t: s.t, plan: s.plan.slice(), pct: s.gd.an.pct, tr: {} }; J.sale(); MAPA.elige('');
    const F = G.faseP(s), envia = F === 'envia', vota = F === 'vota'; if (vota) { idea.plan = s.gd.proy.plan.slice(); idea.pct = s.gd.proy.pct; if (G.sinDiputados(s)) return pon(`<button class="volver" data-a="v">Volver</button><h2>No hay votación</h2><p>La Cámara de Diputados está disuelta. Tu proyecto regirá desde enero por decreto legislativo.</p>`, { v: J.regresa }); }
    const N = M.nivel(s), x = G.proyecta(s, idea.plan, idea.pct, 1), y = G.enAnio(s) + 1, v = M.votos(s, null, idea.tr), puede = v.costo <= s.p, base = G.proyecta(s, s.plan, idea.pct, 1);
    const dibuja = () => queda(pia);
    pon(`<button class="volver" data-a="v">Volver</button><div><h2>Presupuesto de ${y}</h2><p>${vota ? 'Es el proyecto que enviaste en agosto. El Congreso no puede aumentar el gasto.' : `Decide cuánto va a cada servicio y qué parte de lo que queda es para obras.${envia ? ' En noviembre lo vota el Congreso.' : ''}`}${G.proximo(s) < 12 ? ` Ese año gobiernas ${meses(G.proximo(s))}.` : ''}</p></div>
      ${vota ? '' : N.planes.map(([n], i) => `<div class="gasto"><b>${e(n[0].toUpperCase() + n.slice(1))}</b><div class="plan" role="group" aria-label="Gasto en ${e(n)}">${['Mínimo', 'Normal', 'Fuerte'].map((t, j) => `<button data-a="g" data-v="${i}${j}" aria-pressed="${idea.plan[i] === j}">${t}<small>${G.dotacion(s, i, j)} ${XC().UNIDADES[i].p}</small></button>`).join('')}</div></div>`).join('') + `
      <div class="gasto"><b>Lo que queda, para obras</b><div class="plan cuatro" role="group" aria-label="Parte para obras">${[.35, .5, .65, .8].map(p => `<button data-a="p" data-v="${p}" aria-pressed="${Math.abs(idea.pct - p) < .01}">${Math.round(p * 100)}%</button>`).join('')}</div></div>`}
      <ul class="efectos">${linea('Lo que pasa de este año, más o menos', sol(x.viejo), 'sube')}${linea(`Ingresos de ${y}`, '+' + sol(x.entra), 'sube')}${linea('Servicios, asesores y convenios', '-' + sol(x.serv), 'baja')}${linea('Mantener tus obras', (x.cuida > 0 ? '-' : '') + sol(x.cuida), 'baja')}${linea('<b>Para obras</b>', sol(x.obras))}${linea(s.ni === 2 ? '<b>Para pedidos de las regiones</b>' : '<b>Para reclamos de vecinos</b>', sol(x.vec))}</ul>
      ${x.falta < .4 ? '<p class="nota mal">Con este gasto, casi no queda para obras ni reclamos. Vas a terminar debiendo.</p>' : x.libre < base.libre * .7 ? '<p class="nota">Más servicios, menos obras.</p>' : ''}
      ${envia ? `<div class="pie"><button class="btn" data-a="envia">Firmar y enviar al Congreso</button></div>` : `<h3>Votación en ${cuerpo()}</h3><p>Necesitas <b>${v.hacen} de ${v.n} votos</b>.</p><div>${J.hemiciclo(v)}${J.leyenda(v)}</div>${J.bancas(v, idea.tr)}
      <div class="pie"><button class="btn" data-a="ya" ${v.pasa && puede ? '' : 'disabled'}>${!v.pasa ? `Te ${v.falta === 1 ? 'falta 1 voto' : `faltan ${v.falta} votos`}` : puede ? `Llevar a votación con ${v.favor} votos` : 'No te alcanza para los acuerdos'}</button>${v.costo ? `<span class="gris chico">Los acuerdos cuestan ${sol(v.costo)}.</span>` : ''}</div>`}`, {
      v: J.regresa, envia: () => { if (!cambia(() => G.enviaPIA(s, idea.plan, idea.pct))) return; idea = null; SONIDO.toca('logro'); J.regresa(); }, g: k => { idea.plan[+k[0]] = +k[1]; dibuja(); }, p: k => { idea.pct = +k; dibuja(); }, trato: k => { const [i, t] = k.split(':'); if (idea.tr[i] === t) delete idea.tr[i]; else idea.tr[i] = t; dibuja(); },
      ya: () => { const a = M.foto(s), w = G.votaPIA(s, idea.plan, idea.pct, idea.tr); if (!w) return; idea = null; J.cuentaVotos({ n: `Presupuesto de ${y}` }, { ok: true, v: w, txt: `${s.ni === 2 ? 'El Congreso' : 'El concejo'} aprueba tu presupuesto. Rige desde enero de ${y}.`, costo: w.costo, cau: [] }, a, 'Presupuesto aprobado'); } });
  }

  // ---------- convenios ----------
  function convenios() {
    const s = J.s; if (J.ocupado || !on()) return; J.sale(); MAPA.elige('');
    pon(`<button class="volver" data-a="v">Volver</button><h2>${['Convenios', 'Convenios de la ciudad', 'Leyes y tratados'][s.ni]}</h2><p>${['Lo que tu municipalidad no puede sola: policía, avenidas metropolitanas, distritos vecinos y cooperación de otros países.', 'Lo que Lima no puede sola: policía, ministerios, distritos de la costa y otros países.', 'Lo que necesita del Congreso o de otros países. El Senado aprueba los tratados y autoriza tus viajes.'][s.ni]} Un trámite a la vez.</p>
      <div class="lista">${XC().CONVENIOS.map(c => { const x = s.gd.conv[c.id], no = G.traba(s, c); return `<div class="meta ${x ? 'ya' : ''}"><b>${e(c.n)}</b>${x ? `<span class="marca ${x.ok ? 'si' : 'duda'}">${x.ok ? 'Firmado' : 'En trámite'}</span>` : ''}<small>Con: ${e(c.con)}</small><p>${e(c.d)}</p><p class="sube"><b>${e(c.da)}</b></p><small>${sol(c.c)}${c.mes ? ` y ${sol(c.mes)} por mes` : ''}. Demora ${meses(c.meses)}.${c.voto === 'senado' ? ' Lo aprueba el Senado.' : c.voto ? ' Lo aprueba el Congreso.' : c.concejo ? ' Lo aprueba el concejo.' : s.ni === 2 ? ' Lo firmas con tu ministro.' : ' Lo firmas tú.'}${c.viaje ? ' Incluye un viaje: usa todas tus reuniones del mes.' : ''}${c.h ? ` Pide reputación ${c.h}.` : ''}</small>${x ? x.ok ? '' : `<small>Estará listo en ${M.periodo(s, x.t).toLowerCase()}.</small>` : `<button class="btn sec" data-a="firma" data-v="${c.id}" ${no ? 'disabled' : ''}>${no ? e(no) : c.voto ? `Llevar al ${c.voto === 'senado' ? 'Senado' : 'Congreso'}` : c.concejo ? 'Llevar al concejo' : 'Firmar el convenio'}</button>`}</div>`; }).join('')}</div>`,
      { v: () => { J.agenda(); }, firma: id => { if (!cambia(() => G.firma(s, id))) return; SONIDO.toca('logro'); queda(convenios); } });
  }

  // ---------- equipo: delegar y asesores ----------
  const llave = (a, v, si, t, d) => `<button class="llave" role="switch" aria-checked="${!!si}" data-a="${a}" data-v="${v}"><span><b>${t}</b><small>${d}</small></span><i aria-hidden="true"></i></button>`;
  const delega = i => { const s = J.s, y = s.ger[i]; return llave('dele', i, s.gd.del[i], 'Que atienda reclamos por ti', `Uno por mes, sin gastar tus reuniones. ${y.sabe ? y.cap >= 56 ? 'Elige bien.' : y.cap >= 46 ? 'A veces no elige lo mejor.' : 'Suele elegir mal.' : 'Todavía no sabes qué tan bien elige.'}`); };
  function cabezaEquipo() {
    const s = J.s, y = s.gd.gm, X = GERENTES, d = y.def && y.sabe && X.DEFECTOS[y.def];
    return `${reuniones()}<p class="chico gris">Cada reclamo que ves tú y cada gestión de dinero usan una reunión.</p>
      <section class="area"><h3>${XC().jefatura}</h3>${J.quien(y)}${J.capac(y)}${J.virtud(y, 3)}${d ? `<p class="nota mal">${e(M.texto(s, d.n, 3, y))}.</p>` : `<p class="nota ${y.sabe ? '' : 'duda'}">${y.sabe ? 'Sin defectos conocidos' : 'Todavía no conoces sus defectos'}.</p>`}
        <p class="chico">${s.ni === 2 ? 'Es quien coordina a los ministros y firma contigo las decisiones grandes.' : 'Coordina a los demás gerentes.'} Con 48 o más de capacidad, tu equipo atiende un reclamo más por mes.</p>${s.ni === 2 ? '<p class="nota">Todo lo que firmas necesita la firma de un ministro. Los de perfil técnico no firman nada que suba tu riesgo legal.</p>' : ''}
        <div class="acciones">${y.sabe ? '' : `<button class="btn sec" data-a="informe" data-v="3" ${s.p < X.INFORME ? 'disabled' : ''}>Pedir informe<small>${sol(X.INFORME)}</small></button>`}<button class="btn sec" data-a="cambia" data-v="3" ${s.p < X.SALIDA || y.t === s.t ? 'disabled' : ''}>Cambiar<small>${y.t === s.t ? 'Desde el próximo mes' : sol(X.SALIDA)}</small></button></div>
        ${llave('delo', '', s.gd.delo, 'Que tu equipo decida los trámites de obras', 'Expedientes, terrenos y licitaciones. El resultado depende de quien dirige cada servicio.')}</section>
      <section class="area"><h3>Tus asesores</h3><p class="chico">Tienes ${XC().PUESTOS} puestos de confianza. Cada uno cuesta ${sol(D.SUELDO)} por mes.</p>${XC().ASESORES.map(a => { const si = s.gd.ase.includes(a.id); return !si && s.gd.ase.length >= XC().PUESTOS ? `<div class="llave no"><span><b>${e(a.n)}</b><small>${e(a.d)}</small></span></div>` : llave('ase', a.id, si, e(a.n), e(a.d)); }).join('')}</section>
      <button class="fila" data-a="convenios"><span class="ico" style="background:var(--mar)">${ico('carta')}</span><span><b>${s.ni === 2 ? 'Leyes, tratados y viajes' : 'Convenios y cooperación internacional'}</b><small>${(c => c ? `En trámite: ${e(baja(c.n))}` : `${cuenta(XC().CONVENIOS.filter(c => G.listoC(s, c.id)).length, 'firmado', 'firmados')} de ${XC().CONVENIOS.length}`)(G.enTramite(s))}</small></span></button>`;
  }

  const acc = { ...AL.acc,
    serv: i => { serv = +i; zonaVe = ''; J.agenda(); }, modo: k => { if (k === 'mano') J.s.gd.rep[serv] = 'mano'; else G.reparte(J.s, serv, k); J.guarda(); queda(J.agenda); },
    menos: z => { G.mueve(J.s, serv, z, -1); zonaVe = z; J.guarda(); queda(J.agenda); }, mas1: z => { G.mueve(J.s, serv, z, 1); zonaVe = z; J.guarda(); queda(J.agenda); },
    compra: () => { if (cambia(() => G.compra(J.s, serv))) { SONIDO.toca('logro'); queda(J.agenda); } },
    pasa: k => { if (cambia(() => G.pasa(J.s, k))) queda(J.agenda); }, pia, convenios,
    dele: i => { J.s.gd.del[+i] = !J.s.gd.del[+i]; J.guarda(); queda(J.agenda); }, delo: () => { J.s.gd.delo = !J.s.gd.delo; J.guarda(); queda(J.agenda); }, ase: id => { G.contrata(J.s, id); J.guarda(); queda(J.agenda); }
  };
  const TAB = { calle: ['Servicios', tabCalle], anio: ['Presupuesto', tabAnio], metas: ['Plan de gobierno', tabPlan], get mesa() { return [XC().MESA ? XC().MESA.tab : '', AL.tabMesa]; } }, haytab = t => !!TAB[t] && (t !== 'mesa' || on() && alto());
  return { on, pendientes, oculta, encargado, sobran, tramite, etapas, estadoObra, medida, reuniones, eligePlan, cobrado, enMapa, eligeZona, dimMapa, cabezaEquipo, delega, convenios, acc, TAB, haytab, meses, enCongreso: () => on() ? AL.enCongreso() : '', disuelve: AL.disuelve, get mesa() { return on() && alto() ? XC().MESA.tab : ''; } };
};
