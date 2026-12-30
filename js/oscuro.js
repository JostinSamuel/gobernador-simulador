// El lado oscuro: cobrar el diezmo, comprar votos y presionar a un juez. Aquí están los textos y los números; las reglas, en motor.js (`turbio`, `sombra`, `epilogo`).
// Todo es inventado: personajes, oficios y casos no corresponden a nadie real.
// Cómo funciona: lo que cobras va a un dinero escondido, que solo sirve para esto. Cada trampa deja a una persona que lo sabe.
// Unas son leales y no hablan nunca; las demás aguantan un tiempo. Ninguna de las dos cosas se ve: un cierre antes de hablar se ponen nerviosas. Lo que cuentan suma pruebas.
(function (g) {
  const O = {
    TOPE: { 6: 1, 12: 2, 1: 1 },          // trampas por periodo. Pagar un silencio no cuenta
    ABRE: 30, PRESO: 60,                  // pruebas para que abran un caso y para que un juez te mande a prisión
    LEAL: .4, OLVIDO: .5, CIERRA: 12,     // cuántos no hablan nunca; pruebas que se enfrían por mes; con menos de CIERRA se archiva el caso
    DESPUES: .5,                          // al dejar el cargo, cuánto pesa lo que sabe cada persona que nunca habló
    DIEZMO: [
      { pct: .1, rinde: .85, peso: 18, r: 4, n: 'Pedir el 10%', t: 'La obra rinde 15% menos' },
      { pct: .2, rinde: .6, peso: 26, r: 8, n: 'Pedir el 20%', t: 'Usan peor material: la obra rinde 40% menos' }],
    VOTO: { c: .15, peso: 20, r: 5 },     // costo si la bancada tiene un quinto de los votos
    APOYO: { c: .28, peso: 22, fx: 'c+10 r+6' },
    JUEZ: { c: .4, peso: 34, fx: 'r-18', mal: 'r+12 h-8 c-4', pruebas: 20, desde: 40, op: ['Presionar a un juez', 0, .6, '', '', '', '', 'p'] },
    CALLA: { c: .12, sube: .7, fx: 'r+2', mas: { 6: 3, 12: 1, 1: 12 } },          // cada pago al mismo testigo cuesta 70% más
    CONFIESA: { fx: 'A-9 h-14 c-12 r-15', deja: 22 },
    HABLA: [[30, 'A-8 h-9 f+7 r+10'], [0, 'A-5 h-6 f+5 r+7']],          // según cuánto pesa lo que cuenta
    CASO: 'A-3 c-3', INICIA: 'A-6 h-6 c-5',
    NIEGA: 'h+2 c-3',                     // denunciar a quien te ofrece
    VISITA: .4, CAMPANA: .3
  };
  // Quién se entera de cada trampa: [oficio de hombre, oficio de mujer]
  O.ROL = {
    diezmo: [['Contador de la constructora', 'Contadora de la constructora'], ['Residente de la obra', 'Residente de la obra'], ['Chofer que llevó el maletín', 'Chofer que llevó el maletín']],
    voto: [['Asesor de la bancada', 'Asesora de la bancada'], ['Asistente que contó los sobres', 'Asistente que contó los sobres']],
    apoyo: [['Operador político', 'Operadora política'], ['Mozo del restaurante', 'Moza del restaurante']],
    juez: [['Secretario del juzgado', 'Secretaria del juzgado'], ['Abogado que hizo la llamada', 'Abogada que hizo la llamada']],
    campana: [['Jefe de tu campaña', 'Jefa de tu campaña'], ['Dueño del almacén de víveres', 'Dueña del almacén de víveres']]
  };
  O.SABE = { diezmo: 'Sabe que cobraste el {pct}% de «{obra}»', voto: 'Sabe que le pagaste a {a}', apoyo: 'Sabe quién pagó por los votos', juez: 'Sabe que presionaste al juez', campana: 'Sabe quién pagó los víveres de la campaña' };
  O.DIJO = { diezmo: ['«Yo llevé el maletín»', 'cobró el {pct}% de la obra «{obra}»'], voto: ['«Conté cada sobre»', 'pagó a {a} por sus votos'], apoyo: ['«Los votos tenían precio»', 'compró el apoyo que le faltaba'], juez: ['«Llamaron al juez de noche»', 'presionó a un juez para frenar una investigación'], campana: ['«Los víveres no eran regalo»', 'pagó su campaña con dinero escondido'] };
  // Visitas: alguien te ofrece algo. No ir no cuesta nada
  O.VISITAS = {
    contratista: { n: 'Te espera un contratista', d: 'Estacionamiento, once de la noche', t: 'Construye «{obra}». Baja la ventana del auto: «Siempre hay algo para quien firma. Usted dirá cuánto».', escena: 'maletin' },
    operador: { n: 'Un operador quiere verte', d: 'Mesa del fondo, sin celulares', t: '«Sé a quién le falta plata y a quién le sobran votos. Con un sobre, mañana amaneces con más apoyo».', escena: 'sobre' },
    abogado: { n: 'Te llama un abogado', d: 'Número desconocido', t: '«Conozco al juez que ve tu tema. Una llamada, un favor, y tu expediente se queda en el último cajón».', escena: 'juez' }
  };
  O.HECHO = {
    diezmo: 'El maletín cambia de auto. Nadie firma nada.', voto: 'Los sobres pasan por debajo de la mesa.', apoyo: 'Los sobres pasan por debajo de la mesa. Mañana votarán distinto.',
    juez: 'El expediente cae al último cajón. El juez no te mira a los ojos.', juezmal: 'El juez grabó la llamada y la entregó a la Fiscalía.', juezaplaza: 'El juez acepta postergar tu audiencia. La próxima fecha llegará.',
    calla: 'Cuenta los billetes dos veces y se va sin despedirse. Volverá a pedir.', confiesa: 'Entregas el dinero y cuentas todo. Sales por la puerta de adelante, entre cámaras.'
  };
  O.evento = c => ({ id: 'o_viveres', n: 'Tu dinero escondido', t: 'El jefe de tu campaña tiene un almacén lleno de víveres y pregunta con qué se pagan. Son bolsas con billetes adentro.', op: [
    Object.assign(['Repartir bolsas con billetes', 0, 1, 'v+6 r+5', '', 'Se acaban en una mañana. Muchos preguntan cuándo vuelves.', ''], { cau: '', negro: c }),
    Object.assign(['Hacer campaña sin eso', 0, 1, 'v+1 h+2', '', 'Caminas más y duermes menos, pero nadie tiene nada que contar.', ''], { cau: '' })] });
  // El caso abierto, en la campaña
  if (g.CONTENIDO) g.CONTENIDO.historial.caso = { id: 'h_caso', n: 'Campaña con caso abierto', t: 'La Fiscalía te investiga y cada entrevista empieza con la misma pregunta.', op: [
    ['Responder en cada entrevista', 0, .5, 'v+1 h+3', 'v-7', 'No convences a todos, pero dejan de preguntar.', 'Te contradices en vivo.', 'h'],
    ['Decir que es persecución', 0, .45, 'v+3', 'v-9 h-5', 'Tu gente cierra filas.', 'Esa noche publican un audio.', 'v'],
    ['Suspender las entrevistas', 0, 1, 'v-5', '', 'Ponen tu silla vacía.', '', '']] };
  g.OSCURO = O;
})(globalThis);
