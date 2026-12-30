# python3 vida_ciudad.py <carpeta del juego> semaforos.json  → datos/ciudad/vida.json: sentido de las avenidas y semáforos de cada cuadro, para los autos de Lima y el Perú.
# semaforos.json: lista de [lon, lat] de Overture (base/infrastructure, clase traffic_signals).
# Por cuadro: ["01210…", [[lon, lat, ángulo, cruce, fase], …]]. Un dígito por cada calle de tipo 0 a 2: 0 doble sentido, 1 sentido del trazo, 2 al revés.
import json,sys,math,gzip,collections,glob,os,numpy as np
from shapely.geometry import Point,LineString
from shapely.strtree import STRtree
from multiprocessing import Pool
J=sys.argv[1]; L0=json.load(open(J+'/datos/ciudad/lista.json')); o,p=L0['o'],L0['p']; KY=110600
SEM=collections.defaultdict(list)
for x,y in json.load(open(sys.argv[2])): SEM[(int((x-o[0])//p),int((y-o[1])//p))].append((x,y))
KS={tuple(map(int,s.split('_'))) for s in L0['l']}
def calles(k): return [(s[0],s[2]) for s in json.loads(gzip.open(f'{J}/datos/ciudad/{k[0]}_{k[1]}.bin').read())['S']]
def hace(k):
    i,j=k; KX=111320*math.cos(math.radians(o[1]+j*p)); S=[]
    for a in(-1,0,1):
        for b in(-1,0,1):
            if (i+a,j+b) in KS: S+=[(c,(a,b)==(0,0),LineString([(x*KX,y*KY) for x,y in l])) for c,l in calles((i+a,j+b)) if c<4]
    if not S: return k,'',[]
    T=STRtree([s[2] for s in S]); sen=''
    # Doble calzada: si hay otra calzada paralela a la izquierda, la vía va en el sentido del trazo (en el Perú se conduce por la derecha)
    for c,mio,l in S:
        if not mio or c>2: continue
        v=0; n=min(12,max(3,int(l.length/60)))
        if l.length>=25:
            for q in range(1,n+1):
                s=l.length*q/(n+1); a,b=l.interpolate(s-3),l.interpolate(s+3); h=math.hypot(b.x-a.x,b.y-a.y) or 1; ux,uy=(b.x-a.x)/h,(b.y-a.y)/h; px,py=(a.x+b.x)/2,(a.y+b.y)/2; best=None
                for sg in(1,-1):
                    ray=LineString([(px-uy*4*sg,py+ux*4*sg),(px-uy*45*sg,py+ux*45*sg)])
                    for t in T.query(ray,predicate='intersects'):
                        x=S[t]
                        if x[2] is l or abs(x[0]-c)>1: continue
                        z=ray.intersection(x[2]).centroid; r=x[2].project(z); d,e=x[2].interpolate(max(0,r-3)),x[2].interpolate(r+3); m=math.hypot(e.x-d.x,e.y-d.y) or 1
                        if abs(((e.x-d.x)*ux+(e.y-d.y)*uy)/m)>.95:
                            w=math.hypot(z.x-px,z.y-py)
                            if best is None or w<best[0]: best=(w,sg)
                if best: v+=best[1]
        sen+='0' if abs(v)<max(2,n*.5) else '1' if v>0 else '2'
    F=[]; gr=[]
    for x,y in SEM.get(k,[]):
        q=Point(x*KX,y*KY); c=[(l.distance(q)+a*3,l) for t in T.query(q.buffer(30)) for a,_,l in [S[t]] if l.distance(q)<30]
        if not c: continue
        l=min(c,key=lambda z:z[0])[1]; r=l.project(q); a,b=l.interpolate(max(0,r-4)),l.interpolate(r+4); an=math.degrees(math.atan2(b.y-a.y,b.x-a.x))%180; g=next((n for n,z in enumerate(gr) if z[0].distance(q)<55),None)
        if g is None: gr.append((q,an)); g=len(gr)-1
        df=abs(an-gr[g][1]); df=min(df,180-df); F.append([round(x,6),round(y,6),round(an),g+(i*7+j*13)%40,int(df>45)])
    return k,sen,F
if __name__=='__main__':
    with Pool(4) as P: R=P.map(hace,sorted(KS),chunksize=8)
    json.dump({f'{k[0]}_{k[1]}':[s,F] for k,s,F in R if s or F},open(J+'/datos/ciudad/vida.json','w'),separators=(',',':')); print(len(R),'cuadros,',sum(len(r[1]) for r in R),'avenidas,',sum(len(r[1])-r[1].count('0') for r in R),'con sentido,',sum(len(r[2]) for r in R),'semáforos,',os.path.getsize(J+'/datos/ciudad/vida.json')//1000,'KB')
