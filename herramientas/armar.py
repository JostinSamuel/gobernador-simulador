# Uso: python3 armar.py id salida  (después de dist.py). Genera <id>.json, <id>-edificios.json y <id>-relieve.webp
import json,sys,math,collections,os,numpy as np
from PIL import Image
from shapely.geometry import shape,Point,MultiPoint,mapping,box,MultiLineString,LineString
from shapely.ops import unary_union,voronoi_diagram,linemerge,polygonize
from shapely.prepared import prep
from shapely.strtree import STRtree
from shapely import make_valid
I,OUT=sys.argv[1:3]; OUT=OUT.rstrip('/')+'/'
Mt=json.load(open(I+'/meta.json')); A=json.load(open('anclas.json'))[I]; UMBRAL={'cieneguilla':90,'pachacamac':120,'carabayllo':120,'ancon':120,'chaclacayo':120,'lurigancho':120,'puntahermosa':120,'puntanegra':60,'pucusana':90,'santamaria':25,'sanbartolo':90,'lurin':120}.get(I,350); ALTOS={'miraflores','sanisidro','jesusmaria','lince','magdalena','sanborja','pueblolibre','barranco','surquillo','sanmiguel'}; ORD=list(A)
L=lambda t:json.load(open(f'{I}/{t}.json')); nm=lambda r:(r.get('names') or {}).get('primary')
D=[shape(r['geometry']) for r in L('division_area') if nm(r)==Mt['n'] and r['subtype']=='locality' and r['class']=='land'][0]
W,S_,E,N=D.bounds; pad=.004; view=box(W-pad,S_-pad,E+pad,N+pad)
def rg(g,n=5):
  def f(c): return [f(x) for x in c] if len(c) and isinstance(c[0],(list,tuple)) else [round(c[0],n),round(c[1],n)]
  m=mapping(g); return {'type':m['type'],'coordinates':f(m['coordinates'])} if 'coordinates' in m else {'type':'MultiPolygon','coordinates':[f(mapping(x)['coordinates']) for x in g.geoms if x.geom_type=='Polygon']}
feat=lambda g,**p:{'type':'Feature','properties':p,'geometry':rg(g)}
seg=[(r['class'],nm(r),shape(r['geometry'])) for r in L('segment')]; seg=[x for x in seg if x[2].intersects(view)]
B=[]
DP=prep(D)
for r in L('building'):
  g=shape(r['geometry']); c=g.centroid
  if g.geom_type=='Polygon' and DP.contains(c) and g.area*1.21e10>=25: B.append((g,c,r['height'],r['num_floors']))
print(I,'edificios',len(B),flush=True)
# zonas: manzanas reales asignadas al centro de barrio más cercano; lo casi vacío queda como cerro
pts=[(k,Point(p)) for k,v in A.items() for p in v]
ln=[D.boundary]+[g for c,n,g in seg if c in('motorway','trunk','primary','secondary','tertiary','residential','unclassified') and g.intersects(D)]
bl=[b.intersection(D) for b in polygonize(unary_union(ln))]; bl=[b for b in bl if b.area>0]
tr=STRtree([c for _,c,_,_ in B]); Z=collections.defaultdict(list)
vor=voronoi_diagram(MultiPoint([p for _,p in pts]),envelope=D.buffer(.05)); V=collections.defaultdict(list)
for c in vor.geoms:
  for k,p in pts:
    if c.contains(p): V[k].append(c)
V={k:unary_union(v) for k,v in V.items()}
for b in bl:
  n=len(tr.query(b,predicate='contains')); km=b.area*1.21e4
  if km>.12 and n/km<1500:   # manzana enorme: partir por barrio; si casi no hay casas, es cerro
    dens=n/km
    if dens<UMBRAL and km>.3: Z['morro'].append(b); continue
    for k in V:
      x=V[k].intersection(b)
      if x.area>0: Z[k].append(x)
  else: Z[min(pts,key=lambda q:q[1].distance(b.representative_point()))[0]].append(b)
Z={k:unary_union([x.buffer(1e-6) for x in v]) for k,v in Z.items()}
for _ in range(3):
  pr={k:(sorted([a for a in g.geoms if a.geom_type=='Polygon'],key=lambda a:-a.area) if hasattr(g,'geoms') else [g]) for k,g in Z.items()}
  base={k:([v[0]] if k!='morro' else [x for x in v if x.area>1.5e-5] or [v[0]]) for k,v in pr.items()}
  for k,v in pr.items():
    for x in v:
      if any(x is y for y in base[k]): continue
      if x.area<1e-9: continue
      q=max(base,key=lambda j:sum(y.buffer(5e-5).intersection(x.buffer(5e-5)).area for y in base[j])); base[q].append(x.buffer(2e-5))
  Z={k:unary_union(v).buffer(4e-5).buffer(-4e-5).intersection(D) for k,v in base.items()}
used=None
for k in ORD+['morro']:
  if k in Z: Z[k]=Z[k] if used is None else Z[k].difference(used); used=Z[k] if used is None else used.union(Z[k])
ZL=ORD+(['morro'] if 'morro' in Z else []); ZP={k:prep(Z[k]) for k in ZL}
def zn(p):
  for k in ZL:
    if ZP[k].contains(p): return k
cen={}
cnt=collections.defaultdict(list)
bz=[]
for g,c,h,f in B:
  z=zn(c) or min(ZL,key=lambda k:Z[k].distance(c)); bz.append(z); cnt[z].append((c.x,c.y))
for k in ZL:
  if k in cnt:
    a=np.median(np.array(cnt[k]),axis=0); p=Point(a); p=p if Z[k].contains(p) else Z[k].representative_point(); cen[k]=[round(p.x,5),round(p.y,5)]
  else: p=Z[k].representative_point(); cen[k]=[round(p.x,5),round(p.y,5)]
M={'zonas':[feat(Z[k].simplify(.00003),id=k,c=cen[k]) for k in ZL],'distrito':feat(D.simplify(.00003))}
cl={'motorway':0,'trunk':0,'primary':1,'secondary':2,'tertiary':3,'residential':4,'living_street':4,'unclassified':4,'service':5,'pedestrian':6,'footway':6,'path':6,'steps':6,'track':6}
br=collections.defaultdict(list);av=collections.defaultdict(list);Db=prep(D.buffer(.0004))
e=.000015 if D.area*1.21e4<60 else .00003
for c,n,g in seg:
  k=cl.get(c)
  if k is None: continue
  i=Db.intersects(g)
  if not i and k>2: continue
  if k==5 and g.length<.0012 or k==6 and c!='steps': continue
  s=g.simplify(e).intersection(view)
  for x in (s.geoms if hasattr(s,'geoms') else [s]):
    if x.geom_type=='LineString' and not x.is_empty: br[(k,i)].append(x)
  if n and i and k in(1,2,3,4,0):
    z=zn(g.interpolate(.5,normalized=True))
    if z and z!='morro': av[(z,n)].append((k,g))
M['calles']=[feat(linemerge(MultiLineString(v)),k=k,d=int(i)) for (k,i),v in br.items()]
S=collections.defaultdict(lambda:collections.defaultdict(list))
R=lambda p:[round(p.x,5),round(p.y,5)]
for (z,n),v in av.items():
  k=min(a for a,_ in v)
  if k==0: continue
  g=unary_union([b for _,b in v]); 
  if g.length>.003 and k<4 or g.length>.0045:
    big=g if g.geom_type=='LineString' else max(g.geoms,key=lambda a:a.length)
    s=rg(g.simplify(.00002))['coordinates']; S[z]['via'].append((g.length*(3 if k<4 else 1),n,R(big.interpolate(.5,normalized=True)),s if g.geom_type!='LineString' else [s]))
ver=[];ag=[];ar=[];hu=[];es=[]
for r in L('land_use'):
  g=shape(r['geometry'])
  if 'Polygon' not in g.geom_type or not g.intersects(view): continue
  g=make_valid(g);s,c,n=r['subtype'],r['class'],nm(r);p=g.representative_point();z=zn(p)
  if (s in('park','managed','horticulture') or c in('pitch','stadium','cemetery')) and g.intersects(D) and g.area>5e-9: ver.append(g)
  if c in('military','airfield','college','university','hospital','industrial') : es.append(g)
  if z and z!='morro':
    if s=='park' and g.area>4e-8: S[z]['parque'].append((g.area*(5 if n else 1),n or 'Parque de barrio',R(p)))
    if c=='school' and n: S[z]['colegio'].append((g.area,n,R(p)))
for r in L('water'):
  g=shape(r['geometry'])
  if not g.intersects(view) or r['class']=='swimming_pool': continue
  if 'Polygon' in g.geom_type:
    if r['subtype']=='ocean': M.setdefault('_o',[]).append(make_valid(g))
    else: ag.append(g)
  elif nm(r) and 'Line' in g.geom_type:
    g=g.intersection(view); M.setdefault('rio',[]).extend(rg(x)['coordinates'] for x in (g.geoms if hasattr(g,'geoms') else [g]) if x.geom_type=='LineString')
for r in L('land'):
  g=shape(r['geometry'])
  if not g.intersects(view) or 'Polygon' not in g.geom_type: continue
  if r['class'] in('beach','sand'):
    ar.append(g); p=g.representative_point(); z=zn(p) or min(ORD,key=lambda k:Z[k].distance(p))
    if nm(r) and Z[z].distance(p)<.004: S[z]['playa'].append((g.area,nm(r),R(p)))
  if r['class']=='wetland': hu.append(g)
U=lambda a,e=.00002:rg(unary_union([make_valid(x) for x in a]).intersection(view).simplify(e))
for k,a in(('verde',ver),('agua',ag),('arena',ar),('humedal',hu),('especial',es)):
  if a: M[k]=U(a)
o=M.pop('_o',None)
if o: M['mar']=rg(unary_union([unary_union(o).intersection(view.buffer(.03)).simplify(.00004),unary_union(o).intersection(box(-77.6,-12.7,-76.7,-11.7)).simplify(.0006).difference(view)]))
for r in L('place'):
  g=shape(r['geometry']); n=nm(r) or ''
  if (r.get('confidence') or 0)<.55 or not DP.contains(g): continue
  z=zn(g)
  if not z or z=='morro': continue
  if n.startswith(('Mercado','Feria')) and len(n)<44: S[z]['mercado'].append((r['confidence'],n,R(g)))
def uniq(v,m):
  o=[];s=set()
  for x in sorted(v,key=lambda x:-x[0]):
    if x[1] in s and x[1]!='Parque de barrio': continue
    s.add(x[1]);o.append(list(x[1:]))
  return o[:m]
# una zona chica o sin nombres en el mapa se queda con sus calles más largas, para que siempre haya dónde ubicar un problema
for z in ORD:
  if S[z]['via']: continue
  v=sorted(((sum(b.length for _,b in w),n,w) for (y,n),w in av.items() if y==z),key=lambda x:-x[0])[:5]
  for l,n,w in v:
    big=max((b for _,b in w),key=lambda a:a.length); S[z]['via'].append((l,n,R(big.interpolate(.5,normalized=True)),[rg(b.simplify(.00002))['coordinates'] for _,b in w]))
M['sitios']={z:{k:uniq(v,7 if k in('via','parque') else 5) for k,v in S[z].items()} for z in ORD}
# relieve
x0,x1,y0,y1=Mt['t']
T=np.vstack([np.hstack([np.asarray(Image.open(f'{I}/dem/{x}_{y}.png').convert('RGB')).astype(np.float32) for x in range(x0,x1+1)]) for y in range(y0,y1+1)])
H=T[...,0]*256+T[...,1]+T[...,2]/256-32768; k=2**14
lon=lambda x:x/k*360-180
lat=lambda y:math.degrees(math.atan(math.sinh(math.pi*(1-2*y/k))))
gy,gx=np.gradient(H,9.3); sh=(-gx*.7-gy*.7)*2.2; al=np.clip(np.hypot(gx,gy)*1.5-.12,0,.75)*(H>12); v=np.clip(.5+sh*.55,0,1)
im=Image.fromarray(np.dstack([np.clip(120+v*135,0,255),np.clip(90+v*130,0,255),np.clip(62+v*105,0,255),al*255]).astype(np.uint8),'RGBA')
lim=1300
if max(im.size)>lim: q=lim/max(im.size); im=im.resize((int(im.width*q),int(im.height*q)))
im.save(OUT+I+'-relieve.webp',quality=45)
# edificios: en distritos muy densos se funden las casas pegadas
OX,OY=round(view.bounds[0],3),round(view.bounds[1],3); rng=np.random.default_rng(7); rows=[]
if len(B)>50000:
  par=collections.defaultdict(list)
  for (g,c,h,f),z in zip(B,bz): par[(z,int(c.x/.0006),int(c.y/.0006))].append(g)
  q=[]; G=len(B)>120000; b1,b2,mn=(.00003,.00003,110) if G else (.000012,.000008,45)
  for (z,_,_),gs in par.items():
    u=unary_union([g.buffer(b1,join_style=2) for g in gs]).buffer(-b2,join_style=2)
    for a in (u.geoms if hasattr(u,'geoms') else [u]):
      if a.geom_type=='Polygon' and a.area*1.21e10>mn: q.append((a,None,None,None,z))
else: q=[(*b,z) for b,z in zip(B,bz)]
for g,c,h,f,z in q:
  a=g.area*1.21e10; s=g.simplify(.00002 if len(q)<30000 else .00004); co=list(s.exterior.coords)[:-1]
  if not 3<=len(co)<=(8 if len(B)<=50000 else 14): co=list((g.minimum_rotated_rectangle if len(B)<=50000 else s.convex_hull.simplify(.00003)).exterior.coords)[:-1]
  p=[(round((x-OX)*1e5),round((y-OY)*1e5)) for x,y in co]
  if I in ALTOS and not h and not f: h=float(rng.choice([6,9,15,18,24,36] if a>250 else [6,6,9,12]))
  hh=h or (f or 0)*3 or float(rng.choice([3,3,6,6,9,12] if a<400 else [6,8,10,12]))
  if a>2500 and not h and I not in ALTOS: hh=8
  row=[ZL.index(z),round(hh),*p[0]]
  for u,w in zip(p,p[1:]): row+=[w[0]-u[0],w[1]-u[1]]
  rows.append(row)
open(OUT+I+'-edificios.json','w').write('['+',\n'.join(json.dumps(r,separators=(',',':')) for r in rows)+']')
xs=[c for k in ORD for c in cnt[k]]; xa=np.array(xs); pc=3 if D.area*1.21e4>100 else 1; lo=np.percentile(xa,pc,axis=0);hi=np.percentile(xa,100-pc,axis=0)
M['meta']={'orden':ZL,'origen':[OX,OY],'edificios':f'datos/{I}-edificios.json','relieve':f'datos/{I}-relieve.webp','cajaRelieve':[round(lon(x0),6),round(lat(y1+1),6),round(lon(x1+1),6),round(lat(y0),6)],'caja':[[round(float(lo[0]),4),round(float(lo[1]),4)],[round(float(hi[0]),4),round(float(hi[1]),4)]],'giro':[-20,-20],'zoom':0 if hi[1]-lo[1]>(hi[0]-lo[0])*1.1 else .15}
json.dump(M,open(OUT+I+'.json','w'),ensure_ascii=False,separators=(',',':'))
print(I,'bloques',len(rows),{k:len(v) for k,v in cnt.items()},M['meta']['caja'],[os.path.getsize(OUT+I+s)//1000 for s in('.json','-edificios.json','-relieve.webp')])
for z in ORD: print('  ',z,{k:[x[0] for x in v][:7] for k,v in M['sitios'][z].items()})
