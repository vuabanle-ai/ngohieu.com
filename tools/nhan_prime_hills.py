# Đặt cố định nhãn căn (mét, gốc theo từng tòa) sát mặt ngoài từng căn. Ghi vào toa.json: toa[ma].nhan[mb][trục] = [x, z, số dòng, neo x, neo z]
import json,math,random,collections
from shapely.geometry import Polygon,Point,box
from shapely.ops import unary_union
P='./du-an/Lumiere-Prime-Hills/toa.json'
K=json.load(open(P)); CO={1:(12.4,3.5),2:(7.4,5.4)}; GAP=.9
def ung(poly,vien):
  q=list(poly.exterior.coords)[:-1]; a=poly.exterior.is_ccw; D=collections.defaultdict(list); n=len(q)
  for i in range(n):
    (x0,y0),(x1,y1)=q[i],q[(i+1)%n]; L=math.hypot(x1-x0,y1-y0)
    if L<.5: continue
    nx,ny=((y1-y0)/L,-(x1-x0)/L) if a else (-(y1-y0)/L,(x1-x0)/L)
    k=max(1,int(L/.5))
    for j in range(k):
      t=(j+.5)/k; m=(x0+(x1-x0)*t,y0+(y1-y0)*t); o=Point(m[0]+nx*1.6,m[1]+ny*1.6)
      if not vien.contains(o):
        d='NSEW'[0 if ny<-.7 else 1 if ny>.7 else 2 if nx>.7 else 3]; D[d].append((m,L/k))
  r=[]; mx=max([sum(l for _,l in v) for v in D.values()] or [0])
  V={'N':(0,-1),'S':(0,1),'E':(1,0),'W':(-1,0)}
  for d,v in D.items():
    S=sum(l for _,l in v)
    if S<1.2: continue
    nx,ny=V[d]; c=[sum(m[i]*l for m,l in v)/S for i in(0,1)]; ria=max(m[0]*nx+m[1]*ny for m,_ in v)
    c=(c[0]*(1-abs(nx))+ria*nx, c[1]*(1-abs(ny))+ria*ny)
    for f,(w,h) in CO.items():
      e=w/2 if nx else h/2
      for s in (0,1,2,3.5,5,6.5,8,10,12,14,17):
        for t in [0]+[g*z for z in (.5,1,1.5,2,2.5,3,3.5,4,5,6,7,8,9,10) for g in(1,-1)]:
          if s and abs(t)>8: continue
          x=c[0]+nx*(GAP+e+s)+(0 if nx else t); y=c[1]+ny*(GAP+e+s)+(0 if ny else t)
          cost=abs(t)*1.1+s*1.25+(mx-S)*.5+(3 if f==2 and nx else 2.2 if f==1 and ny else 0)
          r.append((cost,x,y,f,c[0]-nx*1.6,c[1]-ny*1.6))
  r.sort(); return r
xau=[]
for ma,k in K['toa'].items():
  ppm=k['mat']['ppm']; m=lambda p:Polygon([(a/ppm,b/ppm) for a,b in p]); vien=m(k['mat']['vien']).buffer(0); vb=vien.buffer(.45); k['nhan']={}
  from shapely.prepared import prep; pv=prep(vb)
  for mb in sorted({t['mb'] for t in k['tang']}):
    t=next(t for t in k['tang'] if t['mb']==mb); ds=[c[1] for c in t['can']]+[c[1] for c in t.get('tren',[])]
    U={}
    for h in ds:
      L=[]
      for u in ung(m(k['hinh'][h]).buffer(0),vien):
        w,hh=CO[u[3]]; b=(u[1]-w/2,u[2]-hh/2,u[1]+w/2,u[2]+hh/2)
        if not pv.intersects(box(*b)): L.append(u+(b,))
      U[h]=L
    best=None; order=sorted(ds,key=lambda h:U[h][0][0] if U[h] else 99,reverse=True); random.seed(1)
    for it in range(400):
      dat={};tong=0
      for h in order:
        for u in U[h]:
          b=u[6]
          if all(b[2]+.35<c[0] or c[2]+.35<b[0] or b[3]+.35<c[1] or c[3]+.35<b[1] for c in (v[6] for v in dat.values())): dat[h]=u;tong+=u[0]**1.5;break
        else: tong+=999
      if best is None or tong<best[0]: best=(tong,dat,list(order))
      order=list(best[2]); i=random.randrange(len(order)); h=order.pop(i); order.insert(random.randrange(len(order)+1),h)
      if random.random()<.5: i=random.randrange(len(order)); h=order.pop(i); order.insert(0,h)
    thieu=[h for h in ds if h not in best[1]]; w=max(best[1].items(),key=lambda a:a[1][0]); print(ma,mb,len(ds),'thiếu',thieu,'xa nhất',w[0],round(w[1][0],1)); xau+=thieu
    k['nhan'][str(mb)]={h:[round(u[1],2),round(u[2],2),u[3],round(u[4],2),round(u[5],2)] for h,u in best[1].items()}
assert not xau
json.dump(K,open(P,'w'),ensure_ascii=False,separators=(',',':'))
