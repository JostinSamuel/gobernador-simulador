// Gestión detallada en Lima y en la presidencia: textos y números propios de cada cargo. Se suma a detalle.js, que tiene los del distrito.
// DETALLE.NIV[cargo] es lo que leen gestion.js, altos.js y las pantallas: 0 distrito, 1 Lima, 2 presidencia.
// Opciones: [título, costo, facilidad, si sale bien, si sale mal, texto bien, texto mal, de qué depende (ver causas.js)].
(function (g) {
  const D = g.DETALLE, clona = (l, c) => l.map(x => ({ ...x, ...(c[x.id] || {}) }));

  // ==================== LIMA ====================
  const LIMA = {
    cuerpo: 'el concejo', jefatura: 'Gerencia municipal', reclamos: 'Reclamos de la ciudad',
    METAS: [
      { id: 'seg', mide: 'q0', n: 'Bajar la inseguridad', d: 'Seguridad, promedio de la ciudad', sube: [4, 10] },
      { id: 'lim', mide: 'q1', n: 'Moverse más rápido', d: 'Transporte, promedio de la ciudad', sube: [4, 10] },
      { id: 'pis', mide: 'q2', n: 'Laderas más seguras', d: 'Laderas, promedio de la ciudad', sube: [4, 10] },
      { id: 'par', mide: 'q3', n: 'Más espacio público', d: 'Espacio público, promedio de la ciudad', sube: [4, 10] },
      { id: 'obr', mide: 'obras', n: 'Entregar obras terminadas', d: 'Obras entregadas en tu mandato', fijo: [8, 13] },
      { id: 'bre', mide: 'peor', n: 'No dejar atrás a la peor zona', d: 'Servicios en la zona peor atendida', sube: [4, 10] },
      { id: 'mesa', mide: 'mesas', n: 'Trabajar con los alcaldes', d: 'Zonas con un acuerdo vigente al terminar', fijo: [3, 5] },
      { id: 'ate', mide: 'atendidos', n: 'Responder a la gente', d: 'Reclamos atendidos, por ti o por tu equipo', fijo: [65, 82], pct: true },
      { id: 'eje', mide: 'ejecucion', n: 'Gastar lo presupuestado', d: 'Dinero para obras que sí se ejecutó', fijo: [65, 80], pct: true }
    ],
    UNIDADES: [
      { n: 'patrulla', p: 'patrullas', un: 'una patrulla', t: 'Serenos', ico: 'escudo', que: 'Apoyan a los serenos de cada distrito. Sin patrullas, la seguridad baja mes a mes.' },
      { n: 'equipo de tránsito', p: 'equipos', un: 'un equipo de tránsito', t: 'Tránsito', ico: 'bus', que: 'Cuidan semáforos y cruces. Sin equipos, el tráfico empeora.' },
      { n: 'cuadrilla', p: 'cuadrillas', un: 'una cuadrilla', t: 'Cuadrillas', ico: 'grua', que: 'Limpian cauces y cuidan parques. Sin cuadrillas, laderas y parques se gastan.' }
    ],
    ASESORES: D.ASESORES, PUESTOS: 2,
    CONVENIOS: [
      { id: 'pnp', n: 'Patrullaje integrado', con: 'Policía Nacional', d: 'Un policía sube a cada patrulla metropolitana. Con un policía a bordo, sí se puede intervenir.', c: .2, mes: .05, meses: 1, rinde: [0, 1.25], da: 'Tus patrullas rinden 25% más', fin: 'Los policías ya patrullan con los serenos de Lima.' },
      { id: 'vivienda', n: 'Muros para los cerros', con: 'Ministerio de Vivienda', d: 'El ministerio pone los materiales y tú pones los planos y la gente.', c: .5, meses: 4, concejo: true, fx: 'Z2+3', da: 'Laderas +3 en todas las zonas', fin: 'Se terminaron los muros que pagaste a medias con el Ministerio de Vivienda.' },
      { id: 'nino', n: 'Plan contra lluvias y sismos', con: 'Indeci y los bomberos', d: 'Maquinaria, almacenes y alarmas compartidas en los distritos con quebradas.', c: .3, mes: .04, meses: 3, rinde: [2, 1.2], da: 'Tus cuadrillas rinden 20% más', fin: 'El plan contra lluvias y sismos ya funciona en toda la ciudad.' },
      { id: 'costa', n: 'Ordenar la Costa Verde', con: 'Distritos de la costa y el Callao', d: 'La Costa Verde la administra una autoridad donde votan varios alcaldes. Hay que ponerlos de acuerdo.', c: .4, meses: 5, concejo: true, fx: 'Z3+3', da: 'Espacio público +3 en todas las zonas', fin: 'La Costa Verde tiene un solo plan, firmado por todos sus alcaldes.' },
      { id: 'hermana', n: 'Ciudad hermana', con: 'Una ciudad del extranjero', d: 'El concejo aprueba el convenio, autoriza tu viaje y después acepta la donación. Trae grúas y semáforos.', c: .3, meses: 7, concejo: true, viaje: true, ex: [1, 3], fx: 'h+2', da: '3 equipos de tránsito y reputación +2', fin: 'Llegaron los semáforos y las grúas que donó la ciudad hermana.' },
      { id: 'tecnica', n: 'Banco de desarrollo', con: 'Un banco internacional', d: 'Ingenieros del banco revisan tus proyectos antes de licitar. Se coordina con el Gobierno, que avala a la ciudad.', c: .3, meses: 5, concejo: true, h: 50, cal: 1, fx: 'h+2', da: 'Expedientes técnicos más sólidos y reputación +2', fin: 'El banco internacional ya revisa tus proyectos antes de cada licitación.' }
    ],
    AUD: D.AUDIENCIA, PP: { ...D.PP, n: 'Presupuesto participativo', d: 'Vecinos de tres zonas proponen una obra y eliges una', t: 'Los representantes de tres zonas llegaron con su propuesta.', b: 'Ver las propuestas' }, MES_PP: 5, MES_AUD: [4, 8], DECIDE: [2, 6, 10], ESTACION: D.ESTACION,
    EVENTOS: { ...D.EVENTOS,
      atu: { n: 'La ATU tiene que autorizarlo', t: 'Las rutas de buses de Lima y Callao las decide la ATU, no la municipalidad. Sin su permiso no hay corredor en {lugar}.', bien: 0, mal: 2, op: [
        ['Sustentar con estudios de demanda', .04, .6, 'h+1', '', 'El directorio revisa los números y autoriza la ruta.', 'Piden más estudios. Pasan dos meses.', 'e', { no: { q: 2 } }],
        ['Cambiar la ruta como ellos piden', .03, 1, '', '', 'Aceptas su trazo. Sirve a menos gente, pero sale rápido.', '', '', { si: { d: .85 } }],
        ['Reclamar por la prensa', 0, .5, 'A+.5', 'h-2', 'El ministro llama esa tarde y firman.', 'Se cierran más. Ahora nadie contesta.', 'v', { no: { q: 3 } }]] } },
    // Mesas de alcaldes: un acuerdo vigente por zona. rinde: [servicio, cuánto]. paga: parte de cada obra que ponen ellos.
    MESA: { n: 'Alcaldes', quien: 'Alcaldes de', t: 'Lima tiene 42 alcaldes distritales, y ninguno te debe obediencia. Con acuerdos por zona suman su gente y su dinero a los tuyos.', tab: 'Alcaldes', tipos: [
      { id: 'seg', n: 'Serenazgo sin fronteras', d: 'Tus patrullas y las suyas comparten radio y cruzan los límites. Patrullas +30% ahí.', rinde: [0, 1.3] },
      { id: 'obra', n: 'Obras a medias', d: 'Los distritos ponen la cuarta parte de cada obra nueva en su zona.', paga: .25 },
      { id: 'cua', n: 'Cuadrillas juntas', d: 'Una sola cuadrilla para parques y cauces. Cuadrillas +30% ahí.', rinde: [2, 1.3] }], plata: 'Darles una transferencia', roto: 'Los alcaldes de {zona} dejaron el acuerdo: no hiciste la obra que prometiste.', bajo: 'Los alcaldes de {zona} dejaron el acuerdo. Con tu aprobación tan baja ahí, nadie quiere salir en la foto contigo.' },
    // Directorio de la ATU. Son 8: 4 del Gobierno y 4 de las municipalidades. Que 3 sean de Lima y 1 del Callao es un supuesto del juego.
    ATU: { meses: [1, 6, 9], hacen: 5, propuestas: [
      { id: 'corredor', n: 'Un corredor en {zona}', d: 'Con el permiso listo, el corredor de buses en esa zona no espera trámites y cuesta 20% menos.', fx: 'z1+2' },
      { id: 'pasaje', n: 'Un solo pasaje', d: 'Con una tarjeta se cambia de bus sin volver a pagar.', fx: 'Z1+2 A+1.5', una: true },
      { id: 'combis', n: 'Retirar las combis más viejas', d: 'Salen miles de unidades. Los choferes van a protestar.', fx: 'Z1+3 A-1.5', una: true },
      { id: 'noche', n: 'Buses toda la noche', d: 'Rutas para quienes salen tarde del trabajo.', fx: 'Z1+1.5 Z0+1 A+1', una: true }] },
    PROBLEMAS: [
      { id: 'l_semaforo', dim: 1, n: 'Semáforos apagados', t: 'Tres cruces de {lugar} llevan días sin luz y cada auto pasa como puede.', op: [
        ['Cambiar los equipos', 1.2, .75, 'q+13 a+6', 'q+4', 'Vuelven los semáforos, y esta vez con batería.', 'Llegaron los equipos, pero nadie sabe instalarlos.', 'e'],
        ['Poner policías de tránsito', .3, .62, 'q+7 a+4', 'a-4', 'Con silbato y paciencia, el cruce avanza.', 'Se van a las seis y vuelve el caos.', 's']], no: 'q-8 a-6' },
      { id: 'l_paradero', dim: 1, n: 'Paradero en media pista', t: 'Decenas de combis se detienen donde quieren en {lugar} y bloquean dos carriles.', op: [
        ['Construir un paradero de verdad', 1.1, .8, 'q+13 a+6', 'q+4', 'Hay techo, orden y un carril libre.', 'Quedó una cuadra más allá y nadie camina.', 'e'],
        ['Operativos con la ATU y la Policía', .4, .6, 'q+10 a+3', 'a-5', 'Las combis dejan la esquina.', 'Vuelven apenas se va la grúa.', 's']], no: 'q-7 a-5' },
      { id: 'l_cupo', dim: 0, n: 'Cobran cupo a los buses', t: 'Una banda exige dinero a los choferes que pasan por {lugar}.', op: [
        ['Cámaras y botón de pánico en los buses', 1.4, .72, 'q+14 a+7', 'q+4', 'Las cámaras graban a los cobradores y caen cuatro.', 'La señal se pierde justo en esa avenida.', 'e'],
        ['Escolta en las rutas más peligrosas', .6, .62, 'q+9 a+6', 'a-4', 'Los choferes vuelven a trabajar tranquilos.', 'Las patrullas no alcanzan para todas las rutas.', 's']], no: 'q-9 a-8' },
      { id: 'l_estadio', dim: 0, n: 'Pelea de barras', t: 'Después del partido, las barras rompieron buses y tiendas cerca de {lugar}.', op: [
        ['Plan conjunto para cada partido', .7, .7, 'q+11 a+5', 'q+3', 'Rutas separadas y sin alcohol. El siguiente partido termina en paz.', 'El plan no llegó a las tribunas.', 'e'],
        ['Mesa con clubes y vecinos', .1, .6, 'q+7 a+5 h+2', 'a-4', 'Los clubes pagan los daños.', 'Los clubes mandan a un asistente.', 'v']], no: 'q-7 a-6' },
      { id: 'l_lomas', dim: 2, n: 'Invaden las lomas', t: 'Traficantes de terrenos venden lotes en la pendiente de {lugar}.', op: [
        ['Cercar y sembrar la loma', 1.2, .75, 'q+14 a+4', 'q+5', 'Hay caminos, guardaparques y ningún lote en venta.', 'El cerco amanece cortado.', 'e'],
        ['Recuperar el terreno con la Policía', .5, .55, 'q+11', 'a-7 h-3', 'Salen los traficantes y no hay heridos.', 'Quienes compraron su lote no tienen a dónde ir.', 's']], no: 'q-9 a-4' },
      { id: 'l_escalera', dim: 2, n: 'Se cayó una escalera', t: 'La lluvia se llevó la única escalera de una ladera cerca de {lugar}.', op: [
        ['Hacer una nueva con muro', 1.3, .82, 'q+15 a+8', 'q+5', 'La gente baja sin miedo.', 'El muro quedó corto y hay que volver.', 'e'],
        ['Faena con materiales de la ciudad', .4, .65, 'q+9 a+8', 'a-4', 'El barrio la levanta en dos domingos.', 'Llegó el cemento, pero nadie dirigió la faena.', 'v']], no: 'q-9 a-8' },
      { id: 'l_piedras', dim: 2, zonas: ['moderna'], n: 'Caen piedras del acantilado', t: 'Cierran un carril de la Costa Verde. Ya hubo un auto golpeado.', op: [
        ['Poner mallas en todo el tramo', 1.5, .8, 'q+15 a+6', 'q+6', 'La malla aguanta el primer temblor.', 'Alcanzó para la mitad del tramo.', 'e'],
        ['Cerrar la vía los días de riesgo', .2, .6, 'q+6 h+2', 'a-6', 'Molesta, pero nadie sale herido.', 'El desvío colapsa media ciudad.', 'h']], no: 'q-9 a-6' },
      { id: 'l_casona', dim: 3, zonas: ['centro'], n: 'Se cae una casona', t: 'Viven once familias y el segundo piso ya cedió.', op: [
        ['Reforzarla y darles alquiler', 1.3, .75, 'q+14 a+7 h+2', 'q+4', 'La fachada se salva y las familias también.', 'Los dueños presentan una demanda y todo se para.', 'e'],
        ['Reubicar a las familias', .5, .65, 'q+7 a+6', 'a-6', 'Aceptan mudarse a un edificio nuevo.', 'Dicen que las mandas demasiado lejos.', 'v']], no: 'q-9 a-8' },
      { id: 'l_parque', dim: 3, n: 'Parque zonal abandonado', t: 'Las piscinas de {lugar} están vacías y las rejas, cerradas.', op: [
        ['Arreglarlo por completo', 1.2, .82, 'q+15 a+8', 'q+5', 'El domingo entran diez mil personas.', 'Abre, pero sin agua en las piscinas.', 's'],
        ['Que los clubes del barrio lo cuiden', .2, .62, 'q+8 a+6', 'a-3', 'Vuelven los talleres y los partidos.', 'Dos clubes se pelean por la llave.', 'v']], no: 'q-7 a-5' }
    ],
    DECISIONES: [
      { id: 'ld_relleno', n: 'El relleno sanitario se llena', t: 'Los distritos recogen la basura, pero la ciudad decide dónde termina. Queda espacio para poco tiempo.', op: [
        ['Abrir uno nuevo con gas y reciclaje', 2.4, .68, 'Z3+5 h+5', 'A-4', 'El gas da luz a miles de casas.', 'El distrito elegido sale a marchar.', 'e2'],
        ['Ampliar el que ya existe', 1, .72, 'Z3+2', 'A-3 h-3', 'Hay espacio para diez años más.', 'Falta el permiso ambiental.', 'l'],
        ['Que cada distrito busque el suyo', 0, .5, 'c-3', 'c-7 A-3', 'Se organizan entre vecinos.', 'La basura aparece en los ríos.', 'p']] },
      { id: 'ld_centro', n: 'Un Centro sin autos', t: 'Hay un plan para cerrar al tránsito el corazón del Centro Histórico.', op: [
        ['Cerrarlo de una vez', 1, .58, 'Z3+5 A+3 h+4', 'A-5', 'Se llenan los cafés y baja el ruido.', 'Los comerciantes protestan por la carga.', 'v'],
        ['Cerrar solo los fines de semana', .3, .78, 'Z3+2 A+2', 'A-1', 'Es un éxito y piden más.', 'Va poca gente y los negocios se quejan.', 'e2'],
        ['Dejarlo como está', 0, 1, 'h-2', '', 'Nadie se queja. Nadie aplaude tampoco.', '', '']] },
      { id: 'ld_torres', n: 'Edificios de veinte pisos', t: 'Una ordenanza permitiría torres en barrios de casas. Los distritos la rechazan.', op: [
        ['Aprobarla solo cerca del metro', 0, .62, 'Z1+3 i+.05 c+3', 'c-6 A-2', 'Hay más vivienda donde ya hay transporte.', 'Tres distritos la llevan al Tribunal Constitucional.', 'p'],
        ['Aprobarla como la pidieron', 0, .5, 'i+.12 A-4 r+6', 'r+14 A-6', 'Entra dinero por licencias.', 'Se sabe quién escribió la ordenanza.', 'l'],
        ['Archivarla', 0, .8, 'A+3 h+2', 'c-4', 'Los barrios lo celebran.', 'Los constructores dejan de saludarte.', 'h']] },
      { id: 'ld_marcha', n: 'Marcha en el Centro', t: 'Miles vienen a protestar contra el Gobierno. El ministro te pide que cierres las plazas.', op: [
        ['Permitirla y cuidar la ruta', .3, .66, 'h+5 A+3', 'A-4 Z3-2', 'Marchan, gritan y se van en paz.', 'Un grupo rompe vidrios al final.', 's0'],
        ['Cerrar las plazas', 0, .55, 'c+4 h-3', 'A-6 h-6', 'No pasa nada en el Centro.', 'La marcha entra igual y todo se ve en vivo.', 'p'],
        ['Decir que decida la Policía', 0, 1, 'h-3 A-1', '', 'Te libras del tema y se nota.', '', '']] },
      { id: 'ld_juegos', n: 'Juegos en Lima', t: 'Ofrecen que Lima sea sede de unos juegos internacionales. Hay que responder esta semana.', op: [
        ['Aceptar y usar las sedes que ya hay', 1.4, .65, 'A+5 h+5 Z3+3', 'A-3 $-1', 'La ciudad se luce y las sedes quedan abiertas al barrio.', 'Las cuentas no cierran.', 'e2'],
        ['Aceptar y construir todo nuevo', 3, .45, 'A+9 h+4 Z3+6', '$-2.5 A-6 r+6', 'La inauguración da la vuelta al mundo.', 'Quedan coliseos vacíos y deudas.', 'e2 h'],
        ['Agradecer y decir que no', 0, 1, 'h+1 A-1', '', 'Dices que primero van las escaleras y los buses.', '', '']] },
      { id: 'ld_agua', n: 'Parques con agua reciclada', t: 'Regar con agua potable cuesta una fortuna. Unas plantas de tratamiento lo cambiarían.', op: [
        ['Construir diez plantas', 1.8, .72, 'Z3+6 i+.04 h+3', 'Z3+2', 'Los parques están verdes y la cuenta baja.', 'Funcionan cuatro.', 'e2'],
        ['Cambiar el césped por plantas del desierto', .6, .65, 'Z3+3 h+2', 'A-3', 'Gastan poca agua y se ven bien.', 'La gente dice que secaste los parques.', 'v'],
        ['Seguir igual', 0, 1, 'i-.03', '', 'El recibo del agua sigue subiendo.', '', '']] }
    ]
  };

  // ==================== PRESIDENCIA ====================
  const PAIS = {
    cuerpo: 'el Congreso', jefatura: 'Presidencia del Consejo de Ministros', reclamos: 'Pedidos de las regiones',
    METAS: [
      { id: 'seg', mide: 'q0', n: 'Bajar la inseguridad', d: 'Seguridad, promedio del país', sube: [4, 10] },
      { id: 'lim', mide: 'q1', n: 'Hospitales que atienden', d: 'Salud, promedio del país', sube: [4, 10] },
      { id: 'pis', mide: 'q2', n: 'Mejores escuelas', d: 'Educación, promedio del país', sube: [4, 10] },
      { id: 'par', mide: 'q3', n: 'Más trabajo', d: 'Empleo, promedio del país', sube: [4, 10] },
      { id: 'obr', mide: 'obras', n: 'Entregar obras terminadas', d: 'Obras entregadas en tu mandato', fijo: [9, 15] },
      { id: 'bre', mide: 'peor', n: 'No dejar atrás a ninguna región', d: 'Servicios en la zona peor atendida', sube: [4, 10] },
      { id: 'mesa', mide: 'mesas', n: 'Gobernar con las regiones', d: 'Zonas con un acuerdo vigente al terminar', fijo: [3, 6] },
      { id: 'ate', mide: 'atendidos', n: 'Responder a las regiones', d: 'Pedidos atendidos, por ti o por tus ministros', fijo: [65, 82], pct: true },
      { id: 'eje', mide: 'ejecucion', n: 'Gastar lo presupuestado', d: 'Dinero para obras que sí se ejecutó', fijo: [65, 80], pct: true }
    ],
    UNIDADES: [
      { n: 'escuadrón', p: 'escuadrones', un: 'un escuadrón', t: 'Policía', ico: 'escudo', que: 'Sin escuadrones, la seguridad de la zona baja mes a mes.' },
      { n: 'brigada médica', p: 'brigadas', un: 'una brigada médica', t: 'Salud', ico: 'cruz', que: 'Médicos y equipos que van donde faltan. Sin brigadas, la salud empeora.' },
      { n: 'equipo', p: 'equipos', un: 'un equipo de educación y empleo', t: 'Escuelas', ico: 'libro', que: 'Maestros de apoyo y programas de trabajo. Sin equipos, educación y empleo bajan.' }
    ],
    ASESORES: [
      { id: 'legal', n: 'Secretaría jurídica', d: 'Revisa cada decreto antes de que lo firmes. Tu riesgo legal baja más rápido.' },
      { id: 'presupuesto', n: 'Asesor económico', d: 'Sabe mover partidas. Puedes hacer 4 cambios al año sin molestar al Congreso, en vez de 2.' },
      { id: 'prensa', n: 'Secretaría de prensa', d: 'Cuenta lo que hacen tus ministros. Delegar no te cuesta aprobación y tu rival pierde fuerza.' },
      { id: 'proyectos', n: 'Asesor de proyectos', d: 'Ordena los expedientes técnicos. Cada estudio completo termina un mes antes.' },
      { id: 'enlace', n: 'Enlace con el Congreso', d: 'Conversa con cada bancada todas las semanas. Tu apoyo sube un poco cada mes.' }
    ], PUESTOS: 3,
    CONVENIOS: [
      { id: 'facultades', n: 'Facultades para legislar', con: 'Congreso de la República', d: 'El Congreso te presta por cuatro meses la facultad de hacer leyes, solo sobre un tema: la extorsión. De cada decreto le das cuenta al Senado.', c: .2, meses: 4, voto: 'congreso', fx: 'Z0+4 A+1', da: 'Seguridad +4 en todas las zonas', fin: 'Terminó el plazo de las facultades: publicaste los decretos contra la extorsión y diste cuenta al Senado.' },
      { id: 'binacional', n: 'Gabinete binacional', con: 'Un país vecino', d: 'Los dos presidentes y sus ministros se sientan un día entero: bandas que cruzan la frontera, minería ilegal y carreteras. El Senado autoriza tu viaje.', c: .2, meses: 2, voto: 'senado', viaje: true, rinde: [0, 1.2], da: 'Tus escuadrones rinden 20% más', fin: 'Las policías de los dos países ya comparten información y operativos.' },
      { id: 'tlc', n: 'Tratado de comercio', con: 'Un bloque de países', d: 'Tu ministro negocia, tú lo firmas y el Senado lo aprueba. Sin su voto, el tratado no vale.', c: .4, meses: 8, voto: 'senado', h: 45, fx: 'i+.09 Z3+2', da: 'Más ingresos cada mes y empleo +2 en todas las zonas', fin: 'Entró en vigor el tratado de comercio.' },
      { id: 'gobierno', n: 'Acuerdo de gobierno a gobierno', con: 'Un país con experiencia en obras', d: 'Su equipo técnico te ayuda a preparar y vigilar las obras más grandes.', c: .5, mes: .05, meses: 4, cal: 1, da: 'Expedientes técnicos más sólidos', fin: 'El equipo extranjero ya revisa cada expediente de tus obras.' },
      { id: 'banco', n: 'Préstamo para hospitales', con: 'Un banco internacional', d: 'Dinero ahora, con intereses bajos y metas que cumplir. Lo aprueba el Congreso.', c: .1, meses: 5, voto: 'congreso', fx: '$+4 i-.05 Z1+2', da: 'Presupuesto, salud +2 y una cuota cada mes', fin: 'Llegó el préstamo del banco internacional para hospitales.' },
      { id: 'ocde', n: 'Entrar al club de la OCDE', con: 'OCDE', d: 'Es largo: revisan leyes, compras públicas y escuelas. Pide orden y paciencia.', c: .5, meses: 16, voto: 'senado', viaje: true, h: 52, fx: 'h+6 i+.08', da: 'Reputación +6 y más ingresos cada mes', fin: 'El Perú completó su ingreso a la OCDE.' }
    ],
    AUD: {
      inv: { n: 'Tu premier va al Congreso', d: 'La Constitución da 30 días para exponer el plan', t: 'Quien preside tu Consejo de Ministros expone el plan de gobierno ante los diputados. Desde 2026 ya no se vota la confianza, pero todos toman nota.', falta: 'c-6 h-3', nada: 'Tu premier no fue a exponer el plan de gobierno. El Congreso lo toma como un desplante.', directo: 'Empezar la exposición', op: [
        ['Un plan corto, con fechas', 0, .62, 'c+4 h+2', 'c-2', 'Tres metas claras. Hasta la oposición toma apuntes.', 'Le preguntan cifras y no las tiene.', 'h'],
        ['Recoger pedidos de cada bancada', 0, 1, 'c+3 A-1', '', 'Todos encuentran su obra en el discurso.', '', ''],
        ['Un discurso contra el Congreso', 0, .55, 'A+3 c-3', 'A-1 c-7', 'Las galerías aplauden de pie.', 'Lo interrumpen toda la noche.', 'v']] },
      jul: { n: 'Mensaje a la Nación', d: 'Cada 28 de julio das cuenta de tu gobierno', t: 'Es 28 de julio. Todo el país escucha qué hiciste este año y qué viene.', falta: 'A-3 h-5 c-4', nada: 'No diste el mensaje del 28 de julio. Nadie recuerda algo así.', directo: 'Empezar el mensaje', op: [
        ['Mostrar obras y cifras', 0, .62, 'h+2 A+1.2', 'h-1 A-1', 'Las cifras aguantan. Esa noche se habla de resultados.', 'Los periodistas revisan y falta la mitad.', 'j'],
        ['Reconocer lo que falta', 0, .6, 'A+1.8 h+1', 'A-1.2', 'Suena sincero. La gente lo comenta en la cena.', 'Suena a excusa.', 'v'],
        ['Anunciar un bono', .5, 1, 'A+1.5 h-1', '', 'Es lo único que sale en los titulares.', '', '']] } },
    PP: { ...D.PP, n: 'Consejo de Estado Regional', d: 'Los gobernadores proponen obras y eliges una', t: 'Tres gobernadores regionales llegaron a Palacio con su proyecto.', b: 'Escucharlos', noDijo: 'Los gobernadores expusieron sus obras y no les respondiste.', cumplio: 'Empezaste en {zona} la obra que acordaste con sus gobernadores.', fallo: 'Pasaron {plazo} meses y no empezaste la obra que acordaste con los gobernadores de {zona}.' }, MES_PP: 3, MES_AUD: [], DECIDE: [2, 7],
    // La renta anual se paga entre marzo y abril. Suma 12.
    ESTACION: [.92, .92, 1.25, 1.55, .92, .92, .92, .92, .92, .92, .92, .92],
    EVENTOS: { ...D.EVENTOS,
      terreno: { n: 'La comunidad pide ser consultada', t: 'La obra en {lugar} pasa por tierras de una comunidad. La ley manda consultarles antes de empezar.', bien: 0, mal: 2, op: [
        ['Hacer la consulta completa', .04, .6, 'a+3 h+1', 'a-3', 'Hay acuerdo y un acta firmada por todos.', 'La reunión se corta. Hay que volver a convocar.', 'h', { no: { q: 2 } }],
        ['Cambiar el trazo de la obra', .05, 1, '', '', 'La obra rodea sus tierras y queda un poco más chica.', '', '', { si: { q: 1, d: .88 } }],
        ['Entrar con la Policía', 0, .5, 'a-3', 'a-9 h-4 r+4', 'Las máquinas entran esa madrugada.', 'Hay heridos. Un juez paraliza la obra.', 's0', { no: { q: 3 } }]] },
      bases: { ...D.EVENTOS.bases, t: 'Tú no eliges a la constructora: la eligen los evaluadores. Lo que sí decide tu ministerio es qué pesa más en las bases.' },
      abandono: { ...D.EVENTOS.abandono, op: D.EVENTOS.abandono.op.map((o, i) => i ? Object.assign(o.slice(), { 0: 'Que la termine el ministerio' }) : o) } },
    MESA: { n: 'Gobernadores', quien: 'Gobernadores de', t: 'Los gobernadores regionales manejan hospitales, escuelas y carreteras de su región. Tú no los nombras: hay que ponerse de acuerdo.', tab: 'Regiones', tipos: [
      { id: 'seg', n: 'Comité contra el crimen', d: 'Región, Policía y rondas comparten información. Escuadrones +30% ahí.', rinde: [0, 1.3] },
      { id: 'obra', n: 'Obras a medias', d: 'La región pone la cuarta parte de cada obra nueva en su zona.', paga: .25 },
      { id: 'cua', n: 'Hospitales en red', d: 'Los hospitales de la región y los tuyos comparten médicos. Brigadas +30% ahí.', rinde: [1, 1.3] }], plata: 'Darles una transferencia', roto: 'Los gobernadores de {zona} dejaron el acuerdo: no hiciste la obra que prometiste.', bajo: 'Los gobernadores de {zona} dejaron el acuerdo. Con tu aprobación tan baja ahí, prefieren estar lejos.' },
    // Emergencia: 60 días como máximo. Desde 2026, alargarla necesita el voto del Senado.
    EMERGENCIA: { rinde: 1.6, mes: .15, dura: 2, tope: 48, espera: 6, fx: 'a+2 h-1', cansa: 'a-3 h-1' },
    CENSURA: { hacen: 66, n: 130, defiende: 'c+2', renuncia: 'A+.5 c+2', gana: 'c+6 h+1', cae: 'A-2 h-1 c-4', pierde: 'c-3 A-1.5', elecciones: 4 },
    PROBLEMAS: [
      { id: 'p_fuga', dim: 0, n: 'Fuga en un penal', t: 'Se escaparon doce presos cerca de {lugar}. Uno dirigía extorsiones desde su celda.', op: [
        ['Bloquear señales y trasladar cabecillas', 1.3, .72, 'q+15 a+6', 'q+4', 'Se acaban las llamadas y recapturan a nueve.', 'El bloqueador deja sin señal al barrio, no al penal.', 'e'],
        ['Cambiar a todo el personal del penal', .4, .6, 'q+9 h+2', 'a-4', 'Aparece quién abrió la puerta.', 'Los nuevos tampoco revisan nada.', 's']], no: 'q-10 a-7' },
      { id: 'p_mina', dim: 0, zonas: ['cnorte', 'snorte', 'ssur', 'selva'], n: 'Minas tomadas', t: 'Bandas armadas controlan túneles cerca de {lugar} y cobran por dejar trabajar.', op: [
        ['Policía y fiscales juntos', 1.5, .68, 'q+16 a+6', 'q+4', 'Caen los jefes y también quien les compraba el oro.', 'Alguien avisó y encuentran los túneles vacíos.', 'e'],
        ['Control de explosivos y combustible', .5, .6, 'q+9 h+2', 'a-4', 'Sin dinamita, el negocio se frena.', 'Entra por trocha lo que no pasa por la garita.', 's']], no: 'q-10 a-7' },
      { id: 'p_medicinas', dim: 1, n: 'Farmacias vacías', t: 'En los hospitales de {lugar} la gente sale con la receta y sin medicinas.', op: [
        ['Compra grande y reparto directo', 1.4, .78, 'q+15 a+8', 'q+5', 'En un mes hay medicinas en todas las postas.', 'Las cajas se quedan en un almacén de Lima.', 'e'],
        ['Dejar que cada hospital compre', .5, .62, 'q+9 a+5', 'a-4 r+2', 'Compran rápido lo que de verdad falta.', 'Cada uno paga un precio distinto.', 's']], no: 'q-10 a-9' },
      { id: 'p_anemia', dim: 1, n: 'Sube la anemia', t: 'En {lugar}, cuatro de cada diez niños pequeños tienen anemia.', op: [
        ['Visitas casa por casa', 1.1, .78, 'q+14 a+7 h+2', 'q+5', 'Las madres reciben ayuda cada semana y baja la cifra.', 'Las promotoras renuncian: no les pagan el pasaje.', 's'],
        ['Mejorar el desayuno escolar', .6, .62, 'q+9 a+5', 'a-5', 'Hay sangrecita, huevo y fruta.', 'Una marca entrega comida malograda.', 'e']], no: 'q-9 a-7' },
      { id: 'p_techo', dim: 2, n: 'Escuela sin techo', t: 'El viento se llevó el techo de un colegio en {lugar}. Estudian en el patio.', op: [
        ['Aulas nuevas antes de las lluvias', 1.3, .8, 'q+15 a+8', 'q+5', 'Vuelven a clases con techo, luz y carpetas.', 'Llegan las lluvias antes que las aulas.', 'e'],
        ['Dar el dinero a los padres', .4, .65, 'q+9 a+7', 'a-4', 'Lo arreglan en tres semanas y rinden cada sol.', 'Nadie sabe cómo rendir cuentas y se detiene.', 'v']], no: 'q-9 a-7' },
      { id: 'p_internet', dim: 2, n: 'Colegios sin internet', t: 'En {lugar} suben al cerro para mandar la tarea.', op: [
        ['Antenas satelitales', 1.2, .78, 'q+14 a+7', 'q+4', 'Hay señal en trescientas escuelas.', 'Llegan las antenas y no hay electricidad.', 'e'],
        ['Tabletas con las clases guardadas', .7, .66, 'q+10 a+5', 'a-3', 'Funcionan sin señal y los profesores las usan.', 'Se quedan en sus cajas.', 's']], no: 'q-8 a-5' },
      { id: 'p_helada', dim: 3, zonas: ['scentro', 'ssur'], n: 'Heladas', t: 'Quince grados bajo cero cerca de {lugar}. Se mueren las alpacas y se pierden cultivos.', op: [
        ['Cobertizos y forraje', 1.1, .82, 'q+13 a+9', 'q+5', 'Salvan los animales, que son todo su ahorro.', 'Los camiones llegan con la nieve encima.', 's'],
        ['Bono para las familias afectadas', .7, .66, 'q+7 a+8', 'a-4', 'Lo cobran antes de que acabe el mes.', 'La lista sale con nombres equivocados.', 'e']], no: 'q-9 a-10' },
      { id: 'p_papa', dim: 3, n: 'Se cae el precio de la cosecha', t: 'Los agricultores de {lugar} botan su cosecha en la carretera: les pagan menos de lo que gastaron.', op: [
        ['Comprar para colegios y comedores', 1.1, .76, 'q+13 a+8', 'q+4', 'El Estado compra directo y sube el precio.', 'La compra termina en manos de intermediarios.', 'e'],
        ['Mesa con mercados y transportistas', .2, .6, 'q+7 a+5', 'a-5', 'Acuerdan un precio para la campaña.', 'Los mayoristas no se presentan.', 'v']], no: 'q-8 a-8' },
      { id: 'p_derrame', dim: 1, zonas: ['selva', 'cnorte'], n: 'Derrame de petróleo', t: 'Una mancha negra avanza cerca de {lugar}. La gente se quedó sin agua ni pesca.', op: [
        ['Agua, médicos y limpieza inmediata', 1.3, .8, 'q+13 a+10 h+2', 'q+4', 'La mancha se detiene y nadie bebe agua sucia.', 'Llegan con baldes y sin equipos.', 's'],
        ['Obligar a la empresa a pagar todo', .3, .55, 'q+9 a+7 h+4', 'a-6', 'Pagan la limpieza y la multa.', 'Sus abogados ganan tiempo.', 'h']], no: 'q-11 a-10 h-1' }
    ],
    DECISIONES: [
      { id: 'pd_observa', n: 'Una ley que sale cara', t: 'El Congreso aprobó una ley muy popular que nadie sabe cómo pagar. Tienes quince días para observarla.', op: [
        ['Observarla y explicar por qué', 0, .6, 'h+5 c-3', 'c-8 A-3', 'La devuelven corregida.', 'Insisten con más votos que antes.', 'h'],
        ['Firmarla', 0, 1, 'A+4 c+4 i-.08', '', 'Todos salen en la foto. La cuenta llega después.', '', ''],
        ['Llevarla al Tribunal Constitucional', 0, .55, 'h+3 c-2', 'h-3 c-6', 'El Tribunal te da la razón.', 'El Tribunal dice que es válida.', 'l']] },
      { id: 'pd_pensiones', n: 'Otro retiro de pensiones', t: 'Piden retirar una vez más los ahorros para la jubilación.', op: [
        ['Oponerte y proponer una reforma', .5, .55, 'h+6 c-2', 'A-7 c-5', 'Hay una pensión mínima para todos y se cierra el tema.', 'Te gritan que ese dinero es suyo.', 'h p'],
        ['Aceptarlo con un tope', 0, .75, 'A+2', 'A-2 h-3', 'Alivia a muchas familias sin vaciar las cuentas.', 'Nadie queda conforme.', 'p'],
        ['Aceptarlo completo', 0, 1, 'A+5 h-5 i-.03', '', 'Hay colas felices en los bancos.', '', '']] },
      { id: 'pd_mina', n: 'Una mina muy grande', t: 'El proyecto daría miles de empleos. Los agricultores temen por el agua de {zona}.', op: [
        ['Primero el agua, después la mina', .8, .6, 'i+.16 A+3 h+4', 'A-4 h-2', 'La empresa construye un reservorio y hay acuerdo.', 'Nadie cree en la promesa y bloquean la vía.', 'h e2'],
        ['Aprobarla ya', 0, .45, 'i+.2 a-6', 'A-8 h-6 r+4', 'Empiezan las obras con custodia.', 'Hay heridos y la empresa se va.', 's0'],
        ['Cancelarla', 0, 1, 'A+1 h-1 i-.03', '', 'El valle celebra. Los inversionistas, no.', '', '']] },
      { id: 'pd_petrolera', n: 'La petrolera pide otro rescate', t: 'La empresa estatal no puede pagar sus deudas y vuelve a pedir dinero.', op: [
        ['Rescatarla con nueva administración', 2.2, .6, 'h+4 Z3+2', 'h-3', 'Llegan gerentes de carrera y dejan de perder.', 'El dinero desaparece en seis meses.', 'e2'],
        ['Vender una parte', 0, .5, '$+2.5 c-4', 'A-6 c-6', 'Entra un socio y dinero fresco.', 'Los sindicatos paralizan las refinerías.', 'p h'],
        ['Que se las arregle', 0, .5, 'h+2', 'A-6 Z3-3', 'Recorta gastos y sobrevive.', 'Falta combustible en la selva.', 'e2']] },
      { id: 'pd_sueldo', n: 'El sueldo mínimo', t: 'Sindicatos y empresas no se ponen de acuerdo. La decisión es tuya.', op: [
        ['Subirlo poco a poco', 0, .72, 'A+4 Z3+2', 'A-1 c-3', 'Hay un calendario de dos años y lo aceptan.', 'Ambos lados dicen que perdieron.', 'h'],
        ['Subirlo de golpe', 0, .5, 'A+8', 'Z3-4 A-2 c-4', 'El mercado interno se mueve.', 'Muchas empresas chicas despiden gente.', 'e2'],
        ['No moverlo', 0, 1, 'A-4 c+3', '', 'Los gremios empresariales te felicitan.', '', '']] },
      { id: 'pd_nino', n: 'Viene El Niño', t: 'El mar está tres grados más caliente. Faltan meses para las lluvias.', op: [
        ['Limpiar ríos y reforzar puentes', 2.6, .8, 'Z1+4 Z3+4 A+4 h+4', 'Z1+1 A+1', 'Llueve fuerte y los puentes siguen en pie.', 'Aguanta la mitad.', 'e2'],
        ['Guardar el dinero para la emergencia', 1, .62, 'A+2 h+2', 'A-6 Z1-3', 'La ayuda sale el mismo día.', 'El dinero estaba, pero nadie sabía usarlo.', 'e1'],
        ['Esperar', 0, .4, '', 'A-10 Z1-5 Z3-5 h-5', 'Llovió poco.', 'El norte queda bajo el agua.', 'x']] },
      { id: 'pd_frontera', n: 'Tensión en la frontera', t: 'Cientos de familias quedaron varadas en el puente entre los dos países.', op: [
        ['Corredor humanitario con el país vecino', .5, .62, 'h+6 A+2', 'A-4', 'Pasan ordenados y con ayuda.', 'El otro país cierra su lado.', 'h'],
        ['Cerrar con militares', .3, .6, 'A+3 h-4', 'A-3 h-8', 'La fila se dispersa.', 'Las fotos salen en todo el mundo.', 's0'],
        ['Que lo vea Cancillería', 0, 1, 'h-2', '', 'Se resuelve despacio, sin ti.', '', '']] }
    ]
  };

  const DISTRITO = { cuerpo: 'el concejo', jefatura: 'Gerencia municipal', METAS: D.METAS, UNIDADES: D.UNIDADES, ASESORES: D.ASESORES, PUESTOS: D.PUESTOS, CONVENIOS: D.CONVENIOS, AUD: D.AUDIENCIA, PP: { ...D.PP, n: 'Presupuesto participativo', d: 'Los vecinos proponen tres obras y eliges una', t: 'Vecinos de tres zonas llegaron con su propuesta.', b: 'Ver las propuestas' }, MES_PP: 5, MES_AUD: [4, 8], DECIDE: [2, 6, 10], ESTACION: D.ESTACION, EVENTOS: D.EVENTOS, PROBLEMAS: [], DECISIONES: [] };
  // Lima y el país tienen menos zonas y más grandes: cada reclamo pesa distinto y las unidades rinden un poco más. Sus obras cuestan casi el doble de unidades, así que también entra más.
  Object.assign(LIMA, { INGRESO: 1.2, LAZO: 1.8, PROB: .34, CALLE: { sin: -1.5, justo: -.2, mas: 1.6, tope: .7 } }); Object.assign(PAIS, { INGRESO: 1.25, LAZO: 1.8, PROB: .34, CALLE: { sin: -1.4, justo: -.12, mas: 1.6, tope: .75 } });
  D.NIV = [DISTRITO, LIMA, PAIS];
  for (const N of [LIMA, PAIS]) {
    for (const x of [...N.PROBLEMAS, ...N.DECISIONES, ...Object.values(N.EVENTOS), ...(N.AUD.op ? [] : Object.values(N.AUD))]) x.op.forEach(o => { o.cau = o[2] >= 1 ? '' : o[7]; });
  }
})(globalThis);
