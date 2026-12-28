import json,math,collections,numpy as np
from PIL import Image
from shapely.geometry import shape,Point,MultiPoint,mapping,box,LineString,MultiLineString
from shapely.ops import unary_union,voronoi_diagram,linemerge
from shapely.prepared import prep
from shapely import set_precision,make_valid
L=lambda t:json.load(open(t+'.json'))
nm=lambda r:(r.get('names') or {}).get('primary')
OUT='/root/juego/datos/'
if not __import__('os').path.isdir(OUT): OUT=__import__('os').path.expanduser('~/juego/datos/')
D=[shape(r['geometry']) for r in L('division_area') if nm(r)=='Chorrillos' and r['class']=='land'][0]
view=box(-77.05,-12.235,-76.96,-12.145)
A={'centro':[(-77.0213,-12.1709),(-77.0265,-12.1665),(-77.0275,-12.1735),(-77.0235,-12.179)],
'matellini':[(-77.0115,-12.177),(-77.004,-12.168),(-77.0135,-12.166),(-77.0125,-12.183),(-76.998,-12.178)],
'sangenaro':[(-77.0226,-12.1954),(-77.0205,-12.189),(-77.0265,-12.2005)],
'cedros':[(-77.0135,-12.203),(-77.0143,-12.1978)],
'navidad':[(-77.004,-12.1896),(-77.0066,-12.1883),(-77.009,-12.1935)],
'huertos':[(-77.0012,-12.2049),(-77.0015,-12.199)],
'delicias':[(-76.9926,-12.1988),(-76.992,-12.193)],
'pumacahua':[(-76.9834,-12.1949),(-76.9808,-12.1919),(-76.9829,-12.1866)],
'brisas':[(-76.9749,-12.1967),(-76.9791,-12.2027),(-76.9776,-12.2135)],
'encantada':[(-77.009,-12.2103),(-76.9939,-12.2181),(-76.989,-12.209),(-77.003,-12.2145)],
'morro':[(-77.0335,-12.181),(-77.0375,-12.1905),(-77.0332,-12.2010),(-77.030,-12.1865),(-77.0280,-12.2085)]}
pts=[(k,Point(p)) for k,v in A.items() for p in v]
vor=voronoi_diagram(MultiPoint([p for _,p in pts]),envelope=D.buffer(.05))
Z=collections.defaultdict(list)
for c in vor.geoms:
  for k,p in pts:
    if c.contains(p): Z[k].append(c)
Z={k:unary_union(v).intersection(D) for k,v in Z.items()}
# ajusta los límites de zona a avenidas y calles reales
from shapely.ops import polygonize
_l=[D.boundary]+[shape(r['geometry']) for r in L('segment') if r['class'] in('motorway','trunk','primary','secondary','tertiary','residential','unclassified') and shape(r['geometry']).intersects(D)]
_l+=[Z['morro'].boundary.intersection(D)]
_b=[b.intersection(D) for b in polygonize(unary_union(_l))]
_N=collections.defaultdict(list)
for b in _b:
  if b.area<=0: continue
  k=max(Z,key=lambda k:Z[k].intersection(b).area) if b.area>2e-6 else next((k for k in Z if Z[k].contains(b.representative_point())),'centro'); _N[k].append(b)
_ant=Z; Z={k:unary_union([x.buffer(1e-6) for x in v]) for k,v in _N.items()}
_r=D.difference(unary_union(list(Z.values()))); print('sin asignar',_r.area/D.area)
Z={k:unary_union([Z[k],_r.intersection(_ant[k])]).buffer(3e-5).buffer(-3e-5) for k in _ant}
Z={k:(max(g.geoms,key=lambda a:a.area) if g.geom_type=='MultiPolygon' and max(x.area for x in g.geoms)>.97*g.area else g) for k,g in Z.items()}
for _ in range(2):  # sin islas: cada retazo pasa a la zona vecina con más borde en común
  pr={k:(sorted(g.geoms,key=lambda a:-a.area) if hasattr(g,'geoms') else [g]) for k,g in Z.items()}
  base={k:[v[0]] for k,v in pr.items()}
  for k,v in pr.items():
    for x in v[1:]:
      q=max(base,key=lambda j:base[j][0].buffer(5e-5).intersection(x.buffer(5e-5)).area); base[q].append(x.buffer(2e-5))
  Z={k:unary_union(v).buffer(4e-5).buffer(-4e-5).intersection(D) for k,v in base.items()}
print('partes',{k:(len(g.geoms) if hasattr(g,'geoms') else 1) for k,g in Z.items()})
def rg(g,n=5):
  def f(c): return [f(x) for x in c] if isinstance(c[0],(list,tuple)) else [round(c[0],n),round(c[1],n)]
  m=mapping(g); return {'type':m['type'],'coordinates':f(m['coordinates'])}
def zn(p):
  for k,g in Z.items():
    if g.contains(p): return k
def feat(g,**p): return {'type':'Feature','properties':p,'geometry':rg(g)}
M={'zonas':[feat(g.simplify(.00003),id=k,c=[round(x,5) for x in (g.representative_point().x,g.representative_point().y)]) for k,g in Z.items()],'distrito':feat(D.simplify(.00003))}
# calles
cl={'motorway':0,'trunk':0,'primary':1,'secondary':2,'tertiary':3,'residential':4,'living_street':4,'unclassified':4,'service':5,'pedestrian':6,'footway':6,'path':6,'steps':6,'track':6}
br=collections.defaultdict(list); av=collections.defaultdict(list)
Db=D.buffer(.0004)
for r in L('segment'):
  k=cl.get(r['class']); 
  if k is None: continue
  g=shape(r['geometry'])
  if not g.intersects(view): continue
  ins=g.intersects(Db)
  if not ins and k>3: continue
  if k==5 or (k==6 and r['class']!='steps' and g.length<.0012): 
    if k==5 and g.length<.0008 or k==6: continue
  s=g.simplify(.000015).intersection(view)
  for x in (s.geoms if hasattr(s,'geoms') else [s]):
    if x.geom_type=='LineString': br[(k,ins)].append(x)
  n=nm(r)
  if n and ins and k in(1,2,3,4):
    z=zn(g.interpolate(.5,normalized=True))
    if z: av[(z,n)].append((k,g))
M['calles']=[]
for (k,i),v in br.items():
  g=linemerge(MultiLineString(v)); M['calles'].append(feat(g,k=k,d=int(i)))
# lugares
S=collections.defaultdict(lambda:collections.defaultdict(list))
for (z,n),v in av.items():
  k=min(a for a,_ in v); g=unary_union([b for _,b in v]); 
  if g.length>.003 and k<4 or g.length>.0045:
    q=g.interpolate(.5,normalized=True) if g.geom_type=='LineString' else max(g.geoms,key=lambda a:a.length).interpolate(.5,normalized=True)
    S[z]['via'].append((g.length*(3 if k<4 else 1),n,[round(q.x,5),round(q.y,5)],rg(g.simplify(.00002))['coordinates'] if g.geom_type!='LineString' else [rg(g.simplify(.00002))['coordinates']]))
verde=[];agua=[];arena=[];hum=[];esp=[]
for r in L('land_use'):
  g=shape(r['geometry']); 
  if 'Polygon' not in g.geom_type or not g.intersects(view): continue
  g=make_valid(g); s,c,n=r['subtype'],r['class'],nm(r); z=zn(g.representative_point())
  p=[round(g.representative_point().x,5),round(g.representative_point().y,5)]
  if s in('park','managed','horticulture') or c in('pitch','stadium','cemetery'):
    if g.intersects(D) and g.area>3e-9: verde.append(g)
  if c=='species_management_area': hum.append(('reserva',g))
  if c in('military','airfield','college','university','hospital'): esp.append(g)
  if z:
    if s=='park' and g.area>5e-8: S[z]['parque'].append((g.area*(5 if n else 1),n or 'Parque de barrio',p,rg(g.simplify(.00002))))
    if c=='school' and n: S[z]['colegio'].append((g.area,n,p))
for r in L('water'):
  g=shape(r['geometry'])
  if g.intersects(view) and r['class']!='swimming_pool':
    if 'Polygon' in g.geom_type and r['subtype']!='ocean': agua.append(g)
    elif r['class']=='ditch' and nm(r): M.setdefault('rio',[]).append(rg(g)['coordinates'])
oc=[make_valid(shape(r['geometry'])) for r in L('water') if r['subtype']=='ocean']
oc=[g for g in oc if 'olygon' in g.geom_type]; print('ocean',len(oc))
for r in L('land'):
  g=shape(r['geometry'])
  if not g.intersects(view): continue
  if r['class']=='beach' or r['class']=='sand':
    if 'Polygon' in g.geom_type:
      arena.append(g)
      z=zn(g.representative_point()) 
      if nm(r): S[z or 'x']['playa'].append((g.area,nm(r),[round(g.representative_point().x,5),round(g.representative_point().y,5)]))
  if r['class']=='wetland' and 'Polygon' in g.geom_type: hum.append(('h',g))
U=lambda a,e=.00002:rg(unary_union([make_valid(x) for x in a]).intersection(view).simplify(e))
def poly(g): 
  return g
M['verde']=U(verde);M['agua']=U(agua);M['arena']=U(arena);M['humedal']=U([g for _,g in hum]);M['especial']=U(esp)
big=box(-77.6,-12.7,-76.7,-11.9)
print('mar',[g.bounds for g in oc])
if oc: M['mar']=rg(unary_union([unary_union(oc).intersection(view.buffer(.03)).simplify(.00004),unary_union(oc).intersection(big).simplify(.0006).difference(view)]))
P=[]
for r in L('place'):
  g=shape(r['geometry'])
  if not D.contains(g): continue
  c=json.dumps(r.get('categories') or r.get('taxonomy') or {}); n=nm(r) or ''
  for kk,key in(('policia','olic'),('mercado','ercado'),('salud','entro de Salud'),('salud','osta '),('salud','CMI'),('muni','unicipalidad')):
    if key in n and (r.get('confidence') or 0)>.5: S[zn(g)][kk].append((r['confidence'],n,[round(g.x,5),round(g.y,5)]))
M['sitios']={z:{k:[list(x[1:]) for x in sorted(v,key=lambda x:-x[0])[:6 if k in('via','parque') else 5]] for k,v in s.items()} for z,s in S.items() if z}
json.dump(M,open(OUT+'chorrillos.json','w'),ensure_ascii=False,separators=(',',':'))
for z,s in M['sitios'].items():
  print(z,{k:[x[0] for x in v] for k,v in s.items()})
# edificios
rows=[];cnt=collections.Counter();DP=prep(D);ZP={k:prep(g) for k,g in Z.items()};ZI=list(Z)
rng=np.random.default_rng(7)
for r in L('building'):
  g=shape(r['geometry']); c=g.centroid
  if not DP.contains(c): continue
  a=g.area*1.19e10*1.017
  if a<30: continue
  z=next((i for i,k in enumerate(ZI) if ZP[k].contains(c)),0); cnt[ZI[z]]+=1
  s=g.simplify(.00002); co=list(s.exterior.coords)[:-1] if s.geom_type=='Polygon' else []
  if not 3<=len(co)<=8: co=list(g.minimum_rotated_rectangle.exterior.coords)[:-1]
  q=[(round((x+77.05)*1e5),round((y+12.24)*1e5)) for x,y in co]
  h=r['height'] or (r['num_floors'] or 0)*3 or float(rng.choice([3,3,6,6,9,12] if a<400 else [6,8,10,12]))
  if a>2500 and not r['height']: h=8
  row=[z,round(h),*q[0]]
  for u,w in zip(q,q[1:]): row+=[w[0]-u[0],w[1]-u[1]]
  rows.append(row)
print(len(rows),cnt)
open(OUT+'edificios.json','w').write('['+',\n'.join(json.dumps(r,separators=(',',':')) for r in rows)+']')
json.dump(ZI,open('zi.json','w'))
# relieve
T=np.vstack([np.hstack([np.asarray(Image.open(f'dem/{x}_{y}.png').convert('RGB')).astype(np.float32) for x in range(4685,4690)]) for y in range(8749,8754)])
E=T[...,0]*256+T[...,1]+T[...,2]/256-32768
from PIL import ImageFilter
gy,gx=np.gradient(np.asarray(Image.fromarray(E).resize((1280,1280)),dtype=np.float32),9.3)
sh=(-gx*.7-gy*.7)*2.2   # luz noroeste
sl=np.hypot(gx,gy)
al=np.clip(sl*1.5-.12,0,.75)*(E>12)
v=np.clip(.5+sh*.55*-1*-1,0,1)
im=np.dstack([np.clip(120+v*135,0,255),np.clip(90+v*130,0,255),np.clip(62+v*105,0,255),al*255]).astype(np.uint8)
Image.fromarray(im,'RGBA').save(OUT+'relieve.webp',quality=70)
n=2**14
lon=lambda x:x/n*360-180
lat=lambda y:math.degrees(math.atan(math.sinh(math.pi*(1-2*y/n))))
print('relieve',lon(4685),lat(8749),lon(4690),lat(8754),E.max())
# otros niveles
Lm=[r for r in L('lima') if r['class']=='land']
prov=[shape(r['geometry']) for r in Lm if nm(r)=='Lima' and r['subtype']=='county'][0]
out=[feat(shape(r['geometry']).simplify(.0015),n=nm(r)) for r in Lm if r['subtype']=='locality' and prov.buffer(.002).contains(shape(r['geometry']).representative_point())]
print(len(out),sorted(f['properties']['n'] for f in out))
json.dump(out,open(OUT+'lima.json','w'),ensure_ascii=False,separators=(',',':'))
