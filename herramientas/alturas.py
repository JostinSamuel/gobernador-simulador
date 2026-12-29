# python3 alturas.py [id ...]  → datos/<id>-alturas.json: altura del suelo en una rejilla, para la obra de agua.
# Fuente: Terrain Tiles (elevation-tiles-prod, formato terrarium), la misma del relieve. Baja los cuadros a una carpeta temporal.
import json,math,os,sys,glob,urllib.request,concurrent.futures as cf
import numpy as np
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','datos'); T='/tmp/alturas'; os.makedirs(T,exist_ok=True); Z=13; n=2**Z
ids=sys.argv[1:] or sorted({'chorrillos'}|{os.path.basename(f)[:-15] for f in glob.glob(D+'/*-edificios.json')})
xy=lambda lo,la:((lo+180)/360*n,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
def cuadro(k):
  f=f'{T}/{Z}_{k[0]}_{k[1]}.png'
  if not os.path.exists(f):
    b=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{k[0]}/{k[1]}.png',timeout=60).read(); open(f+'.t','wb').write(b); os.replace(f+'.t',f)
  a=np.asarray(Image.open(f).convert('RGB')).astype(float); return k,a[...,0]*256+a[...,1]+a[...,2]/256-32768
def puntos(g): return [p for q in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]) for p in q[0]]
for i in ids:
  d=json.load(open(f'{D}/{i}.json')); P=[p for z in d['zonas'] for p in puntos(z['geometry'])]; W,E=min(p[0] for p in P),max(p[0] for p in P); S,N=min(p[1] for p in P),max(p[1] for p in P)
  kx=111320*math.cos(math.radians((S+N)/2)); ky=110600; paso=70
  while (E-W)*kx/paso*(N-S)*ky/paso>26000: paso+=5
  nx,ny=int((E-W)*kx/paso)+2,int((N-S)*ky/paso)+2; x0,y0=map(int,xy(W,N)); x1,y1=map(int,xy(E+paso/kx*2,S-paso/ky))
  with cf.ThreadPoolExecutor(8) as ex: H=dict(ex.map(cuadro,[(x,y) for x in range(x0-1,x1+2) for y in range(y0-1,y1+2)]))
  M=np.block([[H[(x,y)] for x in range(x0-1,x1+2)] for y in range(y0-1,y1+2)]); h=[]
  for j in range(ny):
    for k in range(nx):
      a,b=xy(W+k*paso/kx,S+j*paso/ky); u,v=(a-x0+1)*256-.5,(b-y0+1)*256-.5; p,q=int(u),int(v); f,g=u-p,v-q; h.append(round(float((M[q,p]*(1-f)+M[q,p+1]*f)*(1-g)+(M[q+1,p]*(1-f)+M[q+1,p+1]*f)*g)))
  s=[h[0]]+[b-a for a,b in zip(h,h[1:])]
  json.dump({'o':[round(W,6),round(S,6)],'d':[round(paso/kx,8),round(paso/ky,8)],'nx':nx,'h':s},open(f'{D}/{i}-alturas.json','w'),separators=(',',':'))
  print(i,paso,nx,ny,min(h),max(h),os.path.getsize(f'{D}/{i}-alturas.json')//1000,'KB',flush=True)
