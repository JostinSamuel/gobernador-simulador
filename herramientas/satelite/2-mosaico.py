import json,os,sys,numpy as np,rasterio
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY='4',GDAL_HTTP_RETRY_DELAY='1',VSI_CACHE='TRUE',GDAL_HTTP_MULTIPLEX='YES')
from rasterio.vrt import WarpedVRT
from rasterio.transform import from_bounds as fb
from rasterio.warp import transform_bounds
from rasterio.windows import Window
from rasterio.enums import Resampling as R
from concurrent.futures import ThreadPoolExecutor
E=json.load(open('esc.json')); box=(-77.255,-12.565,-76.545,-11.535); b=transform_bounds(4326,3857,*box); px=10.24; W=int((b[2]-b[0])/px);H=int((b[3]-b[1])/px); T=fb(*b,W,H); print(W,H)
S=[(t,u) for t in E for u in E[t][:{'UN':6}.get(t,8)]]
N=24; hs=[H*i//N for i in range(N+1)]; Q=np.zeros((3,H,W),'uint8')
def lee(a):
    (t,u),(y0,y1)=a
    try:
        w=Window(0,y0,W,y1-y0)
        with rasterio.open(u.rstrip('/')+'/SCL.tif') as s, WarpedVRT(s,crs=3857,transform=T,width=W,height=H,resampling=R.nearest) as v: c=v.read(1,window=w)
        if not c.any(): return None
        with rasterio.open(u.rstrip('/')+'/TCI.tif') as s, WarpedVRT(s,crs=3857,transform=T,width=W,height=H,resampling=R.cubic) as v: x=v.read(window=w)
        mal=np.isin(c,[0,1,3,8,9,10])|(x.sum(0)==0); return x,mal
    except Exception as e: print('X',t,u[-30:],str(e)[:90]); return None
import time
for i in range(N):
    t0=time.time(); L=[r for r in ThreadPoolExecutor(24).map(lee,[(s,(hs[i],hs[i+1])) for s in S]) if r]
    X=np.stack([r[0] for r in L]).astype('float32'); M=np.stack([r[1] for r in L]); X[np.broadcast_to(M[:,None],X.shape)]=np.nan
    h=hs[i+1]-hs[i]
    def fila(r):
        a,z=r; return a,z,np.nanmedian(X[:,:,a:z],axis=0)
    import warnings; warnings.simplefilter('ignore')
    for a,z,m in ThreadPoolExecutor(4).map(fila,[(h*k//8,h*(k+1)//8) for k in range(8)]): Q[:,hs[i]+a:hs[i]+z]=np.nan_to_num(m)
    print(i,len(L),round(time.time()-t0),'vacio',(Q[:,hs[i]:hs[i+1]].sum(0)==0).mean(),flush=True); del X,L
with rasterio.open('lima.tif','w',driver='GTiff',width=W,height=H,count=3,dtype='uint8',crs=3857,transform=T,compress='deflate') as o: o.write(Q)
print('LISTO')
