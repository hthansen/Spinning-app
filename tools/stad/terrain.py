import sys, re, math, json, io, urllib.request
import numpy as np
from PIL import Image
import rasterio
from rasterio.vrt import WarpedVRT
from rasterio.enums import Resampling
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds, reproject
from rasterio.transform import from_bounds as tfb
from rasterio.windows import Window

S3="https://sentinel-cogs.s3.us-west-2.amazonaws.com/"
def gpx(path):
    t=open(path).read()
    pts=re.findall(r'<trkpt lat="([\d.\-]+)" lon="([\d.\-]+)">\s*<ele>([\d.\-]+)</ele>',t)
    return np.array([[float(a),float(b),float(c)] for a,b,c in pts])

def scenes(tile,months=((2023,7),(2023,8),(2022,8))):
    out=[]
    for y,m in months:
        x=urllib.request.urlopen(f"{S3}?list-type=2&delimiter=/&prefix=sentinel-s2-l2a-cogs/{tile}/{y}/{m}/").read().decode()
        out+=re.findall(r'<Prefix>([^<]*L2A/)</Prefix>',x)
    return out

def terrarium(bounds,z=13):
    w,s,e,n=bounds
    def tx(lon):return (lon+180)/360*2**z
    def ty(lat):r=math.radians(lat);return (1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**z
    x0,x1=int(tx(w)),int(tx(e)); y0,y1=int(ty(n)),int(ty(s))
    big=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
    for X in range(x0,x1+1):
        for Y in range(y0,y1+1):
            for _try in range(5):
                try:
                    d=urllib.request.urlopen(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{X}/{Y}.png").read();break
                except Exception as ex: print('retry',ex)
            a=np.asarray(Image.open(io.BytesIO(d)).convert('RGB')).astype(np.float32)
            big[(Y-y0)*256:(Y-y0+1)*256,(X-x0)*256:(X-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return big,(x0,y0,z)

def sample_dem(big,org,lat,lon):
    x0,y0,z=org
    fx=((lon+180)/360*2**z-x0)*256
    r=np.radians(lat); fy=((1-np.log(np.tan(r)+1/np.cos(r))/np.pi)/2*2**z-y0)*256
    i0=np.clip(np.floor(fx).astype(int),0,big.shape[1]-2); j0=np.clip(np.floor(fy).astype(int),0,big.shape[0]-2)
    tx=fx-i0; ty=fy-j0
    return (big[j0,i0]*(1-tx)*(1-ty)+big[j0,i0+1]*tx*(1-ty)+big[j0+1,i0]*(1-tx)*ty+big[j0+1,i0+1]*tx*ty)


def readimg(url,bounds,size,res=Resampling.bilinear):
    with rasterio.open(url) as src:
        b=transform_bounds('EPSG:4326',src.crs,*bounds,densify_pts=21)
        win=from_bounds(*b,transform=src.transform).round_offsets().round_lengths()
        win=win.intersection(Window(0,0,src.width,src.height))
        fac=max(1,int(min(win.width,win.height)/size/1.0)) if size<600 else 1
        a=src.read(window=win,out_shape=(3,int(win.height//fac),int(win.width//fac)))
        st=src.window_transform(win)*rasterio.Affine.scale(win.width/a.shape[2],win.height/a.shape[1])
        dst=np.zeros((3,size,size),np.uint8)
        reproject(a,dst,src_transform=st,src_crs=src.crs,dst_transform=tfb(*bounds,size,size),dst_crs='EPSG:4326',resampling=res,src_nodata=0,dst_nodata=0)
        return dst

name,gpxf,tile,margin_km=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4])
P=gpx(gpxf)
lat0=(P[:,0].min()+P[:,0].max())/2; lon0=(P[:,1].min()+P[:,1].max())/2
mlat=111320.0; mlon=111320.0*math.cos(math.radians(lat0))
half=max((P[:,0].max()-P[:,0].min())*mlat,(P[:,1].max()-P[:,1].min())*mlon)/2+margin_km*1000
bounds=(lon0-half/mlon,lat0-half/mlat,lon0+half/mlon,lat0+half/mlat)
print(name,'side km',2*half/1000)

# terrain grid
N=512
big,org=terrarium(bounds,z=14)
lats=np.linspace(bounds[3],bounds[1],N); lons=np.linspace(bounds[0],bounds[2],N)
LON,LAT=np.meshgrid(lons,lats)
H=sample_dem(big,org,LAT,LON)
bad=H<-1000
if bad.any():
    print('voids',bad.mean())
    big2,org2=terrarium(bounds,z=12)
    H2=sample_dem(big2,org2,LAT,LON);H[bad]=H2[bad]
    def sample_fix(lat,lon,_s=sample_dem):
        a=_s(big,org,lat,lon);b=_s(big2,org2,lat,lon);return np.where(a<-1000,b,a)
else: sample_fix=lambda lat,lon:sample_dem(big,org,lat,lon)
hmin=float(H.min())
q=np.round((H-hmin)*2).astype(np.uint16)  # half-metre units
open(f"/tmp/site/data/{name}-dem.bin","wb").write(q.astype('<u2').tobytes())

# route resampled every 10 m
x=(P[:,1]-lon0)*mlon; y=(P[:,0]-lat0)*mlat
d=np.concatenate([[0],np.cumsum(np.hypot(np.diff(x),np.diff(y)))])
D=np.arange(0,d[-1],10.0)
rx=np.interp(D,d,x); ry=np.interp(D,d,y); re_=np.interp(D,d,P[:,2])
k=np.ones(15)/15; pad=np.pad(re_,7,mode='edge'); es=np.convolve(pad,k,'valid')
rlat=lat0+ry/mlat; rlon=lon0+rx/mlon
rt=sample_fix(rlat,rlon)
route=dict(name=name,size=2*half,N=N,hmin=hmin,lat0=lat0,lon0=lon0,
  x=[round(v,1) for v in rx],y=[round(v,1) for v in ry],ele=[round(v,1) for v in es],ter=[round(float(v),1) for v in rt],
  total=float(D[-1]),gain=float(np.clip(np.diff(es),0,None).sum()))
json.dump(route,open(f"/tmp/site/data/{name}-route.json","w"),separators=(',',':'))
print('len',D[-1],'gain',route['gain'],'ele',es[0],es[-1],'gpx-dem offset',float(np.mean(re_-rt)))

# imagery: pick least white/nodata scene
best=None
for p in scenes(tile):
    sid=p.rstrip('/').split('/')[-1]
    url=f"/vsicurl/{S3}{p}TCI.tif"
    try:
        a=readimg(url,bounds,256)
    except Exception as ex:
        print('skip',sid,ex);continue
    nod=(a.sum(0)==0).mean(); white=((a.min(0)>170)).mean()
    sc=nod*3+white
    print(sid,round(nod,3),round(white,3))
    if best is None or sc<best[0]: best=(sc,url,sid)
print('best',best)
a=readimg(best[1],bounds,2048,Resampling.cubic)
img=np.transpose(a,(1,2,0)).astype(np.float32)
mask=img.sum(2)==0
for t2 in sys.argv[5:]:
    if not mask.any(): break
    sid=best[2]
    try:
        y,m=sid.split('_')[2][:4],int(sid.split('_')[2][4:6])
        u2=f"/vsicurl/{S3}sentinel-s2-l2a-cogs/{t2}/{y}/{m}/{sid.replace(tile.replace('/',''),t2.replace('/',''))}/TCI.tif"
        a2=np.transpose(readimg(u2,bounds,2048,Resampling.cubic),(1,2,0)).astype(np.float32)
        ok=mask&(a2.sum(2)>0); img[ok]=a2[ok]; mask=img.sum(2)==0; print('filled inner from',t2,mask.mean())
    except Exception as ex: print('fail',t2,ex)
# gentle tone curve: lift and saturate
img=np.clip(img*1.15,0,255)/255.0
img=img**0.85
g=img.mean(2,keepdims=True); img=np.clip(g+(img-g)*1.25,0,1)
Image.fromarray((img*255).astype(np.uint8)).save(f"/tmp/site/data/{name}-sat.jpg",quality=84)
Image.fromarray((img*255).astype(np.uint8)).resize((480,480),Image.LANCZOS).save(f"/tmp/site/data/{name}-thumb.jpg",quality=80)
json.dump(dict(scene=best[2]),open(f"/tmp/site/data/{name}-meta.json","w"))
