// Las crisis: situaciones que llegan de improviso y hay que decidir en pocos segundos. Aquí están los textos y los números.
// Las reglas (cuándo salen y a quién) están en motor.js, las escenas animadas en escenas.js y la ventana con reloj en ultimominuto.js.
//
// Opción: igual que en contenido.js, más [7] marcas de causas.js, [8] pista que se ve antes de elegir y [9] consecuencias especiales:
//   tapa   lo que escondiste vuelve en la siguiente campaña. 'mal' = solo si sale mal
//   eco    [noticia, efectos]: vuelve a pasar factura en un cierre posterior
//   bota   se va el gerente del audio     para   la obra se atrasa un periodo ('mal' = solo si sale mal)
// Efecto propio de las crisis: m+1 = presentan una moción para sacarte y se vota al cerrar el periodo.
// Marcas propias: g el gerente es honrado     d la obra tuvo licitación
// `golpe` es lo que cuesta la noticia apenas aparece, decidas lo que decidas.
// `no` es lo que pasa si se acaba el tiempo: [efectos, texto, consecuencias].
(function (g) {
  const LISTA = [
    { id: 'audio', golpe: 'A-6 h-3', en: [0, 1, 2], n: 'Audio filtrado', t: 'En todas las radios suena un audio: una voz igual a la de {quien}, a cargo de {area}, pide coima por un contrato.', op: [
      ['Botarlo hoy mismo', 0, 1, 'A-2 h+3 r-3', '', 'Lo sacas antes del mediodía. Ahora te falta alguien en ese puesto.', '', '', 'Es seguro, pero te quedas sin esa persona', { bota: true }],
      ['Defenderlo en público', 0, .7, 'A+3 h+4 c+2 f-5', 'A-8 h-9 r+12 f+7', 'El peritaje te da la razón: el audio estaba trucado.', 'El peritaje confirma la voz. Tú pusiste la cara por esa persona.', 'g', 'Depende de si es inocente', { tapa: 'mal' }],
      ['No decir nada', 0, 1, 'A-5 h-4 f+6', '', 'El tema baja, pero nadie lo olvida.', '', '', 'Puede volver en la campaña', { tapa: true }]],
      no: ['A-8 h-6 r+6 f+7', 'Pasó el día y no dijiste nada. Todos entienden que lo sabías.', { tapa: true }], tapado: 'el audio de la coima' },
    { id: 'allanamiento', golpe: 'A-6 h-3', en: [0, 1, 2], n: 'Allanan tu despacho', t: 'Seis de la mañana. Fiscales y policías se llevan cajas y computadoras. La prensa espera en la puerta.', op: [
      ['Abrir todo y colaborar', 0, 1, 'r-16 A-6 h-2 c-5', '', 'Entregas hasta las claves. Duele hoy, pero la investigación se enfría.', '', '', 'Duele ahora y baja el riesgo legal'],
      ['Pedir respaldo político', 0, .6, 'r-4 A-3 c-3', 'r+8 A-8 c-9 m+1', 'Salen a respaldarte y la Fiscalía baja el tono.', 'Nadie quiere salir en la foto contigo. Piden tu salida.', 'p', 'Depende de tu apoyo político'],
      ['Encerrarte y no abrir', 0, .25, 'A-4 r+4', 'r+12 A-10 h-8 c-10 m+1', 'Tus seguidores rodean el local y los fiscales se van.', 'Rompen la puerta en vivo. La imagen da la vuelta al país.', 'v h', 'Depende de cuánto te quiere la gente']],
      no: ['r+12 A-10 h-8 c-10 m+1', 'Nadie te encontró. Para la prensa, estabas escapando.'] },
    { id: 'reportaje', golpe: 'A-6 h-2', en: [0, 1, 2], n: 'Reportaje del domingo', t: 'Un programa dice que esta obra costó más de la cuenta: {obra}. Te llaman para salir en vivo.', op: [
      ['Ir al set y dar la cara', 0, .45, 'A+3 h+5 f-6', 'A-8 h-5 f+6', 'Respondes todo sin leer un papel. Cierran el tema.', 'Te sudan las manos y se nota. El corte se vuelve viral.', 'h', 'Depende de tu reputación'],
      ['Mostrar los contratos', 0, .7, 'h+3 r-5 A-1', 'A-6 r+12 f+6', 'Hubo licitación y se ve en pantalla.', 'No hubo licitación. Acabas de mostrar la prueba.', 'd', 'Depende de si hubo licitación'],
      ['Mandar un comunicado', 0, 1, 'A-5 h-3 f+5', '', 'Lo leen con música de suspenso.', '', '', 'Puede volver en la campaña', { tapa: true }]],
      no: ['A-9 h-6 r+6 f+8', 'Dejan tu silla vacía en el set toda la noche.', { tapa: true }], tapado: 'el reportaje de la obra' },
    { id: 'extorsion', golpe: 'A-4 a-5', en: [0, 1], n: 'Extorsión en la obra', t: 'Dejaron una amenaza en {lugar}: o pagas cupo, o esta noche atacan a los obreros.', op: [
      ['Denunciar y cuidar la obra', .5, .55, 'A+3 a+4 h+3', 'A-7 a-6 h-3', 'La Policía los espera y caen tres. Los obreros siguen.', 'El equipo llega tarde y hay heridos. La obra se detiene.', 'e0', 'Depende de tu gerente de seguridad', { para: 'mal' }],
      ['Parar la obra', 0, 1, 'A-4 a-5 h-1', '', 'Nadie sale herido, pero la obra queda sola.', '', '', 'Es seguro, pero atrasa la obra', { para: true }],
      ['Pagar el cupo', .8, 1, 'r+10 h-3', '', 'Esa noche no pasa nada. Ya saben que pagas.', '', '', 'Calma por ahora', { eco: ['Los extorsionadores volvieron a cobrar y se supo que ya habías pagado.', '$-1.5 A-6 h-4 r+6'] }]],
      no: ['A-9 a-8 h-5', 'Atacan de noche. Hay dos obreros heridos y la obra se detiene.', { para: true }] },
    { id: 'desalojo', golpe: 'A-6 a-4', en: [0, 1], n: 'Desalojo con heridos', t: 'El desalojo en {lugar} se salió de control. Hay heridos y todo se ve en vivo.', op: [
      ['Pararlo e ir al lugar', 0, .65, 'A+2 a+5 h+4', 'A-5 a-5 c-4', 'Los vecinos te dejan hablar. Se instala una mesa.', 'Te reciben con piedras y tienes que retirarte.', 'v', 'Depende de tu aprobación en la zona'],
      ['Seguir con más gente', 0, .55, 'A-2 z0+5 c+4', 'A-9 a-9 h-6 r+9', 'El terreno queda libre sin más heridos.', 'Hay más heridos. Un video muestra el primer golpe.', 'e0', 'Depende de tu gerente de seguridad'],
      ['Decir que no lo ordenaste', 0, .5, 'A-2 h-1', 'A-7 h-6 r+6 f+6', 'Nadie encuentra tu firma. Te libras.', 'Aparece la orden, con tu firma.', 'l', 'Depende de tu riesgo legal', { tapa: 'mal' }]],
      no: ['A-9 a-9 h-6 r+6', 'Nadie dio la orden de parar. Termina con más heridos.'], tapado: 'el desalojo que dijiste no haber ordenado' },
    // Las tres opciones se arman en motor.js: una zona de verdad urgente, otra con daños y otra con cámaras. Hay que leer, no ir a la que más suena.
    { id: 'desastre', golpe: 'A-4 $-1.2', en: [0, 1, 2], n: 'Emergencia', t: '{que} golpea tres zonas y solo tienes un equipo listo. ¿A dónde va primero?', op: [],
      no: ['A-10 h-8', 'El equipo esperó tu orden con el motor encendido. Nunca llegó.'] },
    { id: 'aliado', golpe: 'c-10', en: [0, 1], n: 'Un aliado se voltea', t: 'En plena sesión, un regidor de tu lista amenaza con pasarse a la oposición. Quiere un puesto para su hermano.', op: [
      ['Darle el puesto', 0, 1, 'c+4 r+10 h-4', '', 'Vuelve a su asiento, sonriendo.', '', '', 'Se queda, pero deja huella', { tapa: true }],
      ['Decirle que no', 0, .5, 'c-3 h+4', 'c-15 h+1', 'Se queda solo: nadie quiere pelearse con la gente.', 'Se va y se lleva a varios.', 'v', 'Depende de tu aprobación'],
      ['Contarlo ante todos', 0, .4, 'c-4 A+4 h+4', 'c-18 A-2 m+1', 'La sala lo abuchea y pide disculpas.', 'Los demás regidores cierran filas con él.', 'h', 'Depende de tu reputación']],
      no: ['c-16 h-2', 'Dudaste demasiado. Cruza la sala y se sienta con la oposición.'], tapado: 'el puesto que le diste al hermano de un regidor' },
    { id: 'paro', golpe: 'A-8 c-5', en: [2], n: 'Paro nacional', t: 'Hay carreteras bloqueadas en medio país y un herido grave. Exigen que salgas a hablar.', op: [
      ['Viajar y negociar', .5, .65, 'A+5 h+4 c+2', 'A-6 h-3', 'Te sientas en la plaza y levantan el bloqueo.', 'No te dejan ni bajar del auto.', 'v', 'Depende de tu aprobación'],
      ['Declarar emergencia', 0, .5, 'A-3 c+4', 'A-11 h-8 r+9', 'Las carreteras se abren sin más heridos.', 'Hay más heridos y el paro crece.', 'e0', 'Depende de tu ministro de seguridad'],
      ['Aceptar todo el pliego', 1.5, 1, 'A+1 c-6 i-.06', '', 'El paro termina. En Lima dicen que cediste.', '', '', 'Es seguro, pero cuesta mucho dinero']],
      no: ['A-11 c-8 h-6', 'Tu silencio dura todo el día y el paro se extiende.'] },
    { id: 'gabinete', golpe: 'c-10 A-4', en: [2], n: 'Renuncia el gabinete', t: 'Tu primer ministro renuncia en vivo y varios lo siguen por el pasillo. El Congreso huele sangre.', op: [
      ['Pactar un gabinete', 0, .5, 'c+8 A-1', 'c-9 A-4 h-2', 'Tres bancadas entran al gobierno.', 'Te dejan esperando con la lista en la mano.', 'p', 'Depende de tu apoyo en el Congreso'],
      ['Llamar a técnicos', 0, .45, 'A+4 h+4 c-2', 'c-10 A-5', 'Aceptan los mejores. El país respira.', 'Uno por uno te dicen que no.', 'h', 'Depende de tu reputación'],
      ['Poner a tus amigos', 0, 1, 'c-9 A-3 h-2', '', 'Juran esa misma noche. Nadie aplaude.', '', '', 'Es rápido, pero cuesta apoyo']],
      no: ['c-14 A-7 h-5', 'Pasa el día sin gabinete. El dólar sube y el Congreso también.'] },
    { id: 'mocion', golpe: 'c-10 A-4', en: [2], n: 'Piden tu vacancia', t: 'Un grupo de congresistas entra al pleno con firmas para sacarte del cargo.', op: [
      ['Ir a defenderte', 0, .45, 'c+7 A+3 h+2', 'c-9 A-4 m+1', 'Hablas veinte minutos y se cae la moción.', 'Te gritan desde los escaños. La moción sigue.', 'h', 'Depende de tu reputación'],
      ['Comprar votos con obras', 0, 1, 'c+5 r+12 h-4', '', 'Los votos aparecen. También las facturas.', '', '', 'Funciona hoy y se paga después', { eco: ['Se supo cómo conseguiste los votos contra la vacancia.', 'A-7 h-5 r+8'] }],
      ['Llamar a la gente a la calle', 0, .55, 'A+3 c+2 f-4', 'c-9 A-6 m+1', 'La plaza se llena y varios retiran su firma.', 'Llega poca gente y se nota en las fotos.', 'v', 'Depende de tu aprobación']],
      no: ['c-12 A-6 m+1', 'Debaten sin ti. La moción sigue su camino.'] }
  ];
  // Desastres: qué los causa, en qué cargo salen y en qué distritos. `quebrada` = solo donde hay cerros o quebradas; `lluvia` = solo en el primer semestre.
  const DESASTRES = [
    { id: 'huaico', n: 'Huaico', q: 'Un huaico', quebrada: true, lluvia: true }, { id: 'incendio', n: 'Incendio', q: 'Un incendio', en: [0, 1] }, { id: 'sismo', n: 'Sismo', q: 'Un sismo' }
  ];
  const QUEBRADAS = ['lurigancho', 'chaclacayo', 'cieneguilla', 'sjl', 'comas', 'carabayllo', 'ate', 'puntahermosa', 'puntanegra', 'sanbartolo', 'santamaria', 'pucusana', 'independencia', 'rimac', 'vmt', 'pachacamac', 'lurin', 'ancon', 'santarosa', 'puentepiedra', 'elagustino'];
  // Partes de emergencia: [urgente, con daños, con cámaras]
  const PARTES = [
    ['Nadie contesta la radio desde hace una hora', 'Hay un adulto mayor atrapado con su familia', 'Piden una sola ambulancia: hay un niño inconsciente'],
    ['Decenas de llamadas: se dañaron tiendas y autos', 'Se cayó un muro y no hay luz. Todos salieron', 'La pista quedó cortada y hay mucho ruido'],
    ['Ya llegó la televisión y preguntan por ti', 'Un congresista exige ayuda en vivo. No hay heridos', 'Es tendencia en redes: el agua entró a un local']
  ];
  const RESCATE = [
    [.5, .6, 'a+10 A+4 h+5', 'a+2 A-3 h-1', 'Llegan justo a tiempo. Nadie murió.', 'Era el lugar correcto, pero al equipo le faltó preparación.', 'e2'],
    [.5, 1, 'a+4 A-6 h-3', '', 'Despejan los daños. En otra zona había gente en peligro.', '', ''],
    [.5, 1, 'a+3 A-9 h-7', '', 'Sales en todas las cámaras. En otra zona había gente en peligro.', '', '']
  ];
  // Lo que se tapó vuelve en la campaña
  const TAPADO = { id: 'h_tapado', n: 'Lo que tapaste vuelve', t: 'A tres semanas de la elección, tu rival revive el tema de {tapado}.', op: [
    ['Admitirlo y pedir disculpas', 0, .55, 'v-1 h+4', 'v-6', 'Duele, pero cierra el tema.', 'Preguntan por qué no lo dijiste antes.', 'h'],
    ['Decir que es guerra sucia', 0, .4, 'v+2 f-4', 'v-9 h-6', 'Tu base te cree.', 'Sacan las pruebas esa misma noche.', 'v l'],
    ['No tocar el tema', 0, 1, 'v-5', '', 'Te lo preguntan en cada parada.', '', '']] };
  if (g.CONTENIDO) g.CONTENIDO.historial.tapado = TAPADO;
  // Segundos para decidir y pausa para leer el título antes de que corra el reloj
  g.CRISIS = { LISTA, DESASTRES, QUEBRADAS, PARTES, RESCATE, TIEMPO: 15 };
})(globalThis);
