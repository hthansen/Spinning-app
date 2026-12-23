import pyarrow.parquet as pq,shapely,math,json,heapq,collections,sys
from shapely.geometry import LineString
WP={
'stockholm':[('Slottet',59.32560,18.07450,'Skeppsbron'),('Strömbron',59.32850,18.07420,'Strömbron'),('Strandvägen v',59.33235,18.07950,'Strandvägen'),('Strandvägen ö',59.33170,18.08800,'Strandvägen'),('Djurgårdsbron',59.33100,18.09330,'Djurgårdsbron'),('Gröna Lund',59.32400,18.09700,'Djurgårdsvägen'),('Skansen',59.32330,18.10500,'Djurgårdsvägen'),('Rosendal',59.32810,18.11640,'Rosendalsvägen'),('Folke Bernadottes bro',59.33060,18.11940,'Folke Bernadottes'),('Djurgårdsbrunnsvägen',59.33330,18.10900,'Djurgårdsbrunnsvägen'),('Karlaplan',59.33870,18.09000,'Karlaplan'),('Karlavägen',59.33990,18.08000,'Karlavägen'),('Kungsgatan',59.33500,18.06500,'Kungsgatan'),('Sergels torg',59.33250,18.06450,'Sveavägen|Sergels'),('Klarabergsviadukten',59.33170,18.05560,'Klarabergsviadukten'),('Stadshuset',59.32850,18.05350,'Hantverkargatan'),('Vasabron',59.32700,18.06520,'Vasabron'),('Stortorget!',59.32509,18.07032,'Stortorget'),('Svartmangatan',59.32440,18.07160,'Svartmangatan'),('Skeppsbron',59.32350,18.07505,'Skeppsbron')],
'kobenhavn':[('Rådhuspladsen',55.67570,12.56920,'Andersens'),('Tivoli',55.67470,12.56500,'Vesterbrogade'),('Hovedbanegården',55.67380,12.56200,'Vesterbrogade'),('Planetariet',55.67480,12.55860,'Vester Søgade|Gammel Kongevej'),('Skt Jørgens Sø',55.67800,12.55800,'Vester Søgade'),('Peblinge Sø',55.68350,12.56300,'Nørre Søgade'),('Sortedams Sø',55.69000,12.57050,'Øster Søgade'),('Østerbro',55.69450,12.57820,'Øster Søgade'),('Østerport',55.69330,12.58690,'Dag Hammar|Oslo Plads|Folke'),('Havfruen',55.69270,12.59900,'.*'),('Esplanaden',55.68780,12.59750,'Esplanaden'),('Amalienborg',55.68500,12.59380,'Amaliegade'),('Slotspladsen',55.68400,12.59300,'Amalienborg Slotsplads'),('Skt Annæ',55.68180,12.59230,'Sankt Annæ Plads|Amaliegade'),('Kvæsthus',55.68030,12.59420,'Kvæsthus'),('Nyhavn ö',55.67945,12.59290,'Nyhavn'),('Nyhavn syd!',55.67990,12.58940,'Nyhavn'),('Angleterre',55.68080,12.58480,'Kongens Nytorv'),('Magasin',55.67960,12.58480,'Kongens Nytorv'),('Holmens Kanal',55.67750,12.58400,'Holmens Kanal'),('Knippelsbro',55.67480,12.58700,'Knippelsbro'),('Christianshavn',55.67120,12.59150,'Torvegade'),('Langebro',55.66950,12.57760,'Langebro'),('Tivoli H',55.67330,12.57250,'Andersens')],
'oslo':[('Rådhuset',59.91070,10.73350,'Rådhus|Dokkveien'),('Akershus',59.90850,10.73450,'Akershusstranda'),('Akershus syd',59.90480,10.73750,'Akershusstranda'),('Barcode',59.90770,10.75950,'Eufemias'),('Sørenga syd!',59.90203,10.75148,'.*'),('Sørenga kaj!',59.90264,10.75244,'.*'),('Bryggan',59.90480,10.75324,'.*'),('Munch',59.90640,10.75520,'.*'),('Oslo S',59.91080,10.75000,'.*'),('Karl Johan',59.91250,10.74300,'Karl Johan'),('Slottet',59.91600,10.73050,'.*'),('Gyldenløves gate',59.92270,10.71350,'Gyldenløves'),('Vigeland',59.92500,10.70650,'Kirkeveien'),('Majorstuen',59.92900,10.71600,'Bogstadveien|Kirkeveien'),('Bogstadveien',59.92400,10.72500,'Bogstadveien|Hegdehaugsveien'),('Tjuvholmen',59.90940,10.72320,'Filipstadveien|Tjuvholmen'),('Bolette',59.90840,10.72380,'.*'),('Stranden',59.90980,10.72720,'Stranden')],
'sydney':[('Operahuset',-33.85870,151.21420,'Macquarie Street'),('Circular Quay',-33.86150,151.21000,'Alfred Street'),('George St',-33.86300,151.20750,'George Street'),('Kent St',-33.86100,151.20400,'Kent Street'),('Argyle Place',-33.85790,151.20480,'Argyle'),('Bron syd!',-33.85910,151.20592,'Harbour Bridge'),('Bron nord!',-33.84681,151.21211,'Harbour Bridge'),('Lavender St!',-33.84300,151.20743,'Lavender Street'),('Lavender Crescent!',-33.84384,151.20642,'Lavender Crescent'),('Lavender Bay!',-33.84560,151.20940,'Comic'),('Luna Park!',-33.84930,151.21085,'Olympic|Comic'),('Under bron!',-33.85010,151.21200,'Olympic'),('Jeffreys St!',-33.84800,151.21372,'Jeffreys'),('Parkes St!',-33.84814,151.21582,'Parkes'),('Bligh St!',-33.84677,151.21370,'Bligh'),('Bron öst!',-33.84733,151.21277,'Cahill Walk'),('Bron syd öst!',-33.85869,151.20690,'Cahill Walk'),('Cumberland',-33.86080,151.20650,'Cumberland Street'),('The Rocks',-33.85950,151.20870,'George Street'),('Hickson',-33.85440,151.20900,'Hickson Road'),('Walsh Bay',-33.85650,151.20450,'Hickson Road'),('Barangaroo',-33.86300,151.20200,'Hickson Road'),('Sussex St',-33.86800,151.20380,'Sussex Street'),('Town Hall',-33.87330,151.20680,'George Street'),('QVB',-33.87150,151.20680,'George Street'),('Strand',-33.86950,151.20710,'George Street'),('Martin Place',-33.86650,151.20710,'George Street'),('Bridge St',-33.86420,151.21000,'Bridge Street|Bent Street|Hunter Street'),('Macquarie',-33.86650,151.21190,'Macquarie Street'),('Hyde Park',-33.86960,151.21170,'Macquarie|Prince Albert'),('Art Gallery',-33.86880,151.21700,'Art Gallery Road'),('Mrs Macquarie',-33.85990,151.22230,'Mrs Macquaries'),('Farm Cove',-33.86350,151.21700,'.*'),('Operahuset ö',-33.85900,151.21600,'.*')]}
# torg och trappor där kartans linjer inte hänger ihop: [från, till] som (lon, lat)
EXTRA={'stockholm':[[(18.07032,59.32509),(18.07108,59.32496)]],'sydney':[[(151.21283,-33.84691),(151.21277,-33.84733)],[(151.2069,-33.85869),(151.20694,-33.85943)]],'oslo':[[(10.75398,59.90351),(10.75410,59.90343)]]}
COST={'primary':1,'secondary':1,'tertiary':1,'residential':1.1,'unclassified':1.05,'living_street':1.15,'trunk':1.3,'pedestrian':1.3,'cycleway':1.7,'service':2.3,'track':1.8,'path':2.6,'unknown':3,'bridleway':3,'footway':4}
def graph(n):
    G=collections.defaultdict(list);P={};nm={}
    for r in pq.read_table(f'{n}-segment.parquet',columns=['subtype','class','geometry','connectors','names','level_rules','road_flags']).to_pylist():
        if r['subtype']!='road' or r['class'] not in COST:continue
        if 'Harbour Bridge Cycleway' not in ((r['names'] or {}).get('primary') or '') and any('is_tunnel' in (f['values'] or []) for f in r['road_flags'] or []):continue
        br=any('is_bridge' in (f['values'] or []) for f in r['road_flags'] or [])
        g=shapely.from_wkb(r['geometry']);la=g.coords[0][1];k=math.cos(math.radians(la))
        c=sorted(r['connectors'],key=lambda q:q['at'])
        # längd längs linjen i skalat system
        m=LineString([(x*111320*k,y*111320) for x,y in g.coords])
        for a,b in zip(c,c[1:]):
            if b['at']<=a['at']:continue
            s=shapely.ops.substring(m,a['at'],b['at'],normalized=True)
            pts=[(x/111320/k,y/111320) for x,y in s.coords]
            nme=(r['names'] or {}).get('primary') if r['names'] else None
            A,Bn=a['connector_id'],b['connector_id'];P[A],P[Bn]=pts[0],pts[-1]
            e=(s.length,s.length*COST[r['class']],pts,nme,r['class'],br)
            G[A].append((Bn,e));G[Bn].append((A,(e[0],e[1],pts[::-1],nme,r['class'],br)))
    kx=.83 if n=='sydney' else .52
    for a,b in EXTRA.get(n,[]):
        ids=[min(P,key=lambda p:math.hypot((P[p][0]-q[0])*kx,P[p][1]-q[1])) for q in(a,b)];k=kx;l=math.hypot((P[ids[0]][0]-P[ids[1]][0])*k,P[ids[0]][1]-P[ids[1]][1])*111320
        print('extra',round(l),'m');A,Bn=ids;pts=[P[A],P[Bn]];e=(l,l,pts,{'stockholm':'Stortorget','oslo':'Sørenga'}.get(n,'Cahill Walk'),'pedestrian',False);G[A].append((Bn,e));G[Bn].append((A,(l,l,pts[::-1],*e[3:])))
    return G,P
import shapely.ops
def near(P,G,la,lo,st,rad=55):
    import re
    ok={p for p in P if any(re.search(st,e[3] or '') for _,e in G[p])}
    P={p:P[p] for p in ok}
    k=math.cos(math.radians(la));D={p:math.hypot((P[p][0]-lo)*k,P[p][1]-la)*111320 for p in P};m=min(D.values())
    return {p for p in D if D[p]<max(m+1,rad)}
def ang(a,b,k):
    v=lambda p:((p[-1][0]-p[-2][0])*k,p[-1][1]-p[-2][1]);w=lambda p:((p[1][0]-p[0][0])*k,p[1][1]-p[0][1])
    v,w=v(a),w(b);return (v[0]*w[0]+v[1]*w[1])/(math.hypot(*v)*math.hypot(*w)+1e-15)
def path(G,P,s,t,used,last):
    # tillstånd = (nod, inkommande kant) så att U-svängar kan förbjudas
    k=math.cos(math.radians(P[s][1]));Q=[(0,0,s,last,None)];seen={};c=0
    while Q:
        co,_,u,le,pr=heapq.heappop(Q);key=(u,le and (le[2][-2],le[2][-1]))
        if key in seen:continue
        seen[key]=pr
        if u in t:
            out=[];cur=(key,le,pr)
            while cur[2]:out.append(cur[1]);cur=cur[2]
            return out[::-1],u
        me=(key,le,pr)
        for v,e in G[u]:
            if le:
                a=ang(le[2],e[2],k)
                if a<-.6:continue
                tp=0 if a>.8 else 12 if a>-.2 else 60
            else:tp=0
            x=e[1]+tp
            fk=frozenset((e[2][0],e[2][-1]))
            if fk in used:x+=e[0]*20
            c+=1;heapq.heappush(Q,(co+x,c,v,e,me))
if __name__=='__main__':
  import re
  for n in sys.argv[1:] or WP:
    G,P=graph(n);W=WP[n];cur=None;N=[near(P,G,a,b,st,12 if nm.endswith('!') else 55) for nm,a,b,st in W];used=set();last=None;E=[]
    for i in range(len(N)):
        cur=cur or min(N[0],key=lambda p:math.hypot(P[p][0]-W[0][2],P[p][1]-W[0][1]));st0=st0 if i else cur
        r=path(G,P,cur,N[i+1] if i+1<len(N) else {st0},used,last)
        if not r:print('ingen väg',W[i][0]);continue
        es,cur=r;last=es[-1] if es else last
        for e in es:used.add(frozenset((e[2][0],e[2][-1])))
        E+=es;print(W[i][0],round(sum(e[0] for e in es)),'m',[k for k in dict.fromkeys((e[3] or e[4]) for e in es)][:12])
    print(n,round(sum(e[0] for e in E)))
    c=collections.Counter(frozenset((e[2][0],e[2][-1])) for e in E);print('dubbel m',round(sum(e[0] for e in E if c[frozenset((e[2][0],e[2][-1]))]>1)))
    for e in E:
        if c[frozenset((e[2][0],e[2][-1]))]>1:print('  dubbel',e[3],round(e[0]))
    pts=[]
    for e in E:pts+=[(x,y,e[3],e[5]) for x,y in e[2][(1 if pts else 0):]]
    json.dump(pts,open(f'{n}-line.json','w'))
