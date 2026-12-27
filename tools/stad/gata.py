# Gatorna längs rundan i Köpenhamn som riktiga ytor: körbana, cykelbana, trottoar, torg, gräs, broar och kajer.
# Läser parquet-filerna från get.py och <stad>-{route,city}.json + dem.txt från build_city.py. Skriver <stad>-gata.bin och <stad>-gata.json,
# och tar bort träd som står i körbanan. Kör: python gata.py kobenhavn <datamapp>
import sys,json,math,base64,os,collections
import numpy as np,shapely,pyarrow.parquet as pq
from shapely.geometry import LineString,Point,Polygon,box
from shapely.strtree import STRtree
from scipy import ndimage as nd
n,OUT=sys.argv[1:3];HERE=os.path.dirname(os.path.abspath(__file__))
RT=json.load(open(f'{OUT}/{n}-route.json'));CI=json.load(open(f'{OUT}/{n}-city.json'))
lat0,lon0,size,N=RT['lat0'],RT['lon0'],RT['size'],RT['N'];MO=111320*math.cos(math.radians(lat0));tox=lambda a:(np.asarray(a)-[lon0,lat0])*[MO,111320]
R=np.c_[RT['x'],RT['y']];rh=np.array(RT['rh']);line=LineString(R);shapely.prepare(line)
dem=np.frombuffer(base64.b64decode(open(f'{OUT}/{n}-dem.txt').read()),'<u2').reshape(N,N)/RT['dq'];hmin=RT['hmin']
ZON=62;zone=line.buffer(ZON,quad_segs=4).intersection(box(-size/2+20,-size/2+20,size/2-20,size/2-20));shapely.prepare(zone)
nam=lambda q:((q.get('names') or {}).get('primary') or '') if q.get('names') else ''
def rd(t,d=ZON+25):
    T=pq.read_table(f'{HERE}/{n}-{t}.parquet');G=shapely.from_wkb(T['geometry'].to_numpy(zero_copy_only=False));G=shapely.transform(G,tox);k=np.where(shapely.dwithin(G,line,d))[0]
    return list(zip(T.take(k).to_pylist(),[shapely.make_valid(G[i]) for i in k]))
polys=lambda g:[q for q in shapely.get_parts(g) if q.geom_type=='Polygon' and q.area>.05]
onlyp=lambda g:shapely.union_all(polys(g)) if polys(g) else Polygon()
lines=lambda g:[q for q in shapely.get_parts(g) if q.geom_type=='LineString' and q.length>.05]
# ---------- underlag ----------
W=[(q,p) for q,g in rd('water') if q['subtype'] not in('human_made','physical') and not (q.get('level') or 0)<0 and nam(q)!='Gefionspringvandet' for p in polys(g)]
WU=shapely.union_all([g for q,g in W]).intersection(zone);SOFT=shapely.union_all([g for q,g in W if nam(q) in('Stadsgraven','Kastelsgraven')]) # vallgravar: gräs ner till vattnet
LAKE=shapely.union_all([g for q,g in W if q['subtype']=='lake'])
# husen så som appen ritar dem: grundplanen för allt som står på marken (portvalv och uthäng räknas inte)
import struct
b_=base64.b64decode(CI['b']);o_=0;B=[]
for _ in range(CI['nb']):
    m_=b_[o_];h_=struct.unpack_from('<4H',b_,o_+6);c_=np.frombuffer(b_,'<i2',m_*2,o_+14+(m_+7)//8).reshape(-1,2)/5.
    if h_[2]==0 and m_>2:
        p_=shapely.make_valid(Polygon(c_))
        if p_.dwithin(line,ZON+25):B+=polys(p_)
    o_+=14+(m_+7)//8+m_*(5 if b_[o_+2]==6 else 4)
BU=shapely.union_all(B);shapely.prepare(BU);print('hus',len(B))
SEG=[]
for q,g in rd('segment'):
    fl=[x for f in q['road_flags'] or [] for x in f['values'] or []]
    if q['subtype']!='road' or 'is_tunnel' in fl or any((l['value'] or 0)<0 for l in q['level_rules'] or []) and q['class'] in('footway','steps','path'):continue
    ow=any(r.get('access_type')=='denied' and (r.get('when') or {}).get('heading')=='backward' for r in q['access_restrictions'] or [])
    sf={x['value'] for x in q['road_surface'] or []}
    for l in lines(g):SEG.append(dict(c=q['class'],s=q['subclass'] or '',n=nam(q),g=l,ow=ow,br='is_bridge' in fl,sf=sf))
MOT={'motorway','trunk','primary','secondary','tertiary','residential','unclassified','living_street','service'}
LU=rd('land_use');LA=rd('land');IN=rd('infrastructure',34)
GRc={'park','garden','grass','cemetery','recreation_ground','village_green','meadow','flowerbed','greenfield','dog_park','allotments','barracks'}
GRS=shapely.union_all([g for q,g in LU if q['class'] in GRc and q['class']!='barracks']+[g for q,g in LA if q['class'] in('grass','grassland','forest','wood','scrub','shrubbery') and 'Poly' in g.geom_type])
# stenlagda ytor: gatsten i stället för plattor
COB=shapely.union_all([g for q,g in LU if nam(q) in('Amalienborg Slotsplads','Krinsen','Kongens Nytorv','Sankt Annæ Plads') and q['class'] in('plaza','pedestrian')]+[s['g'].buffer(5) for s in SEG if s['n']=='Nyhavn' or s['n']=='Amalienborg Slotsplads'])
# ---------- tvärsnitt för varje bilväg ----------
SPAR={'Nørre Søgade','Øster Søgade','Vester Søgade','Torvegade','Knippelsbro','Børsbroen','Børsgade','Holmens Kanal','Ved Stadsgraven','Folke Bernadottes Allé','Søtorvet','Amagerfælledvej','Vesterbrogade','Amager Boulevard','Langebro','H.C. Andersens Boulevard','Østerbrogade','Dag Hammarskjölds Allé','Oslo Plads','Nørre Farimagsgade','Øster Farimagsgade','Gothersgade','Bernstorffsgade','Bredgade','Store Kongensgade','Frederiksborggade','Gyldenløvesgade','Gammel Kongevej','Hammerichsgade','Dronning Louises Bro','Stormgade','Vester Voldgade'} # cykelbana i verkligheten, men inte alltid ritad som egen linje
DEF={'primary':4.6,'secondary':4.4,'tertiary':3.9,'residential':3.4,'unclassified':3.3,'living_street':3,'service':2.3}
cyk=[s for s in SEG if s['c']=='cycleway' and (not s['sf'] or s['sf']&{'paved'})];side=[s for s in SEG if s['c']=='footway' and s['s']=='sidewalk'];mot=[s for s in SEG if s['c'] in MOT]
def tree(L):return STRtree([s['g'] for s in L]) if L else None
Tc,Tf,Tm=tree(cyk),tree(side),tree(mot)
def hits(T,L,ray,t,me=None,ang=.88): # avstånd till parallella linjer
    o=[]
    for i in T.query(ray,predicate='intersects'):
        if L[i] is me:continue
        for h in shapely.get_parts(ray.intersection(L[i]['g'])):
            if h.geom_type!='Point':continue
            k=L[i]['g'].project(h);a=L[i]['g'].interpolate(max(0,k-1.5));b=L[i]['g'].interpolate(k+1.5);e=np.array([b.x-a.x,b.y-a.y]);l=np.hypot(*e)
            if l and abs(e@t)/l>ang:o.append(math.hypot(h.x-ray.coords[0][0],h.y-ray.coords[0][1]))
    return min(o) if o else 99
asf=[];syn=[]
for s in mot:
    g=s['g'];L=g.length;m=max(2,int(L/4)+1);P=[g.interpolate(d) for d in np.linspace(0,L,m)];P=np.array([[p.x,p.y] for p in P]);T=np.gradient(P,axis=0);T/=np.hypot(*T.T)[:,None]+1e-9
    base=DEF.get(s['c'],3)-(.3 if s['s'] else 0);tr=s['n'] in SPAR and s['c']!='service' and not s['s'];Hh={}
    for sd in(-1,1):
        h=np.full(m,base);sy=np.zeros(m,bool)
        if s['c']!='service':
            for i,(p,t) in enumerate(zip(P,T)):
                nx=np.array([-t[1],t[0]])*sd;ray=LineString([p+nx*.2,p+nx*26]);c=hits(Tc,cyk,ray,t);a=hits(Tm,mot,ray,t,s);f=hits(Tf,side,ray,t);w=ray.intersection(BU);b=99 if w.is_empty else w.distance(Point(p))
                gr=ray.intersection(GRS);gr=99 if gr.is_empty else gr.distance(Point(p));wt=ray.intersection(WU);wt=99 if wt.is_empty else wt.distance(Point(p))
                if a<14 and a<c and (gr>a or gr<1.5):h[i]=a/2+.25
                elif c<17 and (gr>c or gr<1.5):h[i]=c-1.35
                else:
                    y=tr;v=min((f-1.9) if f<20 else 99,b-3.0,wt-(1.2 if s['br'] else 3.6),gr-.4 if gr>1.5 else 99)-(2.5 if y else 0)
                    h[i]=min(v,(5.6 if y and not s['ow'] else 6.2 if y else base+1.9)) if v<98 else base+(.9 if y else 0);sy[i]=y
                h[i]=min(max(h[i],2.7 if s['c']!='living_street' else 2.2),10)
            h=nd.median_filter(h,min(9,m),mode='nearest');h=nd.gaussian_filter1d(h,1.5,mode='nearest');sy=nd.median_filter(sy.astype(np.uint8),min(7,m),mode='nearest')>0
        Hh[sd]=(h,sy)
        nrm=np.c_[-T[:,1],T[:,0]]*sd
        asf.append(Polygon(np.r_[P,(P+nrm*h[:,None])[::-1]]).buffer(0))
        for i in range(m-1):
            if sy[i] and sy[i+1]:syn.append(Polygon([P[i]+nrm[i]*h[i],P[i+1]+nrm[i+1]*h[i+1],P[i+1]+nrm[i+1]*(h[i+1]+2.2),P[i]+nrm[i]*(h[i]+2.2)]).buffer(.05))
# spelets körbana: 6,82 m längs rundan, ritas för sig
import itertools
def cr(a,s):
    k=len(a)-1;i=np.clip((s//10).astype(int),0,k-1);t=np.clip(s/10-i,0,1);p,q,r,u=a[np.maximum(0,i-1)],a[i],a[i+1],a[np.minimum(k,i+2)]
    return .5*(2*q+(r-p)*t+(2*p-5*q+4*r-u)*t*t+(3*q-p-3*r+u)*t*t*t)
S_=np.arange(0,RT['total']+.1,2.5);X_=np.c_[cr(R[:,0],S_),cr(R[:,1],S_)];lerp=lambda a,s:np.interp(s,np.arange(len(a))*10.,a);tt=np.c_[lerp(R[:,0],np.minimum(RT['total'],S_+12))-lerp(R[:,0],np.maximum(0,S_-12)),lerp(R[:,1],np.minimum(RT['total'],S_+12))-lerp(R[:,1],np.maximum(0,S_-12))];tt/=np.hypot(*tt.T)[:,None]
HALF=3.41;nn=np.c_[-tt[:,1],tt[:,0]];Lk,Rk=X_+nn*HALF,X_-nn*HALF
RIB=shapely.union_all([Polygon([Lk[i],Lk[i+1],Rk[i+1],Rk[i]]).buffer(.004) for i in range(len(X_)-1)]);shapely.prepare(RIB);print('spelets körbana',round(RIB.area))
core=shapely.union_all(asf).buffer(0)
CYKr=shapely.union_all([s['g'].buffer(1.15 if s['ow'] else 1.5,cap_style='flat') for s in cyk])
DKl=shapely.union_all([s['g'].buffer({'footway':1.6,'steps':1.2,'cycleway':1.6,'path':1.6,'pedestrian':3}.get(s['c'],DEF.get(s['c'],3)+(4.6 if s['n'] in SPAR else 2)),cap_style='flat') for s in SEG if s['br'] and s['c']!='steps'])
BR=[LineString(R[max(0,a-1):b+2]) for a,b in CI['br']];DECK=shapely.union_all([DKl,*[b.buffer(HALF+2.6,cap_style='flat') for b in BR]]).buffer(1.2).buffer(-1.2).intersection(WU.buffer(.5)) # brobanor över vatten
LANDZ=zone.difference(WU).union(DECK.intersection(zone)).buffer(0)
CYK=shapely.union_all([CYKr,shapely.union_all(syn).difference(CYKr.buffer(1.4))]).difference(RIB).intersection(LANDZ)
solid=lambda g,a:shapely.union_all([p for p in polys(g) if p.area>a])
cyk0=CYK.intersection(core.buffer(-.35));cross=solid(cyk0,5);up=solid(CYK.difference(cross.buffer(.02)),1.5)
allr=core.union(RIB).union(cross);ASF=allr.buffer(3,quad_segs=3).buffer(-3,quad_segs=3).union(allr).difference(up).difference(BU).intersection(LANDZ).buffer(0)
ASF=ASF.difference(solid(GRS.buffer(-.3),3).difference(core.buffer(-1)));CYK=up.difference(ASF).difference(BU)
kante=ASF.union(CYK).buffer(0);shapely.prepare(kante)
rest=LANDZ.difference(kante).difference(BU).buffer(-.12).buffer(.12);SWs=kante.buffer(4.6,quad_segs=3)
gr=onlyp(rest.intersection(GRS).buffer(-.25).buffer(.25)).difference(DECK)
GRV=shapely.union_all([s['g'].buffer(1.5 if s['c']!='pedestrian' else 2.5,cap_style='flat') for s in SEG if s['c'] in('footway','path','pedestrian','track') and s['sf']&{'gravel','unpaved','dirt'}]+[s['g'].buffer(2.2) for s in SEG if s['c'] in('footway','path') and s['s']!='sidewalk' and s['g'].distance(LAKE)<9 and s['g'].length>25]).intersection(rest)
gr=gr.difference(GRV);r2=rest.difference(gr).difference(GRV);cob=r2.intersection(COB);r2=r2.difference(cob);SW=r2.intersection(SWs);PL=r2.difference(SWs)
# gångvägar genom gräset är plattor
GG=shapely.union_all([s['g'].buffer(1.3) for s in SEG if s['c'] in('footway','path','pedestrian') and not s['sf']&{'gravel','unpaved','dirt'}]).intersection(gr);gr=gr.difference(GG);PL=PL.union(GG)
CB2=shapely.union_all([s['g'].buffer(9,cap_style='flat') for s in SEG if s['n']=='Nyhavn']+[g for q,g in LU if nam(q)=='Amalienborg Slotsplads']+[s['g'].buffer(9) for s in SEG if s['n']=='Amalienborg Slotsplads']) # gatsten även i körbanan
TYPES=[(0,ASF.difference(RIB).difference(CB2),0),(7,ASF.difference(RIB).intersection(CB2),0),(1,CYK,.07),*[(2,SW.intersection(kante.buffer(b,quad_segs=4).difference(kante.buffer(a,quad_segs=4) if a else Polygon())),.14) for a,b in((0,1.2),(1.2,2.4),(2.4,4.7))],(3,PL,.14),(4,gr,.17),(5,cob,.13),(6,GRV,.15)]
for t,g,_ in TYPES:print('typ',t,round(g.area))
# ---------- höjder ----------
gx=lambda x:(np.asarray(x)/size+.5)*(N-1);gy=lambda y:(.5-np.asarray(y)/size)*(N-1)
wet=dem<1.0-0 ;wet=dem<(.2-hmin+.35)
ii=nd.distance_transform_edt(wet,return_distances=False,return_indices=True);dl=dem[ii[0],ii[1]] # land utdraget över vattnet, så att kajkanten håller sin höjd
def sm(a,x,y):return nd.map_coordinates(a,[gy(y),gx(x)],order=1,mode='nearest')
fine=np.linspace(0,RT['total'],int(RT['total']/2)+1);FX=np.c_[np.interp(fine,np.arange(len(R))*10.,R[:,0]),np.interp(fine,np.arange(len(R))*10.,R[:,1])]
from scipy.spatial import cKDTree
KT=cKDTree(FX)
def base(P):
    P=np.asarray(P,float).reshape(-1,2);d,i=KT.query(P);h=np.interp(fine[i],np.arange(len(rh))*10.,rh);g=np.maximum(sm(dl,*P.T),1.2-hmin);t=np.clip((d-11)/12,0,1);t=t*t*(3-2*t)
    ondk=shapely.dwithin(DECK,shapely.points(P),.3)&(d<30) if not DECK.is_empty else np.zeros(len(P),bool);t[ondk]=0
    return h*(1-t)+g*t,d,fine[i]
# ---------- trianglar ----------
CS=16.;V=[];I=[];TY=[];nv=0;wallB=BU.boundary;shapely.prepare(wallB);kb=kante.boundary;shapely.prepare(kb);ab=ASF.boundary;shapely.prepare(ab);softb=SOFT.boundary if not SOFT.is_empty else Polygon();shapely.prepare(softb)
rl=[s for s in SEG if s['c'] in MOT|{'pedestrian'}];TR=STRtree([s['g'] for s in rl])
x0,y0,x1,y1=zone.bounds;cells=[box(a,b,a+CS,b+CS) for a in np.arange(math.floor(x0/CS)*CS,x1,CS) for b in np.arange(math.floor(y0/CS)*CS,y1,CS)];cells=[c for c in cells if zone.intersects(c)];CT=STRtree(cells)
for t,g,up_ in TYPES:
    for pg in polys(g.simplify(.06)):
        shapely.prepare(pg)
        for ci in CT.query(pg,predicate='intersects'):
            for q in polys(pg.intersection(cells[ci])):
                q=shapely.make_valid(q.segmentize(8))
                for q in polys(q):
                    tr=shapely.constrained_delaunay_triangles(q);tg=[shapely.get_coordinates(z)[:3] for z in shapely.get_parts(tr) if z.area>.004]
                    if not tg:continue
                    A=np.array(tg).reshape(-1,2);u,inv=np.unique(np.round(A*16).astype(int),axis=0,return_inverse=True);inv=inv.ravel();P=u/16.
                    h,d,s=base(P);pt=shapely.points(P);k=shapely.distance(ab if t==1 else kb,pt) if t in(1,2,3,5,6) else np.zeros(len(P));w=shapely.distance(wallB,pt)
                    c=q.representative_point()
                    if line.distance(c)<15:along=shapely.line_locate_point(line,pt) # mönstret följer rundan
                    else:
                        j=TR.nearest(c);along=shapely.line_locate_point(rl[j]['g'],pt)
                    zz=h+up_
                    if t==4 and not SOFT.is_empty:e=shapely.distance(softb,pt);zz=np.where(e<.4,.25,np.where(e<5,np.minimum(zz,.25+e*.45+.3),zz)) # slänt ner i vallgraven
                    zz=zz-np.where(d>ZON-6,.25,0) # ytterkanten går ner i den vanliga marken
                    cid=ci
                    V.append(np.c_[u,np.round(zz*100),np.round(np.minimum(k,12)*20),np.round(np.minimum(w,12)*20),np.round((along%1600)*40)].astype(int));T_=inv.reshape(-1,3)
                    a_=P[T_];cr_=(a_[:,1,0]-a_[:,0,0])*(a_[:,2,1]-a_[:,0,1])-(a_[:,1,1]-a_[:,0,1])*(a_[:,2,0]-a_[:,0,0]);T_=np.where(cr_[:,None]<0,T_[:,[0,2,1]],T_)[abs(cr_)>1e-4]
                    I.append((T_+nv));TY.append(np.full(len(P),t));nv+=len(P)
V=np.vstack(V);I=np.vstack(I);TY=np.concatenate(TY);print('hörn',len(V),'trianglar',len(I))
# ---------- lodräta kanter: kantsten, kajmur, brokant ----------
F=[]
def edge(g,kind,low,hi,test,step=8): # hi = höjd över marken ovanför kanten, test(p)=True när punkten ligger på den låga sidan
    for l in lines(shapely.line_merge(g) if g.geom_type!='LineString' else g):
        c=np.array(l.simplify(.06).segmentize(step).coords)
        if len(c)<2:continue
        h=base(c)[0];mid=(c[:-1]+c[1:])/2;v=np.diff(c,axis=0);le=np.hypot(*v.T);nm=np.c_[v[:,1],-v[:,0]]/le[:,None]
        a=test(mid+nm*.12);b=test(mid-nm*.12)
        for i in range(len(v)):
            if le[i]<.06 or a[i]==b[i]:continue
            p,q,hp,hq=(c[i],c[i+1],h[i],h[i+1]) if a[i] else (c[i+1],c[i],h[i+1],h[i])
            F.append((kind,*p,*q,(low if kind==2 or kind==3 else hp+low),(low if kind==2 or kind==3 else hq+low),hp+hi,hq+hi) if kind!=3 else (3,*p,*q,hp-1.5,hq-1.5,hp+hi,hq+hi))
inA=lambda P:shapely.contains_xy(ASF,P[:,0],P[:,1]);inC=lambda P:shapely.contains_xy(CYK,P[:,0],P[:,1]);wuD=WU.difference(DECK);shapely.prepare(wuD);shapely.prepare(ASF);shapely.prepare(CYK);inW=lambda P:shapely.contains_xy(wuD,P[:,0],P[:,1])
edge(ASF.boundary.intersection(zone.buffer(-1)).difference(BU.buffer(.2)).difference(wuD.buffer(.2)).intersection(CYK.buffer(.15)),0,-.05,.07,inA)
nonc=ASF.boundary.intersection(zone.buffer(-1)).difference(BU.buffer(.2)).difference(wuD.buffer(.2)).difference(CYK.buffer(.15));edge(nonc,0,-.05,.14,inA)
edge(CYK.boundary.intersection(zone.buffer(-1)).difference(BU.buffer(.2)).difference(wuD.buffer(.2)).difference(ASF.buffer(.15)),0,.05,.14,inC)
wb=wuD.boundary.intersection(zone.buffer(-1));wb=wb.difference(SOFT.buffer(1)) if not SOFT.is_empty else wb;shy=DECK.buffer(.3)
edge(wb.difference(shy),2,-.4,.15,inW);edge(DECK.boundary.intersection(wuD.buffer(.4)).intersection(zone.buffer(-1)),3,0,.14,inW)
F=np.array(F);print('kanter',collections.Counter(F[:,0].astype(int)))
FB=np.c_[F[:,0],np.round(F[:,1:5]*16),np.round(F[:,5:]*100)].astype('<i2')
# ---------- markeringar: övergångsställen, blå cykelbanor i korsningar, stopplinjer ----------
O=[];shapely.prepare(allr)
def strip(g,w,kind):
    for l in lines(g.simplify(.1)):
        c=np.array(l.segmentize(6).coords);t=np.gradient(c,axis=0);t/=np.hypot(*t.T)[:,None]+1e-9;m=np.c_[-t[:,1],t[:,0]]*w;h=base(c)[0];s=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]
        for i in range(len(c)-1):O.append((kind,*(c[i]+m[i]),*(c[i+1]+m[i+1]),*(c[i+1]-m[i+1]),*(c[i]-m[i]),h[i],h[i+1],s[i],s[i+1]))
drv=core.union(RIB).intersection(LANDZ);gata=shapely.union_all([g for g in polys(drv)]).difference(CYK)
for s in SEG:
    if s['s']=='crosswalk':strip(s['g'].intersection(gata.buffer(.2)),1.6,0)
sig=[g for q,g in IN if q['class']=='traffic_signals'];ST_=STRtree(sig)
done=[]
for s in cyk:
    c=s['g'].intersection(gata.buffer(-.4))
    for l in lines(c):
        near=[mm for mm in np.atleast_1d(ST_.query(l,predicate='dwithin',distance=22))]
        if 5<l.length<34 and len(near):strip(l,1.0,1);done.append(l)
        elif l.length>=3:
            a,z=np.array(l.coords[0]),np.array(l.coords[-1]);k=line.project(l.centroid);p,q=line.interpolate(max(0,k-4)),line.interpolate(k+4);u=np.array([q.x-p.x,q.y-p.y])
            if l.distance(line)>5 or abs((z-a)@u)<.8*np.hypot(*(z-a))*np.hypot(*u):strip(l,1.0,2) # inte cykelväg som ligger mitt i spelets körbana
print('markeringar',collections.Counter(o[0] for o in O))
OB=np.c_[[o[0] for o in O],np.round(np.array([o[1:9] for o in O])*16),np.round(np.array([o[9:11] for o in O])*100),np.round(np.array([o[11:] for o in O])*20)].astype('<i2')
# ---------- var trottoaren börjar och slutar, var tionde meter och sida, för människor och möbler ----------
WK=[]
swA=onlyp(LANDZ.difference(kante).difference(BU)).union(Polygon());shapely.prepare(swA)
for i in range(len(R)):
    a,b=R[max(0,i-1)],R[min(len(R)-1,i+1)];t=(b-a)/np.hypot(*(b-a));r_=[]
    for sd in(-1,1):
        m=np.array([-t[1],t[0]])*sd;z=LineString([R[i]+m*3.5,R[i]+m*26]).intersection(swA);z=sorted((l for l in lines(z) if l.length>.9),key=lambda l:l.distance(Point(R[i])))
        if z:
            o0=z[0].distance(Point(R[i]));r_+=[round(o0*10),round((o0+z[0].length)*10)]
        else:r_+=[0,0]
        k=LineString([R[i],R[i]+m*26]).intersection(CYK);r_.append(0 if k.is_empty else round(k.distance(Point(R[i]))*10))
        b_=LineString([R[i],R[i]+m*30]).intersection(BU);r_.append(0 if b_.is_empty else round(b_.distance(Point(R[i]))*10))
    WK.append(r_)
# ---------- möbler från kartan ----------
M=collections.defaultdict(list);kpt=kante.boundary
def ang(p):
    q=kpt.interpolate(kpt.project(p));return round(math.atan2(q.y-p.y,q.x-p.x),2) # riktning mot närmaste kantsten
def ut(p,m=.5): # punkter mitt i gatan flyttas ut på trottoaren
    if kante.distance(p)>m-.05 and not BU.contains(p):return p
    d=1e9;b=None
    for a in range(24):
        for r in(1,2,3,4,5,6,7,8,10,12):
            q=Point(p.x+r*math.cos(a*.2618),p.y+r*math.sin(a*.2618))
            if r<d and kante.distance(q)>=m and not BU.contains(q) and LANDZ.contains(q):d=r;b=q
    return b
def put(k,p,*e):
    if p is None or not LANDZ.contains(p) or RIB.distance(p)<.4:return
    M[k].append([round(p.x,1),round(p.y,1),round(float(base([[p.x,p.y]])[0][0])+.14,2),*e])
for q,g in IN:
    c=q['class'];tg=dict(q['source_tags'] or {});p=g.centroid if g.geom_type!='LineString' else g.interpolate(.5,normalized=True)
    if c=='bicycle_parking':
        k=int(''.join(x for x in tg.get('capacity','8') if x.isdigit()) or 8);l=g if g.geom_type=='LineString' else None
        if g.geom_type=='Polygon':
            r=shapely.minimum_rotated_rectangle(g);co=np.array(r.exterior.coords)[:4] if r.geom_type=='Polygon' else None
            if co is not None:
                e=[np.hypot(*(co[1]-co[0])),np.hypot(*(co[2]-co[1]))];a,b=(co[0]+co[3])/2,(co[1]+co[2])/2
                if e[1]>e[0]:a,b=(co[0]+co[1])/2,(co[2]+co[3])/2
                l=LineString([a,b])
        if l is None: # punkt: raden läggs längs närmaste vägg, annars längs kantstenen
            w=BU.boundary if 'wall' in tg.get('bicycle_parking','') else kpt;j=w.project(p) if w.geom_type=='LineString' else 0;z=min(lines(w),key=lambda z:z.distance(p));j=z.project(p);a=z.interpolate(max(0,j-2));b=z.interpolate(min(z.length,j+2));v=np.array([b.x-a.x,b.y-a.y]);v/=np.hypot(*v)+1e-9;h_=min(k,24)*.3;c_=np.array([p.x,p.y]);l=LineString([c_-v*h_,c_+v*h_])
        m=min(k,int(l.length/.55)+1,60);v=np.array(l.coords[-1])-np.array(l.coords[0]);t=math.atan2(v[1],v[0])
        for j in range(m):
            z=l.interpolate((j+.5)/m,normalized=True)
            if kante.distance(z)>.55 and not BU.buffer(.5).contains(z) and (j*7919+k)%10<8:put('cykel',z,round(t+math.pi/2,2))
    elif c=='bench':d=tg.get('direction');put('bank',p,ang(p) if not (d or '').isdigit() else round(math.radians(90-int(d)),2))
    elif c=='waste_basket':put('korg',ut(p,.4))
    elif c=='bollard':put('pollare',p)
    elif c=='street_lamp':put('lykta',p)
    elif c=='bus_stop':q_=ut(p,.6);put('buss',q_,ang(q_) if q_ else 0)
    elif c=='toilets' and g.geom_type=='Point':put('toa',ut(p,1.2))
    elif c in('hedge','fence','wall','retaining_wall') and 'Line' in g.geom_type:
        for l in lines(g.intersection(LANDZ).difference(kante)):M['hack' if c=='hedge' else 'staket' if c=='fence' else 'mur'].append([round(float(v),1) for p_ in l.simplify(.2).segmentize(9).coords for v in(*p_,round(float(base([p_])[0][0])+.12,2))])
    elif c=='parking_space' and g.geom_type=='Polygon':
        r=shapely.minimum_rotated_rectangle(g);co=np.array(r.exterior.coords)[:4];e0,e1=co[1]-co[0],co[2]-co[1];t=e0 if np.hypot(*e0)>np.hypot(*e1) else e1
        if hash(q['id'])%0x7fff%10<11 and not RIB.intersects(g):M['bil'].append([round(p.x,1),round(p.y,1),round(float(base([[p.x,p.y]])[0][0])+(0 if kante.contains(p) else .14),2),round(math.atan2(t[1],t[0]),2)])
# trafikljus: signalerna sitter som punkter i korsningens mitt, stolpen ställs på närmaste trottoarhörn på vänster och höger sida
seen=[]
for g in sig:
    p=g.centroid
    for s in sorted(mot,key=lambda s:s['g'].distance(p))[:1]:
        k=s['g'].project(p);a=s['g'].interpolate(max(0,k-1.5));b=s['g'].interpolate(k+1.5);v=np.array([b.x-a.x,b.y-a.y]);v/=np.hypot(*v)+1e-9
        for sd in(-1,1): # höger sida först
            m=np.array([v[1],-v[0]])*sd
            for r in np.arange(2.5,18,.5):
                z=Point(p.x+m[0]*r,p.y+m[1]*r)
                if kante.distance(z)>.45 and LANDZ.contains(z) and not BU.contains(z):
                    if all(z.distance(w)>5 for w in seen):seen.append(z);put('signal',z,round(math.atan2(-v[1],-v[0]) if sd>0 or s['ow'] else math.atan2(v[1],v[0]),2),round(r,1))
                    break
print({k:len(v) for k,v in M.items()})
# parkerade bilar längs kantstenen på bostadsgatorna, där körbanan är bredare än spelets
PK={'Nørre Søgade','Øster Søgade','Vester Søgade','Amaliegade','Toldbodgade','Esplanaden','Sankt Annæ Plads','Ved Stadsgraven','Sankt Jørgens Allé','Kvæsthusgade','Folke Bernadottes Allé'}
sn=lambda s:[b for a,b in CI['sn'] if a<=s][-1] if s>=CI['sn'][0][0] else ''
rng=np.random.default_rng(3);AS=ASF.difference(RIB);shapely.prepare(AS);z_=[o for o in O if o[0]<2];ZB=shapely.union_all([Polygon([o[1:3],o[3:5],o[5:7],o[7:9]]).buffer(4) for o in z_])
SGN=shapely.union_all([Point(*m[:2]) for m in M['signal']]).buffer(9);hv_=0
for i in range(3,len(R)-3):
    for f in(0,5.6)if i%6 else(0,):
        s=i*10+f*.98
        if sn(s) not in PK:continue
        a=np.array([np.interp(s-2.5,np.arange(len(R))*10.,R[:,k]) for k in(0,1)]);b=np.array([np.interp(s+2.5,np.arange(len(R))*10.,R[:,k]) for k in(0,1)]);t=(b-a)/np.hypot(*(b-a));m=np.array([-t[1],t[0]])
        for sd in(-1,1):
            c=(a+b)/2+m*sd*(HALF+1.12);car=Polygon([c+t*2.3+m*.92,c+t*2.3-m*.92,c-t*2.3-m*.92,c-t*2.3+m*.92])
            if AS.contains(car) and not ZB.intersects(car) and not SGN.intersects(car) and rng.random()<.82:M['bil'].append([round(c[0],1),round(c[1],1),round(float(base([c])[0][0]),2),round(math.atan2(t[1],t[0])+(0 if sd<0 else math.pi),2)]);hv_+=1
print('bilar längs rundan',hv_)
# var det finns butiker, kaféer och restauranger: skyltfönstren sätts bara där
import re
SH=re.compile('restaurant|store|bar$|eatery|shop|cafe|bakery|bank|art_gallery|pharmacy|fast_food|beauty|supermarket|market|pub')
M['butik']=[[round(p.x,1),round(p.y,1)] for q,g in rd('place',75) if SH.search(q['basic_category'] or '') for p in[g.centroid]];print('butiker',len(M['butik']))
# träd som står i gatan, på bron eller i en vägg tas bort, och resten får inte stå på cykelbanan
tp=np.frombuffer(base64.b64decode(CI['t']),'<i2').reshape(-1,2)/5.;bad=shapely.contains_xy(kante.buffer(.55).union(WU).union(BU.buffer(.9)).intersection(zone),tp[:,0],tp[:,1]);tp=tp[~bad];print('träd bort',bad.sum())
CI['t']=base64.b64encode(np.round(tp*5).astype('<i2').tobytes()).decode();json.dump(CI,open(f'{OUT}/{n}-city.json','w'),separators=(',',':'),ensure_ascii=False)
# marknätet sänks under ytorna nära vattnet, så att det inte sticker upp framför kajen
gg=np.linspace(-size/2,size/2,N);GX,GY=np.meshgrid(gg,-gg);z=shapely.contains_xy(zone.buffer(-14),GX.ravel(),GY.ravel()).reshape(N,N);sk=np.where((z&shapely.dwithin(shapely.points(GX,GY),WU,12)).ravel())[0]
# ---------- skriv ----------
V=V.copy();q=np.zeros(len(V),dtype=[('x','<i2'),('y','<i2'),('z','<i2'),('u','<u2'),('k','u1'),('w','u1'),('t','u1'),('_','u1')]);q['x'],q['y'],q['z']=V[:,0],V[:,1],V[:,2];q['k'],q['w'],q['u'],q['t']=V[:,3],V[:,4],V[:,5],TY
parts=dict(v=q.tobytes(),i=I.astype('<u4').tobytes(),f=FB.tobytes(),o=OB.tobytes(),s=sk.astype('<u4').tobytes());off={};b=b''
for k,v in parts.items():
    b+=b'\0'*(-len(b)%4);off[k]=[len(b),len(v)];b+=v
open(f'{OUT}/{n}-gata.bin','wb').write(b);json.dump(dict(off=off,wk=[x for r in WK for x in r],cob=[i for i in range(len(R)) if CB2.buffer(2).contains(Point(R[i]))],m=dict(M)),open(f'{OUT}/{n}-gata.json','w'),separators=(',',':'));print('byte',len(b),os.path.getsize(f'{OUT}/{n}-gata.json'))
# förhandsbild för kontroll
if len(sys.argv)>3:
    import cv2
    x,y,r_=map(float,sys.argv[3].split(','));Z=1100;im=np.full((Z,Z,3),(90,60,40),np.uint8);px=lambda c:np.round((np.asarray(c)-[x-r_,y+r_])/(2*r_)*[Z,-Z]).astype(np.int32);bb=box(x-r_,y-r_,x+r_,y+r_)
    def fl(g,c):
        for p in polys(g.intersection(bb)):cv2.fillPoly(im,[px(e.coords) for e in(p.exterior,*p.interiors)],c)
    for (t,g,_),c in zip(TYPES,[(80,80,80),(140,110,90),(200,200,205),(170,170,175),(70,150,80),(120,130,160),(120,180,210)]):fl(g,c)
    fl(RIB,(60,60,60));fl(BU,(60,70,140))
    for o in O:cv2.fillPoly(im,[px(np.array(o[1:9]).reshape(4,2))],[(255,255,255),(220,110,30),(190,190,150)][o[0]])
    for k,c in(('cykel',(0,0,0)),('signal',(0,0,255)),('bil',(200,0,200)),('bank',(0,120,0))):
        for m in M[k]:cv2.circle(im,tuple(int(v) for v in px(m[:2])),4,c,-1)
    cv2.imwrite('/tmp/w/karta.png',im)
