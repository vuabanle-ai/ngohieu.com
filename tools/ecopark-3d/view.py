"""Hướng căn (theo mặt ngoài căn) và tầm view (tia nhìn tới hồ, công viên, sân golf, tòa bên cạnh trên bản đồ OSM)."""
import json,math,os,numpy as np
from shapely.geometry import Polygon,LineString,Point,MultiPolygon
from shapely.ops import unary_union
from fit import merc
D=os.path.dirname(os.path.abspath(__file__))
TEN8=['B','ĐB','Đ','ĐN','N','TN','T','TB']
DAI={'B':'Bắc','ĐB':'Đông Bắc','Đ':'Đông','ĐN':'Đông Nam','N':'Nam','TN':'Tây Nam','T':'Tây','TB':'Tây Bắc'}
TENTOA={'Swanlake Residences R1':'tòa R1','Swanlake Residences R2':'tòa R2','Swanlake Residences R3':'tòa R3','Landmark 1':'tòa L1','Landmark 2':'tòa L2',
 'Sky Oasis S1':'tòa S1','Sky Oasis S2':'tòa S2','Sky Oasis S3':'tòa S3','S-Premium Sky Oasis':'tòa S-Premium','Solforest 1 (SO1)':'tòa SO1','Solforest 2 (SO2)':'tòa SO2',
 'Haven Park Residences':'Haven Park','Sky Forest 1 Ecopark':'tòa SF1','Sky Forest 2 Ecopark':'tòa SF2','Sky Forest 3 Ecopark':'tòa SF3'}
class Vat:
    def __init__(s,loc,KM):
        s.f=[]
        for x in json.load(open(os.path.join(D,'osmv.json'))):
            for r in x['g']:
                if len(r)<4: continue
                P=Polygon(loc(np.array([merc(a,b) for a,b in r]))).buffer(0)
                if P.area<400: continue
                k=x['k'];n={'Els Performance Golf Academy (EPGA)':'Sân golf EPGA'}.get(x['n'],x['n']) or {'water':'hồ nội khu','park':'công viên nội khu','golf_course':'sân golf'}.get(k,'')
                if n=='hồ nội khu' and P.area<1500: continue
                pr={'water':3 if x['n'] else 1,'golf_course':2,'park':2 if x['n'] else 0}.get(k,0)
                s.f.append((n,k,P,pr))
        s.b=[]
        for o in json.load(open(os.path.join(D,'osm.json'))):
            if o['n'] in TENTOA: s.b.append((TENTOA[o['n']],Polygon(loc(np.array([merc(a,b) for a,b in o['g']]))).buffer(0)))
    def tinh(s,q,out,toa):
        ex=out.exterior;w=np.zeros(8);c=np.array(q.centroid.coords[0])
        P=list(q.exterior.coords)
        for a,b in zip(P[:-1],P[1:]):
            a=np.array(a);b=np.array(b);L=np.linalg.norm(b-a)
            if L<.5: continue
            m=(a+b)/2
            if ex.distance(Point(m))>1.2: continue
            n=np.array([(b-a)[1],-(b-a)[0]])/L
            if out.contains(Point(m+n*1.5)): n=-n
            br=(math.degrees(math.atan2(n[0],-n[1]))+360)%360
            w[int(((br+22.5)%360)//45)]+=L
        if w.max()<=0: return '','',[]
        i=int(w.argmax());hg=[TEN8[i]]
        j=[k for k in np.argsort(-w)[1:3] if w[k]>=.55*w[i] and min((k-i)%8,(i-k)%8)>=1]
        if j: hg.append(TEN8[j[0]])
        names={}
        for k in range(8):
            if w[k]<.35*w.max(): continue
            for dd in range(-30,31,6):
                br=math.radians(k*45+dd);d=np.array([math.sin(br),-math.cos(br)])
                ray=LineString([c+d*2,c+d*800])
                hits=[]
                for n,P in s.b:
                    if out.intersects(P) or P.distance(out)<1 or n=='tòa '+toa: continue
                    if ray.intersects(P): hits.append((Point(c).distance(ray.intersection(P)),n,'toa',9))
                for n,kk,P,pr in s.f:
                    if P.contains(Point(c)): continue
                    if ray.intersects(P): hits.append((Point(c).distance(ray.intersection(P)),n,kk,pr))
                hits.sort()
                for dist,n,kk,pr in hits:
                    if kk=='toa':
                        if dist<120: names[n]=min(names.get(n,(1e9,))[0],dist),9
                        break
                    names[n]=min(names.get(n,(1e9,))[0],dist),pr
        ds=sorted(names.items(),key=lambda x:(x[1][1]==9, -x[1][1], x[1][0]))
        v=[]
        for n,(dist,pr) in ds[:4]:
            if pr==9: v.append(f'nhìn sang {n} (~{int(round(dist,-1))} m)')
            else: v.append(f'{n} (~{int(round(dist,-1)) if dist>=10 else 10} m)')
        tag=[n[0].upper()+n[1:] for n,(dist,pr) in ds if pr!=9 and dist<450]
        if not v: v=['khoảng mở phía '+DAI[hg[0]]]
        return '-'.join(hg),', '.join(v),tag
