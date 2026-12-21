import json,numpy as np,cv2
K=json.load(open('khung.json'))
def mk(k,s=.25):
    W,H=K[k]['W'],K[k]['H'];m=np.zeros((int(H*s),int(W*s)),np.uint8)
    for u in K[k]['u'].values(): cv2.fillPoly(m,[(np.array(u['p'])*s).astype(np.int32)],1)
    return m
def tim(a,b,s=.25,flips=(False,True)):
    A=mk(a,s);B=mk(b,s);ya,xa=np.nonzero(A);pa=np.c_[xa,ya].astype(float);ca=pa.mean(0)
    yb,xb=np.nonzero(B);cb=np.c_[xb,yb].mean(0);best=(0,)
    for fl in flips:
        for ang in range(0,360,2):
            th=np.radians(ang);R=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]])
            if fl: R=R@np.diag([-1,1])
            q=(pa-ca)@R.T+cb;qi=np.round(q).astype(int);ok=(qi[:,0]>=0)&(qi[:,1]>=0)&(qi[:,0]<B.shape[1])&(qi[:,1]<B.shape[0])
            # tìm dịch nhỏ
            for dx in range(-12,13,4):
                for dy in range(-12,13,4):
                    q2=qi+[dx,dy];ok2=(q2[:,0]>=0)&(q2[:,1]>=0)&(q2[:,0]<B.shape[1])&(q2[:,1]<B.shape[0]);sc=B[q2[ok2,1],q2[ok2,0]].sum()/len(pa)
                    if sc>best[0]: best=(sc,ang,fl,dx,dy)
    return best
if __name__=='__main__':
    for a,b in [('SF2b','SF2a'),('SF1b','SF1a')]: print(a,b,tim(a,b))
