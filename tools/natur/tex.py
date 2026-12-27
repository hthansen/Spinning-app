"""Bygger data/natur.webp och data/naturh.webp: två lager à 512x512, berg och skogsmark, i samma form som tools/mark (0.5 = medel).
Körs: python3 tex.py <node_modules>. Berget är uträknat (skikt, sprickor och block). Skogsmarken är ez-trees jordfoto (MIT) med barr och löv."""
import sys,os
import numpy as np
from PIL import Image,ImageDraw
N=512;out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data');R=np.random.default_rng(4)
def brus(sx,sy,k=1.0): # upprepningsbart brus med olika bredd i x och y
    y=np.fft.fftfreq(N)[:,None]*N;x=np.fft.rfftfreq(N)[None]*N;a=np.exp(-((x/sx)**2+(y/sy)**2)**k)*((x/sx)**2+(y/sy)**2)**.35
    v=np.fft.irfft2(np.fft.rfft2(R.standard_normal((N,N)))*a,(N,N));return v/v.std()
def norm(a,p=.5):
    lo,hi=np.percentile(a,[p,100-p]);return np.clip((a-lo)/(hi-lo),0,1)
def flytta(a,dx,dy):
    Y,X=np.mgrid[0:N,0:N].astype('f');X=X+dx;Y=Y+dy;i=np.floor(X).astype(int);j=np.floor(Y).astype(int);u=X-i;v=Y-j;g=lambda q,p:a[p%N,q%N]
    return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
def block(n,sy): # avstånd till cellgräns, celler utdragna i sidled, ger kantiga block
    P=R.random((n,2))*N;Y,X=np.mgrid[0:N,0:N].astype('f');d=np.full((3,N,N),1e9,'f');idx=np.zeros((N,N),int)
    for k,(px,py) in enumerate(P):
        a=np.abs(X-px);a=np.minimum(a,N-a);b=np.abs(Y-py);b=np.minimum(b,N-b)*sy;q=np.maximum(a,b)*.6+np.hypot(a,b)*.4
        m=q<d[0];d[1]=np.where(m,d[0],np.minimum(d[1],q));idx=np.where(m,k,idx);d[0]=np.where(m,q,d[0])
    return d[1]-d[0],R.random(n)[idx]
wx,wy=brus(5,5)*9+brus(18,18)*3,brus(5,5)*9+brus(18,18)*3
e1,v1=block(26,1.9);e2,v2=block(150,1.7);e1,v1,e2,v2=[flytta(a,wx,wy) for a in(e1,v1,e2,v2)]
skikt=flytta(np.repeat(np.sin(np.arange(N)/N*2*np.pi*9)[:,None]*.6+np.sin(np.arange(N)/N*2*np.pi*23)[:,None]*.4,N,1),wx,wy*1.6)
rygg=1-np.abs(brus(22,30))
h=v1*1.5+v2*.75+skikt*.22+rygg*.22+brus(70,90)*.13+brus(8,8)*.2-1.1*np.exp(-e1/5)-.55*np.exp(-e2/2.5)
H=norm(h);farg=.86+.34*norm(brus(6,9))+.20*(v2-.5)+.12*(v1-.5)+brus(110,110)*.045-.5*np.exp(-e1/3.5)-.28*np.exp(-e2/2)+.1*skikt
varm=norm(brus(7,5));lav=np.clip((norm(brus(30,30))-.80)*8,0,1)
C=np.stack([farg*(1+.07*(varm-.5)),farg,farg*(1-.09*(varm-.5))],-1);C=C*(1-lav[...,None]*.3)+lav[...,None]*.3*np.array([1.25,1.25,1.0])
C/=C.mean((0,1))
# skogsmark
S=4;j=Image.open(sys.argv[1]+'/@dgreenheck/ez-tree/src/app/public/dirt_color.jpg').convert('RGB').resize((N,N),Image.LANCZOS)
a=np.asarray(j).astype('f')/255;f=np.fft.fftfreq(N)[:,None]**2+np.fft.rfftfreq(N)[None]**2
low=np.stack([np.fft.irfft2(np.fft.rfft2(a[...,k])*np.exp(-2*(np.pi*60)**2*f),(N,N)) for k in range(3)],-1);a=a/low;a/=a.mean()
im=Image.fromarray((np.clip(a*.42,0,1)*255).astype('u1')).resize((N*2,N*2));hh=Image.fromarray((norm(a.mean(-1))*110).astype('u1')).resize((N*2,N*2));d=ImageDraw.Draw(im);dh=ImageDraw.Draw(hh)
def rep(f):
    for ox in(-N*2,0,N*2):
        for oy in(-N*2,0,N*2):f(ox,oy)
for k in range(5200): # barr
    x,y=R.random(2)*N*2;t=R.random()*np.pi;l=9+R.random()*11;v=R.random();c=tuple(int(q*(.55+.75*v)) for q in((150,104,62) if R.random()<.8 else(98,112,58)));z=int(90+90*v)
    if 20<x<N*2-20 and 20<y<N*2-20:d.line([x,y,x+np.cos(t)*l,y+np.sin(t)*l],fill=c,width=2);dh.line([x,y,x+np.cos(t)*l,y+np.sin(t)*l],fill=z,width=2)
    else:rep(lambda ox,oy:(d.line([x+ox,y+oy,x+ox+np.cos(t)*l,y+oy+np.sin(t)*l],fill=c,width=2),dh.line([x+ox,y+oy,x+ox+np.cos(t)*l,y+oy+np.sin(t)*l],fill=z,width=2)))
for k in range(210): # löv
    x,y=R.random(2)*N*2;t=R.random()*6.3;l=7+R.random()*9;v=.6+.7*R.random();b=[(158,108,52),(128,84,42),(176,140,70),(110,104,52)][k%4];c=tuple(int(q*v) for q in b)
    P=[(np.cos(u)*l,np.sin(u)*l*.52*(1-.35*np.cos(u))) for u in np.linspace(0,6.283,12)];Q=[(p*np.cos(t)-q*np.sin(t),p*np.sin(t)+q*np.cos(t)) for p,q in P]
    rep(lambda ox,oy:(d.polygon([(x+p+ox,y+q+oy) for p,q in Q],fill=c),dh.polygon([(x+p+ox,y+q+oy) for p,q in Q],fill=int(150+90*R.random()))))
F=np.asarray(im.resize((N,N),Image.LANCZOS)).astype('f')/255;F/=F.mean((0,1));FH=np.asarray(hh.resize((N,N),Image.LANCZOS)).astype('f')/255
sp=lambda q:(np.clip(q,0,1)*255).round().astype('u1')
Image.fromarray(np.concatenate([sp(C*.5),sp(F*.5)])).save(out+'/natur.webp',quality=80,method=6);Image.fromarray(np.concatenate([sp(H),sp(norm(FH))])).save(out+'/naturh.webp',quality=72,method=6)
print([os.path.getsize(out+f)//1024 for f in('/natur.webp','/naturh.webp')],'kB')
