import json,glob,os,numpy as np,rasterio
from rasterio.warp import transform_bounds
from PIL import Image
from scipy import ndimage as nd
S=rasterio.open('lima.tif'); A=S.read(); 
D=np.load('mar.npy').astype('float32'); D=np.repeat(np.repeat(D,2,0),2,1); D=np.pad(D,((0,S.height-D.shape[0]),(0,S.width-D.shape[1])),mode='edge')
# Mar de un solo tono, más claro cerca de la orilla; la franja de la rompiente queda como en la foto
rng=np.random.default_rng(3)
for y in range(0,S.height,512):
    q=D[y:y+512]; k=np.clip((q-120)/330,0,1)[None]; e=np.exp(-q/1800)[None]; c=np.array([20,44,56],'float32')[:,None,None]*(1-e)+np.array([44,84,90],'float32')[:,None,None]*e+rng.normal(0,1.2,q.shape)[None]
    a=A[:,y:y+512].astype('float32'); osc=(a.sum(0)<150)&(nd.maximum_filter(q,9)>0); a=np.where((q>0)|osc,np.maximum(a,c),a)
    A[:,y:y+512]=np.clip(a*(1-k)+c*k,0,255).astype('uint8')
del D
I=~S.transform; T=S.transform
def tono(a):
    a=(a.astype('float32')/255)**.92; g=a.mean(2,keepdims=True); a=g+(a-g)*.88; return Image.fromarray((np.clip(a*.95+.015,0,1)*255).astype('uint8'))
out={}
def ll(x0,y0,x1,y1): # pixeles -> o,s,e,n
    a=T*(x0,y1); b=T*(x1,y0); return [round(v,6) for v in transform_bounds(3857,4326,a[0],a[1],b[0],b[1])]
tot=0
for f in sorted(glob.glob('../../datos/*.json')):
    d=json.load(open(f))
    if not isinstance(d,dict) or 'caja' not in d.get('meta',{}): continue
    n=os.path.basename(f)[:-5]; xs=[];ys=[]
    def rec(c):
        if isinstance(c[0],(int,float)): xs.append(c[0]);ys.append(c[1])
        else: [rec(k) for k in c]
    c=d['meta']['caja']; w=c[1][0]-c[0][0]; h=c[1][1]-c[0][1]; m=max(max(w,h)*.3,.028)
    b=transform_bounds(4326,3857,c[0][0]-m,c[0][1]-m,c[1][0]+m,c[1][1]+m)
    x0,y0=I*(b[0],b[3]); x1,y1=I*(b[2],b[1]); x0,y0=max(0,int(x0)),max(0,int(y0)); x1,y1=min(S.width,int(x1)),min(S.height,int(y1))
    im=tono(A[:,y0:y1,x0:x1].transpose(1,2,0)); k=min(1,2800/max(im.size)); 
    if k<1: im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    p=f'../../datos/{n}-satelite.webp'; im.save(p,quality=80,method=5); tot+=os.path.getsize(p); out[n]=ll(x0,y0,x1,y1); print(n,im.size,os.path.getsize(p)//1024,end=' | ')
im=tono(A.transpose(1,2,0)).resize((1500,round(1500*S.height/S.width)),Image.LANCZOS); im.save('../../datos/satelite-lima.webp',quality=76,method=5); out['lima']=ll(0,0,S.width,S.height)
json.dump(out,open('../../datos/satelite.json','w'),separators=(',',':')); im.resize((700,1038)).save('lima-chica.jpg'); print('\nlima',os.path.getsize('../../datos/satelite-lima.webp')//1024,'total MB',tot/1e6)
