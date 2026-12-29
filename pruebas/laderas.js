// node pruebas/laderas.js  → qué zonas tienen casas en ladera, para la tabla CERROS de js/agua.js. Antes corre herramientas/alturas.py para los 42 distritos; solo se guardan las alturas de los que quedan en la tabla.
require('../js/distritos.js'); require('../js/distritos-lima.js'); require('../js/contenido.js'); require('../js/calles.js'); require('../js/agua.js'); const fs = require('fs'), sal = {};
// Distritos y zonas de ingresos altos con casas en ladera que sí tienen agua
const CON_AGUA = ['miraflores', 'barranco', 'sanisidro', 'magdalena', 'sanmiguel', 'sanborja', 'lamolina', 'surco', 'puntahermosa', 'santamaria', 'jesusmaria'];
for (const d of CONTENIDO.DISTRITOS) {
  const f = d.fuente, c = JSON.parse(fs.readFileSync(`${__dirname}/../datos/${f}.json`)); CALLES.carga(f, c); AGUA.carga(f, JSON.parse(fs.readFileSync(`${__dirname}/../datos/${f}-alturas.json`))); const R = CALLES.arma(f);
  const l = d.zonas.map(z => { const q = R.cu.filter(o => o.z === z.id && o.k > 2); return [z.id, q.filter(o => AGUA.sobre(f, o.pos) > AGUA.LADERA).length, q.length, Math.round(z.q.reduce((a, b) => a + b, 0) / 4)]; });
  if (process.argv[2]) console.log(f, l.map(x => x.join('/')).join('  ')); if (CON_AGUA.includes(f)) continue; const si = l.filter(x => x[1] >= 60 && x[3] < 40).map(x => x[0]); if (si.length) sal[f] = si;
}
console.log(JSON.stringify(sal).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,/g, ', '));
