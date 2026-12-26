"""Thay nền sa bàn bằng tổng mặt bằng bản nét (1808 x 2560, anh Hiếu gửi 26/12/2026). Chạy sau chinh.py: python3 nen_moi.py <tổng mặt bằng.webp>
Khớp SIFT với nền cũ nen-tmb.webp (homography + uốn mềm), giữ nguyên khung và lớp trong suốt, nên lô trong sa-ban.json không đổi."""
import sys,os,cv2,numpy as np
from scipy.interpolate import RBFInterpolator as F
from scipy.spatial import cKDTree
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../du-an/Flamingo-Co-Loa-City/')
a=cv2.imread(sys.argv[1]);b=cv2.imread(D+'nen-tmb.webp',-1);al=b[...,3];h,w=al.shape;s=.5
bs=cv2.resize(b[...,:3],None,fx=s,fy=s,interpolation=3);S=cv2.SIFT_create(12000)
ka,da=S.detectAndCompute(cv2.cvtColor(a,6),None);kb,db=S.detectAndCompute(cv2.cvtColor(bs,6),cv2.resize(al,(bs.shape[1],bs.shape[0])))
m=[x for x,y in cv2.BFMatcher().knnMatch(da,db,k=2) if x.distance<.8*y.distance]
pa=np.float32([ka[x.queryIdx].pt for x in m]);pb=np.float32([kb[x.trainIdx].pt for x in m])/s
H,i=cv2.findHomography(pb,pa,cv2.RANSAC,28);i=i.ravel()>0;pa,pb=pa[i],pb[i]
h0=lambda p:cv2.perspectiveTransform(np.float32(p)[None],H)[0]
r=pa-h0(pb);T=cKDTree(pb);ok=np.array([np.linalg.norm(r[j]-np.median(r[T.query(pb[j],9)[1]],0))<5 for j in range(len(pb))])
pb,r=pb[ok],r[ok];_,u=np.unique(np.round(pb/12),axis=0,return_index=True);pb,r=pb[u],r[u];print('điểm khớp',len(pb))
k=F(pb/1000,r,kernel='thin_plate_spline',smoothing=.02,neighbors=80)
n=len(pb);t=np.arange(n)%5==0;q=F(pb[~t]/1000,r[~t],kernel='thin_plate_spline',smoothing=.02,neighbors=80)(pb[t]/1000)-r[t]
e=np.linalg.norm(q,axis=1)*1.45/3;print('lệch thử (m): giữa',np.median(e).round(2),'90%',np.percentile(e,90).round(2))
g=30;gx,gy=np.meshgrid(np.arange(0,w+g,g),np.arange(0,h+g,g));P=np.c_[gx.ravel(),gy.ravel()].astype(np.float32);M=(h0(P)+k(P/1000)).astype(np.float32).reshape(gx.shape+(2,))
U,V=np.meshgrid(np.arange(w,dtype=np.float32)/g,np.arange(h,dtype=np.float32)/g)
o=cv2.remap(a,cv2.remap(M[...,0],U,V,1),cv2.remap(M[...,1],U,V,1),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
o=np.dstack([o,al]);cv2.imwrite(D+'nen-tmb.webp',o,[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite(D+'nen-tmb-nho.webp',cv2.resize(o,(1236,1824),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,78])
# mép: bỏ nền giấy trắng lọt vào trong ranh (vùng gần trắng nối với phần ngoài)
gt=((o[...,:3].min(2)>236)&(al>0)).astype(np.uint8);ng=(al==0).astype(np.uint8);q=cv2.connectedComponents(((gt|ng)>0).astype(np.uint8))[1];ngoai=np.unique(q[ng>0]);x=(np.isin(q,ngoai)&(gt>0)).astype(np.uint8)
x=cv2.dilate(cv2.morphologyEx(x,cv2.MORPH_OPEN,np.ones((3,3))),np.ones((5,5)));o[...,3]=np.where(x>0,0,al);print('bỏ viền trắng',int(x.sum()))
cv2.imwrite(D+'nen-tmb.webp',o,[cv2.IMWRITE_WEBP_QUALITY,88]);cv2.imwrite(D+'nen-tmb-nho.webp',cv2.resize(o,(1236,1824),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,78])
