// Contenido del juego. Aquí están los cargos superiores, la campaña y los perfiles; los distritos están en distritos.js y las reglas están en motor.js.
//
// Opción: [texto, costo, facilidad (1 = siempre sale bien; ver causas.js), efectos si sale bien, efectos si sale mal, texto bien, texto mal]
// Efectos: q±n  calidad del tema del problema en la zona     z0±n  calidad del tema 0..3 en la zona
//          Z0±n calidad del tema 0..3 en todas las zonas     a±n   aprobación en la zona
//          A±n  aprobación general   c±n apoyo del concejo   r±n   riesgo legal
//          h±n  reputación           $±n presupuesto         i±n   ingreso mensual     v±n votos (campaña)
//          f±n  fuerza del rival      w±n votos para revocarte
// Costos en "unidades": cada nivel las convierte a soles con `escala`.
(function (g) {
  const PERFILES = [
    { id: 'tecnico', n: 'Perfil técnico', t: 'Tus licitaciones casi nunca se atrasan.' },
    { id: 'dirigente', n: 'Dirigencia vecinal', t: 'Empiezas con más aprobación en los barrios.' },
    { id: 'empresario', n: 'Empresa propia', t: 'Más ingresos, pero te miran con lupa.' },
    { id: 'comunicador', n: 'Medios y redes', t: 'Convences con menos apoyo en cada decisión política.' }
  ];

  // Bancadas del concejo (o del Congreso). Los nombres son inventados. n: nombre en el distrito, en Lima y en el país.
  // op: lo que piden a cambio de su voto. c: costo si tienen un quinto de los votos; fx: efectos, con q/z/a sobre la zona de la bancada;
  //     compromiso: hay que iniciar una obra en su zona dentro del plazo; demora: turnos extra de la obra.
  const BANCADAS = [
    { id: 'dirigentes', n: ['Dirigentes vecinales', 'Dirigentes de las laderas', 'Bloque de las regiones'], quiere: 'Quieren obras y presencia en {zona}.', op: [
      { id: 'compromiso', n: 'Prometer una obra en {zona}', compromiso: true, fx: '' }, { id: 'faena', n: 'Pagar una faena en {zona}', c: .4, fx: 'a+3' }] },
    { id: 'fiscales', n: ['Fiscalizadores', 'Fiscalizadores', 'Bloque anticorrupción'], quiere: 'Revisan cada contrato y nunca apoyan una adjudicación directa.', op: [
      { id: 'veeduria', n: 'Aceptar una veeduría de la obra', c: .2, demora: 1, fx: 'h+1' }] },
    { id: 'empresa', n: ['Comerciantes', 'Gremios empresariales', 'Bloque empresarial'], quiere: 'Quieren pagar menos y vender más en {zona}.', op: [
      { id: 'licencias', n: 'Bajar el costo de las licencias', nPais: 'Dar un beneficio tributario', fx: 'i-.05' }, { id: 'compromiso', n: 'Prometer una obra en {zona}', compromiso: true, fx: '' }] },
    { id: 'operadores', n: ['Operadores políticos', 'Operadores políticos', 'Operadores políticos'], quiere: 'Buscan puestos para su gente y salir en la foto.', op: [
      { id: 'puestos', n: 'Darles dos puestos', fx: 'r+9 h-3' }, { id: 'foto', n: 'Cederles la inauguración', fx: 'A-1.5' }] },
    { id: 'independientes', n: ['Independientes', 'Independientes', 'Independientes'], quiere: 'Miran la encuesta: te apoyan si tu aprobación llega a 55%.', op: [
      { id: 'asamblea', n: 'Explicar la obra en una asamblea', c: .35, fx: 'h+1' }] }
  ];

  const Q = (a, b, c, d) => [a, b, c, d];
  const lima = {
    id: 'lima', cargo: 'Alcalde de Lima Metropolitana', corto: 'Lima Metropolitana', postula: 'Campaña a la alcaldía de Lima Metropolitana', inicio: [2031, 1], anios: 4, escala: 60,
    consejo: 'Concejo Metropolitano', regidores: 39, fuente: 'lima',
    temas: ['Seguridad', 'Transporte', 'Laderas', 'Espacio público'], iconos: ['escudo', 'bus', 'cerro', 'arbol'],
    planes: [['Serenazgo metropolitano', [0]], ['Buses y semáforos', [1]], ['Prevención y parques', [2, 3]]],
    zonas: [
      { id: 'norte', n: 'Lima Norte', pop: 2600, q: Q(34, 34, 38, 38), prio: 0, m: ['Ancón', 'Santa Rosa', 'Carabayllo', 'Puente Piedra', 'Comas', 'Los Olivos', 'Independencia', 'San Martín de Porres'], s: [['Panamericana Norte', -77.07, -11.95], ['Av. Túpac Amaru', -77.045, -11.92], ['Puente Piedra', -77.075, -11.865]] },
      { id: 'este', n: 'Lima Este', pop: 2500, q: Q(32, 32, 30, 34), prio: 2, m: ['San Juan de Lurigancho', 'Ate', 'Santa Anita', 'El Agustino', 'Lurigancho', 'Chaclacayo', 'Cieneguilla'], s: [['Av. Próceres de la Independencia', -77.0, -11.985], ['Carretera Central', -76.93, -12.03], ['Quebrada de Chosica', -76.72, -11.95]] },
      { id: 'centro', n: 'Lima Centro', pop: 850, q: Q(32, 40, 42, 36), prio: 0, m: ['Lima', 'Rímac', 'Breña', 'La Victoria', 'San Luis'], s: [['Plaza San Martín', -77.035, -12.052], ['Gamarra', -77.015, -12.066], ['Cerro San Cristóbal', -77.018, -12.034]] },
      { id: 'moderna', n: 'Lima Moderna', pop: 1550, q: Q(54, 46, 60, 58), prio: 1, m: ['Jesús María', 'Lince', 'Pueblo Libre', 'Magdalena del Mar', 'San Miguel', 'San Isidro', 'Miraflores', 'Surquillo', 'San Borja', 'Barranco', 'Santiago de Surco', 'La Molina'], s: [['Av. Javier Prado', -77.02, -12.092], ['Costa Verde', -77.05, -12.115], ['Vía Expresa', -77.024, -12.11]] },
      { id: 'sur', n: 'Lima Sur', pop: 1750, q: Q(36, 34, 32, 34), prio: 1, m: ['Chorrillos', 'San Juan de Miraflores', 'Villa María del Triunfo', 'Villa El Salvador', 'Pachacámac', 'Lurín'], s: [['Panamericana Sur', -76.96, -12.2], ['Av. Pachacútec', -76.945, -12.175], ['Lomas de VMT', -76.91, -12.15]] },
      { id: 'balnearios', n: 'Balnearios', pop: 60, q: Q(50, 40, 48, 50), prio: 3, m: ['Punta Hermosa', 'Punta Negra', 'San Bartolo', 'Santa María del Mar', 'Pucusana'], s: [['Punta Hermosa', -76.82, -12.335], ['Pucusana', -76.79, -12.475]] }
    ],
    obras: [
      { id: 'corredor', n: 'Corredor de buses', dim: 1, c: 3.4, d: 22 },
      { id: 'central', n: 'Central de videovigilancia', dim: 0, c: 2.6, d: 19 },
      { id: 'muros', n: 'Muros y escaleras', dim: 2, c: 1.8, d: 19 },
      { id: 'parquezonal', n: 'Parque zonal', dim: 3, c: 2.4, d: 21 }
    ],
    problemas: [
      { id: 'trafico', dim: 1, n: 'Vía colapsada', t: 'Dos horas para cruzar {lugar}.', op: [
        ['Semáforos inteligentes', 1.4, .8, 'q+15 a+7', 'q+5', 'El viaje baja veinte minutos.', 'Quedan en ámbar permanente.'],
        ['Carril solo para buses', .5, .58, 'q+13 a+6 h+3', 'a-7', 'Los buses vuelan.', 'Los autos lo invaden.']], no: 'q-8 a-6' },
      { id: 'paro', dim: 1, n: 'Paro de transportistas', t: 'Conductores bloquean {lugar} por extorsiones y papeletas.', op: [
        ['Mesa con policía y gremios', .4, .65, 'q+9 z0+6 a+8', 'a-4', 'Se levanta el paro con plan de seguridad.', 'Los gremios se dividen.'],
        ['Buses de contingencia', 1.2, .85, 'q+10 a+6', 'q+3', 'Nadie se queda a pie.', 'Alcanza para una sola ruta.']], no: 'q-9 a-8' },
      { id: 'sicariato', dim: 0, n: 'Balaceras', t: 'Tercera balacera del mes cerca de {lugar}.', op: [
        ['Sistema único de cámaras', 1.6, .75, 'q+16 a+7', 'q+5', 'Todos los distritos comparten imágenes.', 'Cada distrito usa un sistema distinto.'],
        ['Operativos conjuntos', .7, .6, 'q+12 a+7', 'a-4', 'Caen dos bandas.', 'La información se filtró.']], no: 'q-10 a-8' },
      { id: 'huaico', dim: 2, n: 'Alerta de huaico', t: 'Llueve en la sierra y {lugar} está en la ruta del lodo.', op: [
        ['Limpiar cauces y poner mallas', 1.3, .85, 'q+17 a+9', 'q+7', 'El lodo pasa de largo.', 'Resiste a medias.'],
        ['Evacuar por prevención', .5, .65, 'q+7 a+8 h+5', 'a-6', 'Cero víctimas.', 'No llueve y te llaman alarmista.']], no: 'q-12 a-11' },
      { id: 'incendio', dim: 2, n: 'Incendio en un cerro', t: 'Decenas de viviendas afectadas cerca de {lugar}.', op: [
        ['Módulos y títulos seguros', 1.4, .8, 'q+12 a+11', 'a+3', 'Las familias tienen techo en un mes.', 'Los módulos llegan tarde.'],
        ['Campaña de donaciones', .2, .6, 'a+8 h+3', 'a-5', 'Lima responde.', 'Las donaciones se pierden en almacén.']], no: 'q-7 a-10' },
      { id: 'ambulantes', dim: 3, n: 'Plaza tomada', t: 'Mafias cobran cupo a ambulantes en {lugar}.', op: [
        ['Formalizar y reubicar', 1, .7, 'q+13 a+7 h+4', 'a-3', 'Galería propia y plaza libre.', 'La galería queda vacía.'],
        ['Recuperar por la fuerza', .4, .55, 'q+14 a+3', 'a-9 h-4', 'Amanece despejada.', 'Hay heridos y videos.']], no: 'q-8 a-5' }
    ],
    decisiones: [
      { id: 'peajes', turno: 0, n: 'El contrato de los peajes', t: 'Un viejo contrato de peajes es muy impopular y muy caro de romper.', op: [
        ['Renegociar', .3, .6, 'A+6 h+4', 'A-4', 'Baja la tarifa en las zonas más pobres.', 'La empresa no cede.'],
        ['Anularlo', 0, .35, 'A+14', '$-5 h-6', 'Es tu gran victoria política.', 'Pierdes el arbitraje.'],
        ['Respetarlo', 0, .8, 'i+.2 A-5', 'A-9', 'Entra dinero estable.', 'Te gritan en cada caseta.']] },
      { id: 'tren', n: 'Trenes, buses o cables', t: 'Hay plata para un solo gran proyecto de transporte.', op: [
        ['Red de buses eléctricos', 3, .72, 'Z1+13 A+6', 'Z1+4', 'Lima se mueve distinto.', 'Llega la mitad de la flota.'],
        ['Teleféricos a los cerros', 2.4, .6, 'Z1+8 Z2+7 A+7', '$-1 A-3', 'Bajan en doce minutos.', 'Un poste cae en zona arqueológica.'],
        ['Tren de cercanías', 3.6, .42, 'Z1+20 A+12 h+6', 'A-7 h-4', 'Se inaugura a tiempo, contra todo pronóstico.', 'Trenes comprados y sin vía.']] },
      { id: 'deuda', n: 'Bonos para obras', t: 'Puedes emitir deuda por el resto de tu mandato.', op: [
        ['Emitir a lo grande', 0, .75, '$+9 i-.3', '$+6 i-.45', 'Caja llena para construir.', 'Los intereses pesan.'],
        ['Monto moderado', 0, .88, '$+5 i-.14', '$+3 i-.16', 'El mercado confía.', 'Colocas menos de lo esperado.'],
        ['Sin deuda', 0, 1, 'h+4', '', 'Las calificadoras te aplauden.', '']] },
      { id: 'alcaldes', n: 'Los 42 alcaldes distritales', t: 'Quieren más recursos. Sin ellos no hay plan metropolitano.', op: [
        ['Fondo por resultados', 2, .75, 'Z0+5 Z3+5 h+4 c+6', 'c-4', 'Compiten por hacerlo mejor.', 'Se quejan de los criterios.'],
        ['Repartir a los aliados', 1.2, .7, 'c+18 h-6', 'r+16 A-5', 'Tienes mayoría asegurada.', 'Se filtra la lista.'],
        ['Negar el pedido', 0, .5, '$+1', 'c-14', 'Entienden la situación.', 'Te arman un bloque opositor.']] },
      { id: 'licitacion', n: 'La consultora de tu amigo', t: 'Un amigo de campaña quiere la supervisión de tu obra más grande.', op: [
        ['Que concurse como todos', 0, .85, 'h+6', 'c-6', 'Pierde y lo acepta.', 'Se va hablando mal de ti.'],
        ['Dársela', 0, .5, 'c+8 $+2 r+22', 'r+40 h-10', 'Nadie pregunta.', 'Un reportaje dominical lo cuenta todo.']] },
      { id: 'nino', n: 'Se anuncia El Niño', t: 'Los científicos avisan con meses de anticipación.', op: [
        ['Invertir fuerte en prevención', 3, .85, 'Z2+13 h+7 A+3', 'Z2+7', 'Llueve y la ciudad aguanta.', 'Aguanta casi todo.'],
        ['Solo zonas críticas', 1.4, .6, 'Z2+7', 'Z2-6 A-7', 'Acertaste con las quebradas.', 'Cayó donde no miraste.'],
        ['Esperar', 0, .35, '', 'Z2-14 A-14 h-6', 'El Niño fue débil.', 'El Niño no fue débil.']] }
    ]
  };

  const pais = {
    id: 'pais', cargo: 'Presidente del Perú', corto: 'Perú', postula: 'Presidenciales (Perú)', inicio: [2036, 7], anios: 5, escala: 900,
    consejo: 'Congreso', regidores: 130, fuente: 'peru',
    temas: ['Seguridad', 'Salud', 'Educación', 'Empleo'], iconos: ['escudo', 'cruz', 'libro', 'moneda'],
    planes: [['Policía y justicia', [0]], ['Salud pública', [1]], ['Educación y empleo', [2, 3]]],
    zonas: [
      { id: 'cnorte', n: 'Costa norte', pop: 7800, q: Q(30, 38, 44, 42), prio: 0, m: ['Tumbes', 'Piura', 'Lambayeque', 'La Libertad', 'Ancash'], s: [['Trujillo', -79.03, -8.11], ['Piura', -80.63, -5.19], ['Chiclayo', -79.84, -6.77]] },
      { id: 'limac', n: 'Lima y Callao', pop: 12000, q: Q(32, 46, 52, 46), prio: 0, m: ['Lima', 'Callao'], s: [['Lima', -77.03, -12.05]] },
      { id: 'csur', n: 'Costa sur', pop: 3300, q: Q(48, 48, 56, 48), prio: 3, m: ['Ica', 'Arequipa', 'Moquegua', 'Tacna'], s: [['Arequipa', -71.54, -16.4], ['Ica', -75.73, -14.07]] },
      { id: 'snorte', n: 'Sierra norte', pop: 1900, q: Q(44, 32, 34, 32), prio: 2, m: ['Cajamarca', 'Amazonas'], s: [['Cajamarca', -78.51, -7.16], ['Chachapoyas', -77.87, -6.23]] },
      { id: 'scentro', n: 'Sierra centro', pop: 3300, q: Q(42, 34, 38, 36), prio: 1, m: ['Huánuco', 'Pasco', 'Junín', 'Huancavelica', 'Ayacucho'], s: [['Huancayo', -75.21, -12.07], ['Ayacucho', -74.22, -13.16]] },
      { id: 'ssur', n: 'Sierra sur', pop: 3000, q: Q(44, 34, 40, 34), prio: 3, m: ['Cusco', 'Apurímac', 'Puno'], s: [['Cusco', -71.97, -13.52], ['Puno', -70.02, -15.84]] },
      { id: 'selva', n: 'Selva', pop: 2700, q: Q(40, 26, 30, 34), prio: 1, m: ['Loreto', 'San Martín', 'Ucayali', 'Madre de Dios'], s: [['Iquitos', -73.25, -3.75], ['Pucallpa', -74.55, -8.38], ['Tarapoto', -76.36, -6.49]] }
    ],
    obras: [
      { id: 'penal', n: 'Comisarías y penal nuevo', dim: 0, c: 3, d: 22 },
      { id: 'hospitales', n: 'Red de hospitales', dim: 1, c: 3.4, d: 24 },
      { id: 'escuelas', n: 'Escuelas bicentenario', dim: 2, c: 2.8, d: 22 },
      { id: 'tren', n: 'Tren o autopista', dim: 3, c: 3.8, d: 25 }
    ],
    problemas: [
      { id: 'bandas', dim: 0, n: 'Bandas de extorsión', t: 'Transportistas y bodegas de {lugar} paran contra la extorsión.', op: [
        ['Unidad de élite contra extorsión', 1.5, .72, 'q+18 a+9', 'q+4 a-3', 'Caen los cabecillas.', 'Dirigen todo desde el penal.'],
        ['Estado de emergencia', .6, .5, 'q+10 a+6', 'a-7 h-3', 'Baja el delito un tiempo.', 'Los militares patrullan, los cobros siguen.']], no: 'q-11 a-9' },
      { id: 'dengue', dim: 1, n: 'Brote de dengue', t: 'Hospitales de {lugar} atienden en los pasillos.', op: [
        ['Fumigar y hospitales de campaña', 1.4, .82, 'q+15 a+9', 'q+5', 'La curva baja en seis semanas.', 'Llega tarde el insecticida.'],
        ['Campaña contra criaderos', .4, .6, 'q+10 a+5 h+2', 'a-4', 'Los colegios la lideran.', 'Nadie abre la puerta.']], no: 'q-11 a-9' },
      { id: 'protesta', dim: 3, n: 'Región en paro', t: 'Bloqueos en {lugar}: piden obras y respeto.', op: [
        ['Viajar y dialogar', .5, .65, 'q+10 a+14 h+5', 'a-5', 'Firman un acta con fechas.', 'No te dejan hablar.'],
        ['Mandar ministros', .2, .5, 'q+6 a+6', 'a-7', 'Consiguen una tregua.', 'Los reciben a silbidos.'],
        ['Despejar por la fuerza', 0, .4, 'q+4 c+4', 'a-20 h-15 A-6', 'Se abren las vías.', 'Hay heridos graves. El país lo recuerda.']], no: 'q-9 a-12' },
      { id: 'maestros', dim: 2, n: 'Huelga de maestros', t: 'Sin clases en {lugar}.', op: [
        ['Mejorar sueldos por etapas', 1.7, .85, 'q+15 a+8', 'q+5', 'Vuelven a las aulas.', 'Una facción sigue.'],
        ['Negociar recuperación de clases', .3, .58, 'q+9 a+5', 'a-5', 'Recuperan los sábados.', 'Se rompe la mesa.']], no: 'q-10 a-7' },
      { id: 'fabrica', dim: 3, n: 'Cierre de empresas', t: 'Miles de despidos en {lugar}.', op: [
        ['Crédito barato y compras del Estado', 1.4, .75, 'q+15 a+8', 'q+4', 'Se salvan los puestos.', 'El crédito va a los de siempre.'],
        ['Empleo temporal', .9, .82, 'q+9 a+8', 'q+3', 'Alivia mientras reabre la industria.', 'Dura tres meses.']], no: 'q-9 a-8' },
      { id: 'terremoto', dim: 1, n: 'Terremoto', t: 'Magnitud 7,4 cerca de {lugar}. El país te mira.', op: [
        ['Ir a la zona y desplegar todo', 2, .85, 'q+12 a+16 h+6', 'a+4', 'La ayuda llega en horas.', 'El puente aéreo se satura.'],
        ['Coordinar desde Palacio', .9, .55, 'q+8 a+5', 'a-10', 'La ayuda llega ordenada.', 'Se te ve lejos.']], no: 'q-14 a-18 h-8' }
    ],
    decisiones: [
      { id: 'gabinete', turno: 0, n: 'Tu primer gabinete', t: 'El Congreso debe darle la confianza.', op: [
        ['De ancha base', 0, .75, 'c+14 A+3', 'c+4 A-3', 'Voto de confianza amplio.', 'Parece un reparto.'],
        ['Técnico e independiente', 0, .62, 'h+6 i+.25 c-4', 'c-14', 'La economía responde.', 'Pasa por dos votos.'],
        ['Tu gente de siempre', 0, .5, 'A+5', 'h-7 r+14', 'Lealtad y velocidad.', 'Un ministro renuncia por un audio.']] },
      { id: 'vacancia', n: 'Moción de vacancia', t: 'El Congreso junta firmas para sacarte.', op: [
        ['Defenderte en el pleno', 0, .62, 'c+10 A+6 h+4', 'c-14', 'El discurso da la vuelta a la votación.', 'Quedan a pocos votos.'],
        ['Ofrecer ministerios', 0, .78, 'c+18 h-7', 'r+18 h-10', 'Se archiva la moción.', 'Se filtra el audio de la oferta.'],
        ['Convocar a la calle', 0, .5, 'A+8 c+4', 'A-6 c-10', 'Plazas llenas.', 'Plazas a medias.']] },
      { id: 'reforma', n: 'La gran reforma', t: 'Tienes capital político para una sola.', op: [
        ['Sistema de justicia', 1.6, .6, 'Z0+13 h+7', 'c-10', 'Las sentencias salen en meses.', 'Los intereses la frenan.'],
        ['Sistema único de salud', 2.6, .66, 'Z1+14 A+6', 'Z1+4', 'Un solo carnet para todos.', 'Los sistemas no se conectan.'],
        ['Formalizar el empleo', 1.6, .62, 'Z3+13 i+.3', 'A-5', 'Un millón de nuevos formales.', 'Los pequeños negocios protestan.']] },
      { id: 'petroleo', n: 'Shock internacional', t: 'Se dispara el combustible y suben los precios.', op: [
        ['Subsidio temporal', 2.8, .85, 'A+6 Z3+3', 'A+1', 'El pan no sube.', 'Cuesta más de lo previsto.'],
        ['Ayuda solo a los más pobres', 1.4, .7, 'A+4 h+4', 'A-4', 'Llega a quien debía.', 'El padrón tiene errores.'],
        ['No intervenir', 0, .4, 'i+.1', 'A-11 Z3-6', 'El precio baja solo.', 'La calle no espera.']] },
      { id: 'indulto', n: 'Un favor muy pedido', t: 'Un aliado con sentencia pide un indulto. Controla veinte votos.', op: [
        ['Negarlo', 0, .8, 'h+9 A+4', 'c-14 h+5', 'El país lo valora.', 'Pierdes la bancada aliada.'],
        ['Concederlo', 0, .6, 'c+20 h-14 A-7', 'r+26 h-18 A-10', 'Mayoría asegurada.', 'Los tribunales lo anulan.']] },
      { id: 'amazonia', n: 'Oro ilegal en la Amazonía', t: 'Mueve más dinero que el narcotráfico y tiene padrinos.', op: [
        ['Seguir la ruta del dinero', 1, .62, 'Z0+8 h+9', 'c-10', 'Caen financistas, no solo mineros.', 'Los padrinos están en el Congreso.'],
        ['Interdicción militar', 1.5, .6, 'Z0+7 A+4', 'A-4', 'Se recuperan los ríos.', 'Regresan al mes.'],
        ['Formalizar por etapas', .8, .55, 'i+.35 Z3+4', 'h-6', 'Una parte tributa.', 'Es una amnistía eterna.']] }
    ]
  };

  // Campaña: se elige una promesa y luego vienen dos momentos y el debate. El que dice `viejo` solo se usa en partidas guardadas antes del debate animado.
  // v = puntos de intención de voto.
  const campana = [
    { id: 'recorrido', n: 'Último mes de campaña', t: 'Tienes tiempo y plata para una sola apuesta.', op: [
      ['Recorrer barrio por barrio', 0, .8, 'v+4', 'v+1', 'La gente te conoce de cerca.', 'Llegas ronco a todos lados.'],
      ['Mitin gigante', 0, .55, 'v+7', 'v-4', 'Plaza llena y buenas fotos.', 'Llueve y sobran sillas.'],
      ['Todo a redes sociales', 0, .5, 'v+7', 'v-3', 'Un video tuyo se vuelve viral.', 'Se vuelve viral, pero de burla.']] },
    { id: 'debate', viejo: true, n: 'El debate', t: 'Tu rival te ataca en vivo.', op: [
      ['Responder con datos', 0, .7, 'v+5', 'v-1', 'Lo dejas sin argumentos.', 'Aburres un poco.'],
      ['Contraatacar', 0, .5, 'v+8', 'v-6', 'El titular es tuyo.', 'Pierdes los papeles.'],
      ['Hablarle a la cámara', 0, .62, 'v+6', 'v-2', 'Conectas con los indecisos.', 'Se nota el libreto.']] },
    { id: 'alianza', n: 'Una alianza de último minuto', t: 'Un partido con mala fama ofrece su maquinaria.', op: [
      ['Aceptar', 0, .55, 'v+8 h-6', 'v-5 h-10', 'Pone personeros en cada mesa.', 'Sus denuncias ahora son tuyas.'],
      ['Rechazar en público', 0, .7, 'v+5 h+5', 'v-1 h+3', 'La gente lo premia.', 'Pocos se enteran.']] },
    { id: 'encuesta', n: 'Encuesta ajustada', t: 'Estás en empate técnico a dos semanas.', op: [
      ['Presentar a tu equipo', 0, .75, 'v+4 h+2', 'v-1', 'Transmite seriedad.', 'Nadie los conoce.'],
      ['Regalar víveres', 0, .5, 'v+7 r+12', 'v-8 h-8 r+15', 'Nadie lo reporta.', 'El Jurado Electoral te sanciona.'],
      ['Ir a la zona más difícil', 0, .52, 'v+8 h+2', 'v-3', 'Te aplauden donde no te esperaban.', 'Te cierran el paso.']] }
  ];
  const historial = {
    riesgo: { id: 'h_riesgo', n: 'Tu pasado te sigue', t: 'La fiscalía revisa contratos de tu gestión en {antes} y tu rival lo repite a diario.', op: [
      ['Publicar todos los contratos', 0, .55, 'v+4 r-20', 'v-6', 'El tema se apaga.', 'Encuentran más.'],
      ['Denunciar persecución', 0, .4, 'v+4', 'v-8 h-5', 'Tu base cierra filas.', 'Suena a excusa.']] },
    rota: { id: 'h_rota', n: 'La promesa que no cumpliste', t: 'En {antes} prometiste mejorar {promesa}. No llegaste, y hay un video.', op: [
      ['Pedir disculpas y explicar', 0, .65, 'v+3 h+4', 'v-3', 'Lo valoran.', 'No alcanza.'],
      ['Decir que casi se logra', 0, .35, 'v+3', 'v-7 h-4', 'Pasa.', 'Los vecinos salen a desmentirte.']] },
    obra: { id: 'h_obra', n: 'Tu mejor carta', t: 'En {antes} todavía hablan de tu obra: {obra}.', op: [
      ['Lanzar la campaña ahí', 0, .85, 'v+6', 'v+2', 'Los vecinos cuentan la historia por ti.', 'Justo ese día falla la luz.'],
      ['Prometer una en cada zona', 0, .5, 'v+9', 'v-3', 'Todos quieren la suya.', 'Nadie cree en las cuentas.']] }
  };
  // Siempre debe haber una salida gratis, por si el presupuesto está en cero.
  for (const n of [...g.DISTRITOS, lima, pais]) for (const d of n.decisiones) if (!d.op.some(o => !o[1])) d.op.push(['Dejarlo para después', 0, 1, 'A-4 h-2', '', 'Lo postergas y se nota.', '']);
  g.CONTENIDO = { BANCADAS, PERFILES, DISTRITOS: g.DISTRITOS, NIVELES: [g.DISTRITOS[0], lima, pais], campana, historial };
})(globalThis);
