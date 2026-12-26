"""Bygger data/mark.webp (färgvariation) och data/markh.webp (höjd) av Poly Havens fototexturer (CC0).
Körs: python3 build.py <mapp med <namn>_diff.jpg och <namn>_disp.jpg i 1k>
Varje lager är 512x512. Färgen delas med sitt medelvärde (0.5 = medel), så att skuggaren kan ge ytan valfri färg."""
import sys,os
import numpy as np
from PIL import Image,ImageFilter
L=['asphalt_02','concrete_pavement','cobblestone_square','leafy_grass','gravel_floor_02','white_plaster_02','brick_wall_006']
src=sys.argv[1];out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data');N=512
def wrapblur(a,r):
    f=np.fft.rfft2(a);y=np.fft.fftfreq(a.shape[0])[:,None];x=np.fft.rfftfreq(a.shape[1])[None];return np.fft.irfft2(f*np.exp(-2*(np.pi*r)**2*(x*x+y*y)),a.shape)
C=[];H=[]
for n in L:
    c=np.asarray(Image.open(f'{src}/{n}_diff.jpg').convert('RGB').resize((N,N),Image.LANCZOS)).astype('f')/255
    low=np.stack([wrapblur(c[...,k],70) for k in range(3)],-1);m=c.mean((0,1))
    c=c/(low*.7+m*.3);c/=c.mean((0,1))   # ta bort det mesta av de stora fläckarna, annars syns upprepningen
    C.append(np.clip(c*.5,0,1))
    h=np.asarray(Image.open(f'{src}/{n}_disp.jpg').convert('L').resize((N,N),Image.LANCZOS)).astype('f');lo,hi=np.percentile(h,[1,99]);H.append(np.clip((h-lo)/(hi-lo+1e-6),0,1))
Image.fromarray((np.concatenate(C)*255).round().astype('u1')).save(out+'/mark.webp',quality=80,method=6)
Image.fromarray((np.concatenate(H)*255).round().astype('u1')).save(out+'/markh.webp',quality=72,method=6)
print([os.path.getsize(out+f)//1024 for f in('/mark.webp','/markh.webp')],'kB')
