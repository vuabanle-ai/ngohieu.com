import json,math,cv2,numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union
R=json.load(open('can.json'));A=cv2.imread('../drv2/ttsat.jpg')
G=cv2.cvtColor(A,cv2.COLOR_BGR2GRAY);E=cv2.Canny(cv2.GaussianBlur(G,(3,3),0),40,110)
DT=cv2.distanceTransform(255-E,cv2.DIST_L2,3);DT=np.minimum(DT,12)
MPX=0.2985*math.cos(math.radians(20.9476))
OUT={}
for key,(ox,oy) in {'tt1-a':(985,850),'tt2-a':(2220,840)}.items():
  v=R[key];U=unary_union([Polygon(x["p"]).buffer(2) for x in v.values()]).buffer(300,join_style=2).buffer(-300,join_style=2)
  s0=math.sqrt(sum(Polygon(x['p']).area for x in v.values())/sum(float(x['dt']) for x in v.values()))
  best=None
  for sc in ([1.06] if key=='tt1-a' else np.arange(.98,1.1,.02)):
    k=1/(s0*sc)/MPX  # pt -> px
    P=np.array(U.exterior.coords)*k;P-=P.min(0)
    pts=[]
    for i in range(len(P)-1):
      a,b=P[i],P[i+1];n=max(2,int(np.hypot(*(b-a))));pts+=[a+(b-a)*t/n for t in range(n)]
    pts=np.array(pts)
    for dx in range(0,max(2,(250 if key=='tt1-a' else 330)-int(P[:,0].max())),1):
      for dy in range(0,max(2,(205 if key=='tt1-a' else 260)-int(P[:,1].max())),1):
        q=(pts+[ox+dx,oy+dy]).astype(int);c=DT[q[:,1],q[:,0]].mean()
        if best is None or c<best[0]: best=(c,sc,dx,dy,k)
  c,sc,dx,dy,k=best;print(key,best)
  b=np.array(U.exterior.coords)*k;mn=b.min(0)
  OUT[key]=dict(k=k,x0=float(ox+dx-mn[0]),y0=float(oy+dy-mn[1]),sc=float(sc))
  q=(b-mn+[ox+dx,oy+dy]).astype(np.int32);cv2.polylines(A,[q],True,(0,0,255),2)
json.dump(OUT,open('dat.json','w'))
cv2.imwrite('/tmp/fit.jpg',np.hstack([A[700:1200,800:1350],A[700:1200,2100:2650]]))
