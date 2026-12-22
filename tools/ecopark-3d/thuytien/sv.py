import cv2,numpy as np,json
from shapely.geometry import Polygon
from shapely.ops import unary_union
C={'pink':(195,200,235),'blue':(207,178,144),'orange':(190,220,247),'yellow':(195,252,252)}
CF={'thuy-tien-05':{'pink':'SV-01','blue':'SV-02','orange':'SV-03'},'thuy-tien-06':{'pink':'SV-01','blue':'SV-02','yellow':'SV-03','orange':'SV-04'}}
DT={'thuy-tien-05':{'SV-01':'289.6','SV-02':'318.3','SV-03':'268.0'},'thuy-tien-06':{'SV-01':'271.5','SV-02':'250.7','SV-03':'242.5','SV-04':'262.2'}}
for f,cm in CF.items():
  a=cv2.imread(f'/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/can-ho/{f}.webp').astype(int);H,W=a.shape[:2]
  vis=a.copy().astype(np.uint8);unit={}
  for col,code in cm.items():
    m=(np.abs(a-np.array(C[col])).sum(2)<45).astype(np.uint8);m[:, :560]=0
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m)
    ps=[]
    for i in range(1,n):
      if st[i,4]<4000: continue
      cs,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
      ps.append(Polygon(cs[0][:,0]).buffer(0))
    U=unary_union(ps).buffer(8,join_style=2).buffer(-8,join_style=2)
    if U.geom_type!='Polygon': 
      print(f,code,'nhiều mảnh',[round(g.area) for g in U.geoms]);U=max(U.geoms,key=lambda g:g.area)
    U=U.simplify(2);unit[code]=[list(map(float,p)) for p in U.exterior.coords[:-1]]
    cv2.polylines(vis,[np.int32(U.exterior.coords)],True,(0,0,255),3);c=np.int32(U.centroid.coords[0]);cv2.putText(vis,code,tuple(c),0,1.2,(0,0,0),3)
    print(f,code,round(U.area),round(U.area/float(DT[f][code]),1))
  json.dump(dict(W=W,H=H,unit=unit,labs={}),open(f+'.json','w'))
  cv2.imwrite(f'/tmp/{f}.jpg',cv2.resize(vis,None,fx=.5,fy=.5))
