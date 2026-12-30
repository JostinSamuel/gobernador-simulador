// Gestión detallada: las reglas del modo mes a mes. Los textos y números están en detalle.js.
// motor.js la arma con GESTION(piezas) y la llama donde el modo cambia algo. Todo su estado vive en s.gd. Lo propio de Lima y de la presidencia está en altos.js:
// pg: metas elegidas [{ id, amb }]. base: cómo recibiste el distrito. an: presupuesto del año { obras, vec, eo, ev, mod, cam, pct } en unidades.
// prox: presupuesto aprobado para el año que viene. proy: en la presidencia, el proyecto enviado en agosto. fl: unidades por servicio y zona. ex: unidades compradas o donadas. rep: cómo se reparten.
// del: servicios donde tu gerente atiende por ti. delo: tu equipo decide los trámites de obras. gm: gerente municipal. hora: reuniones usadas este mes.
(function (g) {
  const D = g.DETALLE;
  g.GESTION = K => {
    const { aplica, mira, mensaje, azar, elige, zest, zdef, nivel, lim, r2, media, tira, votos, causas, areaDe, peso, leer, R, nombraA } = K, r1 = x => Math.round(x * 10) / 10;
    const on = s => !!s.gd && s.modo === 'detallada' && s.fase === 'gestion', X = s => D.NIV[s.ni], corre = s => nivel(s).inicio[1] - 1 + s.t, mes = s => corre(s) % 12, baja = t => t[0].toLowerCase() + t.slice(1);
    const entrada = s => on(s) ? X(s).ESTACION[mes(s)] : 1;
    // El año del presupuesto va de enero a diciembre. La presidencia empieza y termina en julio, así que su primer y su último año son de seis meses.
    const restan = s => Math.min(12 - mes(s), K.turnos(s) - s.t), proximo = s => Math.max(0, Math.min(12, K.turnos(s) - s.t - restan(s))), suma = (s, de, n) => X(s).ESTACION.slice(de, de + n).reduce((a, x) => a + x, 0);
    const A = g.ALTOS({ aplica, mira, azar, lim, r2, media, votos, zdef, zest, nivel, leer, aprob: K.aprob, armaConcejo: K.armaConcejo, turnos: s => K.turnos(s), cumpleTratos: (s, v) => K.cumpleTratos(s, v), on, X, mes, resto: (s, k) => resto(s, k), ejecuta: s => ejecuta(s), tieneHora: s => tieneHora(s), dims: (s, i) => dimsDe(s, i) });

    // ---------- tamaño de las cosas ----------
    // En un mes pasa más seguido, pero cada cosa pesa menos: así un año de este modo pesa parecido a un año de la carrera rápida
    const fxK = (fx, k) => (fx || '').split(' ').filter(Boolean).map(x => { const m = x.match(/^(.*?)([+-][\d.]+)$/); if (!m) return x; const c = m[1][0] === '$' || m[1][0] === 'i' ? 100 : 10, n = Math.round(+m[2] * k * c) / c; return n ? m[1] + (n > 0 ? '+' : '') + n : ''; }).filter(Boolean).join(' ');
    function achica(d, k) { return { ...d, no: d.no && fxK(d.no, k), op: d.op.map(o => { const x = o.slice(); x[1] = o[1] ? Math.max(.01, r2(o[1] * k)) : 0; x[3] = fxK(o[3], k); x[4] = fxK(o[4], k); x.cau = o.cau; if (o.acta) x.acta = true; return x; }) }; }

    // ---------- servicios en la calle ----------
    const necesita = (s, z) => { const l = nivel(s).zonas, m = l.reduce((a, x) => a + x.pop, 0) / l.length; return 2.3 * lim(zdef(s, z).pop / m, .5, 2); };
    const dotacion = (s, i, plan = s.tope[i]) => Math.max(1, Math.round(s.zonas.reduce((a, z) => a + necesita(s, z.id), 0) * D.FLOTA.por[plan])) + s.gd.ex[i];
    const dimsDe = (s, i) => nivel(s).planes[i][1], tiene = (s, i, z) => s.gd.fl[i][z] || 0, puestas = (s, i) => s.zonas.reduce((a, z) => a + tiene(s, i, z.id), 0);
    const cubre = (s, i, z, n = tiene(s, i, z)) => n * X(s).CONVENIOS.reduce((a, c) => c.rinde && c.rinde[0] === i && listoC(s, c.id) ? a * c.rinde[1] : a, 1) * A.rinde(s, i, z) / necesita(s, z);
    // Cuánto sube o baja el servicio cada mes en esa zona
    const efecto = (s, i, z, n) => { const c = cubre(s, i, z, n), L = X(s).CALLE || D.CALLE; return c < 1 ? L.sin + (L.justo - L.sin) * c : Math.min(L.tope, L.justo + (c - 1) * L.mas); };
    const estado = (s, i, z) => { const e = efecto(s, i, z); return e > .1 ? 'mejora' : e > -.3 ? 'se mantiene' : 'empeora'; };
    // 'parejo': igual cobertura en todas. 'peor': primero donde el servicio está más bajo. 'mano': lo decides tú
    function reparte(s, i, modo) {
      const G = s.gd, tot = dotacion(s, i); G.rep[i] = modo; const f = {}, q = z => dimsDe(s, i).reduce((a, d) => a + z.q[d], 0) / dimsDe(s, i).length; G.fl[i] = f;
      for (let k = 0; k < tot; k++) { const z = s.zonas.slice().sort((a, b) => (cubre(s, i, a.id) * 30 + (modo === 'peor' ? q(a) : 0)) - (cubre(s, i, b.id) * 30 + (modo === 'peor' ? q(b) : 0)))[0]; f[z.id] = (f[z.id] || 0) + 1; }
    }
    function ajusta(s) {
      s.gd.fl.forEach((f, i) => {
        if (s.gd.rep[i] !== 'mano') return reparte(s, i, s.gd.rep[i]); const tot = dotacion(s, i);
        while (puestas(s, i) > tot) { const z = s.zonas.filter(z => f[z.id]).sort((a, b) => cubre(s, i, b.id) - cubre(s, i, a.id))[0]; f[z.id]--; }          // sobran: salen de donde más hay
      });
    }
    // Mueve una unidad: d = 1 la manda a esa zona, d = -1 la retira
    function mueve(s, i, z, d) { const f = s.gd.fl[i]; if (d > 0 && puestas(s, i) >= dotacion(s, i) || d < 0 && !f[z]) return false; s.gd.rep[i] = 'mano'; f[z] = (f[z] || 0) + d; return true; }
    function compra(s, i) { const G = s.gd, c = D.FLOTA.compra; if (!on(s) || G.compro === s.t || c > s.p || c > resto(s, 'obras')) return null; G.compro = s.t; s.p -= c; s.inv += c; s.m.sale += c; G.an.eo += c; G.ex[i]++; G.comp++; if (G.rep[i] !== 'mano') reparte(s, i, G.rep[i]); return c; }
    function sirve(s) { nivel(s).planes.forEach(([, d], i) => { for (const z of s.zonas) { const e = efecto(s, i, z.id); for (const k of d) z.q[k] = lim(z.q[k] + e * (1 + z.q[k] / 200 * (e < 0 ? 1 : -1))); } }); }

    // ---------- presupuesto del año ----------
    const extra = s => on(s) ? s.gd.ase.length * D.SUELDO + s.gd.comp * D.FLOTA.mes + A.extraAlto(s) + X(s).CONVENIOS.reduce((a, c) => a + (s.gd.conv[c.id] ? c.mes || 0 : 0), 0) : 0;
    const costoServ = plan => plan.reduce((a, x) => a + R.costoPlan[x], 0), enAnio = s => nivel(s).inicio[0] + Math.floor(corre(s) / 12);
    // Cómo quedaría un presupuesto con ese gasto en servicios y esa parte para obras
    function proyecta(s, plan, pct, dentro = 0) {
      // `dentro`: meses que faltan para que empiece a regir
      const faltan = restan(s) - 1, n = dentro ? proximo(s) : restan(s), sale = faltan && dentro ? resto(s, 'obras') + resto(s, 'vec') + faltan * ((costoServ(s.plan) + extra(s)) + K.fijo(s) - s.ing) : pagos(s);
      const viejo = dentro ? Math.max(0, s.p + K.porCobrar(s) - (s.deuda || 0) - K.servicios(s) - K.fijo(s) - sale) : Math.max(0, s.p - (s.deuda || 0)), entra = s.ing * (n === 12 ? 12 : suma(s, dentro ? 0 : mes(s), n)), serv = (costoServ(plan) + extra(s)) * n, cuida = K.fijo(s, false) * n, libre = Math.max(0, viejo + entra - serv - cuida - .4);
      return { viejo, entra, serv, cuida, libre, obras: r2(libre * pct), vec: r2(libre * (1 - pct)), pct, plan, falta: viejo + entra - serv - cuida };
    }
    function abreAnio(s, plan, pct) { const x = proyecta(s, plan, pct); s.gd.an = { obras: x.obras, vec: x.vec, eo: 0, ev: 0, mod: 0, cam: {}, pct, plan: plan.slice(), m0: mes(s), n: restan(s) }; s.gd.prox = null; s.gd.proy = null; s.plan = plan.slice(); s.tope = plan.slice(); ajusta(s); }
    const resto = (s, k) => Math.max(0, r2(k === 'obras' ? s.gd.an.obras - s.gd.an.eo : s.gd.an.vec - s.gd.an.ev));
    const libresMod = s => s.gd.ase.includes('presupuesto') ? 4 : 2;
    // Los primeros cambios del año salen con tu resolución. Después, cada uno molesta al concejo.
    function cambio(s) { const A = s.gd.an; A.mod++; if (A.mod > libresMod(s)) { aplica(s, 'c-3'); return true; } return false; }
    const paso = s => r2(Math.max(.3, (s.gd.an.obras + s.gd.an.vec) * .08));
    function pasa(s, de) { const A = s.gd.an, x = Math.min(paso(s), resto(s, de)); if (!on(s) || x < .05) return null; const otra = de === 'obras' ? 'vec' : 'obras'; A[de] = r2(A[de] - x); A[otra] = r2(A[otra] + x); return { x, molesta: cambio(s) }; }
    // Cambiar el gasto en un servicio a mitad de año mueve dinero desde o hacia obras
    function alGastar(s, i, antes, ahora) {
      const A = s.gd.an, m = restan(s), d = (R.costoPlan[ahora] - R.costoPlan[antes]) * m; A.obras = Math.max(A.eo, r2(A.obras - d)); if (!A.cam[i]) { A.cam[i] = 1; cambio(s); } ajusta(s);
    }
    const ingresa = (s, x) => { if (!on(s) || x <= 0) return; const A = s.gd.an; A.obras = r2(A.obras + x * A.pct); A.vec = r2(A.vec + x * (1 - A.pct)); };
    // Las municipalidades lo arman y lo votan en diciembre. El presidente envía el proyecto en agosto y el Congreso lo vota en noviembre.
    const faseP = s => s.ni < 2 ? 'arma' : mes(s) === 7 ? 'envia' : 'vota';
    const tocaPIA = s => on(s) && !s.gd.prox && proximo(s) > 0 && (s.ni < 2 ? mes(s) === 11 : mes(s) === 7 ? !s.gd.proy : mes(s) === 10 && !!s.gd.proy);
    function enviaPIA(s, plan, pct) { if (!tocaPIA(s) || faseP(s) !== 'envia') return null; s.gd.proy = { plan: plan.slice(), pct }; aplica(s, 'h+1'); return true; }
    // El concejo vota el presupuesto del año siguiente. Tratos: igual que en las obras.
    function votaPIA(s, plan, pct, tratos = {}) { if (!tocaPIA(s) || faseP(s) === 'envia' || A.sinDiputados(s)) return null; if (s.gd.proy) ({ plan, pct } = s.gd.proy); const v = votos(s, null, tratos); if (!v.pasa || v.costo > s.p) return null; s.p -= v.costo; s.m.sale += v.costo; s.gd.an.ev += v.costo; K.cumpleTratos(s, v); s.gd.prox = { plan: plan.slice(), pct, v: [v.favor, v.n] }; aplica(s, 'c+2'); return v; }
    // Ejecución del año: de lo que tocaba gastar en obras hasta hoy, cuánto se gastó
    const ejecuta = s => { const A = s.gd.an, toca = A.obras * Math.max(1, mes(s) - (A.m0 || 0)) / (A.n || 12); return toca < .05 ? 100 : Math.min(100, Math.round(A.eo / toca * 100)); };

    // ---------- obras por etapas ----------
    const dura = (s, c) => lim(Math.round(2.4 + c * 1.1), 3, 7), selec = (s, c) => c * nivel(s).escala >= 5 ? 3 : 2;          // desde S/ 5 millones la licitación es más larga
    const total = (s, c, directa) => 2 + 1 + (directa ? 1 : selec(s, c)) + dura(s, c) + 1;
    const activas = s => s.obras.filter(o => !o.lista), debeObra = o => Math.max(0, r2(o.c - (o.pag || 0))), comprometido = s => activas(s).reduce((a, o) => a + (o.et == null ? 0 : debeObra(o)), 0);
    // ¿Hay presupuesto para otra obra? Lo que no se alcance a pagar este año sale del siguiente
    const cuanto = s => Math.max(0, r2(resto(s, 'obras') + (K.turnos(s) - s.t > 12 ? s.gd.an.obras * .6 : 0) - comprometido(s))), cabe = (s, c) => c <= cuanto(s) + 1e-6;
    const cuota = o => o.et === 3 && !o.ev ? r2(debeObra(o) / Math.max(1, o.q)) : 0, pagos = s => on(s) ? activas(s).reduce((a, o) => a + cuota(o), 0) : 0;
    const quedan = (s, o) => o.lista ? 0 : o.q + [1 + (o.modo === 'directa' ? 1 : selec(s, o.c)) + o.mes + 1, (o.modo === 'directa' ? 1 : selec(s, o.c)) + o.mes + 1, o.mes + 1, 1, 0][o.et];
    const prepara = (s, o) => Object.assign(o, { et: 0, q: 1, cal: X(s).CONVENIOS.some(c => c.cal && listoC(s, c.id)) ? 1 : 0, pag: 0, mes: dura(s, o.c), ev: 'exp', lio: azar(s) < .35, par: 0 });
    function avance(o) { const p = o.lista ? 100 : Math.round([4, 12, 20, 30 + 60 * (1 - Math.min(o.q, o.mes) / o.mes), 94][o.et]); return { p, etapa: o.lista ? 'Terminada' : D.ETAPAS[o.et] }; }
    function evento(s, uid) {
      const o = s.obras.find(o => o.uid === uid), d = o && !o.lista && o.ev && X(s).EVENTOS[o.ev]; if (!d) return null;
      return { ...d, obra: o, op: d.op.map(a => { const x = a.slice(0, 8); x[1] = r2(a[1] * o.c); x.cau = a.cau; x.x = a[8] || {}; return x; }) };
    }
    // Qué le hace a la obra cada opción, en palabras
    function dice(s, o, x) {
      if (!x) return []; const l = []; const m = x.q ? x.q + (o.ev === 'exp' ? 1 - (x.cal === 2 && s.gd.ase.includes('proyectos') ? 1 : 0) : 0) : 0;
      if (o.ev === 'exp') l.push([`Expediente en ${m || 1} ${(m || 1) === 1 ? 'mes' : 'meses'}`, true]); else if (x.q) l.push([`${x.q} ${x.q === 1 ? 'mes' : 'meses'} más`, false]);
      if (x.cal) l.push([x.cal > 0 ? 'menos riesgo de problemas en la construcción' : 'más riesgo de problemas en la construcción', x.cal > 0]);
      if (x.c) l.push([`costo ${x.c > 1 ? '+' : '-'}${Math.round(Math.abs(x.c - 1) * 100)}%`, x.c < 1]); if (x.d) l.push([`resultado -${Math.round((1 - x.d) * 100)}%`, false]); return l;
    }
    function resuelve(s, uid, i, solo) {
      const E = evento(s, uid), a = E && E.op[i]; if (!a || a[1] > s.p || A.refrendo(s, a, areaDe(s, E.obra.dim))) return null; const o = E.obra, r = tira(s, a, o.z, o.dim, false, o.lugar, `${E.n}: ${baja(a[0])}`), x = r.ok ? a.x.si : a.x.no;
      s.inv += a[1]; s.gd.an.eo = r2(s.gd.an.eo + a[1]); const era = o.ev; o.ev = null; o.avi = false;
      if (x) { if (x.cal) o.cal += x.cal; if (x.q) o.q += x.q; if (x.c) o.c = r2(Math.max(o.pag + .01, o.c * x.c)); if (x.d) { o.d = Math.max(1, Math.round(o.d * x.d)); if (o.a) o.a = Math.max(1, Math.round(o.a * x.d)); } }
      if (era === 'exp' && x && x.cal === 2 && s.gd.ase.includes('proyectos')) o.q = Math.max(1, o.q - 1);
      return { ...r, obra: o, solo };
    }
    // Tu equipo decide el trámite: un gerente capaz toma la mejor opción
    function solo(s, o, n) {
      const y = s.ger[areaDe(s, o.dim)], E = evento(s, o.uid); if (!y || !E) return false; const i = y.cap >= 56 ? E.bien : E.mal, r = resuelve(s, o.uid, i, true) || resuelve(s, o.uid, E.op.findIndex(a => !a[1]), true); if (!r) return false;
      n.push({ m: r.ok && i === E.bien ? 0 : 1, z: o.z, t: `${y.n} decidió en ${o.lugar}: ${baja(E.op[i][0])}. ${r.txt}` }); return true;
    }
    // Un mes de trabajo en la obra. Devuelve true cuando está lista para entregar.
    function trabajaObra(s, o, n) {
      if (o.ev && !(s.gd.delo && solo(s, o, n))) { o.par++; if (!o.avi) { o.avi = true; n.push({ m: 1, z: o.z, t: `La obra en ${o.lugar} no avanza: espera tu decisión.` }); } return false; }
      o.sin = false;
      if (o.et === 3) {
        const c = cuota(o); if (c > s.p + 1e-6 || c > resto(s, 'obras') + .02) { o.sin = true; o.par++; n.push({ m: 1, z: o.z, t: `Se paró la obra en ${o.lugar}: ${c > s.p ? 'no hay dinero' : 'se acabó la partida de obras de este año'}.` }); return false; }
        mira(s, 'Pagos a constructoras', () => { s.p -= c; }); o.pag = r2(o.pag + c); s.inv += c; s.m.sale += c; s.gd.an.eo = r2(s.gd.an.eo + c);
        const y = s.ger[areaDe(s, o.dim)], tarde = !y || y.vir !== 'orden' && (y.def === 'lento' || y.cap < R.flojo - (s.perfil === 'tecnico' ? 12 : 0));
        if (o.q === 1 && tarde && !o.atraso) { o.atraso = true; n.push({ m: 1, z: o.z, t: `Se atrasa un mes la obra en ${o.lugar}: ${y ? `${y.n} no llegó con los plazos` : 'nadie la supervisa'}.` }); return false; }
      }
      if (--o.q > 0) {
        if (o.et === 3 && !o.adi && o.cal < 0 && o.q <= Math.ceil(o.mes / 2)) { o.adi = true; o.ev = 'adicional'; }
        else if (o.et === 3 && !o.aban && o.cal <= -3 && o.q <= 1) { o.aban = true; o.ev = 'abandono'; }
        return false;
      }
      if (o.et === 0) { o.et = 1; o.q = 1; if (s.ni === 1 && o.dim === 1) { if (!A.permiso(s, o.z)) o.ev = 'atu'; } else if (o.lio) o.ev = 'terreno'; }
      else if (o.et === 1) { o.et = 2; o.q = o.modo === 'directa' ? 1 : selec(s, o.c); if (o.modo !== 'directa') o.ev = 'bases'; }
      else if (o.et === 2) {
        if (o.modo !== 'directa' && !o.imp && azar(s) < .18) { o.imp = true; o.q = 1; n.push({ m: 1, z: o.z, t: `Un postor apeló la licitación de la obra en ${o.lugar}. El tribunal la suspende un mes.` }); return false; }
        o.et = 3; o.q = o.mes; o.emp = elige(s, D.EMPRESAS); n.push({ m: 0, z: o.z, t: `${o.emp} ${o.modo === 'directa' ? 'recibió el contrato' : 'ganó la licitación'} y empieza a construir en ${o.lugar}.` });
      } else if (o.et === 3) { o.et = 4; o.q = 1; if (o.cal <= -1) o.ev = 'recepcion'; }
      else return true;
      return false;
    }

    // ---------- delegar ----------
    // Cada gerente atiende un reclamo por mes en su servicio. El gerente municipal suma uno más, en cualquiera de los servicios delegados.
    const cupoDel = s => s.gd.del.map(x => x ? 1 : 0);
    function delega(s, n) {
      const G = s.gd, cupo = cupoDel(s); let mas = G.gm && G.gm.cap >= 48 && G.del.some(Boolean) ? 1 : 0;
      for (const p of s.prob.filter(p => !p.hecho).sort((a, b) => (b.g || 0) - (a.g || 0))) {
        const i = areaDe(s, p.dim), y = s.ger[i]; if (!y || !G.del[i]) continue; if (cupo[i]) cupo[i]--; else if (mas) mas--; else continue;
        const d = K.defP(s, p), l = d.op.map((o, j) => ({ o, j, ok: causas(s, o, p.z, p.dim).every(c => c.k === 'x' || c.ok) })).filter(x => !x.o.acta && !A.refrendo(s, x.o, i) && x.o[1] <= Math.min(s.p, resto(s, 'vec'))); if (!l.length) continue;
        const vale = x => peso(x.ok ? x.o[3] : x.o[4]) - x.o[1] * 2; l.sort((a, b) => vale(b) - vale(a)); const x = y.cap >= 56 ? l[0] : y.cap >= 46 ? l[Math.floor(l.length / 2)] : l[l.length - 1];
        const r = K.atiende(s, p.uid, x.j, true); if (!r) continue; p.por = y.n; if (r.ok && !G.ase.includes('prensa')) aplica(s, 'a-.6', p.z); if (y.def === 'mano') aplica(s, 'r+.6');
        n.push({ m: r.ok ? 0 : 1, z: p.z, t: `${y.n} atendió «${baja(d.n)}» en ${zdef(s, p.z).n}: ${baja(r.txt)}` });
      }
    }
    const contrata = (s, id) => { const A = s.gd.ase, i = A.indexOf(id); if (i >= 0) A.splice(i, 1); else if (A.length < X(s).PUESTOS) A.push(id); else return false; return true; };

    // ---------- convenios ----------
    const listoC = (s, id) => !!(s.gd.conv[id] && s.gd.conv[id].ok), enTramite = s => X(s).CONVENIOS.find(c => s.gd.conv[c.id] && !s.gd.conv[c.id].ok);
    function traba(s, c) {
      const v = c.voto === 'senado' ? A.senado(s) : (c.concejo || c.voto) && votos(s); return s.gd.conv[c.id] ? (listoC(s, c.id) ? 'Ya está firmado' : 'En trámite') : enTramite(s) ? 'Termina primero el que está en trámite' : c.c > Math.min(s.p, resto(s, 'vec')) ? 'No te alcanza el dinero' : c.h && s.h < c.h ? `Pide reputación ${c.h} y tienes ${Math.floor(s.h)}` : c.voto === 'congreso' && A.sinDiputados(s) ? 'La Cámara de Diputados está disuelta' : c.viaje && !tieneHora(s) ? 'El viaje toma tiempo y ya usaste tus reuniones' : v && !v.pasa ? `${c.voto === 'senado' ? 'El Senado' : c.voto ? 'El Congreso' : 'El concejo'} no lo aprueba: te ${v.falta === 1 ? 'falta 1 voto' : `faltan ${v.falta} votos`}` : s.t + c.meses >= K.turnos(s) ? 'Ya no queda mandato' : '';
    }
    function firma(s, id) { const c = X(s).CONVENIOS.find(c => c.id === id); if (!on(s) || !c || traba(s, c)) return null; if (c.viaje) s.gd.hora = D.HORAS; s.p -= c.c; s.m.sale += c.c; s.gd.an.ev = r2(s.gd.an.ev + c.c); s.gd.conv[id] = { t: s.t + c.meses, ok: false }; return c; }

    // ---------- plan de gobierno ----------
    const servZ = z => (z.q[0] + z.q[1] + z.q[2] + z.q[3]) / 4, prom = s => [0, 1, 2, 3].map(i => media(s, i));
    function mide(s, id) {
      const G = s.gd, m = X(s).METAS.find(x => x.id === id).mide; if (m === 'mesas') return A.acuerdos(s); if (m[0] === 'q') return media(s, +m[1]); if (m === 'obras') return s.hechas; if (m === 'peor') return Math.min(...s.zonas.map(servZ));
      if (m === 'atendidos') return G.tot ? G.at / G.tot * 100 : 0; if (m === 'ingreso') return (s.ing / G.base.ing - 1) * 100; const h = G.hist.reduce((a, x) => [a[0] + x.eo, a[1] + x.obras], mes(s) > (G.an.m0 || 0) ? [G.an.eo, G.an.obras * (mes(s) - (G.an.m0 || 0)) / (G.an.n || 12)] : [0, 0]); return h[1] ? Math.min(100, h[0] / h[1] * 100) : 0;
    }
    const inicial = (s, M) => M.fijo ? 0 : M.mide === 'peor' ? s.gd.base.peor : s.gd.base.q[+M.mide[1]], objetivo = (s, id, amb) => { const M = X(s).METAS.find(x => x.id === id); return M.fijo ? M.fijo[amb] : Math.round(inicial(s, M) + M.sube[amb]); };
    const metas = s => (s.gd && s.gd.pg || []).map(p => { const M = X(s).METAS.find(x => x.id === p.id), hay = p.fin != null ? p.fin : mide(s, p.id), pide = objetivo(s, p.id, p.amb), ini = inicial(s, M); return { ...p, M, hay, pide, ini, ok: hay >= pide - 1e-6, va: lim((hay - ini) / Math.max(.01, pide - ini) * 100) }; });
    function eligePlan(s, l) { if (!on(s) || s.gd.pg || l.length !== D.CUANTAS || new Set(l.map(x => x.id)).size !== l.length) return false; s.gd.pg = l.map(x => ({ id: x.id, amb: x.amb ? 1 : 0 })); return true; }
    function cobraPlan(s) { if (!s.gd || !s.gd.pg) return null; const l = metas(s); l.forEach((m, i) => { s.gd.pg[i].fin = r1(m.hay); mira(s, `${m.ok ? 'Cumpliste' : 'No cumpliste'}: ${baja(m.M.n)}`, () => aplica(s, D.COBRO[m.ok ? 'si' : 'no'][m.amb])); }); return l.map(m => ({ n: m.M.n, amb: m.amb, ok: m.ok, hay: Math.floor(m.hay * 10) / 10, pide: m.pide, pct: !!m.M.pct })); }

    // ---------- calendario ----------
    const tocaAud = s => on(s) && s.gd.aud === s.t, tocaPP = s => on(s) && !!s.gd.ppo;
    const defAud = s => X(s).AUD.op ? X(s).AUD : X(s).AUD[s.gd.audk];
    function audiencia(s, i) { if (!tocaAud(s)) return null; const o = defAud(s).op[i]; if (o[1] > s.p) return null; const r = tira(s, o, null, 0, true); s.gd.an.ev += o[1]; s.gd.aud = -1; return r; }
    function proponen(s) {          // tres pedidos de tres zonas distintas, de las que peor están
      const l = []; for (const z of s.zonas.slice().sort((a, b) => servZ(a) - servZ(b))) { const o = K.obrasEn(s, z.id).sort((a, b) => z.q[a.dim] - z.q[b.dim])[0]; if (o) l.push({ z: z.id, id: o.id, n: o.n, dim: o.dim, c: o.modos[0].c, lugar: o.lugar, pos: o.pos }); if (l.length === 3) break; } return l;
    }
    function prioriza(s, j) { const x = tocaPP(s) && s.gd.ppo[j]; if (!x) return null; s.gd.pp = { ...x, t: s.t }; s.gd.ppo = null; aplica(s, D.PP.elige); aplica(s, D.PP.dentro, x.z); return x; }
    const cumplePP = s => s.gd.pp && s.obras.some(o => o.z === s.gd.pp.z && o.dim === s.gd.pp.dim && o.t >= s.gd.pp.t);

    function abre(s) {
      s.gd = { pg: null, base: { q: prom(s), ing: s.ing, peor: Math.min(...s.zonas.map(servZ)) }, an: null, prox: null, hist: [], fl: [{}, {}, {}], ex: [0, 0, 0], comp: 0, rep: ['parejo', 'parejo', 'parejo'], del: [false, false, false], delo: false, gm: null, ase: [], conv: {}, hora: 0, at: 0, tot: 0, aud: -1, ppo: null, pp: null };
      A.abreAlto(s); abreAnio(s, [1, 1, 1], .65);          // el primer presupuesto lo dejó aprobado la gestión anterior
    }
    // Al cerrar el mes, antes de que cambie la fecha
    function cierraMes(s, n) {
      const G = s.gd, P = G.an, F = X(s).PP; A.cierraAlto(s, n); if (G.ase.includes('legal')) mira(s, 'Tu asesor legal revisa los contratos', () => aplica(s, 'r-.6')); if (G.ase.includes('prensa')) mira(s, 'Tu asesor de prensa', () => aplica(s, 'f-.5'));
      if (tocaAud(s)) { const U = defAud(s); mira(s, U.falta ? `No hiciste: ${baja(U.n)}` : 'Faltaste a la audiencia que manda la ley', () => aplica(s, U.falta || D.FALTA_AUD)); n.push({ m: 1, t: U.nada || 'No hiciste la audiencia de rendición de cuentas. Es obligatoria y Contraloría tomó nota.' }); }
      if (tocaPP(s)) { G.ppo = null; mira(s, `Ignoraste: ${baja(F.n)}`, () => aplica(s, D.PP.noHace)); n.push({ m: 1, t: F.noDijo || 'Los vecinos votaron qué obra querían y no les respondiste.' }); }
      if (G.pp) { const z = zdef(s, G.pp.z).n; if (cumplePP(s)) { G.pp = null; mira(s, 'Empezaste la obra que te pidieron', () => aplica(s, D.PP.cumple)); n.push({ m: 0, t: (F.cumplio || 'Empezaste en {zona} la obra que eligieron los vecinos. Lo celebran.').replace('{zona}', z) }); } else if (s.t - G.pp.t >= D.PP.plazo) { const x = G.pp; G.pp = null; mira(s, 'No hiciste la obra que te pidieron', () => aplica(s, D.PP.falla, x.z)); n.push({ m: 1, t: (F.fallo || 'Pasaron {plazo} meses y no empezaste la obra que los vecinos eligieron en {zona}.').replace('{plazo}', D.PP.plazo).replace('{zona}', z) }); } }
      for (const c of X(s).CONVENIOS) { const x = G.conv[c.id]; if (x && !x.ok && s.t + 1 >= x.t) { x.ok = true; if (c.ex) { G.ex[c.ex[0]] += c.ex[1]; if (G.rep[c.ex[0]] !== 'mano') reparte(s, c.ex[0], G.rep[c.ex[0]]); } if (c.fx) { const p = s.p; mira(s, `Convenio: ${baja(c.n)}`, () => aplica(s, c.fx)); if (s.p > p) { s.m.entra += s.p - p; ingresa(s, s.p - p); } } n.push({ m: 0, t: c.fin }); } }
      if (mes(s) === 11) {
        const ej = P.obras > .05 ? Math.min(100, Math.round(P.eo / P.obras * 100)) : 100, anio = enAnio(s); G.hist.push({ anio, ej, eo: P.eo, obras: P.obras });
        if (P.n && P.n < 12) n.push({ m: 0, t: `Cerró el año ${anio}, que para ti fue de ${P.n} meses: ejecutaste ${ej}% del dinero para obras. Desde el próximo se exige 50%.` });
        else if (ej < 50) { mira(s, `Solo gastaste ${ej}% del dinero para obras de ${anio}`, () => aplica(s, `A-${r1((50 - ej) / 14)} c-4 h-2`)); n.push({ m: 1, t: `Cerró el año ${anio}: ejecutaste ${ej}% del dinero para obras. El Ministerio de Economía y los vecinos lo notan.` }); }
        else { if (ej >= 80) mira(s, `Gastaste ${ej}% del dinero para obras de ${anio}`, () => aplica(s, 'c+3 h+2')); n.push({ m: 0, t: `Cerró el año ${anio}: ejecutaste ${ej}% del dinero para obras.` }); }
        if (s.ni < 2 && tocaPIA(s)) { G.prox = { plan: s.plan.slice(), pct: P.pct, solo: true }; mira(s, 'Aprobaste el presupuesto sin el concejo', () => aplica(s, D.PIA_SOLO)); n.push({ m: 1, t: `El concejo no llegó a votar el presupuesto de ${anio + 1}. Lo aprobaste por resolución, igual al anterior.` }); }
      }
      if (s.ni === 2 && tocaPIA(s)) {
        if (faseP(s) === 'envia') { G.proy = { plan: s.plan.slice(), pct: P.pct }; mira(s, 'No enviaste el presupuesto a tiempo', () => aplica(s, 'c-5 h-3')); n.push({ m: 1, t: 'Pasó el 30 de agosto y no firmaste el proyecto de presupuesto. Tu ministro de Economía mandó uno igual al anterior.' }); }
        else { G.prox = { ...G.proy, solo: true }; if (!A.sinDiputados(s)) mira(s, 'El Congreso no aprobó tu presupuesto', () => aplica(s, 'c-4')); n.push({ m: 1, t: `Pasó el 30 de noviembre sin votación. Como manda la Constitución, tu proyecto de ${enAnio(s) + 1} rige por decreto legislativo.` }); }
      }
    }
    // El primer día del mes nuevo
    function abreMes(s, n) {
      const G = s.gd; G.hora = 0; if (mes(s) === 0) abreAnio(s, (G.prox || { plan: s.plan }).plan, (G.prox || G.an).pct); else ajusta(s);
      if (X(s).MES_AUD.includes(mes(s))) G.aud = s.t; if (s.ni === 2 && (s.t === 1 || mes(s) === 6)) { G.aud = s.t; G.audk = s.t === 1 ? 'inv' : 'jul'; } A.abreMesAlto(s, n);
      if (mes(s) === X(s).MES_PP && s.t < K.turnos(s) - 12) { G.ppo = proponen(s); if (G.ppo.length < 2) G.ppo = null; }
    }
    const tieneHora = s => !on(s) || s.gd.hora < D.HORAS, hayDecision = s => s.t === 0 || s.t !== 2 && X(s).DECIDE.includes(s.t % 12);
    // Lo que tienes que resolver antes de cerrar el mes. null = nada
    const obliga = s => on(s) && !s.gd.pg ? 'plan' : null;
    const algo = s => tocaAud(s) || tocaPP(s) || tocaPIA(s) || A.esperaAlto(s);
    return { ...A, X, algo, restan, proximo, faseP, enviaPIA, defAud, on, mes, entrada, achica, fxK, necesita, dotacion, tiene, puestas, cubre, efecto, estado, reparte, mueve, compra, sirve, extra, proyecta, resto, pasa, paso, libresMod, alGastar, ingresa, tocaPIA, votaPIA, ejecuta, enAnio, dura, selec, total, comprometido, cuanto, cabe, cuota, pagos, quedan, prepara, avance, evento, dice, resuelve, trabajaObra, delega, contrata, listoC, enTramite, traba, firma, mide, metas, objetivo, inicial, eligePlan, cobraPlan, tocaAud, tocaPP, audiencia, prioriza, cumplePP, abre, cierraMes, abreMes, tieneHora, hayDecision, obliga };
  };
})(globalThis);
