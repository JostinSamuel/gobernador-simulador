# GobiernaPe

De alcalde a presidente.

Juego de carrera política sobre el mapa real del Perú. Eliges cualquiera de los 42 distritos de Lima que tienen alcalde propio, asumes su alcaldía y, si gobiernas bien, postulas a Lima Metropolitana y luego a la presidencia.

## Cómo se juega

Para empezar buscas tu distrito por nombre, por sector o en el mapa de Lima. El Cercado de Lima no se elige porque lo gobierna el alcalde de Lima Metropolitana, que es el siguiente cargo del juego.

1. **Campaña y juramentación.** Haces una promesa, eliges alcalde o alcaldesa y juras, con tu voz o con un botón. Como alcalde recibes la medalla; en la presidencia, la banda. La ceremonia se repite en cada cargo nuevo.
2. **Agenda.** Cada semestre hay una decisión obligatoria y varios problemas en el mapa. Los pendientes salen sobre el mapa, uno por uno en el celular y en una columna junto al mapa en la computadora, donde al tocar uno el mapa va hacia él. Al elegir una opción, el mapa y las cifras de arriba muestran cómo quedaría todo. Nada se ejecuta hasta que firmas la resolución, con tu trazo o con el botón, y el sello te dice cómo salió. Antes de elegir ves el costo, qué pide cada opción, si lo tienes y qué va a cambiar. Las decisiones no se sortean: si algo sale mal, el juego dice por qué. La suerte queda solo para lo que nadie controla, como las lluvias o los accidentes. En Lima y la presidencia cada turno dura un año.
3. **Obras.** Inicias hasta 3 por semestre, o 6 por año en los cargos superiores. No gastan agenda. Las obras grandes van a votación. La sección Obras muestra el avance de cada una en porcentaje.
   **Pavimentar calles** se hace a mano: eliges las cuadras en el mapa, tocándolas, arrastrando o con el tramo sugerido. Ves el costo, los vecinos beneficiados y quién va a reclamar antes de decidir. Rinden más las cuadras seguidas, con más casas y cerca de colegios, mercados o postas. El asfalto avanza cuadra por cuadra.
   **Postes de luz** también se colocan a mano: ves de noche qué calles están a oscuras y en qué esquinas asaltan, y tocas dónde poner cada grupo de postes. Alumbran un círculo; si los círculos se enciman, desperdicias dinero. Suben la seguridad.
   **Agua a los cerros** existe en los distritos con casas en ladera. Primero pones el reservorio en alto y después tocas las calles para llevarles la tubería. El agua baja sola: solo llega a lo que queda más abajo del reservorio. Mientras más arriba lo pongas, a más casas llega y más caro sale. Con Sedapal cuesta menos y demora más; por tu cuenta es más rápido, pero sube tu riesgo legal.
   Estas obras se pueden hacer hasta dos veces por semestre entre todas, usan el mismo cupo de obras, se quedan en el mapa y se gastan: si no les das mantenimiento, dejan de servir. Solo existen en el distrito.
   **Alimentos para los comedores.** Desde el segundo semestre, una vez al año, seis comedores piden alimentos. Tocas el orden en que irá el camión, que va por las calles reales, sale a las 7:00 y tiene que llegar antes de que empiecen a cocinar. Las raciones no alcanzan para todos: eliges a quién dejas fuera o compras más. Quien se queda sin nada te castiga, y más si es la segunda vez seguida. No gasta cupo de obras.
   **Reclamos que crecen.** Lo que dejas sin atender puede volver el periodo siguiente como protesta, con vecinos y carteles sobre el mapa. Vuelven hasta dos por periodo, de las zonas que menos te aprueban, y ocupan el lugar de problemas nuevos. Resolverlo entonces cuesta 30% más. También puedes firmar un acta: calma a la gente, pero hay que cumplirla en el periodo siguiente. Si ignoras la protesta o incumples el acta, sale en la portada del día: pierdes reputación y aprobación, y tu rival gana fuerza. Pasa en los tres cargos.
4. **Ejecución de obras y revocatoria.** Si cierras un periodo con menos del 30% del dinero para obras ejecutado, pierdes aprobación y apoyo. Si además los vecinos juntan firmas del 25% de los electores, hay consulta de revocatoria y puedes perder la alcaldía. Se evita empezando obras, subiendo la aprobación o ganando la consulta. En la presidencia no hay revocatoria: el riesgo es la vacancia, que se anuncia un periodo antes.
5. **Equipo.** Al empezar cada mandato eliges quién dirige cada servicio: un técnico, alguien de confianza o la cuota de una bancada. De su capacidad dependen muchas decisiones y que las obras no se atrasen. Sus defectos aparecen con el tiempo o si pides un informe. En la misma pestaña decides cuánto gastar en cada servicio.
6. **Cierre del periodo.** Cada subida o bajada sale con sus causas y cuánto pesó cada una.
7. **Concejo municipal y Congreso.** Las votaciones no tienen azar: ves quién vota a favor y en contra, y negocias con los opositores si te faltan votos. Si rompes un compromiso, pierdes apoyo.
8. **Bandeja de mensajes.** Cuando termina una obra, los vecinos te invitan a inaugurarla. Vas al lugar, cortas la cinta y llueve pica pica. Sube tu aprobación en esa zona. Si te esperan dos o más obras, puedes inaugurarlas todas de una vez: suma lo mismo y al final ves un álbum con una foto de cada una.
9. **Calles.** Al gobernar ves la ciudad en 3D a pantalla completa: casas, parques, estadios, calles y lugares con su nombre, además de autos, semáforos, vecinos y accidentes al azar. Mientras mejor el puntaje de parques de una zona, más árboles tienen sus parques. En la sección Lugares puedes visitar parques, mercados y playas. Ahí mismo se apaga el movimiento si el equipo va lento.
   **Cámara del mapa.** Por defecto está *Quieta*: decidir no mueve el mapa, el lugar brilla y, si no se ve, sale el botón *Ver en el mapa*. *Suave* se desliza solo cuando hace falta y, si decides muy seguido, va al último lugar. *Cinemática* vuela a cada decisión. Se cambia con el botón de la cámara, junto al sonido; en el celular está en Más. El código está en `js/mapa.js`, sección «cámara».
   **Calidad del mapa.** En el mismo lugar que la cámara. *Automática* (por defecto) mide qué tan fluido va el mapa mientras lo mueves y baja o sube el detalle solo. *Ligera*, *Media* y *Alta* lo dejan fijo. Los valores de cada nivel (nitidez, detalle cercano, árboles, sombras, autos y gente) están en `js/calidad.js`. El detalle chico solo se arma cerca de lo que miras y casi todo cuando el mapa se detiene. Con el mapa quieto, la ciudad no se vuelve a dibujar: se guarda una foto y encima solo se mueven autos y gente (`js/vida.js`, sección «mapa en pausa»). No uses `flat` en los programas de dibujo: en Windows duplicaba el costo de cada cuadro.
10. **Resumen.** Al terminar cada mandato ves tu popularidad, presupuesto, obras, aciertos y desaciertos, con una tarjeta para copiar como imagen. Con 45% de aprobación y buena reputación puedes postular al siguiente cargo.
11. **Tu rival.** Un personaje inventado te critica al cerrar cada periodo, según lo que hiciste mal. Puedes responderle sin gastar agenda. Mientras más fuerte llega a la campaña, menos votos tienes.
12. **Debate.** Antes de cada elección respondes cuatro ataques sobre tu propia gestión y haces una pregunta, con 20 segundos por respuesta. No hay azar: ganan las respuestas ciertas. También se puede jugar sin reloj.
13. **Ingresos.** Cada pendiente que resuelves hace entrar una parte del dinero del periodo, y el resto llega al cierre. En la sección Ingresos ves de dónde sale, haces gestiones para conseguir más (2 por semestre en el distrito, 3 por año después) y sigues las metas que premia el Ministerio de Economía. El dinero rápido casi siempre cuesta aprobación, reputación o ingresos futuros.
14. **Deudas y quiebra.** Cada obra terminada cuesta todos los periodos: luz, agua, limpieza y personal. Esa cuenta llega al cerrar, y antes de empezar una obra ves cuánto será. Si no te alcanza, lo que falta queda como deuda, con intereses: no pagas sueldos, tus obras se paralizan y no puedes empezar otras. Tres cierres seguidos con deuda en el distrito, o dos en Lima y la presidencia, terminan en quiebra y dejas el cargo. Sales pagando en Ingresos, bajando el gasto en servicios o consiguiendo dinero. Una vez por mandato puedes pedir más tiempo. El juego te avisa para cuántos periodos alcanza el dinero si sigues gastando igual.
15. **Crisis.** Después del primer año, una o dos veces por mandato (hasta tres si gobiernas mal), salta una ventana de último minuto con una escena animada: audio filtrado, allanamiento, reportaje, extorsión, desalojo, desastre, un aliado que se voltea y, en la presidencia, paro, renuncia del gabinete o pedido de vacancia. La noticia ya cuesta algo al aparecer y tienes 15 segundos para decidir (20 en los desastres); si no respondes, pasa lo peor. No hay sorteo en el resultado: ves de qué depende cada opción, pero no si te alcanza. Lo que tapas vuelve en la campaña. El allanamiento llega solo con riesgo legal crítico. También se puede jugar sin reloj.
16. **Bajo la mesa.** El lado oscuro es opcional. Puedes cobrar el diezmo de una obra (10% o 20%, y la obra sale peor), comprar votos en el concejo, pasar sobres cuando una obra va a votación, presionar a un juez y pagar víveres en campaña. A veces alguien te busca para ofrecértelo: puedes aceptar, irte o denunciarlo. Lo que cobras es dinero escondido y no paga obras ni deudas. Cada trampa deja a una persona que lo sabe. Algunas callan siempre y otras se cansan: un periodo antes de hablar se ponen nerviosas y puedes pagarles, cada vez más caro. Lo que declaran suma pruebas: con 30 se abre un caso y con 60 la Fiscalía pide tu prisión, con un periodo para reaccionar. Puedes presionar al juez, confesar o esperar. Las pruebas se enfrían de a pocos si nadie más habla. Al dejar el cargo, los que sabían pueden hablar y llevarte preso después.
17. **Puntaje.** Al dejar cada cargo recibes hasta 1000 puntos: aprobación, obras, promesa, problemas resueltos (o metas del plan en la Gestión detallada) y cuentas sin deudas. Restan las deudas, las trampas, un caso abierto en la Fiscalía y dejar el cargo antes de tiempo. En el resumen ves de dónde sale cada punto.
18. **Logros.** Son 26 y se ganan jugando. Al ganar uno sale un aviso, y en Logros y puntajes ves los que tienes, los que faltan y tu mejor puntaje en cada cargo. Cada logro da una imagen para compartir. Las partidas de prueba no cuentan.
19. **Ranking.** Hay una tabla por distrito, una de Lima y una de presidentes, separadas por modo de juego. Eliges un apodo y entran tus mejores puntajes; después, tus récords se envían solos. El servidor vuelve a calcular cada puntaje y rechaza lo que las reglas no permiten. Eso dificulta las trampas, pero no las impide del todo.
20. **Sonidos.** Notas cortas y suaves avisan logros, pérdidas, votaciones, inauguraciones, accidentes y elecciones. El botón del parlante los apaga, y el juego recuerda tu elección.

21. **Cuenta.** Es opcional. Con «Continuar con Google» tu partida, tus logros y tu apodo te siguen a otro equipo, y varias personas pueden usar la misma computadora. Si jugaste en dos equipos a la vez, eliges con qué partida seguir. Los logros se suman. Al cerrar sesión, lo tuyo sale de ese equipo.

Sin cuenta, la partida, los logros y los puntajes se guardan solo en el navegador, y lo único que sale de ahí es lo que mandas al ranking con tu apodo.

## Levantarlo

Necesitas Node 18 o superior. No hay nada que instalar.

    npm start

Abre http://localhost:5173. Para usar otro puerto: `node servidor.js 8080`. El visor de mapas (MapLibre) viene en `externo/`; solo las letras se cargan de internet. Abrir `index.html` con doble clic no funciona: el navegador no deja leer los datos del mapa.

En `localhost`, la pantalla de inicio tiene botones para probar directamente la presidencia o la alcaldía de Lima. No salen en la versión publicada y guardan su partida aparte.

Para jurar con la voz necesitas un navegador con reconocimiento de voz, como Chrome o Edge, y darle permiso al micrófono. Chrome manda el audio a su propio servicio para convertirlo en texto. Sin eso, el botón hace lo mismo.

## Dónde está cada cosa

| Archivo | Qué contiene |
| --- | --- |
| `js/distritos.js` | Los problemas, obras y decisiones comunes a todos, y cinco distritos: Chorrillos, San Juan de Lurigancho, Miraflores, Villa El Salvador y Comas. |
| `js/distritos-lima.js` | Los otros 37 distritos: zonas, temas locales y decisiones propias. |
| `js/contenido.js` | Lima, la presidencia, la campaña, los perfiles y las bancadas. |
| `js/motor.js` | Las reglas. No toca la pantalla. Ahí está también la votación del concejo y del Congreso (`votos`). |
| `js/calles.js` | Las cuadras que se pueden pavimentar: cómo está cada una, cuánto cuesta, a quién beneficia y qué tramo conviene. |
| `js/postes.js` | Qué calles están a oscuras, qué alumbra cada grupo de postes y dónde conviene ponerlos. |
| `js/agua.js` | Qué casas de los cerros no tienen agua, hasta dónde baja desde el reservorio y por dónde va la tubería. |
| `js/comedores.js` | Los comedores, los minutos de viaje por las calles y qué parada conviene. |
| `js/reclamos.js` | Los reclamos que crecen: cómo cambia un problema cuando ya es protesta y qué dice la portada. Cuándo vuelven se decide en `cierra`, en `js/motor.js`. |
| `js/detalle.js` | Textos y números de la Gestión detallada: metas, etapas, unidades, asesores, convenios. |
| `js/gestion.js` | Las reglas de la Gestión detallada. `motor.js` la llama donde ese modo cambia algo. |
| `js/gestion-ui.js` | Las pantallas propias de la Gestión detallada. |
| `js/cargos.js` | Textos y números de la Gestión detallada en Lima y en la presidencia. |
| `js/altos.js` | Reglas que solo existen en esos dos cargos: acuerdos, ATU, censura, Senado y emergencia. |
| `js/altos-ui.js` | Sus pantallas. |
| `js/amano.js` | La pantalla de las obras que se trazan en el mapa, menos pavimentar, que está en `ui.js`. |
| `js/mapa.js` | El dibujo del mapa. |
| `js/ciudad.js` | La ciudad en 3D: casas, techos, tanques, sombras y árboles. Baja de `datos/ciudad/` y dibuja solo lo que está cerca de lo que miras. Los nombres de calles y lugares están en `js/mapa.js` (`letras`). |
| `js/altura.js` | El relieve: baja la altura real del suelo de `datos/alturas/`, levanta los cerros y dice a qué altura va cada casa, árbol, auto y persona. |
| `js/vida.js` | Vehículos, semáforos, personas y accidentes en 3D sobre el mapa. En Lima y el Perú las calles salen de los cuadros de la ciudad, y el sentido de las avenidas y los semáforos, de `datos/ciudad/vida.json`. |
| `js/ceremonia.js` | La juramentación al asumir cada cargo y las inauguraciones. |
| `js/crisis.js` | Los textos y números de las crisis. Cuándo salen se decide en `js/motor.js` (`abreCrisis`, `planeaCrisis`). |
| `js/escenas.js` | Los dibujos animados de cada crisis. El movimiento está al final de `estilo.css`. |
| `js/ultimominuto.js` | La ventana de las crisis, con su reloj. |
| `js/rival.js` | Los textos del rival: nombres, estilos, críticas y respuestas. |
| `js/causas.js` | De qué depende cada opción: gerente, gasto, vecinos, apoyo político, reputación y más. |
| `js/gerentes.js` | Los textos y números de los gerentes: tipos, virtudes y defectos. |
| `js/ingresos.js` | De dónde sale el dinero en cada cargo, las gestiones para conseguir más y sus montos. |
| `js/quiebra.js` | Cuánto cuesta mantener cada obra y qué pasa en cada cierre con deuda. Las reglas están en `js/motor.js` (`cuentas`, `alcance`, `fijo`). |
| `js/oscuro.js` | Los textos y números del lado oscuro. Las reglas están en `js/motor.js` (`turbio`, `sombra`, `epilogo`). |
| `js/bajomesa.js` | Las escenas del lado oscuro (maletín, sobres, juez, testigo, prisión) y su ventana. |
| `js/debate.js` | El debate animado. Sus preguntas se arman en `js/motor.js` (`armaDebate`). |
| `js/respuestas.js` | La animación de cada respuesta al rival: los dibujos del debate, qué frase usa cada uno (`FRASES`) y las tres escenas de las críticas (cifras, zona y radio). |
| `js/sonido.js` | Los sonidos y el botón para apagarlos. Se generan con código, sin archivos de audio. |
| `js/resumen.js` | El resumen de cada mandato y las tarjetas para copiar como imagen. |
| `js/logros.js` | Los números del puntaje y la lista de logros con lo que pide cada uno. Si cambias los números del puntaje, sube `VERSION`. `ficha` arma los datos de un mandato, listos para un ranking en internet. |
| `js/logros-ui.js` | El aviso, la pantalla de logros y puntajes, y la imagen de cada logro. |
| `js/ranking-ui.js` | La pantalla del ranking, el apodo y el envío. |
| `api/ranking.js` | El servicio del ranking. Vercel lo publica en `/api/ranking`. |
| `ranking/revisa.js` | Lo que se revisa de cada mandato y de cada apodo antes de aceptarlo. |
| `ranking/base.js` | La conexión con la base, el freno de pedidos y la reserva de apodos. |
| `js/cuenta.js` | Dónde guarda cada persona lo suyo en el navegador y cuándo se sube. |
| `js/cuenta-ui.js` | Las pantallas de la cuenta. |
| `js/cuenta-id.js` | El ID de cliente de Google. Es público. |
| `api/cuenta.js` | El servicio de cuentas. Vercel lo publica en `/api/cuenta`. |
| `cuenta/google.js` | Comprueba el pase firmado por Google. |
| `privacidad.html` | Qué se guarda y cómo borrarlo. Cámbiala si guardas algo más. |
| `/_vercel/insights/script.js` | Cuenta las visitas (Vercel Web Analytics). Lo pone Vercel al publicar; no está en la carpeta ni necesita `npm`. Si creas otra página, copia las dos etiquetas de `index.html`. |
| `ranking/falso.js` | La base de mentira que usa `npm start`. |
| `js/fotos.js` | Las fotos de cada obra inaugurada y el álbum que las muestra. |
| `js/firma.js` | La firma que dibujas en cada resolución. Se guarda solo en tu navegador. |
| `js/ui.js` | Las pantallas. |
| `estilo.css` | Colores, tamaños y animaciones. |
| `icono.svg`, `icono.png` | El ícono de la pestaña. `node herramientas/icono.js` vuelve a dibujar el SVG. |
| `compartir.jpg` | La imagen que sale al compartir el enlace. El título, la descripción y la dirección están al inicio de `index.html`. |
| `servidor.js` | El servidor local de `npm start`. |
| `datos/` | Mapas ya procesados. |
| `herramientas/` | Scripts de Python que generaron `datos/` desde Overture Maps. |
| `pruebas/detalle.js` | Juega mandatos de la Gestión detallada: `node pruebas/detalle.js comas 100`. |
| `pruebas/simular.js` | Juega miles de partidas para medir la dificultad: `npm run simular`, o `node pruebas/simular.js comas` para un solo distrito. |
| `pruebas/logros.js` | Comprueba el puntaje y los logros, y mide qué tan difícil es cada uno: `node pruebas/logros.js comas 40`, o `reglas` para solo comprobar. |
| `pruebas/ranking.js` | Comprueba el ranking con partidas jugadas y con trampas: `node pruebas/ranking.js`. |
| `pruebas/cuenta.js` | Comprueba entrar, guardar, los choques entre equipos y borrar: `node pruebas/cuenta.js`. |
| `pruebas/respuestas.js` | Comprueba que cada respuesta del debate tenga su animación: `node pruebas/respuestas.js`. Córrela si cambias un texto de `armaDebate`. |
| `pruebas/oscuro.js` | Comprueba las reglas del lado oscuro: `node pruebas/oscuro.js`. |
| `pruebas/deudas.js` | Comprueba las reglas de deudas y quiebra: `node pruebas/deudas.js`. |

## El ranking en Vercel

Usa una base Upstash Redis conectada al proyecto desde el panel de Vercel, que pone sola las claves `KV_REST_API_URL` y `KV_REST_API_TOKEN`. No las escribas en el código. Después de conectar la base hay que volver a publicar. En tu computadora, `npm start` usa una base de mentira que se borra al apagarlo.

Para borrar a alguien, en el explorador de datos de Upstash busca su código en `gp:nombres` (al lado de su apodo) y quítalo de la tabla, por ejemplo `gp:v1:rapida:distrito:comas`. De cada jugador se guarda el apodo, un código, el puntaje, la aprobación, las obras y la fecha.

Si agregas distritos o cambias zonas, turnos o topes de obras, corre `node pruebas/ranking.js`: si rechaza partidas reales, ajusta `ranking/revisa.js`.

## Las cuentas

Usan la misma base que el ranking. El ID de cliente de Google está en `js/cuenta-id.js`. Se administra en [Google Auth Platform](https://console.cloud.google.com/auth/clients) como aplicación web, con los orígenes `https://gobiernape.vercel.app`, `http://localhost` y `http://localhost:5173`. El secreto del cliente no se usa: no lo pongas en el código. Si cambia la dirección del juego, agrega la nueva en Google.

- En la base no hay correos ni nombres de Google, solo una huella del identificador. La sesión vive en una cookie que la página no puede leer.
- Una partida ocupa unos 8 KB. Se sube como mucho cada dos minutos y al salir de la página, para cuidar el plan gratis de Upstash (500 mil comandos al mes y 256 MB). Si se llega al tope, se sigue jugando con la copia del navegador.
- Una cuenta sin uso se borra al año. La sesión dura 90 días sin entrar.
- Con `npm start` hay dos cuentas de prueba, que se borran al apagar el juego. Para simular otro equipo, abre una ventana de incógnito.

## Gestión detallada

Se elige en el inicio, al lado de la Carrera rápida. Cada modo guarda su partida aparte. Los tres cargos se juegan mes a mes: 48 meses en el distrito, 48 en Lima y 60 en la presidencia (julio de 2036 a junio de 2041). Una partida vieja que ya estaba en Lima o en la presidencia termina ese cargo por años.

- **Presupuesto del año.** Hay una partida para obras y otra para vecinos. En diciembre armas la del año siguiente y la vota el concejo. Mover dinero entre partidas es libre dos veces al año; después cuesta apoyo. Si gastas menos de la mitad del dinero para obras, pierdes aprobación.
- **Obras por etapas.** Expediente, terreno, licitación, construcción y entrega. Se pagan mientras avanzan. Un mal expediente trae adicionales, fallas o una constructora que se va.
- **Servicios en la calle.** Patrullas, camiones y cuadrillas que se reparten por zona, a mano o solos. La cantidad depende del gasto en ese servicio.
- **Reuniones.** Tienes dos por mes para reclamos y gestiones de dinero. Lo demás lo puede atender tu equipo, bien o mal según su capacidad.
- **Plan de gobierno.** Eliges cuatro metas al empezar y se cobran al terminar.
- **Calendario.** Audiencia de rendición en mayo y setiembre, presupuesto participativo en junio, comedores en agosto, presupuesto en diciembre.
- **Convenios.** Policía, Lima, distritos vecinos, ciudad hermana y cooperación técnica.

Solo en Lima:

- **Acuerdos con alcaldes.** Uno por zona: patrullas, obras a medias o cuadrillas. Firman por tu aprobación, por dinero o por una obra prometida.
- **Directorio de la ATU.** Sesiona en febrero, julio y octubre. Son 8 votos y necesitas 5.

Solo en la presidencia:

- **Gabinete.** Las decisiones necesitan la firma de un ministro. Los técnicos no firman lo que sube mucho tu riesgo legal. Los diputados pueden censurar a un ministro: lo defiendes, renuncia o te juegas todo el gabinete.
- **Presupuesto.** Lo envías al Congreso en agosto y lo vota en noviembre. Si no lo vota, rige por decreto.
- **Senado.** Aprueba tratados, viajes y la prórroga de una emergencia.
- **Regiones.** Acuerdos con gobernadores y Consejo de Estado Regional en abril.
- **Disolver la Cámara de Diputados.** Solo si cayeron dos gabinetes por su voto, y nunca en el último año.

Dificultad (60 mandatos por estilo): puede postular desde Lima quien decide bien en 90% y quien acierta 6 de cada 10 en 57%. Termina la presidencia 65% y 23%. Prueba: `node pruebas/detalle.js lima 60` o `pais 60`.

Son supuestos del juego: que el Senado tiene la misma mezcla de bancadas que Diputados, cuándo un ministro se niega a firmar, qué pide cada voto de la ATU y que 3 de los 4 votos municipales son de Lima.

Los textos y números están en `js/detalle.js` y `js/cargos.js`, las reglas en `js/gestion.js` y `js/altos.js`, y las pantallas en `js/gestion-ui.js` y `js/altos-ui.js`. Dificultad: `node pruebas/detalle.js comas 100`. Quien decide bien puede postular a Lima en 75 a 97% de las partidas; quien acierta 6 de cada 10 veces, en 42 a 78%; al azar, casi nunca.

Los plazos, costos y puntos son números de juego. Es real quién aprueba qué, el calendario y las etapas. Que el alcalde mueva dinero entre partidas dos veces al año sin el concejo es una regla del juego.

## Qué es real y qué no

- Reales: calles y sus nombres, forma y lugar de los edificios, parques, estadios, playas y límites distritales y regionales. La altura de casi todos los edificios, sus colores y los tanques son inventados.
- En Lima y en el Perú ves de lejos la foto satelital y, al acercarte, la misma ciudad en 3D. En el resto del país hay casas y calles solo alrededor del centro de 14 ciudades.
- Los nombres de colegios, clínicas, mercados y otros lugares vienen de los mapas abiertos y pueden estar desactualizados o mal ubicados.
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
- Reales y simplificados: el alumbrado general de calles es tarea de la empresa eléctrica, y la municipalidad puede poner luz adicional si paga la instalación, la energía y el mantenimiento (Ley de Concesiones Eléctricas, artículo 94). En el juego solo ves lo que te toca a ti. Qué calles están a oscuras y dónde asaltan es inventado.
- Real: la altura del suelo que usa la obra de agua (Terrain Tiles, en `datos/*-alturas.json`, con un punto cada 70 a 180 metros). Se regenera con `herramientas/alturas.py`.
- Inventado y simplificado: qué casas no tienen agua. El juego supone que falta en las laderas de las zonas con menor puntaje, aunque muchas ya tienen. En la vida real, las obras de agua de Lima las hacen Sedapal y el Ministerio de Vivienda; que la municipalidad ponga dinero y dirija la obra es una libertad del juego.
- Real y simplificado: en Lima Metropolitana, las municipalidades distritales manejan el Programa de Complementación Alimentaria con dinero que transfiere el Midis. Los comedores del juego, sus nombres, comensales y ubicación son inventados, y el tráfico se ajusta para que la ruta sea un reto en distritos grandes y chicos.
- Inventado: qué cuadras son de tierra, tienen huecos o están bien. Se reparten según el puntaje de pistas de cada zona y cambian en cada partida. Los precios por metro son aproximados. Que las avenidas grandes no se elijan es una regla del juego.
- Inventados: el rival, bancadas, puntajes de cada zona, montos del presupuesto, personajes, gerentes y lo que pide cada opción.
- Regla del juego: la quiebra. En la vida real una municipalidad endeudada sigue funcionando y su alcalde no deja el cargo solo por eso. Los costos de mantener cada obra, los intereses y los plazos son inventados.
- Inventado: todo el lado oscuro. Sus personajes, partidos y casos no corresponden a nadie real, y los plazos de la Fiscalía son una regla del juego.
- Inventado: la portada del día. No corresponde a ningún diario real.

Datos de mapa: © colaboradores de OpenStreetMap y Overture Maps Foundation (ODbL). Relieve: Terrain Tiles en AWS. Foto satelital: contiene datos modificados de Copernicus Sentinel 2021-2026. Fotos del Perú y de las 14 ciudades: © ESA WorldCover 2021 (CC BY 4.0).

## La ciudad se transforma

Cada zona se ve según su puntaje (`MOTOR.calidad`): descuidada, arreglada (como se vio siempre), moderna y del futuro. `js/transforma.js` tiene los puntajes desde los que empieza cada nivel (`DESDE`), los colores del suelo (`TONO`) y las torres; `js/ciudad.js` dibuja las casas de cada nivel.

- Las torres salen al borde de las avenidas de cada distrito y reemplazan a las casas que estaban ahí. En Lima y el Perú cambian las casas, pero no hay torres.
- Con Chorrillos entero en el nivel más alto aparece una isla frente a la costa (`ISLA_DE`).
- El resumen del mandato en el distrito trae una foto del antes y el después. Usa `m.c0` y `m.c1`, los puntajes al empezar y al cerrar; las partidas guardadas antes no los tienen y se saltan esa pantalla.
