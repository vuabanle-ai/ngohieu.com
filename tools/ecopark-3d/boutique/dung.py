import json,numpy as np,cv2,math
from shapely.geometry import Polygon
from shapely import affinity
K=json.load(open('khung.json'));N=json.load(open('nhan.json'))
S={};O={}
for i in '0123':
  U=K[i]['unit'];dt={k:float(N[i][k][3].split('/')[0]) for k in U}
  S[i]=1/np.sqrt(np.median([Polygon(p).area/dt[k] for k,p in U.items()]))
  k03=[k for k in U if k.endswith('03')][0];O[i]=np.array(Polygon(U[k03]).centroid.coords[0])
loc=lambda i,P:(np.asarray(P,float)-O[i])*S[i]
def vien(i):
  a=cv2.imread(f'h{i}.png').astype(int);H,W=a.shape[:2];bg=np.median(a[50:100,W-100:W-50].reshape(-1,3),0)
  m=(np.abs(a-bg).sum(2)>25).astype(np.uint8);m[:, :int(W*.26)]=0;m[:int(H*.25),:]=0;m[int(H*.88):,:]=0
  m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));n,l,st,_=cv2.connectedComponentsWithStats(m);j=1+st[1:,4].argmax()
  cs,_=cv2.findContours((l==j).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);c=cv2.approxPolyDP(cs[0],4,True)[:,0]
  return Polygon(loc(i,c)).buffer(0)
V={i:vien(i) for i in '0123'}
for i in '0123': print(i,'viền m2',round(V[i].area),'khung',[round(x,1) for x in V[i].bounds])
json.dump({'S':{k:float(v) for k,v in S.items()},'O':{k:v.tolist() for k,v in O.items()},'V':{i:list(V[i].exterior.coords) for i in V}},open('loc.json','w'))
