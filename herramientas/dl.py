import sys,time,json
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc, shapely
f=fs.S3FileSystem(anonymous=True,region='us-west-2')
W,S,E,N=-77.045,-12.265,-76.955,-12.145
def go(th,ty,cols):
  t0=time.time()
  d=ds.dataset(f"overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/",filesystem=f)
  cols=[c for c in cols if c in d.schema.names]
  b=(pc.field("bbox","xmin")<E)&(pc.field("bbox","xmax")>W)&(pc.field("bbox","ymin")<N)&(pc.field("bbox","ymax")>S)
  t=d.to_table(columns=cols+["geometry"],filter=b).to_pylist()
  for r in t: r["geometry"]=json.loads(shapely.to_geojson(shapely.from_wkb(r["geometry"])))
  json.dump(t,open(ty+".json","w"),default=str); print(ty,len(t),round(time.time()-t0),flush=True)
go(*[(a,b,c.split()) for a,b,c in [("divisions","division_area","names subtype class"),("divisions","division","names subtype class population"),("transportation","segment","names subtype class"),("base","land_use","names subtype class"),("base","water","names subtype class"),("base","land","names subtype class"),("base","infrastructure","names subtype class"),("places","place","names categories confidence")] if b==sys.argv[1]][0])
