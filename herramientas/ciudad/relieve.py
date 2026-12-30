# python3 relieve.py <carpeta del juego>  → datos/alturas/<z>_<x>_<y>.bin y lista.json: altura del suelo para el relieve en 3D.
# Fuente: Terrain Tiles (elevation-tiles-prod, formato terrarium). Cada cuadro tiene 257 x 257 puntos, que caen justo en los bordes para que calcen con el vecino.
# Nivel 12 (38 m por punto) donde hay casas en 3D, 11 y 10 alrededor, y 7 para todo el país. Se guarda en pasos de U metros, como diferencias, con gzip.
import json,math,os,sys,gzip,shutil,urllib.request,concurrent.futures as cf,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G,map_coordinates
J=sys.argv[1]; SAL=J+'/datos/alturas'; T='/tmp/alturas'; os.makedirs(T,exist_ok=True); shutil.rmtree(SAL,ignore_errors=True); os.makedirs(SAL)
def fuente(k):
    z,x,y=k; f=f'{T}/{z}_{x}_{y}.png'
    if not os.path.exists(f):
        for i in range(4):
            try: b=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=60).read(); break
            except Exception:
                if i==3: raise
        t=f'{f}.{os.getpid()}'; open(t,'wb').write(b); os.replace(t,f)
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32); return np.maximum(a[...,0]*256+a[...,1]+a[...,2]/256-32768,0)
def xy(lo,la,z): n=2**z; return (lo+180)/360*n,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
U={12:.25,11:1,10:2,7:10}
def cubre(c,z): a,b=xy(c[0],c[3],z); d,e=xy(c[2],c[1],z); return {(z,x,y) for x in range(int(a),int(d)+1) for y in range(int(b),int(e)+1)}
def hace(k):      # se parte de la fuente un nivel más fina, con margen, y se promedia al paso del cuadro
    z,x,y=k; m=[(z+1,2*x+i,2*y+j) for j in(-1,0,1,2) for i in(-1,0,1,2)]; M=np.block([[fuente(m[j*4+i]) for i in range(4)] for j in range(4)]); mpp=156543*.977/2**(z+1); mar=M<=.5
    if z>=10:
        # En lo llano la fuente trae ruido de casas y árboles: ahí se alisa. En las laderas se respeta la forma.
        a,b=G(M,1.1),G(M,5); gy,gx=np.gradient(G(M,3),mpp); p=np.clip((np.hypot(gx,gy)-.035)/.07,0,1); M=a*p+b*(1-p); M[mar&(a<2)]=0
    else: M=G(M,1)
    q=np.arange(257)*2+256-.5; h=np.round(map_coordinates(M,np.meshgrid(q,q,indexing='ij'),order=1)/U[z]).astype(np.int32)
    d=h.copy(); d[:,1:]=h[:,1:]-h[:,:-1]; d[1:,0]=h[1:,0]-h[:-1,0]; b=gzip.compress(np.clip(d,-32768,32767).astype('<i2').tobytes(),9,mtime=0) if h.any() else b''
    if b: open(f'{SAL}/{z}_{x}_{y}.bin','wb').write(b)
    return k,len(b),round(int(h.max())*U[z])
L=json.load(open(J+'/datos/ciudad/lista.json')); o,p=L['o'],L['p']; ks=set()
for s in L['l']:
    i,j=map(int,s.split('_')); c=(o[0]+i*p,o[1]+j*p,o[0]+(i+1)*p,o[1]+(j+1)*p)
    for z,m in((12,.012),(11,.05),(10,.2)): ks|=cubre((c[0]-m,c[1]-m,c[2]+m,c[3]+m),z)
ks|=cubre((-82,-18.8,-68,.5),7)
if __name__=='__main__':
    with cf.ThreadPoolExecutor(32) as e: list(e.map(fuente,{(z+1,2*x+i,2*y+j) for z,x,y in ks for i in(-1,0,1,2) for j in(-1,0,1,2)}))
    with cf.ProcessPoolExecutor(4) as e: R=list(e.map(hace,sorted(ks),chunksize=4))
    json.dump({'u':U,'l':[f'{z}_{x}_{y}' for (z,x,y),n,_ in R if n],'mar':[f'{z}_{x}_{y}' for (z,x,y),n,_ in R if not n]},open(SAL+'/lista.json','w'),separators=(',',':'))
    for z in(12,11,10,7): q=[r for r in R if r[0][0]==z]; print(z,len(q),'cuadros',round(sum(r[1] for r in q)/1e6,2),'MB, alto máximo',max(r[2] for r in q))
