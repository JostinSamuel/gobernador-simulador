import sys,time,pyarrow.dataset as ds,pyarrow.fs as fs,pyarrow.compute as pc,pyarrow.parquet as pq
f=fs.S3FileSystem(anonymous=True,region='us-west-2'); W,S,E,N=map(float,sys.argv[5:9])
th,ty,c,o=sys.argv[1:5]; t0=time.time()
d=ds.dataset(f"overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/",filesystem=f)
b=(pc.field("bbox","xmin")<E)&(pc.field("bbox","xmax")>W)&(pc.field("bbox","ymin")<N)&(pc.field("bbox","ymax")>S)
t=d.to_table(columns=c.split()+["geometry"],filter=b); pq.write_table(t,o); print(ty,t.num_rows,round(time.time()-t0),flush=True)
