"""Bygger en landsvägsrutt (utan hus) av öppna data: vägnät från Overture Maps, höjd från Mapzen Terrain Tiles, bild från Sentinel-2.
   python tools/vag/build.py valkenburg data     (sparar hämtade vägar som *-segment.parquet i mappen du står i)"""
import sys,os,io,re,json,math,itertools,base64,urllib.request
import numpy as np,rasterio
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from rasterio.enums import Resampling
from rasterio.warp import transform_bounds,reproject
from rasterio.transform import from_bounds as tfb
from rasterio.windows import from_bounds,Window
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','stad'))
# punkter: namn, lat, lon, vägnamn (regex). loop = tillbaka till starten
R={
'valkenburg':dict(tiles=['31/U/FS','31/U/GS'],margin=1.6,loop=True,wp=[
  ('Mål på Cauberg',50.8582,5.8200,'Rijksweg|Cauberg'),('Vilt',50.8595,5.8020,'Meesweg'),('Ner till Geulhem',50.8655,5.7910,'Vogelzangweg'),
  ('Geulhemmerberg',50.8660,5.7830,'Geulhemmerweg'),('Terblijt',50.8615,5.7750,'Grote Straat|Schansweg'),('Bemelen',50.8478,5.7600,'Oude Akerstraat|Bemelerweg'),
  ('Bemelerberg',50.8425,5.7990,'Gasthuis'),('Sibbergrubbe',50.8540,5.8345,'Sibbergrubbe'),('Cauberg',50.8605,5.8270,'Cauberg')]),
'annecy':dict(tiles=['31/T/GL','32/T/KR','32/T/LR'],margin=1.8,loop=False,smooth=45,wp=[
  ('Faverges',45.7475,6.2900,'.*'),('Duingt',45.8270,6.2030,'.*'),
  ('Saint-Jorioz',45.8340,6.1650,'.*'),('Sevrier',45.8640,6.1410,'.*'),('Annecy',45.8930,6.1320,'Marquisats')]),
# Flandern runts backar. Kullerstenen (kb) tas ur kartans vägytor.
'flandern':dict(tiles=['31/U/ES'],margin=1.5,loop=True,smooth=9,kb=True,wp=[
  ('Mål på Paterberg',50.7822,3.5488,'Paterbergstraat'),('Rotelenberg',50.8110,3.5735,'Rotelenberg'),('Koppenberg',50.8118,3.5790,'Koppenberg'),('Oude Steenweg',50.8020,3.5940,'Oude Steenweg'),
  ('Hotond',50.7620,3.5650,'Rue du Sable'),
  ('Berchem',50.7890,3.5110,'Stationsstraat'),('Oude Kwaremont',50.7800,3.5255,'Broektestraat'),('Schilderstraat',50.7725,3.5275,'Schilderstraat'),
  ('Ronde van Vlaanderenstraat',50.7672,3.5305,'Ronde Van'),('Paterberg',50.7826,3.5445,'Paterbergstraat')],
  # kort som visas vid backarna: [lat, lon, rubrik, text]
  lm=[(50.8122,3.5735,'Koppenberg','Kullersten upp till 22 %. Här har proffsen fått kliva av och gå'),(50.7610,3.5640,'Hotond','Rundans högsta del, sedan bär det ner mot Schelde'),
   (50.7815,3.5258,'Oude Kwaremont','Lång backe på kullersten upp genom byn'),(50.7824,3.5452,'Paterberg','Sista backen: kort, rak och brant på kullersten ända till mål')]),
'ardennerna':dict(tiles=['31/U/FS','31/U/FR'],margin=1.6,loop=False,smooth=13,end=17250,wp=[
  ('Remouchamps',50.4800,5.7130,'.*'),('La Redoute',50.4880,5.7045,'Redoute'),('Sprimont',50.5080,5.6600,'.*'),
  ('Mery',50.5470,5.5900,'.*'),('Roche-aux-Faucons',50.5538,5.5675,'Avister')],
  lm=[(50.4868,5.7050,'Côte de La Redoute','Klassikerns mest kända backe, upp från Remouchamps'),(50.5010,5.6645,'Sprimont','Ner genom byn och vidare mot nästa stigning'),
   (50.5440,5.6045,'Ner till Ourthe','Snabb utförskörning till floden. Vila, det värsta är kvar'),(50.5465,5.5800,'Roche-aux-Faucons','Sista backen, där loppet ofta avgörs. Mål på krönet')])}
S3='https://sentinel-cogs.s3.us-west-2.amazonaws.com/'

def segments(n,pad=.02):
    """hämtar bara de radgrupper i Overtures vägnät som rör rutans område"""
    if os.path.exists(f'{n}-segment.parquet'):return
    import struct,time,requests,threading,pyarrow as pa,pyarrow.parquet as pq,pyarrow.compute as pc
    src=open(os.path.join(sys.path[0],'get.py')).read().split('for th,t in [')[0];g={};exec(src,g)
    la=[w[1] for w in R[n]['wp']];lo=[w[2] for w in R[n]['wp']];w,s,e,no=min(lo)-pad,min(la)-pad,max(lo)+pad,max(la)+pad
    fs=g['ls'](g['REL']+'theme=transportation/type=segment/')
    with ThreadPoolExecutor(24) as ex:ms=list(ex.map(g['meta'],fs))
    out=[]
    for (k,sz),m in zip(fs,ms):
        rg0=m.row_group(0);ix={rg0.column(i).path_in_schema:i for i in range(rg0.num_columns)};f=None
        for i in range(m.num_row_groups):
            rg=m.row_group(i);st={c:rg.column(ix['bbox.'+c]).statistics for c in('xmin','xmax','ymin','ymax')}
            if st['xmin'].min<e and st['xmax'].max>w and st['ymin'].min<no and st['ymax'].max>s:
                f=f or pq.ParquetFile(pa.PythonFile(g['F'](k,sz),'r'),metadata=m,pre_buffer=True)
                a=f.read_row_group(i);bb=a['bbox'].combine_chunks();q=lambda c:pc.struct_field(bb,c)
                out.append(a.filter(pc.and_(pc.and_(pc.less(q('xmin'),e),pc.greater(q('xmax'),w)),pc.and_(pc.less(q('ymin'),no),pc.greater(q('ymax'),s)))))
    t=pa.concat_tables([a for a in out if a.num_rows],promote_options='default');pq.write_table(t,f'{n}-segment.parquet');print('vägar',t.num_rows,flush=True)

def line(n):
    import route as rt
    rt.COST.update(track=9,path=9,footway=9,cycleway=5,service=5,pedestrian=4,residential=1.6,living_street=2.5)
    G,P=rt.graph(n);W=R[n]['wp'];big={p for p in P if any(e[4] in('primary','secondary','tertiary') for _,e in G[p])} # utan vägnamn: bara större vägar
    N=[rt.near({p:P[p] for p in big} if st=='.*' else P,G,a,b,st,40) for _,a,b,st in W]
    start=cur=min(N[0],key=lambda p:math.hypot(P[p][0]-W[0][2],P[p][1]-W[0][1]));used=set();last=None;E=[]
    for i in range(1,len(N)+(1 if R[n]['loop'] else 0)):
        r=rt.path(G,P,cur,N[i] if i<len(N) else {start},used,last)
        if not r:sys.exit(f'ingen väg till {W[i%len(W)][0]}')
        es,cur=r;last=es[-1] if es else last;E+=es
        for e in es:used.add(frozenset((e[2][0],e[2][-1])))
        print(W[i%len(W)][0],round(sum(e[0] for e in es)),'m',list(dict.fromkeys((e[3] or e[4]) for e in es))[:9])
    global SN;SN=[];tot=0 # gatunamn längs vägen: [meter, namn]
    for nm,es in itertools.groupby(E,key=lambda e:(e[3] or '').split(' / ')[-1]):
        L=sum(e[0] for e in es)
        if nm and L>150 and not(SN and SN[-1][1]==nm):SN.append([int(tot//10*10),nm])
        tot+=L
    pts=[]
    for e in E:pts+=e[2][(1 if pts else 0):]
    P=np.array([(b,a) for a,b in pts])
    if 'end' in R[n]: # sluta på krönet, så många meter från start
        d=np.r_[0,np.cumsum(np.hypot(np.diff(P[:,1])*math.cos(math.radians(P[0,0])),np.diff(P[:,0]))*111320)];P=P[d<R[n]['end']]
    return P

def cobbles(n,la,lo):
    """sträckor med gatsten enligt kartan, i meter längs rutten: [[från, till], ...]"""
    import pyarrow.parquet as pq,shapely,shapely.ops
    k=math.cos(math.radians(la[0]));L=[]
    for r in pq.read_table(f'{n}-segment.parquet',columns=['subtype','class','geometry','road_surface']).to_pylist():
        if r['subtype']!='road' or r['class'] in('footway','path','steps'):continue
        for q in r['road_surface'] or []:
            if q['value']=='paving_stones':
                a,b=q['between'] or(0,1);g=shapely.ops.transform(lambda x,y:(x*k*111320,y*111320),shapely.from_wkb(r['geometry']));L.append(shapely.ops.substring(g,a,b,normalized=True))
    U=shapely.union_all(L);shapely.prepare(U);on=shapely.dwithin(U,shapely.points(lo*k*111320,la*111320),5);out=[]
    for i in np.nonzero(on)[0]*10:
        if out and i-out[-1][1]<=60:out[-1][1]=int(i)
        else:out.append([int(i),int(i)])
    return [q for q in out if q[1]-q[0]>=100]

def tiles(b,z):
    tx=lambda lo:(lo+180)/360*2**z
    ty=lambda la:(1-math.log(math.tan(math.radians(la))+1/math.cos(math.radians(la)))/math.pi)/2*2**z
    x0,x1,y0,y1=int(tx(b[0])),int(tx(b[2])),int(ty(b[3])),int(ty(b[1]));big=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
    def one(q):
        X,Y=q
        for k in range(5):
            try:return q,np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{X}/{Y}.png').read())).convert('RGB')).astype(np.float32)
            except Exception as x:err=x
        raise err
    with ThreadPoolExecutor(12) as ex:
        for (X,Y),a in ex.map(one,[(X,Y) for X in range(x0,x1+1) for Y in range(y0,y1+1)]):
            big[(Y-y0)*256:(Y-y0+1)*256,(X-x0)*256:(X-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return big,x0,y0,z
def sample(T,la,lo):
    big,x0,y0,z=T;fx=((lo+180)/360*2**z-x0)*256;r=np.radians(la);fy=((1-np.log(np.tan(r)+1/np.cos(r))/np.pi)/2*2**z-y0)*256
    i=np.clip(np.floor(fx).astype(int),0,big.shape[1]-2);j=np.clip(np.floor(fy).astype(int),0,big.shape[0]-2);t,u=fx-i,fy-j
    return big[j,i]*(1-t)*(1-u)+big[j,i+1]*t*(1-u)+big[j+1,i]*(1-t)*u+big[j+1,i+1]*t*u

def grab(url,b,size):
    with rasterio.open('/vsicurl/'+url) as s:
        w=from_bounds(*transform_bounds('EPSG:4326',s.crs,*b,densify_pts=21),transform=s.transform).round_offsets().round_lengths()
        try:w=w.intersection(Window(0,0,s.width,s.height))
        except Exception:return np.zeros((size,size,3),np.uint8)
        f=max(1,int(min(w.width,w.height)/size));a=s.read(window=w,out_shape=(3,max(1,int(w.height//f)),max(1,int(w.width//f))))
        out=np.zeros((3,size,size),np.uint8)
        reproject(a,out,src_transform=s.window_transform(w)*rasterio.Affine.scale(w.width/a.shape[2],w.height/a.shape[1]),src_crs=s.crs,dst_transform=tfb(*b,size,size),dst_crs='EPSG:4326',resampling=Resampling.cubic,src_nodata=0,dst_nodata=0)
        return out.transpose(1,2,0)
def scenes(ts):
    """dagar med molnfri bild, för rutorna som täcker området: {dag: [url, ...]}"""
    D={}
    for t in ts:
        for y,m in((2023,6),(2023,7),(2023,8),(2023,9),(2022,7),(2022,8)):
            x=urllib.request.urlopen(f'{S3}?list-type=2&delimiter=/&prefix=sentinel-s2-l2a-cogs/{t}/{y}/{m}/').read().decode()
            for p in re.findall(r'<Prefix>([^<]*L2A/)</Prefix>',x):D.setdefault(p.split('_')[2],[]).append(S3+p+'TCI.tif')
    return D
def mosaic(urls,b,size):
    img=np.zeros((size,size,3),np.uint8)
    for u in urls:
        no=img.sum(2)==0
        if not no.any():break
        try:a=grab(u,b,size)
        except Exception as x:print('hoppar över',u[-40:],x);continue
        img[no]=a[no]
    return img
def tone(img):
    f=np.clip(img.astype(np.float32)*1.15,0,255)/255;f=f**.85;g=f.mean(2,keepdims=True);f=np.clip(g+(f-g)*1.25,0,1);return (f*255).astype(np.uint8)

if __name__=='__main__':
    n,out=sys.argv[1],sys.argv[2];C=R[n];segments(n);P=line(n)
    lat0,lon0=(P.min(0)+P.max(0))/2;ml=111320.;mo=ml*math.cos(math.radians(lat0))
    half=max(np.ptp(P[:,0])*ml,np.ptp(P[:,1])*mo)/2+C['margin']*1000;box=lambda h:(lon0-h/mo,lat0-h/ml,lon0+h/mo,lat0+h/ml);b=box(half)
    N=512;T=tiles(b,14);LO,LA=np.meshgrid(np.linspace(b[0],b[2],N),np.linspace(b[3],b[1],N));H=sample(T,LA,LO)
    if (H<-1000).any():
        T2=tiles(b,12);H=np.where(H<-1000,sample(T2,LA,LO),H);big=T[0];bad=big<-1000
        yy,xx=np.nonzero(bad);z2=2**T[3];lon=(xx/256+T[1])/z2*360-180;lat=np.degrees(np.arctan(np.sinh(np.pi*(1-2*(yy/256+T[2])/z2))));big[bad]=sample(T2,lat,lon)
    hmin=float(H.min());b64=lambda q:base64.b64encode(q.astype('<u2').tobytes()).decode()
    open(f'{out}/{n}-dem.txt','w').write(b64(np.round((H-hmin)*2)))
    x,y=(P[:,1]-lon0)*mo,(P[:,0]-lat0)*ml;d=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y)))];D=np.arange(0,d[-1],10.);rx,ry=np.interp(D,d,x),np.interp(D,d,y)
    # vägens höjd = terrängen utjämnad över ca 200 m, så att skärningar och hus i höjddatan inte blir gupp.
    # smooth = bredare utjämning (antal 10-meterspunkter) för vägar som är platta på riktigt men går i en brant sluttning
    te=sample(T,lat0+ry/ml,lon0+rx/mo);es=te;k=C.get('smooth',15)
    for _ in range(2):es=np.convolve(np.pad(es,k//2,mode='wrap' if C['loop'] else 'edge'),np.ones(k)/k,'valid')
    r1=lambda a:[round(float(v),1) for v in a];g=np.diff(es)
    X={}
    if C.get('kb'):X['kb']=cobbles(n,lat0+ry/ml,lon0+rx/mo);print('gatsten',X['kb'])
    if 'lm' in C: # närmaste punkten på rutten
        X['sn']=[q for q in SN if q[0]<D[-1]];X['lm']=sorted([int(D[np.argmin(np.hypot(rx-(lo-lon0)*mo,ry-(la-lat0)*ml))]),a,t] for la,lo,a,t in C['lm']);print(X['sn'],X['lm'])
    json.dump(dict(name=n,size=2*half,N=N,hmin=hmin,lat0=lat0,lon0=lon0,x=r1(rx),y=r1(ry),ele=r1(es),ter=r1(te),total=float(D[-1]),gain=float(np.clip(g,0,None).sum()),**X),open(f'{out}/{n}-route.json','w'),separators=(',',':'),ensure_ascii=False)
    print(n,'längd',D[-1],'hm',round(np.clip(g,0,None).sum()),'höjd',es.min().round(),es.max().round(),'brantast 100 m %',round(float(np.max(es[10:]-es[:-10])),1),'ruta km',round(2*half/1000,1),flush=True)
    if '--bara-vag' in sys.argv:sys.exit()
    o=box(half*3);T=tiles(o,11);LO,LA=np.meshgrid(np.linspace(o[0],o[2],200),np.linspace(o[3],o[1],200))
    open(f'{out}/{n}-outer-dem.txt','w').write(b64(np.clip(np.round((sample(T,LA,LO)-hmin+500)*2),0,65535)))
    S=scenes(C['tiles'])
    def score(day):
        a=mosaic(S[day],b,200);no=(a.sum(2)==0).mean();return no*3+(a.min(2)>150).mean()+.5*(a.max(2)<18).mean(),day
    with ThreadPoolExecutor(8) as ex:best=sorted(ex.map(score,S))
    print('bilddagar',best[:4],flush=True);day=best[0][1]
    img=tone(mosaic(S[day],b,2048));Image.fromarray(img).save(f'{out}/{n}-sat.jpg',quality=84);Image.fromarray(img).resize((480,480),Image.LANCZOS).save(f'{out}/{n}-thumb.jpg',quality=80)
    a=mosaic(S[day],o,1536);m=a.sum(2)==0;a=tone(a);a[m]=a[~m].mean(0).astype(np.uint8);Image.fromarray(a).save(f'{out}/{n}-outer-sat.jpg',quality=80);print('yttre utan bild',round(float(m.mean()),3))
