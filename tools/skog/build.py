"""Bygger data/hellas-* av hellas-line.json, nacka-water.parquet, höjddata och satellitbild.
Kör: python3 build.py <mapp med underlaget> <datamapp>"""
import sys,json,math,base64,pathlib
import numpy as np,shapely
import pyarrow.parquet as pq
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter1d,distance_transform_edt
from scipy.spatial import cKDTree
src,out=map(pathlib.Path,sys.argv[1:3])
# terrarium, sample_dem och readimg delas med de andra rutterna
exec((pathlib.Path(__file__).parent.parent/'stad'/'terrain.py').read_text().split('name,gpxf,tile')[0])
SCENE=S3+'sentinel-s2-l2a-cogs/34/V/CL/2023/8/S2B_34VCL_20230829_0_L2A/TCI.tif'
L=json.load(open(src/'hellas-line.json'))
la=np.array([p[1] for p in L]);lo=np.array([p[0] for p in L])
lat0,lon0=(la.min()+la.max())/2,(lo.min()+lo.max())/2
mlat=111320.0;mlon=mlat*math.cos(math.radians(lat0))
size=2*(max(np.ptp(la)*mlat,np.ptp(lo)*mlon)/2+700)
x,y=(lo-lon0)*mlon,(la-lat0)*mlat
d=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y)))]
# mjuka kurvor: jämn 1-meterslinje runt hela varvet, lite rundare i de tre tvära stigkorsningarna
n=int(round(d[-1]/10))*10;D=np.linspace(0,d[-1],n,endpoint=False)
X,Y=np.interp(D,d,x),np.interp(D,d,y)
sm=lambda a,s:gaussian_filter1d(a,s,mode='wrap')
w=sum(np.exp(-((D-c)/45)**4) for c in(1360,4595,9095))
X,Y=[sm(a,5)*(1-w)+sm(a,16)*w for a in(X,Y)]
rx,ry=[np.r_[a[::10],a[0]] for a in(X,Y)]
N=512;half=size/2
def bnd(k):return(lon0-half*k/mlon,lat0-half*k/mlat,lon0+half*k/mlon,lat0+half*k/mlat)
def grid(b,N,z):
    big,org=terrarium(b,z=z);LON,LAT=np.meshgrid(np.linspace(b[0],b[2],N),np.linspace(b[3],b[1],N))
    return sample_dem(big,org,LAT,LON),big,org
H,big,org=grid(bnd(1),N,14);assert H.min()>-100,'hål i höjddata'
# sjöar: plan yta i terrängen, mask för vattenytan och blått i satellitbilden så att träd inte ställs där
px=lambda g,M:[((a-lon0)*mlon/size*M+M/2,M/2-(b-lat0)*mlat/size*M) for a,b in g.coords]
def raster(g,M):
    im=Image.new('L',(M,M),0);q=ImageDraw.Draw(im)
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon':
            q.polygon(px(p.exterior,M),fill=255)
            for h in p.interiors:q.polygon(px(h,M),fill=0)
    return im
mask=np.zeros((2048,2048),np.uint8)
for r in pq.read_table(src/'nacka-water.parquet').to_pylist():
    g=shapely.from_wkb(r['geometry'])
    if 'Polygon' not in g.geom_type or not g.intersects(shapely.box(*bnd(1))):continue
    m=np.asarray(raster(g,2048));mask=np.maximum(mask,m);c=np.asarray(raster(g,N))>0
    if c.sum()>20:H[c]=np.percentile(H[c],20)-.3
# höjd längs stigen, och marken intill i samma höjd så att stigen varken svävar eller ligger i ett dike
ter=sample_dem(big,org,lat0+Y/mlat,lon0+X/mlon);ele=sm(ter,22)
gx,gy=np.meshgrid(np.linspace(-half,half,N),np.linspace(half,-half,N))
dist,i=cKDTree(np.c_[X,Y]).query(np.c_[gx.ravel(),gy.ravel()]);dist=dist.reshape(N,N);tgt=ele[i].reshape(N,N)
wet=np.asarray(Image.fromarray(mask).resize((N,N)))>127
t=np.clip((dist-9)/22,0,1);t=t*t*(3-2*t);t[wet]=1;H=tgt*(1-t)+H*t
hmin=float(H.min());ele=np.r_[ele[::10],ele[0]]
b64=lambda a:base64.b64encode(a.astype('<u2').tobytes()).decode()
(out/'hellas-dem.txt').write_text(b64(np.round((H-hmin)*16)))
O,_,_=grid(bnd(3),200,11);(out/'hellas-outer-dem.txt').write_text(b64(np.clip(np.round((O-hmin+500)*2),0,65535)))
Image.fromarray(mask).filter(ImageFilter.GaussianBlur(1.5)).save(out/'hellas-mask.png')
def tone(a):
    f=np.clip(np.transpose(a,(1,2,0)).astype(np.float32)*1.15,0,255)/255;f**=.85;g=f.mean(2,keepdims=True);return np.clip(g+(f-g)*1.25,0,1)
s=tone(readimg('/vsicurl/'+SCENE,bnd(1),2048,Resampling.cubic));assert (s.sum(2)==0).mean()<.01
s[mask>127]=[.10,.19,.27];im=Image.fromarray((s*255).astype(np.uint8))
im.save(out/'hellas-sat.jpg',quality=84);im.resize((480,480),Image.LANCZOS).save(out/'hellas-thumb.jpg',quality=80)
a=readimg('/vsicurl/'+SCENE,bnd(3),1536);o=tone(a);nod=a.sum(0)==0
if nod.any():o[nod]=o[~nod].mean(0);print('saknad yttre bild',nod.mean())
Image.fromarray((o*255).astype(np.uint8)).save(out/'hellas-outer-sat.jpg',quality=80)
# stigarnas namn, och kort när man kommer in på en ny stig
sn=[];q=0;j=0
while j<len(L)-1:
    k=j
    while k<len(L)-1 and L[k+1][2]==L[j+1][2]:k+=1
    nm=L[j+1][2] or 'Nackareservatet'
    if d[k]-d[j]>=40 and(not sn or sn[-1][1]!=nm):sn.append([int(round(d[j]/10)*10) if sn else 0,nm])
    j=k
at=lambda nm:next(a for a,b in sn if b==nm)
def lake(nm):
    for r in pq.read_table(src/'nacka-water.parquet').to_pylist():
        if (r['names'] or {}).get('primary')==nm:c=shapely.from_wkb(r['geometry']).representative_point();return[round((c.x-lon0)*mlon),round((c.y-lat0)*mlat)]
lm=[[30,'Hellasgården','Friluftsgården i Nackareservatet, start och mål på varvet'],[1000,'Dammtorpssjön','Stigen går nära strandkanten',0,*lake('Dammtorpssjön')]]
for nm,tx in json.load(open(pathlib.Path(__file__).parent/'stigar.json')).items():lm.append([at(nm),nm,tx])
lm.sort(key=lambda a:a[0]);tot=(len(rx)-1)*10
f=lambda a,k=1:[round(float(v),k) for v in a]
gain=float(np.clip(np.diff(ele),0,None).sum())
json.dump(dict(name='hellas',size=size,N=N,dq=16,hmin=hmin,lat0=lat0,lon0=lon0,x=f(rx),y=f(ry),ele=f(ele,2),rh=f(ele-hmin,2),total=float(tot),gain=gain,sn=sn,lm=lm),open(out/'hellas-route.json','w'),separators=(',',':'),ensure_ascii=False)
hd=np.degrees(np.arctan2(np.diff(ry),np.diff(rx)));tn=[abs((hd[(i+3)%len(hd)]-hd[i]+180)%360-180) for i in range(len(hd))]
gr=np.array([ele[min(i+5,len(ele)-1)]-ele[max(i-5,0)] for i in range(len(ele))])
print('längd',tot,'höjdmeter',round(gain),'höjd',ele.min(),ele.max(),'brantast %',gr.max(),gr.min(),'största sväng på 30 m',max(tn),'glapp',math.hypot(rx[0]-rx[-1],ry[0]-ry[-1]),'sida',size)
print('stig i vatten:',sum(mask[int((half-b)/size*2048),int((a+half)/size*2048)]>127 for a,b in zip(rx,ry)));print(sn,lm)
