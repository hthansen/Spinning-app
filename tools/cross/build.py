"""Bygger crossbanorna: en slinga ritad för hand (som när en arrangör sätter band) ovanpå riktig höjddata, satellitbild och vatten.
Vatten: kör tools/stad/get.py med rutan i B nedan, så att <bana>-water.parquet ligger i underlagsmappen.
Kör: python3 tools/cross/build.py <bana> <mapp med underlaget> <datamapp>"""
import sys,json,math,base64,pathlib
import numpy as np,shapely
import pyarrow.parquet as pq
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter1d
from scipy.interpolate import splprep,splev
from scipy.spatial import cKDTree
# rutor till get.py: 'namur':(4.835,50.44,4.885,50.472), 'hammarby':(18.085,59.283,18.15,59.308), 'koppenberg':(3.55,50.795,3.62,50.828), 'tabor':(14.635,49.385,14.70,49.445)
# wp = (lon, lat), sm = utjämning av höjden längs banan i meter, lm = kort [punktens nummer i wp, rubrik, text]
C={
'hammarby':dict(scene='34/V/CL/2023/8/S2B_34VCL_20230829_0_L2A',sm=32,wp=[
 (18.1128,59.2981),(18.1137,59.2988),(18.1146,59.2984),(18.1153,59.2977),(18.1165,59.2976),(18.1171,59.2984),(18.1160,59.2989),(18.1152,59.2994),(18.1162,59.3000),(18.1172,59.3004),(18.1158,59.3009),
 (18.1140,59.3008),(18.1124,59.3010),(18.1106,59.3011),(18.1092,59.3007),(18.1103,59.3003),(18.1121,59.3003),(18.1128,59.2999),(18.1114,59.2997),(18.1096,59.2999),(18.1088,59.2994),(18.1094,59.2989),(18.1106,59.2990),(18.1118,59.2992),
 (18.1121,59.2987),(18.1108,59.2984),(18.1094,59.2983),(18.1098,59.2978),(18.1113,59.2977)],
 lm=[[0,'Hammarbybacken','Start och mål söder om backen'],[3,'Nackareservatet','En sväng på skogsvägarna öster om backen'],[13,'Foten av backen','Härifrån bär det uppåt i serpentiner'],[21,'Toppen','Utför tillbaka till målet']]),
'namur':dict(scene='31/U/FR/2023/9/S2B_31UFR_20230907_0_L2A',sm=32,wp=[
 (4.8570,50.4571),(4.8552,50.4573),(4.8537,50.4572),(4.8520,50.4574),(4.8505,50.4579),(4.8501,50.4587),(4.8509,50.4594),(4.8524,50.4595),(4.8537,50.4599),(4.8534,50.4607),(4.8545,50.4611),(4.8554,50.4605),
 (4.8565,50.4603),(4.8580,50.4601),(4.8591,50.4602),(4.8592,50.4596),(4.8580,50.4593),(4.8572,50.4588),(4.8581,50.4584),(4.8592,50.4588),(4.8601,50.4584),(4.8600,50.4577),(4.8588,50.4575)],
 lm=[[0,'Citadellet i Namur','Start och mål vid Esplanaden högst upp'],[5,'Runt slottskullen','Skogsstigen under Château de Namur'],[9,'Utför i skogen','Banans brantaste parti nedåt'],[12,'Vändningen','Längst ner, nu går det uppåt igen'],[19,'Uppe på platån','Sista kurvorna in mot Esplanaden']]),
# kb = gatsten mellan två punkter i wp
'koppenberg':dict(scene='31/U/ES/2023/8/S2A_31UES_20230823_0_L2A',sm=16,kb=[(1,6)],wp=[
 (3.5722,50.8118),(3.57275,50.81255),(3.5742,50.8122),(3.5757,50.8118),(3.5771,50.81138),(3.5781,50.81108),(3.5793,50.81075),(3.5805,50.81055),(3.58115,50.8101),(3.5805,50.8096),(3.5794,50.8098),(3.5784,50.8102),(3.5772,50.81065),
 (3.5760,50.8111),(3.5748,50.8115),(3.5739,50.8115),(3.5738,50.81105),(3.5748,50.8107),(3.5760,50.8103),(3.5770,50.8098),(3.5768,50.8093),(3.5757,50.8094),(3.5746,50.8098),(3.5735,50.8103),(3.5726,50.8110)],
 lm=[[0,'Koppenberg cross','Start och mål på ängen nedanför backen'],[2,'Koppenberg','Rakt upp på kullerstenen, samma backe som i Flandern runt'],[8,'Ut på ängen','Utför på gräs och lera'],[16,'Upp igen','Halva backen en gång till, nu i leran'],[20,'Sista utförskörningen','Snett längs sluttningen ner mot målet']]),
'tabor':dict(scene='33/U/VQ/2023/9/S2B_33UVQ_20230905_0_L2A',sm=22,wp=[
 (14.6682,49.4050),(14.6682,49.4058),(14.6686,49.4064),(14.6695,49.40645),(14.6704,49.4062),(14.6712,49.4057),(14.6706,49.4053),(14.6696,49.4053),(14.6692,49.4048),(14.6698,49.4044),(14.6709,49.4046),(14.6718,49.40505),(14.6726,49.4046),
 (14.6733,49.4040),(14.6738,49.4034),(14.6731,49.4031),(14.6722,49.4035),(14.6714,49.4040),(14.6705,49.40385),(14.6703,49.4033),(14.6694,49.4031),(14.6685,49.4034),(14.6681,49.4041)],
 lm=[[0,'Tábor','Start och mål på ängen ovanför floden Lužnice'],[3,'Skogskanten','Banans lägsta del, runt under träden'],[7,'Serpentinerna','Kort och brant upp över ängen'],[12,'Mot floden','Utför på gräs, håll farten'],[16,'Sista stigningen','Tillbaka upp till platån och målet']])}
name,src,out=sys.argv[1],*map(pathlib.Path,sys.argv[2:4]);c=C[name]
exec((pathlib.Path(__file__).parent.parent/'stad'/'terrain.py').read_text().split('name,gpxf,tile')[0])
SCENE='/vsicurl/'+S3+'sentinel-s2-l2a-cogs/'+c['scene']+'/TCI.tif'
W=np.array(c['wp']+c['wp'][:1],float);lon0,lat0=[(a.min()+a.max())/2 for a in W.T]
mlat=111320.0;mlon=mlat*math.cos(math.radians(lat0))
# mjuk sluten linje genom punkterna, en punkt per meter
t,u=splprep([(W[:,0]-lon0)*mlon,(W[:,1]-lat0)*mlat],s=len(W)*9,per=True);x,y=splev(np.linspace(0,1,20000),t)
wx,wy=splev(u[:-1],t);d=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y)))];wd=np.interp(u[:-1],np.linspace(0,1,20000),d)
n=int(round(d[-1]/10))*10;D=np.linspace(0,d[-1],n,endpoint=False);X,Y=np.interp(D,d,x),np.interp(D,d,y)
rx,ry=[np.r_[a[::10],a[0]] for a in(X,Y)]
size=2*(max(np.ptp(X),np.ptp(Y))/2+650);N=512;half=size/2
def bnd(k):return(lon0-half*k/mlon,lat0-half*k/mlat,lon0+half*k/mlon,lat0+half*k/mlat)
def grid(b,N,z):
    big,org=terrarium(b,z=z);LON,LAT=np.meshgrid(np.linspace(b[0],b[2],N),np.linspace(b[3],b[1],N));return sample_dem(big,org,LAT,LON),big,org
H,big,org=grid(bnd(1),N,14);assert H.min()>-100,'hål i höjddata'
px=lambda g,M:[((a-lon0)*mlon/size*M+M/2,M/2-(b-lat0)*mlat/size*M) for a,b in g.coords]
def raster(g,M):
    im=Image.new('L',(M,M),0);q=ImageDraw.Draw(im)
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon':
            q.polygon(px(p.exterior,M),fill=255)
            for h in p.interiors:q.polygon(px(h,M),fill=0)
    return np.asarray(im)
mask=np.zeros((2048,2048),np.uint8)
for r in pq.read_table(src/f'{name}-water.parquet').to_pylist():
    g=shapely.from_wkb(r['geometry'])
    if 'Polygon' not in g.geom_type or not g.intersects(shapely.box(*bnd(1))):continue
    g=g.intersection(shapely.box(*bnd(1.1)));mask=np.maximum(mask,raster(g,2048));k=raster(g,N)>0
    if k.sum()>20:H[k]=np.percentile(H[k],20)-.3
ter=sample_dem(big,org,lat0+Y/mlat,lon0+X/mlon);ele=gaussian_filter1d(ter,c['sm'],mode='wrap')
gx,gy=np.meshgrid(np.linspace(-half,half,N),np.linspace(half,-half,N))
# marken får banans höjd. Där två delar ligger nära varandra vägs de ihop, så att det blir en slänt mellan dem och inte ett stup
dd,i=cKDTree(np.c_[X,Y]).query(np.c_[gx.ravel(),gy.ravel()],k=160,distance_upper_bound=45)
w=np.where(np.isfinite(dd),1/(np.minimum(dd,1e3)+.5)**4,0);e=np.r_[ele,0][np.minimum(i,len(ele))];tgt=((w*e).sum(1)/np.maximum(w.sum(1),1e-12)).reshape(N,N);dist=dd[:,0].reshape(N,N)
wet=np.asarray(Image.fromarray(mask).resize((N,N)))>127
f=np.clip((dist-7)/22,0,1);f=f*f*(3-2*f);f[wet]=1;H=np.where(f<1,tgt*(1-f)+H*f,H)
hmin=float(H.min());ele=np.r_[ele[::10],ele[0]]
b64=lambda a:base64.b64encode(a.astype('<u2').tobytes()).decode()
(out/f'{name}-dem.txt').write_text(b64(np.round((H-hmin)*16)))
O,_,_=grid(bnd(3),200,12);(out/f'{name}-outer-dem.txt').write_text(b64(np.clip(np.round((O-hmin+500)*2),0,65535)))
Image.fromarray(mask).filter(ImageFilter.GaussianBlur(1.5)).save(out/f'{name}-mask.png')
def tone(a):
    f=np.clip(np.transpose(a,(1,2,0)).astype(np.float32)*1.15,0,255)/255;f**=.85;g=f.mean(2,keepdims=True);return np.clip(g+(f-g)*1.25,0,1)
s=tone(readimg(SCENE,bnd(1),2048,Resampling.cubic));assert (s.sum(2)==0).mean()<.01
s[mask>127]=[.10,.19,.27];im=Image.fromarray((s*255).astype(np.uint8))
im.save(out/f'{name}-sat.jpg',quality=84);im.resize((480,480),Image.LANCZOS).save(out/f'{name}-thumb.jpg',quality=80)
o=tone(readimg(SCENE,bnd(3),1536));nod=o.sum(2)==0
if nod.any():o[nod]=o[~nod].mean(0);print('saknad yttre bild',nod.mean())
Image.fromarray((o*255).astype(np.uint8)).save(out/f'{name}-outer-sat.jpg',quality=80)
lm=[[int(max(20,wd[k])//10*10),a,b] for k,a,b in c['lm']];tot=(len(rx)-1)*10
q=lambda a,k=1:[round(float(v),k) for v in a];gain=float(np.clip(np.diff(ele),0,None).sum())
kb=[[int(wd[a]//10*10),int(wd[b]//10*10)] for a,b in c.get('kb',[])]
json.dump(dict(name=name,size=size,N=N,dq=16,hmin=hmin,lat0=lat0,lon0=lon0,x=q(rx),y=q(ry),ele=q(ele,2),rh=q(ele-hmin,2),total=float(tot),gain=gain,lm=lm,**({'kb':kb} if kb else {})),open(out/f'{name}-route.json','w'),separators=(',',':'),ensure_ascii=False)
gr=(np.roll(ele[:-1],-5)-np.roll(ele[:-1],5));h=np.unwrap(np.arctan2(np.gradient(Y),np.gradient(X)));R=1/np.maximum(np.abs(np.gradient(gaussian_filter1d(h,2))),1e-6)
P=np.c_[X,Y];pr=cKDTree(P).query_pairs(12,output_type='ndarray');sep=np.abs(pr[:,0]-pr[:,1]);sep=np.minimum(sep,n-sep)
print(name,'längd',tot,'höjdmeter',round(gain),'höjd',ele.min(),ele.max(),'brantast %',gr.max(),gr.min(),'minsta radie',R[20:-20].min(),'egna korsningar',(sep>60).sum(),'sida',size,'i vatten',sum(mask[int((half-b)/size*2048),int((a+half)/size*2048)]>127 for a,b in zip(rx,ry)));print(lm)
