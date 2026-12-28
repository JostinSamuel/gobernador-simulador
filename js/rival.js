// El rival: un personaje ficticio que te critica durante el mandato y compite contigo en la siguiente elección.
// Aquí solo están los textos. Las reglas están en motor.js y el debate animado, en debate.js.
(function (g) {
  // Nombres inventados. No corresponden a políticos reales.
  const NOMBRES = [['Rómulo Casquero', 'h'], ['Dante Quispillo', 'h'], ['Eusebio Palomares', 'h'], ['Ofelia Quintanar', 'm'], ['Yadira Montalbo', 'm'], ['Melania Torrealva', 'm']];
  // `debil` es la pista que se ve en su ficha; `ataque` es la pregunta que mejor le pega en el debate
  const ESTILOS = [
    { id: 'promesas', n: 'Promete de todo', t: 'Tren, hospital y playa nueva: todo gratis y para mañana.', debil: 'Nunca dice cuánto cuesta lo que promete.', ataque: '¿Cuánto cuesta lo que prometes y de dónde saldrá el dinero?', cae: 'Eh… los números los verá mi equipo más adelante.' },
    { id: 'camaras', n: 'Vive de las cámaras', t: 'Sale en todos los programas y baila en todas las redes.', debil: 'Casi no pisa los barrios de los que habla.', ataque: '¿Cuándo fue la última vez que caminaste por {zona}?', cae: 'Bueno… lo vi en un video hace poco.' },
    { id: 'antiguo', n: 'Político de toda la vida', t: 'Conoce cada pasillo y cada apretón de manos.', debil: 'Cambia de partido en cada elección.', ataque: '¿Con qué partido vas a terminar esta vez?', cae: 'Eso… depende de las circunstancias.' }
  ];
  const ESQUIVA = ['Qué buena pregunta. Justo eso lo tengo muy claro.', 'Me encanta que lo preguntes. Tengo un plan de cien páginas.'];
  // Críticas según lo que pasó en el periodo. f = fuerza del rival.
  const CRITICAS = { olvido: '{que} en {lugar}, y nadie hizo nada. Así se gobierna aquí.', dedo: 'Obras sin licitación en {zona}. ¿A quién le conviene?', trato: 'Ni sus propios acuerdos cumple. Pregunten a los regidores.', atraso: 'La obra en {lugar} sigue a medias. Puro anuncio.', zona: 'En {zona} se sienten olvidados. Yo sí voy a ir.', humo: 'Mucha foto y poco trabajo. La gente merece más.' };
  const RESPUESTAS = [
    ['Responder con cifras', 0, .7, 'f-5 h+1', 'f+4', 'Los datos te dan la razón y la nota se comparte.', 'Nadie llega al final de tu explicación.'],
    ['Ir a la zona con tu equipo', .3, .85, 'a+5 f-4', 'f+2', 'Los vecinos te ven ahí y la crítica se desinfla.', 'Llegas tarde y ya no hay nadie.'],
    ['Discutir en la radio', 0, .5, 'f-9 A+1', 'f+7 A-1', 'Le ganas la discusión en vivo.', 'Te sacan de tus casillas al aire.']
  ];
  g.RIVALES = { NOMBRES, ESTILOS, ESQUIVA, CRITICAS, RESPUESTAS, NO: 'f+3' };
})(globalThis);
