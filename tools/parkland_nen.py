"""Ảnh nền tổng mặt bằng The Parkland (du-an/The-Parkland/nen-phoi-canh.webp): xoá vòng tên tòa P1, P2, P3, P5 và chữ trên hồ của phối cảnh V12 bằng ảnh nền sạch trong PDF Spring Garden (im-*).
Chạy trong thư mục có im-*.jpg (pdfimages), sửa đường dẫn ảnh V12; kết quả clean.png xuất webp q80."""
import cv2,numpy as np,glob
big=cv2.imread('/mnt/user-data/uploads/Desktop/Imperia Ocean City/Phoi canh/251201_MIK_OCEAN PARK_V12-9toa.jpg')
S=3600/5000; b=cv2.resize(big,(3600,3000),interpolation=cv2.INTER_AREA); cv2.imwrite('b36.png',b)
c=max((cv2.imread(f) for f in glob.glob('im-*') if cv2.imread(f) is not None),key=lambda a:a.size); print(c.shape)
roi=b[0:800,2050:2900]
o=cv2.SIFT_create(9000); k1,d1=o.detectAndCompute(cv2.cvtColor(c,6),None);k2,d2=o.detectAndCompute(cv2.cvtColor(roi,6),None)
m=[x for x,y in cv2.BFMatcher().knnMatch(d1,d2,k=2) if x.distance<.72*y.distance]
P=np.float32([k1[x.queryIdx].pt for x in m]);Q=np.float32([k2[x.trainIdx].pt for x in m])+[2050,0]
H,ma=cv2.findHomography(P,Q,cv2.RANSAC,3);print(len(m),ma.sum(),H)
w=cv2.warpPerspective(c,H,(3600,3000)); mk=cv2.warpPerspective(np.full(c.shape[:2],255,np.uint8),H,(3600,3000)); mk=cv2.erode(mk,np.ones((9,9)))
C=np.zeros(mk.shape,np.uint8)
for x,y in[(1092,44),(893,138),(1116,215),(893,287)]: cv2.circle(C,(int(x*2.4),int(y*2.4)),84,255,-1)
C=cv2.bitwise_and(C,mk)
# khop mau
for ch in range(3):
  r=cv2.bitwise_and(cv2.dilate(C,np.ones((61,61))),cv2.bitwise_not(cv2.dilate(C,np.ones((9,9)))));r=cv2.bitwise_and(r,mk)
  A=w[...,ch][r>0].astype(float);B=b[...,ch][r>0].astype(float); w[...,ch]=np.clip((w[...,ch]-A.mean())*B.std()/A.std()+B.mean(),0,255)
f=cv2.GaussianBlur(C,(0,0),5).astype(float)[...,None]/255; f=np.where(C[...,None]>0,np.maximum(f,.0),f)
C2=cv2.GaussianBlur(cv2.dilate(C,np.ones((9,9))),(0,0),3).astype(float)[...,None]/255*(mk[...,None]>0)
out=(b*(1-C2)+w*C2).astype(np.uint8); 
# xoa chu "CONG VIEN TRUNG TAM 3.6HA" tren ho
x0,y0,x1,y1=[int(v*2.4) for v in(700,680,788,746)]; t=out[y0:y1,x0:x1]; mm=(t.min(2)>120).astype(np.uint8)*255; mm=cv2.dilate(mm,np.ones((9,9))); out[y0:y1,x0:x1]=cv2.inpaint(t,mm,7,cv2.INPAINT_TELEA)
cv2.imwrite('clean.png',out); cv2.imwrite('chk.jpg',out[0:1300,1380:2960])
