import re,subprocess,json,time,numpy as np,rasterio
from concurrent.futures import ThreadPoolExecutor
def get(u): return subprocess.run(['curl','-s','--max-time','30',u],capture_output=True,text=True).stdout
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
YM=['2026/1','2026/2','2026/3','2026/4','2026/12','2025/1','2025/2','2025/3','2025/4','2025/12','2024/2','2024/3','2024/4']
def m(a):
    x=get(B+f'?list-type=2&prefix=sentinel-s2-l2a-cogs/18/L/{a[0]}/{a[1]}/&delimiter=/'); return re.findall(r'<Prefix>([^<]*L2A/)</Prefix>',x)
P=sum(ThreadPoolExecutor(16).map(m,[(t,y) for t in ('TM','TN','UM','UN') for y in YM]),[])
def c(p):
    n=p.rstrip('/').split('/')[-1]
    try: j=json.loads(get(B+p+n+'.json'))['properties']; return j.get('eo:cloud_cover',99),j.get('s2:nodata_pixel_percentage',0),B+p
    except Exception: return 999,0,p
R=list(ThreadPoolExecutor(24).map(c,P)); out={}
for t in ('TM','TN','UM','UN'):
    r=sorted((x for x in R if f'/L/{t}/' in x[2]),key=lambda x:x[0]+x[1]*.15)[:14]; out[t]=[x[2] for x in r]; print(t,len(r),[(round(x[0],1),round(x[1]),x[2].split('_')[-4]) for x in r])
json.dump(out,open('esc.json','w'))
