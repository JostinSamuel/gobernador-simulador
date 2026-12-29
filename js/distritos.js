// Los distritos que se pueden gobernar. Lo que comparten está en COMUN; lo propio de cada uno, en su bloque.
// El mapa de cada distrito está en datos/<fuente>.json y se genera con herramientas/armar.py.
// El formato de problemas, obras, decisiones y efectos se explica al inicio de contenido.js.
(function (g) {
  const COMUN = {
    id: 'distrito', inicio: [2027, 1], anios: 4, consejo: 'Concejo',
    temas: ['Seguridad', 'Limpieza', 'Pistas', 'Parques'], iconos: ['escudo', 'bolsa', 'pista', 'arbol'],
    planes: [['Serenazgo', [0]], ['Limpieza pública', [1]], ['Mantenimiento', [2, 3]]],
    obras: [
      { id: 'pista', n: 'Rehacer pista y veredas', dim: 2, c: 2.7, d: 20, sitio: 'via' },
      { id: 'parque', n: 'Renovar parque', dim: 3, c: 1.8, d: 20, sitio: 'parque' },
      { id: 'camaras', n: 'Cámaras y puesto de serenazgo', dim: 0, c: 2, d: 18, sitio: 'via' },
      { id: 'contenedores', n: 'Contenedores soterrados', dim: 1, c: 1.6, d: 18, sitio: 'mercado' }
    ],
    // Accidentes al azar: aparecen en una avenida mientras gobiernas, no cuentan como agenda y atenderlos es opcional
    accidentes: [
      { id: 'choque', n: 'Choque en la avenida', t: 'Dos autos chocaron en {lugar}. Hay un herido y el tránsito está detenido.', op: [
        ['Ambulancia, grúa y serenos', .3, .9, 'q+3 a+6', 'a+2', 'El herido llega a tiempo y la vía se libera.', 'La grúa demora, pero el herido está estable.'],
        ['Semáforo y reductores para que no se repita', .9, .85, 'q+10 a+8 h+1', 'q+4', 'El cruce deja de salir en las noticias.', 'Instalan los reductores y falta el semáforo.'],
        ['Avisar a la policía y esperar', 0, .5, 'a+1', 'a-5', 'Llegan rápido.', 'Los vecinos sacan al herido en un taxi.']], no: 'q-2 a-4' },
      { id: 'moto', moto: true, n: 'Una moto por los suelos', t: 'Un auto embistió a un mototaxi en {lugar}. El chofer se queja de la pierna.', op: [
        ['Paramédicos municipales', .25, .9, 'a+6 z0+2', 'a+1', 'Lo atienden en ocho minutos.', 'Llegan cuando ya lo cargaban los vecinos.'],
        ['Cruce peatonal elevado', .8, .88, 'q+9 a+7', 'q+4', 'Los autos bajan la velocidad.', 'La pintura se borra al mes.'],
        ['Avisar a la policía y esperar', 0, .5, 'a+1', 'a-5', 'Llegan rápido.', 'Nadie llega en una hora.']], no: 'q-2 a-4' },
      { id: 'luz_roja', n: 'Se pasó la luz roja', t: 'Un auto cruzó en rojo y chocó en {lugar}. El conductor quiere irse.', op: [
        ['Serenos con cámara en mano', .15, .75, 'z0+4 a+6 h+1', 'a-2', 'Se queda, paga y todo queda grabado.', 'Se escapa por una calle lateral.'],
        ['Cámaras de infracción en el cruce', .9, .84, 'q+8 z0+4 a+5', 'q+3', 'Nadie vuelve a cruzar en rojo.', 'Las cámaras graban, pero borroso.'],
        ['Avisar a la policía y esperar', 0, .5, 'a+1', 'a-4', 'Un patrullero estaba cerca.', 'Se arreglan a gritos.']], no: 'q-2 a-3' }
    ],
    problemas: [
      { id: 'basura', dim: 1, n: 'Basura acumulada', sitio: 'via', t: 'Montículos de más de una semana en {lugar}. De madrugada los queman.', op: [
        ['Alquilar camiones y limpiar ya', 1, .9, 'q+16 a+7', 'q+6', 'La avenida amanece limpia.', 'Limpian solo la mitad: faltaron camiones.'],
        ['Faena con vecinos y dirigentes', .2, .6, 'q+11 a+9', 'a-4', 'Doscientos vecinos salieron con escoba.', 'Llegaron doce personas y un megáfono.'],
        ['Multar a quien bota desmonte', .1, .45, 'q+9 h+2 $+.4', 'a-5', 'Caen tres camiones informales.', 'Nadie identifica a los infractores.']], no: 'q-9 a-7' },
      { id: 'mercado', dim: 1, n: 'Desorden en el mercado', sitio: 'mercado', t: 'Ambulantes y residuos bloquean la entrada de {lugar}.', op: [
        ['Reubicar con acuerdo', .7, .7, 'q+12 a+8 h+2', 'a-3 q+3', 'Los comerciantes firman y cumplen.', 'La mitad regresa a la semana.'],
        ['Operativo de desalojo', .3, .55, 'q+13 a+2', 'a-10 h-3', 'La vereda queda libre.', 'Hay enfrentamientos y sale en todos los noticieros.']], no: 'q-7 a-4' },
      { id: 'huecos', dim: 2, n: 'Pista llena de huecos', sitio: 'via', t: 'Las combis hacen zigzag en {lugar} y ya hubo un choque.', op: [
        ['Bacheo con buen asfalto', 1.1, .88, 'q+15 a+7', 'q+6', 'La pista aguanta la hora punta.', 'La garúa retrasa el trabajo.'],
        ['Parche rápido', .3, .5, 'q+8 a+4', 'a-6 h-2', 'Aguanta, por ahora.', 'El parche se abre en dos semanas.']], no: 'q-8 a-6' },
      { id: 'desague', dim: 2, n: 'Desagüe colapsado', sitio: 'via', t: 'Aguas servidas en {lugar}. La red es de Sedapal, pero los vecinos te reclaman a ti.', op: [
        ['Exigir a Sedapal con los vecinos', .1, .55, 'q+12 a+10 h+3', 'a-4', 'Sedapal manda cuadrilla el mismo día.', 'Te piden una mesa de partes virtual.'],
        ['Bombear con equipo municipal', .8, .85, 'q+10 a+7', 'q+3', 'Se seca antes del anochecer.', 'La bomba se malogra a mitad.']], no: 'q-7 a-7' },
      { id: 'robos', dim: 0, n: 'Ola de robos', sitio: 'via', t: 'Motos sin placa asaltan paraderos en {lugar}.', op: [
        ['Patrullaje mixto con la PNP', .9, .78, 'q+15 a+8', 'q+4 a-2', 'Cae la banda en diez días.', 'La comisaría no tiene patrulleros libres.'],
        ['Organizar juntas vecinales', .2, .6, 'q+10 a+7', 'a-3', 'Silbatos, chat y rondas: funciona.', 'Nadie quiere salir de noche.']], no: 'q-9 a-7' },
      { id: 'extorsion', dim: 0, n: 'Extorsión a negocios', sitio: 'mercado', t: 'Bodegueros cerca de {lugar} reciben amenazas y cierran temprano.', op: [
        ['Línea reservada y apoyo a la fiscalía', .8, .62, 'q+17 a+9 h+3', 'q-3 a-3', 'Hay cinco detenidos y los negocios reabren.', 'Los denunciantes se echan para atrás.'],
        ['Más cámaras e iluminación', 1.2, .8, 'q+12 a+5', 'q+4', 'Los cobradores dejan de aparecer.', 'Se mudan dos cuadras.']], no: 'q-10 a-8' },
      { id: 'losa', dim: 3, n: 'Parque abandonado', sitio: 'parque', t: 'En {lugar} no hay luz ni grass y de noche nadie pasa.', op: [
        ['Luz, riego y juegos nuevos', .9, .9, 'q+15 a+8', 'q+7', 'Vuelven los niños y las pichangas.', 'Se robaron parte del cableado.'],
        ['Que lo adopte un club del barrio', .1, .58, 'q+11 a+7', 'a-3', 'El club lo cuida mejor que nadie.', 'Dos clubes se pelean por la llave.']], no: 'q-7 a-4' },
      { id: 'colegio', dim: 0, n: 'Salida de colegio insegura', sitio: 'colegio', t: 'Padres de {lugar} piden cruce y vigilancia.', op: [
        ['Cruce elevado y sereno fijo', .7, .92, 'q+11 z2+5 a+8', 'q+5', 'La salida es otra cosa.', 'El sereno rota a la semana.'],
        ['Brigada de padres con chalecos', .1, .65, 'q+7 a+6', 'a-3', 'Se turnan y lo cumplen.', 'Se cansan en un mes.']], no: 'q-5 a-6' }
    ],
    decisiones: [
      { id: 'gerentes', n: 'Dos jefaturas vacantes', t: 'Varios regidores piden esos puestos para su gente.', op: [
        ['Concurso por méritos', 0, .75, 'h+5 i+.1 c-10', 'c-16', 'Entran buenos perfiles y se nota.', 'El concejo te lo cobra en cada sesión.'],
        ['Repartir las dos jefaturas', 0, .8, 'c+16 h-4', 'c+6 h-8 r+8', 'Tienes mayoría cómoda.', 'Un jefe resulta sin título.'],
        ['Mitad y mitad', 0, .85, 'c+6', 'c-3 h-3', 'Nadie feliz, todos tranquilos.', 'Los dos bandos se quejan.']] },
      { id: 'arbitrios', n: 'Arbitrios impagos', t: 'Más de la mitad de los vecinos debe arbitrios y falta plata para operar.', op: [
        ['Amnistía de intereses', 0, .82, '$+2.2 A+2', '$+.8', 'Hay colas para pagar.', 'Pagan pocos: esperan la próxima amnistía.'],
        ['Cobranza a grandes deudores', .2, .6, '$+3 h+4', 'c-8', 'Pagan tres empresas morosas.', 'Contratan abogados y un regidor los defiende.'],
        ['Subir la tasa', 0, .5, 'i+.3 A-6', 'A-12 c-6', 'Duele, pero entra plata fija.', 'El concejo la tumba y quedas mal.']] },
      { id: 'constructora', n: 'Una oferta incómoda', t: 'Una constructora ofrece "apoyar" tu futuro político si ajustas las bases de una licitación.', op: [
        ['Denunciarlo', 0, .7, 'h+10 A+4', 'h+4 c-8', 'La denuncia te da autoridad.', 'La denuncia se archiva y ganas enemigos.'],
        ['Aceptar', 0, .55, '$+4 r+26', '$+2 r+40 h-10', 'La plata llega sin recibo.', 'Había una grabación.'],
        ['Hacerte el que no escuchó', 0, .8, '', 'r+10', 'El tema muere ahí.', 'Otro funcionario sí aceptó.']] },
      { id: 'contraloria', n: 'Visita de la Contraloría', t: 'Auditores piden los expedientes de tus compras.', op: [
        ['Abrir todos los archivos', 0, .85, 'r-20 h+4', 'r+4', 'Cierran con recomendaciones menores.', 'Encuentran un papel mal foliado.'],
        ['Contratar un estudio de abogados', .8, .75, 'r-14', 'r+6', 'Todo queda sustentado.', 'Los abogados cobran y no convencen.'],
        ['Demorar la entrega', 0, .4, 'r-6', 'r+20 h-6', 'Se les acaba el plazo.', 'Lo anotan como obstrucción.']] },
      { id: 'pistas_huelga', n: 'Paro de recicladores y obreros', t: 'Trabajadores de limpieza reclaman dos meses de pago atrasado.', op: [
        ['Pagar todo ahora', 1.6, .95, 'Z1+6 A+4 h+3', 'Z1+2', 'Vuelven al trabajo esa noche.', 'Pagas, pero falta un grupo.'],
        ['Negociar en partes', .8, .6, 'Z1+3', 'Z1-8 A-5', 'Aceptan el cronograma.', 'Paran una semana.'],
        ['Reemplazarlos', .6, .4, 'Z1+4', 'Z1-10 A-8 h-5', 'El reemplazo funciona.', 'Bloquean la planta de transferencia.']] },
      { id: 'prestamo', n: 'Préstamo para obras', t: 'Un banco ofrece adelantarte ingresos.', op: [
        ['Tomarlo', 0, .9, '$+6 i-.22', '$+4 i-.25', 'Tienes liquidez inmediata.', 'La letra chica muerde.'],
        ['Pedir fondos al Gobierno', .3, .45, '$+5 h+2', 'c-3', 'Aprueban tu expediente.', 'Observan tu expediente.'],
        ['Vivir con lo que hay', 0, 1, 'h+2', '', 'Austero, pero sin deudas.', '']] },
      { id: 'radio', n: 'Entrevista en vivo', t: 'La conductora pregunta por el barrio que peor te califica: {zona}.', op: [
        ['Reconocer el atraso y dar fecha', 0, .75, 'A+4 h+4 a+6', 'a-4', 'Suena honesto.', 'Te recuerdan otra fecha incumplida.'],
        ['Mostrar solo logros', 0, .55, 'A+6', 'A-6 h-5', 'Sales bien parado.', 'Llaman vecinos en vivo a desmentirte.'],
        ['Culpar a la gestión anterior', 0, .4, 'A+4', 'A-5 h-3', 'Todavía cuela.', '"Ya lleva tiempo en el cargo, alcalde".']] }
    ]
  };
  // Une lo común con lo propio. `sin` quita problemas comunes que no van con el distrito. Lo propio lleva `local` y sale más seguido.
  function distrito({ sin = [], obras = [], problemas = [], decisiones = [], ...d }) {
    const loc = a => a.map(x => ({ ...x, local: true }));
    return { ...COMUN, cargo: 'Alcalde de ' + d.corto, ...d, obras: [...COMUN.obras, ...obras], problemas: [...loc(problemas), ...COMUN.problemas.filter(p => !sin.includes(p.id))], decisiones: [...loc(decisiones), ...COMUN.decisiones] };
  }

  const chorrillos = distrito({
    fuente: 'chorrillos', regidores: 13, corto: 'Chorrillos', escala: 1, t: 'Playas, pantanos y laderas. Recibes el distrito en emergencia por la basura.',
    zonas: [
      { id: 'centro', n: 'Centro y Malecón', pop: 44, q: [46, 38, 52, 50], prio: 1 },
      { id: 'matellini', n: 'Matellini', pop: 52, q: [50, 42, 50, 52], prio: 0 },
      { id: 'sangenaro', n: 'San Genaro', pop: 46, q: [34, 24, 30, 28], prio: 1 },
      { id: 'cedros', n: 'Los Cedros', pop: 24, q: [52, 44, 50, 50], prio: 3 },
      { id: 'navidad', n: 'Sarita Colonia', pop: 38, q: [36, 30, 38, 36], prio: 0 },
      { id: 'huertos', n: 'Los Huertos', pop: 16, q: [58, 50, 46, 44], prio: 2 },
      { id: 'delicias', n: 'Delicias de Villa', pop: 42, q: [36, 30, 34, 34], prio: 2 },
      { id: 'pumacahua', n: 'Mateo Pumacahua', pop: 34, q: [32, 30, 36, 38], prio: 0 },
      { id: 'brisas', n: 'Las Brisas', pop: 30, q: [38, 32, 32, 30], prio: 2 },
      { id: 'encantada', n: 'La Encantada y Pantanos', pop: 14, q: [62, 54, 56, 56], prio: 3 }
    ],
    obras: [{ id: 'muro', n: 'Muro de contención y escaleras', dim: 2, c: 0.8, d: 11, sitio: 'via', zonas: ['sangenaro', 'pumacahua', 'delicias'] }],
    problemas: [
      { id: 'playa', dim: 1, n: 'Verano desbordado', sitio: 'playa', zonas: ['centro', 'encantada'], t: 'Miles de bañistas dejan toneladas de residuos en {lugar}.', op: [
        ['Brigadas, tachos y horario', .9, .85, 'q+14 a+7 h+2', 'q+5', 'La playa cierra limpia cada noche.', 'Los tachos no se dan abasto.'],
        ['Cobrar estacionamiento ordenado', .3, .6, 'q+8 $+1.2', 'a-6', 'Se paga la limpieza sola.', 'Aparecen cobradores falsos.']], no: 'q-9 a-5' },
      { id: 'pantanos', dim: 3, n: 'Relleno en los Pantanos', sitio: 'parque', zonas: ['encantada', 'huertos'], t: 'De noche entran volquetes con desmonte al borde de los Pantanos de Villa.', op: [
        ['Cerrar accesos y denunciar', .6, .75, 'q+15 a+6 h+5', 'q+3 h+1', 'Decomisan cuatro volquetes.', 'Cambian de ruta y siguen.'],
        ['Vigilancia con voluntarios', .2, .55, 'q+9 a+6 h+3', 'a-2', 'Los observadores de aves no duermen.', 'La zona es muy grande para tan pocos.']], no: 'q-11 h-3' },
      { id: 'ladera', dim: 2, n: 'Ladera inestable', sitio: 'via', zonas: ['sangenaro', 'pumacahua'], t: 'Tras un temblor caen piedras sobre {lugar}.', op: [
        ['Muro de emergencia', .9, .9, 'q+15 a+10', 'q+6 a+2', 'Las familias duermen tranquilas.', 'Alcanza solo para un tramo.'],
        ['Reubicar a las familias en riesgo', .5, .55, 'q+8 a+6 h+3', 'a-8', 'Aceptan un terreno seguro.', 'Se niegan a dejar su casa.']], no: 'q-9 a-9' }
    ],
    decisiones: [
      { id: 'contrato', turno: 0, n: 'El contrato de la basura', t: 'Recibes el distrito en emergencia por residuos y sin empresa de recojo. ¿Cómo empiezas?', op: [
        ['Empresa de emergencia, sin concurso', 1.8, .8, 'Z1+14 A+6 r+14', 'Z1+5 r+18', 'En diez días hay camiones en todas las rutas.', 'Cobran completo y recogen a medias.'],
        ['Concurso exprés con observadores', 1.4, .68, 'Z1+11 A+4 h+5', 'Z1+2 A-5', 'Entra una empresa seria.', 'Un postor impugna y todo se demora.'],
        ['Servicio municipal propio', 2.6, .6, 'Z1+13 A+6 i+.08', 'Z1+4 $-.6', 'Camiones propios y choferes contratados.', 'Los camiones usados se malogran.']] },
      { id: 'agua_dulce', n: 'Verano en Agua Dulce', t: 'La playa más concurrida de Lima necesita orden antes de enero.', op: [
        ['Aforo y cierre nocturno', .5, .65, 'Z1+4 h+4 A+2', 'A-6', 'Familias contentas, playa limpia.', 'La gente salta las rejas.'],
        ['Festival gastronómico', 1, .7, '$+2 A+6', 'Z1-5 $-.5', 'Los pescadores venden todo.', 'Colapsa el tránsito del malecón.'],
        ['Dejarlo como siempre', 0, .5, '', 'A-5 Z1-4', 'Pasa sin novedades.', 'Pasa con muchas novedades.']] },
      { id: 'pescadores', n: 'El muelle de los pescadores', t: 'Los pescadores artesanales piden mejorar el muelle. Una cadena quiere poner restaurantes.', op: [
        ['Mejorar el muelle con ellos', 1.6, .8, 'A+7 h+5', 'A+2', 'El 29 de junio lo estrenan en procesión.', 'Se atrasa y abre a medias.'],
        ['Concesión a la cadena', 0, .55, 'i+.25 A-3', 'A-10 h-5', 'Paga puntual.', 'Bloquean el malecón tres días.'],
        ['Proyecto mixto', .8, .6, 'i+.12 A+5', 'A-3', 'Conviven ceviche y caleta.', 'No se ponen de acuerdo.']] },
      { id: 'inmobiliaria', n: 'Edificios junto a los Pantanos', t: 'Una inmobiliaria pide cambiar la zonificación cerca del refugio de vida silvestre.', op: [
        ['Rechazarla', 0, .85, 'h+7 A+2', 'c-8 h+4', 'Los vecinos te respaldan.', 'Un sector del concejo se molesta.'],
        ['Aprobar con condiciones', 0, .5, '$+3 c+4', 'h-9 r+12 A-5', 'Cumplen con áreas verdes.', 'Construyen sin respetar nada.'],
        ['Consulta vecinal', .4, .72, 'h+5 A+5', 'A-3', 'Gana la conservación con claridad.', 'Vota poca gente.']] }
    ]
  });

  const sjl = distrito({
    fuente: 'sjl', regidores: 15, corto: 'San Juan de Lurigancho', escala: 1.8, t: 'El distrito más poblado del país: extorsión, cerros sin agua y escaleras por construir.',
    zonas: [
      { id: 'zarate', n: 'Zárate y Caja de Agua', pop: 120, q: [40, 42, 46, 46], prio: 0 },
      { id: 'campoy', n: 'Campoy y Mangomarca', pop: 95, q: [44, 38, 42, 42], prio: 1 },
      { id: 'flores', n: 'Las Flores', pop: 135, q: [36, 40, 44, 42], prio: 0 },
      { id: 'hilarion', n: 'San Hilarión y Ganímedes', pop: 125, q: [36, 38, 42, 40], prio: 0 },
      { id: 'caceres', n: 'Mariscal Cáceres', pop: 120, q: [34, 36, 38, 38], prio: 0 },
      { id: 'cantogrande', n: 'Canto Grande', pop: 130, q: [34, 36, 40, 38], prio: 1 },
      { id: 'huascar', n: 'Huáscar y Bayóvar', pop: 120, q: [32, 32, 36, 36], prio: 0 },
      { id: 'motupe', n: 'Cruz de Motupe', pop: 130, q: [34, 32, 28, 32], prio: 2 },
      { id: 'mariategui', n: 'José Carlos Mariátegui', pop: 140, q: [32, 30, 26, 30], prio: 2 },
      { id: 'jicamarca', n: 'Jicamarca', pop: 60, q: [36, 28, 24, 28], prio: 2 }
    ],
    puntos: {
      estacion: { zarate: [['Estación Caja de Agua', [-77.0113, -12.0279]], ['Estación Pirámide del Sol', [-77.0025, -12.0179]], ['Estación Los Jardines', [-77.0053, -12.0072]]], cantogrande: [['Estación San Carlos', [-77.0069, -11.9851]], ['Estación San Martín', [-76.999, -11.9743]]], huascar: [['Estación Santa Rosa', [-76.9935, -11.968]], ['Estación Bayóvar', [-76.9874, -11.9591]]] },
      huaca: { campoy: [['Fortaleza de Campoy', [-76.9759, -12.0181]], ['Huacas de Mangomarca', [-76.9826, -12.0156]]] },
      rio: { zarate: [['Malecón Checa', [-77.0114, -12.0312]]] },
      penal: { caceres: [['Penal de Lurigancho', [-76.9967, -11.9922]]] }
    },
    obras: [
      { id: 'escaleras', n: 'Escaleras y muros en el cerro', dim: 2, c: .8, d: 12, sitio: 'via', zonas: ['motupe', 'mariategui', 'jicamarca', 'caceres', 'huascar'] },
      { id: 'centro_monitoreo', n: 'Central de monitoreo contra extorsión', dim: 0, c: 2.9, d: 25, sitio: 'via', zonas: ['zarate', 'flores', 'cantogrande', 'huascar'] }
    ],
    problemas: [
      { id: 'cupos_bus', dim: 0, n: 'Cobro de cupos a buses', sitio: 'estacion', t: 'Los choferes que paran junto a {lugar} pagan cupo para que no les disparen. Hoy apagaron los motores.', op: [
        ['Botón de pánico y serenos en paraderos', 1, .74, 'q+16 a+9', 'q+4 a-2', 'Los buses vuelven a salir de noche.', 'El botón suena, pero nadie llega a tiempo.'],
        ['Mesa con la policía y las empresas', .2, .58, 'q+11 a+7 h+3', 'a-5', 'Acuerdan rutas vigiladas y denuncias reservadas.', 'Los choferes no confían y siguen parados.']], no: 'q-11 a-9' },
      { id: 'agua_cerro', dim: 1, n: 'Barrio sin agua', sitio: 'via', zonas: ['motupe', 'mariategui', 'jicamarca'], t: 'En la parte alta de {lugar} el camión cisterna pasa cuando quiere y cobra lo que quiere.', op: [
        ['Cisternas municipales con horario', .9, .85, 'q+14 a+11', 'q+5 a+2', 'Cada familia sabe qué día llena sus tachos.', 'Un camión se malogra y el turno se pierde.'],
        ['Llevar el reclamo a Sedapal y al ministerio', .1, .5, 'q+10 a+9 h+4', 'a-5', 'Ponen fecha al proyecto de redes.', 'Te responden que está en estudio.']], no: 'q-8 a-9' },
      { id: 'escalera_rota', dim: 2, n: 'Escalera a punto de caer', sitio: 'via', zonas: ['motupe', 'mariategui', 'jicamarca', 'caceres'], t: 'Los niños de la zona alta de {lugar} bajan al colegio por una escalera rajada.', op: [
        ['Reconstruirla con baranda', .7, .9, 'q+15 a+10', 'q+7', 'Ahora suben con las bolsas del mercado sin miedo.', 'Falta la baranda del último tramo.'],
        ['Poner el cemento y que el barrio la haga', .2, .64, 'q+10 a+9', 'a-3', 'En tres domingos queda lista.', 'El cemento se moja antes de la faena.']], no: 'q-9 a-9' },
      { id: 'malecon', dim: 1, n: 'Desmonte junto al Rímac', sitio: 'rio', t: 'Volquetes botan desmonte en {lugar} y el cauce se angosta.', op: [
        ['Retirarlo con maquinaria', 1, .86, 'q+15 a+7', 'q+6', 'El río vuelve a tener orilla.', 'Limpias medio kilómetro y se acaba el alquiler.'],
        ['Cámaras y multas a volquetes', .4, .58, 'q+10 h+3 $+.5', 'a-3', 'Caen los que venían cada noche.', 'Tapan la placa con barro.']], no: 'q-9 a-4' },
      { id: 'huaca', dim: 3, n: 'Invaden una huaca', sitio: 'huaca', t: 'Amanecen esteras y lotes marcados en {lugar}.', op: [
        ['Recuperarla y abrir un circuito', .8, .72, 'q+15 a+6 h+5', 'q+4 a-3', 'Los colegios ya piden visita.', 'Los invasores regresan por el otro lado.'],
        ['Vigilancia con vecinos y estudiantes', .1, .58, 'q+9 a+6 h+3', 'a-3', 'El barrio la adopta.', 'De noche nadie se queda.']], no: 'q-10 h-3' },
      { id: 'penal', dim: 0, n: 'Llamadas desde el penal', sitio: 'penal', t: 'Los negocios vecinos denuncian que las amenazas salen de {lugar}.', op: [
        ['Pedir bloqueo de señal y patrullar afuera', .5, .55, 'q+15 a+8 h+4', 'a-4', 'Las llamadas bajan en una semana.', 'El penal no depende de ti y lo sabes.'],
        ['Ordenar los paraderos y la venta en la puerta', .3, .72, 'q+9 a+5', 'q+2', 'Los días de visita ya no son un caos.', 'Se mudan a la otra cuadra.']], no: 'q-9 a-6' }
    ],
    decisiones: [
      { id: 'emergencia', turno: 0, n: 'Un distrito que paga cupo', t: 'Es el distrito de Lima con más denuncias por extorsión: más de mil en 2025. Tu primera decisión marca el tono.', op: [
        ['Unidad municipal de apoyo a denunciantes', 1.6, .72, 'Z0+12 A+5 h+5', 'Z0+4 A-3', 'Por primera vez los bodegueros denuncian.', 'Se filtra un nombre y todos se callan.'],
        ['Duplicar serenos y motos', 2.4, .8, 'Z0+13 A+6 i-.05', 'Z0+5', 'Se siente la presencia en las avenidas.', 'Hay motos, pero faltan radios.'],
        ['Exigir estado de emergencia', 0, .5, 'Z0+8 A+6', 'A-6', 'Llegan refuerzos por sesenta días.', 'Llegan para la foto y se van.']] },
      { id: 'agua_jicamarca', n: 'Agua para las partes altas', t: 'Miles de familias en los cerros esperan red de agua. El proyecto no es municipal, pero necesita que alguien lo empuje.', op: [
        ['Pagar el expediente técnico', 2, .75, 'A+8 h+7 Z1+4', 'A-3', 'Con el expediente listo, ya no hay excusa.', 'Lo observan y vuelve a foja cero.'],
        ['Reservorios y pilones mientras tanto', 1.3, .82, 'A+6 Z1+5', 'A+1', 'No es la red, pero cambia el día a día.', 'Dos reservorios se rajan.'],
        ['Marchar con los dirigentes', 0, .55, 'A+7 h+3', 'c-8 A-3', 'El ministro los recibe.', 'El concejo te acusa de hacer campaña.']] },
      { id: 'traficantes', n: 'Tráfico de terrenos en Jicamarca', t: 'Una mafia vende lotes en quebradas y pide que les pongas nomenclatura y luz.', op: [
        ['Denunciar y declarar zona de riesgo', .4, .66, 'h+9 A+3', 'A-5 h+3', 'Detienen a dos cabecillas.', 'Los compradores estafados te culpan.'],
        ['Reconocer solo los lotes seguros', .5, .7, 'A+5 h+3 i+.08', 'r+9', 'Un estudio separa lo seguro de lo peligroso.', 'Alguien cambió el plano.'],
        ['Firmar las constancias', 0, .5, '$+2.5 A+4 r+18', 'r+32 h-10', 'Votos y plata, por ahora.', 'Un huaico deja todo al descubierto.']] },
      { id: 'proceres', n: 'La avenida bajo el tren', t: 'La Línea 1 pasa por encima de la avenida Próceres. Debajo hay basura, comercio y bermas tomadas.', op: [
        ['Alameda con luz y ciclovía', 2.4, .74, 'Z3+9 Z2+4 A+6', 'Z3+3', 'De noche hay familias donde había basura.', 'La mitad queda cercada por meses.'],
        ['Módulos para ambulantes formales', .8, .65, 'i+.18 A+4', 'A-4', 'Pagan su derecho y cuidan el espacio.', 'Los módulos terminan subarrendados.'],
        ['Solo limpieza y rejas', .5, .8, 'Z1+5', 'A-2', 'Queda ordenado, aunque triste.', 'Las rejas desaparecen.']] },
      { id: 'division', n: 'Dividir el distrito', t: 'Vecinos del norte piden crear su propio distrito porque sienten que nada llega hasta arriba.', op: [
        ['Subalcaldía con presupuesto propio', 1.4, .76, 'A+8 c+4', 'A-2', 'Los trámites se hacen sin bajar a Zárate.', 'Abre la oficina, pero sin personal.'],
        ['Apoyar el pedido', 0, .5, 'A+7 h+3 c-6', 'c-14', 'Te ven como alguien que no cuida su silla.', 'El concejo te da la espalda.'],
        ['Rechazarlo', 0, .5, 'c+6', 'A-8', 'El tema se enfría.', 'Bloquean la avenida Wiesse.']] }
    ]
  });

  const miraflores = distrito({
    fuente: 'miraflores', regidores: 11, corto: 'Miraflores', escala: 1.5, t: 'Turismo, acantilados y vecinos exigentes. Aquí se pelea por los edificios, el ruido y los parques.',
    sin: ['basura', 'huecos', 'desague', 'losa', 'extorsion'],
    zonas: [
      { id: 'santacruz', n: 'Santa Cruz', pop: 20, q: [44, 46, 44, 46], prio: 3 },
      { id: 'america', n: 'Pucllana', pop: 14, q: [44, 46, 40, 40], prio: 2 },
      { id: 'barboncito', n: 'Barboncito', pop: 9, q: [38, 42, 38, 32], prio: 0 },
      { id: 'kennedy', n: 'Centro y Parque Kennedy', pop: 16, q: [36, 38, 42, 44], prio: 0 },
      { id: 'larco', n: 'Larco y malecones', pop: 15, q: [42, 40, 44, 50], prio: 1 },
      { id: 'sanantonio', n: 'San Antonio', pop: 15, q: [44, 46, 42, 42], prio: 2 },
      { id: 'aurora', n: 'La Aurora', pop: 13, q: [42, 46, 42, 38], prio: 0 },
      { id: 'benavides', n: 'Benavides', pop: 12, q: [40, 42, 38, 36], prio: 3 }
    ],
    puntos: {
      noche: { kennedy: [['Calle de las Pizzas', [-77.0314, -12.1217]], ['Parque Kennedy', [-77.0296, -12.1206]]], larco: [['Larcomar', [-77.0305, -12.132]]] },
      acantilado: { larco: [['Bajada Balta', [-77.0352, -12.1271]], ['Parque del Amor', [-77.0366, -12.126]]] },
      puente: { larco: [['Puente Villena', [-77.0353, -12.1274]]] },
      huaca: { america: [['Parque Pucllana', [-77.0334, -12.1122]]] }
    },
    obras: [
      { id: 'talud', n: 'Mallas y drenaje en el acantilado', dim: 3, c: 2.6, d: 23, sitio: 'acantilado', zonas: ['larco'] },
      { id: 'parque_bolsillo', n: 'Parque de bolsillo en un estacionamiento', dim: 3, c: 1, d: 13, sitio: 'via', zonas: ['barboncito', 'benavides', 'aurora', 'kennedy', 'sanantonio'] },
      { id: 'ciclovia', n: 'Ciclovía y cruces seguros', dim: 2, c: 1.5, d: 16, sitio: 'via' }
    ],
    problemas: [
      { id: 'ruido', dim: 0, n: 'Ruido hasta la madrugada', sitio: 'noche', t: 'Los vecinos de {lugar} no duermen: música, peleas y taxis en doble fila.', op: [
        ['Fiscalización con sonómetro', .5, .75, 'q+13 a+9 $+.4', 'a-4 q+3', 'Tres locales cierran y el resto baja el volumen.', 'Suben el volumen cuando se va el fiscal.'],
        ['Pacto de horarios con los locales', .1, .62, 'q+10 a+6 h+2', 'a-5', 'Cierran a la hora y mantienen a su gente.', 'Dos no firman y arruinan el trato.']], no: 'q-9 a-8' },
      { id: 'altura', dim: 2, n: 'Un edificio más alto de lo permitido', sitio: 'via', zonas: ['santacruz', 'america', 'barboncito', 'benavides', 'aurora'], t: 'Una torre en {lugar} usa la norma de vivienda social para pasarse de pisos. Los vecinos cuelgan carteles.', op: [
        ['Paralizar y llevarlo al juez', .7, .58, 'q+13 a+11 h+5', 'a-3 $-.6', 'El juez te da la razón.', 'La obra sigue con una medida cautelar.'],
        ['Negociar veredas y área verde', 0, .7, 'q+9 z3+6 a+3', 'a-7', 'La torre se queda, pero deja una plazuela.', 'La plazuela termina siendo estacionamiento.']], no: 'q-7 a-9' },
      { id: 'talud', dim: 3, n: 'Fuego y piedras en el acantilado', sitio: 'acantilado', t: 'Un incendio dejó suelto el talud junto a {lugar}. Abajo pasan los autos de la Costa Verde.', op: [
        ['Cerrar, estabilizar y replantar', 1.2, .87, 'q+17 a+8 h+3', 'q+7', 'La ladera queda firme y con riego.', 'Alcanza para el tramo más peligroso.'],
        ['Mallas y vigilancia', .4, .62, 'q+9 a+4', 'a-5', 'No cae una sola piedra más.', 'Una malla cede de madrugada.']], no: 'q-11 a-7' },
      { id: 'puente', dim: 0, n: 'Un puente a oscuras', sitio: 'puente', t: 'Se apagaron las luces de {lugar} y los vecinos piden vigilancia permanente.', op: [
        ['Luces, cámaras y un puesto con orientadores', .8, .9, 'q+15 a+8 h+3', 'q+6', 'El puente vuelve a ser un paseo seguro.', 'Las luces llegan, el puesto todavía no.'],
        ['Reclamar a la empresa eléctrica', 0, .5, 'q+8 a+4', 'a-6', 'Lo arreglan en dos días.', 'Te dicen que el cableado es municipal.']], no: 'q-9 a-6' },
      { id: 'vereda', dim: 2, n: 'Veredas para tropezar', sitio: 'via', t: 'Raíces y losetas sueltas en {lugar}. Una vecina de ochenta años se rompió la cadera.', op: [
        ['Rehacer las veredas y salvar los árboles', 1, .88, 'q+15 a+8', 'q+6', 'Las sillas de ruedas pasan sin ayuda.', 'La obra avanza más lento de lo prometido.'],
        ['Resane rápido de losetas', .3, .6, 'q+7 a+3', 'a-4', 'Resuelve lo urgente.', 'En un mes se levantan de nuevo.']], no: 'q-7 a-6' },
      { id: 'turistas', dim: 0, n: 'Robos a turistas', sitio: 'noche', t: 'Arrebatan celulares en {lugar} y los videos dan la vuelta al mundo.', op: [
        ['Serenos en bicicleta y policía de turismo', .8, .8, 'q+14 a+6 h+3', 'q+4', 'Los arrebatos bajan a la mitad.', 'Los ladrones se mudan dos cuadras.'],
        ['Botón de auxilio en hoteles y tiendas', .4, .62, 'q+10 a+4', 'a-3', 'Llegan en tres minutos.', 'Hay más falsas alarmas que robos.']], no: 'q-9 a-5' },
      { id: 'palomas', dim: 1, n: 'Bolsas de basura en hora punta', sitio: 'via', t: 'Restaurantes y edificios sacan bolsas a cualquier hora en {lugar}.', op: [
        ['Recojo nocturno para locales', .6, .85, 'q+14 a+6', 'q+5', 'La avenida amanece despejada.', 'El camión llega tarde dos noches.'],
        ['Multas con foto', .1, .6, 'q+10 $+.6', 'a-5', 'Basta una semana de multas.', 'Los multados arman un grupo en tu contra.']], no: 'q-8 a-5' },
      { id: 'sinparque', dim: 3, n: 'Cuadras sin un solo parque', sitio: 'via', zonas: ['barboncito', 'benavides', 'aurora', 'kennedy'], t: 'Los niños de {lugar} caminan más de diez minutos para encontrar un columpio.', op: [
        ['Comprar un terreno pequeño', 1.4, .82, 'q+18 a+9', 'q+5', 'Donde había una cochera hay un jardín.', 'El dueño sube el precio a último minuto.'],
        ['Calle cerrada los domingos', .1, .7, 'q+9 a+6', 'a-4', 'Hay bicicletas, ajedrez y yoga.', 'Reclaman los que no pueden sacar su auto.']], no: 'q-6 a-5' }
    ],
    decisiones: [
      { id: 'torres', turno: 0, n: 'Las torres de la discordia', t: 'La ley de vivienda de interés social permite edificios más altos que tu plano urbano. Los vecinos exigen una postura desde el primer día.', op: [
        ['Pelear la norma en tribunales', 1.2, .6, 'A+9 h+6', '$-1 A-3', 'Suspenden las licencias en disputa.', 'El proceso se alarga y las grúas siguen.'],
        ['Aceptarlas con parques y veredas a cambio', 0, .7, 'Z3+7 i+.15 A-1', 'A-7', 'Cada torre financia espacio público.', 'Cumplen lo mínimo y a destiempo.'],
        ['Dejar que decida Lima', 0, .45, 'c+4', 'A-9 h-4', 'El problema se va a otra mesa.', 'Los vecinos lo llaman lavarse las manos.']] },
      { id: 'nochevieja', n: 'Año Nuevo en el malecón', t: 'Miles de personas quieren recibir el año frente al mar y los hoteles venden paquetes.', op: [
        ['Fiesta oficial con aforo', 1, .74, '$+2 A+5 h+3', 'A-6 Z1-4', 'Todo termina a la hora y sin heridos.', 'La multitud desborda las vallas.'],
        ['Cerrar los malecones', .4, .7, 'A+3 Z0+4', 'A-5 h-3', 'Los vecinos duermen tranquilos.', 'La fiesta se arma igual en las calles.'],
        ['Que cada quien celebre', 0, .4, '', 'Z1-7 A-6', 'Una noche tranquila, de milagro.', 'Amanecen toneladas de basura.']] },
      { id: 'flotante', n: 'Los que vienen y se van', t: 'Cada día llegan cientos de miles de personas a trabajar o pasear. Usan todo, pero los arbitrios los pagan los vecinos.', op: [
        ['Parquímetros inteligentes', .8, .68, 'i+.3 A-2', 'A-8', 'Pagan los autos y se liberan espacios.', 'Fallan la primera semana y se vuelven un chiste.'],
        ['Aporte voluntario de hoteles', 0, .6, 'i+.16 h+4', 'c-4', 'Los hoteles firman a cambio de seguridad.', 'Firman tres de cuarenta.'],
        ['Pedir más fondos a Lima', 0, .35, '$+3', 'A-2', 'Te transfieren una partida.', 'Te recuerdan que hay distritos más pobres.']] },
      { id: 'larco_peatonal', n: 'Larco sin autos', t: 'Un proyecto propone hacer peatonal parte de la avenida Larco.', op: [
        ['Prueba de tres meses', .7, .7, 'Z3+5 Z2+4 A+5 h+3', 'A-5', 'Los comercios venden más y piden que se quede.', 'El tránsito revienta en las paralelas.'],
        ['Hacerlo permanente de una vez', 2.4, .5, 'Z3+11 A+8 h+6', 'A-11 c-6', 'Es la foto más compartida de Lima.', 'Los comerciantes te llevan al juzgado.'],
        ['Archivarlo', 0, .85, 'c+3', 'h-4', 'Nadie se queja.', 'Los colectivos ciclistas no lo olvidan.']] },
      { id: 'gatos', n: 'Los gatos del Parque Kennedy', t: 'Unos los alimentan, otros piden que se los lleven. Todos te etiquetan.', op: [
        ['Esterilización y adopción', .5, .84, 'A+5 h+3', 'A+1', 'Cien gatos estrenan casa.', 'Abandonan más gatos al enterarse.'],
        ['Reubicarlos', .3, .4, 'A+2', 'A-9 h-4', 'Nadie lo nota.', 'Hay vigilia con velas en la puerta de la municipalidad.'],
        ['No meterte', 0, .7, '', 'A-3', 'Los gatos siguen reinando.', 'Se pelean dos grupos y te culpan a ti.']] }
    ]
  });

  const ves = distrito({
    fuente: 'ves', regidores: 13, corto: 'Villa El Salvador', escala: 1, t: 'Ciudad autogestionaria: manzanas, grupos y dirigentes. Recibes barrios golpeados por un colapso del desagüe.',
    sin: ['desague'],
    zonas: [
      { id: 'sector1', n: 'Sector 1', pop: 55, q: [40, 38, 42, 42], prio: 0 },
      { id: 'sector2', n: 'Sector 2', pop: 60, q: [40, 38, 44, 44], prio: 0 },
      { id: 'sector3', n: 'Sector 3', pop: 52, q: [38, 36, 40, 40], prio: 1 },
      { id: 'sector6', n: 'Sector 6', pop: 48, q: [38, 36, 38, 38], prio: 2 },
      { id: 'industrial', n: 'Parque Industrial', pop: 14, q: [36, 36, 42, 36], prio: 0 },
      { id: 'hoyada', n: 'La Hoyada', pop: 22, q: [36, 34, 36, 34], prio: 0 },
      { id: 'pachacamac', n: 'Pachacámac', pop: 58, q: [44, 42, 46, 44], prio: 3 },
      { id: 'sector10', n: 'Oasis y Brisas', pop: 42, q: [36, 30, 30, 30], prio: 2 },
      { id: 'lomo', n: 'Lomo de Corvina', pop: 40, q: [32, 26, 24, 26], prio: 2 },
      { id: 'venecia', n: 'Agropecuaria y Villa del Mar', pop: 32, q: [38, 34, 32, 32], prio: 2 }
    ],
    puntos: {
      taller: { industrial: [['Parque Industrial', [-76.9374, -12.1982]]] },
      estacion: { industrial: [['Estación Parque Industrial', [-76.9393, -12.198]]], pachacamac: [['Estación Villa El Salvador', [-76.9271, -12.2221]]] },
      costa: { lomo: [['Playa Venecia', [-76.975, -12.2297]]] },
      hospital: { sector3: [['Hospital de Emergencias', [-76.9343, -12.2329]]], hoyada: [['Hospital Uldarico Rocca', [-76.9318, -12.2116]]] }
    },
    obras: [
      { id: 'talud', n: 'Muros y escaleras en la arena', dim: 2, c: .8, d: 12, sitio: 'via', zonas: ['lomo', 'sector10', 'sector6'] },
      { id: 'hidrantes', n: 'Hidrantes y vías para bomberos', dim: 0, c: 1.7, d: 18, sitio: 'taller', zonas: ['industrial'] },
      { id: 'arboles', n: 'Bosque barrial con riego tratado', dim: 3, c: 1.1, d: 14, sitio: 'parque' }
    ],
    problemas: [
      { id: 'aniego', dim: 1, n: 'Aniego de aguas servidas', sitio: 'via', t: 'El desagüe rebalsa otra vez en {lugar}. Desde el colapso de 2026, cada olor extraño asusta al barrio.', op: [
        ['Bombas, cal y brigadas de salud', .8, .86, 'q+15 a+9', 'q+5 a+1', 'Las casas quedan secas y desinfectadas.', 'La bomba no alcanza para dos manzanas.'],
        ['Plantarte en Sedapal con los dirigentes', .1, .56, 'q+12 a+11 h+4', 'a-4', 'Cambian el tramo roto esa semana.', 'Prometen una visita técnica.']], no: 'q-11 a-10' },
      { id: 'taller', dim: 0, n: 'Fuego entre talleres', sitio: 'taller', t: 'Madera, pintura y cables pelados: un taller del {lugar} se quemó anoche y el fuego casi pasa al vecino.', op: [
        ['Inspección con plazo y crédito para cables', .7, .8, 'q+16 a+7 h+3', 'q+5', 'Los carpinteros cambian sus instalaciones.', 'Cumplen solo los talleres grandes.'],
        ['Cerrar los talleres inseguros', .1, .5, 'q+12 h+2', 'a-10', 'Se ordenan en un mes.', 'Cientos de trabajadores marchan contra ti.']], no: 'q-11 a-7' },
      { id: 'corvina', dim: 2, n: 'La duna se mueve', sitio: 'via', zonas: ['lomo'], t: 'Tras un temblor la arena cede bajo varias casas cerca de {lugar}.', op: [
        ['Contención de emergencia', .9, .86, 'q+15 a+9', 'q+6', 'La ladera queda firme por ahora.', 'La arena se come un tramo.'],
        ['Mudar a las familias en mayor riesgo', .6, .58, 'q+10 a+7 h+5', 'a-8', 'Aceptan un terreno seguro con título.', 'Nadie quiere dejar lo que construyó.']], no: 'q-10 a-9' },
      { id: 'sombrillas', dim: 0, n: 'Cupos en la playa', sitio: 'costa', t: 'En {lugar} cobran cupo a quienes alquilan sombrillas y venden comida.', op: [
        ['Puesto de serenazgo y padrón de vendedores', .6, .76, 'q+14 a+7', 'q+4', 'Los vendedores trabajan con carné y sin miedo.', 'El puesto cierra a las seis y los cobradores llegan a las siete.'],
        ['Limpieza y control con las asociaciones', .2, .6, 'q+8 z1+8 a+6', 'a-4', 'Ellos mismos sacan a los cobradores.', 'Una asociación resulta ser de los cobradores.']], no: 'q-9 a-6' },
      { id: 'sin_gas', dim: 1, n: 'Camiones sin combustible', sitio: 'via', t: 'Falta gas natural para los camiones y la basura se junta en {lugar}.', op: [
        ['Alquilar camiones a diésel', 1, .9, 'q+15 a+7', 'q+6', 'El recojo se normaliza en tres días.', 'Llegan la mitad de los que pagaste.'],
        ['Centros de acopio por grupo residencial', .2, .66, 'q+11 a+8 h+3', 'a-4', 'Cada grupo separa y ordena lo suyo.', 'Un grupo bota su basura en el de al lado.']], no: 'q-10 a-8' },
      { id: 'mototaxis', dim: 2, n: 'Mototaxis en guerra', sitio: 'estacion', t: 'Tres asociaciones se pelean el paradero de {lugar} y bloquean la salida del tren.', op: [
        ['Paradero pintado y turnos', .4, .75, 'q+13 a+7', 'q+3', 'Hay fila, tarifa y chaleco.', 'Una asociación rompe la fila el lunes.'],
        ['Retirar a los informales', .2, .5, 'q+12 h+2', 'a-8', 'La salida queda libre.', 'Queman llantas en la avenida.']], no: 'q-8 a-6' }
    ],
    decisiones: [
      { id: 'colector', turno: 0, n: 'Después del colapso', t: 'En septiembre de 2026 un colector reventó, hubo emergencia sanitaria y decenas de familias dejaron sus casas. Asumes con barrios que todavía desconfían.', op: [
        ['Brigada propia de salud y limpieza', 1.7, .82, 'Z1+12 A+6 h+3', 'Z1+5', 'Las familias vuelven a casas desinfectadas.', 'La brigada no llega a las últimas manzanas.'],
        ['Presionar por el cambio total de la red', .3, .56, 'Z1+9 Z2+4 A+7 h+5', 'A-5', 'Firman un cronograma con fechas.', 'El cronograma no tiene presupuesto.'],
        ['Bono de alquiler a las familias afectadas', 1.4, .75, 'A+9 h+4', 'A+1 r+6', 'Pasan los meses difíciles bajo techo.', 'Aparecen nombres que nunca vivieron ahí.']] },
      { id: 'cuaves', n: 'La asamblea de los grupos', t: 'Los dirigentes de los grupos residenciales recuerdan que Villa se construyó en asamblea. Quieren decidir en qué se gasta.', op: [
        ['Presupuesto participativo de verdad', 1.8, .82, 'A+10 h+6 Z3+3', 'A+3', 'Cada grupo elige su obra y la vigila.', 'Las asambleas duran hasta la medianoche.'],
        ['Consultarles sin compromiso', 0, .55, 'A+3', 'A-7', 'Agradecen que escuches.', 'Se dan cuenta de que ya estaba decidido.'],
        ['Mantenerlo en el concejo', 0, .6, 'c+8', 'A-8 h-3', 'Los regidores te respaldan.', 'Te gritan el nombre de sus fundadores.']] },
      { id: 'parque_ind', n: 'El futuro del Parque Industrial', t: 'Los carpinteros compiten con muebles importados. Una cadena ofrece comprar varios lotes.', op: [
        ['Feria permanente y marca propia', 1.3, .74, 'i+.24 A+6 h+4', 'A-1', 'Vienen a comprar desde todo Lima.', 'La feria arranca con la mitad de puestos.'],
        ['Dejar entrar a la cadena', 0, .6, '$+3.5 A-3', 'A-9', 'Entra plata y algunos empleos.', 'Los talleres pequeños cierran.'],
        ['Centro técnico con universidades', .9, .66, 'i+.14 h+6 A+3', 'A-1', 'Salen diseños que se exportan.', 'El convenio se queda en la foto.']] },
      { id: 'panamericana', n: 'La entrada a la Panamericana', t: 'Decenas de miles de vehículos pasan cada día por el ingreso al distrito y nadie quiere cerrar un carril para arreglarlo.', op: [
        ['Obra nocturna por tramos', 1.8, .76, 'Z2+10 A+5', 'Z2+4 A-2', 'En la mañana nadie nota la obra.', 'Se alarga dos meses.'],
        ['Cerrar todo y terminar rápido', 1.4, .55, 'Z2+12 A+3', 'A-9', 'Tres semanas de dolor y se acabó.', 'Tres semanas que se vuelven diez.'],
        ['Pedir que lo haga Lima', 0, .4, 'Z2+7', 'A-5', 'Lima lo incluye en su plan.', 'Lima lo incluye en su lista de espera.']] },
      { id: 'titulos', n: 'Casas sobre la arena', t: 'En Lomo de Corvina piden títulos y servicios. Defensa Civil dice que parte del terreno no aguanta un sismo fuerte.', op: [
        ['Estudio de suelos casa por casa', 1.1, .8, 'h+8 A+4', 'A-3', 'Se sabe quién puede quedarse y quién no.', 'El informe tarda y crece la ansiedad.'],
        ['Entregar constancias a todos', 0, .6, 'A+9 r+10', 'r+24 h-9', 'Es una fiesta en la duna.', 'Una casa se desploma con constancia en mano.'],
        ['Parque ecológico en la zona de riesgo', 1.6, .55, 'Z3+8 h+6', 'A-8', 'La duna se vuelve mirador.', 'Los vecinos creen que quieres botarlos.']] }
    ]
  });

  const comas = distrito({
    fuente: 'comas', regidores: 15, corto: 'Comas', escala: 1.2, t: 'Cerros, río Chillón y dirigentes de vieja escuela. El transporte paga cupo y las laderas piden muros.',
    zonas: [
      { id: 'santaluzmila', n: 'Santa Luzmila', pop: 72, q: [42, 44, 46, 46], prio: 0 },
      { id: 'retablo', n: 'El Retablo', pop: 48, q: [44, 44, 46, 46], prio: 0 },
      { id: 'trapiche', n: 'El Pinar y Trapiche', pop: 38, q: [42, 38, 38, 40], prio: 1 },
      { id: 'pascana', n: 'La Pascana', pop: 44, q: [38, 38, 42, 40], prio: 0 },
      { id: 'milagros', n: 'Comas pueblo y Tahuantinsuyo', pop: 90, q: [36, 34, 34, 36], prio: 2 },
      { id: 'carmenalto', n: 'Carmen Alto', pop: 52, q: [34, 32, 28, 30], prio: 2 },
      { id: 'anonuevo', n: 'Año Nuevo', pop: 56, q: [32, 34, 34, 34], prio: 0 },
      { id: 'collique', n: 'Collique', pop: 50, q: [30, 32, 34, 32], prio: 0 },
      { id: 'colliquealto', n: 'Collique alto', pop: 46, q: [30, 28, 24, 26], prio: 2 },
      { id: 'sanfelipe', n: 'San Felipe y Chillón', pop: 54, q: [42, 36, 38, 40], prio: 1 }
    ],
    puntos: {
      rio: { sanfelipe: [['Malecón Chillón', [-77.0535, -11.8897]]] },
      terminal: { anonuevo: [['Terminal del Metropolitano', [-77.0467, -11.9173]]] },
      hospital: { collique: [['Hospital Sergio Bernales', [-77.0375, -11.9141]]] },
      plaza: { milagros: [['Plaza de Armas de Comas', [-77.0498, -11.9571]]] }
    },
    obras: [
      { id: 'muro', n: 'Muros y escaleras en el cerro', dim: 2, c: .8, d: 12, sitio: 'via', zonas: ['carmenalto', 'colliquealto', 'milagros', 'anonuevo', 'collique'] },
      { id: 'defensa', n: 'Defensa ribereña del Chillón', dim: 1, c: 2.4, d: 23, sitio: 'rio', zonas: ['sanfelipe'] },
      { id: 'losa', n: 'Complejo deportivo techado', dim: 3, c: 2.3, d: 23, sitio: 'parque', zonas: ['anonuevo', 'collique', 'colliquealto', 'carmenalto', 'milagros', 'pascana'] }
    ],
    problemas: [
      { id: 'colectivos', dim: 0, n: 'Colectivos amenazados', sitio: 'via', zonas: ['collique', 'colliquealto', 'anonuevo', 'pascana'], t: 'Balearon un paradero de colectivos en {lugar}. Los choferes dejaron de subir y la gente camina.', op: [
        ['Convoy con serenazgo y policía', .9, .75, 'q+16 a+10', 'q+4 a-3', 'Los autos vuelven a subir escoltados.', 'El convoy dura lo que dura la noticia.'],
        ['Paradero con cámaras y luz', .7, .8, 'q+11 a+6', 'q+4', 'Ya no es un punto ciego.', 'Rompen una cámara la primera noche.']], no: 'q-11 a-9' },
      { id: 'cisterna', dim: 1, n: 'Bloquean las cisternas', sitio: 'via', zonas: ['colliquealto', 'carmenalto', 'sanfelipe'], t: 'Hombres armados no dejan pasar a los camiones de agua hacia {lugar}. Quieren vender la suya.', op: [
        ['Escoltar las cisternas', .7, .76, 'q+14 a+11', 'q+3 a-2', 'El agua llega y los tachos se llenan.', 'Solo hay escolta de día.'],
        ['Instalar tanques comunales', .9, .82, 'q+13 a+8', 'q+5', 'El barrio guarda agua para toda la semana.', 'Un tanque llega sin tapa.']], no: 'q-10 a-10' },
      { id: 'chillon', dim: 1, n: 'El Chillón sin limpiar', sitio: 'rio', t: 'Hay basura y desmonte en el cauce junto al {lugar}. Si crece el río, entra a las casas.', op: [
        ['Descolmatar con maquinaria', 1.1, .86, 'q+17 a+9 h+2', 'q+7', 'El verano pasa sin desborde.', 'La maquinaria se va antes de terminar.'],
        ['Faena y sacos con los vecinos', .2, .58, 'q+9 a+8', 'a-5', 'Forman una cadena de tres cuadras.', 'La crecida se lleva los sacos.']], no: 'q-12 a-8' },
      { id: 'roca', dim: 2, n: 'Rocas sobre las casas', sitio: 'via', zonas: ['carmenalto', 'colliquealto', 'milagros', 'anonuevo'], t: 'Una roca del tamaño de una combi cuelga sobre {lugar}.', op: [
        ['Retirarla con especialistas', .8, .9, 'q+14 a+10', 'q+5', 'La bajan en pedazos y sin sustos.', 'La aseguran, pero sigue ahí.'],
        ['Evacuar y poner mallas', .4, .66, 'q+9 a+5 h+3', 'a-6', 'La malla aguanta el siguiente temblor.', 'Las familias regresan a dormir a su casa.']], no: 'q-10 a-9' },
      { id: 'transbordo', dim: 2, n: 'Caos en el terminal', sitio: 'terminal', t: 'Combis, mototaxis y ambulantes ahogan la salida del {lugar}.', op: [
        ['Paraderos ordenados y cruce seguro', .8, .82, 'q+15 a+8', 'q+5', 'Se cruza sin torear combis.', 'Las combis se paran diez metros más allá.'],
        ['Fiscalizadores en hora punta', .3, .6, 'q+10 a+4', 'a-4', 'La hora punta baja a media hora.', 'Un video muestra a uno recibiendo propina.']], no: 'q-8 a-6' },
      { id: 'hospital', dim: 0, n: 'Miedo en la puerta del hospital', sitio: 'hospital', t: 'Roban a pacientes y familiares que hacen cola de madrugada frente al {lugar}.', op: [
        ['Sereno fijo, luz y techo para la cola', .6, .88, 'q+14 a+9 h+2', 'q+5', 'La espera ya no da miedo.', 'El sereno se queda dormido.'],
        ['Coordinar rondas con la comisaría', .1, .58, 'q+9 a+5', 'a-3', 'Pasa un patrullero cada hora.', 'El patrullero está en el taller.']], no: 'q-8 a-7' }
    ],
    decisiones: [
      { id: 'collique_paga', turno: 0, n: 'Collique ya no quiere pagar', t: 'Transportistas y bodegueros de Collique amenazan con un paro contra la extorsión el día que asumes.', op: [
        ['Ir a la asamblea sin prensa', 0, .7, 'A+7 h+5 Z0+3', 'A-5', 'Te creen porque fuiste a escuchar.', 'Te preguntan por fechas y no las tienes.'],
        ['Base de serenazgo en Collique', 2.1, .8, 'Z0+12 A+5', 'Z0+5', 'La base abre a mitad de la quebrada.', 'Abre sin vehículos que suban la cuesta.'],
        ['Pedir militares en las calles', 0, .48, 'Z0+8 A+4', 'A-7', 'Unas semanas de calma.', 'Llegan tarde y se van temprano.']] },
      { id: 'chillon_parque', n: 'La orilla del Chillón', t: 'La ribera puede ser parque, defensa o negocio.', op: [
        ['Parque ribereño con defensa', 2.6, .72, 'Z3+8 Z1+5 A+6 h+4', 'Z3+3', 'Hay árboles donde había desmonte.', 'El río se lleva el primer tramo.'],
        ['Vender el derecho de extraer piedra', 0, .6, '$+3 h-3', 'r+14 A-5', 'Entra plata y limpian el cauce.', 'Sacan más de lo permitido y la orilla cede.'],
        ['Solo sacos y maquinaria', .8, .78, 'Z1+5 A+2', 'A-4', 'Alcanza para este verano.', 'Alcanza hasta la primera crecida.']] },
      { id: 'alimentadores', n: 'El Metropolitano llegó a medias', t: 'El Metropolitano ya entra a Comas, pero los de los cerros siguen gastando en mototaxi para llegar a la estación.', op: [
        ['Buses que suban a los cerros', 1.6, .7, 'Z2+6 A+9 h+3', 'A-2', 'Bajan al trabajo en un solo pasaje.', 'Los buses no suben las cuestas más duras.'],
        ['Formalizar a los mototaxis', .4, .68, 'i+.12 A+5', 'A-5', 'Tarifa fija, chaleco y seguro.', 'Una asociación bloquea la avenida Túpac Amaru.'],
        ['Reclamarle a Lima', 0, .42, 'A+5', 'A-4', 'Amplían dos rutas.', 'Lima ofrece un estudio.']] },
      { id: 'sinchi', n: 'Un parque para respirar', t: 'El Parque Sinchi Roca es el gran pulmón de Comas, pero lo maneja Lima. Muchos vecinos no pueden pagar la entrada.', op: [
        ['Convenio de ingreso libre para vecinos', .8, .7, 'Z3+7 A+7', 'A-2', 'Los domingos hay familias de toda la quebrada.', 'Lima acepta solo un día al mes.'],
        ['Parques pequeños cerca de cada barrio', 2, .8, 'Z3+9 A+5', 'Z3+4', 'Ya no hace falta tomar un bus para jugar.', 'La mitad queda sin riego.'],
        ['Concesionar un sector para conciertos', 0, .5, '$+3', 'A-8 h-4', 'Llenan dos fechas.', 'Dejan el grass destrozado.']] },
      { id: 'dirigentes', n: 'Las ollas comunes', t: 'Decenas de ollas comunes alimentan a los barrios altos y piden apoyo fijo.', op: [
        ['Fondo permanente y cocinas a gas', 1.2, .85, 'A+9 h+5', 'A+3', 'Miles de platos cada día, con cuentas claras.', 'Las cocinas llegan sin balones.'],
        ['Donaciones de los mercados', .1, .62, 'A+6 h+3', 'A-3', 'Cada mercado adopta tres ollas.', 'Llega verdura malograda.'],
        ['Pedir apoyo con lista de simpatizantes', 0, .5, 'A+6 r+12', 'h-12 r+20', 'La lista crece rápido.', 'Una dirigente te graba.']] }
    ]
  });

  g.creaDistrito = distrito;   // lo usa distritos-lima.js
  g.DISTRITOS = [chorrillos, sjl, miraflores, ves, comas];
})(globalThis);
