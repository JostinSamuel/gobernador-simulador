# Semáforos, paraderos y postes reales de Overture para toda Lima -> infra.json
import json,shapely,collections
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc
f=fs.S3FileSystem(anonymous=True,region='us-west-2')
b=(pc.field("bbox","xmin")<-76.87)&(pc.field("bbox","xmax")>-77.09)&(pc.field("bbox","ymin")<-11.85)&(pc.field("bbox","ymax")>-12.27)
d=ds.dataset("overturemaps-us-west-2/release/2026-12-16.0/theme=base/type=infrastructure/",filesystem=f)
t=d.to_table(columns=['subtype','class','names','geometry'],filter=b).to_pylist()
print(collections.Counter(r['class'] for r in t).most_common(40))
o=[]
for r in t:
  if r['class'] in('traffic_signals','bus_stop','stop_position','street_lamp','railway_station','subway_station','bus_station','crossing'):
    c=shapely.from_wkb(r['geometry']).centroid; o.append([r['class'],round(c.x,6),round(c.y,6),(r['names'] or {}).get('primary')])
json.dump(o,open('infra.json','w'))
