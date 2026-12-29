# Baja una vez las capas de toda Lima Metropolitana a pq/*.parquet
import sys,time,pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc, pyarrow.parquet as pq
f=fs.S3FileSystem(anonymous=True,region='us-west-2')
W,S,E,N=-77.21,-12.53,-76.60,-11.56
th,ty,c=sys.argv[1:4]
t0=time.time(); d=ds.dataset(f"overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/",filesystem=f)
b=(pc.field("bbox","xmin")<E)&(pc.field("bbox","xmax")>W)&(pc.field("bbox","ymin")<N)&(pc.field("bbox","ymax")>S)
t=d.to_table(columns=[x for x in c.split() if x in d.schema.names]+["bbox","geometry"],filter=b); pq.write_table(t,f'pq/{ty}.parquet',row_group_size=100000); print(ty,t.num_rows,round(time.time()-t0),flush=True)
