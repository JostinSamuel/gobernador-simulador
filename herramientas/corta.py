# Uso: python3 corta.py "Nombre" id  -> recorta de pq/ (ver todo.py) las capas de un distrito a ./<id>/ y baja su relieve
import json,sys,math,os,time,urllib.request,shapely,pyarrow.parquet as pq,pyarrow.compute as pc
from concurrent.futures import ThreadPoolExecutor
from shapely.geometry import shape
n,i=sys.argv[1:3]; os.makedirs(i+'/dem',exist_ok=True)
W,S,E,N=[shape(r['geometry']) for r in json.load(open('lima.json')) if r['names']['primary']==n and r['subtype']=='locality'][0].bounds; W-=.006;E+=.006;S-=.006;N+=.006
F=[('bbox','xmin','<',E)]
for ty in 'division_area segment land_use water land place building'.split():
  q=pq.read_table(f'pq/{ty}.parquet'); b=q.column('bbox').combine_chunks(); m=pc.and_(pc.and_(pc.less(b.field('xmin'),E),pc.greater(b.field('xmax'),W)),pc.and_(pc.less(b.field('ymin'),N),pc.greater(b.field('ymax'),S)))
  t=q.filter(m).drop(['bbox']).to_pylist()
  for r in t: r['geometry']=json.loads(shapely.to_geojson(shapely.from_wkb(r['geometry'])))
  json.dump(t,open(f'{i}/{ty}.json','w'),default=str)
z=14; k=2**z
xy=lambda lo,la:(int((lo+180)/360*k),int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*k))
x0,y0=xy(W,N);x1,y1=xy(E,S)
def baja(p):
  f=f'{i}/dem/{p[0]}_{p[1]}.png'
  if os.path.exists(f): return
  for a in range(4):
    try: d=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{p[0]}/{p[1]}.png',timeout=30).read(); open(f,'wb').write(d); return
    except Exception as e: err=e; time.sleep(1+a)
  raise err
with ThreadPoolExecutor(8) as ex: list(ex.map(baja,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]))
json.dump({'n':n,'b':[W,S,E,N],'t':[x0,x1,y0,y1]},open(i+'/meta.json','w'))
