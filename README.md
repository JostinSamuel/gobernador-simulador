# GobiernaPe

De alcalde a presidente.

Juego de carrera política sobre el mapa real del Perú. Eliges cualquiera de los 42 distritos de Lima que tienen alcalde propio, asumes su alcaldía y, si gobiernas bien, postulas a Lima Metropolitana y luego a la presidencia.

## Cómo se juega

Para empezar buscas tu distrito por nombre, por sector o en el mapa de Lima. El Cercado de Lima no se elige porque lo gobierna el alcalde de Lima Metropolitana, que es el siguiente cargo del juego.

1. **Campaña y juramentación.** Haces una promesa, eliges alcalde o alcaldesa y juras, con tu voz o con un botón. Como alcalde recibes la medalla; en la presidencia, la banda. La ceremonia se repite en cada cargo nuevo.
2. **Agenda.** Cada semestre hay una decisión obligatoria y varios problemas en el mapa. Los pendientes salen sobre el mapa, uno por uno en el celular y en fila en la computadora. Al elegir una opción, el mapa y las cifras de arriba muestran cómo quedaría todo. Nada se ejecuta hasta que firmas la resolución, con tu trazo o con el botón, y el sello te dice cómo salió. Antes de elegir ves el costo, qué pide cada opción, si lo tienes y qué va a cambiar. Las decisiones no se sortean: si algo sale mal, el juego dice por qué. La suerte queda solo para lo que nadie controla, como las lluvias o los accidentes. En Lima y la presidencia cada turno dura un año.
3. **Obras.** Inicias hasta 3 por semestre, o 6 por año en los cargos superiores. No gastan agenda. Las obras grandes van a votación. La sección Obras muestra el avance de cada una en porcentaje.
   **Pavimentar calles** se hace a mano: eliges las cuadras en el mapa, tocándolas, arrastrando o con el tramo sugerido. Ves el costo, los vecinos beneficiados y quién va a reclamar antes de decidir. Rinden más las cuadras seguidas, con más casas y cerca de colegios, mercados o postas. Se puede hasta dos veces por semestre y usa el mismo cupo de obras. El asfalto avanza cuadra por cuadra, se queda en el mapa y se gasta: si no le das mantenimiento, vuelven los huecos. Solo existe en el distrito.
4. **Ejecución de obras y revocatoria.** Si cierras un periodo con menos del 30% del dinero para obras ejecutado, pierdes aprobación y apoyo. Si además los vecinos juntan firmas del 25% de los electores, hay consulta de revocatoria y puedes perder la alcaldía. Se evita empezando obras, subiendo la aprobación o ganando la consulta. En la presidencia no hay revocatoria: el riesgo es la vacancia, que se anuncia un periodo antes.
5. **Equipo.** Al empezar cada mandato eliges quién dirige cada servicio: un técnico, alguien de confianza o la cuota de una bancada. De su capacidad dependen muchas decisiones y que las obras no se atrasen. Sus defectos aparecen con el tiempo o si pides un informe. En la misma pestaña decides cuánto gastar en cada servicio.
6. **Cierre del periodo.** Cada subida o bajada sale con sus causas y cuánto pesó cada una.
7. **Concejo municipal y Congreso.** Las votaciones no tienen azar: ves quién vota a favor y en contra, y negocias con los opositores si te faltan votos. Si rompes un compromiso, pierdes apoyo.
8. **Bandeja de mensajes.** Cuando termina una obra, los vecinos te invitan a inaugurarla. Vas al lugar, cortas la cinta y llueve pica pica. Sube tu aprobación en esa zona. Si te esperan dos o más obras, puedes inaugurarlas todas de una vez: suma lo mismo y al final ves un álbum con una foto de cada una.
9. **Calles.** Hay autos, semáforos, vecinos y accidentes al azar. En la sección Lugares puedes visitar parques, mercados y playas. Ahí mismo se apaga el movimiento si el equipo va lento.
10. **Resumen.** Al terminar cada mandato ves tu popularidad, presupuesto, obras, aciertos y desaciertos, con una tarjeta para copiar como imagen. Con 45% de aprobación y buena reputación puedes postular al siguiente cargo.
11. **Tu rival.** Un personaje inventado te critica al cerrar cada periodo, según lo que hiciste mal. Puedes responderle sin gastar agenda. Mientras más fuerte llega a la campaña, menos votos tienes.
12. **Debate.** Antes de cada elección respondes cuatro ataques sobre tu propia gestión y haces una pregunta, con 20 segundos por respuesta. No hay azar: ganan las respuestas ciertas. También se puede jugar sin reloj.
13. **Ingresos.** Cada pendiente que resuelves hace entrar una parte del dinero del periodo, y el resto llega al cierre. En la sección Ingresos ves de dónde sale, haces gestiones para conseguir más (2 por semestre en el distrito, 3 por año después) y sigues las metas que premia el Ministerio de Economía. El dinero rápido casi siempre cuesta aprobación, reputación o ingresos futuros.
14. **Crisis.** Después del primer año, una o dos veces por mandato (hasta tres si gobiernas mal), salta una ventana de último minuto con una escena animada: audio filtrado, allanamiento, reportaje, extorsión, desalojo, desastre, un aliado que se voltea y, en la presidencia, paro, renuncia del gabinete o pedido de vacancia. La noticia ya cuesta algo al aparecer y tienes 15 segundos para decidir (20 en los desastres); si no respondes, pasa lo peor. No hay sorteo en el resultado: ves de qué depende cada opción, pero no si te alcanza. Lo que tapas vuelve en la campaña. El allanamiento llega solo con riesgo legal crítico. También se puede jugar sin reloj.
15. **Sonidos.** Notas cortas y suaves avisan logros, pérdidas, votaciones, inauguraciones, accidentes y elecciones. El botón del parlante los apaga, y el juego recuerda tu elección.

La partida se guarda sola en el navegador. No hay servidor ni base de datos.

## Levantarlo

Necesitas Node 18 o superior. No hay nada que instalar.

    npm start

Abre http://localhost:5173. Para usar otro puerto: `node servidor.js 8080`. El visor de mapas (MapLibre) viene en `externo/`; solo las letras se cargan de internet. Abrir `index.html` con doble clic no funciona: el navegador no deja leer los datos del mapa.

Para jurar con la voz necesitas un navegador con reconocimiento de voz, como Chrome o Edge, y darle permiso al micrófono. Chrome manda el audio a su propio servicio para convertirlo en texto. Sin eso, el botón hace lo mismo.

## Dónde está cada cosa

| Archivo | Qué contiene |
| --- | --- |
| `js/distritos.js` | Los problemas, obras y decisiones comunes a todos, y cinco distritos: Chorrillos, San Juan de Lurigancho, Miraflores, Villa El Salvador y Comas. |
| `js/distritos-lima.js` | Los otros 37 distritos: zonas, temas locales y decisiones propias. |
| `js/contenido.js` | Lima, la presidencia, la campaña, los perfiles y las bancadas. |
| `js/motor.js` | Las reglas. No toca la pantalla. Ahí está también la votación del concejo y del Congreso (`votos`). |
| `js/calles.js` | Las cuadras que se pueden pavimentar: cómo está cada una, cuánto cuesta, a quién beneficia y qué tramo conviene. |
| `js/mapa.js` | El dibujo del mapa. |
| `js/vida.js` | Vehículos, semáforos, personas, árboles y accidentes en 3D sobre el mapa. |
| `js/ceremonia.js` | La juramentación al asumir cada cargo y las inauguraciones. |
| `js/crisis.js` | Los textos y números de las crisis. Cuándo salen se decide en `js/motor.js` (`abreCrisis`, `planeaCrisis`). |
| `js/escenas.js` | Los dibujos animados de cada crisis. El movimiento está al final de `estilo.css`. |
| `js/ultimominuto.js` | La ventana de las crisis, con su reloj. |
| `js/rival.js` | Los textos del rival: nombres, estilos, críticas y respuestas. |
| `js/causas.js` | De qué depende cada opción: gerente, gasto, vecinos, apoyo político, reputación y más. |
| `js/gerentes.js` | Los textos y números de los gerentes: tipos, virtudes y defectos. |
| `js/ingresos.js` | De dónde sale el dinero en cada cargo, las gestiones para conseguir más y sus montos. |
| `js/debate.js` | El debate animado. Sus preguntas se arman en `js/motor.js` (`armaDebate`). |
| `js/sonido.js` | Los sonidos y el botón para apagarlos. Se generan con código, sin archivos de audio. |
| `js/resumen.js` | El resumen de cada mandato y las tarjetas para copiar como imagen. |
| `js/fotos.js` | Las fotos de cada obra inaugurada y el álbum que las muestra. |
| `js/firma.js` | La firma que dibujas en cada resolución. Se guarda solo en tu navegador. |
| `js/ui.js` | Las pantallas. |
| `estilo.css` | Colores, tamaños y animaciones. |
| `icono.svg`, `icono.png` | El ícono de la pestaña. `node herramientas/icono.js` vuelve a dibujar el SVG. |
| `compartir.jpg` | La imagen que sale al compartir el enlace. El título, la descripción y la dirección están al inicio de `index.html`. |
| `servidor.js` | El servidor local de `npm start`. |
| `datos/` | Mapas ya procesados. |
| `herramientas/` | Scripts de Python que generaron `datos/` desde Overture Maps. |
| `pruebas/simular.js` | Juega miles de partidas para medir la dificultad: `npm run simular`, o `node pruebas/simular.js comas` para un solo distrito. |

## Gestión detallada (pendiente)

Las reglas ya se calculan por mes. En `js/motor.js`, `MODOS.detallada` define turnos de un mes. Falta escribir más problemas y decisiones para llenar 48 meses y poner el selector de modo en el inicio.

## Qué es real y qué no

- Reales: calles, edificios, parques, playas y límites distritales y regionales. La altura de casi todos los edificios es estimada.
- Reales también: la ubicación de los semáforos. Sus tiempos, el tránsito, las personas y los árboles son simulados.
- Reales también: el número de regidores de cada concejo (Resolución 0847-2025-JNE), que la lista ganadora recibe al menos la mitad más uno y que el alcalde solo vota para desempatar.
- Reales: la revocatoria sigue la Ley 26300. Se pide una vez por mandato, con firmas del 25% de los electores. Los formatos de firmas se venden desde junio del segundo año y la consulta es en junio del tercero. Revoca más de la mitad de los votos válidos si vota al menos el 50%, y asume el primer regidor de la lista. La ley no exige probar un motivo: el 30% de ejecución es una regla del juego.
- Simplificada: la vacancia presidencial real necesita dos tercios de Diputados y dos tercios del Senado. Aquí depende de tu apoyo en el Congreso.
- Simplificados: el concejo real aprueba el presupuesto y sus cambios, no cada obra. En la presidencia votan solo los 130 diputados, sin el Senado.
- Real: el alcalde recibe una medalla al jurar, y la banda queda para la presidencia. Los colores de la cinta de cada medalla son inventados.
- Aproximados: los límites de las zonas dentro de cada distrito, sus puntajes iniciales y las poblaciones usadas para ponderar votos. Las zonas llevan nombres de barrios reales.
- En los distritos con más de 50 mil edificios se unieron las casas pegadas para que el mapa sea ligero.
- Inspirados en noticias: los temas propios de cada distrito, como la extorsión en San Juan de Lurigancho o el colapso del desagüe de 2026 en Villa El Salvador. Los sucesos concretos del juego y sus lugares son inventados.
- Reales: las fuentes de ingreso. Predial, alcabala, impuesto vehicular (va a la provincia) y arbitrios siguen la Ley de Tributación Municipal (D.S. 156-2004-EF). También existen el FONCOMUN, el Programa de Incentivos y las obras por impuestos.
- Simplificados: cuánto pesa cada fuente es aproximado; el caso base parte de un informe del MEF sobre Chorrillos (2012-2014). En obras por impuestos, la empresa ejecuta la obra y aquí se ve como dinero. El FONCOMUN tiene reglas de uso que el juego no aplica. El premio real del Programa de Incentivos es anual y sus metas cambian cada año.
- Inventado: qué cuadras son de tierra, tienen huecos o están bien. Se reparten según el puntaje de pistas de cada zona y cambian en cada partida. Los precios por metro son aproximados. Que las avenidas grandes no se elijan es una regla del juego.
- Inventados: el rival, bancadas, puntajes de cada zona, montos del presupuesto, personajes, gerentes y lo que pide cada opción.

Datos de mapa: © colaboradores de OpenStreetMap y Overture Maps Foundation (ODbL). Relieve: Terrain Tiles en AWS.
