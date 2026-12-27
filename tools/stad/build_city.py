# Bygger data/<stad>-{route.json,dem.txt,outer-dem.txt,sat.jpg,outer-sat.jpg,thumb.jpg,mask.png,city.json}
# av Overture Maps (get.py), slingan från route.py, Mapzen-höjder och Sentinel-2.
import sys,json,math,base64,re,random,struct,os,pickle
import numpy as np,cv2,shapely,pyarrow.parquet as pq
from shapely.strtree import STRtree
from scipy import ndimage as nd
from scipy.spatial import cKDTree
sys.argv_=sys.argv;n=sys.argv[1];OUT=sys.argv[2];HERE=os.path.dirname(os.path.abspath(__file__))
exec(open(''+HERE+'/terrain.py').read().split('name,gpxf,tile')[0])
random.seed(7);rng=np.random.default_rng(7)
ST=n=='stockholm';CPH=n=='kobenhavn';OSL=n=='oslo';SYD=n=='sydney'
# ---------- slinga ----------
# finns ingen {stad}-line.json (från route.py) ligger rundan fast: den som redan finns i datamappen används, så att gamla tider gäller
LAS=None
if not os.path.exists(f'{HERE}/{n}-line.json'):
    LAS=json.load(open(f'{OUT}/{n}-route.json'));LSN=json.load(open(f'{OUT}/{n}-city.json'))['sn'];_mo=111320*math.cos(math.radians(LAS['lat0']))
    L=[[LAS['lon0']+x/_mo,LAS['lat0']+y/111320,([b for a,b in LSN if a<=i*10] or [None])[-1],False] for i,(x,y) in enumerate(zip(LAS['x'],LAS['y']))]
else:L=json.load(open(f'{HERE}/{n}-line.json'))
la=[p[1] for p in L];lo=[p[0] for p in L];lat0=(min(la)+max(la))/2;lon0=(min(lo)+max(lo))/2
ML=111320.0;MO=ML*math.cos(math.radians(lat0));tox=lambda a:(np.asarray(a)-[lon0,lat0])*[MO,ML]
P=tox([[p[0],p[1]] for p in L]);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
D=np.arange(0,d[-1],4.0);Q=np.c_[np.interp(D,d,P[:,0]),np.interp(D,d,P[:,1])];src=D.copy()
i=0;keep=[]  # klipp bort småspår där vägen går ut och tillbaka
while i<len(Q):
    keep.append(i);j=[k for k in range(i+4,min(len(Q),i+50)) if np.hypot(*(Q[k]-Q[i]))<7 and (k-i)*4>2.5*np.hypot(*(Q[k]-Q[i]))+8]
    i=max(j) if j else i+1
Q=Q[keep];src=src[keep];d=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[Q,Q[:1]],axis=0).T))]
D=np.arange(0,d[-1],2.0);Q=np.c_[np.interp(D,d,np.r_[Q[:,0],Q[0,0]]),np.interp(D,d,np.r_[Q[:,1],Q[0,1]])];src=np.interp(D,d[:-1],src)
Q=nd.gaussian_filter1d(Q,6,axis=0,mode='wrap')
Qc=np.r_[Q,Q[:1]];d=np.r_[0,np.cumsum(np.hypot(*np.diff(Qc,axis=0).T))];NR=int(round(d[-1]/10));D=np.linspace(0,d[-1],NR+1)
R=np.c_[np.interp(D,d,Qc[:,0]),np.interp(D,d,Qc[:,1])];Rsrc=np.interp(D,d,np.r_[src,src[-1]])
if LAS:
    lat0,lon0=LAS['lat0'],LAS['lon0'];MO=ML*math.cos(math.radians(lat0));R=np.c_[LAS['x'],LAS['y']];NR=len(R)-1;Rsrc=np.arange(NR+1)*10.
line=shapely.LineString(R);print('slinga',NR*10,'m')
v=np.diff(np.r_[R,R[1:7]],axis=0);u=lambda k:np.array([v[i:i+3].sum(0) for i in range(k)]);
A=u(NR);B=np.roll(A,-3,axis=0);cs=(A*B).sum(1)/np.hypot(*A.T)/np.hypot(*B.T);print('skarpaste sväng inom 30 m:',round(math.degrees(math.acos(max(-1,cs.min())))),'grader vid',cs.argmin()*10)
size=2*(max(abs(R[:,0]).max(),abs(R[:,1]).max())+(700 if OSL else 650 if SYD else 420));half=size/2;print('sida',size)
bounds=(lon0-half/MO,lat0-half/ML,lon0+half/MO,lat0+half/ML)
def rd(t):return pq.read_table(f'{HERE}/{n}-{t}.parquet').to_pylist()
def geo(r):return shapely.transform(shapely.from_wkb(r['geometry']),tox)
nam=lambda r:(r['names'] or {}).get('primary') if r['names'] else None
polys=lambda g:[q for q in getattr(g,'geoms',[g]) if q.geom_type=='Polygon' and q.area>1]
# ---------- vatten ----------
WATER=[q for r in rd('water') if r['subtype'] not in('human_made','physical') and not (r.get('level') or 0)<0 for q in polys(shapely.make_valid(geo(r)))]
WU=shapely.union_all(shapely.make_valid(np.array(WATER)));WU=WU.intersection(shapely.box(-half*3,-half*3,half*3,half*3));shapely.prepare(WU)
# ---------- mark ----------
N=512;SZ=4096;px=size/SZ
def topx(c,s=SZ):return ((np.asarray(c)/size*[1,-1]+.5)*s)
def fill(im,g,col,s=None):
    s=s or im.shape[0]
    for q in polys(g):cv2.fillPoly(im,[np.round(topx(r.coords,s)*16).astype(np.int32) for r in [q.exterior,*q.interiors]],col,cv2.LINE_AA,4)
def stroke(im,g,col,w):
    for q in getattr(g,'geoms',[g]):
        if 'Line' in q.geom_type:cv2.polylines(im,[np.round(topx(q.coords,im.shape[0])*16).astype(np.int32)],False,col,max(1,round(w/size*im.shape[0])),cv2.LINE_AA,4)
bld=rd('building');BG=[shapely.make_valid(geo(r)) for r in bld]
big,org=terrarium(bounds,z=14);ll=np.linspace(-half,half,N);X,Y=np.meshgrid(ll,-ll)
H=sample_dem(big,org,lat0+Y/ML,lon0+X/MO);H=np.where(H<-100,3,H)
bm=np.zeros((N,N),np.uint8)
for g in BG:fill(bm,g,255)
if OSL: # dammar uppe i staden får inte dra ner marken till havsnivå
    def hoh(q):
        p=q.representative_point();i,j=int((.5-p.y/size)*(N-1)),int((p.x/size+.5)*(N-1));return H[i,j] if 0<=i<N and 0<=j<N else 0
    WS=shapely.union_all([shapely.make_valid(q) for q in WATER if q.area>3e5 or hoh(q)<7]).intersection(shapely.box(-half*3,-half*3,half*3,half*3));shapely.prepare(WS)
else:WS=WU
wm=np.zeros((N,N),np.uint8);fill(wm,WS,255);wat=wm>127
dw=nd.distance_transform_edt(~wat)*size/N
ok=(nd.uniform_filter((bm>40).astype(float),3)<.25)&~wat
low=nd.percentile_filter(np.where(ok,H,99),25,size=5);ok2=low<90
sg=4.5;G=nd.gaussian_filter(np.where(ok2,low,0),sg)/np.maximum(nd.gaussian_filter(ok2.astype(float),sg),1e-4)
hd=np.clip(1.6+(.3 if SYD else .09)*np.maximum(0,dw-18),0,60);G=np.clip(np.minimum(G-(1.5 if ST else 2.0 if OSL else 1.0 if SYD else 2.5),hd),1.6,None);G=np.minimum(nd.gaussian_filter(G,1.2),hd)
if SYD: # höjddatan ser skyskraporna som berg. I city används ungefärliga gatuhöjder i stället
    from scipy.interpolate import RBFInterpolator
    GP=np.array([(-33.8614,151.2112,3),(-33.8618,151.2090,4),(-33.8622,151.2108,4),(-33.8637,151.2090,6),(-33.8637,151.2072,12),(-33.8633,151.2058,24),(-33.8650,151.2050,26),(-33.8645,151.2042,24),(-33.8610,151.2040,24),(-33.8620,151.2068,22),(-33.8612,151.2077,13),(-33.8600,151.2065,28),(-33.8600,151.2085,7),(-33.8678,151.2072,13),(-33.8678,151.2095,17),(-33.8678,151.2117,30),(-33.8691,151.2071,16),(-33.8691,151.2092,19),(-33.8691,151.2117,31),(-33.8710,151.2070,21),(-33.8733,151.2069,23),(-33.8755,151.2068,24),(-33.8710,151.2057,21),(-33.8712,151.2047,17),(-33.8712,151.2037,9),(-33.8733,151.2050,16),(-33.8733,151.2036,7),(-33.8691,151.2036,10),(-33.8691,151.2055,17),(-33.8665,151.2034,9),(-33.8665,151.2055,20),(-33.8655,151.2073,11),(-33.8655,151.2085,8),(-33.8650,151.2103,14),(-33.8650,151.2120,28),(-33.8635,151.2122,20),(-33.8620,151.2127,11),(-33.8605,151.2134,6),(-33.8710,151.2098,27),(-33.8710,151.2115,30),(-33.8733,151.2098,28),(-33.8755,151.2095,28),(-33.8693,151.2085,16)])
    gp=tox(GP[:,[1,0]]);rb=RBFInterpolator(gp,GP[:,2],kernel='linear',smoothing=1);cb=shapely.box(*tox([151.2032,-33.8765]),*tox([151.2126,-33.8598]));shapely.prepare(cb)
    near_=np.hypot(X-gp[:,0].mean(),Y-gp[:,1].mean())<1600;dc=np.full((N,N),1e4);dc[near_]=shapely.distance(cb,shapely.points(X[near_],Y[near_]));wc_=np.clip(1-dc/90,0,1);im_=wc_>0
    G2=G.copy();G2[im_]=np.clip(rb(np.c_[X[im_],Y[im_]]),1.8,45);G=G*(1-wc_)+G2*wc_
GL=np.where(wat,1.6,G) # land utan vatten
def samp(a,x,y):return nd.map_coordinates(a,[np.atleast_1d(.5-np.asarray(y)/size)*(N-1),np.atleast_1d(np.asarray(x)/size+.5)*(N-1)],order=1,mode='nearest')
# ---------- broar längs vägen ----------
DK=np.zeros(NR+1,bool);DECK={} # Harbour Bridge: egen brobana högt över gatorna och vattnet
if SYD:
    sl=np.r_[0,np.cumsum([math.hypot(*(P[i+1]-P[i])) for i in range(len(P)-1)])];nmR=[L[min(len(L)-1,int(np.searchsorted(sl,v)))][2] or '' for v in Rsrc]
    for key,nm_ in(('v','Harbour Bridge Cycleway'),('o','Cahill Walk')):
        ks=[i for i,q in enumerate(nmR) if nm_ in q and lat0+R[i,1]/ML>-33.8605 and lat0+R[i,1]/ML<-33.8445 and (nm_!='Cahill Walk' or lon0+R[i,0]/MO>151.2068 and lon0+R[i,0]/MO<151.2136)]
        ks=[i for i in ks if abs(i-np.median(ks))<130];DECK[key]=(min(ks),max(ks));DK[min(ks):max(ks)+1]=True
    print('brobana',DECK)
inw=shapely.contains_xy(WS,R[:,0],R[:,1])&~DK
rh=samp(GL,R[:,0],R[:,1]);rh=nd.gaussian_filter1d(rh[:-1],5,mode='wrap');rh=np.r_[rh,rh[0]]
br=[];i=0
while i<=NR:
    if inw[i]:
        j=i
        while j<NR and inw[min(NR,j+1)] or (j+3<NR and inw[j+1:j+4].any()):j+=1
        br.append([max(0,i-1),min(NR,j+1)]);i=j+1
    else:i+=1
bump=np.zeros(NR+1)
for a,b in br:
    ln=(b-a)*10;up=min(3.2,1.2+ln/45);ra=5
    for k in range(max(0,a-ra),min(NR,b+ra)+1):bump[k]=max(bump[k],up*math.sin(math.pi*(k-a+ra)/(b-a+2*ra))**.8)
bump=nd.gaussian_filter1d(bump,1.2);rh=rh+bump;print('broar',[(a*10,b*10) for a,b in br])
if SYD:
    PS,PN=tox([151.20926,-33.85455]),tox([151.21209,-33.85003]) # pylonerna i söder och norr
    for a,b in DECK.values():
        i1,i2=sorted(int(np.hypot(*(R[a:b+1]-q).T).argmin())+a for q in(PS,PN));m_=(i1+i2)//2
        from scipy.interpolate import PchipInterpolator as PI
        rh[a:b+1]=np.maximum(PI([a,i1,m_,i2,b],[rh[a],49,53,49,rh[b]])(np.arange(a,b+1)),rh[a:b+1]*0);print('bana höjd',[round(float(rh[i])) for i in(a,i1,m_,i2,b)],'störst lutning',round(float(abs(np.diff(rh[a:b+1])).max()*10),1),'%')
    rh=nd.gaussian_filter1d(rh[:-1],2,mode='wrap');rh=np.r_[rh,rh[0]];gh=samp(np.where(wat,0,GL),R[:,0],R[:,1]);DK&=rh-gh>2.5
# mark i höjd med vägen
RG=np.where(~DK)[0];kd=cKDTree(R[RG]);dist,ix=kd.query(np.c_[X.ravel(),Y.ravel()]);dist=dist.reshape(N,N);ix=RG[ix].reshape(N,N)
w=np.clip((45-dist)/25,0,1);land=GL*(1-w)+(rh-bump*.9)[ix]*w
dem=np.where(wat,.2,land);hmin=float(dem.min())
q=np.round((dem-hmin)*2*8).astype('<u2') # åttondels halvmeter, se d.dq
open(f'{OUT}/{n}-dem.txt','w').write(base64.b64encode(q.tobytes()).decode())
# ---------- markbild ----------
def senti(b,s,tiles):
    f=f'{HERE}/{n}-s2-{s}-{round((b[2]-b[0])*1e4)}.npy'
    if os.path.exists(f):return np.load(f)
    acc=np.zeros((s,s,3),np.float32)
    for grp in tiles:
        best=None
        for p in scenes(grp,months=((2023,1),(2022,12),(2023,2)) if SYD else ((2023,6),(2023,7),(2022,8))):
            try:a=readimg(f"/vsicurl/{S3}{p}TCI.tif",b,256)
            except Exception as e:continue
            sc=(a.sum(0)==0).mean()*3+(a.min(0)>170).mean()+(a.mean()/255 if (a.min(0)>120).mean()>.1 else 0)
            if best is None or sc<best[0]:best=(sc,p)
        if not best:continue
        print('scen',best);a=np.transpose(readimg(f"/vsicurl/{S3}{best[1]}TCI.tif",b,s,Resampling.cubic),(1,2,0)).astype(np.float32);m=(acc.sum(2)==0)&(a.sum(2)>0);acc[m]=a[m]
    np.save(f,acc);return acc
tiles=['56/H/LH'] if SYD else ['34/V/CL','33/V/XF'] if ST else ['32/V/NM','32/V/PM'] if OSL else ['33/U/UB','33/V/UC']
tone=lambda a:np.clip((lambda g:g+(a**.85-g)*1.2)((a**.85).mean(2,keepdims=True)),0,1)
sat=tone(np.clip(senti(bounds,1024,tiles)*1.15/255,0,1));sat=cv2.resize((sat*255).astype(np.uint8),(SZ,SZ),interpolation=cv2.INTER_CUBIC)
k_=.10 if CPH else .3;im=cv2.addWeighted(np.minimum(sat,150),k_,np.full_like(sat,(134,130,122)),1-k_,0) # Köpenhamn: jämn stenläggning mellan husen
lu=rd('land_use');la_=rd('land')
GR={'park','garden','grass','cemetery','recreation_ground','golf_course','village_green','meadow','flowerbed','greenfield','dog_park','allotments','pitch','playground','zoo'}
ov=im.copy();green=np.zeros((SZ,SZ),np.uint8)
for r in lu:
    if r['class'] in GR:fill(ov,geo(r),(104,132,74));fill(green,geo(r),255)
wood=[]
for r in la_:
    if r['class'] in('forest','wood','scrub','grass','grassland','shrubbery'):
        g=geo(r);dk=r['class'] in('forest','wood');fill(ov,g,(72,98,54) if dk else (112,138,80))
        if dk:wood+=polys(g)
im=cv2.addWeighted(ov,.72,im,.28,0)
for r in lu:
    if r['class'] in('plaza','pedestrian','pier'):fill(im,geo(r),(148,141,130))
seg=rd('segment');WD={'motorway':16,'trunk':15,'primary':15,'secondary':13,'tertiary':11,'residential':9,'unclassified':8,'living_street':8,'service':5,'pedestrian':8,'cycleway':3.5,'footway':2.4,'path':2,'track':3,'unknown':4}
roads=[]
for r in seg:
    if r['subtype']!='road' or r['class'] not in WD:continue
    fl=[x for f in r['road_flags'] or [] for x in f['values'] or []]
    if 'is_tunnel' in fl:continue
    roads.append((r['class'],geo(r),'is_bridge' in fl))
def draw(rs):
    for c,g,_ in rs:
        if WD[c]>=8:stroke(im,g,(142,138,131),WD[c]+6)
    for c,g,_ in rs:
        if WD[c]<4.5:stroke(im,g,(150,141,122),WD[c])
    for c,g,_ in rs:
        if WD[c]>=4.5:stroke(im,g,(146,138,127) if c=='pedestrian' else (84,86,90),WD[c])
FAST=len(sys.argv)>3
if not FAST:draw([r for r in roads if not r[2]])
for g in BG:fill(im,g,(112,104,98))
fill(im,WU,(38,66,84))
draw([r for r in roads if r[2]])
mask=np.zeros((2048,2048),np.uint8);fill(mask,WU,255)
for c,g,b in roads:
    if b:stroke(mask,g,0,WD[c]+(6 if WD[c]>=8 else 1))
for r in rd('infrastructure'):
    if r['class'] in('pier','quay','breakwater','dock'):
        g=geo(r)
        if 'Poly' in g.geom_type:fill(im,g,(150,136,116));fill(mask,g,0)
        elif 'Line' in g.geom_type:stroke(im,g,(150,136,116),4);stroke(mask,g,0,4)
if not FAST:Image.fromarray(im).save(f'{OUT}/{n}-sat.jpg',quality=80)
if not FAST:Image.fromarray(cv2.resize(im,(480,480),interpolation=cv2.INTER_AREA)).save(f'{OUT}/{n}-thumb.jpg',quality=82)
Image.fromarray(mask).save(f'{OUT}/{n}-mask.png',optimize=True)
# yttre
ob=(lon0-3*half/MO,lat0-3*half/ML,lon0+3*half/MO,lat0+3*half/ML)
os_=tone(np.clip(senti(ob,1024,tiles)*1.15/255,0,1));m=(os_.sum(2)<.02)|((os_.mean(2)<.2)&(os_[...,1]<os_[...,2]*1.25));m=nd.binary_opening(m,iterations=2);os_=np.clip(os_*.8+.08,0,1);os_[m]=(.24,.35,.42)
Image.fromarray((os_*255).astype(np.uint8)).save(f'{OUT}/{n}-outer-sat.jpg',quality=80)
big2,org2=terrarium(ob,z=11);LON,LAT=np.meshgrid(np.linspace(ob[0],ob[2],200),np.linspace(ob[3],ob[1],200));H2=np.maximum(0,nd.gaussian_filter(sample_dem(big2,org2,LAT,LON),1)-3)
if SYD:H2=np.minimum(H2,nd.median_filter(H2,9)+12) # toppar som är fel i höjddatan
if OSL: # mjuk skarv mellan stadens mark och åsarna runt om
    x2,y2=(LON-lon0)*MO,(LAT-lat0)*ML;u_=np.clip((np.maximum(abs(x2),abs(y2))-half)/1100,0,1);H2=H2*u_+(1-u_)*np.minimum(H2,samp(dem,np.clip(x2,-half,half).ravel(),np.clip(y2,-half,half).ravel()).reshape(H2.shape))
open(f'{OUT}/{n}-outer-dem.txt','w').write(base64.b64encode(np.clip(np.round((H2-hmin+500)*2),0,65535).astype('<u2').tobytes()).decode())
# ---------- hus ----------
parts=rd('building_part');PG=[shapely.make_valid(geo(r)) for r in parts];PT=STRtree(PG)
pal=[];pidx={}
def col(c):
    c=c.upper().lstrip('#')
    if c not in pidx:pidx[c]=len(pal);pal.append(c)
    return pidx[c]
FIX={'FF0000':'B4492F','FFFF00':'E2BC63','008000':'6FAE98','FFA500':'D8924A','FFFFFF':'EFEBE0','000000':'34363A','8B4513':'8A5A3C','6EBE9F':'74B39C'}
def tonec(c):
    c=c.upper().lstrip('#')
    if c in FIX:return FIX[c]
    a=np.array([int(c[i:i+2],16) for i in(0,2,4)],float);g=a.mean();s=(a.max()-a.min())/255;a=g+(a-g)*(.6 if s>.6 else .9);return '%02X%02X%02X'%tuple(np.clip(a,20,240).astype(int))
dark=lambda c:sum(int(c.lstrip('#')[i:i+2],16) for i in(0,2,4))<330
# Nyhavns solsida från Kongens Nytorv mot hamnen, i samma omväxling som på plats (ungefärliga kulörer)
NYC='E9DDBF D8DCD9 E8B93F 9FB9C4 D9772F F0EADB 2F5F86 B93A2B E6A93A EFE6D2 7A2A26 5F8FA8 E3913A F2EDE0 C9472F E8C65A 41698A D8D0BC C8622F EADFC6 8E3328 E5B24A 86A7AE F0E8D6 D06A35 E9DDC2 A93B2C E7C05A F1ECE0 6F93A3 DB8A3C C2402E EFE3C8 E0A63E'.split()
PLATS={'stockholm':[(59.32478,18.07024,'7E9268',18),(59.32506,18.06998,'E2B65A',20),(59.32500,18.07004,'D98C46',19),(59.32472,18.07069,'E9C680',20),(59.32482,18.07092,'C8693E',20)]}
def style(x,y,r):
    lat=lat0+y/ML;lon=lon0+x/MO;s=random.random()
    if SYD:
        if lat>-33.8515:W='B5583E A9503A C98A6A E4DAC4 C4744E D8C6A0 9C4A36';RF='A8462D 9C4029 6B4A40 8E3D2A';sty=2 if s<.6 else 0
        if SYD and lat>-33.8515 and (r['num_floors'] or 0)>=7:W='D8C6A0 C9B08C E4DAC4 B8B2A6 A98F76 CFC8BA B9775A';RF='4A4D52 5E6266';sty=1
        elif lat>-33.8515:pass
        elif lat>-33.8625 and lon<151.2098:W='D9B882 C9A46E A9583F E3C794 B8704F D8C6A0 CFAE7C';RF='4A4D52 8E3D2A 5E6266 6B4A40';sty=2 if s<.45 else 1
        elif lon>151.2165:W='E4DAC4 D9B882 C9CDCF E9E1CC';RF='5E6266 8E3D2A';sty=0
        else:W='D9BF92 C9B08C B9A184 E3D3AE CDBB9C A9A79E D8B98A';RF='4A4D52 5E6266 6F7873';sty=1
    elif OSL:
        if lat<59.9095 and lon>10.7495:W='C9CDCF 8E979D E4E1D9 A9835F 7C8790 B7B2A8 5E676E';RF='4A4D52 5E6266';sty=4 if s<.75 else 2
        elif lat<59.9112 and 10.7185<lon<10.7305:W='A9503A 9AA3A8 C9CDCF 7C8790 B8633F D8D2C4';RF='4A4D52 5E6266';sty=4 if s<.5 else 2
        elif lon<10.7285:W='EBE0C2 E6CFA0 D9B9A0 CFD3CC E9E4D6 D8B47E B9C2BC D9A38C';RF='3C3F44 4A4D52 3A3B3E';sty=1
        else:W='E3D3AE D9C493 C9B08C E8DFCB B9604A A9A79E D8B98A';RF='3C3F44 4A4D52 6F8F83';sty=1 if s<.55 else 0
    elif ST:
        if 59.3215<lat<59.3272 and 18.060<lon<18.0785:W='E2A95C D98C46 C8693E E9C680 D79378 B4553D ECDAB2 E0B070';RF='2E2F32 5B3327 6B3B2B 3A3B3E';sty=0
        elif lat>59.3305 and 18.0745<lon<18.11:W='D9C8A4 CFB58C E8DEC6 B97658 CBBBA2 E5CE9F D3A878';RF='303236 3B3E42 74B39C 5B3A2E';sty=1
        elif 18.09<lon and lat<59.331:W='E2B765 B4492F E9DDC0 D9C08C C98A4E';RF='3A3B3E 7A3E2C 5B3A2E';sty=0
        else:W='E3D3AE D7B98A C99E70 C2B8A6 EADFC8 B8704F DCC59A';RF='303236 3B3E42 45474A 6B3B2B';sty=1 if s<.6 else 0
    else:
        if NY.distance(shapely.Point(x,y))<48 and y>NYy(x):W=NYC[min(len(NYC)-1,int(NY.project(shapely.Point(x,y))/12.2))];RF='A8462D 9C4029 B04D31';sty=5
        elif NY.distance(shapely.Point(x,y))<48:W='E8DFC8 D9B36A B5583E E4D6B4 C98A55 D8D2C4 E9CF8E';RF='A8462D 8E3D2A 3C3F44';sty=5
        elif lat>55.6865 and lon<12.585 or lat<55.6735:W='A9503A B8633F C98A55 D8BC86 9C4A36 E4DAC4 C4744E';RF='A8462D 3C3F44 4A4D52 8E3D2A';sty=2
        else:W='E9E1CC DCC48F B5583E D8D2C4 C9A15D E6D3A6 A9503A CDB79A';RF='A8462D A8462D 3C3F44 4A4D52';sty=0 if s<.5 else 2
    return random.choice(W.split()),random.choice(RF.split()),sty
NY=shapely.LineString(tox([[12.5879,55.68052],[12.5940,55.67894]]))
NYy=lambda x:NY.coords[0][1]+(x-NY.coords[0][0])*(NY.coords[1][1]-NY.coords[0][1])/(NY.coords[1][0]-NY.coords[0][0])
FIXH={'Queen Victoria Building':(22,5,1),'Sydney Town Hall':(17,5,1),'Crown Sydney Hotel Resort':(28,0,0),"St Mary's Cathedral":(26,9,1),'International Tower One':(217,0,0),'International Tower Two':(178,0,0),'International Tower Three':(168,0,0),'Chifley Tower':(240,0,0),'Aurora Place':(200,0,0),'Quay Quarter Tower':(216,0,0),'Gateway Sydney':(165,0,0),'Deutsche Bank Plaza':(230,0,0),'Grosvenor Place':(180,0,0),'Shangri-La Hotel':(140,0,0),'Four Seasons Hotel':(118,0,0),'Customs House':(24,4,1),'Museum of Contemporary Art':(24,0,0),'State Library of New South Wales':(18,0,0),'Mitchell Library':(19,3,1),'Naala Nura':(16,2,1),'Department of Lands':(20,5,1),'Sydney General Post Office':(24,5,1),'Park Hyatt Sydney':(15,0,0),'Hyde Park Barracks':(13,4,2),'The Mint':(9,3,1),'Luna Lounge':(10,3,1),'Big Top':(17,5,1),'Sirius':(34,0,0),'Hilton Sydney':(150,0,0),'Registrar General\'s Building':(18,4,1),
 'Konserthuset':(26,2,1),'Dramaten':(27,5,1),'Kulturhuset':(24,0,0),'NK':(32,3,1),'Åhléns':(28,0,0),'Schantzska huset':(20,5,1),'Seyfridtzska huset':(19,5,1),'Grillska huset':(20,5,1),'Abbamuseet':(11,0,0),'Radiohuset':(30,0,0),
 'Deichman Bjørvika':(29,0,0),'Clarion Hotel Oslo':(33,0,0),'Clemenskvartalet':(27,0,0),'Mariakvartalet':(24,0,0),'Bjørvika skole':(16,0,0),'Tollboden':(18,4,1),'Vestbanehallen':(13,4,1),'Oslo postgård':(28,5,1),'Norges Bank':(17,0,0),'Nasjonalbiblioteket':(20,4,1),'Domus bibliotheca':(17,3,1),'Domus academica':(17,3,1),'Skur 13':(11,0,0),
 'Det Kongelige Teater':(27,5,1),'Hotel d’Angleterre':(26,6,1),'Magasin Du Nord':(29,6,1),'Charlottenborg':(19,5,1),'Den Franske Ambassade':(18,4,1),'Hardorffs Hus':(20,4,1),'Nimb Hotel':(15,0,0),'H.C. Andersen Slottet':(17,4,1),'Københavns Hovedbanegård':(21,8,1),'Radisson SAS Royal':(70,0,0),'Søpavillonen':(9,3,1),'Tycho Brahe Planetarium':(34,0,0),'Tivolis Koncertsal':(16,0,0)}
OVR={
 'Queen Victoria Building':('D3A46A','74B39C',3),'Crown Sydney Hotel Resort':('C9D6DC','5E6266',4),'Customs House':('D9BC88','5E6266',1),'Museum of Contemporary Art':('DDB880','4A4D52',1),"St Mary's Cathedral":('D9AE6A','5E6266',3),'Sydney Town Hall':('D8B57C','6F7873',3),'St Andrews Cathedral':('CFAE7C','5E6266',3),'Mitchell Library':('DCC08E','5E6266',1),'Naala Nura':('D9B882','5E6266',1),'Department of Lands':('D6B27A','74B39C',1),'Sydney General Post Office':('D9B47E','5E6266',1),'Hyde Park Barracks':('B9674A','6F7873',2),'The Mint':('E3C68A','5E6266',0),'Sydney Observatory':('DDB77C','5E6266',0),'International Tower One':('A98378','4A4D52',4),'International Tower Two':('8FA6B4','4A4D52',4),'International Tower Three':('7E9A86','4A4D52',4),'Chifley Tower':('A98F86','4A4D52',4),'Aurora Place':('C9D6DC','4A4D52',4),'Deutsche Bank Plaza':('9FB4C0','4A4D52',4),'Quay Quarter Tower':('C9D3D8','4A4D52',4),'Park Hyatt Sydney':('D9C39A','5E6266',0),'Luna Lounge':('F0E2B8','B4492F',0),'Big Top':('E8C65A','B4492F',0),'Sirius':('A9A79E','5E6266',0),'Pier One Sydney':('E4DAC4','5E6266',2),'Strand Arcade':('C98A6A','5E6266',1),'State Library of New South Wales':('C9CDCF','5E6266',4),
 # Oslo
 'Oslo rådhus':('93442F','6B4A40',2),'Det kongelige slott':('EBDDA8','6F7873',1),'Stortinget':('D9BC7E','6D726E',3),'Nationaltheatret':('D9B66A','5E7F78',1),'Akershus slott':('B7A88F','7E9A86',0),'Oslo domkirke':('A0634A','3A3F42',3),'Uranienborg kirke':('A85A40','3C3F44',3),'Nasjonalmuseet':('8F938F','6E7270',4),'Munchmuseet':('A9AFB2','8E9497',6),'Deichman Bjørvika':('DDE3E4','C9CDCF',4),'Vestbanehallen':('E3B75A','4A4D52',1),'Tollboden':('B9604A','4A4D52',1),'Domus media':('E0CFA0','5E7F78',1),'Domus academica':('E0CFA0','5E7F78',1),'Domus bibliotheca':('E0CFA0','5E7F78',1),'Oslo Østbanestasjon (Oslo Ø)':('E0C48C','4A4D52',3),'Østbanehallen':('E0C48C','4A4D52',3),'Oslo sentralstasjon (Oslo S)':('9AA3A8','4A4D52',4),'Norges Bank':('B08A6E','4A4D52',2),'Havnelageret':('D8CDB4','4A4D52',1),'Oslo postgård':('B7A88F','4A4D52',1),'Nasjonalbiblioteket':('D9B47E','4A4D52',1),'Historisk museum':('E3C68A','3C3F44',1),
 'DNB A':('9C8F7E','4A4D52',4),'DNB B - "the Carve"':('F0EEE8','D8D4CA',4),'DNB C':('6F7A80','4A4D52',4),'MAD':('EDEDEA','4A4D52',2),'Deg16':('3E464C','2F3438',4),'Deloitte':('A8C4C0','4A4D52',4),'KLP':('B98A62','4A4D52',4),'DEG8':('2E3236','2F3438',4),'Clarion Hotel Oslo':('B7A57E','4A4D52',4),'Clemenskvartalet':('C7A27E','4A4D52',2),'Mariakvartalet':('D8D2C4','4A4D52',4),'Bjørvika skole':('B58A62','4A4D52',2),
 # Stockholm
 'Dramaten':('F1EEE6','74B39C',3),'Konserthuset':('7FA8CC','4A5A64',0),'Kulturhuset':('C9D0D2','4A4D52',4),'NK':('CFC3A8','4A4D52',1),'Åhléns':('B9A68C','4A4D52',0),'Schantzska huset':('B5382A','5B3327',5),'Seyfridtzska huset':('E09A3C','5B3327',5),'Grillska huset':('E6C064','2E2F32',5),'Börshuset':('E9DCC0','3A3B3E',1),'Södra kungstornet':('D9B98A','4A4D52',1),'Norra kungstornet':('D9B98A','4A4D52',1),'Operahuset':('C9A27E','74B39C',3),'Nationalmuseum':('E1D3BF','4A4D52',3),'Abbamuseet':('E9E4DA','4A4D52',4),'Etnografiska museet':('9C3E2E','4A4D52',2),'Riksdagshuset':('CDB89C','74B39C',3),'Riddarhuset':('A5553C','74B39C',3),'Klara kyrka':('A8503A','74B39C',3),'Liljevalchs konsthall':('E3D6B8','4A4D52',0),

 'Det Kongelige Teater':('D9C8A0','5E7F78',3),'Hotel d’Angleterre':('F3EFE6','42504E',1),'Magasin Du Nord':('DDCDA8','4C5A5A',1),'Charlottenborg':('9C4A36','3C3F44',0),'Den Franske Ambassade':('E8DDC2','3C3F44',1),'Hardorffs Hus':('EBE4D4','3C3F44',1),'Nimb Hotel':('F5F2EA','F0ECE2',3),'H.C. Andersen Slottet':('A5553C','4A4D52',2),'Københavns Hovedbanegård':('A5553C','4A4D52',3),'Radisson SAS Royal':('8FA39C','4A4D52',4),'Søpavillonen':('F1EDE2','74B39C',1),'Tycho Brahe Planetarium':('D2A074','6A6A66',0),'Frihedsstøtten':('A5553C','A5553C',0),'Stockholms stadshus':('9C4A35','74B39C',3),'Stockholms slott':('CDA887','4A4B4E',3),'Nordiska museet':('B9A184','6B7F78',3),'Vasamuseet':('7A4A3A','6F9C8A',2),'Riddarholmskyrkan':('A8503A','3A3B3E',3),'Tyska kyrkan':('A85A40','74B39C',3),'Storkyrkan':('E2BC7C','3A3B3E',3),
 'Københavns Rådhus':('A5553C','4A4D52',3),'Christiansborg Slot':('B9B3A6','74B39C',3),'Rosenborg Slot':('A8503A','74B39C',3),'Vor Frelsers Kirke':('9E4D38','3C3F44',3),'Marmorkirken':('CFC8B8','74B39C',3),'Børsen':('A5553C','74B39C',3),'Rundetårn':('D9B889','3C3F44',0),'Vor Frue Kirke':('E4D9BF','74B39C',3),'Operaen':('B9B6AE','55585C',4),'Radisson Blu':('8B8F94','3C3F44',4)}
# Köpenhamn: hus längs rundan som kartan saknar höjd eller kulör på. (höjd, takhöjd, takform), (vägg, tak, fasadstil). Ungefärliga
FIXH.update({'Dagmarhus':(25,0,0),'Industriens Hus':(30,0,0),'Cirkusbygningen':(27,11,4),'Axelborg':(29,5,1),'Copenhagen Plaza':(24,5,1),'Panoptikonbygningen':(42,0,0),'Buen':(21,0,0),'Astoria':(19,0,0),'Grand Hotel':(21,5,1),'Vesterport':(27,0,0),'Hotel Mayfair':(21,5,1),'Scandic Copenhagen':(62,0,0),
 'Fagligt Fælles Forbund':(21,0,0),'Dannerhuset':(17,5,1),'Katolsk Apostolisk Kirke':(16,6,2),'Tivoli Food Hall':(11,0,0),'Den Frie':(9,3,1),'A. P. Møller Mærsk':(27,0,0),'By & Havn':(17,0,0),'Søkortarkivet':(20,5,1),'Designmuseum Danmark':(12,5,1),'Admiral':(24,8,1),'Visitationsbygningen':(7,3,1),
 'Prins Wilhelms Palæ':(20,5,1),'Erichsens Palæ':(17,4,1),'Nationalbanken':(24,0,0),'C.F. Tietgens Hus':(22,5,1),'Udenrigsministeriet':(27,0,0),'NH Collection Copenhagen':(24,0,0),'Bartholomæusgården':(22,5,1),'Lagkagehuset':(23,0,0),'Kvinderegensen':(17,4,1),'Deloitte':(26,0,0),'HK Danmark':(27,0,0),
 'BLOX':(29,0,0),'Danhostel Copenhagen City':(52,0,0),'Krystallen':(24,0,0),'Nobis Hotel Copenhagen':(22,5,1),'Holckenhus':(27,6,1),'Hovedbrandstationen':(19,5,1),'Dehns Palæ':(18,4,1),'Bernstorffs Palæ':(17,4,1),'Go Hotel Østerport':(10,0,0),'Københavns Museum':(18,5,1),'Nationalmuseet':(16,5,1),'Den Amerikanske Ambassade':(17,0,0),'Acciseboden':(6.5,2.6,1)})
# byggnadsdelar utan höjd: hus -> {delens yta i kvm: höjd}
PH={'Skuespilhuset':{7112:9,5418:13,1400:18,751:30},'Ny Carlsberg Glyptotek':{56:22,35:22,97:22,103:22},'Axel Towers':{50:50},'Radisson Blu':{80:14,4079:14}}
OVR.update({'Dagmarhus':('C9CBC4','4A4D52',0),'Industriens Hus':('8E9BA3','4A4D52',4),'Cirkusbygningen':('E0CDA6','6F7873',3),'Axelborg':('B7A07E','5E4A3C',1),'Copenhagen Plaza':('9C4A36','3C3F44',2),'Panoptikonbygningen':('B7B2A8','4A4D52',4),'Buen':('C4C0B6','4A4D52',4),'Astoria':('CFC8B4','4A4D52',0),
 'Grand Hotel':('EFE6D2','4A4D52',1),'Vesterport':('86968A','5E7F78',4),'Scandic Copenhagen':('BFBDB6','4A4D52',4),'Dannerhuset':('A5503C','3C3F44',2),'Katolsk Apostolisk Kirke':('A5553C','4A4D52',3),'Den Frie':('8A3B2E','3C3F44',0),'A. P. Møller Mærsk':('DDE3E6','C9CDCF',4),'By & Havn':('A9AAA4','4A4D52',0),
 'Designmuseum Danmark':('E0CE9C','8E3D2A',0),'Admiral':('A86A4A','8E3D2A',2),'Visitationsbygningen':('D9B25F','A8462D',0),'Prins Wilhelms Palæ':('DCCB9E','3C3F44',1),'Dehns Palæ':('E3D6BC','2E2F32',1),'Bernstorffs Palæ':('E3D6BC','2E2F32',1),'Skuespilhuset':('5E4C40','3C3A38',2),'Det Gule Palæ':('E0B860','2E2F32',1),
 'Erichsens Palæ':('EAE4D4','4A4D52',1),'Nationalbanken':('59605F','3C3F44',4),'Holmens Kirke':('A05A42','74B39C',3),'C.F. Tietgens Hus':('A0523C','3C3F44',2),'Udenrigsministeriet':('7E6656','4A4D52',4),'NH Collection Copenhagen':('A3563F','4A4D52',2),'Bartholomæusgården':('A5553C','3C3F44',2),
 'Lagkagehuset':('E2C24A','4A4D52',8),'Kong Haakons Kirke':('A5553C','8E3D2A',3),'Kvinderegensen':('A05A42','A8462D',2),'BLOX':('B9CBC2','8E9497',4),'Danhostel Copenhagen City':('CFC9BC','4A4D52',0),'Krystallen':('C4D2D6','8E9497',4),'Nobis Hotel Copenhagen':('E6E0D0','4A4D52',1),
 'Ny Carlsberg Glyptotek':('B0694E','4A5F58',3),'Holckenhus':('C9B48A','3C3F44',1),'Hovedbrandstationen':('A5553C','3C3F44',2),'Københavns Museum':('A5553C','3C3F44',2),'Nationalmuseet':('DCC796','3C3F44',1),'Den Engelske Kirke':('9C9A90','6F7873',3),'Svenska Kyrkan':('A5553C','74B39C',3),
 'Go Hotel Østerport':('6A5A4E','4A4D52',4),'Den Amerikanske Ambassade':('D8D6CE','4A4D52',4),'Acciseboden':('E2B84E','A8462D',0),'Marmorkirken':('CFC8B8','74B39C',3),'Kolonnaden':('DECCB0','74B39C',0),
 **{f'{k} Palæ':('DECCB7','2E2F32',7) for k in("Christian den VIII's","Frederik den VIII's","Christian den VII's","Christian den IX's")}})
ov_=json.load(open(f'{HERE}/skip.json')) if os.path.exists(f'{HERE}/skip.json') else {};SK=set(ov_.get(n,[]))
# butiksfönster bara där det finns butiker, kaféer eller restauranger (Overture places), se SHOPS
SHOPS=re.compile('restaurant|store|bar$|eatery|shop|cafe|bakery|bank|art_gallery|pharmacy|fast_food|beauty|supermarket|market|pub')
shp=None
if CPH and os.path.exists(f'{HERE}/{n}-place.parquet'):shp=STRtree([geo(r) for r in rd('place') if SHOPS.search(r['basic_category'] or '')])
def noshop(q):return 0 if shp is None else 4*(len(shp.query(q,predicate='dwithin',distance=5))==0)
hall={};pts=[];hv=[]
for r,g in zip(bld,BG):
    h=r['height'] or 0;f=r['num_floors'] or 0
    if max(h,f*3.4)>4 and g.area>80:c=g.centroid;pts.append((c.x,c.y));hv.append(max(h,f*3.3+2))
ht=cKDTree(pts);hv=np.array(hv)
rec=[] # (poly,h,minh,roofh,shape,wall,roof,style)
SH={'flat':0,'hipped':1,'mansard':1,'half_hipped':1,'gambrel':2,'gabled':2,'saltbox':2,'pyramidal':3,'dome':4,'onion':5,'round':4,'cone':3,'skillion':0}
import collections
# väggen som vetter mot torget/gatan, för skyltar, kolonner och torn i city.js
KN=tox([12.58595,55.68052]);STO=tox([18.0707,59.3250]);FT={'Dramaten':tox([18.0766,59.3326]),'Konserthuset':tox([18.0622,59.3348]),'Kulturhuset':tox([18.0643,59.3325]),'Abbamuseet':tox([18.0972,59.3250]),'NK':tox([18.0665,59.3331]),'Åhléns':tox([18.0632,59.3325]),'Schantzska huset':STO,'Seyfridtzska huset':STO,'Grillska huset':STO} if ST else {'Domus media':tox([10.7360,59.9150]),'Nationaltheatret':tox([10.7372,59.9138]),'Vestbanehallen':tox([10.7325,59.9113]),'Nasjonalmuseet':tox([10.7310,59.9110])} if OSL else {'Det Kongelige Teater':KN,'Hotel d’Angleterre':KN,'Magasin Du Nord':KN,'Charlottenborg':KN,'Nimb Hotel':tox([12.5655,55.6740]),'Københavns Hovedbanegård':tox([12.5645,55.6741]),'Søpavillonen':tox([12.5604,55.6818])};FR={}
def nywall(g,h): # Nyhavns fasader mot kanalen, för markiser och skyltar
    for q in polys(g):
        c=np.array(shapely.geometry.polygon.orient(shapely.simplify(q,.8)).exterior.coords)
        for a,b in zip(c,c[1:]):
            v=b-a;L_=np.hypot(*v);m=(a+b)/2;p=shapely.Point(m)
            if L_<4 or NY.distance(p)>45:continue
            t=np.array(NY.interpolate(NY.project(p)).coords[0])-m
            if (v[1]*t[0]-v[0]*t[1])/L_/np.hypot(*t)>.9:FR.setdefault('nyhavn',[]).append([round(float(x),1) for x in(*a,*b,float(samp(dem,*m)[0])-hmin,h)])
def opera(g): # marmortaket som reser sig ur fjorden, med scentornet i aluminium
    o=max(polys(shapely.simplify(g,.6)),key=lambda p:p.area);o=shapely.Polygon(o.exterior);P=tox;W0,E0=P([10.75095,0])[0],P([10.75330,0])[0]
    hf=lambda x,y:np.interp(x,[W0,E0],[.7,17]) # stiger mot öster
    a=shapely.segmentize(o,7).exterior.coords[:-1];x0,y0,x1,y1=o.bounds;ii=[(x,y) for x in np.arange(x0,x1,8) for y in np.arange(y0,y1,8) if o.contains(shapely.Point(x,y)) and o.exterior.distance(shapely.Point(x,y))>3]
    pt=np.array(list(a)+ii);t=[q for q in shapely.delaunay_triangles(shapely.MultiPoint(pt)).geoms if o.contains(q.representative_point()) and q.intersection(o).area>.6*q.area];ix={(round(x,3),round(y,3)):i for i,(x,y) in enumerate(pt)}
    T_=[ix[(round(p[0],3),round(p[1],3))] for q in t for p in shapely.geometry.polygon.orient(q).exterior.coords[:3]]
    FR['opera']=dict(p=[round(float(v),1) for p in pt for v in(*p,hf(p[0],p[1]))],t=T_,n=len(a))
    for r,q in zip(parts,PG):
        h=r['height'] or 0
        if q.intersection(g).area<.5*q.area or h<14:continue
        if h==20 and r['roof_shape']=='skillion':continue
        tw=h>=34;add(q,42 if tw else 25 if h>=23 else 17,0,0,0,'C9CED0' if tw else 'BFD0D6' if h>=23 else 'F0F0EC','F4F4F0','4'if 0 else 0 if tw else 4)
def fronts(nmn,g,h,rr):
    q=max(polys(shapely.simplify(g,1.5)),key=lambda p:p.area);c=np.array(shapely.geometry.polygon.orient(q).exterior.coords);best=None
    for a,b in zip(c,c[1:]):
        v=b-a;L_=np.hypot(*v)
        if L_<(6 if ST else 9):continue
        m=(a+b)/2;t=FT[nmn]-m;no=np.array([v[1],-v[0]])/L_;cs=no@t/np.hypot(*t)
        sc=L_*max(0,cs)-np.hypot(*t)*.12
        if best is None or sc>best[0]:best=(sc,a,b)
    _,a,b=best;m=(a+b)/2;FR[nmn]=[round(float(x),1) for x in(*a,*b,float(samp(dem,*m)[0])-hmin,h,rr)];print('front',nmn,round(float(np.hypot(*(b-a)))),'m, väg',round(line.distance(shapely.Point(m))))
def add(g,h,mh,rfh,sh,wc,rc,sty,sd=None):
    for q in polys(g):
        q=shapely.simplify(q,.35)
        if q.geom_type!='Polygon' or q.is_empty:continue
        rec.append([q,h,mh,rfh,sh,wc,rc,sty,sd])
LG=shapely.MultiPoint(R[RG]);corr=line.buffer(7.2,quad_segs=3);shapely.prepare(corr)
for r,g in zip(bld,BG):
    if r['is_underground'] or not polys(g):continue
    c=g.representative_point();dr=g.distance(line);A_=g.area;nmn=nam(r) or ''
    if max(abs(c.x),abs(c.y))>half-15 or nmn in SK:continue
    if r['class'] in('roof','shed','allotment_house','garage','carport') and dr>150 or A_<25:continue
    # båtar som ritats som hus i Nyhavn, och Tivolis port som byggs i city.js
    if CPH and (NY.distance(c)<13 or A_<70 and NY.distance(c)<22 or not nmn and 300<A_<900 and c.distance(shapely.Point(*tox([12.56615,55.67478])))<12):print('hoppar',nmn,round(A_));continue
    if nmn=='Operahuset i Oslo':opera(g);continue
    if OSL and A_<60 and c.distance(shapely.Point(*tox([10.70739,59.92434])))<15:continue # portstugan, porten byggs i city.js
    if nmn=='Stortinget':r['has_parts']=False;r['height']=20;r['num_floors']=0
    W,RF,sty=style(c.x,c.y,r);o=OVR.get(nmn)
    if CPH and re.match(r'Bygning \d',nmn):o=('D2A566','A8462D',2) # gamla Kommunehospitalet: gult tegel
    if r['facade_color']:W=tonec(r['facade_color'])
    if r['roof_color']:RF=tonec(r['roof_color'])
    if r['class'] in('church','cathedral','chapel'):sty=3
    lt,ln=lat0+c.y/ML,lon0+c.x/MO;ny_=CPH or SYD and (r['num_floors'] or 0)>=7 or (r['num_floors'] or 0)>=9 or OSL and lt<59.9125 and ln>10.7495 or ST and math.hypot((ln-18.0625)*56800,(lt-59.3322)*111320)<430 # glashus bara där det är modernt
    if r['class'] in('office','commercial','hotel') and A_>1400 and ny_ or r['facade_material'] in('glass','metal'):
        if not o:sty=4;W=random.choice(['8C949B','A9A9A4','B8B2A6','7F8A92'])
    if SYD and (r['num_floors'] or 0)>=11 and lt<-33.8575 and not o or SYD and (r['height'] or 0)>45 and not o:sty=4;W=random.choice(['8FA6B4','A9BAC2','6F8796','B8B2A6','9AA9A4','5E7280','C2C4BE'])
    if o:W,RF,sty=o
    if ST and (r['height'] or 0)==72:W,RF,sty,o='BFD3D6','4A4D52',4,(1,) # Hötorgsskraporna
    if SYD and re.search('Opera House$|Harbour Bridge - |Crown Sydney',nmn):
        if 'Opera' in nmn:FR['opera']=[round(float(v),1) for p in shapely.simplify(max(polys(g),key=lambda q:q.area),.7).exterior.coords[:-1] for v in p]
        if 'Bridge' in nmn or 'Opera' in nmn:continue # byggs i city.js
    for la_1,lo_1,W1,h1 in PLATS.get(n,[]):
        if c.distance(shapely.Point(*tox([lo_1,la_1])))<5 and not o:W,RF,sty,o=W1,'5B3327',5,(W1,);r['num_floors']=0;r['height']=h1
    if nmn in FT and r['has_parts']:fronts(nmn,g,{'Domus media':17,'Nationaltheatret':20}.get(nmn,14),0)
    if SYD and nmn in FIXH:r['has_parts']=False
    if r['has_parts']:
        ps=[i for i in PT.query(g,predicate='intersects') if PG[i].intersection(g).area>.5*PG[i].area]
        if ps:
            cov=shapely.union_all([PG[i] for i in ps if (parts[i]['min_height'] or 0)<3]);
            for i in ps:
                p=parts[i]
                if (nam(p) or '') in SK:continue
                ph=p['height'] or (p['num_floors'] or 0)*3.5 or max(r['height'] or 0,(r['num_floors'] or 0)*3.5) or 14
                gg=PG[i];ex=math.sqrt(gg.area);sh=SH.get(p['roof_shape'],0);sd=None
                if CPH and p['roof_shape']=='skillion' and p['roof_direction'] is not None and (p['roof_height'] or 0)>.8:sh=6;sd=p['roof_direction']
                mh=p['min_height'] or 0
                rr=p['roof_height'] or {0:0,6:0,1:min(4,ex*.3),2:min(5,ex*.3),3:ex*.9,4:ex*.5,5:ex*.9}[sh]
                if mh<4 and ph>4 and gg.intersects(corr):gg=gg.difference(corr)
                if nmn=='Munchmuseet' and ph>55:FT[nmn]=tox([10.7520,59.9068]);fronts(nmn,gg,ph,0)
                if ST and ph==72:add(gg,ph,mh,0,0,'BFD3D6','4A4D52',4);continue # Hötorgsskraporna
                if CPH:ph=PH.get(nmn,{}).get(round(PG[i].area),ph)
                add(gg,ph,mh,min(rr,ph-mh),sh,tonec(p['facade_color']) if p['facade_color'] and not o else W,tonec(p['roof_color']) if p['roof_color'] and not (o and dark(p['roof_color'])) else RF,sty,sd)
            rest=g.difference(cov.buffer(.3))
            if rest.area<.25*A_:continue
            g=rest.buffer(-1).buffer(1)
            if not polys(g):continue
            A_=g.area
    fx=FIXH.get(nmn);h=r['height'] or 0;f=r['num_floors'] or 0
    if f:h=max(h,f*(3.8 if SYD and f>12 else 3.3)+2)
    elif h<4 or (CPH and h<9 and A_>90):
        dd,ii=ht.query((c.x,c.y),k=7);h2=float(np.median(hv[ii]));h=max(h,h2 if A_>90 and dd[0]<120 else 5 if A_<140 else 8)
    if A_<60:h=min(h,5)
    ny=CPH and sty==5
    if ny:h=max(h if f else 0,(16.5,18.5,15,19.5,17.5)[int(NY.project(shapely.Point(c.x,c.y))/12.2)%5])
    if fx:h=fx[0]
    if dr<9 and g.intersects(corr) and h>3 and not (SYD and h<30 and g.distance(LG)>9):
        g=g.difference(corr)
        if g.area<25:continue
    sh=r['roof_shape'];s=SH[sh] if sh in SH else (0 if sty==4 or A_<60 else 2 if A_<220 and len(polys(g)[0].exterior.coords)==5 and h<14 else 1)
    ex=math.sqrt(A_);rr=r['roof_height'] or {0:0,1:min(4.2,ex*.28),2:min(5,ex*.35),3:min(h*.4,ex*.5),4:ex*.4,5:ex*.5}[s]
    if ny:s=1;rr=4.6
    if CPH and A_>450 and dr<32 and 2130<line.project(c)<2262: # Søtorvets gavlhus vid Dronning Louises Bro
        W,RF,sty='E3D6B8','46585A',1;h=24;rr=7;s=1;HN=sorted({p[:2] for p in shapely.simplify(max(polys(g),key=lambda p:p.area),2).exterior.coords},key=lambda p:line.distance(shapely.Point(p)))
        for q in(HN[0],next(p for p in HN if math.dist(p,HN[0])>14)):FR.setdefault('søtorv',[]).append([round(float(q[0]),1),round(float(q[1]),1),round(float(samp(dem,q[0],q[1])[0])-hmin,1),24])
    if fx:rr=fx[1];s=fx[2]
    add(g,h,0,min(rr,h*.6),s,W,RF,sty)
    if ny and c.y>NYy(c.x):nywall(g,h)
    if nmn in FT and not r['has_parts']:fronts(nmn,g,h,rr)
# avstånd -> detaljnivå
GE=np.array([r[0] for r in rec]);DR=shapely.distance(GE,line);T=STRtree(GE);HT=np.array([r[1] for r in rec]);MH=np.array([r[2] for r in rec])
sel=[];ep=[];eo=[]
for i,r in enumerate(rec):
    dd=DR[i];ar=GE[i].area;tall=r[1]>32
    if dd>230 and not tall and (ar<140 or dd>1100 and ar<450 or dd>2200):continue
    lod=0 if dd<130 else 1 if dd<420 or tall else 2
    p=r[0] if lod<2 else shapely.simplify(r[0],2.0)
    if p.geom_type!='Polygon' or p.is_empty:p=r[0]
    slit=set();p=shapely.geometry.polygon.orient(p);hl=[h for h in p.interiors if shapely.Polygon(h).area>(90 if lod<2 else 400)]
    c=np.array(p.exterior.coords)[:-1]
    for h in hl: # innergårdar: skär upp en slits från ytterkanten till gården
        hc=np.array(h.coords)[:-1];dd_=((c[:,None]-hc[None])**2).sum(2);i0,j0=np.unravel_index(dd_.argmin(),dd_.shape);nh=len(hc)
        c2=np.r_[c[:i0+1],np.roll(hc,-j0,0),hc[j0:j0+1],c[i0:]];sh_=nh+2;slit={k if k<i0 else k+sh_ for k in slit}|{i0,i0+nh+1};c=c2
    if len(c)>250 or len(c)<3:slit=set();c=np.array(shapely.geometry.polygon.orient(shapely.simplify(p,1.5)).exterior.coords)[:-1]
    nx=np.roll(c,-1,0)-c;l=np.hypot(*nx.T)+1e-9;mid=c+nx/2+np.c_[nx[:,1],-nx[:,0]]/l[:,None]*.7
    sel.append([i,lod,c,len(ep),slit]);ep+=list(mid);eo+=[i]*len(c)
ep=shapely.points(np.array(ep));eo=np.array(eo);a,b=T.query(ep,predicate='intersects')
hid=np.zeros(len(eo),bool);g_=(HT[b]>=HT[eo[a]]-1.5)&(MH[b]<=MH[eo[a]]+.5)&(b!=eo[a]);hid[a[g_]]=True
tops={}
if ST:
    i=max((i for i in range(len(rec)) if rec[i][0].distance(shapely.Point(tox([18.0544,59.3275])))<90),key=lambda i:rec[i][1]+rec[i][2]*0);c=GE[i].centroid;tops['stadshuset']=[round(c.x,1),0,round(c.y,1)];i_top=i;print('torn',rec[i][1:5],c)
buf=bytearray();tri=0;cnt=[0,0,0]
for i,lod,c,o,slit in sel:
    r=rec[i];nP=len(c);cnt[lod]+=1;sh=r[4]
    if lod==2:sh=0 if sh<3 else sh
    if slit:sh=0
    if sh in(1,): # går det att dra in taket?
        ins=min(3.6,math.sqrt(GE[i].area)*.22);b_=shapely.buffer(shapely.Polygon(c),-ins,join_style='mitre')
        if b_.geom_type!='Polygon' or b_.is_empty or len(b_.exterior.coords)-1!=nP:sh=0;r[1]-=r[3]*.4 if r[3]<5 else 0
    if sh==2 and nP!=4:sh=1 if False else 0
    if r[3]<.4:sh=0
    if sh==6 and (slit or r[8] is None):sh=0;r[1]-=r[3]*.5
    e=hid[o:o+nP].copy();e[list(slit)]=True;bits=bytearray((nP+7)//8)
    for k in range(nP):
        if e[k]:bits[k//8]|=1<<(k%8)
        else:tri+=2
    tri+=nP
    base=float(samp(dem,*GE[i].centroid.coords[0])[0])
    base=min(base,float(samp(dem,c[:,0],c[:,1]).min()+.0)) if r[2]<1 else base
    base=max(base,1.0)
    buf+=struct.pack('<BBBBBBHHHH',nP,lod|noshop(GE[i]),sh,r[7],col(r[5]),col(r[6]),round(base*10),round(r[1]*10),round((r[2]-1.6 if OSL and r[2]>3 else r[2])*10),round(r[3]*10) if sh else 0)+bits+np.round(c*5).astype('<i2').tobytes()
    if sh==6: # snedtak: höjden i varje hörn, 0-255 av takets höjd. Riktningen är den som taket lutar nedåt mot
        t_=c@np.array([math.sin(math.radians(r[8])),math.cos(math.radians(r[8]))]);buf+=np.round(255*(t_.max()-t_)/max(.01,t_.max()-t_.min())).astype(np.uint8).tobytes()
if tops:tops['stadshuset'][1]=round(float(samp(dem,tops['stadshuset'][0],tops['stadshuset'][2])[0])-hmin+rec[i_top][1],1)
print('hus',cnt,'ca trianglar',tri,'bytes',len(buf),'färger',len(pal));assert len(pal)<256
# ---------- träd ----------
tp=[]
for r in la_:
    if r['class']=='tree':
        g=geo(r);tp.append((g.x,g.y))
    elif r['class']=='tree_row':
        g=geo(r)
        if 'Line' in g.geom_type:tp+=[(p.x,p.y) for p in (g.interpolate(s) for s in np.arange(0,g.length,9))]
tp=np.array(tp);dt=kd.query(tp)[0];tp=tp[(dt<320)|(rng.random(len(tp))<.25)]
near=line.buffer(260);sc=[]
for q in wood+[p for r in lu if r['class'] in('park','cemetery','garden') for p in polys(geo(r))]:
    a_=q.intersection(near);isw=any(q is w_ for w_ in wood)
    for z,den in((a_,1/110 if isw else 1/420),(q.difference(near),1/900 if isw else 1/2500)):
        if z.is_empty:continue
        k=int(z.area*den);x0,y0,x1,y1=z.bounds
        if k<1:continue
        c=np.c_[rng.uniform(x0,x1,k*4),rng.uniform(y0,y1,k*4)];c=c[shapely.contains_xy(z,c[:,0],c[:,1])][:k];sc.append(c)
tp=np.r_[tp,*sc] if sc else tp
tp=tp[(np.abs(tp)<half-10).all(1)];dt=kd.query(tp)[0]
bT=STRtree(BG);bad=np.zeros(len(tp),bool);a,b=bT.query(shapely.points(tp),predicate='dwithin',distance=1.2);bad[a]=True;bad|=shapely.contains_xy(WU,tp[:,0],tp[:,1]);tp=tp[~bad&(dt>8.2)]
_,uq=np.unique(np.round(tp/3.5).astype(int),axis=0,return_index=True);tp=tp[uq];dt=kd.query(tp)[0]
if SYD:
    a_,b_=DECK['v'],DECK['o'];BP=shapely.MultiPoint(np.r_[R[a_[0]:a_[1]],R[b_[0]:b_[1]]]).buffer(14);ax=shapely.LineString([PS,PN]);tp=tp[~shapely.contains_xy(shapely.union_all([BP,ax.buffer(40)]),tp[:,0],tp[:,1])];dt=kd.query(tp)[0]
if len(tp)>14000:o=np.argsort(dt+rng.uniform(0,250,len(tp)));tp=tp[o[:14000]]
if CPH: # fri sikt mot det man ska känna igen
    vis=np.zeros(len(tp),bool)
    for lo_,la_,rad in((12.58595,55.68052,24),(12.56615,55.67478,27),(12.59757,55.68926,30),(12.56329,55.6742,16),(12.56863,55.6761,16),(12.56912,55.67531,12)):vis|=np.hypot(*(tp-tox([lo_,la_])).T)<rad
    ax=shapely.LineString([line.interpolate(150),line.interpolate(260)]);vis|=shapely.distance(shapely.points(tp),ax)<19
    kn=np.hypot(*(tp-tox([12.58595,55.68052])).T)<75;vis|=kn&(np.arange(len(tp))%3>0)
    vis|=(np.hypot(*(tp-tox([12.5877,55.6806])).T)<45)&(np.arange(len(tp))%4>0)
    tp=tp[~vis]
for lo_,la_,rad in {'stockholm':((18.0652,59.33257,30),(18.07070,59.3250,45),(18.0625,59.3349,40),(18.0767,59.3329,28),(18.0968,59.3250,22)),'oslo':((10.7509,59.9074,110),(10.7552,59.9058,70),(10.7345,59.9110,55),(10.7349,59.9142,30),(10.7537,59.9068,45),(10.7390,59.9132,42),(10.7292,59.9164,30),(10.7070,59.92505,28),(10.7215,59.9070,60)),'sydney':((151.21512,-33.85711,115),(151.2106,-33.8486,55),(151.2067,-33.8717,26))}.get(n,()):
    tp=tp[np.hypot(*(tp-tox([lo_,la_])).T)>rad]
for a_,b_,w_ in {'oslo':(((10.7352,59.91475),(10.7280,59.91700),26),((10.7372,59.91385),(10.7345,59.91438),17),((10.7078,59.92415),(10.6989,59.92767),19)),'sydney':(((151.2214,-33.8617),(151.2160,-33.8580),42),((151.2216,-33.8607),(151.2160,-33.8575),38),((151.2168,-33.8634),(151.2156,-33.8580),24),((151.2170,-33.8615),(151.2158,-33.8575),30),((151.2077,-33.8605),(151.2094,-33.8560),12))}.get(n,()):
    tp=tp[shapely.distance(shapely.points(tp),shapely.LineString(tox([a_,b_])))>w_]
print('träd',len(tp))
# ---------- gatunamn och sevärdheter ----------
sn=[];s0=np.r_[0,np.cumsum([math.hypot(*(P[i+1]-P[i])) for i in range(len(P)-1)])]
for i in range(NR):
    k=min(len(L)-1,int(np.searchsorted(s0,Rsrc[i])));nmn=L[k][2]
    if nmn and (not sn or sn[-1][1]!=nmn):sn.append([i*10,nmn])
sn=[a for a,b in zip(sn,sn[1:]+[[NR*10,'']]) if b[0]-a[0]>=60];sn=[a for i,a in enumerate(sn) if not i or sn[i-1][1]!=a[1]]
if LAS:sn=LSN
lm=[]
for name,la1,lo1,rad,txt,*at in json.load(open(f'{HERE}/lm.json'))[n]:
    p=tox([lo1,la1]);dd=np.hypot(*(R-p).T);k=int(dd.argmin())
    if dd[k]>rad:print('  för långt bort:',name,round(dd[k]));continue
    s=k
    while s>0 and k-s<14 and dd[s-1]<rad:s-=1
    if at:s=at[0]//10 # bestämd plats längs rundan, när närmaste punkten ger sämst vy
    lm.append([int(s*10),name,txt,round(float(dd[k])),*[round(float(v)) for v in p]])
lm.sort();print([(a[0],a[1],a[3]) for a in lm]);print(sn)
json.dump(dict(pal=pal,b=base64.b64encode(buf).decode(),nb=len(sel),t=base64.b64encode(np.round(tp*5).astype('<i2').tobytes()).decode(),tops=tops,fr=FR,br=br,**({'dk':[int(v) for k in 'vo' for v in DECK[k]]} if SYD else {}),sn=sn,lm=lm),open(f'{OUT}/{n}-city.json','w'),separators=(',',':'),ensure_ascii=False)
rl=lambda a,k=1:[round(float(v),k) for v in a]
json.dump(dict(name=n,ver=2,size=size,N=N,dq=16,hmin=hmin,lat0=lat0,lon0=lon0,x=rl(R[:,0]),y=rl(R[:,1]),ele=rl(rh),ter=rl(rh),rh=rl(rh-hmin,2),total=float(NR*10),gain=float(np.clip(np.diff(rh),0,None).sum())),open(f'{OUT}/{n}-route.json','w'),separators=(',',':'))
