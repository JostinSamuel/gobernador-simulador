// node herramientas/icono.js  → vuelve a dibujar icono.svg con el personaje de la ceremonia
globalThis.MOTOR = {}; require('../js/ceremonia.js'); require('fs').writeFileSync(`${__dirname}/../icono.svg`, CEREMONIA.icono());
