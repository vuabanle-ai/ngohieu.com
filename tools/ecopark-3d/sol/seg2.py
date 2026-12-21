import cv2,numpy as np
from skimage.segmentation import watershed
from shapely.geometry import Polygon
def seg2(im,L,r=20,tol=38):
    lab=cv2.cvtColor(cv2.medianBlur(im,5),cv2.COLOR_BGR2LAB).astype(np.float32)
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);col=((hsv[...,1]>22)&(hsv[...,2]>120))
    ks=list(L);C=[]
    for k in ks:
        x,y=map(int,L[k]);m=np.zeros(im.shape[:2],np.uint8);cv2.circle(m,(x,y),r+14,1,-1);cv2.circle(m,(x,y),r+4,0,-1)
        px=lab[(m>0)&col];C.append(np.median(px,0) if len(px) else lab[y,x])
    C=np.array(C);D=np.stack([np.linalg.norm(lab-c,axis=2) for c in C],-1);best=D.argmin(-1);dmin=D.min(-1)
    # nhóm màu: các seed màu gần nhau chung nhóm
    grp=list(range(len(ks)))
    for i in range(len(ks)):
        for j in range(i):
            if np.linalg.norm(C[i]-C[j])<12: grp[i]=grp[j];break
    out={}
    G=np.array(grp)
    for g in set(grp):
        idx=[i for i in range(len(ks)) if G[i]==g]
        m=(np.isin(best,[i for i in range(len(ks)) if G[i]==g])&(dmin<tol)&col).astype(np.uint8)
        for i in idx: cv2.circle(m,tuple(map(int,L[ks[i]])),r+5,1,-1)
        m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
        mk=np.zeros(m.shape,np.int32)
        for n,i in enumerate(idx): cv2.circle(mk,tuple(map(int,L[ks[i]])),5,n+1,-1)
        # vách tối ngăn căn cùng màu
        g2=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);wall=(g2<90).astype(np.float32)
        dist=cv2.distanceTransform((mk==0).astype(np.uint8),cv2.DIST_L2,5)
        W=watershed(dist*0.2+cv2.GaussianBlur(wall,(0,0),2)*80,mk,mask=m>0)
        for n,i in enumerate(idx):
            u=((W==n+1)).astype(np.uint8);u=cv2.morphologyEx(u,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
            cs,_=cv2.findContours(u,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
            if cs: out[ks[i]]=cv2.approxPolyDP(max(cs,key=cv2.contourArea),3,True).reshape(-1,2).tolist()
    return out
