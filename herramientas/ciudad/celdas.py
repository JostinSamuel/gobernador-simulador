# Arma datos/ciudad/<columna>_<fila>.json: edificios, calles con nombre, usos del suelo, lugares y árboles por cuadros de 0.02 grados
import re,os,json,collections,glob,math,sys,time,numpy as np,shapely,pyarrow.parquet as pq
from shapely import STRtree
from shapely.geometry import shape
from shapely.ops import linemerge
from multiprocessing import Pool
T0=time.time(); say=lambda *a:print(*a,round(time.time()-T0),flush=True)
ORI=(-77.24,-12.56); PASO=.02; JUEGO,SAL=sys.argv[1],sys.argv[2]; ENT=sys.argv[3] if len(sys.argv)>3 else 'L'; CAJAS=json.loads(sys.argv[4]) if len(sys.argv)>4 else None
KY=1/110600; KX=1/111320/math.cos(math.radians(12.1))
tb=lambda n:pq.read_table(ENT+'/'+n+'.parquet'); nm=lambda r:(r['names'] or {}).get('primary')
celda=lambda x,y:(int((x-ORI[0])//PASO),int((y-ORI[1])//PASO))
dis=[shape(json.load(open(f'{JUEGO}/datos/{os.path.basename(f)[:-14]}.json'))['distrito']['geometry']).buffer(0) for f in glob.glob(JUEGO+'/datos/*-satelite.webp')]
zona=shapely.union_all([shapely.box(*c) for c in CAJAS]) if CAJAS else shapely.union_all(dis).buffer(.012); shapely.prepare(zona)
K={}
def k(t,w):
    for x in w.split(): K[x]=t
k('colegio','school elementary_school high_school preschool middle_school kindergarten'); k('uni','college_university'); k('iglesia','christian_place_of_worship place_of_worship'); k('salud','hospital health_care outpatient_care_facility'); k('mercado','market farmers_market'); k('super','supermarket grocery_store shopping_mall department_store'); k('banco','bank_or_credit_union'); k('farmacia','pharmacy_and_drug_store'); k('comida','restaurant fast_food_restaurant casual_eatery'); k('policia','police_station'); k('bomberos','fire_station'); k('muni','government_office'); k('grifo','gas_station'); k('museo','museum'); k('hotel','hotel')
# edificios
t=tb('building'); G=shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False)); mu=shapely.get_type_id(G)==6
for i in np.flatnonzero(mu): G[i]=max(G[i].geoms,key=lambda q:q.area)
ar=shapely.area(G)/KX/KY; C=shapely.centroid(G); ok=(ar>=14)&shapely.contains_xy(zona,shapely.get_x(C),shapely.get_y(C)); G,C,ar=G[ok],C[ok],ar[ok]
col=lambda c:np.array(t[c].to_pylist(),dtype=object)[ok]; cl,he,nf=col('class'),col('height'),col('num_floors'); n=len(G); say('edificios',n)
CL={'school':2,'kindergarten':2,'church':3,'chapel':3,'cathedral':3,'hospital':4,'university':7,'college':7,'apartments':1,'industrial':6,'warehouse':6,'retail':5,'commercial':5,'supermarket':5}
tipo=np.array([CL.get(c,0) for c in cl]); T=STRtree(G)
L=[(shapely.from_wkb(r['geometry']),r['class'],nm(r)) for r in tb('land_use').to_pylist()]; L=[(shapely.make_valid(a) if not a.is_valid else a,c,m) for a,c,m in L if a.geom_type in('Polygon','MultiPolygon') and zona.contains(a.centroid)]
for a,c,m in L:
    q={'school':2,'university':7,'hospital':4,'clinic':4}.get(c)
    if q:
        l=sorted(map(int,T.query(a,predicate='intersects')),key=lambda i:-ar[i])
        for j,i in enumerate(l):
            if not tipo[i]: tipo[i]=q if q!=4 or j==0 else 7
corto=lambda s:s if len(s)<33 else s[:33].rsplit(' ',1)[0]+'…'
pois=[]; vis=collections.defaultdict(list)
P=[r for r in tb('place').to_pylist() if nm(r) and (r['confidence'] or 0)>.55 and r['operating_status'] in(None,'open')]
for r in P:
    m=nm(r); q=shapely.from_wkb(r['geometry']); t1='mercado' if m.lower().startswith('mercado ') else K.get(r['basic_category'])
    if not t1 or not zona.contains(q) or re.search(r'vacuna|covid|\bs\.?a\.?c\b|\be\.?i\.?r\.?l\b|consultorio|abogad|contador|veterinari|mascota',m,re.I): continue
    if t1=='salud' and not re.search(r'hospital|cl[ií]nica|policl|posta|puesto de salud|centro (m[eé]dico|de salud|materno)|essalud|emergencia',m,re.I): continue
    if t1=='uni' and not re.search(r'universidad|instituto|escuela|senati|cetpro',m,re.I) or t1=='muni' and not re.search(r'municipalidad|agencia municipal|ministerio|reniec',m,re.I): continue
    ky=celda(q.x,q.y)
    if any(b[0]==t1 and abs(b[2]-q.x)+abs(b[3]-q.y)<9e-4 and (t1!='comida' or b[1]==m) for b in vis[ky]): continue
    e=[t1,corto(m),round(q.x,6),round(q.y,6),round(r['confidence'],2)]; vis[ky].append(e); pois.append((ky,e))
    if t1 in('colegio','iglesia','salud','mercado','super'):
        i=int(T.nearest(q))
        if G[i].distance(q)<8e-5 and not tipo[i]: tipo[i]={'colegio':2,'iglesia':3,'salud':4,'mercado':5,'super':5}[t1]
for a,c,m in L:
    if c in('stadium','hospital','clinic','cemetery','university','theme_park') and m: q=a.centroid; pois.append((celda(q.x,q.y),[{'stadium':'estadio','hospital':'salud','clinic':'salud','university':'uni'}.get(c,'parque'),corto(m),round(q.x,6),round(q.y,6),2]))
say('lugares',len(pois),collections.Counter(p[1][0] for p in pois))
# calles
kc={'motorway':0,'trunk':0,'primary':1,'secondary':2,'tertiary':2,'residential':3,'living_street':3,'unclassified':3,'service':4}
CA=collections.defaultdict(lambda:collections.defaultdict(list)); ave=[]
for r in tb('segment').to_pylist():
    c=kc.get(r['class'])
    if r['subtype']=='rail':
        if r['class'] in('subway','light_rail','tram','standard_gauge','rail'): c=5
    elif r['subtype']!='road': continue
    if c is None: continue
    a=shapely.set_precision(shapely.from_wkb(r['geometry']),1e-6)
    if a.is_empty or a.geom_type!='LineString' : continue
    q=a.interpolate(.5,normalized=True)
    if not zona.contains(q): continue
    CA[celda(q.x,q.y)][(c,nm(r) if c<4 else None)].append(a)
    if c<3: ave.append(a)
say('calles')
cer=np.zeros(n,bool); cer[np.unique(STRtree(ave).query(C,predicate='dwithin',distance=45*KY)[0])]=True
r1=np.random.default_rng(5); u=r1.random(n); pick=lambda l:np.array(l)[(u*len(l)).astype(int)]
f=np.where(cer,np.where(ar>90,pick([2,3,3,4,4,5,5,6,7]),pick([2,3,3,4])),pick([1,1,1,2,2,2,2,3,3])).astype(float)
f=np.where(tipo==1,pick([5,5,6,8,10]),f); f=np.where(ar>1200,2,f); f=np.where(tipo==3,2.2,f); f=np.where((tipo==5)|(tipo==6),1.8+u,f); h=f*2.85
for i in range(n):
    if he[i] is not None: h[i]=min(he[i],130)
    elif nf[i] is not None: h[i]=min(nf[i],45)*2.9
h=np.maximum(h,2.4); say('alturas reales',sum(x is not None for x in he),sum(x is not None for x in nf))
G=shapely.simplify(G,4e-6); cx,cy=shapely.get_x(C),shapely.get_y(C); ci=((cx-ORI[0])//PASO).astype(int); cj=((cy-ORI[1])//PASO).astype(int)
E=collections.defaultdict(list)
for i in range(n): E[(int(ci[i]),int(cj[i]))].append(i)
US='grass pitch garden park school stadium track cemetery playground university military plant_nursery meadow hospital theme_park recreation_ground golf_course pedestrian farmland orchard'.split()
Z=collections.defaultdict(list)
LA=tb('land').to_pylist(); A=collections.defaultdict(list); L2=[x for x in L if x[1] in US]
for r in LA:
    if r['class'] in('beach','sand','tree'):
        a=shapely.from_wkb(r['geometry']); q=a.centroid
        if not zona.contains(q): continue
        if r['class']=='tree': A[celda(q.x,q.y)].append([round(q.x,6),round(q.y,6)])
        elif a.geom_type in('Polygon','MultiPolygon'): L2.append((shapely.make_valid(a),'beach',None))
for a,c,m in L2:
    b=a.bounds; i0,j0=celda(b[0],b[1]); i1,j1=celda(b[2],b[3])
    if c in('pitch','track','stadium','playground') or (i0,j0)==(i1,j1): q=a.centroid; Z[celda(q.x,q.y)].append((c,a)); continue
    for i in range(i0,i1+1):
        for j in range(j0,j1+1):
            x,y=ORI[0]+i*PASO,ORI[1]+j*PASO; r=a.intersection(shapely.box(x,y,x+PASO,y+PASO))
            if r.area>1e-9: Z[(i,j)].append((c,r))
PP=collections.defaultdict(list)
for ky,e in pois: PP[ky].append(e)
say('reparto')
def pols(a):
    if a.geom_type=='Polygon': return [a]
    return [q for g in getattr(a,'geoms',[]) for q in pols(g)]
an=lambda c:[[round(x,6),round(y,6)] for x,y in c]
def hace(ky):
    i,j=ky; x0,y0=ORI[0]+i*PASO,ORI[1]+j*PASO; out=[]
    for b in E.get(ky,[]):
        p=shapely.get_coordinates(G[b].exterior)[:-1]; e=[int(tipo[b]),round(float(h[b]),1)]; X=Y=0
        for x,y in p:
            x,y=round((x-x0)*1e6),round((y-y0)*1e6); e+=[x-X,y-Y]; X,Y=x,y
        out.append(e)
    S=[]
    for (c,m),ls in sorted(CA.get(ky,{}).items(),key=lambda s:(s[0][0],s[0][1] or '')):
        g=linemerge(ls) if len(ls)>1 else ls[0]
        for a in ([g] if g.geom_type=='LineString' else g.geoms): S.append([c,m,an(a.coords)])
    z=[]
    for c,a in Z.get(ky,[]):
        for p in pols(a):
            p=shapely.simplify(p,5e-6)
            if p.area>2e-9 and p.geom_type=='Polygon': z.append([c,[an(r.coords) for r in [p.exterior,*p.interiors]]])
    # suelo urbano: alrededor de los edificios
    v=[b for di in(-1,0,1) for dj in(-1,0,1) for b in E.get((i+di,j+dj),[]) if x0-6e-4<cx[b]<x0+PASO+6e-4 and y0-6e-4<cy[b]<y0+PASO+6e-4]; U=[]
    if v:
        s=shapely.union_all(shapely.buffer(C[v],4.6e-4,quad_segs=2)).buffer(-1.6e-4).simplify(5e-5).intersection(shapely.box(x0-3e-6,y0-3e-6,x0+PASO+3e-6,y0+PASO+3e-6))
        dentro=shapely.box(x0+1e-5,y0+1e-5,x0+PASO-1e-5,y0+PASO-1e-5)
        for p in pols(s):
            if p.area<7e-7 and dentro.contains(p): continue      # casas sueltas: queda el terreno de la foto
            U.append([an(r.coords) for r in [p.exterior,*[q for q in p.interiors if shapely.Polygon(q).area>8e-7]]])
    if not(out or S or z): return None
    d={'E':out,'S':S,'Z':z,'U':U,'P':sorted(PP.get(ky,[]),key=lambda e:-e[4]),'A':A.get(ky,[])}; f=f'{SAL}/{i}_{j}.json'; json.dump(d,open(f,'w'),separators=(',',':'),ensure_ascii=False); return [f'{i}_{j}',len(out),os.path.getsize(f)]
os.makedirs(SAL,exist_ok=True); ks=sorted(set(E)|set(CA)|set(Z))
with Pool(4) as p: R=[r for r in p.imap_unordered(hace,ks,chunksize=6) if r]
json.dump({'o':ORI,'p':PASO,'l':sorted(r[0] for r in R)},open(SAL+'/lista.json','w'),separators=(',',':'))
say('cuadros',len(R),'edificios',sum(r[1] for r in R),'MB',sum(r[2] for r in R)/1e6,'mayor',max(R,key=lambda r:r[2]))
