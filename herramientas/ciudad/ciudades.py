# Baja de Overture los datos de las ciudades principales del Perú (cajas de unos 7 km) y los junta en C/
import json,math,os,time,pyarrow as pa,pyarrow.dataset as ds,pyarrow.fs as fs,pyarrow.compute as pc,pyarrow.parquet as pq
from concurrent.futures import ThreadPoolExecutor
from functools import reduce
C=[(-79.03,-8.11),(-80.63,-5.19),(-79.84,-6.77),(-71.54,-16.4),(-75.73,-14.07),(-78.51,-7.16),(-77.87,-6.23),(-75.21,-12.07),(-74.22,-13.16),(-71.97,-13.52),(-70.02,-15.84),(-73.25,-3.75),(-74.55,-8.38),(-76.36,-6.49)]
B=[(round(x-.032,3),round(y-.032,3),round(x+.032,3),round(y+.032,3)) for x,y in C]; json.dump(B,open('cajas.json','w')); os.makedirs('C',exist_ok=True); t0=time.time()
def uno(a):
    th,ty,c=a; d=ds.dataset(f"overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/",filesystem=fs.S3FileSystem(anonymous=True,region='us-west-2'))
    q=reduce(lambda p,q:p|q,[(pc.field("bbox","xmin")<b[2])&(pc.field("bbox","xmax")>b[0])&(pc.field("bbox","ymin")<b[3])&(pc.field("bbox","ymax")>b[1]) for b in B])
    t=d.to_table(columns=c.split()+["geometry"],filter=q); pq.write_table(t,f'C/{ty}.parquet'); print(ty,t.num_rows,round(time.time()-t0),flush=True)
L=[('transportation','segment','names subtype class'),('places','place','names basic_category confidence operating_status'),('base','land_use','names subtype class'),('base','land','subtype class'),('buildings','building','names subtype class height num_floors')]
with ThreadPoolExecutor(5) as p: list(p.map(uno,L))
