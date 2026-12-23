"""Planerar MTB-rundan i Nackareservatet: riktiga stigar i ordning, inga vändningar och ingen stig två gånger.
Kör i mappen med nacka-segment.parquet (från get.py). Skriver hellas-line.json."""
import pathlib,sys,json,math,collections,shapely
import pyarrow.parquet as pq
sys.path.insert(0,str(pathlib.Path(__file__).parent.parent/'stad'))
import route as R
from shapely.geometry import LineString
import shapely.ops
C={'path':1,'track':1.6,'bridleway':1.6,'footway':2.6,'cycleway':3,'service':4,'unclassified':5,'residential':6,'tertiary':5,'secondary':7,'living_street':6}
WP=[('Hellasgården',59.28845,18.1594,None),('Hästskon',59.2965,18.1475,'Hästskon'),('Utvägen',59.2950,18.1530,'Utvägen'),('Scenic Route',59.2956,18.1640,'Scenic Route'),('Rök utan eld',59.2935,18.1734,'Rök utan eld'),
('De två tornen',59.2938,18.1775,'De två tornen'),('Mot gröna',59.2945,18.1835,'Mot gröna'),('Super Monaco',59.2945,18.1915,'Super Monaco'),('Russian BBQ',59.2920,18.1865,'Russian BBQ'),('Stasi',59.2905,18.1912,'Stasi'),
('Le Bureau',59.2876,18.1830,'Le Bureau|KGB'),('Tresnåret',59.2858,18.1700,'Tresnåret'),('Tresnåret v',59.2877,18.1615,'Tresnåret')]
def den(r):
    return any(q['access_type']=='denied' and ((q.get('when') or {}).get('mode') is None or 'bicycle' in q['when']['mode']) for q in r['access_restrictions'] or [])
def graph(f):
    G=collections.defaultdict(list);P={}
    for r in pq.read_table(f).to_pylist():
        if r['subtype']!='road' or r['class'] not in C or den(r):continue
        g=shapely.from_wkb(r['geometry']);k=math.cos(math.radians(g.coords[0][1]))
        m=LineString([(x*111320*k,y*111320) for x,y in g.coords]);c=sorted(r['connectors'],key=lambda q:q['at'])
        N=(r['names'] or {}).get('primary')
        for a,b in zip(c,c[1:]):
            if b['at']<=a['at']:continue
            s=shapely.ops.substring(m,a['at'],b['at'],normalized=True);pts=[(x/111320/k,y/111320) for x,y in s.coords]
            A,B=a['connector_id'],b['connector_id'];P[A],P[B]=pts[0],pts[-1]
            w=s.length*C[r['class']]*(.6 if N and r['class']=='path' else 1)
            G[A].append((B,(s.length,w,pts,N,r['class'],0)));G[B].append((A,(s.length,w,pts[::-1],N,r['class'],0)))
    return G,P
if __name__=='__main__':
    G,P=graph('nacka-segment.parquet')
    # bara den sammanhängande delen
    comp=set();st=[min(P,key=lambda p:abs(P[p][0]-18.18)+abs(P[p][1]-59.2925))]
    while st:
        u=st.pop()
        if u in comp:continue
        comp.add(u);st+=[v for v,_ in G[u]]
    P={p:v for p,v in P.items() if p in comp};G={u:G[u] for u in P}
    N=[R.near(P,G,a,b,s or '',15 if i else 5) for i,(n,a,b,s) in enumerate(WP)];cur=start=min(N[0],key=lambda p:math.hypot(P[p][0]-WP[0][2],P[p][1]-WP[0][1]))
    used=set();last=None;E=[]
    for i in range(len(N)):
        r=R.path(G,P,cur,N[i+1] if i+1<len(N) else {start},used,last)
        if not r:print('ingen väg',WP[i][0]);continue
        es,cur=r;last=es[-1] if es else last
        for e in es:used.add(frozenset((e[2][0],e[2][-1])))
        E+=es;print(WP[i][0],round(sum(e[0] for e in es)),list(dict.fromkeys((e[3] or e[4]) for e in es)))
    print('m',round(sum(e[0] for e in E)))
    c=collections.Counter(frozenset((e[2][0],e[2][-1])) for e in E);print('dubbelt',[(e[3],e[4],round(e[0])) for e in E if c[frozenset((e[2][0],e[2][-1]))]>1])
    print('start/mål-vinkel',R.ang(E[-1][2],E[0][2],.51)); cl=collections.Counter()
    for e in E:cl[e[4]]+=e[0]
    print(cl)
    pts=[]
    for e in E:pts+=[(x,y,e[3]) for x,y in e[2][(1 if pts else 0):]]
    json.dump(pts,open('hellas-line.json','w'))
