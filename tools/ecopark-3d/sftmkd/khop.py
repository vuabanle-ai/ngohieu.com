import fitz,numpy as np,cv2,math,json
from scipy.optimize import minimize
d=fitz.open('/home/claude/drv/sfshop/a.pdf')
dr=max([x for x in d[0].get_drawings() if x.get('fill') and tuple(round(c,2) for c in x['fill'])==(0.94,0.93,0.93)],key=lambda x:x['rect'].width*x['rect'].height)
P=[]
for it in dr['items']:
  for q in it[1:]:
    if hasattr(q,'x'):P.append((q.x,q.y))
P=np.array(P)*150/72
# dense outline
D=[];
for i in range(len(P)):
  a,b=P[i],P[(i+1)%len(P)];n=max(2,int(np.linalg.norm(b-a)/4));D+= [a+(b-a)*t for t in np.linspace(0,1,n,endpoint=False)]
D=np.array(D)
s=cv2.imread('drv2/sfsat.jpg');g=cv2.GaussianBlur(cv2.cvtColor(s,cv2.COLOR_BGR2GRAY),(5,5),0);E=cv2.Canny(g,40,110)
DT=cv2.distanceTransform(255-E,cv2.DIST_L2,5)
def T(x,p):
  sc,th,tx,ty=x;c,sn=math.cos(th),math.sin(th);return np.c_[sc*(c*p[:,0]-sn*p[:,1])+tx,sc*(sn*p[:,0]+c*p[:,1])+ty]
src=np.array([[900,775],[1500,765]]);dst=np.array([[1595,1560],[1945,1700]])
v1=src[1]-src[0];v2=dst[1]-dst[0];sc=np.linalg.norm(v2)/np.linalg.norm(v1);th=math.atan2(v2[1],v2[0])-math.atan2(v1[1],v1[0])
x0=np.array([sc,th,0,0]);q=T(x0,src[:1]);x0[2:]=dst[0]-q[0]
def f(x):
  q=T(x,D);i=np.clip(q[:,0].astype(int),0,DT.shape[1]-1);j=np.clip(q[:,1].astype(int),0,DT.shape[0]-1);return np.mean(np.minimum(DT[j,i],15))
print('x0',x0,f(x0))
best=None
for dth in np.radians([-4,-2,0,2,4]):
  for dsc in [.95,1,1.05]:
    for dx in [-30,0,30]:
      for dy in [-30,0,30]:
        x=x0+[0,dth,dx,dy];x[0]*=dsc;r=minimize(f,x,method='Nelder-Mead',options={'xatol':1e-4,'fatol':1e-3,'maxiter':600})
        if best is None or r.fun<best.fun: best=r
print(best.x,best.fun, math.degrees(best.x[1]))
json.dump({'x':best.x.tolist(),'P':P.tolist()},open('sffit.json','w'))
o=s.copy();cv2.polylines(o,[T(best.x,P).astype(np.int32)],True,(0,255,255),2);cv2.polylines(o,[T(x0,P).astype(np.int32)],True,(255,0,255),1)
cv2.imwrite('xem/fit.jpg',o[1150:2050,950:2600])
