// Las deudas y la quiebra, y lo que cuesta mantener cada obra. Aquí están los textos y los números; las reglas, en motor.js (`cuentas`, `alcance`, `fijo`).
// Que una municipalidad o un país "quiebre" y su autoridad deje el cargo es una regla del juego, no una ley.
(function (g) {
  // Parte de lo que costó la obra que se paga cada año por mantenerla: [distrito, Lima, presidencia]
  const FIJO = { obra: [.12, .08, .08], luz: [.18, 0, 0], tubo: [.12, 0, 0], cu: [.04, 0, 0] };
  // Lo que pasa en cada cierre con deuda. El último es la quiebra.
  const PASOS = {
    muni: [
      { causa: 'Sueldos sin pagar', fx: 'A-6 c-5', t: 'No alcanzó para pagar sueldos.', de: 'Sindicato de trabajadores', a: 'No nos pagaron', m: 'Este mes no llegó el sueldo. Vamos a protestar frente a tu oficina. Mientras debas, las obras no avanzan y no puedes empezar otras. Paga la deuda en Ingresos.' },
      { causa: 'Huelga por sueldos impagos', fx: 'A-8 c-8 h-4 Z0-3 Z1-4', t: 'Empezó una huelga: nadie recoge la basura ni patrulla.', de: 'Sindicato de trabajadores', a: 'Empezamos la huelga', m: 'Ya van dos veces que no cobramos completo. Los camiones de basura no salen y el serenazgo tampoco. Si no pagas, el concejo te va a sacar.' },
      { causa: 'La municipalidad quebró', fx: 'A-12 c-15 h-10', t: 'Quebró la municipalidad.' }],
    pais: [
      { causa: 'El Estado dejó de pagar', fx: 'A-7 c-7', t: 'El Estado no pagó a maestros ni a médicos.', de: 'Ministerio de Economía', a: 'No alcanzó para los sueldos', m: 'Maestros, médicos y policías no cobraron completo. Mientras haya deuda, las obras no avanzan y no se puede empezar otra. Hay que pagarla antes del próximo cierre.' },
      { causa: 'Paro de trabajadores del Estado', fx: 'A-9 c-9 h-5 Z0-3 Z1-4', t: 'Hay paro en hospitales, colegios y comisarías.', de: 'Trabajadores del Estado', a: 'Empezamos un paro', m: 'Seguimos sin cobrar. No atenderemos hasta que paguen.' },
      { causa: 'El país dejó de pagar', fx: 'A-14 c-18 h-10', t: 'El país dejó de pagar sus deudas.' }]
  };
  g.QUIEBRA = { FIJO, PASOS, INTERES: .16, RECARGO: .15, PLAZO: 'c-4 h-2', CIERRES: { 6: 3, 12: 2, 1: 6 } };          // CIERRES: cuántos cierres seguidos con deuda terminan en quiebra
})(globalThis);
