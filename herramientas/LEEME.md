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

## Foto satelital

Los scripts de `satelite/` se corren en orden, dentro de esa carpeta (`pip install rasterio numpy scipy pillow`). El primero elige las tomas de Sentinel-2 con menos nubes, el segundo las combina para quitar las nubes, el tercero separa el mar y el cuarto recorta `datos/<id>-satelite.webp`, `datos/satelite-lima.webp` y `datos/satelite.json`. Son imágenes gratuitas que piden el crédito que aparece al pie del mapa: no lo quites. Los archivos `datos/<id>-relieve.webp` ya no se usan.

## Ciudad en 3D

`ciudad/` arma `datos/ciudad/`: 631 cuadros de 0.02 grados con edificios, calles, usos del suelo, lugares y árboles de los 42 distritos y sus bordes (unos 39 MB). Necesita `pip install pyarrow shapely numpy` y unos 8 GB de memoria.

1. `python3 baja.py <tema> <tipo> "<columnas>" L/<tipo>.parquet -77.225 -12.545 -76.595 -11.555` baja de Overture Maps `building`, `segment`, `place`, `land_use` y `land`. Los comandos exactos están en `baja.sh`.
2. `python3 celdas.py <carpeta del juego> cuadros` reparte todo en cuadros.
3. `python3 cierra.py <carpeta del juego> cuadros` los comprime y los deja en `datos/ciudad/`.

### Perú

1. `python3 ciudades.py` baja a `C/` los datos de 14 ciudades y guarda sus límites en `cajas.json`.
2. `python3 celdas.py <carpeta del juego> cuadros2 C "$(cat cajas.json)"` y luego `python3 cierra.py <carpeta del juego> cuadros2` los agregan a `datos/ciudad/`.
3. `python3 fotos_peru.py <carpeta del juego>/datos` hace las fotos satelitales del Perú y de las ciudades, y las anota en `satelite.json` (necesita además `rasterio scipy pillow`).

Para agregar una ciudad, ponla en la lista `C` de `ciudades.py` y en `CIU` de `fotos_peru.py`, y repite lo de abajo.

### Relieve, semáforos y sentido de las avenidas

1. `python3 relieve.py <carpeta del juego>` crea `datos/alturas/` (16 MB) a partir de Terrain Tiles, para todos los cuadros de `datos/ciudad/lista.json`. Necesita `numpy scipy pillow`.
2. `python3 semaforos.py`, donde esté `cajas.json`, baja los semáforos de Lima y las ciudades a `semaforos.json`.
3. `python3 vida_ciudad.py <carpeta del juego> semaforos.json` crea `datos/ciudad/vida.json`.
