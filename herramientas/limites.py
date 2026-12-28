# Uso: python3 limites.py zonas.json carpeta_datos
# zonas.json sale de: node -e "require('../js/contenido.js');console.log(JSON.stringify(Object.fromEntries(CONTENIDO.NIVELES.slice(1).map(n=>[n.fuente,n.zonas.map(z=>z.m)]))))"
import json, sys
from shapely.geometry import shape, mapping
from shapely.ops import unary_union
from shapely import set_precision
H = sys.argv[2].rstrip('/') + '/'; o = {}
for k, zs in json.load(open(sys.argv[1])).items():
    f = {x['properties']['n']: shape(x['geometry']) for x in json.load(open(H + k + '.json'))}; e = .002 if k != 'peru' else .02
    o[k] = [mapping(set_precision(unary_union([f[n].buffer(e) for n in z]).buffer(-e).simplify(e / 2).boundary, .0001)) for z in zs]
json.dump(o, open(H + 'limites.json', 'w'), separators=(',', ':'))
