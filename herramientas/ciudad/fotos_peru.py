# Foto satelital del Perú y de sus ciudades principales. Fuente: compuesto Sentinel-2 2021 de ESA WorldCover (sin nubes)
import sys,json,math,numpy as np,rasterio
from rasterio.windows import from_bounds
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from scipy import ndimage as nd
SAL=sys.argv[1]
CIU={'trujillo':(-79.03,-8.11),'piura':(-80.63,-5.19),'chiclayo':(-79.84,-6.77),'arequipa':(-71.54,-16.4),'ica':(-75.73,-14.07),'cajamarca':(-78.51,-7.16),'chachapoyas':(-77.87,-6.23),'huancayo':(-75.21,-12.07),'ayacucho':(-74.22,-13.16),'cusco':(-71.97,-13.52),'puno':(-70.02,-15.84),'iquitos':(-73.25,-3.75),'pucallpa':(-74.55,-8.38),'tarapoto':(-76.36,-6.49)}
def url(x,y):      # esquina suroeste
    n=f"{'S' if y<0 else 'N'}{abs(y):02d}{'W' if x<0 else 'E'}{abs(x):03d}"; return f"s3://esa-worldcover-s2/rgbnir/2021/{n[:3]}/ESA_WorldCover_10m_2021_v200_{n}_S2RGBNIR.tif"
def lee(b,W,H):
    out=np.zeros((4,H,W),'float32'); px=(b[2]-b[0])/W; py=(b[3]-b[1])/H
    def una(t):
        x,y=t; q=(max(b[0],x),max(b[1],y),min(b[2],x+1),min(b[3],y+1)); c0,c1=round((q[0]-b[0])/px),round((q[2]-b[0])/px); r0,r1=round((b[3]-q[3])/py),round((b[3]-q[1])/py)
        if c1<=c0 or r1<=r0: return 0
        try:
            with rasterio.open(url(x,y)) as d: out[:,r0:r1,c0:c1]=d.read([1,2,3,4],window=from_bounds(*q,d.transform),out_shape=(4,r1-r0,c1-c0),resampling=rasterio.enums.Resampling.average); return 1
        except rasterio.errors.RasterioIOError: return 0
    ts=[(x,y) for x in range(math.floor(b[0]),math.ceil(b[2])) for y in range(math.floor(b[1]),math.ceil(b[3]))]
    with ThreadPoolExecutor(12) as p: print(len(ts),'cuadros, con datos',sum(p.map(una,ts)),flush=True)
    return out
def color(a,claro=2900):
    v=np.clip(a[:3]/claro,0,1)**.72; g=v.mean(0,keepdims=True); v=np.clip(g+(v-g)*1.25,0,1); return (v*255)
def merc(a,b):     # filas parejas en Mercator, como las estira el mapa
    H=a.shape[1]; Y=lambda l:math.asinh(math.tan(math.radians(l))); ys=np.linspace(Y(b[3]),Y(b[1]),H); la=np.degrees(np.arctan(np.sinh(ys))); return a[:,np.clip((b[3]-la)/(b[3]-b[1])*(H-1),0,H-1).round().astype(int)]
def mar(a):       # mar: lo que no tiene datos y el agua oscura pegada a eso
    v=a.sum(0)==0; agua=v|((a[3]<1100)&(a[3]<a[2]*1.15)); e,n=nd.label(agua); q=np.unique(e[v]); m=np.isin(e,q[q>0]) if v.sum()>v.size*.004 else v; return nd.binary_closing(nd.binary_opening(m,iterations=1),iterations=2)|v
def funde(c,m): f=nd.gaussian_filter(m.astype('float32'),1.2)[None]; return c*(1-f)+MAR[:,None,None]*f
MAR=np.array([29, 50, 62],'float32')
with rasterio.Env(AWS_NO_SIGN_REQUEST='YES',AWS_REGION='eu-central-1',GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY=3):
    F={}
    b=(-81.8,-18.7,-68.2,.4); W=2400; H=round(W*(b[3]-b[1])/(b[2]-b[0])); a=lee(b,W,H); 
    c=merc(funde(color(a,2500),mar(a)),b)
    Image.fromarray(c.transpose(1,2,0).astype('uint8')).save(SAL+'/satelite-peru.webp',quality=80,method=6); F['peru']=b
    for k,(x,y) in CIU.items():
        b=(round(x-.13,3),round(y-.12,3),round(x+.13,3),round(y+.12,3)); W=1300; H=1200; a=lee(b,W,H); c=funde(color(a),mar(a)); Image.fromarray(c.transpose(1,2,0).astype('uint8')).save(f'{SAL}/satelite-{k}.webp',quality=78,method=6); F[k]=b
    j=json.load(open(SAL+'/satelite.json')); j.update({k:list(v) for k,v in F.items()}); json.dump(j,open(SAL+'/satelite.json','w'),separators=(',',':'))
