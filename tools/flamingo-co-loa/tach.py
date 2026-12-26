import cv2,numpy as np,json
from day import D
from scipy.signal import find_peaks
from scipy.ndimage import gaussian_filter1d as gf
w=cv2.imread('or.png');hs=cv2.cvtColor(w,cv2.COLOR_BGR2HSV);g=cv2.cvtColor(w,cv2.COLOR_BGR2GRAY)
R={'FS':(14,28,90,100),'FT':(2,15,90,90),'BS':(160,180,70,70),'GT':(100,122,60,60),'IV':(60,92,60,60)}
DS={'FS':90,'FT':80,'BS':84,'GT':88,'IV':78}; SP={'FS':34,'FT':52,'BS':48,'GT':30,'IV':66}
out=[];o=w.copy()
def smp(im,p): return cv2.remap(im,p[...,0].astype(np.float32),p[...,1].astype(np.float32),cv2.INTER_LINEAR)
for i,(t,f,p,_) in enumerate(D):
  p=np.array(p,float);L0=np.linalg.norm(p[-1]-p[0]);u=(p[-1]-p[0])/L0;v=np.array([-u[1],u[0]])
  s=np.arange(0,L0,1.);kx=[(q-p[0])@u for q in p];ky=[(q-p[0])@v for q in p]
  c0=np.polyval(np.polyfit(kx,ky,len(p)-1),s)
  d=DS[t];vv=np.arange(-d*.8,d*.8)
  P=p[0]+s[:,None,None]*u+(c0[:,None]+vv)[...,None]*v
  H=smp(hs,P);a,b,sa,va=R[t];m=((H[...,0]>=a)&(H[...,0]<=b)&(H[...,1]>sa)&(H[...,2]>va)).astype(float)
  m=cv2.GaussianBlur(m,(1,1),0); mm=np.array([gf(m[:,k],14) for k in range(m.shape[1])]).T
  up=[];lo=[];ss=[]
  for j in range(6,len(s)-6,4):
    ok=np.where(mm[j]>.38)[0]
    if len(ok)>d*.45: ss.append(s[j]);up.append(vv[ok[0]]+c0[j]);lo.append(vv[ok[-1]]+c0[j])
  dep=np.median(np.array(lo)-np.array(up)) if ss else d
  cc=(np.array(lo)+up)/2 if ss else None
  deg=2 if t=='IV' or len(p)>2 else 1
  if ss:
    k=np.polyfit(ss,cc,deg);r=abs(np.polyval(k,ss)-cc);k=np.polyfit(np.array(ss)[r<=np.percentile(r,75)],cc[r<=np.percentile(r,75)],deg);c=np.polyval(k,s)
  else: c=c0
  dep=min(max(dep,d*.75),d*1.2)
  # marks
  vs=np.linspace(-.5,.5,41)
  P=p[0]+s[:,None,None]*u+(c[:,None]+vs*dep)[...,None]*v
  G=smp(g,P).astype(float); cen=G[:,14:27].mean(1);ed=(G[:,4:10].mean(1)+G[:,31:37].mean(1))/2
  pr=gf(ed-cen,3); pk,_=find_peaks(pr,distance=SP[t]*.68,prominence=5)
  sp=np.median(np.diff(pk)) if len(pk)>2 else SP[t]
  B=[0]+[ (pk[j]+pk[j+1])/2 if abs((pk[j+1]-pk[j])-sp)<sp*.13 else (pk[j+1]-sp/2 if j==0 else pk[j]+sp/2) for j in range(len(pk)-1)]+[len(s)-1]
  out.append(dict(t=t,f=f,p0=p[0].tolist(),u=u.tolist(),c=np.polyfit(s,c,2).tolist(),dep=dep,B=[float(x) for x in B],L=L0))
  print(i,t,'n',len(pk),'sp%.1f dep%.0f'%(sp,dep),np.diff(B).round().astype(int).tolist())
  for x in range(len(B)-1):
    q=[p[0]+S_*u+(np.interp(S_,s,c)+e*dep/2)*v for S_,e in((B[x],-1),(B[x+1],-1),(B[x+1],1),(B[x],1))]
    cv2.polylines(o,[np.int32(q)],1,(0,0,255),2,cv2.LINE_AA)
json.dump(out,open('day.json','w'))
cv2.imwrite('k1.jpg',cv2.resize(o[2950:5050,1550:4200],None,fx=.72,fy=.72,interpolation=3));cv2.imwrite('k2.jpg',cv2.resize(o[4350:6850,2950:5250],None,fx=.75,fy=.75,interpolation=3));cv2.imwrite('k3.jpg',o[7000:8050,3780:4850])
