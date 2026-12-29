// De qué depende que cada opción salga bien. Nada se sortea: se cumple lo que pide o no se cumple.
// Una marca por opción, en el mismo orden que en distritos.js, contenido.js y rival.js. Con dos marcas hacen falta las dos.
//   e gerente capaz     s gasto en el servicio     v vecinos de tu lado     p apoyo político     h reputación
//   l riesgo legal bajo j obras ejecutadas         o obras entregadas       k promesa cumplida
//   e y s llevan el número del tema (0 a 3) cuando el asunto no tiene uno propio.
//   g el gerente del audio es honrado           d la obra tuvo licitación (solo en crisis.js)
//   x lo que nadie controla (lluvias, precios de afuera): solo ahí queda la suerte.
// La exigencia sale del tercer dato de la opción: mientras más bajo, más pide (ver `pide` en motor.js). '' = siempre sale bien.
(function (g) {
  const C = g.CONTENIDO, RV = g.RIVALES;
  // Los distritos de distritos-lima.js no están en esta tabla: llevan la marca como octavo dato de cada opción.
  const T = {
    // problemas y decisiones comunes, y Chorrillos
    playa: ['s', 'e v'], pantanos: ['e', 'v'], ladera: ['e', 'v h'], basura: ['s', 'v', 'e v'], mercado: ['e v', 's h'], huecos: ['s', 'e s'], desague: ['v p', 'e'], robos: ['s', 'v'], extorsion: ['e v', 's'], losa: ['s', 'v'], colegio: ['s', 'v'],
    contrato: ['e1', 'e1 p', 'e1 s1', ''], agua_dulce: ['v s1', 'e2', 's1'], pescadores: ['e2', 'p', 'v p'], inmobiliaria: ['p', 'e2 l', 'v'], gerentes: ['p', 'l', 'p'], arbitrios: ['v', 'p h', 'p v'], constructora: ['h', 'l', 'l'], contraloria: ['l', 'h', 'p l'],
    pistas_huelga: ['e1', 'h', 'e1 s1'], prestamo: ['h', 'p h', ''], radio: ['h', 'v', 'v h'], choque: ['s0', 'e2', 's0'], moto: ['s0', 'e2', 's0'], luz_roja: ['s0', 'e0', 's0'],
    // San Juan de Lurigancho
    cupos_bus: ['s', 'v h'], agua_cerro: ['s', 'p h'], escalera_rota: ['e', 'v'], malecon: ['e', 's'], huaca: ['e', 'v'], penal: ['h', 's'], emergencia: ['e0 v', 's0', 'p'], agua_jicamarca: ['e2', 'e1', 'p v'], traficantes: ['v', 'e2', 'l'], proceres: ['e2', 'v e2', 's1'], division: ['e2', 'p h', 'v'],
    // Miraflores
    ruido: ['s', 'v h'], altura: ['h', 'e'], talud: ['e', 's'], puente: ['s', 'p'], vereda: ['e', 's'], turistas: ['s', 'v e'], palomas: ['s', 'v'], sinparque: ['e', 'v'], torres: ['h p', 'e2', 'v'], nochevieja: ['e0 s0', 'v', 's0'], flotante: ['e2', 'h', 'p h'], larco_peatonal: ['v', 'v p', 'h'], gatos: ['v', 'v', 'v'],
    // Villa El Salvador
    aniego: ['e', 'v p'], taller: ['e', 'v h'], corvina: ['e', 'v h'], sombrillas: ['s', 'v'], sin_gas: ['s', 'v'], mototaxis: ['e', 'v s'], colector: ['s1', 'p h', 'e1'], cuaves: ['v', 'v h', 'p v'], parque_ind: ['e2', 'v', 'h e2'], panamericana: ['e2', 'e2 v', 'p'], titulos: ['e2', 'l', 'v h'],
    // Comas
    colectivos: ['s', 'e'], cisterna: ['s', 'e'], chillon: ['e', 'v'], roca: ['e', 'v'], transbordo: ['e', 's e'], hospital: ['s', 'e'], collique_paga: ['h', 's0', 'p'], chillon_parque: ['e2', 'l', 's1'], alimentadores: ['e2', 'v', 'p h'], sinchi: ['p', 'e2', 'e2 s2'], dirigentes: ['e1', 'v', 'l'],
    // Lima Metropolitana
    trafico: ['e', 's v'], paro: ['v h', 's'], sicariato: ['e', 's e'], huaico: ['e', 'x'], incendio: ['e', 'v h'], ambulantes: ['e v', 's h'], peajes: ['h', 'p l', 'v'], tren: ['e1', 'e2 v', 'e1 p'], deuda: ['h', 'h', ''], alcaldes: ['p', 'l', 'p h'], licitacion: ['p', 'l'], nino: ['e2', 'x', 'x'],
    // Presidencia
    bandas: ['e', 's p'], dengue: ['s', 'v'], protesta: ['h', 'v h', 'v p'], maestros: ['s', 'h'], fabrica: ['e', 's'], terremoto: ['s', 'e h'], gabinete: ['p', 'h', 'v'], vacancia: ['h p', 'l', 'v'], reforma: ['p', 'e1', 'p v'], petroleo: ['h', 'e2', 'x'], indulto: ['p', 'p l'], amazonia: ['p l', 's0', 'e2 h'],
    // campaña
    recorrido: ['v', 'v h', 'h'], debate: ['h', 'h', 'h'], alianza: ['l h', 'h'], encuesta: ['h', 'l', 'v h'], riesgo: ['h', 'v'], rota: ['h', 'v h'], obra: ['o', 'o k']
  };
  const pone = (x, id = x.id) => x.op.forEach((o, i) => { o.cau = o[2] >= 1 ? '' : o[7] ?? (T[id] || [])[i]; });
  for (const N of [...C.DISTRITOS, ...C.NIVELES.slice(1)]) for (const k of ['problemas', 'decisiones', 'accidentes']) (N[k] || []).forEach(x => pone(x));
  if (g.CRISIS) g.CRISIS.LISTA.forEach(x => pone(x));
  C.campana.forEach(x => pone(x)); for (const k in C.historial) pone(C.historial[k], k);
  ['j', 'v', 'h v'].forEach((t, i) => RV.RESPUESTAS[i].cau = t);
  // Qué hacer cuando falta algo
  g.CAUSAS = { AYUDA: { e: 'Cambia a quien dirige el servicio o espera a que gane experiencia.', s: 'Sube el gasto en la sección Equipo.', v: 'Atiende problemas e inicia obras.', p: 'Haz acuerdos y sube tu aprobación.', h: 'Cumple y da la cara.', l: 'Baja solo con el tiempo, si no te metes en líos.', j: 'Empieza más obras.', o: 'Entrega más obras.', k: 'No la cumpliste.', g: 'Un informe sobre tu equipo te lo habría dicho antes.', d: 'Las obras directas son rápidas, pero no tienen cómo defenderse.', x: '' } };
})(globalThis);
