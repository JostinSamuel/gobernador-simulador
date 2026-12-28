# Uso: python3 dist.py "Nombre" id  -> descarga capas de Overture a ./<id>/
import json,sys,math,os,urllib.request,shapely
import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc
from shapely.geometry import shape
n,i=sys.argv[1:3]; os.makedirs(i+'/dem',exist_ok=True)
D=[shape(r['geometry']) for r in json.load(open('lima.json')) if r['names']['primary']==n and r['subtype']=='locality'][0]
W,S,E,N=D.bounds; W-=.006;E+=.006;S-=.006;N+=.006
f=fs.S3FileSystem(anonymous=True,region='us-west-2')
b=(pc.field("bbox","xmin")<E)&(pc.field("bbox","xmax")>W)&(pc.field("bbox","ymin")<N)&(pc.field("bbox","ymax")>S)
for th,ty,c in [("divisions","division_area","names subtype class"),("divisions","division","names subtype class"),("transportation","segment","names subtype class"),("base","land_use","names subtype class"),("base","water","names subtype class"),("base","land","names subtype class"),("places","place","names categories confidence"),("buildings","building","height num_floors")]:
  d=ds.dataset(f"overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/",filesystem=f)
  t=d.to_table(columns=[x for x in c.split() if x in d.schema.names]+["geometry"],filter=b).to_pylist()
  for r in t: r["geometry"]=json.loads(shapely.to_geojson(shapely.from_wkb(r["geometry"])))
  json.dump(t,open(f'{i}/{ty}.json','w'),default=str); print(i,ty,len(t),flush=True)
z=14
def xy(lo,la): k=2**z; return int((lo+180)/360*k),int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*k)
x0,y0=xy(W,N);x1,y1=xy(E,S)
for x in range(x0,x1+1):
  for y in range(y0,y1+1): open(f'{i}/dem/{x}_{y}.png','wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png').read())
json.dump({'n':n,'b':[W,S,E,N],'t':[x0,x1,y0,y1]},open(i+'/meta.json','w')); print(i,D.bounds,D.area*1.19e4)
