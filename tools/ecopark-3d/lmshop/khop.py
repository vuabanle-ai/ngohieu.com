# Khớp khối đế trên layout (mặt nạ bmN.png) với viền tòa L1, L2 (mét, hinh-3d.json): px = k·R(th)·[x,z] + t, quét đủ 360°
import cv2,json,numpy as np,sys,math
from scipy.optimize import minimize
H=json.load(open('../../../du-an/Ecopark-Hung-Yen/landmark/hinh-3d.json'))
P=[np.array(t['vien'],float) for t in H['toa'].values()]
for n,f in [('1','/home/claude/work/lmshop/im-001.png'),('2','/home/claude/work/lmshop/im39-000.png')]:
    a=cv2.imread(f)[:,:,::-1].astype(int);m=np.zeros(a.shape[:2],bool)
    for c in [(182,219,255),(212,236,252),(254,205,208),(248,175,184),(239,250,180),(254,198,142),(252,252,252)]:
        m|=np.abs(a-np.array(c)).max(2)<12
    m[1200:]=0;m[:600]=0;m[:, :600]=0;m[:,2000:]=0
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    nl,lab,st,_=cv2.connectedComponentsWithStats(m);i=1+np.argmax(st[1:,4]);M=(lab==i).astype(np.uint8)
    cs,_=cv2.findContours(M,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);M=np.zeros_like(M);cv2.drawContours(M,cs,-1,1,-1)
    cv2.imwrite(f'bm{n}.png',M*255)
    Mb=cv2.GaussianBlur(M.astype(np.float32),(0,0),3)
    def ve(x):
        k,th,tx,ty=x;c,s=math.cos(th),math.sin(th);im=np.zeros(M.shape,np.uint8)
        for p in P: q=np.c_[k*(c*p[:,0]-s*p[:,1])+tx,k*(s*p[:,0]+c*p[:,1])+ty];cv2.fillPoly(im,[np.round(q*4).astype(np.int32)],1,shift=2)
        return im
    def fo(x):
        im=ve(x);n_=im.sum();return 1-(Mb*im).sum()/max(n_,1)+0.3*(1-n_/M.sum())  # tòa trong khối đế, phủ được nhiều
    ys,xs=np.nonzero(M);allp=np.vstack(P);m0=allp.mean(0)
    k0=math.sqrt(M.sum()/sum(abs(cv2.contourArea(p.astype(np.float32))) for p in P))*0.8
    best=None
    for th in np.radians(np.arange(0,360,10)):
        for dk in [.7,.85,1,1.15]:
            k=k0*dk
            for dx in range(-80,81,40):
                for dy in range(-80,81,40):
                    x=[k,th,xs.mean()-k*(math.cos(th)*m0[0]-math.sin(th)*m0[1])+dx,ys.mean()-k*(math.sin(th)*m0[0]+math.cos(th)*m0[1])+dy];v=fo(x)
                    if best is None or v<best[0]: best=(v,x)
    r=minimize(fo,best[1],method='Nelder-Mead',options={'xatol':1e-4,'fatol':1e-5,'maxiter':2000})
    print(n,round(best[0],3),'->',round(r.fun,3),r.x,math.degrees(r.x[1])%360,'k0',k0)
    json.dump(dict(zip(['k','th','tx','ty'],map(float,r.x))),open(f'khop{n}.json','w'))
    v=cv2.imread(f);im=ve(r.x);cs,_=cv2.findContours(im,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);cv2.drawContours(v,cs,-1,(0,0,255),3)
    cs,_=cv2.findContours(M,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);cv2.drawContours(v,cs,-1,(255,0,0),2)
    cv2.imwrite(f'khop{n}.png',cv2.resize(v[600:1250,600:2050],None,fx=.75,fy=.75))
