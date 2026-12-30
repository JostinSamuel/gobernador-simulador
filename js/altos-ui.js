// Pantallas de la Gestión detallada que solo existen en Lima y en la presidencia: acuerdos con alcaldes o gobernadores, directorio de la ATU,
// censura de ministros, Senado y estado de emergencia. La arma gestion-ui.js; las reglas están en altos.js y los textos en cargos.js.
globalThis.ALTOSUI = J => {
  const { M, e, ico, efs, pon, queda, cambia, sol, meses } = J, G = M.GD; let tipo = 'seg', idea = null, tr = {};
  const nz = z => e(M.zdef(J.s, z).n), fx = t => efs(M.resumen(J.s, t, 0)), listo = () => { SONIDO.toca('logro'); };

  function pendientes() {
    const s = J.s, l = []; if (!s.ni) return l;
    if (s.gd.cens) { const y = G.ministro(s), v = M.votos(s); if (y) l.push({ id: 'cens', n: `Quieren censurar a ${y.n}`, d: `Votan los diputados. Hoy tienes ${v.favor} de ${v.n} contigo`, no: v.pasa ? 'Si lo dejas, la censura no pasa' : 'Si lo dejas, pierde el puesto y tú, apoyo', b: 'Ver qué hacer', f: censura, aparte: true }); }
    if (G.tocaATU(s)) l.push({ id: 'atu', n: 'Sesión de la ATU', d: 'El directorio que decide los buses de Lima y Callao', no: 'Si no llevas nada, esperas a la próxima sesión', b: 'Llevar una propuesta', f: atu });
    return l;
  }

  // ---------- acuerdos por zona ----------
  function tabMesa() {
    const s = J.s, T = G.X(s).MESA, l = s.zonas.slice().sort((a, b) => a.a - b.a), n = G.acuerdos(s);
    return `<p>${e(T.t)}</p><div class="cupo"><span>Zonas con acuerdo</span><b>${n} de ${s.zonas.length}</b></div>
      ${s.ni === 1 ? `<button class="fila" data-a="atu"><span class="ico" style="background:var(--mar)">${ico('bus')}</span><span><b>Directorio de la ATU</b><small>${G.tocaATU(s) ? 'Sesiona este mes: lleva una propuesta' : `Próxima sesión: ${proxima()}`}</small></span></button>` : ''}
      <div class="lista">${l.map(z => { const m = G.mesaDe(s, z.id), a = G.defM(s, z.id); return `<div class="meta ${a ? 'ya' : ''}"><b>${nz(z.id)}</b><span class="marca ${a ? 'si' : 'duda'}">${a ? 'Con acuerdo' : 'Sin acuerdo'}</span>${a ? `<small>${e(a.n)}. ${e(a.d)}</small>${m.deb != null && !G.cumplioMesa(s, z.id) ? `<p class="nota mal">Les debes una obra. Empiézala antes de terminar ${M.periodo(s, m.deb).toLowerCase()}.</p>` : ''}` : `<small>Te aprueban ${Math.floor(z.a)}%. Firman gratis desde ${m.u}%.</small><button class="btn sec" data-a="mesa" data-v="${z.id}">Buscar un acuerdo</button>`}</div>`; }).join('')}</div>
      <p class="chico gris">Cada acuerdo usa una reunión. Se rompe si no cumples lo que prometes o si tu aprobación en la zona baja de 30%.</p>`;
  }
  const proxima = () => { const s = J.s, l = G.X(s).ATU.meses; for (let t = s.t + 1; t < M.turnos(s); t++) if (l.includes(M.fecha(s, t).k)) return M.periodo(s, t).toLowerCase(); return 'ya no hay en este mandato'; };
  function mesa(z) {
    const s = J.s, T = G.X(s).MESA; if (J.ocupado || G.defM(s, z)) return; J.sale(); MAPA.elige(z); const l = G.formas(s, z);
    pon(`<button class="volver" data-a="v">Volver</button><div><h2>${e(T.quien)} ${nz(z)}</h2><p>Elige qué harán juntos y qué les das a cambio.</p></div>
      <h3>El acuerdo</h3><div class="lista">${T.tipos.map(t => `<button class="llave" role="radio" aria-checked="${tipo === t.id}" data-a="tipo" data-v="${t.id}"><span><b>${e(t.n)}</b><small>${e(t.d)}</small></span><i aria-hidden="true"></i></button>`).join('')}</div>
      <h3>A cambio</h3><div class="lista">${l.map(f => `<button class="trato" data-a="ya" data-v="${f.id}" ${f.no ? 'disabled' : ''}><b>${e(f.n)}</b><small>${f.no ? e(f.no) : f.id === 'plata' ? `Cuesta ${sol(f.c)} de la partida para reclamos` : f.id === 'obra' ? 'Tienes 10 meses para empezarla' : 'No cuesta nada'}</small></button>`).join('')}</div>`,
      { v: J.agenda, tipo: t => { tipo = t; queda(() => mesa(z)); }, ya: f => { if (!cambia(() => G.acuerda(s, z, tipo, f))) return; listo(); J.agenda(); } });
  }

  // ---------- directorio de la ATU ----------
  function atu() {
    const s = J.s; if (J.ocupado) return; J.sale(); const l = G.propuestas(s), toca = G.tocaATU(s), zs = G.zonaATU(s);
    if (!idea || idea.s !== s || idea.t !== s.t || !l.some(p => p.id === idea.id)) { idea = { s, t: s.t, id: (l[0] || {}).id, z: zs[0] }; tr = {}; }
    const p = l.find(p => p.id === idea.id), cor = p && p.id === 'corredor', z = cor ? idea.z : null; MAPA.elige(z || ''); const v = p && G.directorio(s, p.id, z, tr), ya = Object.keys(s.gd.atu.ok);
    pon(`<button class="volver" data-a="v">Volver</button><div><h2>Directorio de la ATU</h2><p>Son 8 votos: 4 del Gobierno y 4 de las municipalidades. Necesitas ${G.X(s).ATU.hacen}.</p></div>
      ${ya.length ? `<p class="nota">Corredores autorizados: ${ya.map(nz).join(', ')}. Ahí la obra cuesta 20% menos.</p>` : ''}${toca ? '' : `<p class="nota duda">Hoy no hay sesión. Próxima: ${proxima()}. Así votarían ahora.</p>`}
      ${p ? `<div class="lista">${l.map(q => `<button class="llave" role="radio" aria-checked="${q.id === p.id}" data-a="p" data-v="${q.id}"><span><b>${e(q.n.replace('{zona}', M.zdef(s, idea.z || s.zonas[0].id).n))}</b><small>${e(q.d)} ${fx(q.fx)}</small></span><i aria-hidden="true"></i></button>`).join('')}</div>
      ${cor ? `<h3>¿En qué zona?</h3><div class="plan zonas-atu" role="group" aria-label="Zona">${zs.map(q => `<button data-a="z" data-v="${q}" aria-pressed="${q === z}">${nz(q)}<small>Transporte ${Math.round(M.zest(s, q).q[1])}</small></button>`).join('')}</div>` : ''}
      <h3>Cómo votan</h3><div class="sillas" role="img" aria-label="${v.favor} votos a favor de 8">${v.l.flatMap(y => Array.from({ length: y.k }, () => `<i class="${y.si ? 'si' : y.trato ? 'trato-si' : ''}"></i>`)).join('')}</div>
      ${v.l.map(y => `<div class="banca ${y.si || y.trato ? 'si' : ''}"><b>${e(y.n)}</b><span class="num">${y.k}</span><p>${e(y.por)}.</p>${!y.si && y.da ? `<button class="trato" data-a="da" data-v="${y.id}" aria-pressed="${!!y.trato}"><b>${e(y.da)}</b><small>${[y.c ? `cuesta ${sol(y.c)}` : '', y.fx ? J.llano(M.resumen(s, y.fx, 0)) : ''].filter(Boolean).join(', ')}</small></button>` : ''}</div>`).join('')}
      ${toca ? '<button class="btn sec" data-a="no">Dejar pasar esta sesión</button>' : ''}<div class="pie"><button class="btn" data-a="ya" ${toca && v.pasa && v.alcanza ? '' : 'disabled'}>${!toca ? 'Hoy no hay sesión' : !v.pasa ? `Te ${v.falta === 1 ? 'falta 1 voto' : `faltan ${v.falta} votos`}` : v.alcanza ? `Votar con ${v.favor} a favor` : 'No te alcanza la partida'}</button></div>` : '<p>Ya aprobaron todo lo que podías proponer.</p>'}`, {
      v: J.regresa, p: k => { idea.id = k; tr = {}; queda(atu); }, z: k => { idea.z = k; tr = {}; queda(atu); }, da: k => { tr[k] = !tr[k]; queda(atu); }, no: () => { G.pasaATU(s); J.guarda(); J.regresa(); },
      ya: () => { const r = cambia(() => G.votaATU(s, p.id, z, tr)); if (!r) return; idea = null; listo(); pon(`<h2>La ATU aprobó tu propuesta</h2><p>${r.favor} de 8 votos a favor. ${e(p.n.replace('{zona}', z ? M.zdef(s, z).n : ''))}: ${cor ? 'ya puedes empezar ahí un corredor de buses sin esperar su permiso' : 'empieza a funcionar este mes'}.</p><div class="pie"><button class="btn" data-a="s">Seguir</button></div>`, { s: J.regresa }); } });
  }

  // ---------- censura ----------
  let tc = {};
  function censura() {
    const s = J.s, y = G.ministro(s), C = G.X(s).CENSURA; if (J.ocupado || !y) return; J.sale(); MAPA.elige(''); const v0 = M.votos(s), v = M.votos(s, null, tc), paga = v.costo <= Math.min(s.p, G.resto(s, 'vec'));
    const va = (k, t) => () => { const r = cambia(() => G.respondeCensura(s, k, t)); if (!r) return; tc = {}; SONIDO.toca(r.ok ? 'logro' : 'falla'); pon(`<h2 class="${r.ok ? '' : 'baja'}">${k === 'confianza' ? r.ok ? 'Tienes la confianza' : 'Cayó el gabinete' : k === 'renuncia' ? 'Hay una renuncia' : 'No hubo censura'}</h2><p>${e(r.txt)}</p><div class="pie"><button class="btn" data-a="s">Seguir</button></div>`, { s: J.regresa }); };
    pon(`<button class="volver" data-a="v">Volver</button><div><h2>Censura contra ${e(y.n)}</h2><p>Los diputados pueden sacar a un ministro con más de la mitad de sus votos: ${C.hacen} de ${C.n}. El tuyo dirige ${e(M.areaN(s, s.gd.cens.i).toLowerCase())}.</p></div>
      <div>${J.hemiciclo(v)}${J.leyenda(v)}</div>
      <h3>Qué puedes hacer</h3><div class="lista">
        <button class="trato" data-a="def" ${v.pasa && paga ? '' : 'disabled'}><b>Defenderlo con votos</b><small>${!v.pasa ? `Te ${v.falta === 1 ? 'falta 1 voto' : `faltan ${v.falta} votos`}. Consíguelos con los tratos de abajo` : paga ? `Se queda. ${v.costo ? `Los tratos cuestan ${sol(v.costo)}. ` : ''}${fx(C.defiende)}` : 'No te alcanza la partida para esos tratos'}</small></button>
        <button class="trato" data-a="ren"><b>Pedirle la renuncia</b><small>Nombras a otra persona. ${fx(C.renuncia)}</small></button>
        <button class="trato" data-a="conf"><b>Jugarte todo el gabinete</b><small>Tu premier pide la confianza, sin tratos. ${v0.pasa ? `Hoy la ganas: ${fx(C.gana)}` : `Hoy la pierdes: caen los cuatro. ${fx(C.cae)}`}${s.gd.neg === 1 && !v0.pasa ? '. Sería la segunda vez, y podrías disolver la Cámara de Diputados' : ''}</small></button></div>
      <h3>Tratos para defenderlo</h3>${J.bancas(v, tc)}`, { v: J.regresa, trato: k => { const [i, t] = k.split(':'); if (tc[i] === t) delete tc[i]; else tc[i] = t; queda(censura); }, def: va('defiende', { ...tc }), ren: va('renuncia'), conf: va('confianza') });
  }

  // ---------- dentro de otras pantallas ----------
  // En la pantalla del Congreso: el Senado y la disolución
  function enCongreso() {
    const s = J.s; if (s.ni !== 2) return ''; const v = G.senado(s), no = G.trabaDis(s), d = G.sinDiputados(s);
    return `<h3>El Senado</h3><p>Son 60. Aprueba tratados, autoriza tus viajes y decide si se alarga una emergencia. Hoy votarían contigo <b>${v.favor}</b> y hacen falta ${v.hacen}.</p>
      <h3>Disolver la Cámara de Diputados</h3>${d ? `<p class="nota duda">Está disuelta. La nueva asume en ${M.periodo(s, s.gd.disu).toLowerCase()}. Hasta entonces no se votan obras grandes.</p>` : `<p>Se puede cuando ya cayeron dos gabinetes por su voto. Hay elecciones en cuatro meses y el Senado sigue.</p><button class="btn sec" data-a="dis" ${no ? 'disabled' : ''}>${no ? e(no) : `Disolverla<small>${J.llano(M.resumen(s, G.FXDIS(s), 0))}</small>`}</button>`}`;
  }
  function disuelve() { const s = J.s; if (G.trabaDis(s)) return; pon(`<h2>¿Disolver la Cámara de Diputados?</h2><p>Es legal, pero muy fuerte. En cuatro meses habrá nuevos diputados, y su tamaño dependerá de tu aprobación: hoy es ${Math.round(M.aprob(s))}%.</p><p>${fx(G.FXDIS(s))}</p><div class="pie"><button class="btn" data-a="si">Sí, disolverla</button><button class="btn sec" data-a="no">No</button></div>`, { no: J.regresa, si: () => { if (cambia(() => G.disuelve(s))) SONIDO.toca('aviso'); J.regresa(); } }); }
  // En Servicios, junto a la Policía
  function enCalle(serv) {
    const s = J.s; if (s.ni !== 2 || serv) return ''; const E = s.gd.eme, C = G.X(s).EMERGENCIA, v = G.senado(s), l = s.zonas.filter(z => !G.trabaEme(s, z.id)).sort((a, b) => a.q[0] - b.q[0]).slice(0, 3);
    return `<section class="area"><h3>Estado de emergencia</h3>${E ? `<p>Rige en <b>${nz(E.z)}</b> y termina al cerrar ${M.periodo(s, E.fin - 1).toLowerCase()}. Ahí la Policía rinde 60% más.</p><button class="btn sec" data-a="alarga" ${v.pasa && E.pr !== s.t ? '' : 'disabled'}>Alargarlo ${meses(C.dura)}<small>${E.pr === s.t ? 'Ya lo alargaste este mes' : v.pasa ? `El Senado lo aprueba con ${v.favor} de 60${E.n > 1 ? `. La gente se cansa: ${J.llano(M.resumen(s, C.cansa, 0))}` : ''}` : `El Senado no lo aprueba: tienes ${v.favor} y hacen falta 31`}</small></button><button class="btn sec" data-a="levanta">Levantarlo hoy</button>`
      : `<p>Dura 60 días como máximo. Para alargarlo necesitas al Senado. La Policía rinde 60% más en esa zona y cuesta ${sol(C.mes)} por mes.</p>${l.length ? l.map(z => `<button class="btn sec" data-a="eme" data-v="${z.id}">Declararlo en ${nz(z.id)}<small>Seguridad ${Math.round(z.q[0])}. ${J.llano(M.resumen(s, C.fx, 0))}</small></button>`).join('') : `<p class="chico gris">Hoy ninguna zona lo justifica: la seguridad está sobre ${C.tope} o acaba de terminar uno.</p>`}`}</section>`;
  }
  const acc = {
    mesa, atu, eme: z => { if (cambia(() => G.declara(J.s, z))) { SONIDO.toca('aviso'); queda(J.agenda); } }, alarga: () => { if (cambia(() => G.prorroga(J.s))) queda(J.agenda); }, levanta: () => { if (cambia(() => G.levanta(J.s))) queda(J.agenda); }
  };
  return { pendientes, tabMesa, enCongreso, disuelve, enCalle, acc };
};
