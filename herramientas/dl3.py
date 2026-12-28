import json,shapely
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc
from shapely.geometry import shape,mapping
f=fs.S3FileSystem(anonymous=True,region='us-west-2')
d=ds.dataset("overturemaps-us-west-2/release/2026-12-16.0/theme=divisions/type=division_area/",filesystem=f)
t=d.to_table(columns=["names","subtype","region","geometry"],filter=(pc.field("country")=="PE")&(pc.field("class")=="land")&pc.field("subtype").isin(["region","county"])).to_pylist()
def fe(r,e):
  g=shapely.from_wkb(r["geometry"]).simplify(e)
  if g.geom_type=='MultiPolygon': 
    m=max(x.area for x in g.geoms); g=shapely.MultiPolygon([x for x in g.geoms if x.area>m*.01])
  g=shapely.set_precision(g,.001 if e<.01 else .01); return {"type":"Feature","properties":{"n":r["names"]["primary"]},"geometry":mapping(g)}
R=[fe(r,.02) for r in t if r["subtype"]=="region"]; print(len(R),sorted(x["properties"]["n"] for x in R))
C=[r for r in t if r["subtype"]=="county" and r["region"] in("PE-LIM","PE-LMA")]; print([(r["names"]["primary"],r["region"]) for r in C])
import os;o=os.path.expanduser('~/juego/datos/')
json.dump(R,open(o+'peru.json','w'),ensure_ascii=False,separators=(',',':'));json.dump([fe(r,.006) for r in C],open(o+'region.json','w'),ensure_ascii=False,separators=(',',':'))
