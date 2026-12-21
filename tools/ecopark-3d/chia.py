ALPHA=60
import cv2,numpy as np
def khoi(im,pts,k=15):
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);S,V=hsv[...,1],hsv[...,2]
    u=((S>30)&(V>150)).astype(np.uint8)
    Hh=hsv[...,0];gr=((Hh>=30)&(Hh<=55)&(S>40)).astype(np.uint8);gr=cv2.morphologyEx(gr,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(gr)
    for i in range(1,n):
        if st[i,4]>(im.shape[1]/3200)**2*60000: u[lab==i]=0
    for x,y,r in pts: cv2.circle(u,(x,y),r+4,1,-1)
    # NEN: bỏ nền trang (màu nối với mép ảnh)
    bl=cv2.medianBlur(im,5);h,w=u.shape;ff=np.zeros((h+2,w+2),np.uint8)
    for sx,sy in [(5,5),(w-6,5),(5,h-6),(w-6,h-6),(w//2,5),(w//2,h-6),(w-6,h//2),(5,h//2)]:
        cv2.floodFill(bl.copy(),ff,(sx,sy),0,(6,6,6),(6,6,6),4|cv2.FLOODFILL_MASK_ONLY|(255<<8))
    u[ff[1:-1,1:-1]>0]=0
    u=cv2.morphologyEx(u,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))
    u=cv2.morphologyEx(u,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
    return u
def chia(im,pts,B=None):
    if B is None: B=khoi(im,pts)
    mk=np.zeros(B.shape,np.int32)
    for i,(x,y,r) in enumerate(pts): cv2.circle(mk,(x,y),4,i+1,-1)
    mk[B==0]=len(pts)+1
    from skimage.segmentation import watershed
    from scipy import ndimage as ndi
    m0=np.zeros(B.shape,np.int32)
    for i,(x,y,r) in enumerate(pts): cv2.circle(m0,(x,y),4,i+1,-1)
    D=ndi.distance_transform_edt(m0==0)
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);w=cv2.morphologyEx((g<120).astype(np.uint8),cv2.MORPH_OPEN,np.ones((4,4),np.uint8));w=cv2.GaussianBlur(w.astype(np.float32),(0,0),3)
    mb=cv2.medianBlur(im,21).astype(np.float32);gx=cv2.Sobel(mb,cv2.CV_32F,1,0,ksize=5);gy=cv2.Sobel(mb,cv2.CV_32F,0,1,ksize=5);G=np.sqrt((gx**2+gy**2).sum(2));G=cv2.GaussianBlur(G,(0,0),2);G=G/np.percentile(G[B>0],99)
    D=D*.35+ALPHA*np.clip(G,0,1)
    mk=watershed(D,m0,mask=B>0)
    out=[]
    for i in range(len(pts)):
        m=((mk==i+1)&(B>0)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
        cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
        out.append(cv2.approxPolyDP(max(cs,key=cv2.contourArea),5,True).reshape(-1,2) if cs else None)
    return out,B
