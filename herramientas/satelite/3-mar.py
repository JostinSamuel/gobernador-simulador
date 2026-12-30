import json,os,numpy as np,rasterio
from rasterio.vrt import WarpedVRT
from rasterio.enums import Resampling as R
from concurrent.futures import ThreadPoolExecutor
from scipy import ndimage as nd
S=rasterio.open('lima.tif'); H,W=S.shape; h,w=H//2,W//2; T=S.transform*S.transform.scale(W/w,H/h); E=json.load(open('esc.json'))
def f(u):
    with rasterio.open(u.rstrip('/')+'/SCL.tif') as s, WarpedVRT(s,crs=3857,transform=T,width=w,height=h,resampling=R.nearest) as v: return v.read(1)
a=np.zeros((h,w),'int16'); v=a.copy()
for c in ThreadPoolExecutor(6).map(f,[u for t in E for u in E[t][:7 if t!='UN' else 4]]): a+=c==6; v+=~np.isin(c,[0,1,3,8,9,10])
m=nd.binary_closing((a>v*.4)&(v>0)|(v==0)&False,iterations=3); m[:, :3]|=False
# el brillo del sol confunde: rellena lo que no es tierra firme, dejando las islas grandes
lab,n=nd.label(m); big=np.argmax(np.bincount(lab.ravel())[1:])+1; m=lab==big
lab,n=nd.label(~m); t=np.bincount(lab.ravel()); chico=np.isin(lab,np.where(t<450)[0]); m|=chico
m=nd.binary_opening(m,iterations=2); m[:,:14]=m[:,14:15]; m[-14:]=m[-15:-14]; p=60; d=nd.distance_transform_edt(np.pad(m,p,mode='edge'))
d=np.where(d>0,d,0)*20; k=np.pad(m,p,mode='edge'); d=nd.distance_transform_edt(np.pad(k,2000,mode='edge'))[2000+p:-2000-p,2000+p:-2000-p]*20
np.save('mar.npy',np.clip(d,0,60000).astype('uint16')); from PIL import Image; Image.fromarray((m*255).astype('uint8')).resize((w//5,h//5)).save('mar.png'); print(m.mean())
