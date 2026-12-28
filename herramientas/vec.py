import json,shapely,os
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc
from shapely.geometry import mapping
f=fs.S3FileSystem(anonymous=True,region='us-west-2')
d=ds.dataset("overturemaps-us-west-2/release/2026-12-16.0/theme=divisions/type=division_area/",filesystem=f)
t=d.to_table(columns=["country","geometry"],filter=pc.field("country").isin(["EC","CO","BR","BO","CL","VE","AR","PY","GY"])&(pc.field("subtype")=="country")&(pc.field("class")=="land")).to_pylist()
o=[]
for r in t:
  g=shapely.make_valid(shapely.from_wkb(r["geometry"]).simplify(.05)).intersection(shapely.box(-90,-30,-55,14)); o.append({"type":"Feature","properties":{"n":r["country"]},"geometry":mapping(shapely.set_precision(g,.01))})
print([x["properties"] for x in o]);json.dump(o,open(os.path.expanduser('~/juego/datos/vecinos.json'),'w'),separators=(',',':'))
