// Los otros 37 distritos de Lima que se pueden gobernar. Cinco están en distritos.js; el Cercado no tiene alcalde propio: lo gobierna el de Lima Metropolitana.
// Regidores: Resolución 0847-2025-JNE (los que no figuran ahí eligen cinco). Las zonas parten de barrios reales; sus límites, poblaciones y puntajes son aproximados.
(function (g) {
  // Asuntos que comparten varios distritos. Cada distrito elige los suyos y dice en qué zonas pasan: T('huaico', 'zona1', 'zona2').
  // La última marca de cada opción dice de qué depende (las letras se explican en causas.js).
  const TEMAS = {
    acantilado: { dim: 3, n: 'Piedras en el acantilado', sitio: 'via', t: 'Un temblor soltó piedras del acantilado cerca de {lugar}. Abajo está la Costa Verde.', op: [
      ['Estabilizar el talud y poner riego controlado', 1.2, .86, 'q+16 a+8 h+3', 'q+6', 'La ladera queda firme.', 'Alcanza para el tramo más peligroso.', 'e'],
      ['Cerrar el borde y pedir geomallas a Lima', .2, .58, 'q+10 a+4 h+2', 'a-5', 'Las mallas llegan en un mes.', 'Te ponen en lista de espera.', 'p']], no: 'q-10 a-7' },
    huaico: { dim: 2, n: 'La quebrada puede bajar', sitio: 'via', t: 'Hay piedras y basura en el cauce de la quebrada junto a {lugar}. Si llueve en la sierra, el lodo llega a las casas.', op: [
      ['Limpiar el cauce y reforzar diques', 1.1, .86, 'q+17 a+10 h+2', 'q+7 a+2', 'La quebrada queda lista para el verano.', 'La maquinaria se va antes de terminar.', 'e'],
      ['Sirenas, simulacros y rutas de evacuación', .3, .66, 'q+9 a+7 h+3', 'a-4', 'Cada familia sabe por dónde subir.', 'Al simulacro van cuatro personas.', 'v']], no: 'q-12 a-10' },
    rio: { dim: 1, n: 'Desmonte en la orilla del río', sitio: 'via', t: 'Volquetes botan desmonte de noche en la ribera, cerca de {lugar}. El cauce se angosta.', op: [
      ['Retirarlo y cerrar el acceso', .9, .85, 'q+16 a+8 h+2', 'q+6', 'El río recupera su ancho.', 'Abren otra entrada al día siguiente.', 'e'],
      ['Vigías del río con los vecinos', .2, .6, 'q+10 a+7', 'a-3', 'Graban placas y los camiones dejan de venir.', 'Nadie quiere enfrentarse a un volquete.', 'v']], no: 'q-10 a-7' },
    ladera: { dim: 2, n: 'Casas al borde del cerro', sitio: 'via', t: 'Los pircados que sostienen varias casas cerca de {lugar} se están abriendo.', op: [
      ['Muro de contención de emergencia', .9, .88, 'q+15 a+10', 'q+6 a+2', 'Las familias duermen tranquilas.', 'Alcanza solo para una cuadra.', 'e'],
      ['Mudar a las familias en mayor riesgo', .5, .56, 'q+9 a+6 h+4', 'a-8', 'Aceptan un módulo en terreno seguro.', 'Nadie quiere dejar lo que construyó.', 'v h']], no: 'q-9 a-9' },
    agua: { dim: 1, n: 'Sin agua hace una semana', sitio: 'via', t: 'La cisterna no sube a {lugar} y el balde se vende al triple.', op: [
      ['Cisternas municipales con horario', .6, .84, 'q+14 a+11', 'q+4 a+1', 'Cada manzana sabe a qué hora llega su agua.', 'Una cisterna se malogra en la subida.', 's'],
      ['Reclamar a Sedapal con los dirigentes', .1, .55, 'q+11 a+9 h+3', 'a-4', 'Firman un horario de reparto.', 'Prometen una visita técnica.', 'p h']], no: 'q-9 a-10' },
    polvo: { dim: 2, n: 'Tierra, polvo y tos', sitio: 'via', t: 'En {lugar} nunca hubo pista. Los niños llegan al colegio con los zapatos en la mano.', op: [
      ['Afirmar y asfaltar por tramos', 1.1, .86, 'q+16 a+9', 'q+7', 'Entra el primer camión sin levantar polvo.', 'El asfalto llega solo hasta la mitad.', 'e'],
      ['Regar y nivelar con los vecinos', .2, .62, 'q+8 a+6', 'a-3', 'Queda pareja para todo el verano.', 'A la semana hay los mismos huecos.', 'v']], no: 'q-8 a-7' },
    invasion: { dim: 0, n: 'Traficantes de terrenos', sitio: 'via', t: 'De la noche a la mañana aparecieron estacas y esteras cerca de {lugar}. Alguien está cobrando por lotes que no son suyos.', op: [
      ['Recuperar el terreno el mismo día', .7, .72, 'q+15 a+5 h+4', 'q+4 a-4', 'Retiran las estacas sin heridos.', 'Vuelven apenas se va el último patrullero.', 's'],
      ['Denunciar a la mafia y empadronar', .3, .58, 'q+12 h+6 a+3', 'h-2 a-3', 'Caen dos vendedores de lotes.', 'Los dirigentes falsos cambian de nombre.', 'h']], no: 'q-10 a-6' },
    lomas: { dim: 3, n: 'Las lomas se llenan de lotes', sitio: 'via', t: 'Con la garúa florecen las lomas sobre {lugar}, pero cada mes aparecen más lotes marcados con cal.', op: [
      ['Guardaparques, hitos y senderos', .8, .83, 'q+16 a+7 h+4', 'q+6', 'Los fines de semana suben caminantes, no traficantes.', 'Los hitos amanecen arrancados.', 'e'],
      ['Que las cuiden los vecinos', .2, .6, 'q+11 a+6 h+2', 'a-3', 'Un comité guía visitas y avisa de cada invasor.', 'Amenazan a los guías.', 'v']], no: 'q-10 h-2' },
    torres: { dim: 2, n: 'Una torre que tapa el sol', sitio: 'via', t: 'Un edificio en {lugar} se acogió a la vivienda de interés social y supera la altura del barrio.', op: [
      ['Pelear la licencia en el juzgado', .7, .58, 'q+13 a+11 h+4', 'a-3 $-.6', 'El juez ordena parar la obra.', 'Una medida cautelar la deja seguir.', 'h'],
      ['Negociar veredas y área verde', 0, .7, 'q+9 z3+6 a+3', 'a-7', 'La torre deja una plazuela.', 'La plazuela termina siendo cochera.', 'e']], no: 'q-7 a-9' },
    ruido: { dim: 0, n: 'Música hasta la madrugada', sitio: 'via', t: 'Los bares de {lugar} cierran a las cinco y los vecinos ya no saben a quién llamar.', op: [
      ['Fiscalización nocturna con sonómetro', .5, .75, 'q+13 a+9 $+.4', 'a-4 q+3', 'Dos locales cierran y el resto baja el volumen.', 'Suben el volumen cuando se va el fiscal.', 's'],
      ['Acuerdo de horarios con los locales', .1, .62, 'q+10 a+6 h+2', 'a-5', 'Cierran a la hora y nadie pierde su trabajo.', 'Dos no firman y arruinan el trato.', 'v h']], no: 'q-9 a-8' },
    mototaxis: { dim: 2, n: 'Mototaxis sin control', sitio: 'via', t: 'Dos asociaciones se pelean el paradero de {lugar} y nadie puede cruzar.', op: [
      ['Paraderos pintados y padrón', .4, .76, 'q+13 a+7', 'q+3', 'Hay fila, tarifa y chaleco.', 'Una asociación rompe la fila el lunes.', 'e'],
      ['Internar a los informales', .2, .5, 'q+12 h+2', 'a-8', 'La avenida se despeja.', 'Queman llantas en protesta.', 'v s']], no: 'q-8 a-6' },
    playa: { dim: 1, n: 'La playa amanece sucia', sitio: 'via', t: 'Después del domingo hay botellas, pañales y sombrillas rotas hasta {lugar}.', op: [
      ['Brigada de madrugada y más tachos', .8, .85, 'q+15 a+7 h+2', 'q+5', 'A las siete la arena está limpia.', 'Los tachos no se dan abasto.', 's'],
      ['Jornada con surfistas y pescadores', .1, .62, 'q+10 a+7', 'a-3', 'Juntan dos toneladas en una mañana.', 'Van a la foto y se regresan.', 'v']], no: 'q-9 a-5' },
    cupos_playa: { dim: 0, n: 'Cobradores en la playa', sitio: 'via', t: 'Desconocidos cobran por estacionar cerca de {lugar} y rayan los autos de quien no paga.', op: [
      ['Serenos y tarifa oficial', .5, .8, 'q+14 a+6 $+.5', 'q+4', 'Los cobradores se van a otra playa.', 'Vuelven apenas cae el sol.', 's'],
      ['Empadronar a cuidadores del lugar', .1, .6, 'q+9 a+6', 'a-4', 'Trabajan con chaleco y precio fijo.', 'Uno de los empadronados era el jefe.', 'v h']], no: 'q-8 a-6' },
    carga: { dim: 2, n: 'Camiones en calles de vecinos', sitio: 'via', t: 'Los tráileres toman {lugar} como cochera y ya hundieron la pista.', op: [
      ['Pórticos y pista reforzada', 1, .87, 'q+16 a+7', 'q+6', 'Los tráileres vuelven a la vía principal.', 'Un camión tumba el primer pórtico.', 'e'],
      ['Horario de carga con las empresas', .1, .6, 'q+10 a+5 h+2', 'a-4', 'Entran solo de noche y sin claxon.', 'Lo cumplen dos semanas.', 'p h']], no: 'q-8 a-6' },
    humo: { dim: 1, n: 'Humo de talleres y fundiciones', sitio: 'via', t: 'Cerca de {lugar} queman plásticos y baterías de noche. El olor se mete a las casas.', op: [
      ['Inspecciones nocturnas y clausuras', .6, .74, 'q+15 a+8 h+3', 'q+3 a-3', 'Tres hornos quedan sellados.', 'Rompen el sello esa misma semana.', 's'],
      ['Plazo para poner filtros', .1, .6, 'q+10 a+4 h+2', 'a-5', 'Los talleres serios se adecúan.', 'Pasa el plazo y sigue el humo.', 'h']], no: 'q-9 a-7' },
    casonas: { dim: 0, n: 'Quinta a punto de caer', sitio: 'via', t: 'En una quinta antigua de {lugar} cedió un techo. Viven catorce familias entre cables y quincha.', op: [
      ['Apuntalar, recablear y reubicar por turnos', 1, .84, 'q+16 a+9 h+3', 'q+6', 'Las familias vuelven a una casa segura.', 'Alcanza para la mitad de los cuartos.', 'e'],
      ['Declararla inhabitable', .1, .52, 'q+10 h+2', 'a-9', 'Aceptan salir a un albergue.', 'Nadie sale y te reciben con ollas.', 'v h']], no: 'q-10 a-7' },
    ambulantes: { dim: 1, n: 'La vereda desapareció', sitio: 'via', t: 'Cientos de puestos ocupan {lugar}. Peatones, coches y ambulancias comparten un solo carril.', op: [
      ['Reubicación con padrón y feria', .8, .7, 'q+14 a+8 h+3', 'q+3 a-3', 'Venden bajo techo y se camina por la vereda.', 'La mitad regresa a la semana.', 'e v'],
      ['Operativo y vallas', .4, .55, 'q+13 a+3', 'a-9 h-3', 'La calle amanece libre.', 'Hay golpes y sale en todos los noticieros.', 's h']], no: 'q-9 a-5' },
    autopartes: { dim: 0, n: 'Autopartes robadas', sitio: 'via', t: 'Los vecinos encuentran sus espejos a la venta a dos cuadras de {lugar}.', op: [
      ['Operativos con la policía y la Sunat', .6, .76, 'q+15 a+7 h+2', 'q+4', 'Cierran seis depósitos.', 'Alguien les avisó antes.', 's'],
      ['Marcar piezas y dar sello a talleres honestos', .2, .64, 'q+10 a+6', 'a-3', 'Los clientes buscan el sello.', 'Falsifican el sello.', 'v']], no: 'q-9 a-6' },
    dengue: { dim: 1, n: 'Zancudos en los baldes', sitio: 'via', t: 'Hay casos de dengue en {lugar}. Las familias guardan agua en baldes sin tapa.', op: [
      ['Brigadas casa por casa', .6, .86, 'q+15 a+8', 'q+5', 'Bajan los casos en tres semanas.', 'En muchas casas no abren la puerta.', 's'],
      ['Campaña con colegios y ollas comunes', .1, .63, 'q+10 a+6 h+1', 'a-3', 'Los niños revisan los baldes de sus abuelos.', 'El volante termina de abanico.', 'v']], no: 'q-9 a-8' },
    ambulancia: { dim: 2, n: 'Doble fila todo el día', sitio: 'via', t: 'Colectivos, taxis y repartidores cierran {lugar}. Ayer una ambulancia esperó veinte minutos.', op: [
      ['Fiscalizadores y zona rígida', .6, .8, 'q+14 a+7 $+.3', 'q+4', 'El carril queda libre en hora punta.', 'Se van una cuadra más allá.', 's'],
      ['Bahías para reparto y taxis', .8, .84, 'q+13 a+6', 'q+5', 'Cada uno tiene dónde parar.', 'Los autos particulares ocupan la bahía.', 'e']], no: 'q-8 a-6' },
    vereda: { dim: 2, n: 'Veredas rotas', sitio: 'via', t: 'Las raíces levantaron las losetas de {lugar} y una silla de ruedas no puede pasar.', op: [
      ['Rehacer veredas y salvar los árboles', 1, .88, 'q+15 a+8', 'q+6', 'Se camina sin mirar al suelo.', 'La obra avanza lento.', 'e'],
      ['Resane rápido', .3, .6, 'q+7 a+3', 'a-4', 'Resuelve lo urgente.', 'En un mes se levantan de nuevo.', 's']], no: 'q-7 a-6' },
    arrebatos: { dim: 0, n: 'Arrebatos en moto', sitio: 'via', t: 'Dos hombres en moto roban celulares en {lugar}, siempre a la salida de las oficinas.', op: [
      ['Serenos en moto y cámaras conectadas', .8, .8, 'q+14 a+7 h+2', 'q+4', 'Los atrapan al tercer día.', 'Cambian de moto y de calle.', 's'],
      ['Botón de auxilio en los negocios', .3, .64, 'q+10 a+5', 'a-3', 'La respuesta llega en tres minutos.', 'Hay más falsas alarmas que robos.', 'e']], no: 'q-9 a-6' },
    riego: { dim: 3, n: 'Parques secos', sitio: 'parque', t: 'Se malogró la cisterna de riego y {lugar} se está poniendo amarillo.', op: [
      ['Riego por goteo con agua tratada', 1, .87, 'q+16 a+7 h+2', 'q+6', 'Vuelve el verde y baja el recibo.', 'La planta trata la mitad de lo previsto.', 'e'],
      ['Cada cuadra adopta su jardín', .1, .62, 'q+10 a+7', 'a-3', 'Hay turnos para regar y chat propio.', 'Riegan los tres de siempre.', 'v']], no: 'q-8 a-5' }
  };
  const T = (id, ...zonas) => ({ id, ...TEMAS[id], ...(zonas.length ? { zonas } : {}) });

  const ACUERDOS = {
    torres: { n: 'Edificios más altos que el plano', t: 'La norma de vivienda de interés social permite más pisos que tu plano urbano. Los vecinos piden una postura.', op: [
      ['Pelear la norma en tribunales', 1.2, .6, 'A+9 h+6', '$-1 A-3', 'Suspenden las licencias en disputa.', 'El proceso se alarga y las grúas siguen.', 'h p'],
      ['Aceptarlas a cambio de parques y veredas', 0, .7, 'Z3+7 i+.15 A-1', 'A-7', 'Cada torre financia espacio público.', 'Cumplen lo mínimo y a destiempo.', 'e2'],
      ['Dejar que decida Lima', 0, .45, 'c+4', 'A-9 h-4', 'El problema se va a otra mesa.', 'Lo llaman lavarse las manos.', 'v']] },
    verano: { n: 'Viene el verano', t: 'En enero la población se multiplica y todo se paga con el mismo presupuesto.', op: [
      ['Plan de verano con serenos y limpieza', 1.4, .82, 'Z1+9 Z0+6 A+4', 'Z1+3', 'La temporada cierra sin emergencias.', 'Alcanza para enero, no para febrero.', 's1'],
      ['Festival y permisos de playa', .4, .66, '$+2.4 A+3', 'Z1-5 A-3', 'Los negocios locales hacen su año.', 'Queda más basura que ganancia.', 'v'],
      ['Restringir el ingreso', 0, .5, 'Z1+5 c+4', 'A-7 h-6', 'Los vecinos lo agradecen.', 'Las playas son públicas y te lo recuerda un juez.', 'p h']] },
    titulos: { n: 'Barrios sin título', t: 'Cientos de familias piden constancias de posesión para tener luz y agua. Parte del terreno es riesgoso.', op: [
      ['Estudio de riesgo casa por casa', 1.1, .8, 'h+8 A+4', 'A-3', 'Se sabe quién puede quedarse.', 'El informe tarda y crece la ansiedad.', 'e2'],
      ['Entregar constancias a todos', 0, .6, 'A+9 r+10', 'r+24 h-9', 'Es una fiesta en el cerro.', 'Un traficante también recibió la suya.', 'l'],
      ['Mesa con Cofopri', .2, .55, 'A+6 h+5', 'A-4', 'Llegan los primeros títulos.', 'Llega la primera mesa de trabajo, y la segunda.', 'p h']] },
    limites: { n: 'Dos recibos por la misma casa', t: 'En la frontera del distrito dos municipalidades cobran arbitrios y ninguna recoge la basura.', op: [
      ['Atender primero y discutir después', 1, .8, 'A+7 h+5 Z1+3', 'A+1', 'Los vecinos deciden pagarte a ti.', 'Atiendes y cobra el otro.', 'e1'],
      ['Llevar el caso al Congreso', .2, .48, 'h+4 i+.15', 'A-3', 'Dictaminan los límites a tu favor.', 'El proyecto duerme en una comisión.', 'p h'],
      ['Consulta en la zona', .4, .68, 'A+6 h+3', 'c-5', 'Votan por quedarse contigo.', 'El otro alcalde la desconoce.', 'v']] },
    serenos: { n: 'Serenazgo sin fronteras', t: 'Los ladrones cruzan una avenida y tus serenos tienen que frenar: ahí empieza otro distrito.', op: [
      ['Central única con los distritos vecinos', 1.2, .74, 'Z0+9 A+5 h+4', 'Z0+3', 'Una sola radio y persecución continua.', 'Cada central sigue en su frecuencia.', 'e0 p'],
      ['Más cámaras propias', 1.8, .86, 'Z0+8 A+3', 'Z0+3', 'Cubres todos los cruces de salida.', 'Las cámaras llegan sin fibra.', 'e0'],
      ['Pedirle patrulleros al ministro', 0, .42, 'Z0+5 A+3', 'A-4', 'Llegan ocho patrulleros.', 'Llega un oficio.', 'p h']] },
    reciclaje: { n: 'La basura que vale', t: 'Los recicladores informales abren las bolsas de noche. Una cooperativa propone trabajar contigo.', op: [
      ['Recojo separado con la cooperativa', .8, .76, 'Z1+8 A+4 h+4 i+.06', 'Z1+2', 'Menos basura al relleno y sueldos dignos.', 'Los vecinos mezclan todo igual.', 'v e1'],
      ['Contenedores inteligentes', 1.7, .8, 'Z1+9 A+3', 'Z1+3 A-2', 'Se acaban las bolsas en la esquina.', 'Los sensores duran un mes.', 'e1'],
      ['Multar a los informales', 0, .5, 'Z1+4 $+.5', 'A-5 h-4', 'Las bolsas amanecen cerradas.', 'Un video con un anciano multado te persigue.', 'v h']] },
    linea2: { n: 'Las obras del Metro', t: 'La Línea 2 trae estaciones, pero también desvíos, polvo y bodegas que cierran.', op: [
      ['Plan de desvíos y alivio de arbitrios', 1, .78, 'A+7 Z2+4 h+3', 'A+1', 'Los negocios resisten hasta la inauguración.', 'El alivio llega tarde a varias tiendas.', 'e2'],
      ['Exigir compensación al concesionario', .2, .54, '$+3 A+4', 'A-3', 'Rehacen veredas y parques.', 'Contestan con un comunicado.', 'p h'],
      ['Esperar a que acaben', 0, .4, '', 'A-6 Z2-4', 'Terminan antes de lo pensado.', 'Se alargan otro semestre.', 'v']] },
    ollas: { n: 'Las ollas comunes', t: 'Decenas de ollas comunes alimentan a los barrios altos y piden apoyo fijo.', op: [
      ['Fondo permanente y cocinas a gas', 1.2, .85, 'A+9 h+5', 'A+3', 'Hay miles de platos al día, con cuentas claras.', 'Las cocinas llegan sin balones.', 'e1'],
      ['Donaciones de los mercados', .1, .62, 'A+6 h+3', 'A-3', 'Cada mercado adopta tres ollas.', 'Llega verdura malograda.', 'v'],
      ['Apoyo con lista de simpatizantes', 0, .5, 'A+6 r+12', 'h-12 r+20', 'La lista crece rápido.', 'Una dirigente te graba.', 'l']] },
    autos: { n: 'Dónde dejar el auto', t: 'Oficinistas y visitantes llenan las calles y los vecinos no pueden entrar a su cochera.', op: [
      ['Parquímetros y permiso para vecinos', .8, .7, 'i+.26 A+2', 'A-7', 'Hay sitio y entra dinero.', 'La aplicación falla la primera semana.', 'e2'],
      ['Cochera subterránea concesionada', 0, .55, 'Z2+5 i+.12', 'A-6 r+8', 'La plaza queda libre de autos.', 'El contrato favorece demasiado al concesionario.', 'l'],
      ['Menos autos y más ciclovías', 1.3, .66, 'Z2+6 Z3+3 h+4', 'A-5', 'La calle se vuelve paseo.', 'Los comerciantes cuelgan carteles negros.', 'v']] },
    ferias: { n: 'Turismo de fin de semana', t: 'Los visitantes llegan por la comida, el paisaje y la historia. Falta orden y promoción.', op: [
      ['Ruta turística con señalética', 1.1, .78, 'i+.2 A+5 h+3', 'A+1', 'Los restaurantes se llenan hasta el domingo.', 'Los letreros mandan a otra calle.', 'e2'],
      ['Feria de productores cada sábado', .3, .7, 'i+.08 A+6', 'A-2', 'Se agota el queso antes del mediodía.', 'Los puestos se los queda la misma familia.', 'v'],
      ['Evento masivo con auspicio', 0, .55, '$+2.6', 'A-6 Z1-4', 'Llenan el campo dos noches.', 'El desvío deja atrapado a medio distrito.', 'e0 s0']] }
  };
  const D = id => ({ id: 'd_' + id, ...ACUERDOS[id] });

  // regidores, nombre y zonas de cada distrito
  const ZONAS = {
    ancon: [11, 'Ancón', [
      { id: 'balneario', n: 'Balneario y muelle', pop: 8, q: [46, 38, 48, 44], prio: 1 },
      { id: 'sanpedro', n: 'San Pedro y Miramar', pop: 18, q: [38, 34, 34, 32], prio: 3 },
      { id: 'villas', n: 'Villas de Ancón', pop: 24, q: [34, 28, 24, 26], prio: 2 },
      { id: 'pyme', n: 'Ciudad Pyme', pop: 10, q: [32, 32, 26, 24], prio: 3 },
      { id: 'estela', n: 'Villa Estela', pop: 28, q: [32, 34, 34, 32], prio: 0 },
      { id: 'cachuy', n: 'Señor de Cachuy', pop: 16, q: [32, 30, 26, 26], prio: 2 }]],
    ate: [15, 'Ate', [
      { id: 'salamanca', n: 'Salamanca y Olimpo', pop: 70, q: [46, 48, 46, 50], prio: 0 },
      { id: 'valdiviezo', n: 'Valdiviezo y Zavala', pop: 60, q: [34, 38, 40, 34], prio: 0 },
      { id: 'mayorazgo', n: 'Mayorazgo y Puruchuco', pop: 85, q: [44, 42, 42, 42], prio: 1 },
      { id: 'vitarte', n: 'Vitarte', pop: 110, q: [36, 36, 38, 36], prio: 0 },
      { id: 'santaana', n: 'Micaela Bastidas y Santa Ana', pop: 75, q: [34, 34, 34, 34], prio: 0 },
      { id: 'santaclara', n: 'Santa Clara', pop: 95, q: [38, 32, 32, 34], prio: 1 },
      { id: 'gloria', n: 'Gloria y San Juan de Pariachi', pop: 85, q: [36, 30, 30, 32], prio: 1 },
      { id: 'zeballos', n: 'Horacio Zeballos', pop: 70, q: [32, 28, 26, 28], prio: 2 },
      { id: 'huaycan', n: 'Huaycán', pop: 130, q: [30, 32, 32, 34], prio: 0 }]],
    barranco: [7, 'Barranco', [
      { id: 'centro', n: 'Centro y Puente de los Suspiros', pop: 8, q: [40, 38, 44, 48], prio: 1 },
      { id: 'malecones', n: 'Malecones', pop: 6, q: [46, 44, 44, 48], prio: 1 },
      { id: 'butters', n: 'Plaza Butters', pop: 8, q: [36, 40, 40, 34], prio: 3 },
      { id: 'union', n: 'Estadio Unión', pop: 8, q: [34, 40, 38, 38], prio: 0 },
      { id: 'norte', n: 'San Martín norte', pop: 6, q: [44, 46, 38, 40], prio: 2 }]],
    brena: [9, 'Breña', [
      { id: 'azcona', n: 'Azcona', pop: 24, q: [40, 40, 42, 38], prio: 3 },
      { id: 'chacra', n: 'Chacra Colorada', pop: 22, q: [36, 36, 38, 32], prio: 3 },
      { id: 'centro', n: 'Centro de Breña', pop: 26, q: [34, 36, 38, 34], prio: 0 },
      { id: 'nosiglia', n: 'Nosiglia', pop: 14, q: [40, 42, 40, 34], prio: 3 },
      { id: 'batievski', n: 'Batievski y Proveedores', pop: 16, q: [42, 42, 36, 38], prio: 2 }]],
    carabayllo: [13, 'Carabayllo', [
      { id: 'santaisabel', n: 'Santa Isabel y Tungasuca', pop: 80, q: [42, 40, 42, 40], prio: 1 },
      { id: 'raulporras', n: 'Raúl Porras y La Flor', pop: 60, q: [32, 32, 32, 34], prio: 0 },
      { id: 'progreso', n: 'El Progreso', pop: 85, q: [30, 32, 32, 32], prio: 0 },
      { id: 'montecarlo', n: 'Montecarlo', pop: 28, q: [36, 34, 32, 34], prio: 2 },
      { id: 'torreblanca', n: 'Torre Blanca y Punchauca', pop: 34, q: [34, 30, 26, 28], prio: 2 },
      { id: 'sanpedro', n: 'Carabayllo pueblo y Las Flores', pop: 40, q: [42, 36, 38, 38], prio: 1 },
      { id: 'villaclub', n: 'Villa Club', pop: 50, q: [40, 42, 40, 42], prio: 0 },
      { id: 'lomas', n: 'Lomas de Carabayllo', pop: 45, q: [32, 22, 22, 24], prio: 1 }]],
    chaclacayo: [7, 'Chaclacayo', [
      { id: 'centro', n: 'Centro de Chaclacayo', pop: 10, q: [44, 42, 40, 42], prio: 2 },
      { id: 'condores', n: 'Los Cóndores', pop: 6, q: [46, 48, 42, 50], prio: 2 },
      { id: 'huascaran', n: 'Huascarán', pop: 7, q: [36, 32, 28, 30], prio: 2 },
      { id: 'cuadro', n: 'El Cuadro', pop: 7, q: [42, 40, 34, 36], prio: 2 },
      { id: 'nana', n: 'Ñaña', pop: 8, q: [40, 38, 36, 34], prio: 3 },
      { id: 'villarica', n: 'Villa Rica y Huascata', pop: 10, q: [32, 30, 26, 28], prio: 2 }]],
    cieneguilla: [7, 'Cieneguilla', [
      { id: 'tambo', n: 'Tambo Viejo', pop: 12, q: [42, 38, 38, 40], prio: 1 },
      { id: 'toledo', n: 'Villa Toledo', pop: 5, q: [38, 36, 30, 34], prio: 2 },
      { id: 'portal', n: 'Magda Portal', pop: 7, q: [36, 32, 28, 30], prio: 2 },
      { id: 'collanac', n: 'Las Cumbres y Collanac', pop: 9, q: [34, 28, 24, 26], prio: 2 },
      { id: 'chavez', n: 'Chávez Alto', pop: 8, q: [32, 28, 26, 26], prio: 2 },
      { id: 'rioseco', n: 'Río Seco y Huaycán', pop: 4, q: [40, 34, 26, 32], prio: 2 }]],
    elagustino: [11, 'El Agustino', [
      { id: 'cerro', n: 'Cerro El Agustino', pop: 55, q: [28, 28, 26, 26], prio: 2 },
      { id: 'ancieta', n: 'Ancieta', pop: 38, q: [30, 32, 32, 30], prio: 0 },
      { id: 'cayetano', n: 'San Cayetano', pop: 26, q: [30, 32, 34, 28], prio: 3 },
      { id: 'primavera', n: 'Primavera y Puente Nuevo', pop: 34, q: [38, 36, 38, 38], prio: 1 },
      { id: 'riva', n: 'Riva Agüero', pop: 36, q: [34, 34, 36, 34], prio: 0 },
      { id: 'atarjea', n: 'La Atarjea', pop: 22, q: [38, 36, 36, 40], prio: 1 }]],
    independencia: [11, 'Independencia', [
      { id: 'tahuantinsuyo', n: 'Tahuantinsuyo', pop: 62, q: [34, 36, 36, 36], prio: 0 },
      { id: 'independencia', n: 'Independencia y La Unificada', pop: 44, q: [32, 32, 30, 32], prio: 2 },
      { id: 'ermitano', n: 'El Ermitaño', pop: 52, q: [28, 30, 28, 28], prio: 0 },
      { id: 'volante', n: 'El Volante y Milagro', pop: 34, q: [30, 32, 30, 28], prio: 3 },
      { id: 'mesaredonda', n: 'Mesa Redonda y Plaza Norte', pop: 16, q: [38, 36, 44, 36], prio: 1 },
      { id: 'naranjal', n: 'El Naranjal y zona industrial', pop: 24, q: [40, 38, 42, 40], prio: 1 }]],
    jesusmaria: [9, 'Jesús María', [
      { id: 'sanjose', n: 'Plaza San José', pop: 20, q: [42, 40, 44, 42], prio: 1 },
      { id: 'beatriz', n: 'Santa Beatriz', pop: 12, q: [40, 42, 42, 38], prio: 3 },
      { id: 'marte', n: 'Campo de Marte', pop: 12, q: [42, 42, 40, 36], prio: 3 },
      { id: 'oyague', n: 'Oyague', pop: 14, q: [42, 42, 38, 38], prio: 2 },
      { id: 'sanfelipe', n: 'Residencial San Felipe', pop: 22, q: [46, 44, 42, 46], prio: 2 },
      { id: 'patricios', n: 'Los Patricios', pop: 10, q: [44, 44, 40, 40], prio: 2 }]],
    lamolina: [11, 'La Molina', [
      { id: 'camacho', n: 'Camacho y Santa Patricia', pop: 34, q: [42, 44, 40, 46], prio: 2 },
      { id: 'molinavieja', n: 'La Molina Vieja', pop: 26, q: [42, 44, 42, 44], prio: 0 },
      { id: 'capilla', n: 'La Capilla y El Corregidor', pop: 18, q: [42, 44, 40, 40], prio: 2 },
      { id: 'portada', n: 'Portada del Sol', pop: 22, q: [38, 40, 36, 34], prio: 3 },
      { id: 'rinconada', n: 'Rinconada del Lago', pop: 16, q: [46, 46, 40, 46], prio: 2 },
      { id: 'planicie', n: 'La Planicie', pop: 14, q: [46, 46, 40, 48], prio: 2 },
      { id: 'musa', n: 'Musa y Los Huertos', pop: 24, q: [34, 36, 30, 32], prio: 2 }]],
    lavictoria: [11, 'La Victoria', [
      { id: 'gamarra', n: 'Gamarra y El Porvenir', pop: 38, q: [26, 26, 34, 28], prio: 0 },
      { id: 'cosme', n: 'San Cosme', pop: 26, q: [26, 28, 26, 26], prio: 0 },
      { id: 'elpino', n: 'Cerro El Pino', pop: 22, q: [26, 26, 24, 26], prio: 2 },
      { id: 'manco', n: 'Manco Cápac', pop: 28, q: [30, 32, 38, 34], prio: 0 },
      { id: 'matute', n: 'Matute', pop: 30, q: [32, 34, 38, 34], prio: 0 },
      { id: 'apolo', n: 'Apolo y San Germán', pop: 24, q: [36, 38, 40, 36], prio: 0 },
      { id: 'balconcillo', n: 'Balconcillo', pop: 26, q: [40, 42, 42, 42], prio: 0 },
      { id: 'catalina', n: 'Santa Catalina', pop: 18, q: [44, 46, 42, 42], prio: 2 }]],
    lince: [9, 'Lince', [
      { id: 'risso', n: 'Risso', pop: 13, q: [32, 40, 42, 38], prio: 0 },
      { id: 'castilla', n: 'Parque Castilla', pop: 15, q: [42, 44, 42, 48], prio: 0 },
      { id: 'lobaton', n: 'Lobatón', pop: 14, q: [36, 40, 40, 34], prio: 3 },
      { id: 'bombero', n: 'Arenales y Dos de Mayo', pop: 12, q: [38, 42, 38, 36], prio: 3 },
      { id: 'oeste', n: 'Salaverry', pop: 8, q: [44, 46, 40, 40], prio: 2 }]],
    losolivos: [13, 'Los Olivos', [
      { id: 'palmeras', n: 'Las Palmeras', pop: 62, q: [36, 42, 44, 42], prio: 0 },
      { id: 'trebol', n: 'El Trébol y Covida', pop: 48, q: [36, 40, 42, 40], prio: 0 },
      { id: 'sutep', n: 'Mártires del Sutep', pop: 40, q: [32, 32, 32, 30], prio: 3 },
      { id: 'olivar', n: 'El Olivar y Cueto Fernandini', pop: 52, q: [36, 38, 40, 38], prio: 0 },
      { id: 'naranjal', n: 'Villa del Norte', pop: 58, q: [40, 42, 42, 44], prio: 0 },
      { id: 'infantas', n: 'Infantas', pop: 36, q: [34, 36, 38, 36], prio: 0 },
      { id: 'pro', n: 'Pro', pop: 48, q: [36, 34, 38, 36], prio: 1 }]],
    lurigancho: [13, 'Lurigancho', [
      { id: 'chosica', n: 'Chosica', pop: 36, q: [40, 38, 38, 40], prio: 1 },
      { id: 'pedregal', n: 'Pedregal y San Antonio', pop: 34, q: [32, 30, 24, 28], prio: 2 },
      { id: 'piedola', n: 'Nicolás de Piérola', pop: 30, q: [34, 32, 26, 30], prio: 2 },
      { id: 'california', n: 'California y Yanacoto', pop: 16, q: [42, 40, 32, 38], prio: 2 },
      { id: 'huampani', n: 'Huampaní y Ñaña alta', pop: 26, q: [38, 34, 32, 34], prio: 2 },
      { id: 'carapongo', n: 'Carapongo', pop: 48, q: [34, 28, 26, 28], prio: 2 },
      { id: 'huachipa', n: 'Huachipa', pop: 44, q: [38, 32, 30, 32], prio: 2 },
      { id: 'cajamarquilla', n: 'Cajamarquilla y Nievería', pop: 58, q: [30, 26, 24, 24], prio: 2 },
      { id: 'jicamarca', n: 'Jicamarca Anexo 8', pop: 50, q: [28, 24, 22, 22], prio: 2 }]],
    lurin: [11, 'Lurín', [
      { id: 'pueblo', n: 'Lurín pueblo', pop: 24, q: [42, 40, 42, 42], prio: 1 },
      { id: 'tello', n: 'Julio C. Tello', pop: 22, q: [34, 34, 34, 34], prio: 0 },
      { id: 'villaalejandro', n: 'Villa Alejandro', pop: 24, q: [30, 28, 26, 28], prio: 2 },
      { id: 'palmas', n: 'Las Palmas y Villa Verde', pop: 26, q: [34, 32, 30, 32], prio: 2 },
      { id: 'huertos', n: 'Huertos de Lurín', pop: 14, q: [44, 36, 32, 38], prio: 2 },
      { id: 'mamacona', n: 'Mamacona', pop: 8, q: [40, 34, 32, 34], prio: 2 },
      { id: 'praderas', n: 'Praderas y zona industrial', pop: 8, q: [40, 38, 34, 30], prio: 3 }]],
    magdalena: [9, 'Magdalena del Mar', [
      { id: 'mercado', n: 'Mercado y Plaza Túpac Amaru', pop: 18, q: [42, 38, 42, 38], prio: 1 },
      { id: 'malecon', n: 'Malecón Grau', pop: 14, q: [44, 44, 38, 44], prio: 2 },
      { id: 'larco', n: 'Larco Herrera', pop: 12, q: [44, 44, 40, 42], prio: 2 },
      { id: 'brasil', n: 'Brasil norte', pop: 14, q: [42, 42, 42, 36], prio: 3 },
      { id: 'sanfelipe', n: 'San Felipe', pop: 12, q: [46, 46, 42, 42], prio: 2 }]],
    pachacamac: [11, 'Pachacámac', [
      { id: 'pueblo', n: 'Pachacámac pueblo', pop: 18, q: [44, 40, 42, 42], prio: 1 },
      { id: 'quebradaverde', n: 'Quebrada Verde y Guayabo', pop: 12, q: [42, 36, 30, 38], prio: 2 },
      { id: 'picapiedra', n: 'Manchay Bajo y Picapiedra', pop: 10, q: [40, 34, 30, 34], prio: 2 },
      { id: 'manchay', n: 'Huertos de Manchay', pop: 42, q: [32, 30, 30, 30], prio: 1 },
      { id: 'portada', n: 'Portada de Manchay', pop: 38, q: [30, 28, 26, 26], prio: 2 },
      { id: 'retamal', n: 'Quebrada Retamal', pop: 18, q: [32, 26, 22, 24], prio: 2 },
      { id: 'collanac', n: 'Curva Zapata y San Juan', pop: 14, q: [34, 26, 22, 24], prio: 2 }]],
    pucusana: [5, 'Pucusana', [
      { id: 'puerto', n: 'Puerto y caleta', pop: 7, q: [42, 34, 38, 38], prio: 1 },
      { id: 'naplo', n: 'Naplo', pop: 2, q: [46, 40, 40, 42], prio: 1 },
      { id: 'marchan', n: 'Lomas de Marchán', pop: 6, q: [34, 28, 24, 24], prio: 2 },
      { id: 'planicie', n: 'La Planicie', pop: 4, q: [34, 30, 24, 24], prio: 2 }]],
    pueblolibre: [11, 'Pueblo Libre', [
      { id: 'bolivar', n: 'Plaza Bolívar', pop: 22, q: [44, 44, 44, 46], prio: 0 },
      { id: 'sucre', n: 'Sucre', pop: 20, q: [42, 42, 42, 40], prio: 3 },
      { id: 'carmen', n: 'Parque El Carmen', pop: 20, q: [42, 44, 42, 42], prio: 0 },
      { id: 'larco', n: 'Museo Larco', pop: 16, q: [42, 44, 40, 38], prio: 3 },
      { id: 'bernardo', n: 'San Bernardo', pop: 14, q: [42, 44, 40, 42], prio: 2 }]],
    puentepiedra: [13, 'Puente Piedra', [
      { id: 'centro', n: 'Centro de Puente Piedra', pop: 70, q: [32, 32, 40, 36], prio: 0 },
      { id: 'shangrila', n: 'Shangri-La', pop: 44, q: [38, 36, 34, 38], prio: 2 },
      { id: 'ensenada', n: 'La Ensenada y Chillón', pop: 60, q: [30, 28, 26, 28], prio: 2 },
      { id: 'laderas', n: 'Laderas de Chillón', pop: 48, q: [30, 28, 24, 28], prio: 2 },
      { id: 'copacabana', n: 'Copacabana', pop: 52, q: [38, 36, 34, 36], prio: 2 },
      { id: 'leoncio', n: 'Leoncio Prado', pop: 46, q: [34, 32, 30, 32], prio: 2 },
      { id: 'zapallal', n: 'Zapallal', pop: 64, q: [30, 30, 28, 28], prio: 2 },
      { id: 'casuarinas', n: 'Las Casuarinas y Santo Domingo', pop: 32, q: [38, 36, 34, 36], prio: 2 }]],
    puntahermosa: [7, 'Punta Hermosa', [
      { id: 'balneario', n: 'Balneario', pop: 7, q: [44, 40, 42, 42], prio: 1 },
      { id: 'navarra', n: 'Villa Navarra', pop: 6, q: [38, 34, 28, 28], prio: 2 },
      { id: 'pampapacta', n: 'Pampa Pacta', pop: 4, q: [34, 28, 22, 24], prio: 2 },
      { id: 'olleros', n: 'Santa Rosa de los Olleros', pop: 6, q: [32, 26, 22, 22], prio: 2 },
      { id: 'sumac', n: 'Sumac Pacha y playas del norte', pop: 3, q: [40, 34, 32, 34], prio: 2 }]],
    puntanegra: [5, 'Punta Negra', [
      { id: 'norte', n: 'Playas del norte', pop: 2, q: [40, 34, 34, 34], prio: 1 },
      { id: 'balneario', n: 'Balneario', pop: 4, q: [44, 38, 40, 40], prio: 1 },
      { id: 'santarosa', n: 'Santa Rosa', pop: 3, q: [38, 34, 30, 30], prio: 2 },
      { id: 'sur', n: 'Punta Negra sur', pop: 2, q: [40, 36, 32, 32], prio: 2 }]],
    rimac: [11, 'Rímac', [
      { id: 'centro', n: 'Centro histórico y Descalzos', pop: 32, q: [30, 32, 34, 34], prio: 0 },
      { id: 'cristobal', n: 'San Cristóbal', pop: 20, q: [28, 28, 24, 26], prio: 2 },
      { id: 'perricholi', n: 'La Perricholi y Villacampa', pop: 30, q: [34, 36, 38, 34], prio: 0 },
      { id: 'unidad', n: 'Unidad Vecinal y Ventura Rossi', pop: 30, q: [38, 40, 40, 42], prio: 0 },
      { id: 'ciudadcampo', n: 'Ciudad y Campo', pop: 24, q: [36, 36, 36, 36], prio: 0 },
      { id: 'amancaes', n: 'Amancaes', pop: 30, q: [28, 28, 26, 30], prio: 2 },
      { id: 'castilla', n: 'Mariscal Castilla', pop: 24, q: [28, 28, 26, 26], prio: 2 }]],
    sanbartolo: [5, 'San Bartolo', [
      { id: 'norte', n: 'Playa Norte', pop: 3, q: [44, 38, 40, 42], prio: 1 },
      { id: 'sur', n: 'Playa Sur', pop: 3, q: [44, 38, 38, 38], prio: 1 },
      { id: 'sanjose', n: 'San José', pop: 3, q: [36, 32, 28, 26], prio: 3 },
      { id: 'ampliacion', n: 'Ampliación y Curayacu', pop: 2, q: [36, 30, 24, 24], prio: 2 }]],
    sanborja: [11, 'San Borja', [
      { id: 'centro', n: 'San Borja Sur', pop: 24, q: [44, 44, 42, 48], prio: 2 },
      { id: 'norte', n: 'San Borja Norte y Jacarandá', pop: 22, q: [42, 44, 42, 44], prio: 0 },
      { id: 'cultura', n: 'Barrio de la Cultura', pop: 12, q: [38, 40, 44, 38], prio: 0 },
      { id: 'torres', n: 'Torres de Limatambo', pop: 24, q: [38, 42, 40, 42], prio: 0 },
      { id: 'begonias', n: 'Las Begonias y Chacarilla', pop: 22, q: [44, 46, 42, 44], prio: 2 },
      { id: 'monterrico', n: 'Monterrico Norte', pop: 18, q: [44, 44, 40, 40], prio: 2 }]],
    sanisidro: [9, 'San Isidro', [
      { id: 'olivar', n: 'El Olivar', pop: 9, q: [46, 46, 44, 50], prio: 2 },
      { id: 'financiero', n: 'Centro Financiero', pop: 8, q: [40, 40, 42, 36], prio: 3 },
      { id: 'orrantia', n: 'Orrantia y San Felipe', pop: 14, q: [44, 44, 42, 44], prio: 2 },
      { id: 'country', n: 'Country Club', pop: 12, q: [46, 46, 44, 46], prio: 2 },
      { id: 'corpac', n: 'Corpac', pop: 11, q: [42, 44, 42, 42], prio: 0 },
      { id: 'limatambo', n: 'Limatambo y El Palomar', pop: 12, q: [42, 44, 40, 38], prio: 3 }]],
    sjm: [13, 'San Juan de Miraflores', [
      { id: 'ciudaddedios', n: 'Ciudad de Dios', pop: 42, q: [28, 26, 36, 32], prio: 1 },
      { id: 'pamplonaalta', n: 'Pamplona Alta', pop: 80, q: [28, 24, 22, 24], prio: 2 },
      { id: 'pamplonabaja', n: 'Pamplona Baja', pop: 48, q: [34, 34, 36, 36], prio: 0 },
      { id: 'nazareno', n: 'Nuevo Horizonte y El Nazareno', pop: 50, q: [28, 28, 26, 26], prio: 2 },
      { id: 'zonas', n: 'San Juan centro', pop: 72, q: [38, 40, 42, 40], prio: 0 },
      { id: 'sanjuansur', n: 'Zona B y Amauta', pop: 40, q: [38, 40, 40, 40], prio: 0 },
      { id: 'pacifico', n: 'Pacífico y Mártires', pop: 42, q: [34, 32, 34, 32], prio: 1 },
      { id: 'panamericanasur', n: 'Umamarca y Las Flores de Villa', pop: 44, q: [32, 32, 32, 34], prio: 0 }]],
    sanluis: [9, 'San Luis', [
      { id: 'vina', n: 'La Viña', pop: 18, q: [38, 38, 40, 38], prio: 0 },
      { id: 'pino', n: 'El Pino y La Pólvora', pop: 10, q: [34, 32, 36, 32], prio: 1 },
      { id: 'frutas', n: 'Mercado de Frutas', pop: 8, q: [30, 26, 34, 30], prio: 1 },
      { id: 'tupac', n: 'Túpac Amaru', pop: 12, q: [36, 36, 36, 36], prio: 0 },
      { id: 'videna', n: 'Villa Deportiva y Las Moras', pop: 9, q: [42, 42, 40, 44], prio: 2 }]],
    smp: [15, 'San Martín de Porres', [
      { id: 'obrero', n: 'Barrio Obrero y Zarumilla', pop: 75, q: [32, 34, 36, 32], prio: 0 },
      { id: 'ingenieria', n: 'Ingeniería y Palao', pop: 80, q: [38, 40, 40, 38], prio: 0 },
      { id: 'fiori', n: 'Fiori', pop: 50, q: [30, 36, 38, 36], prio: 0 },
      { id: 'peru', n: 'Avenida Perú', pop: 130, q: [30, 34, 40, 36], prio: 0 },
      { id: 'condevilla', n: 'Condevilla', pop: 100, q: [32, 34, 36, 34], prio: 0 },
      { id: 'garagay', n: 'San Diego y Santa Rosa', pop: 95, q: [38, 36, 36, 38], prio: 1 },
      { id: 'naranjal', n: 'Naranjal', pop: 90, q: [36, 38, 36, 36], prio: 0 },
      { id: 'chuquitanta', n: 'Chuquitanta', pop: 85, q: [28, 24, 22, 24], prio: 2 }]],
    sanmiguel: [11, 'San Miguel', [
      { id: 'maranga', n: 'Maranga', pop: 52, q: [42, 42, 42, 42], prio: 0 },
      { id: 'pando', n: 'Pando', pop: 34, q: [40, 40, 40, 42], prio: 0 },
      { id: 'plaza', n: 'Plaza San Miguel', pop: 16, q: [36, 40, 44, 36], prio: 0 },
      { id: 'leyendas', n: 'Las Leyendas', pop: 22, q: [40, 40, 40, 46], prio: 0 },
      { id: 'costanera', n: 'Costanera y Miramar', pop: 30, q: [38, 38, 36, 40], prio: 2 },
      { id: 'pershing', n: 'San Miguel antiguo', pop: 24, q: [40, 40, 38, 38], prio: 2 }]],
    santaanita: [11, 'Santa Anita', [
      { id: 'mercado', n: 'Mercado Mayorista', pop: 34, q: [30, 26, 32, 30], prio: 1 },
      { id: 'centro', n: 'Santa Anita centro', pop: 62, q: [36, 38, 40, 38], prio: 0 },
      { id: 'ficus', n: 'Los Ficus y el mall', pop: 42, q: [36, 40, 42, 36], prio: 0 },
      { id: 'universal', n: 'Cooperativa Universal', pop: 46, q: [34, 36, 34, 34], prio: 0 },
      { id: 'nocheto', n: 'Nocheto', pop: 28, q: [30, 32, 34, 32], prio: 0 }]],
    santamaria: [5, 'Santa María del Mar', [
      { id: 'playa', n: 'Playa principal', pop: 1, q: [46, 42, 42, 44], prio: 1 },
      { id: 'norte', n: 'Embajadores', pop: 1, q: [46, 42, 38, 38], prio: 2 },
      { id: 'pueblo', n: 'Villa Mercedes', pop: 1, q: [38, 34, 28, 28], prio: 2 },
      { id: 'sur', n: 'Santa María sur', pop: 1, q: [42, 38, 34, 34], prio: 2 }]],
    santarosa: [7, 'Santa Rosa', [
      { id: 'playa', n: 'Balneario y Country Club', pop: 5, q: [42, 38, 38, 38], prio: 1 },
      { id: 'arboleda', n: 'La Arboleda', pop: 9, q: [34, 32, 28, 28], prio: 2 },
      { id: 'profam', n: 'Profam', pop: 13, q: [30, 28, 24, 24], prio: 2 },
      { id: 'arboledasur', n: 'Panamericana', pop: 6, q: [32, 30, 28, 26], prio: 3 },
      { id: 'alameda', n: 'La Alameda y Campamento', pop: 5, q: [36, 32, 30, 30], prio: 2 }]],
    surco: [13, 'Santiago de Surco', [
      { id: 'pueblo', n: 'Surco Pueblo', pop: 52, q: [36, 38, 36, 36], prio: 0 },
      { id: 'higuereta', n: 'Higuereta y Vista Alegre', pop: 52, q: [42, 42, 42, 44], prio: 0 },
      { id: 'chacarilla', n: 'Chacarilla', pop: 44, q: [46, 46, 44, 48], prio: 2 },
      { id: 'monterrico', n: 'Monterrico y el Jockey', pop: 52, q: [42, 44, 40, 44], prio: 2 },
      { id: 'gardenias', n: 'Santa Teresa y Gardenias', pop: 50, q: [42, 42, 42, 42], prio: 0 },
      { id: 'roque', n: 'San Roque', pop: 40, q: [34, 36, 36, 36], prio: 0 },
      { id: 'sagitario', n: 'Sagitario y Los Próceres', pop: 40, q: [36, 38, 36, 36], prio: 0 },
      { id: 'casuarinas', n: 'Las Casuarinas', pop: 18, q: [38, 38, 32, 38], prio: 2 }]],
    surquillo: [11, 'Surquillo', [
      { id: 'viejo', n: 'Surquillo Viejo', pop: 20, q: [34, 36, 38, 34], prio: 0 },
      { id: 'mercado', n: 'Mercado N° 1', pop: 14, q: [36, 34, 38, 34], prio: 1 },
      { id: 'condor', n: 'El Cóndor', pop: 20, q: [36, 40, 40, 32], prio: 3 },
      { id: 'obrero', n: 'Barrio Obrero', pop: 18, q: [32, 38, 38, 34], prio: 0 },
      { id: 'calera', n: 'La Calera', pop: 20, q: [42, 44, 40, 42], prio: 2 },
      { id: 'sauces', n: 'Los Sauces y Neoplásicas', pop: 16, q: [42, 42, 40, 40], prio: 2 }]],
    vmt: [13, 'Villa María del Triunfo', [
      { id: 'cercado', n: 'Villa María centro', pop: 78, q: [32, 34, 38, 34], prio: 0 },
      { id: 'sangabriel', n: 'San Gabriel', pop: 74, q: [28, 28, 26, 28], prio: 2 },
      { id: 'paraiso', n: 'El Paraíso', pop: 60, q: [28, 28, 24, 26], prio: 2 },
      { id: 'nuevaesperanza', n: 'Nueva Esperanza', pop: 72, q: [30, 28, 30, 28], prio: 1 },
      { id: 'virgen', n: 'Virgen de Lourdes', pop: 52, q: [28, 26, 22, 26], prio: 2 },
      { id: 'tablada', n: 'Tablada de Lurín', pop: 46, q: [32, 30, 30, 28], prio: 3 },
      { id: 'galvez', n: 'José Gálvez', pop: 48, q: [34, 30, 30, 30], prio: 1 }]]
  };
  const nuevos = [];
  // Un distrito nuevo: sus zonas y su mapa salen de `f`; el resto se escribe abajo
  const nuevo = (f, d) => nuevos.push(g.creaDistrito({ fuente: f, regidores: ZONAS[f][0], corto: ZONAS[f][1], zonas: ZONAS[f][2], escala: 1, ...d }));

  const OBRAS = {
    muro: { n: 'Muros y escaleras en el cerro', dim: 2, c: .8, d: 12, sitio: 'via' }, defensa: { n: 'Defensa ribereña', dim: 1, c: 2.2, d: 22, sitio: 'via' }, dique: { n: 'Diques en la quebrada', dim: 2, c: 2.1, d: 22, sitio: 'via' },
    malecon: { n: 'Malecón con ciclovía', dim: 3, c: 2.4, d: 22, sitio: 'via' }, sendero: { n: 'Senderos y miradores en las lomas', dim: 3, c: 1.1, d: 14, sitio: 'via' }, losa: { n: 'Complejo deportivo techado', dim: 3, c: 2.3, d: 23, sitio: 'parque' },
    asfalto: { n: 'Primera pista asfaltada', dim: 2, c: 1.4, d: 17, sitio: 'via' }, bolsillo: { n: 'Parque de bolsillo', dim: 3, c: 1, d: 13, sitio: 'via' }, ciclovia: { n: 'Ciclovía y cruces seguros', dim: 2, c: 1.5, d: 16, sitio: 'via' },
    quinta: { n: 'Rescate de una quinta antigua', dim: 0, c: 1.6, d: 17, sitio: 'via' }, bulevar: { n: 'Bulevar peatonal', dim: 2, c: 1.8, d: 19, sitio: 'via' }, tanques: { n: 'Tanques de agua comunales', dim: 1, c: .9, d: 12, sitio: 'via' }
  };
  const O = (id, ...zonas) => ({ id: 'o_' + id, ...OBRAS[id], ...(zonas.length ? { zonas } : {}) });
  const URBANO = ['huecos', 'desague', 'extorsion', 'losa'];   // problemas comunes que no van con los distritos más consolidados

  // ---------- Lima centro ----------
  nuevo('barranco', { t: 'Bohemia, malecones y casonas. Unos vienen a bailar y otros intentan dormir.', sin: URBANO,
    obras: [O('malecon', 'malecones'), O('quinta', 'centro', 'union')],
    problemas: [T('ruido', 'centro', 'union'), T('acantilado', 'malecones'), T('torres', 'malecones', 'norte', 'butters'), T('casonas', 'centro', 'union'),
      { id: 'bn_surf', dim: 0, n: 'Escuelas de surf sin permiso', sitio: 'via', zonas: ['malecones'], t: 'En la playa bajo {lugar} hay escuelas de tabla sin registro y ayer se perdió un alumno por veinte minutos.', op: [
        ['Registro, salvavidas y zonas marcadas', .4, .82, 'q+14 a+6 h+3', 'q+4', 'Cada escuela tiene instructor certificado.', 'Dos escuelas trabajan sin registro igual.', 'e'],
        ['Que se organicen entre ellas', 0, .58, 'q+8 a+5', 'a-4', 'Forman una asociación y se vigilan.', 'Se pelean por la mejor ola.', 'v']], no: 'q-8 a-5' }],
    decisiones: [
      { id: 'bn_noche', turno: 0, n: 'La noche de Barranco', t: 'Los bares dan trabajo y los vecinos piden silencio. Asumes con los dos grupos en la puerta.', op: [
        ['Horario único y zona de bares', .5, .72, 'Z0+9 A+5 h+3', 'A-4', 'La fiesta se concentra y termina a la hora.', 'Los bares fuera de la zona te demandan.', 'e0 v'],
        ['Serenazgo nocturno reforzado', 1.6, .84, 'Z0+10 A+5', 'Z0+4', 'Se camina tranquilo a las tres de la mañana.', 'Alcanza solo para los viernes.', 's0'],
        ['Más licencias', 0, .55, 'i+.24 A-3', 'A-10 h-4', 'Entra plata y hay más clientes.', 'Tres vecinos ilustres se mudan y lo cuentan.', 'v']] },
      { id: 'bn_casonas', n: 'Casonas en venta', t: 'Varias casonas protegidas se caen porque a sus dueños les conviene el terreno vacío.', op: [
        ['Fondo para restaurarlas y abrir cafés', 1.8, .76, 'Z3+5 A+6 i+.08 h+4', 'A+1', 'Cinco fachadas recuperan su color.', 'La restauración se atrasa por permisos.', 'e2'],
        ['Multar a quien las deje caer', 0, .56, '$+1.6 h+5', 'c-6', 'Los dueños empiezan a apuntalar.', 'Los abogados son mejores que los arquitectos.', 'h'],
        ['Permitir edificios detrás de la fachada', 0, .6, 'i+.2 A-2', 'A-8 h-4', 'Se conserva la cara del barrio.', 'Queda una fachada pegada a una torre de vidrio.', 'e2']] }, D('autos'), D('torres')] });

  nuevo('brena', { t: 'Pequeño, denso y con pocos parques. Quintas viejas, comercio y calles que nunca descansan.', sin: ['desague', 'losa'],
    obras: [O('bolsillo'), O('quinta', 'centro', 'chacra')],
    problemas: [T('casonas', 'centro', 'chacra'), T('ambulancia'), T('torres', 'azcona', 'nosiglia', 'batievski'), T('arrebatos'),
      { id: 'br_verde', dim: 3, n: 'Un metro de verde por vecino', sitio: 'via', t: 'Los niños de {lugar} juegan en la cochera porque el parque más cercano queda a doce cuadras.', op: [
        ['Convertir un depósito en plaza', 1.3, .82, 'q+18 a+9', 'q+5', 'Donde había fierros hay columpios.', 'El dueño sube el precio a último minuto.', 'e'],
        ['Calle cerrada los domingos', .1, .7, 'q+9 a+6', 'a-4', 'Hay vóley, bicicletas y ajedrez.', 'Reclaman los que no pueden sacar su auto.', 'v']], no: 'q-6 a-5' }],
    decisiones: [
      { id: 'br_quintas', turno: 0, n: 'Quintas al límite', t: 'Un informe cuenta decenas de quintas con riesgo de incendio o derrumbe. Te lo entregan el primer día.', op: [
        ['Plan de cableado y apuntalamiento', 1.7, .82, 'Z0+10 A+6 h+4', 'Z0+4', 'Empiezas por las veinte peores.', 'El plan llega a ocho quintas.', 'e0'],
        ['Buscar vivienda social para mudarlas', .4, .5, 'A+7 h+5', 'A-6', 'El ministerio separa departamentos.', 'Los departamentos quedan a dos horas.', 'p h'],
        ['Cobrar multas a los dueños', 0, .52, '$+1.8 h+2', 'A-5', 'Algunos reparan para no pagar.', 'Los dueños suben el alquiler.', 'h']] },
      { id: 'br_comercio', n: 'La avenida de las compras', t: 'Los centros comerciales crecen y las bodegas cierran.', op: [
        ['Sello de barrio y feria mensual', .6, .74, 'i+.12 A+6', 'A-1', 'Los vecinos vuelven a comprar a la vuelta.', 'La feria compite con las mismas bodegas.', 'v'],
        ['Más licencias a grandes tiendas', 0, .64, 'i+.24 A-3', 'A-7', 'Sube la recaudación.', 'Sube el tráfico.', 'e2'],
        ['Peatonalizar dos cuadras', 1.5, .66, 'Z2+5 Z3+6 A+4', 'A-5', 'Las tiendas sacan mesas y macetas.', 'Los buses se atoran en la paralela.', 'e2']] }, D('linea2'), D('serenos')] });

  nuevo('jesusmaria', { t: 'Residencial, céntrico y con el pulmón verde de la ciudad a medio terminar.', sin: URBANO,
    obras: [O('ciclovia'), O('bolsillo', 'sanjose', 'oyague', 'patricios', 'beatriz')],
    problemas: [T('torres'), T('ambulancia', 'sanjose', 'beatriz', 'sanfelipe'), T('arrebatos'), T('vereda'),
      { id: 'jm_marte', dim: 3, n: 'Agua empozada en el Campo de Marte', sitio: 'via', zonas: ['marte'], t: 'La obra de Lima dejó charcos detrás de las mallas, cerca de {lugar}. Hay zancudos y los vecinos temen al dengue.', op: [
        ['Entrar a drenar y fumigar', .6, .84, 'q+15 a+9', 'q+5', 'Se acaban los charcos y las picaduras.', 'El contratista te cierra la reja.', 'e'],
        ['Exigir a Lima fechas y sanciones', 0, .56, 'q+11 a+7 h+4', 'a-4', 'Abren el primer sector del parque.', 'Te mandan un cronograma nuevo.', 'p h']], no: 'q-10 a-7' }],
    decisiones: [
      { id: 'jm_parque', turno: 0, n: 'El parque que no termina', t: 'El Campo de Marte sigue con sectores cerrados. La obra es de Lima, pero el reclamo llega a tu despacho.', op: [
        ['Comisión de vecinos que inspeccione cada semana', .2, .72, 'A+8 h+6', 'A-2', 'Cada avance se publica con foto.', 'No los dejan entrar.', 'v h'],
        ['Abrir parques cercanos mientras tanto', 1.7, .84, 'Z3+10 A+4', 'Z3+4', 'Hay dónde llevar a los niños este verano.', 'Dos quedan sin riego.', 'e2'],
        ['Esperar a Lima', 0, .45, '', 'A-7', 'Entregan la obra a tiempo.', 'Aplazan la entrega.', 'p']] },
      { id: 'jm_mercado', n: 'El mercado San José', t: 'Los comerciantes quieren modernizar el mercado y una cadena ofrece comprar el terreno.', op: [
        ['Remodelarlo por etapas', 1.9, .78, 'Z1+8 A+6 i+.08', 'A+1', 'Nadie pierde su puesto ni sus caseros.', 'La primera etapa se come el presupuesto.', 'e1 v'],
        ['Asociarse con la cadena', 0, .55, '$+3 i+.1 A-2', 'A-9', 'Conviven el supermercado y los puestos.', 'Los puestos quedan en el sótano.', 'l'],
        ['Dejarlo como está', 0, .7, '', 'Z1-5 A-3', 'Sigue vendiendo como siempre.', 'Un corto circuito cierra media nave.', 'e1']] }, D('torres'), D('autos')] });

  nuevo('lince', { t: 'Vida nocturna, huariques y oficinas. Mucha gente de paso en muy poco espacio.', sin: URBANO,
    obras: [O('bulevar', 'risso', 'lobaton'), O('bolsillo', 'lobaton', 'bombero', 'risso')],
    problemas: [T('ruido', 'risso', 'lobaton'), T('torres'), T('ambulancia', 'risso', 'bombero', 'lobaton'), T('arrebatos'), T('riego', 'castilla', 'lobaton'),
      { id: 'li_hostales', dim: 0, n: 'Hostales de fachada', sitio: 'via', zonas: ['risso', 'lobaton'], t: 'Vecinos de {lugar} denuncian que un hostal esconde una red que explota a mujeres jóvenes.', op: [
        ['Operativo con fiscalía y refugio', .7, .74, 'q+17 a+7 h+6', 'q+4 h+1', 'Rescatan a seis mujeres y clausuran el local.', 'El local estaba vacío cuando llegaron.', 'e h'],
        ['Clausura administrativa', .1, .58, 'q+9 a+4', 'a-4', 'Ponen los sellos y no vuelve a abrir.', 'Abre con otro nombre.', 's']], no: 'q-10 h-3' }],
    decisiones: [
      { id: 'li_risso', turno: 0, n: 'Risso después de las diez', t: 'Peleas, taxis en triple fila y robos: la zona de Risso es lo primero que te piden arreglar.', op: [
        ['Base de serenazgo toda la noche', 1.7, .84, 'Z0+11 A+5', 'Z0+4', 'La zona se calma en un mes.', 'La base cierra los domingos.', 's0'],
        ['Reordenar giros y horarios', .4, .64, 'Z0+8 A+5 h+3', 'A-5', 'Los locales serios se quedan.', 'Los locales te denuncian.', 'v h'],
        ['Iluminar y peatonalizar', 1.9, .74, 'Z2+6 Z0+5 A+5', 'A-1', 'Vuelven las familias a cenar.', 'Los taxis bloquean la cuadra siguiente.', 'e2']] },
      { id: 'li_huariques', n: 'La ruta de los huariques', t: 'Los restaurantes de barrio son famosos en toda Lima y muchos no tienen licencia.', op: [
        ['Licencia rápida con capacitación', .5, .8, 'i+.2 A+6 h+2', 'A-1', 'Se formalizan ochenta cocinas.', 'El trámite rápido tarda tres meses.', 'e1'],
        ['Festival anual', .7, .7, '$+1.8 A+5', 'Z1-4 A-3', 'Se agota todo antes de las tres.', 'Faltan baños y sobran colas.', 'v'],
        ['Clausurar a los informales', 0, .5, 'h+3', 'A-9', 'Los demás se ponen al día.', 'Cierras el favorito de un congresista y el de tu tía.', 'h v']] }, D('autos'), D('torres')] });

  nuevo('magdalena', { t: 'Barrio frente al mar que creció hacia arriba. Malecones, mercado y torres nuevas.', sin: URBANO,
    obras: [O('malecon', 'malecon', 'larco'), O('ciclovia')],
    problemas: [T('acantilado', 'malecon', 'larco'), T('torres'), T('ambulancia', 'mercado', 'brasil'), T('vereda'),
      { id: 'mg_desmonte', dim: 1, n: 'Desmonte frente al mar', sitio: 'via', zonas: ['malecon', 'larco'], t: 'En la orilla bajo {lugar} hay montículos de concreto y basura que nadie reclama.', op: [
        ['Retirarlo y poner barreras', .9, .86, 'q+16 a+7 h+2', 'q+6', 'Se vuelve a ver la orilla.', 'Falta un sector al que no entra la maquinaria.', 'e'],
        ['Rastrear a las constructoras y cobrarles', .1, .56, 'q+11 h+5 $+.8', 'h-1', 'Pagan dos inmobiliarias.', 'Ninguna guía de remisión coincide.', 'h']], no: 'q-9 a-5' }],
    decisiones: [
      { id: 'mg_torres', turno: 0, n: 'Se acaba la presión del agua', t: 'Con tantos edificios nuevos, los vecinos del mercado se quedan sin agua en las tardes. Piden parar las licencias.', op: [
        ['Pausa de licencias con estudio de servicios', .5, .66, 'A+9 h+5', '$-1.2 c-5', 'El estudio te da argumentos.', 'Las inmobiliarias te demandan.', 'h p'],
        ['Que cada proyecto pague su ampliación', 0, .7, 'Z1+6 i+.12 A+3', 'A-5', 'Cambian la tubería de seis cuadras.', 'Pagan tarde y poco.', 'e1'],
        ['Seguir igual', 0, .5, 'i+.15', 'A-9', 'La recaudación aguanta el reclamo.', 'Hay cacerolazo en la Plaza Túpac Amaru.', 'v']] },
      { id: 'mg_hospital', n: 'El terreno del hospital Larco Herrera', t: 'El hospital tiene jardines enormes y poca ayuda. Proponen abrir una parte al barrio.', op: [
        ['Parque compartido con pacientes y vecinos', 1.4, .74, 'Z3+8 A+6 h+6', 'A+1', 'Hay huertos, talleres y visitas.', 'El convenio avanza a paso de trámite.', 'e2 h'],
        ['Proponer un centro cultural', .8, .6, 'A+5 h+4', 'A-2', 'Las casonas se llenan de música.', 'El ministerio no firma.', 'p h'],
        ['No tocarlo', 0, .8, 'h+2', 'A-3', 'Los médicos lo agradecen.', 'Nadie sabe que lo pensaste.', 'v']] }, D('torres'), D('autos')] });

  nuevo('pueblolibre', { t: 'Museos, casonas y tradición criolla. Tranquilo, hasta que llegan los edificios y el tráfico.', sin: URBANO,
    obras: [O('bulevar', 'bolivar'), O('ciclovia')],
    problemas: [T('torres'), T('vereda'), T('arrebatos', 'sucre', 'larco', 'bernardo'), T('riego'),
      { id: 'pl_huaca', dim: 3, n: 'Una huaca con cerco roto', sitio: 'via', zonas: ['larco', 'carmen'], t: 'Junto a {lugar} usan una huaca como basurero y atajo.', op: [
        ['Cerco, luz y guía escolar', .8, .85, 'q+16 a+6 h+4', 'q+5', 'Los colegios la visitan cada jueves.', 'El cerco llega sin puerta.', 'e'],
        ['Que la adopten los vecinos', .1, .64, 'q+10 a+6 h+2', 'a-3', 'Tiene más guardianes que un museo.', 'Se cansan al segundo mes.', 'v']], no: 'q-8 h-3' }],
    decisiones: [
      { id: 'pl_museos', turno: 0, n: 'Un barrio de museos', t: 'Parte de la colección del museo nacional se fue a Lurín y los comercios de la plaza lo sienten.', op: [
        ['Circuito a pie entre plazas y museos', 1.4, .78, 'Z2+5 Z3+4 A+6 i+.08', 'A+1', 'Los turistas se quedan a almorzar.', 'Los letreros llegan con faltas de ortografía.', 'e2'],
        ['Noche criolla en la Plaza Bolívar', .4, .74, 'A+7 h+2', 'A-3', 'Se canta hasta las once y ni un vecino se queja.', 'Se queja el vecino de siempre.', 'v'],
        ['Pedir que no se lleven más piezas', 0, .46, 'A+5 h+4', 'A-2', 'El ministerio deja una sala permanente.', 'Te invitan a la inauguración en Lurín.', 'p h']] },
      { id: 'pl_sucre', n: 'La avenida Sucre', t: 'Los restaurantes llenan la avenida de autos los fines de semana.', op: [
        ['Veredas anchas y valet ordenado', 1.3, .74, 'Z2+7 A+4', 'A-2', 'Se come afuera sin respirar humo.', 'El valet deja autos en los parques.', 'e2'],
        ['Subir el control', .5, .7, 'Z2+4 $+.8', 'A-5', 'La doble fila desaparece.', 'Los restaurantes te hacen un paro de hornillas.', 's2'],
        ['Dejarlos trabajar', 0, .6, 'i+.08', 'A-5', 'El sector crece.', 'Los vecinos no pueden salir de sus casas.', 'v']] }, D('torres'), D('serenos')] });

  nuevo('sanmiguel', { t: 'Frente al mar, universidades y grandes tiendas. Los edificios nuevos miran el acantilado muy de cerca.', sin: URBANO,
    obras: [O('malecon', 'costanera', 'pershing'), O('ciclovia')],
    problemas: [T('acantilado', 'costanera', 'pershing'), T('ambulancia', 'plaza', 'pando'), T('torres', 'maranga', 'costanera', 'pershing'), T('arrebatos', 'plaza', 'pando', 'maranga'),
      { id: 'sg_huaca', dim: 3, n: 'Fogatas en la huaca', sitio: 'via', zonas: ['leyendas', 'costanera'], t: 'Cerca de {lugar} una huaca de Maranga amanece con basura y restos de fogatas.', op: [
        ['Cerco vivo, luz y vigilancia', .8, .85, 'q+16 a+6 h+4', 'q+5', 'Vuelve a verse el barro original.', 'Alcanza para un solo lado.', 'e'],
        ['Programa con las universidades', .2, .66, 'q+11 a+4 h+4', 'a-2', 'Los estudiantes excavan y explican.', 'Se acaba el ciclo y se van.', 'h']], no: 'q-8 h-3' }],
    decisiones: [
      { id: 'sg_costanera', turno: 0, n: 'Edificios al filo', t: 'Hay torres a pocos metros del acantilado y un estudio pide alejarlas. Varias ya tienen licencia.', op: [
        ['Franja de seguridad sin construcciones', .6, .66, 'A+6 h+8', '$-1.2 c-6', 'El malecón gana diez metros de parque.', 'Las inmobiliarias te piden indemnización.', 'h p'],
        ['Obligar a estabilizar antes de vender', 0, .72, 'Z3+5 A+3 h+3', 'A-4', 'Cada edificio paga su parte del talud.', 'Entregan un informe copiado.', 'e2'],
        ['Respetar las licencias', 0, .55, 'i+.18', 'A-7 r+8', 'Las obras siguen con normalidad.', 'Un temblor bota piedras frente a la caseta de ventas.', 'l']] },
      { id: 'sg_marina', n: 'La avenida La Marina', t: 'Tiendas, casinos y academias llenan la avenida. Nadie avanza en hora punta.', op: [
        ['Accesos ordenados para los malls', .8, .76, 'Z2+8 A+5', 'Z2+3', 'Las colas entran a las cocheras.', 'Las colas se mudan a la paralela.', 'e2'],
        ['Cobrarles por el tráfico que generan', 0, .54, 'i+.22 h+3', 'c-7', 'Pagan semáforos nuevos.', 'El concejo la observa.', 'p'],
        ['Pedir a Lima un viaducto', 0, .4, 'Z2+6 A+4', 'A-5', 'Lo ponen en el plan de obras.', 'Lo ponen en un video.', 'p h']] }, D('torres'), D('serenos')] });

  // ---------- Lima moderna ----------
  nuevo('sanisidro', { t: 'Olivos centenarios y torres de oficinas. Los vecinos leen cada ordenanza y llegan con abogado.', sin: [...URBANO, 'basura'],
    obras: [O('ciclovia'), O('bolsillo', 'limatambo', 'corpac', 'orrantia', 'financiero')],
    problemas: [T('torres'), T('vereda'), T('arrebatos', 'financiero', 'corpac', 'limatambo'), T('ambulancia', 'financiero', 'limatambo'),
      { id: 'si_olivos', dim: 3, n: 'Los olivos se secan', sitio: 'parque', zonas: ['olivar'], t: 'Varios árboles de {lugar} tienen plaga. Algunos pasan los trescientos años.', op: [
        ['Equipo de botánicos y riego nuevo', .9, .87, 'q+17 a+8 h+4', 'q+6', 'Rebrotan los más viejos.', 'Se salvan casi todos.', 'e'],
        ['Vecinos guardianes por árbol', .1, .66, 'q+10 a+7', 'a-3', 'Cada olivo tiene nombre y padrino.', 'Dos padrinos riegan de más.', 'v']], no: 'q-11 a-8' }],
    decisiones: [
      { id: 'si_prado', turno: 0, n: 'Obras en Javier Prado', t: 'Lima quiere construir pasos a desnivel y retirar árboles. Los vecinos ya tienen las pancartas listas.', op: [
        ['Mesa técnica con proyecto alternativo', .8, .7, 'A+8 h+6 Z2+3', 'A-2', 'Se salvan casi todos los árboles.', 'Lima escucha y no cambia nada.', 'h p'],
        ['Llevarlo al Poder Judicial', 1, .56, 'A+9 h+3', '$-.8 A-3', 'Una cautelar detiene la tala.', 'Pierdes en primera instancia.', 'h v'],
        ['Apoyar la obra a cambio de parques', 0, .6, 'Z2+6 Z3+4 c+4', 'A-9', 'El tránsito mejora y hay árboles nuevos.', 'Te llaman el alcalde del cemento.', 'e2']] },
      { id: 'si_financiero', n: 'El centro financiero se vacía', t: 'Con el trabajo remoto sobran oficinas y faltan clientes a la hora del almuerzo.', op: [
        ['Permitir vivienda en oficinas vacías', .3, .72, 'i+.2 A+3 h+3', 'A-4', 'Hay luces encendidas después de las siete.', 'Los vecinos temen más autos.', 'e2'],
        ['Cultura y comida en las plazas', 1.1, .78, 'Z3+5 A+6', 'A+1', 'Los viernes vuelve a estar lleno.', 'Llueve justo el día del estreno.', 'e2'],
        ['Bajar arbitrios a las empresas', 0, .6, 'c+7 i-.08', 'A-6', 'Dos empresas cancelan su mudanza.', 'Se mudan igual, pero pagando menos.', 'p']] }, D('torres'), D('autos')] });

  nuevo('sanborja', { t: 'Bicicletas, teatro y vecinos organizados. La vara está alta y el tráfico no ayuda.', sin: [...URBANO, 'basura'],
    obras: [O('ciclovia'), O('bolsillo', 'cultura', 'torres', 'monterrico')],
    problemas: [T('ambulancia', 'cultura', 'begonias', 'norte'), T('riego'), T('torres'), T('arrebatos', 'cultura', 'torres', 'norte'),
      { id: 'sb_teatro', dim: 1, n: 'Después del concierto', sitio: 'via', zonas: ['cultura'], t: 'Cada función deja basura, reventa y taxis atravesados en {lugar}.', op: [
        ['Protocolo de salida con los teatros', .4, .82, 'q+15 a+7 h+2', 'q+5', 'Diez mil personas salen en media hora.', 'Funciona, menos en los conciertos gratis.', 's'],
        ['Cobrarles la limpieza', 0, .6, 'q+10 $+.8', 'a-4', 'Pagan por evento y no protestan.', 'Dicen que la cultura no se cobra.', 'h']], no: 'q-8 a-5' }],
    decisiones: [
      { id: 'sb_bici', turno: 0, n: 'El distrito de las bicicletas', t: 'Las ciclovías se hicieron famosas, pero están gastadas y las motos de reparto las usan de atajo.', op: [
        ['Red nueva y separada', 1.9, .82, 'Z2+9 A+6 h+3', 'Z2+4', 'Los niños van solos al colegio.', 'Un tramo termina frente a un poste.', 'e2'],
        ['Control a las motos de reparto', .4, .68, 'Z2+5 Z0+4 A+3', 'A-3', 'Se bajan de la ciclovía.', 'Los repartidores protestan con bocinas.', 's0'],
        ['Priorizar los autos', 0, .5, 'c+3', 'A-8 h-4', 'Hay un carril más.', 'Llegan dos mil ciclistas a tu despacho.', 'v']] },
      { id: 'sb_pentagonito', n: 'La vuelta al Pentagonito', t: 'Miles corren alrededor del cuartel. El Ejército ofrece ceder una franja a cambio de obras.', op: [
        ['Pista atlética y árboles', 1.7, .78, 'Z3+9 A+6', 'Z3+4', 'Se corre bajo sombra.', 'La franja resulta más angosta de lo firmado.', 'e2'],
        ['Pedirla sin nada a cambio', 0, .46, 'Z3+6 A+5', 'A-3', 'La ceden por el aniversario.', 'Contestan con un "se evaluará".', 'p h'],
        ['Alquilar espacios para marcas', 0, .62, 'i+.18', 'A-7 h-3', 'Las marcas pagan el mantenimiento.', 'Corres entre anuncios de gaseosa.', 'l v']] }, D('serenos'), D('torres')] });

  nuevo('surquillo', { t: 'Mercados famosos, talleres y edificios nuevos. Entre distritos ricos, con sus propios problemas.', sin: ['desague', 'losa'],
    obras: [O('bulevar', 'mercado', 'viejo'), O('bolsillo')],
    problemas: [T('torres', 'condor', 'calera', 'sauces', 'viejo'), T('arrebatos'), T('ambulancia', 'mercado', 'condor', 'sauces'), T('casonas', 'viejo', 'obrero'),
      { id: 'sq_barrio', dim: 0, n: 'Droga en la esquina', sitio: 'via', zonas: ['obrero', 'viejo'], t: 'Los vecinos de {lugar} conocen a los vendedores desde chicos y tienen miedo de hablar.', op: [
        ['Inteligencia con la policía y luz nueva', .8, .74, 'q+16 a+8 h+3', 'q+4', 'Cae el proveedor y no solo los chicos.', 'Cambian de esquina.', 'e'],
        ['Talleres y deporte para los jóvenes', .5, .7, 'q+11 a+8 h+3', 'a-2', 'El equipo de vóley llega a la final.', 'Van los que menos lo necesitaban.', 'v']], no: 'q-10 a-7' }],
    decisiones: [
      { id: 'sq_mercado', turno: 0, n: 'El Mercado N° 1', t: 'Los mejores cocineros compran ahí, pero el techo gotea y las cámaras de frío fallan.', op: [
        ['Remodelarlo sin sacar a nadie', 2, .78, 'Z1+10 A+6 h+3', 'Z1+4', 'Se cocina, se compra y se pasea.', 'La mitad vende en la calle seis meses.', 'e1 v'],
        ['Convertirlo en mercado turístico', .9, .6, 'i+.24 A-2', 'A-8', 'Llegan visitantes con cámara.', 'Los caseros ya no pueden pagar su puesto.', 'e1'],
        ['Que lo arreglen los comerciantes', 0, .5, 'Z1+4 h+1', 'A-5', 'Hacen una colecta y cambian el techo.', 'La colecta alcanza para la pintura.', 'v']] },
      { id: 'sq_neoplasicas', n: 'Dormir en la vereda', t: 'Familias de provincias duermen en la calle mientras tratan a sus enfermos en Neoplásicas.', op: [
        ['Albergue municipal', 1.5, .82, 'A+7 h+9', 'A+2 h+3', 'Nadie vuelve a pasar la noche afuera.', 'Se llena la primera semana.', 'e1'],
        ['Convenio con iglesias y hoteles', .3, .7, 'A+5 h+5', 'h+1', 'Consiguen sesenta camas.', 'Consiguen once camas.', 'v'],
        ['Es asunto del hospital', 0, .5, '', 'A-6 h-7', 'El hospital abre una sala.', 'La foto de una niña en un cartón da la vuelta al país.', 'p']] }, D('autos'), D('limites')] });

  nuevo('surco', { t: 'Del pueblo viñatero a los centros comerciales. Un distrito enorme con varias ciudades adentro.', sin: ['desague', 'losa', 'extorsion'],
    obras: [O('ciclovia'), O('muro', 'casuarinas', 'roque')],
    problemas: [T('torres', 'higuereta', 'chacarilla', 'monterrico', 'gardenias'), T('ambulancia', 'monterrico', 'chacarilla', 'higuereta'), T('riego'), T('invasion', 'casuarinas', 'roque'),
      { id: 'sc_viejos', dim: 3, n: 'El río Surco huele mal', sitio: 'via', zonas: ['pueblo', 'roque', 'gardenias'], t: 'El canal que riega los parques trae basura y desagües a la altura de {lugar}.', op: [
        ['Planta de tratamiento pequeña', 1.2, .86, 'q+17 a+8 h+3', 'q+6', 'Los parques se riegan con agua limpia.', 'La planta para cuando falla la bomba.', 'e'],
        ['Buscar las conexiones clandestinas', .3, .64, 'q+11 a+5 h+3', 'a-3', 'Sellan catorce tubos.', 'Aparecen otros seis.', 's']], no: 'q-9 a-7' }],
    decisiones: [
      { id: 'sc_cerro', turno: 0, n: 'Casas en el parque', t: 'Un grupo construyó dentro de un área pública de Monterrico y ofrece irse "si hay arreglo".', op: [
        ['Desalojo con orden judicial', .9, .7, 'A+8 h+5 c+3', 'A-5', 'Recuperas el parque sin heridos.', 'El operativo se suspende a última hora.', 's0 h'],
        ['Demoler de inmediato', .4, .48, 'A+7', 'r+16 h-6', 'En una mañana queda limpio.', 'Faltaba una firma y te denuncian.', 'l p'],
        ['Negociar su salida', .8, .66, 'A+3 h+2', 'A-6 h-4', 'Se van con sus materiales.', 'Al mes llegan otros a pedir lo mismo.', 'v']] },
      { id: 'sc_vendimia', n: 'La fiesta de la vendimia', t: 'Surco Pueblo celebra la uva y el pisco. Este año piden volver al centro histórico.', op: [
        ['En la plaza, con aforo y serenos', .9, .78, 'A+7 h+3 $+.8', 'A-2', 'Se pisa la uva como antes.', 'El aforo se llena al mediodía.', 's0'],
        ['En una explanada con conciertos', .7, .68, '$+2.6 A+2', 'Z1-4 A-4', 'Vienen de toda Lima.', 'Queda una explanada de botellas.', 'e1'],
        ['Cancelarla', 0, .6, '', 'A-8 h-3', 'Pasa sin ruido.', 'Los viñateros desfilan con crespón negro.', 'v']] }, D('torres'), D('serenos')] });

  nuevo('lamolina', { t: 'Cerros, lagunas y una sola salida en hora punta. Todos quieren llegar temprano y nadie puede.', sin: URBANO,
    obras: [O('ciclovia'), O('sendero', 'portada', 'rinconada', 'planicie', 'musa')],
    problemas: [T('riego'), T('invasion', 'musa', 'portada', 'rinconada'), T('ambulancia', 'camacho', 'molinavieja'), T('lomas', 'portada', 'musa'),
      { id: 'lm_cerro', dim: 2, n: 'Atrapados en la bajada del cerro', sitio: 'via', zonas: ['rinconada', 'molinavieja', 'planicie'], t: 'Un camión se quedó sin frenos cerca de {lugar} y medio distrito llegó tarde.', op: [
        ['Rampa de frenado y grúa permanente', 1, .87, 'q+17 a+9', 'q+6', 'El siguiente susto termina en la rampa.', 'La grúa llega por el lado del tráfico.', 'e'],
        ['Prohibir camiones en hora punta', .1, .64, 'q+11 a+6', 'a-4', 'La cola baja a la mitad.', 'Pasan a las cinco y cincuenta y nueve.', 's']], no: 'q-9 a-8' }],
    decisiones: [
      { id: 'lm_salida', turno: 0, n: 'Una salida más', t: 'Salir del distrito toma una hora. Hay un proyecto de túnel, uno de buses y ninguno con dinero.', op: [
        ['Buses expresos compartidos', 1.6, .76, 'Z2+9 A+7 h+3', 'Z2+3', 'Mil autos menos cada mañana.', 'Los buses también hacen cola.', 'e2'],
        ['Impulsar el túnel con Lima', .5, .46, 'A+9 h+4', 'A-4', 'Entra al plan metropolitano.', 'Los vecinos del otro lado lo rechazan.', 'p h'],
        ['Horarios distintos para los colegios', 0, .66, 'Z2+6 A+3', 'A-6', 'La punta se parte en dos.', 'Las madres con dos hijos te esperan afuera.', 'v']] },
      { id: 'lm_agraria', n: 'Los campos de la Agraria', t: 'La universidad tiene chacras en plena ciudad. Una inmobiliaria pregunta por el borde.', op: [
        ['Corredor verde con la universidad', 1.2, .8, 'Z3+9 A+5 h+4', 'Z3+3', 'Hay sombra, bicicletas y choclos.', 'Se inaugura por tramos muy cortos.', 'e2'],
        ['Mercado de sus productos', .3, .76, 'A+6 i+.06', 'A-1', 'El yogur se acaba a las diez.', 'Falta estacionamiento.', 'v'],
        ['Cambiar la zonificación', 0, .5, '$+3', 'A-10 h-8 r+10', 'Pagan por adelantado.', 'Los estudiantes toman la municipalidad.', 'l p']] }, D('serenos'), D('torres')] });

  // ---------- Lima centro y este ----------
  nuevo('lavictoria', { t: 'Gamarra mueve millones y los cobradores de cupo lo saben. Comercio, fútbol y barrio bravo.', sin: ['desague'], escala: 1.2,
    obras: [O('bulevar', 'gamarra'), O('muro', 'elpino', 'cosme'), O('losa', 'matute', 'cosme', 'elpino', 'apolo')],
    problemas: [T('ambulantes', 'gamarra', 'manco', 'cosme'), T('autopartes', 'manco', 'elpino', 'apolo'), T('ladera', 'elpino', 'cosme'), T('casonas', 'manco', 'gamarra'),
      { id: 'lv_cupos', dim: 0, n: 'Cupos en Gamarra', sitio: 'via', zonas: ['gamarra'], t: 'En {lugar} cobran diez soles diarios por puesto. Quien no paga encuentra su mercadería en la pista.', op: [
        ['Denuncia protegida con la fiscalía', .8, .66, 'q+18 a+9 h+5', 'q-2 a-3', 'Caen los cobradores y dos cómplices de la casa.', 'Un testigo se echa para atrás.', 'e h'],
        ['Policía y serenos en cada cruce', 1, .8, 'q+13 a+6', 'q+4', 'Los cobradores dejan de pasar.', 'Pasan a cobrar por teléfono.', 's']], no: 'q-12 a-8' }],
    decisiones: [
      { id: 'lv_gamarra', turno: 0, n: 'Quién manda en Gamarra', t: 'Mafias, ambulantes y galerías se disputan cada metro. Recibes la municipalidad con la confianza por el suelo.', op: [
        ['Cerco, padrón y videovigilancia', 2, .78, 'Z0+9 Z1+5 A+5', 'Z0+3', 'Se entra a comprar, no a esquivar.', 'El padrón tiene nombres repetidos.', 'e0'],
        ['Pacto con galerías y ambulantes', .5, .6, 'A+7 h+4 i+.12', 'A-5', 'Los ambulantes entran a galerías vacías.', 'Un grupo no fue invitado y bloquea la avenida.', 'v h'],
        ['Limpiar primero la casa', 0, .68, 'h+9 r-10', 'c-9 h+3', 'Sales a la calle con funcionarios nuevos.', 'Los que salen declaran en tu contra.', 'h']] },
      { id: 'lv_estadio', n: 'Día de clásico', t: 'Cuando hay partido grande en Matute, las tiendas cierran y los vecinos no pueden volver a casa.', op: [
        ['Anillo de seguridad y rutas para hinchas', .9, .78, 'Z0+7 A+5 h+2', 'Z0+2', 'La fiesta se queda en la tribuna.', 'El anillo se rompe en el minuto noventa.', 's0'],
        ['Trabajar con las barras del barrio', .3, .58, 'Z0+5 A+7', 'A-5 h-3', 'Pintan murales y cuidan su cuadra.', 'El líder que elegiste tenía orden de captura.', 'v h'],
        ['Pedir partidos sin público', 0, .5, 'c+3', 'A-9', 'Un domingo de silencio.', 'Medio país se burla de ti.', 'p']] }, D('linea2'), D('reciclaje')] });

  nuevo('sanluis', { t: 'Chico y de paso: el mercado de frutas, los talleres y la villa deportiva en pocas cuadras.', sin: ['desague'],
    obras: [O('losa', 'pino', 'tupac', 'vina'), O('bolsillo')],
    problemas: [T('autopartes'), T('carga', 'frutas', 'pino', 'vina'), T('ambulantes', 'frutas', 'vina'), T('humo', 'pino', 'frutas'),
      { id: 'sl_fruta', dim: 1, n: 'Toneladas de fruta podrida', sitio: 'via', zonas: ['frutas'], t: 'El mercado de frutas bota sus restos en {lugar} y las moscas llegan a las aulas.', op: [
        ['Planta de compost y recojo doble', .9, .85, 'q+17 a+8 h+3', 'q+6', 'La cáscara termina de abono en los parques.', 'La planta huele peor las primeras semanas.', 'e'],
        ['Que el mercado pague su recojo', 0, .6, 'q+12 $+.6', 'a-4', 'Contratan dos camiones propios.', 'Botan lo mismo en la calle de atrás.', 'v h']], no: 'q-10 a-7' }],
    decisiones: [
      { id: 'sl_mercado', turno: 0, n: 'El mercado de la madrugada', t: 'Los mayoristas de fruta trabajan de noche, bloquean pistas y dan empleo a miles.', op: [
        ['Ordenar horarios y zonas de carga', .8, .76, 'Z2+8 Z1+5 A+5', 'Z2+3', 'A las seis ya no queda un camión.', 'A las seis quedan todos.', 'e2 v'],
        ['Mudarlos a otro distrito', .5, .42, 'Z1+10 Z2+6', 'A-8 i-.12', 'Se van a un mercado más grande.', 'Bloquean la avenida con papayas.', 'p v'],
        ['Cobrar por uso de la vía', 0, .6, 'i+.24', 'A-6', 'Pagan por cajón descargado.', 'Le suben el precio a la fruta y te culpan.', 'h']] },
      { id: 'sl_villa', n: 'Vecinos de la Villa Deportiva', t: 'Los deportistas entrenan a dos cuadras de barrios que nunca pisaron esa pista.', op: [
        ['Convenio para escuelas del distrito', .5, .74, 'Z3+6 A+7 h+3', 'A-1', 'Sale una campeona de El Pino.', 'Solo dan horario de siete de la mañana.', 'p'],
        ['Hacer un polideportivo propio', 2, .82, 'Z3+9 A+4', 'Z3+4', 'Queda lleno desde el primer día.', 'Abre sin vestuarios.', 'e2'],
        ['Cobrarle arbitrios a la Villa', 0, .5, '$+1.8', 'c-4', 'Pagan lo atrasado.', 'Es del Estado y no paga nadie.', 'h']] }, D('linea2'), D('serenos')] });

  nuevo('elagustino', { t: 'Rock, cerros y dirigentes. Un distrito armado a pulso sobre laderas empinadas.',
    obras: [O('muro', 'cerro', 'cayetano', 'ancieta'), O('losa'), O('tanques', 'cerro')],
    problemas: [T('ladera', 'cerro', 'cayetano', 'ancieta'), T('agua', 'cerro'), T('autopartes', 'riva', 'primavera', 'ancieta'), T('rio', 'primavera', 'atarjea'),
      { id: 'ea_hospital', dim: 2, n: 'Llegar al hospital', sitio: 'via', zonas: ['riva'], t: 'Ambulantes, combis y camillas se cruzan frente a los hospitales de {lugar}.', op: [
        ['Carril de emergencia y paraderos', .8, .84, 'q+16 a+8', 'q+5', 'La ambulancia entra sin tocar sirena.', 'Las combis usan el carril.', 'e'],
        ['Mover a los ambulantes a una feria', .4, .62, 'q+11 a+5 h+2', 'a-5', 'Venden caldo bajo techo.', 'Regresan a la puerta de emergencia.', 'v']], no: 'q-9 a-7' }],
    decisiones: [
      { id: 'ea_cerro', turno: 0, n: 'Subir al cerro', t: 'En lo alto del cerro no entra la ambulancia, el camión de basura ni el patrullero.', op: [
        ['Vía de acceso y escaleras', 2.1, .8, 'Z2+9 A+7', 'Z2+4', 'El primer camión sube con cohetes.', 'La vía llega a media ladera.', 'e2'],
        ['Brigadas a pie con vecinos pagados', .9, .78, 'Z1+7 Z0+4 A+5', 'A+1', 'Limpian y vigilan los que conocen cada pasaje.', 'Los sueldos se atrasan.', 'v'],
        ['Pedir un teleférico a Lima', 0, .38, 'A+7 h+3', 'A-6', 'Anuncian los estudios.', 'Anuncian los estudios por tercera vez.', 'p h']] },
      { id: 'ea_rock', n: 'El Agustino suena', t: 'Las bandas del barrio quieren un festival grande. La policía pide cancelarlo.', op: [
        ['Festival gratuito con los dirigentes', 1.2, .74, 'A+10 h+4', 'A-3', 'Se canta hasta las diez y se barre a las once.', 'Se cae el sonido en la mejor canción.', 'v e0'],
        ['Locales de ensayo todo el año', 1, .82, 'Z3+5 A+6', 'A+1', 'Los jóvenes llenan los horarios.', 'Faltan parlantes y sobra eco.', 'e2'],
        ['No autorizarlo', 0, .6, 'c+4', 'A-9', 'Pasa desapercibido.', 'Lo hacen igual y te dedican una canción.', 'v']] }, D('linea2'), D('ollas')] });

  nuevo('santaanita', { t: 'El gran mercado mayorista alimenta a Lima y deja aquí sus camiones, su basura y sus colas.',
    obras: [O('losa'), O('ciclovia', 'centro', 'ficus', 'universal')],
    problemas: [T('carga', 'mercado', 'centro', 'nocheto'), T('ambulantes', 'mercado', 'centro', 'ficus'), T('humo', 'nocheto', 'universal'), T('autopartes'),
      { id: 'sa_estiba', dim: 0, n: 'Mafia de estibadores', sitio: 'via', zonas: ['mercado'], t: 'Nadie descarga un costal cerca de {lugar} sin pagar a un grupo que anda armado.', op: [
        ['Padrón, chalecos y policía en la puerta', .8, .72, 'q+17 a+8 h+3', 'q+3 a-3', 'El trabajo se reparte por turnos.', 'Los padrones tienen dueño.', 'e'],
        ['Línea de denuncia para transportistas', .2, .58, 'q+11 a+4 h+4', 'a-4', 'Suenan cuarenta llamadas útiles.', 'Los camioneros prefieren pagar.', 'h']], no: 'q-11 a-7' }],
    decisiones: [
      { id: 'sa_mercado', turno: 0, n: 'El mercado es de Lima, la basura es tuya', t: 'El mercado mayorista lo administra Lima. Los residuos y los camiones quedan en tus calles.', op: [
        ['Convenio para que Lima pague su parte', .1, .56, 'i+.26 h+3', 'A-3', 'Firman con montos y fechas.', 'Firman sin montos ni fechas.', 'p h'],
        ['Turno de limpieza solo para el mercado', 1.6, .85, 'Z1+11 A+5', 'Z1+5', 'La avenida amanece sin tomates.', 'Lo que limpias a las cinco se ensucia a las seis.', 's1'],
        ['Cerrar el paso a los camiones', 0, .42, 'Z2+7 A+4', 'A-10', 'Negocian en dos días.', 'Sube la papa en toda Lima por tu culpa.', 'v p']] },
      { id: 'sa_merma', n: 'Lo que se tira sirve', t: 'Cada noche se descartan toneladas de comida en buen estado.', op: [
        ['Banco de alimentos', .9, .8, 'A+7 h+7 Z1+3', 'A+2', 'Treinta ollas cocinan con la merma.', 'Falta un camión con frío.', 'e1'],
        ['Que la recojan los comedores', .1, .66, 'A+5 h+3', 'A-2', 'Se organizan por turnos.', 'Llegan todos a la misma hora.', 'v'],
        ['Venderla para alimento de cerdos', 0, .7, 'i+.1', 'h-5', 'Sale en camión cada madrugada.', 'Un reportaje muestra a familias rebuscando.', 'l']] }, D('linea2'), D('reciclaje')] });

  nuevo('ate', { t: 'De Salamanca a Huaycán hay dos horas y dos mundos. Fábricas, quebradas y la Carretera Central.', escala: 1.8,
    obras: [O('dique', 'huaycan', 'zeballos', 'gloria', 'santaclara'), O('muro', 'huaycan', 'zeballos', 'vitarte'), O('losa')],
    problemas: [T('huaico', 'huaycan', 'gloria', 'zeballos'), T('mototaxis', 'huaycan', 'santaclara', 'gloria', 'vitarte'), T('humo', 'santaana', 'gloria', 'santaclara', 'vitarte'), T('ladera', 'huaycan', 'zeballos'), T('agua', 'huaycan', 'zeballos'),
      { id: 'at_central', dim: 2, n: 'La Carretera Central no avanza', sitio: 'via', zonas: ['vitarte', 'santaclara', 'gloria', 'santaana'], t: 'Buses, tráileres y obras: a la altura de {lugar} se tarda una hora en hacer tres kilómetros.', op: [
        ['Vías auxiliares asfaltadas', 1.3, .85, 'q+17 a+9', 'q+7', 'Los carros locales salen de la carretera.', 'La auxiliar termina en un mercado.', 'e'],
        ['Policías y banderilleros en hora punta', .4, .66, 'q+10 a+6', 'a-3', 'Se avanza lento, pero se avanza.', 'Cada uno dirige por su lado.', 's']], no: 'q-9 a-8' }],
    decisiones: [
      { id: 'at_huaycan', turno: 0, n: 'Huaycán pide ser distrito', t: 'Los dirigentes de Huaycán dicen que la municipalidad queda demasiado lejos y quieren separarse.', op: [
        ['Municipalidad propia en Huaycán', 1.8, .82, 'A+9 h+4 Z1+3', 'A+3', 'Se hacen trámites sin tomar tres buses.', 'Abre con dos ventanillas.', 'e1'],
        ['Presupuesto decidido en asamblea', .8, .72, 'A+8 h+5', 'A-2', 'Eligen agua, escaleras y una losa.', 'La asamblea termina a sillazos.', 'v'],
        ['Oponerse a la separación', 0, .52, 'c+8', 'A-9', 'El proyecto se archiva.', 'Bloquean la Carretera Central.', 'p']] },
      { id: 'at_fabricas', n: 'Fábricas entre casas', t: 'Las fábricas dan empleo y pagan arbitrios. También botan humo y agua de colores.', op: [
        ['Monitoreo público del aire', 1, .8, 'Z1+7 A+5 h+5', 'Z1+2', 'Cada barrio ve su aire en una pantalla.', 'La pantalla se apaga cuando hay más humo.', 'e1'],
        ['Beneficio para las que inviertan en filtros', 0, .66, 'Z1+5 c+4 i-.04', 'A-3', 'Doce plantas cambian sus calderas.', 'Cobran el beneficio y pintan la fachada.', 'e1'],
        ['Mirar a otro lado', 0, .5, 'i+.1', 'A-7 h-8', 'Nadie pregunta.', 'Un colegio entero termina en la posta.', 'l']] }, D('linea2'), D('ollas'), D('titulos')] });

  nuevo('chaclacayo', { t: 'Sol casi todo el año, clubes campestres y quebradas que despiertan en verano.', escala: .5,
    obras: [O('dique', 'huascaran', 'nana', 'villarica', 'cuadro'), O('defensa', 'centro', 'condores', 'nana')],
    problemas: [T('huaico', 'huascaran', 'cuadro', 'nana', 'villarica'), T('rio', 'centro', 'nana', 'huascaran'), T('polvo', 'villarica', 'huascaran'), T('riego'),
      { id: 'cc_ruido', dim: 0, n: 'Fiesta en la casa de campo', sitio: 'via', zonas: ['condores', 'centro', 'nana', 'cuadro'], t: 'Alquilan casas cerca de {lugar} para fiestas de tres días. El barrio no duerme.', op: [
        ['Registro de alquileres y multas', .3, .78, 'q+14 a+7 $+.3', 'q+4', 'Los dueños cuidan a quién alquilan.', 'La fiesta era del primo de un regidor.', 's'],
        ['Acuerdo con los propietarios', .1, .62, 'q+9 a+6', 'a-4', 'Música solo hasta las once.', 'Los propietarios viven en Miami.', 'v']], no: 'q-8 a-7' }],
    decisiones: [
      { id: 'cc_verano', turno: 0, n: 'Antes de la lluvia', t: 'Asumes en enero, justo cuando puede llover en las quebradas. Hay maquinaria para un solo frente.', op: [
        ['Todo a las quebradas', 1.6, .84, 'Z2+9 A+6 h+3', 'Z2+4', 'El agua baja por donde debe.', 'Queda una quebrada sin limpiar.', 'e2'],
        ['Defensas en el río', 1.4, .78, 'Z1+7 A+4', 'Z1+3', 'El Rímac pasa sin tocar las casas.', 'El río se lleva veinte metros de gaviones.', 'e1'],
        ['Rezar y hacer simulacros', .1, .45, 'h+3 A+3', 'A-9', 'Hay un verano seco.', 'El primer huaico llega un martes.', 'x']] },
      { id: 'cc_clubes', n: 'Los clubes campestres', t: 'Los clubes traen gente cada domingo y usan mucha agua. Casi no contratan vecinos.', op: [
        ['Convenio de empleo y agua', .1, .68, 'A+7 i+.1 h+3', 'A-2', 'La mitad del personal ya es de aquí.', 'Contratan a tres jardineros.', 'p v'],
        ['Tasa por visitante', 0, .58, 'i+.24', 'c-6', 'Cada domingo entra dinero para los parques.', 'Los clubes contratan al mejor abogado.', 'h'],
        ['Promocionarlos juntos', .6, .74, 'i+.12 A+3', 'A-1', 'El eslogan del sol vuelve a funcionar.', 'Sale nublado en la foto.', 'e2']] }, D('ferias'), D('titulos')] });

  nuevo('lurigancho', { alias: 'Lurigancho (Chosica)', t: 'Chosica, Huachipa y Jicamarca en un solo distrito. Cada verano se mira al cerro con miedo.', escala: 1.2,
    obras: [O('dique', 'chosica', 'pedregal', 'piedola', 'california', 'huampani'), O('defensa', 'chosica', 'carapongo', 'huachipa'), O('asfalto', 'jicamarca', 'cajamarquilla', 'carapongo', 'huachipa')],
    problemas: [T('huaico', 'pedregal', 'piedola', 'chosica', 'california', 'huampani'), T('invasion', 'jicamarca', 'cajamarquilla', 'huachipa'), T('agua', 'jicamarca', 'cajamarquilla'), T('polvo', 'jicamarca', 'cajamarquilla', 'carapongo'), T('humo', 'cajamarquilla', 'huachipa', 'carapongo'),
      { id: 'lu_dique', dim: 2, n: 'Un dique partido', sitio: 'via', zonas: ['pedregal', 'chosica', 'piedola'], t: 'Los diques sobre {lugar} están llenos de piedras del último verano y uno tiene una grieta.', op: [
        ['Reparar y vaciar los diques', 1.2, .87, 'q+18 a+11 h+3', 'q+7', 'La quebrada vuelve a tener freno.', 'Vacían dos de cuatro.', 'e'],
        ['Pedir maquinaria al ministerio', 0, .5, 'q+12 a+6', 'a-7', 'Llega antes de la primera lluvia.', 'Llega después.', 'p h']], no: 'q-13 a-11' }],
    decisiones: [
      { id: 'lu_verano', turno: 0, n: 'El verano no espera', t: 'La Defensoría pidió mantenimiento urgente de las quebradas y casi todo el dinero para desastres quedó sin gastar.', op: [
        ['Emergencia y maquinaria desde el primer día', 1.9, .84, 'Z2+10 A+7 h+3', 'Z2+4', 'Limpias once quebradas en un mes.', 'Los permisos tardan más que la lluvia.', 'e2'],
        ['Alarmas y brigadas en cada quebrada', .7, .78, 'Z0+5 A+5 h+5', 'A+1', 'Suena la sirena y todos saben qué hacer.', 'La sirena suena por un gato.', 'v'],
        ['Mudar a las familias del cauce', 1, .46, 'h+9 A+4', 'A-9', 'Cuarenta familias aceptan.', 'Nadie acepta irse sin saber a dónde.', 'v h']] },
      { id: 'lu_jicamarca', n: 'Jicamarca no espera pistas', t: 'Los anexos crecen más rápido que cualquier plano y compran agua a precio de gaseosa.', op: [
        ['Plano, vías y reservas para colegios', 1.6, .76, 'Z2+8 h+6 A+4', 'Z2+3', 'Por fin se sabe dónde va la avenida.', 'La avenida ya tiene casas.', 'e2'],
        ['Tanques y surtidores municipales', 1.4, .84, 'Z1+9 A+7', 'Z1+4', 'El balde baja de precio.', 'Los aguateros rompen un surtidor.', 'e1'],
        ['Decir que es zona en disputa', 0, .5, 'c+4', 'A-10 h-6', 'Nadie insiste.', 'Bloquean la autopista con cilindros.', 'v']] }, D('titulos'), D('limites')] });

  nuevo('cieneguilla', { t: 'Valle verde con restaurantes de domingo y laderas que se llenan de lotes.', sin: ['mercado', 'extorsion'], escala: .5,
    obras: [O('defensa', 'tambo', 'toledo', 'rioseco'), O('asfalto', 'collanac', 'chavez', 'portal'), O('tanques', 'chavez', 'collanac', 'portal')],
    problemas: [T('huaico', 'tambo', 'portal', 'rioseco', 'toledo'), T('agua', 'chavez', 'collanac', 'portal'), T('invasion', 'chavez', 'collanac', 'portal'), T('polvo', 'chavez', 'collanac', 'portal'), T('rio', 'tambo', 'toledo', 'rioseco'),
      { id: 'ci_domingo', dim: 1, n: 'Lunes de basura', sitio: 'via', zonas: ['tambo', 'toledo'], t: 'Los restaurantes de {lugar} atienden a miles el domingo y las bolsas quedan junto al río.', op: [
        ['Recojo especial de domingo', .5, .86, 'q+15 a+6', 'q+5', 'El lunes no se nota que hubo gente.', 'El camión llega con el tráfico de salida.', 's'],
        ['Que los restaurantes separen y paguen', 0, .64, 'q+11 $+.4', 'a-3', 'Compiten por el sello verde.', 'Tres lo cumplen y veinte lo prometen.', 'h']], no: 'q-9 a-5' }],
    decisiones: [
      { id: 'ci_valle', turno: 0, n: 'El valle o los lotes', t: 'Cada mes una chacra se vuelve condominio. Los restaurantes temen quedarse sin paisaje.', op: [
        ['Proteger el valle en el plano', .6, .7, 'h+7 A+5 Z3+3', 'c-7', 'Las chacras se quedan.', 'Los dueños de terrenos no te saludan más.', 'p h'],
        ['Condominios que paguen agua y vías', 0, .66, 'i+.24 Z2+4', 'A-6', 'Financian el desagüe del pueblo.', 'Hacen su vía y le ponen tranquera.', 'e2'],
        ['Autorizar todo', 0, .5, '$+3 c+4', 'A-9 r+12 h-5', 'Entra dinero como nunca.', 'El pozo se seca en verano.', 'l']] },
      { id: 'ci_manchay', n: 'La carretera del domingo', t: 'Una sola pista trae a los visitantes y se cierra con cualquier derrumbe.', op: [
        ['Ensanchar los tramos críticos', 1.9, .8, 'Z2+9 A+5 i+.06', 'Z2+4', 'El almuerzo ya no se enfría en el camino.', 'La obra dura justo la temporada alta.', 'e2'],
        ['Bus desde La Molina', .7, .72, 'Z2+5 A+4', 'A-1', 'La gente viene a brindar sin manejar.', 'Pasa cada dos horas.', 'e2'],
        ['Letreros y buena voluntad', .1, .5, 'A+2', 'A-5', 'Alcanza para este año.', 'Un derrumbe deja a cuatro mil personas sin salida.', 'x']] }, D('ferias'), D('titulos')] });

  // ---------- Lima norte ----------
  nuevo('rimac', { t: 'Alamedas virreinales, criollismo y cerros sin luz, a un puente de Palacio de Gobierno.',
    obras: [O('quinta', 'centro', 'perricholi'), O('muro', 'cristobal', 'amancaes', 'castilla'), O('sendero', 'amancaes', 'castilla')],
    problemas: [T('casonas', 'centro', 'perricholi'), T('ladera', 'cristobal', 'amancaes', 'castilla'), T('lomas', 'amancaes', 'castilla'), T('ambulantes', 'centro', 'perricholi'), T('agua', 'amancaes', 'cristobal'),
      { id: 'ri_turistas', dim: 0, n: 'Turistas que no cruzan el puente', sitio: 'via', zonas: ['centro', 'cristobal'], t: 'Asaltaron un bus turístico cerca de {lugar} y las agencias borraron el Rímac de su ruta.', op: [
        ['Corredor seguro con policía de turismo', .9, .82, 'q+16 a+6 h+3', 'q+5', 'Vuelven los buses al mirador.', 'El corredor termina a las cinco.', 's'],
        ['Guías del propio barrio', .3, .68, 'q+11 a+8 h+3', 'a-2', 'Nadie toca a quien viene con doña Rosa.', 'Dos guías cobran de más.', 'v']], no: 'q-9 a-5' }],
    decisiones: [
      { id: 'ri_alameda', turno: 0, n: 'La otra mitad del centro histórico', t: 'El Rímac también es patrimonio de la humanidad, pero la plata siempre se queda al otro lado del río.', op: [
        ['Recuperar la Alameda y sus casonas', 2, .78, 'Z3+7 Z0+4 A+6 h+4', 'Z3+3', 'Las familias pasean de noche.', 'Se inaugura con la mitad de faroles.', 'e2'],
        ['Exigir a Lima su parte del fondo', .1, .54, '$+3 A+4', 'A-3', 'Transfieren dinero para tres quintas.', 'Restauran otra casona al otro lado.', 'p h'],
        ['Primero los cerros', 1.8, .82, 'Z2+9 A+6', 'Z2+4', 'Hay escaleras donde había tierra.', 'Las casonas pierden otro balcón.', 'e2']] },
      { id: 'ri_amancaes', n: 'La fiesta de Amancaes', t: 'Quieren recuperar la fiesta criolla de San Juan, en las lomas donde florece la flor amarilla.', op: [
        ['Fiesta pequeña y con guardaparques', .7, .8, 'A+7 h+5 Z3+3', 'A+1', 'Hay guitarra, cajón y ni una flor pisada.', 'Garúa toda la tarde.', 'e2'],
        ['Gran evento con auspicios', 0, .55, '$+2.4 A+3', 'Z3-6 h-5', 'Se llena la pampa.', 'Pisan la ladera que florecía.', 'v'],
        ['Cerrar la loma y estudiarla', .3, .76, 'h+5', 'A-4', 'Encuentran flores que se creían perdidas.', 'Los criollos te sacan una jarana de protesta.', 'h']] }, D('titulos'), D('ollas')] });

  nuevo('independencia', { t: 'Los centros comerciales más llenos de Lima norte, al pie de cerros que aún piden escaleras.', escala: 1.1,
    obras: [O('muro', 'ermitano', 'volante', 'independencia', 'tahuantinsuyo'), O('losa'), O('sendero', 'ermitano', 'volante')],
    problemas: [T('ladera', 'ermitano', 'volante', 'independencia', 'tahuantinsuyo'), T('ambulantes', 'mesaredonda', 'naranjal', 'tahuantinsuyo'), T('lomas', 'ermitano', 'volante'), T('mototaxis', 'tahuantinsuyo', 'ermitano', 'independencia'),
      { id: 'in_terminal', dim: 0, n: 'Alrededor del terminal', sitio: 'via', zonas: ['mesaredonda'], t: 'Viajeros recién llegados son asaltados por falsos taxistas en {lugar}.', op: [
        ['Taxis registrados y módulo de ayuda', .5, .84, 'q+15 a+6 h+3', 'q+5', 'Se sube al auto con placa y foto.', 'Los falsos también consiguen chaleco.', 'e'],
        ['Serenos en los paraderos', .6, .78, 'q+13 a+5', 'q+4', 'Bajan los robos en dos semanas.', 'El turno acaba antes del último bus.', 's']], no: 'q-9 a-6' }],
    decisiones: [
      { id: 'in_malls', turno: 0, n: 'Los malls y los cerros', t: 'Los centros comerciales venden millones y a diez cuadras falta un muro. Los vecinos piden que se note.', op: [
        ['Obras por impuestos en las laderas', .4, .7, 'Z2+9 A+7 h+4', 'A-2', 'Dos empresas pagan muros y losas.', 'Pagan un mural con su logo.', 'p e2'],
        ['Subir arbitrios a los grandes', 0, .56, 'i+.3 A+3', 'c-9', 'Pagan y siguen llenos.', 'Consiguen un amparo.', 'h'],
        ['Que contraten vecinos', .1, .74, 'A+7 h+2', 'A-2', 'La feria laboral da ochocientos empleos.', 'Son empleos de una sola campaña.', 'v']] },
      { id: 'in_teleferico', n: 'El Ermitaño desde arriba', t: 'Un colectivo propone miradores y cable para unir los cerros con la avenida.', op: [
        ['Escaleras mecánicas en un tramo', 2.3, .64, 'Z2+8 A+8 h+4', 'A-3', 'Las abuelas suben sin parar a respirar.', 'Se malogran la primera semana.', 'e2'],
        ['Buses pequeños hasta la última casa', 1.2, .8, 'Z2+7 A+6', 'Z2+3', 'Se acabó la mototaxi de siete soles.', 'Los mototaxistas bloquean la subida.', 'v e2'],
        ['Estudio de factibilidad', .3, .7, 'h+3', 'A-4', 'El estudio sirve para pedir fondos.', 'El estudio recomienda otro estudio.', 'h']] }, D('ollas'), D('serenos')] });

  nuevo('smp', { t: 'Uno de los más poblados: de Caquetá a Chuquitanta, con el río al costado y los cupos encima.', escala: 1.8,
    obras: [O('defensa', 'obrero', 'peru', 'chuquitanta'), O('asfalto', 'chuquitanta', 'naranjal'), O('losa')],
    problemas: [T('ambulantes', 'obrero', 'fiori', 'peru'), T('rio', 'chuquitanta', 'peru', 'obrero'), T('mototaxis', 'chuquitanta', 'naranjal', 'condevilla', 'garagay'), T('polvo', 'chuquitanta'), T('invasion', 'chuquitanta', 'naranjal'),
      { id: 'sm_cupos', dim: 0, n: 'Combis que pagan por pasar', sitio: 'via', zonas: ['peru', 'condevilla', 'fiori', 'garagay'], t: 'Los choferes que cruzan {lugar} pegan un sticker en el parabrisas. Es la señal de que ya pagaron.', op: [
        ['Unidad contra la extorsión con la policía', 1, .72, 'q+18 a+10 h+3', 'q+3 a-3', 'Cae la banda del sticker.', 'Aparece un sticker de otro color.', 'e'],
        ['Cámaras y paraderos vigilados', .9, .82, 'q+13 a+6', 'q+5', 'Los cobradores ya no bajan de la moto.', 'Cobran por billetera digital.', 's']], no: 'q-12 a-9' }],
    decisiones: [
      { id: 'sm_caqueta', turno: 0, n: 'Caquetá', t: 'Mercados, contrabando y una pista que nadie ve. Es la entrada del distrito y el primer titular de cada alcalde.', op: [
        ['Reordenar con las asociaciones', 1.3, .7, 'Z1+9 Z2+4 A+6 h+3', 'Z1+3 A-3', 'Se ve la vereda por primera vez en años.', 'Una asociación se divide en cuatro.', 'v e1'],
        ['Operativo de una semana', 1.2, .58, 'Z1+8 Z0+6 A+2', 'A-8 h-4', 'Decomisan nueve camiones.', 'Hay heridos y todo vuelve el lunes.', 's0'],
        ['Construir un mercado nuevo', 2.5, .72, 'Z1+11 A+7', 'Z1+4', 'Hay techo, baños y extintores.', 'Los puestos del segundo piso no venden.', 'e1']] },
      { id: 'sm_chuquitanta', n: 'Chuquitanta era chacra', t: 'Miles de familias compraron lotes agrícolas sin agua ni desagüe. Quieren que la ciudad llegue.', op: [
        ['Cambio de uso con reservas para parques', .5, .7, 'Z3+5 Z2+4 A+6 h+3', 'A-3', 'Queda espacio para colegio y posta.', 'Las reservas ya estaban vendidas.', 'e2'],
        ['Expediente de agua y desagüe', 1.5, .78, 'Z1+9 A+7', 'Z1+3', 'Sedapal recibe el expediente completo.', 'Lo devuelven con cuarenta observaciones.', 'e1'],
        ['Frenar las ventas', 0, .5, 'h+5', 'A-7', 'Caen dos inmobiliarias fantasma.', 'Venden igual, pero de noche.', 'h p']] }, D('serenos'), D('ollas'), D('titulos')] });

  nuevo('losolivos', { t: 'La clase media de Lima norte: universidades, negocios propios y noches muy largas.', escala: 1.3,
    obras: [O('ciclovia'), O('losa')],
    problemas: [T('ruido', 'palmeras', 'olivar', 'naranjal', 'trebol'), T('arrebatos'), T('mototaxis', 'pro', 'infantas', 'sutep'), T('riego'), T('torres', 'palmeras', 'trebol', 'naranjal'),
      { id: 'ol_negocios', dim: 0, n: 'Granada en la puerta', sitio: 'via', zonas: ['palmeras', 'olivar', 'pro', 'trebol', 'sutep'], t: 'Dejaron un explosivo en una pollería de {lugar} con un número de teléfono.', op: [
        ['Equipo de respuesta con la policía', .9, .74, 'q+17 a+9 h+3', 'q+3 a-3', 'Rastrean la llamada hasta un penal.', 'El número ya no existe.', 'e'],
        ['Red de negocios conectados', .4, .66, 'q+12 a+7', 'a-4', 'Nadie paga y todos avisan.', 'La mitad paga en silencio.', 'v']], no: 'q-12 a-9' }],
    decisiones: [
      { id: 'ol_noche', turno: 0, n: 'El bulevar y sus vecinos', t: 'Las discotecas atraen a jóvenes de toda Lima norte. Hubo tragedias y nadie quiere otra.', op: [
        ['Inspección técnica local por local', .8, .82, 'Z0+8 A+5 h+7', 'Z0+3', 'Reabren solo los que tienen salidas de emergencia.', 'Falta personal para inspeccionarlos todos.', 'e0'],
        ['Zona nocturna con reglas claras', 1.2, .72, 'Z0+7 i+.12 A+4', 'A-3', 'Hay control, taxis y ambulancia.', 'La fiesta se corre fuera de la zona.', 's0 v'],
        ['Cerrar todo a medianoche', 0, .5, 'Z0+6 h+2', 'A-6 i-.06', 'Los vecinos duermen.', 'Aparecen fiestas clandestinas.', 'v']] },
      { id: 'ol_emprende', n: 'Emprendedores de verdad', t: 'Hay miles de negocios familiares que no crecen por falta de crédito y papeles.', op: [
        ['Licencia digital en un día', .8, .78, 'i+.26 A+5', 'A-2', 'Se formalizan dos mil negocios.', 'La página se cae cada lunes.', 'e1'],
        ['Centro de capacitación con universidades', 1, .8, 'A+5 h+4 i+.08', 'A+1', 'Las señoras del mercado venden por redes.', 'Los cursos son en horario de trabajo.', 'e1'],
        ['Feria permanente', .4, .64, 'A+6 $+.8', 'Z2-4', 'Venden más que en Navidad.', 'La feria se come una avenida.', 'v']] }, D('autos'), D('serenos')] });

  nuevo('puentepiedra', { t: 'La puerta norte de Lima: mercados enormes, Panamericana cargada y barrios sin asfalto.', escala: 1.2,
    obras: [O('defensa', 'ensenada', 'laderas', 'shangrila'), O('asfalto', 'laderas', 'zapallal', 'leoncio', 'ensenada', 'shangrila'), O('muro', 'laderas', 'zapallal', 'casuarinas')],
    problemas: [T('rio', 'ensenada', 'laderas', 'shangrila'), T('polvo', 'laderas', 'zapallal', 'leoncio', 'ensenada'), T('ambulantes', 'centro', 'leoncio'), T('mototaxis'), T('agua', 'laderas', 'zapallal', 'ensenada'),
      { id: 'pp_pana', dim: 2, n: 'Cruzar la Panamericana', sitio: 'via', zonas: ['centro', 'shangrila', 'copacabana', 'zapallal'], t: 'Atropellaron a un escolar cerca de {lugar}. El puente peatonal más cercano queda a un kilómetro.', op: [
        ['Puente peatonal con rampas', 1.3, .86, 'q+17 a+11', 'q+7', 'Cruzan coches, abuelos y bicicletas.', 'Las rampas llegan después.', 'e'],
        ['Semáforo y policía escolar', .4, .72, 'q+11 a+7', 'q+3', 'Los camiones frenan en la hora de salida.', 'El semáforo dura un mes en ámbar.', 's']], no: 'q-10 a-10' }],
    decisiones: [
      { id: 'pp_mercado', turno: 0, n: 'El mercado más grande del norte', t: 'El centro es un solo mercado: miles de puestos, una vía de escape y ningún hidrante que funcione.', op: [
        ['Hidrantes y salidas de emergencia', 1.7, .84, 'Z0+8 Z1+4 A+5 h+4', 'Z0+3', 'El simulacro termina en cuatro minutos.', 'Los pasillos se vuelven a llenar.', 'e0'],
        ['Ordenar ambulantes por turnos', .5, .64, 'Z1+7 A+5', 'A-5', 'Se camina por la vereda en las mañanas.', 'Nadie quiere el turno de la noche.', 'v e1'],
        ['Clausurar los puestos peligrosos', .1, .5, 'Z0+7 h+3', 'A-9', 'Se adecúan en quince días.', 'Toman la municipalidad por dos noches.', 'v h']] },
      { id: 'pp_chillon', n: 'El Chillón crece', t: 'La limpieza del río quedó a medias y las asociaciones ribereñas miran el cielo.', op: [
        ['Terminar la limpieza antes de febrero', 1.7, .84, 'Z1+9 A+6', 'Z1+4', 'El agua pasa y nadie se despierta.', 'Falta un kilómetro.', 'e1'],
        ['Mancomunidad con Comas y SMP', .4, .62, 'Z1+6 h+5 A+3', 'A-3', 'Tres distritos comparten maquinaria.', 'Los tres esperan que empiece el otro.', 'p'],
        ['Confiar en el pronóstico', 0, .5, '', 'A-10 Z1-5', 'Llueve poco en la sierra.', 'El río entra a dos asociaciones.', 'x']] }, D('titulos'), D('ollas')] });

  nuevo('carabayllo', { t: 'Chacras, condominios y lomas en el mismo distrito. Crece cada año y la basura crece más rápido.', escala: 1.2,
    obras: [O('asfalto', 'lomas', 'torreblanca', 'progreso', 'raulporras'), O('muro', 'progreso', 'raulporras', 'montecarlo', 'torreblanca'), O('losa')],
    problemas: [T('humo', 'lomas'), T('polvo', 'lomas', 'torreblanca', 'montecarlo'), T('ladera', 'progreso', 'raulporras', 'montecarlo'), T('invasion', 'lomas', 'torreblanca', 'progreso', 'sanpedro'), T('agua', 'lomas', 'progreso', 'torreblanca'), T('mototaxis'),
      { id: 'ca_relleno', dim: 1, n: 'Camiones al relleno', sitio: 'via', zonas: ['lomas', 'villaclub'], t: 'Los camiones de medio Lima pasan por {lugar} rumbo al relleno y van dejando su líquido en la pista.', op: [
        ['Ruta exclusiva y lavado de llantas', 1.1, .85, 'q+17 a+9', 'q+6', 'El olor se queda en el relleno.', 'La ruta se cierra con la primera garúa.', 'e'],
        ['Cobrar peaje ambiental a la empresa', 0, .58, 'q+10 $+1 h+3', 'a-5', 'Pagan la limpieza diaria.', 'Llevan el caso a un arbitraje.', 'h']], no: 'q-11 a-8' }],
    decisiones: [
      { id: 'ca_basura', turno: 0, n: 'Bolsas en cada esquina', t: 'Tienes el relleno al lado y aun así la basura se queda en tus calles. Los vecinos ya no aceptan excusas.', op: [
        ['Flota propia de compactadoras', 2.4, .74, 'Z1+13 A+6 i+.05', 'Z1+5', 'Hay recojo todos los días.', 'Dos camiones viven en el taller.', 'e1'],
        ['Contrato nuevo con metas por zona', 1.6, .76, 'Z1+10 A+4 h+3', 'Z1+4', 'Si no recogen, no cobran.', 'Recogen donde hay cámaras.', 's1'],
        ['Tarifa social en el relleno', .1, .52, 'Z1+4 i+.16', 'A-4', 'Botar te cuesta la mitad.', 'Te ofrecen un descuento del dos por ciento.', 'p h']] },
      { id: 'ca_chacras', n: 'Las últimas chacras', t: 'El valle del Chillón todavía siembra. Los condominios pagan mejor por hectárea.', op: [
        ['Zona agrícola protegida y mercado propio', .9, .74, 'h+7 A+5 Z3+4', 'c-6', 'La lechuga viaja diez cuadras.', 'Un regidor tenía terrenos ahí.', 'p e2'],
        ['Condominios con parques obligatorios', 0, .68, 'i+.24 Z3+3', 'A-5', 'Cada proyecto deja un parque abierto.', 'El parque tiene reja y vigilante.', 'e2'],
        ['Que decida cada dueño', 0, .52, '$+2 c+3', 'h-6 A-5', 'Venden a buen precio.', 'Se seca el canal y con él las demás chacras.', 'v']] }, D('titulos'), D('ollas'), D('reciclaje')] });

  nuevo('ancon', { t: 'Bahía histórica, lomas protegidas y barrios nuevos junto a la carretera que va a Chancay.', escala: .9,
    obras: [O('malecon', 'balneario'), O('asfalto', 'villas', 'pyme', 'cachuy'), O('sendero', 'estela', 'cachuy')],
    problemas: [T('playa', 'balneario', 'sanpedro'), T('agua', 'villas', 'cachuy', 'pyme'), T('invasion', 'villas', 'pyme', 'cachuy', 'sanpedro'), T('polvo', 'villas', 'pyme', 'cachuy'), T('lomas', 'cachuy', 'estela'), T('carga', 'pyme', 'sanpedro', 'estela'),
      { id: 'an_pesca', dim: 1, n: 'Petróleo en la bahía', sitio: 'via', zonas: ['balneario'], t: 'Los pescadores del muelle, cerca de {lugar}, sacan redes manchadas y nadie sabe de qué barco vino.', op: [
        ['Barreras, limpieza y bono a pescadores', 1, .84, 'q+16 a+9 h+4', 'q+6', 'La bahía queda limpia y nadie se queda sin comer.', 'El bono llega cuando ya se podía pescar.', 'e'],
        ['Denunciar y exigir responsables', .1, .6, 'q+9 a+5 h+7', 'a-4', 'La empresa reconoce el derrame.', 'Todos presentan informes limpios.', 'h']], no: 'q-12 a-8' }],
    decisiones: [
      { id: 'an_chancay', turno: 0, n: 'La sombra del puerto de Chancay', t: 'El megapuerto trae almacenes, camiones y compradores de terrenos. Ancón está justo en el camino.', op: [
        ['Plan urbano antes que licencias', .7, .76, 'h+7 A+4 Z2+4', 'c-5', 'Los almacenes van donde no hay casas.', 'El plan se aprueba con seis meses de retraso.', 'e2'],
        ['Atraer almacenes con beneficios', 0, .64, 'i+.32 A+2', 'Z2-5 A-4', 'Contratan a quinientos vecinos.', 'Contratan gente de otro lado.', 'e2'],
        ['Vender terrenos municipales', 0, .5, '$+4 c+3', 'r+16 h-7', 'Entra plata para tres obras.', 'Vendiste barato y alguien lo notó.', 'l']] },
      { id: 'an_parque', n: 'El parque ecológico', t: 'Hay cientos de hectáreas reservadas para un gran parque y cada año alguien quiere otro uso.', op: [
        ['Abrir un primer sector con museo de sitio', 1.7, .78, 'Z3+10 A+6 h+4', 'Z3+4', 'Los colegios llegan en caravana.', 'Falta agua para los árboles.', 'e2'],
        ['Defenderlo con cerco y guardias', 1, .82, 'h+5 Z3+4', 'Z3+1', 'No pierde ni un metro.', 'El cerco amanece con una puerta que nadie hizo.', 's2'],
        ['Ceder una parte para vivienda', 0, .5, 'A+5 $+2', 'h-8 A-4', 'Mil familias tienen techo.', 'La parte crece cada semana.', 'l p']] }, D('verano'), D('titulos')] });

  nuevo('santarosa', { t: 'Balneario pequeño entre Ancón y Ventanilla, con más vecinos cada año y más de un límite en disputa.', sin: ['mercado', 'extorsion'], escala: .5,
    obras: [O('malecon', 'playa'), O('asfalto', 'profam', 'arboleda', 'arboledasur', 'alameda'), O('tanques', 'profam', 'alameda')],
    problemas: [T('playa', 'playa'), T('invasion', 'profam', 'alameda', 'arboledasur'), T('polvo', 'profam', 'arboleda', 'arboledasur'), T('agua', 'profam', 'alameda', 'arboledasur'), T('mototaxis', 'profam', 'arboleda', 'arboledasur'),
      { id: 'sr_auxilio', dim: 0, n: 'Playas sin primeros auxilios', sitio: 'via', zonas: ['playa'], t: 'Un bañista se cortó cerca de {lugar} y lo atendió una vendedora de ceviche.', op: [
        ['Puesto de auxilio y salvavidas', .5, .88, 'q+16 a+8 h+3', 'q+6', 'Hay camilla, sombra y alguien que sabe.', 'El puesto abre solo los domingos.', 's'],
        ['Capacitar a los vendedores', .1, .7, 'q+10 a+6 h+2', 'a-2', 'La señora del ceviche ya tiene diploma.', 'El curso era a la hora del almuerzo.', 'v']], no: 'q-8 a-6' }],
    decisiones: [
      { id: 'sr_limite', turno: 0, n: 'De quién es esta calle', t: 'En los bordes con Ancón y Ventanilla hay familias con dos recibos y ningún servicio.', op: [
        ['Dar servicio y ganarte su domicilio', 1.2, .82, 'A+8 h+4 i+.08', 'A+2', 'Cambian su DNI a Santa Rosa.', 'Agradecen y siguen pagando al otro.', 'e1'],
        ['Mesa con los alcaldes vecinos', .1, .6, 'h+6 A+3', 'A-3', 'Dibujan una sola línea.', 'Cada uno trae su propio mapa.', 'p h'],
        ['Cobrarles primero', 0, .5, '$+1.4', 'A-9', 'Pagan los que quieren regularizarse.', 'Se declaran independientes por un día.', 'v']] },
      { id: 'sr_country', n: 'Las rejas del balneario', t: 'Una asociación cerró con tranquera la calle que baja a la playa.', op: [
        ['Retirar la tranquera', .2, .7, 'A+7 h+6', 'c-6', 'Las familias bajan sin pedir permiso.', 'La vuelven a poner de noche.', 'p h'],
        ['Acceso libre con vigilancia compartida', .7, .82, 'Z0+5 A+5', 'A+1', 'Todos entran y todos cuidan.', 'El vigilante sigue pidiendo DNI.', 's0'],
        ['Dejarla', 0, .55, 'c+4', 'A-8 h-6', 'Nadie presenta queja.', 'Un juez te recuerda de quién son las playas.', 'l']] }, D('verano'), D('titulos')] });

  // ---------- Lima sur ----------
  nuevo('sjm', { t: 'De Ciudad de Dios a Pamplona Alta: comercio en cada esquina y cerros sin agua junto a un muro famoso.', escala: 1.2,
    obras: [O('muro', 'pamplonaalta', 'nazareno', 'pacifico'), O('tanques', 'pamplonaalta', 'nazareno'), O('losa')],
    problemas: [T('agua', 'pamplonaalta', 'nazareno'), T('ladera', 'pamplonaalta', 'nazareno', 'pacifico'), T('ambulantes', 'ciudaddedios', 'zonas'), T('mototaxis'), T('dengue', 'pamplonaalta', 'nazareno', 'panamericanasur', 'pacifico'),
      { id: 'jm_hospital', dim: 2, n: 'La puerta de emergencia', sitio: 'via', zonas: ['zonas', 'pacifico'], t: 'Frente al hospital María Auxiliadora, por {lugar}, las ambulancias hacen cola detrás de los emolienteros.', op: [
        ['Carril libre y zona de espera techada', .8, .85, 'q+16 a+8 h+2', 'q+5', 'La camilla entra sin pedir permiso.', 'El techo llega sin bancas.', 'e'],
        ['Acuerdo con ambulantes y taxistas', .1, .62, 'q+10 a+6', 'a-4', 'Se mueven media cuadra y todos ganan.', 'Dura hasta el fin de semana.', 'v h']], no: 'q-9 a-7' }],
    decisiones: [
      { id: 'jm_muro', turno: 0, n: 'Donde estuvo el muro', t: 'Durante años un muro separó Pamplona Alta de los distritos vecinos. Cayó una parte y falta decidir qué viene después.', op: [
        ['Una vía que una los dos lados', 1.8, .76, 'Z2+8 A+7 h+5', 'Z2+3', 'Se llega al trabajo en veinte minutos.', 'La vía se detiene en el límite.', 'e2'],
        ['Parque y mirador en la línea', 1.3, .82, 'Z3+9 A+5 h+3', 'Z3+4', 'Los niños de ambos lados comparten columpio.', 'Falta quién lo riegue.', 'e2'],
        ['Primero el agua', 1.6, .84, 'Z1+10 A+6', 'Z1+4', 'Tres mil familias dejan de cargar baldes.', 'La bomba no llega a la última manzana.', 'e1']] },
      { id: 'jm_dios', n: 'Ciudad de Dios cumple años', t: 'El primer gran mercado del sur quiere renovarse antes de su aniversario.', op: [
        ['Remodelación con crédito a los puestos', 1.4, .76, 'Z1+8 A+6 i+.08', 'A+1', 'Hay techo nuevo y pasillos anchos.', 'Los que no califican protestan.', 'e1 v'],
        ['Bulevar comercial en la calle', 1.6, .7, 'Z2+7 A+5', 'A-3', 'Se compra sin esquivar combis.', 'Las combis abren otra ruta entre casas.', 'e2'],
        ['Solo la fiesta', .4, .74, 'A+5', 'A-4', 'Hubo torta para mil personas.', 'Recuerdan la fiesta y también la gotera.', 'v']] }, D('ollas'), D('titulos')] });

  nuevo('vmt', { t: 'Lomas verdes en invierno, cerros habitados hasta la cima y uno de los cementerios más grandes del mundo.', escala: 1.2,
    obras: [O('muro', 'sangabriel', 'paraiso', 'virgen', 'nuevaesperanza'), O('sendero', 'paraiso', 'virgen', 'tablada'), O('tanques', 'paraiso', 'virgen', 'sangabriel')],
    problemas: [T('lomas', 'paraiso', 'virgen', 'tablada'), T('ladera', 'sangabriel', 'paraiso', 'virgen', 'nuevaesperanza'), T('agua', 'paraiso', 'virgen', 'sangabriel'), T('humo', 'galvez', 'tablada'), T('mototaxis'),
      { id: 'vm_cementerio', dim: 1, n: 'Agua para los floreros', sitio: 'via', zonas: ['nuevaesperanza', 'virgen'], t: 'En el cementerio, cerca de {lugar}, miles de floreros crían zancudos y hay tumbas sobre el camino.', op: [
        ['Arena húmeda, caminos y limpieza', .7, .86, 'q+16 a+8 h+2', 'q+5', 'Se visita a los abuelos sin picaduras.', 'La arena alcanza hasta el pabellón cuatro.', 'e'],
        ['Campaña con los floristas', .1, .66, 'q+10 a+6', 'a-3', 'Cada ramo sale con su bolsita de arena.', 'Los floristas de afuera no se enteraron.', 'v']], no: 'q-9 a-6' }],
    decisiones: [
      { id: 'vm_lomas', turno: 0, n: 'El verde que dura cuatro meses', t: 'Las Lomas de Paraíso atraen caminantes en invierno y traficantes de terrenos todo el año.', op: [
        ['Área protegida con guías del barrio', 1.3, .78, 'Z3+9 A+5 h+6', 'Z3+4', 'Los domingos suben ochocientas personas.', 'Los guías trabajan sin contrato.', 'e2 v'],
        ['Cable y mirador turístico con Lima', .5, .48, 'A+8 i+.1', 'A-4', 'Entra al plan metropolitano.', 'El cable existe solo en maqueta.', 'p h'],
        ['Reubicar a los que ya invadieron', 1.1, .58, 'Z3+7 h+5', 'A-8', 'Aceptan lotes con agua en otro sector.', 'Las piedras vuelan cuesta abajo.', 'v h']] },
      { id: 'vm_santos', n: 'Primero de noviembre', t: 'Más de un millón de personas visita el cementerio entre música, comida y flores.', op: [
        ['Fiesta ordenada y ruta cultural', 1, .8, 'A+8 h+4 $+.8', 'A+1', 'Sale en la prensa del mundo entero.', 'Faltan baños, como siempre.', 'e1 s0'],
        ['Permisos para vendedores', .2, .68, '$+1.8 A+2', 'Z1-4 A-3', 'Cada quien en su sitio y con recibo.', 'Alguien vendió el mismo sitio dos veces.', 'h'],
        ['Prohibir la música y el alcohol', 0, .45, 'Z0+3 h+2', 'A-9', 'Hay un día de recogimiento.', 'La orquesta entra dentro de un ataúd.', 'v']] }, D('ollas'), D('titulos')] });

  nuevo('pachacamac', { t: 'Valle, chacras y Manchay: un pueblo antiguo con una ciudad nueva encima.', escala: .9,
    obras: [O('asfalto', 'portada', 'manchay', 'retamal', 'collanac'), O('dique', 'manchay', 'retamal', 'collanac', 'picapiedra'), O('sendero', 'quebradaverde', 'manchay')],
    problemas: [T('invasion', 'portada', 'manchay', 'retamal', 'collanac'), T('agua', 'portada', 'manchay', 'retamal', 'collanac'), T('polvo', 'portada', 'manchay', 'retamal', 'collanac'), T('lomas', 'quebradaverde', 'manchay'), T('huaico', 'retamal', 'manchay', 'picapiedra'), T('mototaxis', 'portada', 'manchay', 'pueblo'),
      { id: 'pa_cantera', dim: 2, n: 'Volquetes de cantera', sitio: 'via', zonas: ['picapiedra', 'quebradaverde', 'pueblo'], t: 'Los camiones de las canteras cubren de polvo {lugar} y ya rajaron dos casas de adobe.', op: [
        ['Ruta alterna y riego diario', .9, .85, 'q+16 a+8', 'q+6', 'Se puede volver a tender la ropa.', 'El riego se acaba al mediodía.', 'e'],
        ['Revisar permisos y suspender', .2, .56, 'q+13 a+6 h+5', 'a-4', 'Tres canteras no tenían papeles.', 'Regresan con un permiso provincial.', 'h p']], no: 'q-10 a-7' }],
    decisiones: [
      { id: 'pa_manchay', turno: 0, n: 'Manchay mira de lejos', t: 'La mayoría de vecinos vive en Manchay y la municipalidad está al otro extremo del valle.', op: [
        ['Sede en Manchay con todos los servicios', 1.7, .82, 'A+9 h+4 Z0+3', 'A+3', 'Se saca la partida a la vuelta de la casa.', 'La sede abre tres días por semana.', 'e1'],
        ['Avenida principal completa', 2.2, .8, 'Z2+10 A+6', 'Z2+4', 'El bus llega hasta el último paradero.', 'La berma queda en tierra.', 'e2'],
        ['Sesiones del concejo itinerantes', .1, .7, 'A+5 h+4', 'c-5', 'Los regidores conocen por fin las quebradas.', 'Van dos regidores y se pierden.', 'p']] },
      { id: 'pa_valle', n: 'Vivir del valle', t: 'Hay artesanos, caballos y restaurantes, pero también quien compra chacras para casas de campo.', op: [
        ['Ruta de artesanos y productores', 1, .8, 'i+.18 A+5 Z3+3', 'A+1', 'Los talleres venden sin intermediarios.', 'La ruta pasa por el restaurante de un regidor.', 'e2'],
        ['Tope a las casas de campo', .2, .6, 'h+7 Z3+4', 'c-6 A-2', 'Las acequias siguen corriendo.', 'Los inversionistas se van a Cieneguilla.', 'p h'],
        ['Licencias rápidas', 0, .58, '$+2.4 i+.1', 'Z3-6 h-4', 'Sube la recaudación.', 'Desaparecen veinte hectáreas de maíz.', 'l']] }, D('titulos'), D('ollas'), D('ferias')] });

  nuevo('lurin', { t: 'El último valle verde de la capital, con santuario inca, fábricas nuevas y playas enfrente.', escala: 1,
    obras: [O('defensa', 'pueblo', 'huertos', 'tello'), O('asfalto', 'villaalejandro', 'palmas', 'huertos', 'praderas'), O('malecon', 'pueblo', 'mamacona')],
    problemas: [T('carga', 'praderas', 'pueblo', 'palmas', 'tello'), T('polvo', 'villaalejandro', 'palmas', 'praderas', 'huertos'), T('invasion', 'villaalejandro', 'mamacona', 'praderas'), T('rio', 'pueblo', 'huertos', 'tello'), T('playa', 'pueblo', 'mamacona'), T('mototaxis', 'villaalejandro', 'palmas', 'tello', 'pueblo'),
      { id: 'lr_senal', dim: 0, n: 'Mar bravo sin aviso', sitio: 'via', zonas: ['mamacona', 'pueblo'], t: 'En las playas frente a {lugar} no hay letreros de corriente ni ruta de evacuación. Hubo dos rescates en un día.', op: [
        ['Señales, torres y salvavidas', .6, .87, 'q+16 a+7 h+3', 'q+5', 'La bandera roja se ve desde la carretera.', 'Una torre se queda sin salvavidas.', 's'],
        ['Cerrar la playa peligrosa', 0, .56, 'q+9 h+2', 'a-5', 'La gente se va a la playa de al lado.', 'La gente salta la cinta amarilla.', 'v']], no: 'q-9 a-6' }],
    decisiones: [
      { id: 'lr_valle', turno: 0, n: 'Fábricas o chacras', t: 'Los parques industriales pagan mucho y avanzan sobre el valle. Los agricultores piden una línea que nadie cruce.', op: [
        ['Trazar el límite y hacerlo cumplir', .6, .68, 'h+8 Z3+5 A+4', 'c-7', 'El valle conserva sus acequias.', 'Un almacén aparece al otro lado de la línea.', 'p h'],
        ['Industria con aporte para vías y agua', 0, .72, 'i+.3 Z2+4', 'A-5', 'Cada nave paga su pista.', 'Pagan la pista que ellos usan.', 'e2'],
        ['Dejar que el mercado decida', 0, .5, '$+3', 'A-8 h-6', 'La caja respira dos años.', 'Se vende el último campo de fresas.', 'l']] },
      { id: 'lr_santuario', n: 'El santuario y el museo', t: 'El santuario de Pachacámac y el museo nacional reciben visitantes que casi nunca entran al pueblo.', op: [
        ['Bus y ruta al centro de Lurín', .9, .78, 'i+.18 A+5 h+2', 'A+1', 'Los chicharrones se acaban a las once.', 'El bus pasa cuando el museo cierra.', 'e2'],
        ['Feria de artesanos en la entrada', .4, .72, 'A+6 i+.08', 'A-2', 'Venden textiles hechos aquí.', 'Venden llaveros hechos lejos.', 'v'],
        ['Más control contra las invasiones', .8, .8, 'h+5 Z0+4', 'h+1', 'El muro perimetral queda completo.', 'Encuentran una casa con vista al templo.', 's0']] }, D('titulos'), D('limites'), D('verano')] });

  nuevo('puntahermosa', { t: 'Capital de las olas. Tranquila de abril a noviembre, repleta en verano y con una quebrada que no perdona.', sin: ['mercado', 'extorsion'], escala: .5,
    obras: [O('malecon', 'balneario', 'sumac'), O('dique', 'pampapacta', 'navarra', 'olleros'), O('asfalto', 'pampapacta', 'olleros', 'navarra')],
    problemas: [T('playa', 'balneario', 'sumac'), T('cupos_playa', 'balneario', 'sumac'), T('ruido', 'balneario', 'sumac'), T('polvo', 'pampapacta', 'olleros', 'navarra'), T('invasion', 'pampapacta', 'olleros', 'sumac'), T('agua', 'olleros', 'pampapacta'),
      { id: 'ph_malanche', dim: 2, n: 'La quebrada Malanche', sitio: 'via', zonas: ['navarra', 'pampapacta', 'balneario'], t: 'La canalización sigue incompleta aguas arriba de {lugar}. Todos recuerdan el lodo entrando a las casas.', op: [
        ['Canal provisional antes de febrero', 1.1, .86, 'q+18 a+11', 'q+7', 'El agua tiene por dónde pasar.', 'Falta el último tramo.', 'e'],
        ['Alarma y puntos de reunión', .2, .7, 'q+9 a+7 h+3', 'a-3', 'En ocho minutos todos están arriba.', 'La alarma se confunde con la del panadero.', 'v']], no: 'q-13 a-10' }],
    decisiones: [
      { id: 'ph_puente', turno: 0, n: 'Un puente a medias', t: 'El puente sobre la quebrada quedó inconcluso y el verano ya empezó. Heredas el contrato y el reclamo.', op: [
        ['Terminarlo por emergencia', 1.8, .8, 'Z2+10 A+7', 'Z2+4 r+6', 'Se cruza antes de la primera lluvia.', 'Lo entregan en marzo.', 'e2'],
        ['Puente provisional del Ejército', .3, .6, 'Z2+6 A+5 h+3', 'A-4', 'Lo arman en dos días.', 'El puente está en otra emergencia.', 'p h'],
        ['Investigar el contrato primero', .2, .72, 'h+8 r-8', 'A-6', 'Recuperas parte del dinero.', 'Tienes razón y no tienes puente.', 'h']] },
      { id: 'ph_olas', n: 'Olas protegidas', t: 'Una inmobiliaria quiere un espigón que cambiaría una de las rompientes más conocidas.', op: [
        ['Defender la rompiente', .3, .76, 'h+8 A+6', 'c-5', 'Los tablistas te llevan en hombros.', 'El juicio dura más que tu mandato.', 'h'],
        ['Campeonato internacional', 1, .74, 'i+.14 A+6 $+.6', 'A-2', 'Hoteles llenos en pleno invierno.', 'Llegan todos menos las olas.', 'v'],
        ['Autorizar el espigón', 0, .45, '$+3', 'A-11 h-8 r+8', 'Pagan una fortuna.', 'La ola desaparece y tu nombre queda.', 'l']] }, D('verano'), D('titulos')] });

  nuevo('puntanegra', { t: 'Playa abierta, casas de verano y un desierto enorme que muchos quieren lotizar.', sin: ['mercado', 'extorsion', 'colegio'], escala: .35,
    obras: [O('malecon'), O('asfalto', 'sur', 'santarosa', 'norte')],
    problemas: [T('playa'), T('cupos_playa'), T('invasion', 'norte', 'sur', 'santarosa'), T('polvo', 'sur', 'santarosa', 'norte'), T('agua', 'sur', 'santarosa', 'norte'),
      { id: 'pn_oleaje', dim: 3, n: 'El mar se come el malecón', sitio: 'via', t: 'Un oleaje fuerte socavó la vereda de {lugar} y hay un forado bajo las bancas.', op: [
        ['Enrocado y vereda nueva', 1.1, .87, 'q+17 a+8', 'q+6', 'Aguanta el siguiente oleaje.', 'Las rocas llegan para la mitad.', 'e'],
        ['Cerrar y señalizar', .1, .68, 'q+7 a+2', 'a-5', 'Nadie se accidenta.', 'La cinta se vuela la primera noche.', 's']], no: 'q-10 a-7' }],
    decisiones: [
      { id: 'pn_desierto', turno: 0, n: 'Cien kilómetros cuadrados de arena', t: 'El desierto del distrito tiene varios dueños en papel y ninguno en el terreno. Recibes ofertas desde el primer día.', op: [
        ['Catastro y defensa legal', 1.2, .8, 'h+8 A+4 i+.06', 'h+3', 'Se sabe por fin de quién es cada loma.', 'Aparecen cuatro títulos del mismo lote.', 'e2'],
        ['Parque solar en concesión', .3, .6, 'i+.34 h+3', 'A-2 c-3', 'El sol paga la limpieza todo el año.', 'La empresa pide diez años de gracia.', 'p h'],
        ['Vender por partes', 0, .5, '$+4', 'r+20 h-8', 'La caja se llena.', 'Compró el cuñado de un regidor.', 'l']] },
      { id: 'pn_invierno', n: 'Un pueblo de cuatro meses', t: 'En invierno cierran las tiendas y los jóvenes se van a trabajar a Lima.', op: [
        ['Centro de surf y colegio técnico', 1.3, .78, 'A+7 i+.12 h+3', 'A+1', 'Hay clases, tablas y sueldos en julio.', 'En julio llueve garúa y nadie va.', 'e1'],
        ['Conexión rápida para teletrabajo', .9, .82, 'i+.14 A+4', 'A+1', 'Llegan familias a quedarse.', 'El internet llega hasta la carretera.', 'e2'],
        ['Fiesta de invierno', .3, .6, 'A+5 $+.6', 'A-3', 'Se llena un sábado de agosto.', 'Hay más músicos que público.', 'v']] }, D('verano'), D('limites')] });

  nuevo('sanbartolo', { t: 'Dos bahías pequeñas, casas blancas y poca agua. En invierno se conocen todos.', sin: ['mercado', 'extorsion', 'colegio'], escala: .35,
    obras: [O('malecon', 'norte', 'sur'), O('asfalto', 'sanjose', 'ampliacion')],
    problemas: [T('playa', 'norte', 'sur'), T('cupos_playa', 'norte', 'sur'), T('agua', 'sanjose', 'ampliacion'), T('polvo', 'sanjose', 'ampliacion'), T('invasion', 'ampliacion', 'sanjose'), T('ruido', 'norte', 'sur'),
      { id: 'ba_planta', dim: 1, n: 'Un olor desde la planta', sitio: 'via', zonas: ['ampliacion', 'sanjose'], t: 'La planta de aguas residuales falla y el viento lleva el olor hasta {lugar}.', op: [
        ['Exigir la reparación con monitoreo público', .4, .7, 'q+15 a+9 h+4', 'a-3', 'Cambian los equipos y publican los datos.', 'Dicen que el olor es del mar.', 'h'],
        ['Barrera de árboles regada con esa agua', .8, .84, 'q+13 z3+8 a+6', 'q+5', 'El desierto tiene su primer bosque.', 'Los árboles tardan más que el olor.', 'e']], no: 'q-10 a-7' }],
    decisiones: [
      { id: 'ba_agua', turno: 0, n: 'Agua por horas', t: 'En verano el agua llega dos horas al día y los edificios nuevos llenan primero sus tanques.', op: [
        ['Desaladora con cooperación externa', 1.5, .56, 'Z1+12 A+8 h+4', 'A-3', 'Sale agua del caño a mediodía.', 'El expediente se queda en Lima.', 'p e1'],
        ['Reservorio y turnos justos', 1.2, .84, 'Z1+9 A+5', 'Z1+4', 'Cada calle sabe su horario.', 'Un edificio tiene llave propia.', 'e1'],
        ['Parar los edificios nuevos', 0, .6, 'A+6 h+4 i-.05', 'c-6', 'La bahía conserva su altura.', 'Las constructoras amenazan con juicio.', 'h p']] },
      { id: 'ba_bahia', n: 'La plataforma de la bahía', t: 'Quieren ampliar las terrazas de cemento sobre las rocas de la Playa Sur.', op: [
        ['Restaurar y dejar rocas libres', 1, .82, 'Z3+8 A+4 h+4', 'Z3+3', 'Vuelven los erizos y los bañistas.', 'La marea se lleva la primera baranda.', 'e2'],
        ['Ampliarlas para más visitantes', .8, .66, 'i+.14 A+2', 'A-6 h-4', 'Entra el doble de sombrillas.', 'Los vecinos la llaman la cancha de fulbito.', 'v'],
        ['Consulta a los residentes de todo el año', .1, .74, 'A+5 h+4', 'A-2', 'Vota hasta el que solo viene en enero.', 'Votan cuarenta y dos personas.', 'v']] }, D('verano'), D('titulos')] });

  nuevo('santamaria', { t: 'El distrito más pequeño en vecinos: un balneario que se llena tres meses y se vacía nueve.', sin: ['mercado', 'extorsion', 'colegio', 'losa', 'desague'], escala: .3,
    obras: [O('malecon', 'playa', 'norte', 'sur'), O('asfalto', 'pueblo', 'sur')],
    problemas: [T('playa'), T('vereda', 'playa', 'norte', 'pueblo'), T('cupos_playa'), T('agua', 'pueblo', 'sur'),
      { id: 'sm_sombrillas', dim: 0, n: 'Playa pública, sombrilla privada', sitio: 'via', t: 'En la playa junto a {lugar} pusieron cuerdas y le pidieron a una familia que se retire.', op: [
        ['Quitar las cuerdas y poner letreros', .1, .74, 'q+14 a+4 h+6', 'a-5 h+2', 'Todos encuentran sitio en la arena.', 'Las cuerdas vuelven el sábado.', 'h'],
        ['Más baños y accesos para todos', .7, .86, 'q+13 a+6 h+4', 'q+5', 'Bajan familias de todo el sur.', 'Un acceso termina en una reja.', 'e']], no: 'q-7 h-5' },
      { id: 'sm_reparto', dim: 2, n: 'La pista se hunde', sitio: 'via', t: 'Los camiones de mudanza y piscinas quebraron {lugar} justo antes de Año Nuevo.', op: [
        ['Rehacer el tramo con concreto', .9, .88, 'q+16 a+7', 'q+6', 'Aguanta mudanzas y feriados.', 'Queda lista en marzo.', 'e'],
        ['Cobrar permiso a los camiones', 0, .64, 'q+9 $+.5', 'a-4', 'Pagan el parchado.', 'Entran de madrugada.', 'h']], no: 'q-8 a-6' }],
    decisiones: [
      { id: 'sm_todoano', turno: 0, n: 'Los que viven todo el año', t: 'Jardineros, guardianes y sus familias son casi los únicos vecinos en invierno y nadie les pregunta nada.', op: [
        ['Posta, escuela y bus permanentes', 1.5, .82, 'A+7 h+7 Z0+3', 'A+3', 'Ya no viajan dos horas por una vacuna.', 'La enfermera va los martes.', 'e1'],
        ['Presidirán el comité vecinal', 0, .72, 'A+5 h+6', 'c-6', 'Proponen arreglos que nadie había visto.', 'Los veraneantes convocan a otro comité.', 'p'],
        ['Priorizar la temporada', .8, .7, 'i+.16 A+2', 'A-5 h-4', 'El verano sale perfecto.', 'En abril el distrito parece abandonado.', 's1']] },
      { id: 'sm_yates', n: 'Una marina para yates', t: 'Un grupo ofrece construir una marina y pagar arbitrios por adelantado.', op: [
        ['Muelle público y pequeño', 1.2, .78, 'Z3+6 A+5 h+4', 'A+1', 'Pescadores y niños lo usan todo el año.', 'El mar se lleva un pilote.', 'e2'],
        ['Aceptar la marina', 0, .52, '$+4', 'A-7 h-6 r+8', 'Hay dinero para tres veranos.', 'La playa pierde treinta metros de arena.', 'l'],
        ['Decir que no', 0, .82, 'h+5', 'c-6', 'La bahía queda como está.', 'Dos regidores ya tenían su amarradero.', 'p']] }, D('verano'), D('reciclaje')] });

  nuevo('pucusana', { t: 'Caleta de pescadores, lanchas de colores y barrios nuevos en el desierto. El último distrito al sur.', sin: ['extorsion', 'mercado', 'colegio'], escala: .4,
    obras: [O('malecon', 'puerto', 'naplo'), O('asfalto', 'marchan', 'planicie'), O('tanques', 'marchan', 'planicie')],
    problemas: [T('playa', 'puerto', 'naplo'), T('agua', 'marchan', 'planicie'), T('polvo', 'marchan', 'planicie'), T('invasion', 'marchan', 'planicie'), T('carga', 'planicie', 'marchan'),
      { id: 'pu_muelle', dim: 1, n: 'Restos en el muelle', sitio: 'via', zonas: ['puerto'], t: 'Las vísceras de pescado terminan en el agua frente a {lugar}. Llegan los lobos, los pelícanos y el mal olor.', op: [
        ['Cámara de residuos y hielo', .8, .87, 'q+17 a+9', 'q+6', 'Los restos se vuelven harina y hay hielo de sobra.', 'La cámara se malogra en Semana Santa.', 'e'],
        ['Turnos de limpieza con los pescadores', .1, .68, 'q+11 a+7 h+2', 'a-3', 'El gremio multa a los suyos.', 'La lancha del presidente es la primera en fallar.', 'v']], no: 'q-9 a-7' }],
    decisiones: [
      { id: 'pu_pesca', turno: 0, n: 'La caleta primero', t: 'La pesca baja, el turismo sube y los dos usan el mismo muelle.', op: [
        ['Muelle ampliado con espacios para ambos', 1.8, .78, 'Z1+6 A+7 i+.1 h+3', 'A+2', 'Se descarga de madrugada y se pasea de día.', 'Se atrasa y los dos reclaman.', 'e1 v'],
        ['Paseos en bote formales', .4, .76, 'i+.16 A+4', 'A-2', 'Hay chalecos, tarifas y turnos.', 'Hay chalecos para la mitad.', 'e0'],
        ['Que mande el turismo', 0, .5, 'i+.22', 'A-10 h-5', 'Los restaurantes se llenan.', 'Las lanchas cierran la bahía.', 'v']] },
      { id: 'pu_industria', n: 'Fábricas en el kilómetro 57', t: 'Varias empresas quieren instalarse en la pampa y ofrecen empleo.', op: [
        ['Zona industrial con reglas de agua y aire', .8, .74, 'i+.28 A+5 h+3', 'A-1', 'Trescientos vecinos trabajan a diez minutos.', 'Las reglas se publican después de las fábricas.', 'e2'],
        ['Centro de formación antes de firmar', 1, .8, 'A+6 h+5 i+.08', 'A+1', 'Los puestos buenos quedan en casa.', 'Las clases empiezan sin máquinas.', 'e1'],
        ['Firmar ya', 0, .55, '$+2.6 i+.12', 'A-6 r+10', 'Llega el adelanto.', 'La letra chica incluye el agua del pueblo.', 'l']] }, D('verano'), D('titulos')] });

  g.DISTRITOS.push(...nuevos);
})(globalThis);
