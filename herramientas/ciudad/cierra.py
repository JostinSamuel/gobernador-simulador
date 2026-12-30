# Comprime los cuadros. Terminan en .bin para que ningún servidor los descomprima por su cuenta
import json,glob,gzip,os,sys
from multiprocessing import Pool
J,S=sys.argv[1:3]; O=J+'/datos/ciudad'; os.makedirs(O,exist_ok=True)
def z(f): open(O+'/'+os.path.basename(f)[:-5]+'.bin','wb').write(gzip.compress(open(f,'rb').read(),9,mtime=0))
if __name__=='__main__':
    L=json.load(open(S+'/lista.json')); fs=[f'{S}/{n}.json' for n in L['l']]
    with Pool(4) as p: p.map(z,fs,chunksize=10)
    v=O+'/lista.json'; L['l']=sorted(set(L['l'])|(set(json.load(open(v))['l']) if os.path.exists(v) else set())); json.dump(L,open(v,'w'),separators=(',',':'))
