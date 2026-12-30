// node pruebas/respuestas.js  → comprueba que cada respuesta del debate tenga su animación, distinta de las otras de la misma pregunta
const { juega } = require('./simular.js'); require('../js/escenas.js'); require('../js/respuestas.js');
const R = RESPUESTAS, vistas = {}, ok = (c, t) => { if (!c) { console.error('FALLA:', t); process.exitCode = 1; } }, contesta = MOTOR.contesta; let n = 0;
MOTOR.contesta = (s, j) => {
  const q = s.deb && s.deb.r[s.deb.i]; if (q) { n++; const d = q.op.map(o => { const x = R.busca(o.t); vistas[x.id] = (vistas[x.id] || 0) + 1; ok(x.id !== 'frase', 'sin animación: ' + o.t); const h = R.dibujo(o.t); ok(!/undefined|NaN/.test(h), 'dibujo roto: ' + o.t); return h; }); ok(new Set(d).size === d.length, 'animación repetida en: ' + q.q); }
  return contesta(s, j);
};
const D = process.argv[2] || 'chorrillos', fin = Date.now() + 15000; for (let i = 0; i < 60 && Date.now() < fin; i++) for (const e of ['bueno', 'normal', 'azar', 'corrupto', 'gastador']) juega(e, i, D);
// Frases de situaciones poco comunes, que pueden no salir en estas partidas; el texto debe seguir en motor.js
const M0 = require('fs').readFileSync(__dirname + '/../js/motor.js', 'utf8');
for (const [a, b, id] of [['Hay una investigación y voy a ir a declarar.', '', 'contratos'], ['De eso no voy a hablar.', '', 'persecucion'], ['No conozco a esa persona.', '', 'norecuerdo'], ['Es cierto. Puse la plata en atender problemas.', '', 'plata'], ['Gobernar no es poner cemento.', '', 'cemento'], ['Es cierto: ejecuté solo el ', '41%. No volverá a pasar.', 'ejecute'], ['La burocracia no me dejó.', '', 'papeleo'], ['Falso. Ejecuté más de la mitad.', '', 'mitad'], ['Sí, por urgencia, y los contratos son públicos.', '', 'urgencia'], ['Todos los gobiernos lo hacen.', '', 'todosgob'], ['Todas mis obras tuvieron licitación.', '', 'licitacion']]) {
  ok(M0.includes(a), 'cambió en motor.js: ' + a); ok(R.busca(a + b).id === id, 'sin animación: ' + a); ok(!/undefined|NaN/.test(R.dibujo(a + b)), 'dibujo roto: ' + a); vistas[id] = (vistas[id] || 0) + 1;
}
const falta = R.ids.filter(x => !vistas[x] && x !== 'frase' && x !== 'silencio'); console.log(`${n} preguntas revisadas, ${Object.keys(vistas).length} animaciones vistas${falta.length ? '. No salieron: ' + falta.join(', ') : ''}`);
