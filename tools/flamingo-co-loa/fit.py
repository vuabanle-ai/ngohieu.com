import cv2,numpy as np
from scipy.optimize import least_squares
q=np.float32([(57,350),(1345,385),(1462,2135),(-8,2155)])
P=cv2.getPerspectiveTransform(q,np.float32([(0,0),(1,0),(1,1.4),(0,1.4)]))
def pj(H,p): p=np.c_[np.array(p,float),np.ones(len(p))]@H.T; return p[:,:2]/p[:,2:]
def dl(p,l):
  l=np.array(l,float);best=None
  for a,b in zip(l[:-1],l[1:]):
    t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);d=np.linalg.norm(p-(a+t[:,None]*(b-a)),axis=1)
    best=d if best is None else np.minimum(best,d)
  return best
SW=[(420,625),(445,640),(545,745),(600,850),(655,935),(715,1060),(780,1190),(815,1262)]
S=[(735,1375),(790,1440),(850,1590),(890,1700),(960,1790)]
R=[(500,300),(700,510),(835,650),(1000,810),(1200,1020),(1330,1160)]
tSW=[(195,650),(285,735),(370,810),(440,870),(500,960),(560,1060),(620,1170),(680,1290),(735,1385)]
tS=[(715,1590),(740,1660),(850,1900),(900,2000)]
tR=[(425,430),(600,590),(720,710),(840,825)]
tC=[(800,1437),(1000,1437),(1200,1437)]
def H(v):
  sx,sy,th,tx,ty,k1,k2=v[:7]
  c,s=np.cos(th),np.sin(th)
  A=np.array([[c,-s,tx],[s,c,ty],[0,0,1]])@np.array([[sx,0,0],[0,sy,0],[k1*.1,k2*.1,1]])
  return A@P
def f(v):
  h=H(v);a=dl(pj(h,tSW),SW);b=dl(pj(h,tS),S);r=dl(pj(h,tR),R)-v[7];c=pj(h,tC)
  cc=c[:,1]-(1262+ (c[:,0]-830)*.012)
  w=pj(h,[(165,625)])[0]-(415,630)
  x,y=pj(h,BD).T;ar=abs((x*np.roll(y,-1)-y*np.roll(x,-1)).sum())/2*np.cos(np.radians(21.14))**2/1e4
  return np.r_[a,b,r,cc,w*.6,v[5]*20,v[6]*20,(v[7]-40)*.1,(ar-38.45)*12,np.log(v[0]/v[1])*300]
BD=[(165,625),(400,400),(840,835),(1330,1225),(1270,1440),(1080,1880),(960,2090),(850,1900),(713,1590),(750,1437),(560,1060),(440,860),(285,725)]
best=None
for th in (-.2,0,.2,.35):
  o=least_squares(f,[1000,950,th,250,300,0,0,40],loss='soft_l1',f_scale=10,x_scale=[500,500,.1,100,100,.5,.5,10])
  if best is None or o.cost<best.cost: best=o
v=best.x;h=H(v);print(best.cost,v.round(3));print(f(v).round(1))
np.save('H.npy',h)
bd=[(165,625),(400,400),(840,835),(1330,1225),(1270,1440),(1080,1880),(960,2090),(850,1900),(713,1590),(750,1437),(560,1060),(440,860),(285,725)]
pb=pj(h,bd);x,y=pb.T;A=abs((x*np.roll(y,-1)-y*np.roll(x,-1)).sum())/2;print('ha',A*np.cos(np.radians(21.14))**2/1e4)
i=cv2.imread('tmb0.png');sat=cv2.imread('sat.png')
m=np.zeros(i.shape[:2],np.uint8);cv2.fillPoly(m,[np.int32(bd)],255)
w=cv2.warpPerspective(i,h,(1480,1910),flags=cv2.INTER_AREA);mm=cv2.warpPerspective(m,h,(1480,1910))
o=sat.copy();o[mm>0]=(.6*w+.4*sat)[mm>0].astype(np.uint8)
cv2.imwrite('ov.jpg',o[350:1900,250:1480])
