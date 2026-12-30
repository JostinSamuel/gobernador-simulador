// Gestión detallada: los textos y los números del modo mes a mes. Las reglas están en gestion.js y las pantallas en gestion-ui.js. Aquí está lo común y lo del distrito; lo de Lima y la presidencia está en cargos.js.
// Las opciones usan el formato de contenido.js: [título, costo, facilidad, si sale bien, si sale mal, texto bien, texto mal, de qué depende].
(function (g) {
  // ---------- plan de gobierno ----------
  // Se eligen 4. sube: cuánto tiene que mejorar [prudente, ambiciosa]. mide: qué se mira (ver `mide` en gestion.js)
  const METAS = [
    { id: 'seg', mide: 'q0', n: 'Bajar la inseguridad', d: 'Seguridad, promedio del distrito', sube: [4, 10] },
    { id: 'lim', mide: 'q1', n: 'Un distrito limpio', d: 'Limpieza, promedio del distrito', sube: [4, 10] },
    { id: 'pis', mide: 'q2', n: 'Pistas en buen estado', d: 'Pistas, promedio del distrito', sube: [4, 10] },
    { id: 'par', mide: 'q3', n: 'Más parques cuidados', d: 'Parques, promedio del distrito', sube: [4, 10] },
    { id: 'obr', mide: 'obras', n: 'Entregar obras terminadas', d: 'Obras entregadas en tu mandato', fijo: [10, 17] },
    { id: 'bre', mide: 'peor', n: 'No dejar atrás a la peor zona', d: 'Servicios en la zona peor atendida', sube: [4, 10] },
    { id: 'ate', mide: 'atendidos', n: 'Responder a los vecinos', d: 'Reclamos atendidos, por ti o por tu equipo', fijo: [65, 82], pct: true },
    { id: 'ing', mide: 'ingreso', n: 'Cobrar mejor', d: 'Aumento del ingreso de cada mes', fijo: [8, 18], pct: true },
    { id: 'eje', mide: 'ejecucion', n: 'Gastar lo presupuestado', d: 'Dinero para obras que sí se ejecutó', fijo: [65, 80], pct: true }
  ];
  const CUANTAS = 4, NIVEL = ['Prudente', 'Ambiciosa'];
  // Lo que pasa al terminar el mandato con cada meta: [prudente, ambiciosa]
  const COBRO = { si: ['h+2 A+.5', 'h+4 A+1.2'], no: ['h-4 A-1', 'h-3 A-.7'] };

  // ---------- obras por etapas ----------
  const ETAPAS = ['Expediente técnico', 'Terreno y permisos', 'Licitación', 'Construcción', 'Entrega y recepción'];
  // bien y mal: qué opción toma un gerente capaz y uno que no lo es. x: lo que le hace a la obra según salga bien o mal.
  // cal: calidad del expediente. q: meses de más o de menos. c: por cuánto se multiplica el costo. d: por cuánto se multiplica el resultado.
  const EVENTOS = {
    exp: { n: 'Falta el expediente técnico', t: 'Antes de construir hacen falta los planos, los estudios de suelo y el presupuesto de la obra. Un expediente débil se paga después, con la obra a medias.', bien: 0, mal: 1, op: [
      ['Contratar un estudio completo', .07, 1, '', '', 'Los ingenieros miden, perforan y calculan. Toma dos meses, pero no quedan cabos sueltos.', '', '', { si: { cal: 2, q: 1 } }],
      ['Reusar los planos de otra obra', .02, 1, '', '', 'Listo en un mes. Nadie revisó si el suelo es igual.', '', '', { si: { cal: -2 } }],
      ['Que lo haga tu equipo', .03, .6, '', '', 'Tu gente conoce la zona y el expediente queda sólido.', 'El expediente sale con errores que nadie notó.', 'e', { si: { cal: 1, q: 1 }, no: { cal: -1, q: 1 } }]] },
    terreno: { n: 'El terreno no está libre', t: 'Hay comerciantes instalados donde va la obra en {lugar}. Sin terreno disponible, la ley no deja contratar la construcción.', bien: 0, mal: 2, op: [
      ['Mesa de diálogo y reubicación', .04, .6, 'a+2', 'a-3', 'Se mudan a un lugar acordado y firman un acta.', 'La reunión termina a gritos. El trámite se alarga dos meses.', 'v', { no: { q: 2 } }],
      ['Cambiar el trazo de la obra', .05, 1, '', '', 'Se corrigen los planos y nadie tiene que irse. La obra queda un poco más chica.', '', '', { si: { q: 1, d: .88 } }],
      ['Desalojarlos con serenos', 0, .55, 'a-2', 'a-6 h-3 r+4', 'El terreno queda libre esa misma mañana.', 'Hay heridos y videos. Un juez paraliza todo.', 's0', { no: { q: 2 } }]] },
    bases: { n: 'Hay que convocar la licitación', t: 'Tú no eliges a la constructora: la eligen los evaluadores. Lo que sí decide tu municipalidad es qué pesa más en las bases.', bien: 1, mal: 0, op: [
      ['Que gane el precio más bajo', 0, 1, '', '', 'Llegan ofertas baratas. Algunas parecen demasiado baratas.', '', '', { si: { c: .92, cal: -1 } }],
      ['Que pese la experiencia', 0, 1, '', '', 'Se presentan menos empresas, pero con obras terminadas que mostrar.', '', '', { si: { c: 1.05, cal: 1 } }],
      ['Pedir requisitos muy específicos', 0, .4, 'c+3 r+3', 'r+12 h-4', 'Solo una empresa cumple. Nadie reclama.', 'Los demás postores denuncian que las bases tenían nombre propio.', 'l', { si: { c: 1.08 }, no: { q: 2 } }]] },
    adicional: { n: 'Apareció algo que nadie midió', t: 'En {lugar} encontraron tuberías viejas que no estaban en los planos. La constructora pide un adicional de obra.', bien: 0, mal: 1, op: [
      ['Aprobar el adicional', 0, 1, '', '', 'Se paga la diferencia y la obra sigue sin parar.', '', '', { si: { c: 1.14 } }],
      ['Recortar la obra', 0, 1, 'a-1', '', 'Se construye menos de lo prometido con el mismo dinero.', '', '', { si: { d: .78 } }],
      ['Parar y corregir el expediente', 0, 1, '', '', 'Dos meses sin máquinas y con vecinos preguntando.', '', '', { si: { q: 2, cal: 1 } }]] },
    abandono: { n: 'La constructora dejó la obra', t: 'Hace días que no va nadie a {lugar}. La empresa dice que con ese precio ya no puede seguir.', bien: 0, mal: 1, op: [
      ['Cobrar la garantía y contratar a otra', 0, .5, '', 'r+4', 'El banco paga la garantía y entra la segunda empresa de la lista.', 'La empresa te lleva a arbitraje y el dinero queda en disputa.', 'l', { si: { q: 2 }, no: { q: 4, c: 1.06 } }],
      ['Terminarla con trabajadores municipales', 0, .6, 'a+1', '', 'Tu gente la termina. Demora, pero queda.', 'Les faltan máquinas y experiencia: queda a medias.', 'e', { si: { q: 2 }, no: { q: 2, d: .7 } }]] },
    recepcion: { n: 'La obra tiene fallas', t: 'La constructora quiere entregar la obra en {lugar}. Tu supervisor encontró rajaduras y trabajos sin terminar.', bien: 0, mal: 1, op: [
      ['No recibirla hasta que corrijan', 0, 1, '', '', 'Tienen un mes para arreglar todo. Después recién se inaugura.', '', '', { si: { q: 1 } }],
      ['Recibirla así y cortar la cinta', 0, 1, 'r+4', '', 'Hay foto hoy. Los reclamos llegarán con el uso.', '', '', { si: { d: .75 } }]] }
  };
  const EMPRESAS = ['Consorcio Los Algarrobos', 'Constructora Tres Cumbres', 'Consorcio Pampa Alta', 'Obras y Caminos del Sur', 'Constructora Huarango', 'Consorcio Nueva Ribera', 'Ingenieros del Valle', 'Consorcio Piedra Clara'];

  // ---------- servicios en la calle ----------
  // Una fila por servicio, en el orden de `planes`
  const UNIDADES = [
    { n: 'patrulla', un: 'una patrulla', p: 'patrullas', t: 'Serenos', ico: 'escudo', que: 'Sin patrullas, la seguridad de la zona baja mes a mes.' },
    { n: 'camión', un: 'un camión', p: 'camiones', t: 'Camiones de basura', ico: 'camion', que: 'Sin camiones, la basura se junta y la limpieza baja.' },
    { n: 'cuadrilla', un: 'una cuadrilla', p: 'cuadrillas', t: 'Cuadrillas', ico: 'grua', que: 'Tapan huecos y cuidan parques. Sin cuadrillas, pistas y parques se gastan.' }
  ];
  const FLOTA = { por: [.35, .9, 1.35], compra: .3, mes: .012 };          // por: parte de lo que el distrito necesita, según el gasto

  // Lo que cambia el servicio en una zona cada mes: sin unidades, con las justas y con más de las justas
  const CALLE = { sin: -1.5, justo: -.22, mas: 1.6, tope: .7 };

  // ---------- asesores y convenios ----------
  const ASESORES = [
    { id: 'legal', n: 'Asesor legal', d: 'Revisa todo antes de que firmes. Tu riesgo legal baja más rápido.' },
    { id: 'presupuesto', n: 'Asesor de presupuesto', d: 'Sabe mover partidas. Puedes hacer 4 cambios al año sin molestar al concejo, en vez de 2.' },
    { id: 'prensa', n: 'Asesor de prensa', d: 'Cuenta lo que hace tu equipo. Delegar no te cuesta aprobación y tu rival pierde fuerza.' },
    { id: 'proyectos', n: 'Asesor de proyectos', d: 'Ordena los expedientes técnicos. Cada estudio completo termina un mes antes.' }
  ];
  const PUESTOS = 2, SUELDO = .04;
  // concejo: necesita acuerdo del concejo. pide: condición extra. listo: qué deja cuando termina el trámite
  const CONVENIOS = [
    { id: 'pnp', rinde: [0, 1.25], n: 'Patrullaje integrado', con: 'Policía Nacional', d: 'Un policía sube a cada patrulla de serenazgo. Los serenos no pueden detener a nadie por su cuenta más que cualquier ciudadano; con un policía, sí se interviene.', c: .2, mes: .05, meses: 1, da: 'Tus patrullas rinden 25% más', fin: 'Los policías ya patrullan con tus serenos.' },
    { id: 'lima', n: 'Arreglo de avenidas grandes', con: 'Municipalidad Metropolitana de Lima', d: 'Las avenidas grandes son de la Municipalidad de Lima. Con un convenio puedes arreglarlas juntos.', c: .5, meses: 4, concejo: true, fx: 'Z2+3', da: 'Pistas +3 en todas las zonas', fin: 'Terminó el arreglo de las avenidas con la Municipalidad de Lima.' },
    { id: 'vecinos', n: 'Mancomunidad con distritos vecinos', con: 'Alcaldías vecinas', d: 'Varios distritos juntan maquinaria y la usan por turnos.', c: .2, mes: .04, meses: 3, concejo: true, ex: [2, 3], da: '3 cuadrillas más', fin: 'La maquinaria compartida ya trabaja en tu distrito.' },
    { id: 'hermana', n: 'Ciudad hermana', con: 'Una ciudad del extranjero', d: 'El concejo aprueba el convenio, autoriza tu viaje y después acepta la donación. Es lento, pero trae camiones usados en buen estado.', c: .3, meses: 7, concejo: true, ex: [1, 4], fx: 'h+2', da: '4 camiones de basura y reputación +2', fin: 'Llegaron al Callao los camiones que donó la ciudad hermana.' },
    { id: 'tecnica', n: 'Cooperación técnica internacional', con: 'Una agencia de cooperación', d: 'Ingenieros de otro país capacitan a tu equipo de proyectos. Se coordina con la agencia peruana de cooperación, que depende de Cancillería.', c: .2, meses: 5, concejo: true, h: 50, cal: 1, fx: 'h+2', da: 'Expedientes técnicos más sólidos y reputación +2', fin: 'Tu equipo de proyectos terminó su capacitación con la cooperación internacional.' }
  ];

  // ---------- calendario ----------
  const AUDIENCIA = { n: 'Audiencia de rendición de cuentas', t: 'La ley te obliga a rendir cuentas en público dos veces al año, en mayo y en setiembre. El local está lleno y hay micrófono abierto.', op: [
    ['Mostrar en qué se gastó cada sol', 0, .62, 'h+2 A+.8', 'h-1 A-1', 'Las cifras aguantan las preguntas. Te vas con aplausos.', 'Preguntan por el dinero sin usar y no hay buena respuesta.', 'j'],
    ['Escuchar pedidos hasta la noche', .08, .6, 'A+1.2', 'A-1', 'Anotas todo y das tu número. La gente lo agradece.', 'Es una larga lista de quejas y te gritan.', 'v'],
    ['Mandar a tu gerente municipal', 0, 1, 'h-2 A-.6', '', 'Cumples con la ley. Todos preguntan dónde estás.', '', '']] };
  const FALTA_AUD = 'h-4 A-1.5 r+5', PIA_SOLO = 'c-7', PP = { elige: 'A+.5 h+1', dentro: 'a+4', cumple: 'A+1.5 h+1', falla: 'A-1.5 c-2 h-2', noHace: 'A-1.5 h-2', plazo: 9 };
  // Lo que entra cada mes: el predial se paga en cuatro cuotas, por eso febrero, mayo, agosto y noviembre son meses fuertes. Suma 12.
  const ESTACION = [.8125, 1.6, .8125, .8125, 1.3, .8125, .8125, 1.3, .8125, .8125, 1.3, .8125];
  g.DETALLE = { METAS, CUANTAS, NIVEL, COBRO, ETAPAS, EVENTOS, EMPRESAS, UNIDADES, FLOTA, CALLE, ASESORES, PUESTOS, SUELDO, CONVENIOS, AUDIENCIA, FALTA_AUD, PIA_SOLO, PP, ESTACION, HORAS: 2, PROB: .38, DEC: .8, ACC: .5 };
  for (const k in EVENTOS) EVENTOS[k].op.forEach(o => o.cau = o[7]); AUDIENCIA.op.forEach(o => o.cau = o[7]);
})(globalThis);
