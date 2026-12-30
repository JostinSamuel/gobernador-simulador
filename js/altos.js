// Gestión detallada: reglas que solo existen en Lima y en la presidencia. Los textos y números están en cargos.js. gestion.js la arma con ALTOS(piezas).
// Todo vive en s.gd: mesa { zona: { u, tipo, t, deb } } acuerdos con alcaldes o gobernadores (u: aprobación que piden para firmar gratis).
// Lima: atu { ses: turno en que toca, ok: { zona: true }, usa: { propuesta: true } }.
// Presidencia: cens { i, n } censura en curso. neg: gabinetes que cayeron. disu: turno en que asume la nueva Cámara de Diputados. eme { z, fin, n } emergencia. emeT { zona: último turno }.
(function (g) {
  g.ALTOS = K => {
    const { aplica, mira, azar, lim, r2, aprob, votos, zdef, zest, nivel, leer, on, resto, mes, X, fin } = K;
    const G = s => s.gd, quedaP = (s, n) => s.t + n < K.turnos(s);
    // Un ministro de perfil técnico no pone su firma en algo que sube el riesgo legal. Sin firma de un ministro, el acto del presidente es nulo.
    function refrendo(s, o, i) {
      if (!on(s) || s.ni !== 2 || ![o[3], o[4]].some(fx => leer(fx).some(e => e.k === 'r' && e.n >= 3))) return '';
      const y = i === 3 ? G(s).gm : s.ger[i]; return y && y.tipo === 'tecnico' ? `${y.n} no lo firma` : '';
    }

    // ---------- mesas con alcaldes o gobernadores ----------
    const mesaDe = (s, z) => (G(s).mesa || {})[z], defM = (s, z) => { const m = mesaDe(s, z), M = X(s).MESA; return m && m.tipo && M ? M.tipos.find(t => t.id === m.tipo) : null; };
    const acuerdos = s => Object.keys(G(s).mesa || {}).filter(z => defM(s, z)).length;
    const platica = (s, z) => { const l = nivel(s).zonas, m = l.reduce((a, x) => a + x.pop, 0) / l.length; return r2(.35 * lim(zdef(s, z).pop / m, .5, 1.6)); };
    // Formas de cerrar el acuerdo y, si no se puede, por qué
    function formas(s, z) {
      const m = mesaDe(s, z), c = platica(s, z), sinH = K.tieneHora(s) ? '' : 'Ya usaste tus reuniones de este mes', a = Math.floor(zest(s, z).a);
      return [{ id: 'libre', n: 'Que firmen porque la gente te apoya', c: 0, no: sinH || (a >= m.u ? '' : `Piden ${m.u}% de aprobación en su zona y tienes ${a}%`) }, { id: 'plata', n: X(s).MESA.plata, c, no: sinH || (c > Math.min(s.p, resto(s, 'vec')) ? 'No te alcanza la partida' : '') },
        { id: 'obra', n: 'Prometerles una obra en su zona', c: 0, no: sinH || (quedaP(s, 10) ? '' : 'Ya no queda mandato para cumplirla') }];
    }
    function acuerda(s, z, tipo, como) {
      const f = on(s) && X(s).MESA && !defM(s, z) && formas(s, z).find(f => f.id === como), T = X(s).MESA.tipos.find(t => t.id === tipo); if (!f || f.no || !T) return null; const m = mesaDe(s, z);
      s.p -= f.c; s.m.sale += f.c; G(s).an.ev = r2(G(s).an.ev + f.c); G(s).hora++; Object.assign(m, { tipo, t: s.t, deb: como === 'obra' ? s.t + 10 : null }); aplica(s, 'a+1', z); return T;
    }
    const cumplio = (s, z) => s.obras.some(o => o.z === z && o.t >= mesaDe(s, z).t);
    function cierraMesas(s, n) {
      for (const z in G(s).mesa || {}) { const m = G(s).mesa[z], T = X(s).MESA; if (!defM(s, z)) continue; const nom = zdef(s, z).n;
        if (m.deb != null && cumplio(s, z)) m.deb = null;
        if (m.deb != null && s.t >= m.deb) { m.tipo = null; m.u = Math.min(75, m.u + 8); mira(s, `Rompiste el acuerdo con ${nom}`, () => { aplica(s, 'a-5', z); aplica(s, 'c-3 h-2'); }); n.push({ m: 1, z, t: T.roto.replace('{zona}', nom) }); }
        else if (zest(s, z).a < 30) { m.tipo = null; m.deb = null; n.push({ m: 1, z, t: T.bajo.replace('{zona}', nom) }); } }
    }
    // Cuánto rinde de más una unidad en esa zona
    const rinde = (s, i, z) => { const T = defM(s, z), E = G(s).eme, a = T && T.rinde && T.rinde[0] === i ? T.rinde[1] : 1; return a * (E && E.z === z && i === 0 ? X(s).EMERGENCIA.rinde : 1); };
    const descuento = (s, z, dim) => { const T = defM(s, z); return (T && T.paga ? 1 - T.paga : 1) * (s.ni === 1 && dim === 1 && permiso(s, z) ? .8 : 1); };

    // ---------- ATU ----------
    const permiso = (s, z) => !!(G(s).atu && G(s).atu.ok[z]), tocaATU = s => on(s) && s.ni === 1 && G(s).atu.ses === s.t;
    const zonaATU = s => s.zonas.filter(z => !permiso(s, z.id)).sort((a, b) => a.q[1] - b.q[1]).map(z => z.id);
    const propuestas = s => X(s).ATU.propuestas.filter(p => !(p.una && G(s).atu.usa[p.id]) && (p.id !== 'corredor' || zonaATU(s).length));
    // Cómo vota cada parte del directorio. tr: { quién: true } lo que aceptas darles
    function directorio(s, id, z, tr = {}) {
      const ej = K.ejecuta(s), vv = [
        { id: 'lima', n: 'Municipalidad de Lima', k: 3, si: true, por: 'Son tus representantes' },
        { id: 'callao', n: 'Municipalidad del Callao', k: 1, si: id === 'pasaje', por: id === 'pasaje' ? 'La tarjeta también sirve en el Callao' : 'Preguntan qué gana el Callao', da: 'Sumar una ruta hasta el Callao', c: .25 },
        { id: 'mtc', n: 'Ministerio de Transportes', k: 2, si: s.h >= 60, por: s.h >= 60 ? 'Confían en tu gestión' : `Piden reputación 60 y tienes ${Math.floor(s.h)}`, da: 'Que el ministro lo anuncie', fx: 'A-1' },
        { id: 'mef', n: 'Ministerio de Economía', k: 1, si: ej >= 70, por: ej >= 70 ? 'Ven que sí gastas lo que recibes' : `Piden 70% de ejecución en obras y vas en ${ej}%`, da: 'Que la ciudad pague una parte', c: .4 },
        { id: 'viv', n: 'Ministerio de Vivienda', k: 1, si: !!(z && defM(s, z)), por: z && defM(s, z) ? 'Los alcaldes de la zona ya están de acuerdo' : 'Quieren ver antes un acuerdo con los alcaldes de la zona', da: 'Ceder un terreno para viviendas', fx: 'c-3' }];
      let favor = 0, costo = 0; for (const v of vv) { v.trato = !v.si && !!tr[v.id]; if (v.si || v.trato) favor += v.k; if (v.trato) costo = r2(costo + (v.c || 0)); } const hacen = X(s).ATU.hacen;
      return { l: vv, n: 8, hacen, favor, costo, falta: Math.max(0, hacen - favor), pasa: favor >= hacen, alcanza: costo <= Math.min(s.p, resto(s, 'vec')) };
    }
    function votaATU(s, id, z, tr) {
      const p = tocaATU(s) && propuestas(s).find(p => p.id === id); if (!p || id === 'corredor' && (!z || permiso(s, z))) return null; const v = directorio(s, id, z, tr); if (!v.pasa || !v.alcanza) return null;
      s.p -= v.costo; s.m.sale += v.costo; G(s).an.ev = r2(G(s).an.ev + v.costo); for (const y of v.l) if (y.trato && y.fx) aplica(s, y.fx); aplica(s, p.fx, id === 'corredor' ? z : null); G(s).atu.ses = -1; if (id === 'corredor') { G(s).atu.ok[z] = true; for (const o of s.obras) if (o.z === z && o.ev === 'atu') o.ev = null; } else if (p.una) G(s).atu.usa[id] = true; return v;
    }
    function pasaATU(s) { if (tocaATU(s)) { G(s).atu.ses = -1; return true; } return false; }

    // ---------- Senado, gabinete y Cámara de Diputados ----------
    const sinDiputados = s => !!(s.gd && s.gd.disu != null && s.ni === 2);
    // El Senado tiene 60 miembros y la misma mezcla de bancadas que el Congreso
    function senado(s) { const v = votos(s), favor = Math.round(v.favor / v.n * 60); return { n: 60, hacen: 31, favor, falta: Math.max(0, 31 - favor), pasa: favor >= 31 }; }
    const peorMin = s => { const l = s.ger.map((y, i) => ({ y, i, m: y ? y.cap - (y.def && y.sabe ? 14 : 0) + K.dims(s, i).reduce((a, d) => a + K.media(s, d), 0) / K.dims(s, i).length * .4 : 999 })).sort((a, b) => a.m - b.m)[0]; return l.y ? l : null; };
    const saca = (s, i) => { const y = i === 3 ? G(s).gm : s.ger[i]; if (i === 3) G(s).gm = null; else s.ger[i] = null; if (y && y.b != null && s.cj.b[y.b]) s.cj.b[y.b].an -= 1; s.cand = null; return y; };
    const ministro = s => G(s).cens && s.ger[G(s).cens.i];
    // como: 'defiende' con los votos y tratos que consigas, 'renuncia' o 'confianza' (se juega todo el gabinete)
    function responde(s, como, tratos = {}) {
      const c = on(s) && G(s).cens, C = X(s).CENSURA, y = c && ministro(s); if (!y) return null; let ok = true, txt, v = null;
      if (como === 'defiende') { v = votos(s, null, tratos); if (!v.pasa || v.costo > Math.min(s.p, resto(s, 'vec'))) return null; s.p -= v.costo; s.m.sale += v.costo; G(s).an.ev = r2(G(s).an.ev + v.costo); K.cumpleTratos(s, v); aplica(s, C.defiende); txt = `${y.n} se queda. La censura no junta los votos.`; }
      else if (como === 'renuncia') { saca(s, c.i); aplica(s, C.renuncia); txt = `${y.n} renuncia antes de la votación. Te falta nombrar a alguien.`; }
      else { v = votos(s); ok = v.pasa; if (ok) { aplica(s, C.gana); txt = 'La Cámara de Diputados te da la confianza. Se acaba la censura.'; } else { [0, 1, 2, 3].forEach(i => saca(s, i)); G(s).neg++; aplica(s, C.cae); txt = `Te niegan la confianza y cae todo el gabinete.${G(s).neg >= 2 ? ' Es la segunda vez: la Constitución ya te deja disolver la Cámara de Diputados.' : ''}`; } }
      G(s).cens = null; G(s).cenT = s.t; return { ok, txt, v, y, costo: v && como === 'defiende' ? v.costo : 0 };
    }
    const trabaDis = s => sinDiputados(s) ? 'Ya está disuelta' : G(s).neg < 2 ? `Hace falta que caigan dos gabinetes. Van ${G(s).neg}` : K.turnos(s) - s.t <= 12 ? 'No se puede en el último año de gobierno' : '';
    const FXDIS = s => aprob(s) >= 50 ? 'A+3 h-2 r+4' : 'A-7 h-6 r+8';
    function disuelve(s) { if (!on(s) || s.ni !== 2 || trabaDis(s)) return null; aplica(s, FXDIS(s)); G(s).disu = s.t + X(s).CENSURA.elecciones; G(s).neg = 0; G(s).cens = null; s.mocion = s.jaque = false; s.con = Math.max(s.con, 40); if (s.dec && s.dec.id === 'vacancia' && !s.dec.hecha) s.dec = { id: null, z: s.zonas[0].id, hecha: true, nada: true }; return true; }
    const trabaEme = (s, z) => { const E = G(s).eme, C = X(s).EMERGENCIA, u = (G(s).emeT || {})[z]; return E ? E.z === z ? '' : `Ya hay una en ${zdef(s, E.z).n}` : zest(s, z).q[0] >= C.tope ? `La seguridad ahí está en ${Math.round(zest(s, z).q[0])}. Solo se justifica por debajo de ${C.tope}` : u != null && s.t - u < C.espera ? 'Acaba de terminar una. Espera unos meses' : ''; };
    function declara(s, z) { const C = X(s).EMERGENCIA; if (!on(s) || !C || G(s).eme || trabaEme(s, z)) return null; G(s).eme = { z, fin: s.t + C.dura, n: 1 }; aplica(s, C.fx, z); return true; }
    function prorroga(s) { const E = on(s) && G(s).eme; if (!E || E.pr === s.t || !senado(s).pasa) return null; E.fin += X(s).EMERGENCIA.dura; E.n++; E.pr = s.t; if (E.n > 2) aplica(s, X(s).EMERGENCIA.cansa, E.z); return true; }
    const levanta = s => { const E = G(s).eme; if (!E) return null; (G(s).emeT = G(s).emeT || {})[E.z] = s.t; G(s).eme = null; return true; };

    // ---------- calendario ----------
    function abre(s) {
      const g = s.gd; if (X(s).MESA) { g.mesa = {}; for (const z of s.zonas) g.mesa[z.id] = { u: Math.round(48 + azar(s) * 14), tipo: null, t: 0, deb: null }; }
      if (s.ni === 1) g.atu = { ses: -1, ok: {}, usa: {} }; if (s.ni === 2) Object.assign(g, { cens: null, cenT: -9, neg: 0, disu: null, eme: null, emeT: {}, proy: null });
    }
    function cierra(s, n) {
      const g = s.gd; cierraMesas(s, n); if (g.ase.includes('enlace')) mira(s, 'Tu enlace conversa con las bancadas', () => aplica(s, 'c+.5'));
      if (tocaATU(s)) { g.atu.ses = -1; n.push({ m: 1, t: 'Pasó la sesión de la ATU y Lima no llevó ninguna propuesta.' }); }
      if (g.cens) { const y = ministro(s), i = g.cens.i, C = X(s).CENSURA; g.cens = null; g.cenT = s.t; if (y) { if (votos(s).pasa) n.push({ m: 0, t: `La censura contra ${y.n} no juntó los votos.` }); else { saca(s, i); mira(s, `Censuraron a ${y.n}`, () => aplica(s, C.pierde)); n.push({ m: 1, t: `Los diputados censuraron a ${y.n}. Tienes que nombrar a alguien más.` }); } } }
      if (g.eme && s.t + 1 >= g.eme.fin) { const z = zdef(s, g.eme.z).n; levanta(s); n.push({ m: 0, t: `Terminó el estado de emergencia en ${z}.` }); }
      if (g.disu != null && s.t + 1 >= g.disu) { g.disu = null; const a = aprob(s); s.votoGanado = lim(a, 25, 65); K.armaConcejo(s); s.con = lim(18 + a * .6); n.push({ m: a >= 50 ? 0 : 1, t: `Asumió la nueva Cámara de Diputados. ${a >= 50 ? 'Tu partido creció.' : 'La oposición volvió con más fuerza.'}` }); }
    }
    function abreMes(s, n) {
      const g = s.gd; if (s.ni === 1 && X(s).ATU.meses.includes(mes(s)) && propuestas(s).length) g.atu.ses = s.t;
      if (s.ni === 2 && !sinDiputados(s) && s.t >= 5 && s.t - g.cenT >= 7 && azar(s) < lim((64 - s.con) / 110, 0, .35)) { const p = peorMin(s); if (p) { g.cens = { i: p.i, n: p.y.n }; n.push({ m: 1, t: `Diputados piden censurar a ${p.y.n}. Votan este mes.` }); } }
    }
    const espera = s => tocaATU(s) || !!(s.gd.cens);
    const extra = s => s.gd.eme ? X(s).EMERGENCIA.mes : 0;
    return { refrendo, mesaDe, defM, acuerdos, formas, acuerda, cumplioMesa: cumplio, rinde, descuento, permiso, tocaATU, zonaATU, propuestas, directorio, votaATU, pasaATU, senado, sinDiputados, ministro, respondeCensura: responde, trabaDis, FXDIS, disuelve, trabaEme, declara, prorroga, levanta, abreAlto: abre, cierraAlto: cierra, abreMesAlto: abreMes, esperaAlto: espera, extraAlto: extra };
  };
})(globalThis);
