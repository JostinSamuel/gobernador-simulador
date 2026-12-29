Scripts usados una vez para generar `datos/`. Requieren `pip install pyarrow shapely numpy pillow`.

Para agregar un distrito de Lima:

1. `dl.py division_area` una vez, para tener `lima.json` con los límites.
2. `python3 dist.py "Nombre del distrito" id` descarga sus capas a `./id/`.
3. En `anclas.json`, agrega `id` con sus zonas y uno o más puntos `[lon, lat]` por zona.
4. `python3 armar.py id ../datos` crea `id.json`, `id-edificios.json` e `id-relieve.webp`.
5. `python3 infra.py` (una vez, semáforos de toda Lima) y `python3 vida.py ../datos id`, que crea `id-vida.json` con los semáforos y el sentido de las avenidas.
6. En `js/distritos-lima.js`, agrega sus zonas en `ZONAS` y un bloque `nuevo('id', {...})`. Cada opción lleva ocho datos; el último es su causa (ver `js/causas.js`).

Los 37 distritos de `js/distritos-lima.js` se hicieron por lote:

1. `python3 todo.py` baja una sola vez las capas de toda Lima a `pq/`.
2. `bash lote.sh id` toma nombre y zonas de `nuevos.json`, recorta el distrito con `corta.py` y corre `armar.py` y `vida.py`. El resultado queda en `sal/`.

Después de `armar.py` se corrigieron a mano algunos nombres de lugares y se agregó `giro` (ángulo de la cámara) y `zoom` en `meta`. Si vuelves a generar un distrito, revisa eso.

Chorrillos se hizo antes, con `dl.py <tipo>`, `dl2.py` y `build.py`. Los mapas de Lima y del Perú, con `dl3.py`, `vec.py` y `limites.py`.
