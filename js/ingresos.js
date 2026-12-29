// De dónde sale el dinero de cada gobierno y qué se puede hacer para conseguir más. Aquí van los textos y los números; las reglas están en motor.js.
// Montos en "unidades", igual que en contenido.js. Efectos: $ entra una vez, i cambia el ingreso de cada mes.
(function (g) {
  // Fuentes: [id, nombre, qué es]. Los porcentajes de reparto están en REPARTO.
  const FUENTES = {
    distrito: [
      ['arbitrios', 'Arbitrios y licencias', 'Lo que pagan los vecinos por limpieza, parques y serenazgo, más los permisos de los negocios. Solo puede cubrir lo que cuesta el servicio.'],
      ['predial', 'Impuesto predial', 'Lo paga cada año quien tiene casa, local o terreno: de 0.2% a 1% del valor. Se puede pagar en cuatro cuotas.'],
      ['alcabala', 'Alcabala y espectáculos', 'La alcabala es el 3% que paga quien compra un inmueble. También entra un impuesto por conciertos y otros espectáculos.'],
      ['estado', 'FONCOMUN y canon', 'Lo reparte el Ministerio de Economía. El FONCOMUN sale de una parte del IGV y favorece a los distritos con más pobreza.'],
      ['otros', 'Multas y alquileres', 'Multas, alquiler de espacios municipales y paneles publicitarios.']],
    lima: [
      ['tasas', 'Arbitrios y permisos', 'Limpieza y parques del Cercado, y permisos de toda la ciudad.'],
      ['vehicular', 'Impuesto vehicular', 'El 1% del valor de cada auto durante sus primeros tres años. Va a la provincia, no al distrito.'],
      ['predial', 'Predial y alcabala', 'El predial del Cercado y una parte de la alcabala que cobran los distritos.'],
      ['multas', 'Papeletas y multas', 'Las cobra el SAT, el servicio de recaudación de la municipalidad.'],
      ['estado', 'Transferencias del Estado', 'FONCOMUN y dinero para proyectos concretos.'],
      ['otros', 'Alquileres y publicidad', 'Paneles, parques zonales y locales de la ciudad.']],
    pais: [
      ['igv', 'IGV', 'El 18% que pagas en casi toda compra. Es lo que más recauda el país.'],
      ['renta', 'Impuesto a la renta', 'Lo pagan empresas y trabajadores según lo que ganan. Sube cuando suben los precios de los minerales.'],
      ['isc', 'Impuesto selectivo', 'Combustibles, licores, cigarros y bebidas azucaradas.'],
      ['minas', 'Regalías y aduanas', 'Lo que pagan las mineras por extraer y lo que se cobra al importar.'],
      ['otros', 'Otros ingresos', 'Tasas, multas, concesiones y utilidades de empresas del Estado.']]
  };
  // Reparto aproximado, en %. "medio" sigue el informe del MEF sobre Chorrillos (2012-2014); los demás son estimados del juego.
  const REPARTO = {
    medio: [40, 14, 8, 20, 18], residencial: [38, 34, 14, 4, 10], popular: [28, 16, 6, 36, 14], balneario: [26, 36, 14, 14, 10],
    lima: [20, 16, 18, 18, 14, 14], pais: [47, 36, 5, 5, 7]
  };
  const GRUPO = {};
  'miraflores sanisidro sanborja surco lamolina jesusmaria lince magdalena pueblolibre sanmiguel barranco'.split(' ').forEach(d => GRUPO[d] = 'residencial');
  'sjl ves comas ate elagustino santaanita lurigancho rimac independencia smp puentepiedra carabayllo ancon santarosa sjm vmt pachacamac lurin'.split(' ').forEach(d => GRUPO[d] = 'popular');
  'puntahermosa puntanegra sanbartolo santamaria pucusana'.split(' ').forEach(d => GRUPO[d] = 'balneario');

  // Gestiones. f: fuente que mejora. cada: periodos de espera para repetirla (99 = una vez por mandato).
  // Opción: [título, costo, facilidad, si sale bien, si sale mal, texto bien, texto mal, de qué depende (ver causas.js)]
  const GESTIONES = {
    distrito: [
      { id: 'predial', n: 'Cobrar el predial atrasado', f: 'predial', cada: 2, t: 'Muchos vecinos deben años de impuesto predial. ¿Cómo lo cobras?', op: [
        ['Visitar casa por casa con facilidades', .2, .7, '$+1.5 i+.02', '$+.4', 'Con cuotas pequeñas, muchos se ponen al día.', 'Pocos abren la puerta y casi nadie paga.', 'v'],
        ['Perdonar intereses y multas', 0, 1, '$+2 i-.03 h-2', '', 'Entra dinero rápido. Los puntuales preguntan para qué pagaron a tiempo.', '', ''],
        ['Embargar cuentas de los que más deben', .2, .6, '$+2.6 A-2', '$+.5 A-3 r+4', 'Los grandes deudores pagan. Hay quejas, pero la caja respira.', 'Embargan a quien no debía y te denuncian.', 'l']] },
      { id: 'catastro', n: 'Actualizar el catastro', f: 'predial', cada: 99, t: 'En los planos hay terrenos vacíos donde hoy existen edificios. Con planos al día, cada predio paga lo que le toca.', op: [
        ['Usar drones y fotos aéreas', 1.6, .62, 'i+.13 A-1', 'i+.03 A-2', 'Aparecen miles de pisos sin declarar. El ingreso sube todos los meses.', 'Los planos salen con errores y llueven reclamos.', 'e2'],
        ['Pedir que cada vecino declare', .4, .6, 'i+.06', 'i+.01', 'Muchos declaran lo que construyeron.', 'Casi nadie declara.', 'v']] },
      { id: 'arbitrios', n: 'Revisar los arbitrios', f: 'arbitrios', cada: 99, t: 'Lo que pagan los vecinos no cubre la limpieza ni el serenazgo. La ordenanza debe mostrar los costos, y la ratifica la Municipalidad de Lima.', op: [
        ['Subirlos según el costo real', .2, .58, 'i+.12 A-3', 'A-3 c-3', 'La ordenanza pasa. El recibo sube y el servicio se paga solo.', 'El concejo la devuelve y los vecinos ya se enteraron.', 'p'],
        ['Que paguen más los grandes locales', 0, .5, 'i+.08 c-3', 'c-4', 'Los centros comerciales pagan por la basura que generan.', 'Los empresarios convencen a los regidores.', 'p h']] },
      { id: 'negocios', n: 'Formalizar negocios', f: 'arbitrios', cada: 3, t: 'Cientos de negocios trabajan sin licencia de funcionamiento.', op: [
        ['Feria de licencias en un día', .3, .7, '$+.5 i+.04 A+1', '$+.2', 'Sacan su licencia sin tantas vueltas y empiezan a pagar.', 'El sistema se cae y la gente se va.', 'e1'],
        ['Operativo de multas y clausuras', 0, .7, '$+1.4 A-2', '$+.3 A-3', 'Entran las multas. Los comerciantes están furiosos.', 'Los comerciantes cierran la avenida en protesta.', 's0']] },
      { id: 'espacios', n: 'Alquilar espacios municipales', f: 'otros', cada: 3, t: 'Empresas quieren usar el estadio, la explanada y las avenidas del distrito.', op: [
        ['Conciertos y ferias', .2, .68, '$+1.6 A+1', '$+.4 A-2', 'Lleno total. Entra el alquiler y el impuesto a las entradas.', 'Hubo desorden y el organizador no pagó completo.', 's0'],
        ['Paneles publicitarios en avenidas', 0, .7, 'i+.05 Z3-1', 'r+5', 'Los paneles pagan cada mes. Algunos dicen que afean la avenida.', 'El contrato no pasó por concurso y te observan.', 'l']] },
      { id: 'ministerio', n: 'Pedir fondos a los ministerios', f: 'estado', cada: 3, t: 'Los ministerios transfieren dinero a los distritos con proyectos bien hechos.', op: [
        ['Presentar un proyecto completo', .5, .55, '$+3.2 h+1', '', 'Aprueban tu proyecto y transfieren el dinero.', 'Te lo devuelven con observaciones.', 'e2'],
        ['Mostrar lo que ya ejecutaste', 0, .62, '$+2', '', 'Ven que sí gastas lo que recibes y te dan más.', 'Te dicen que primero gastes lo que tienes.', 'j']] },
      { id: 'oxi', n: 'Obras por impuestos', f: 'estado', cada: 99, t: 'Una empresa paga obras del distrito y el Estado se lo descuenta de sus impuestos. Después, el Ministerio de Economía te lo resta poco a poco de tus transferencias.', op: [
        ['Firmar con una empresa', 0, .62, '$+4 i-.07', 'r+4', 'La empresa financia las obras. Lo devolverás mes a mes.', 'Contraloría observa el convenio y la empresa se retira.', 'l'],
        ['Firmar por la mitad', 0, .75, '$+2 i-.035', 'r+2', 'Un acuerdo más chico y más fácil de devolver.', 'Contraloría pide corregir el convenio.', 'l']] }
    ],
    lima: [
      { id: 'sat', n: 'Cobrar papeletas atrasadas', f: 'multas', cada: 2, t: 'Miles de autos tienen orden de captura por deudas de papeletas e impuestos.', op: [
        ['Operativos de captura en las calles', .4, .7, '$+3 A-2', '$+.8 A-3', 'Los depósitos se llenan y las deudas se pagan.', 'Las grúas no alcanzan y hay peleas en la pista.', 's0'],
        ['Descuento por pagar este mes', 0, 1, '$+2.4 i-.03 h-2', '', 'Colas para pagar con descuento. Muchos esperarán el próximo.', '', '']] },
      { id: 'vehicular', n: 'Buscar autos sin declarar', f: 'vehicular', cada: 99, t: 'Hay autos nuevos que nunca se inscribieron para pagar el impuesto vehicular.', op: [
        ['Cruzar datos con Registros Públicos', .8, .6, 'i+.12', 'i+.02', 'Aparecen los que no pagaban y el ingreso queda fijo.', 'Las bases de datos no coinciden.', 'e1'],
        ['Campaña para declarar por internet', .3, .65, 'i+.06 A+1', 'i+.01', 'Declarar toma cinco minutos y muchos lo hacen.', 'La página se cae en plena campaña.', 'v']] },
      { id: 'espacios', n: 'Publicidad y parques zonales', f: 'otros', cada: 3, t: 'La ciudad tiene paneles, parques zonales y locales que rinden poco.', op: [
        ['Concurso público de paneles', .2, .65, '$+1.2 i+.06', 'r+5', 'Pagan más que antes y con contrato público.', 'Una empresa impugna y Contraloría te observa.', 'l'],
        ['Conciertos en parques zonales', .4, .68, '$+2.6 A+1', '$+.6 A-2', 'Entradas agotadas y parques con más mantenimiento.', 'El primer concierto termina en desorden.', 's0']] },
      { id: 'ministerio', n: 'Negociar con el Gobierno', f: 'estado', cada: 2, t: 'El Gobierno puede compartir el costo de las obras grandes de la capital.', op: [
        ['Presentar proyectos listos para empezar', .6, .55, '$+4.5 h+1', '', 'El ministerio firma y transfiere.', 'Dicen que falta el expediente técnico.', 'e2'],
        ['Presionar con los alcaldes distritales', 0, .55, '$+3.2', 'c-3', 'Con todos en la foto, no pudieron decir que no.', 'Cada alcalde pidió para su distrito.', 'p']] },
      { id: 'bonos', n: 'Emitir bonos municipales', f: 'otros', cada: 99, t: 'Un préstamo de inversionistas: entra mucho dinero hoy y se paga durante años. El próximo alcalde también lo pagará.', op: [
        ['Emitir un monto grande', 0, .55, '$+8 i-.2', 'h-3', 'Se vendieron todos los bonos. Desde ahora pagas cuota cada mes.', 'Nadie confía en que la ciudad pague.', 'h'],
        ['Emitir un monto prudente', 0, .68, '$+4 i-.09', 'h-2', 'Entra dinero y la cuota es manejable.', 'El mercado pide más garantías.', 'h']] }
    ],
    pais: [
      { id: 'evasion', n: 'Combatir la evasión del IGV', f: 'igv', cada: 2, t: 'Una parte del IGV se cobra al cliente, pero nunca llega al Estado.', op: [
        ['Cruzar boletas electrónicas', .8, .58, '$+1.5 i+.07', '$+.4', 'Sunat encuentra las ventas escondidas.', 'Sunat no se da abasto con tantos datos.', 'e2'],
        ['Fiscalizar a las grandes empresas', .3, .55, '$+3.2 c-3', 'c-4', 'Pagan deudas que llevaban años en juicio.', 'Los juicios se alargan y el Congreso reclama.', 'h']] },
      { id: 'formal', n: 'Formalizar pequeños negocios', f: 'renta', cada: 99, t: 'La mayoría de trabajadores es informal. No tiene beneficios y casi no aporta impuestos.', op: [
        ['Un solo impuesto, simple y bajo', .8, .55, 'i+.1 Z3+2', 'c-3', 'Miles se inscriben porque ahora les conviene.', 'El proyecto muere en una comisión.', 'p'],
        ['Multar a los informales', .2, .65, '$+1.5 A-4', 'A-5', 'Entra algo de dinero y mucho malestar.', 'Hay paros de comerciantes en todo el país.', 's0']] },
      { id: 'beneficios', n: 'Revisar exoneraciones', f: 'renta', cada: 99, t: 'Sectores enteros pagan menos impuestos por leyes antiguas.', op: [
        ['Eliminar las que no dan resultado', 0, .46, 'i+.16 c-5', 'c-6', 'El Congreso las recorta. Los gremios no te lo perdonan.', 'Los gremios llenan las galerías y pierdes la votación.', 'p h'],
        ['Reducirlas poco a poco', 0, .6, 'i+.07 c-2', 'c-3', 'Hay un calendario y todos lo aceptan.', 'El Congreso las prorroga otra vez.', 'p']] },
      { id: 'mineria', n: 'Ingresos de la minería', f: 'minas', cada: 3, t: 'Los precios del cobre y el oro están altos, y la minería ilegal no paga nada.', op: [
        ['Destrabar proyectos con las comunidades', .5, .55, 'i+.09 $+1', 'A-3', 'Hay acuerdo: agua protegida y nuevas regalías.', 'La comunidad se siente engañada y bloquea la vía.', 'v h'],
        ['Golpear el oro ilegal', .8, .58, '$+2.6 Z0+1', '$+.3', 'Incautan oro y maquinaria.', 'Los mineros ilegales sabían la fecha del operativo.', 's0']] },
      { id: 'selectivo', n: 'Impuesto selectivo', f: 'isc', cada: 99, t: 'Puedes mover este impuesto por decreto, sin pasar por el Congreso.', op: [
        ['Subirlo a cigarros, licor y gaseosas', 0, .62, 'i+.06 Z1+1 A-1', 'A-3', 'Se recauda más y Salud lo celebra.', 'La gente cree que subes impuestos por gusto.', 'h'],
        ['Subirlo a los combustibles', 0, 1, 'i+.12 A-5', '', 'Entra dinero todos los meses y suben los pasajes.', '', '']] },
      { id: 'bonos', n: 'Emitir bonos del Estado', f: 'otros', cada: 99, t: 'El país se presta de inversionistas. Los intereses se pagan cada mes, gobierne quien gobierne.', op: [
        ['Pedir un monto grande', 0, .52, '$+7 i-.17', 'h-3', 'Los bonos se venden en horas.', 'Los inversionistas piden intereses muy altos.', 'h'],
        ['Pedir un monto prudente', 0, .68, '$+3.5 i-.08', 'h-2', 'Entra dinero a una tasa razonable.', 'El mercado desconfía y esperas.', 'h']] }
    ]
  };
  // Lo que entra mientras trabajas: un cobro por cada pendiente que atiendes
  const COBROS = {
    distrito: ['Los vecinos pagaron una cuota del predial', 'Entraron los arbitrios del mes', 'El Ministerio de Economía depositó el FONCOMUN', 'Pagaron licencias y alquileres'],
    lima: ['Pagaron una cuota del impuesto vehicular', 'El SAT cobró papeletas', 'Entraron los arbitrios y el predial', 'El Estado depositó sus transferencias', 'Pagaron alquileres y publicidad'],
    pais: ['Sunat recaudó el IGV del mes', 'Las empresas pagaron su impuesto a la renta', 'Las mineras pagaron sus regalías', 'Entró el impuesto a los combustibles', 'Aduanas cobró las importaciones']
  };
  for (const k in GESTIONES) for (const x of GESTIONES[k]) for (const o of x.op) o.cau = o[7];
  // por: parte del ingreso del periodo que entra en cada cobro. premio: por cada meta del Programa de Incentivos, en semestres
  g.INGRESOS = { FUENTES, REPARTO, GRUPO, GESTIONES, COBROS, por: { 6: .11, 12: .09, 1: .3 }, tope: { 6: 2, 12: 3, 1: 1 }, premio: .2, ejMeta: 45 };
})(globalThis);
