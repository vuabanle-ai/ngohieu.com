import numpy as np,cv2
from mask import mk,K
def canh(a,b,angs,s=.25):
    A=mk(a,s).astype(np.float32);B=mk(b,s).astype(np.float32);h,w=B.shape;best=(0,)
    for ang in angs:
        c=(A.shape[1]/2,A.shape[0]/2);M=cv2.getRotationMatrix2D(c,ang,1);Ar=cv2.warpAffine(A,M,(A.shape[1],A.shape[0]))
        Ar=cv2.resize(Ar,(w,h)) if Ar.shape!=B.shape else Ar
        (dx,dy),_=cv2.phaseCorrelate(B,Ar)
        T=np.float32([[1,0,-dx],[0,1,-dy]]);A2=cv2.warpAffine(Ar,T,(w,h));sc=(A2*B).sum()/max(A2.sum(),1)
        if sc>best[0]: best=(sc,ang,-dx,-dy,M)
    sc,ang,dx,dy,M=best
    # ma trận điểm ảnh gốc a -> b (toạ độ đầy đủ)
    M3=np.vstack([M,[0,0,1]]);T3=np.array([[1,0,dx],[0,1,dy],[0,0,1]]);S=np.diag([s,s,1]);F=np.linalg.inv(S)@T3@M3@S
    return sc,ang,F[:2]
if __name__=='__main__':
    print(canh('SF2b','SF2a',np.arange(170,190.1,.5)))
    print(canh('SF1b','SF1a',np.arange(-3,3.1,.5)))
