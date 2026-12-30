# semáforos de Lima y las 14 ciudades
import json,pyarrow.dataset as ds,pyarrow.fs as fs,pyarrow.compute as pc,shapely
from functools import reduce
B=json.load(open('cajas.json'))+[[-77.225,-12.545,-76.595,-11.555]]
d=ds.dataset("overturemaps-us-west-2/release/2026-12-16.0/theme=base/type=infrastructure/",filesystem=fs.S3FileSystem(anonymous=True,region='us-west-2'))
q=reduce(lambda p,q:p|q,[(pc.field("bbox","xmin")<b[2])&(pc.field("bbox","xmax")>b[0])&(pc.field("bbox","ymin")<b[3])&(pc.field("bbox","ymax")>b[1]) for b in B])
t=d.to_table(columns=["class","geometry"],filter=q&(pc.field('class')=='traffic_signals')); r=[[round(p.x,6),round(p.y,6)] for p in shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False))]; json.dump(r,open('semaforos.json','w')); print(len(r))
