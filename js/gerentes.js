// Tu equipo: un gerente por cada servicio (ministros en la presidencia). Aquí están los textos y los números; las reglas están en motor.js.
(function (g) {
  const NOMBRES = [['Abelina', 'm'], ['Casimiro', 'h'], ['Domitila', 'm'], ['Evaristo', 'h'], ['Filomena', 'm'], ['Gumercindo', 'h'], ['Herminia', 'm'], ['Isidro', 'h'], ['Jacinta', 'm'], ['Leoncio', 'h'], ['Maruja', 'm'], ['Nicanor', 'h'], ['Ofir', 'h'], ['Petronila', 'm'], ['Rosendo', 'h'], ['Teodora', 'm'], ['Ubaldo', 'h'], ['Zenaida', 'm']];
  const APELLIDOS = ['Achahuanco', 'Barrionuevo', 'Camarena', 'Chumbipuma', 'Dextre', 'Espichán', 'Fabián', 'Huaripata', 'Llacsa', 'Mallqui', 'Ninahuanca', 'Oyarce', 'Pumacayo', 'Sotelo', 'Tintaya', 'Uscamayta', 'Vilcapoma', 'Yupanqui'];
  // cap: capacidad mínima y máxima. duda: cuánto puede equivocarse la primera impresión. mal: qué tan probable es que esconda un defecto
  const TIPOS = [
    { id: 'tecnico', n: 'Perfil técnico', t: 'Ganó el puesto por su carrera. Los regidores querían a otro.', cap: [60, 78], duda: 8, mal: .45, fx: 'c-3', virtud: ['orden', 'ahorro'] },
    { id: 'confianza', n: 'Alguien de confianza', t: 'Trabaja contigo hace años. Sabes bien qué puede hacer.', cap: [50, 64], duda: 0, mal: .3, fx: '', virtud: ['leal', 'querido'] },
    { id: 'cuota', n: 'Cuota de {bancada}', t: 'Viene recomendado. A cambio, esa bancada te mira mejor.', cap: [38, 64], duda: 9, mal: .7, fx: 'c+6', virtud: ['puente', 'querido'] }
  ];
  // Virtudes: se ven desde el inicio. fx se aplica por semestre
  const VIRTUDES = {
    orden: { n: 'Sus obras no se atrasan', fx: '' }, ahorro: { n: 'Cuida cada sol', fx: '$+.35' }, leal: { n: 'Te defiende de tu rival', fx: 'f-1.5' },
    querido: { n: 'Se lleva bien con los vecinos', fx: 'A+.7' }, puente: { n: 'Tiende puentes con los regidores', fx: 'c+1.5' }
  };
  // Defectos: aparecen con el tiempo o con un informe. n: cómo se llama; c: la causa que sale en el cierre; av: el mensaje al descubrirlo
  const DEFECTOS = {
    mano: { n: 'Acepta pagos por debajo', c: 'Pagos sin sustento en {area}', av: 'Encontramos pagos sin sustento en {area}. Cada periodo que pasa sube tu riesgo legal.', fx: 'r+6' },
    lento: { n: 'Deja todo para el final', c: 'Obras lentas en {area}', av: 'En {area} todo se deja para el final. Las obras por licitación se van a atrasar.', fx: '' },
    pelea: { n: 'Pelea con los regidores', c: 'Peleas de {quien} con los regidores', av: '{quien} discute con los regidores en cada sesión. Pierdes apoyo.', fx: 'c-3' },
    trato: { n: 'Trata mal a la gente', c: 'Maltrato en las oficinas de {area}', av: 'Los vecinos se quejan de cómo los atienden en {area}.', fx: 'A-1.3' }
  };
  g.GERENTES = { NOMBRES, APELLIDOS, TIPOS, VIRTUDES, DEFECTOS, INFORME: .25, SALIDA: .35 };
})(globalThis);
