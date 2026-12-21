"""Khớp khung tòa (bản vẽ) với mái tòa trên ảnh vệ tinh Esri z19 bằng tương quan mặt nạ, rồi dời theo độ nghiêng ảnh về chân tòa."""
import cv2,numpy as np,math
from shapely.geometry import Polygon
RR=20037508.342789244;MPP=2*RR/(256*2**19)
def khop_mai(img,x0,y0,P_m,KM,vung,goc=None):
    """P_m: đỉnh khung (mét mặt đất, x đông, z nam, gốc tùy ý). vung: (cx,cy,r) px để tìm. trả góc, tâm px, điểm"""
    g=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY).astype(np.float32)
    g=cv2.GaussianBlur(g,(3,3),0)
    cx,cy,r=vung;X0,Y0=max(0,int(cx-r)),max(0,int(cy-r));sub=g[Y0:int(cy+r),X0:int(cx+r)]
    px=np.asarray(P_m,float)/(MPP/KM);px-=px.mean(0)
    best=(-9,)
    angs=np.arange(0,360,2) if goc is None else np.arange(goc-10,goc+10.1,1)
    for a in angs:
        th=math.radians(a);R=np.array([[math.cos(th),-math.sin(th)],[math.sin(th),math.cos(th)]])
        q=px@R.T;mn=q.min(0)-6;q2=q-mn;W,H=(q2.max(0)+6).astype(int)
        m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[q2.astype(np.int32)],1)
        rim=cv2.dilate(m,np.ones((9,9),np.uint8))-m
        t=np.where(m>0,1.0,np.where(rim>0,-1.0,0)).astype(np.float32)
        t[m>0]/=m.sum();t[rim>0]/=rim.sum()
        if t.shape[0]>=sub.shape[0] or t.shape[1]>=sub.shape[1]: continue
        res=cv2.matchTemplate(sub,t,cv2.TM_CCORR)
        _,v,_,loc=cv2.minMaxLoc(res)
        if v>best[0]: best=(v,a,(X0+loc[0]-mn[0],Y0+loc[1]-mn[1]))
    return best
