import json,time,math,io,urllib.request
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc, shapely
f=fs.S3FileSystem(anonymous=True,region='us-west-2')
R="overturemaps-us-west-2/release/2026-12-16.0/"
def q(p,cols,W,S,E,N,extra=None):
  d=ds.dataset(R+p,filesystem=f)
  b=(pc.field("bbox","xmin")<E)&(pc.field("bbox","xmax")>W)&(pc.field("bbox","ymin")<N)&(pc.field("bbox","ymax")>S)
  if extra is not None:b=b&extra
  t=d.to_table(columns=[c for c in cols if c in d.schema.names]+["geometry"],filter=b).to_pylist()
  for r in t: r["geometry"]=json.loads(shapely.to_geojson(shapely.from_wkb(r["geometry"])))
  return t
t=time.time()
b=q("theme=buildings/type=building/",["height","num_floors","class"],-77.045,-12.235,-76.965,-12.15); json.dump(b,open('building.json','w')); print('b',len(b),sum(1 for r in b if r['height']),time.time()-t,flush=True)
l=q("theme=divisions/type=division_area/",["names","subtype","class","region"],-77.3,-12.6,-76.55,-11.5,pc.field("subtype").isin(["locality","county","region"])); json.dump(l,open('lima.json','w'))
print(len(l),sorted((r['names']['primary'],r['subtype'],r['class']) for r in l))
import os;os.makedirs('dem',exist_ok=True)
z=14
def xy(lo,la):
  n=2**z;return (lo+180)/360*n,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
x0,y0=map(int,xy(-77.045,-12.15));x1,y1=map(int,xy(-76.965,-12.235))
for x in range(x0,x1+1):
  for y in range(y0,y1+1):
    open(f'dem/{x}_{y}.png','wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png').read())
print(x0,x1,y0,y1)
