"""Bygger data/<rutt>-mask.png (vitt = vatten) av höjddatan och satellitbilden: sjöar är helt plana och mörka eller blåa.
Körs: python3 sjo.py annecy   (kräver scipy; höjddatan måste vara plan över vattnet)"""
import sys,os,json,base64
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data')
for r in sys.argv[1:]:
    d=json.load(open(f'{D}/{r}-route.json'));a=np.frombuffer(base64.b64decode(open(f'{D}/{r}-dem.txt').read().strip()),'<u2').reshape(512,512)/d.get('dq',2)
    im=Image.open(f'{D}/{r}-sat.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS);s=np.asarray(im).astype('f');h=np.asarray(Image.fromarray(a.astype('f')).resize((1024,1024),Image.BILINEAR))
    flat=nd.maximum_filter(h,7)-nd.minimum_filter(h,7)<(1.6 if d['size']>8000 else 2.6);lu=s.mean(-1);blue=(s[...,2]>s[...,0]*1.02)&(s[...,2]>s[...,1]*.80)|(lu<26)
    m=nd.binary_opening(flat&blue,iterations=2);m=nd.binary_closing(m,iterations=3);l,n=nd.label(m);z=nd.sum(m,l,range(1,n+1));keep=np.isin(l,1+np.where(z>(2500 if d['size']>8000 else 1800))[0]);keep=nd.binary_fill_holes(keep)
    # vägen får aldrig ligga i vattnet
    g=np.zeros_like(keep);X=((np.array(d['x'])/d['size']+.5)*1023).round().astype(int);Y=((.5-np.array(d['y'])/d['size'])*1023).round().astype(int);g[Y,X]=1;px=d['size']/1024;keep&=nd.distance_transform_edt(~g)*px>9
    Image.fromarray((keep*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.1)).save(f'{D}/{r}-mask.png',optimize=True)
    print(r,round(keep.mean()*100,1),'% vatten, höjd',np.percentile(h[keep],[1,50,99]) if keep.any() else '')
