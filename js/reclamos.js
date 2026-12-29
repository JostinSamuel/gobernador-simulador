// Reclamos que crecen: lo que se deja sin atender vuelve como protesta y, si se deja otra vez, sale en las noticias. Aquí están los textos y los números; las reglas, en motor.js.
// Un problema guarda `g: 2` cuando ya es protesta y `acta: 1` si se firmó un acta para ganar tiempo.
(function (g) {
  const TOPE = 2, CARO = 1.3, PORTADA = 'h-5 A-2 f+3', ROTA = 'h-9 A-3 f+4';          // TOPE: cuántos vuelven por periodo. CARO: cuánto más cuesta resolver tarde
  // Títulos propios donde "Protesta: ..." sonaría raro
  const TITULO = { paro: 'El paro se extiende', sicariato: 'Marcha contra las balas', huaico: 'Familias de la quebrada bloquean la vía', incendio: 'Damnificados acampan en la plaza', bandas: 'Marcha contra la extorsión', dengue: 'Plantón frente al hospital', protesta: 'El paro ya es regional', maestros: 'Los maestros llegan a la capital', fabrica: 'Despedidos toman la avenida', terremoto: 'Damnificados marchan por ayuda' };
  const ESCENA = ['Hace {plazo} avisaron y nadie fue. Hoy marchan con carteles y bombos por {lugar}.', 'Llevan {plazo} esperando respuesta. Cortaron el paso en {lugar} y no se mueven sin una solución.', 'El reclamo lleva {plazo} y ya hay ollas y megáfonos en {lugar}, con gente de toda la zona.'];
  const baja = t => t[0].toLowerCase() + t.slice(1), r1 = x => Math.round(x * 20) / 20;
  const plazo = m => m === 12 ? 'un año' : m === 6 ? 'seis meses' : 'un mes';
  const sube = no => no.replace(/([qaA]|[zZ]\d)-([\d.]+)/g, (_, k, n) => k + '-' + Math.round(n * 1.4));
  // Junta efectos repetidos: 'h-8 h-5' queda 'h-13'
  const suma = t => { const m = new Map(); for (const x of t.split(' ')) { const [, k, n] = x.match(/^(.+?)([+-][\d.]+)$/); m.set(k, (m.get(k) || 0) + +n); } return [...m].map(([k, n]) => k + (n > 0 ? '+' : '') + n).join(' '); };
  // Definición del problema ya crecido, a partir de la original. `ultimo`: en el último periodo no hay a cuándo patear el reclamo.
  function def(d, p, m, ultimo) {
    if (!p.g) return d;
    const op = d.op.map(o => { const x = o.slice(); x[1] = r1(o[1] * (p.acta ? 1.15 : CARO)); x.cau = o.cau; return x; });
    if (!p.acta && !p.sin && !ultimo) { const x = ['Dar la cara y firmar un acta', .05, .7, 'a+4 c+1', 'a-3', 'Bajan los carteles. Tienes un periodo para cumplir lo firmado.', 'Te abuchean y no firman. Volverán el próximo periodo.']; x.cau = 'h'; x.acta = true; op.push(x); }
    return { ...d, n: p.acta ? `Prometiste resolver: ${baja(d.n)}` : TITULO[d.id] || `Protesta: ${baja(d.n)}`, t: p.acta ? 'Hablaste con los vecinos y el plazo se cumple ahora. Esperan hechos en {lugar}.' : ESCENA[p.uid % ESCENA.length].replace('{plazo}', plazo(m)), op, no: suma(`${sube(d.no)} ${p.acta ? ROTA : PORTADA}`) };
  }
  const QUIEN = ['La municipalidad', 'La Municipalidad de Lima', 'El Gobierno'];
  // La portada que sale al cerrar el periodo. Es un diario inventado y sin nombre propio.
  function portada(d, p, m, ni, zona) {
    return { t: p.acta ? 'Prometió y no cumplió' : ['Avisaron dos veces', 'Nadie les respondió', 'Protestan y siguen esperando'][p.uid % 3], b: `${QUIEN[ni]} dejó sin resolver «${baja(d.n)}» en ${p.lugar === zona ? zona : `${p.lugar}, ${zona}`}. El primer reclamo fue hace ${m === 12 ? (p.acta ? 'tres años' : 'dos años') : m === 6 ? (p.acta ? 'año y medio' : 'un año') : 'varios meses'}.`, z: p.z, acta: !!p.acta };
  }
  g.RECLAMOS = { TOPE, def, portada, PORTADA, ROTA };
})(typeof window === 'undefined' ? globalThis : window);
