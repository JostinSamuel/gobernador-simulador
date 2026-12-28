# Uso: python3 vida.py ../datos id...  Semáforos reales (infra.json, de infra.py) y sentido de cada vía -> <id>-vida.json
import json,sys,math,collections
from shapely.geometry import shape,Point,LineString
from shapely.strtree import STRtree
O=sys.argv[1].rstrip('/')+'/'; inf=[r for r in json.load(open('infra.json')) if r[0]=='traffic_signals']
KX=111320*math.cos(math.radians(12.1)); KY=110600
for i in sys.argv[2:]:
  M=json.load(open(f'{O}{i}.json')); D=shape(M['distrito']['geometry']).buffer(.0003); L=[]; sent={}
  for f in M['calles']:
    p=f['properties']
    if p['d']!=1 or p['k']>3: continue
    g=f['geometry']; cs=g['coordinates'] if g['type'][0]=='M' else [g['coordinates']]
    for j,c in enumerate(cs): L.append((p['k'],j,LineString([(x*KX,y*KY) for x,y in c])))
    sent[p['k']]=[0]*len(cs)
  T=STRtree([l for _,_,l in L])
  # Doble calzada: si hay otra calzada paralela a la izquierda, la vía va en el sentido del trazo (en el Perú se conduce por la derecha)
  for k,j,l in L:
    if k>2 or l.length<25: continue
    v=0; n=min(12,max(3,int(l.length/60)))
    for q in range(1,n+1):
      s=l.length*q/(n+1); a,b=l.interpolate(s-3),l.interpolate(s+3); h=math.hypot(b.x-a.x,b.y-a.y) or 1; ux,uy=(b.x-a.x)/h,(b.y-a.y)/h; px,py=(a.x+b.x)/2,(a.y+b.y)/2; best=None
      for sg in(1,-1):
        ray=LineString([(px-uy*4*sg,py+ux*4*sg),(px-uy*45*sg,py+ux*45*sg)])
        for t in T.query(ray,predicate='intersects'):
          o=L[t]
          if o[2] is l or abs(o[0]-k)>1: continue
          x=ray.intersection(o[2]); x=x if x.geom_type=='Point' else x.centroid; r=o[2].project(x); c,d=o[2].interpolate(max(0,r-3)),o[2].interpolate(r+3); m=math.hypot(d.x-c.x,d.y-c.y) or 1
          if abs(((d.x-c.x)*ux+(d.y-c.y)*uy)/m)>.95:
            w=math.hypot(x.x-px,x.y-py)
            if best is None or w<best[0]: best=(w,sg)
      if best: v+=best[1]
    if abs(v)>=max(2,n*.5): sent[k][j]=1 if v>0 else -1
  P=[Point(x*KX,y*KY) for _,x,y,_ in inf if D.contains(Point(x,y))]; S=[]; gr=[]
  for p in P:
    c=[(l.distance(p)+k*3,k,l) for t in T.query(p.buffer(30)) for k,_,l in [L[t]] if l.distance(p)<30]
    if not c: continue
    _,k,l=min(c,key=lambda x:x[0]); r=l.project(p); a,b=l.interpolate(max(0,r-4)),l.interpolate(r+4); an=math.degrees(math.atan2(b.y-a.y,b.x-a.x))%180
    g=next((n for n,q in enumerate(gr) if q[0].distance(p)<55),None)
    if g is None: gr.append((p,an)); g=len(gr)-1
    df=abs(an-gr[g][1]); df=min(df,180-df); S.append([round(p.x/KX,6),round(p.y/KY,6),round(an),g,int(df>45)])
  json.dump({'semaforos':S,'sentido':sent},open(f'{O}{i}-vida.json','w'),separators=(',',':')); print(i,len(S),'semáforos en',len(gr),'cruces', {k:(sum(1 for x in v if x),len(v)) for k,v in sent.items()})
