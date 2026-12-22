# Khớp layout TMKD (mặt nạ khối nhà bm.png, ảnh 1.5 px/pt) với viền tòa trong hinh-3d.json (mét): tìm tỉ lệ, góc, dời cho IoU lớn nhất.
# Dùng: python3 shop_khop_toa.py <thư mục> <hinh-3d.json> <px/m đoán> -> khop.json {k, th, tx, ty}: px = k·R(th)·[x, z] + [tx, ty]
import cv2,json,numpy as np,sys,math,os
from scipy.optimize import minimize
os.chdir(sys.argv[1]);H=json.load(open(sys.argv[2]));k0=float(sys.argv[3])
M=(cv2.imread('bm.png',0)>0).astype(np.float32);Mb=cv2.GaussianBlur(M,(0,0),3)
P=[np.array(t['vien'],float) for t in H['toa'].values()]
def ve(x):
  k,th,tx,ty=x;c,s=math.cos(th),math.sin(th);im=np.zeros(M.shape,np.uint8)
  for p in P: q=np.c_[k*(c*p[:,0]-s*p[:,1])+tx,k*(s*p[:,0]+c*p[:,1])+ty];cv2.fillPoly(im,[np.round(q*4).astype(np.int32)],1,shift=2)
  return im
def f(x):
  im=ve(x);n=im.sum();return 1-(Mb*im).sum()/max(n,1)   # phần tòa nằm ngoài khối nhà
ys,xs=np.nonzero(M);cx,cy=np.median(xs),np.median(ys);allp=np.vstack(P);m0=allp.mean(0)
best=None
for th in np.radians(np.arange(-12,13,3)):
  for dk in [.9,.95,1,1.05,1.1]:
    k=k0*dk
    for dx in range(-120,121,20):
      for dy in range(-120,121,20):
        x=[k,th,cx-k*m0[0]+dx,cy-k*m0[1]+dy];v=f(x)
        if best is None or v<best[0]: best=(v,x)
r=minimize(f,best[1],method='Nelder-Mead',options={'xatol':1e-3,'fatol':1e-4,'maxiter':800})
print('ngoai',round(best[0],3),'->',round(r.fun,3),r.x,math.degrees(r.x[1]))
json.dump(dict(zip(['k','th','tx','ty'],map(float,r.x))),open('khop.json','w'))
a=cv2.imread('bm.png');im=ve(r.x);cs,_=cv2.findContours(im,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);cv2.drawContours(a,cs,-1,(0,0,255),2);cv2.imwrite('khop.png',a)
