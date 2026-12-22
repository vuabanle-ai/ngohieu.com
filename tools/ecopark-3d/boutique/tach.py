import cv2,numpy as np,json
from shapely.geometry import Polygon
N=json.load(open('nhan.json'));Z=200/72;out={}
for i in range(4):
  a=cv2.imread(f'h{i}.png');ai=a.astype(int);H,W=a.shape[:2];vis=a.copy();U={}
  for k,(x,y,hgt,_) in N[str(i)].items():
    X,Y=int(x*Z),int(y*Z);r=int(hgt*Z*2.4)
    ring=np.vstack([ai[Y+dy,X+dx] for dx,dy in [(r,0),(-r,0),(0,r),(0,-r),(int(r*.7),int(r*.7)),(-int(r*.7),int(r*.7)),(int(r*.7),-int(r*.7)),(-int(r*.7),-int(r*.7))]])
    col=np.median(ring,0)
    m=(np.abs(ai-col).sum(2)<30).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));cv2.circle(m,(X,Y),int(r*1.1),1,-1)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,l,st,_=cv2.connectedComponentsWithStats(m);lab=l[Y,X]
    cs,_=cv2.findContours((l==lab).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    P=Polygon(cs[0][:,0]).buffer(0).simplify(3);U[k]=[list(map(float,p)) for p in P.exterior.coords[:-1]]
    cv2.polylines(vis,[np.int32(P.exterior.coords)],True,(0,0,255),4);print(i,k,col.round(),round(P.area))
  out[i]=dict(W=W,H=H,unit=U);cv2.imwrite(f'/tmp/t{i}.jpg',cv2.resize(vis,None,fx=.4,fy=.4))
json.dump(out,open('khung.json','w'))
