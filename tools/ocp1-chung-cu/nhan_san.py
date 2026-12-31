# Ảnh ốp sàn có nhãn căn: từ ảnh mặt bằng mb/mNNN.webp tạo mb/nNNN.webp nền trong suốt, giữ khối nhà và các ô nhãn
# chủ đầu tư in quanh bản vẽ (mã căn, loại căn, DT tim tường, DT thông thuỷ), để khi ốp lên sàn 3D vẫn đọc được đúng số in.
# KHÔNG gõ lại, không nhận dạng chữ: chỉ cắt nguyên điểm ảnh của bản vẽ. Chạy sau op_san.py, trước dung.py:
#   python3 tools/ocp1-chung-cu/nhan_san.py [--xem <thư mục>]
import sys, os, json, cv2, numpy as np
from PIL import Image
G=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,G)
from op_san import doc, mat, MB
XA=130      # ô nhãn cách mép nhà xa nhất (điểm ảnh ở ảnh rộng 1600)
BO={}       # ảnh: [(x0,y0,x1,y1) theo tỉ lệ ảnh] vùng không lấy (tiêu đề, logo, bảng chú thích)
def nhan(k):
    rgb=doc(k); m=mat(k); h,w=m.shape; s=w/1600
    g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY); hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV)
    ink=((g<225)|(hsv[...,1]>40)).astype(np.uint8)
    nha=cv2.dilate(m,np.ones((7,7),np.uint8)); ink[nha>0]=0
    for x0,y0,x1,y1 in BO.get(k,[]): ink[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]=0
    cl=cv2.morphologyEx(ink,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_RECT,(int(9*s)|1,int(13*s)|1)))
    n,lab,st,_=cv2.connectedComponentsWithStats(cl,8)
    kc=cv2.distanceTransform((1-m).astype(np.uint8),cv2.DIST_L2,3)
    al=nha.copy()*255; ds=[]
    for i in range(1,n):
        x,y,bw,bh,a=st[i]
        if not (16*s<=bw<=250*s and 9*s<=bh<=150*s): continue
        if x<=2 or y<=2 or x+bw>=w-2 or y+bh>=h-2: continue
        if kc[y:y+bh,x:x+bw].min()>XA*s: continue
        o=rgb[y:y+bh,x:x+bw]
        if (cv2.cvtColor(o,cv2.COLOR_RGB2GRAY)>200).mean()<0.4 and bw*bh>3000*s*s: continue   # khối đặc lớn: tiêu đề nền sẫm, logo, ảnh
        ds.append((int(x),int(y),int(bw),int(bh))); p=3
        al[max(0,y-p):y+bh+p,max(0,x-p):x+bw+p]=255
    return rgb,al,ds
if __name__=='__main__':
    OP=json.load(open(os.path.join(G,'op-san.json'),encoding='utf8'))
    ks=sorted({g['a'][3:7] for t in OP.values() for g in t['g']}); xem=sys.argv[sys.argv.index('--xem')+1] if '--xem' in sys.argv else None
    o=[]; kq={}
    for k in ks:
        rgb,al,ds=nhan(k); kq[k]=len(ds)
        Image.fromarray(np.dstack([rgb,al])).save(MB+'mb/n'+k[1:]+'.webp',quality=88,method=6,exact=False)
        if xem:
            v=np.full_like(rgb,(140,165,140)); v[al>0]=rgb[al>0]; W=700; v=cv2.resize(v,(W,int(W*v.shape[0]/v.shape[1])),interpolation=cv2.INTER_AREA)[:525]
            t=np.full((525,W,3),(140,165,140),np.uint8); t[:v.shape[0]]=v; cv2.putText(t,'%s %d'%(k,len(ds)),(6,24),0,.8,(255,0,0),2); o.append(t)
    if xem:
        os.makedirs(xem,exist_ok=True)
        for j in range(0,len(o),9):
            b=o[j:j+9]+[np.full((525,700,3),255,np.uint8)]*(-len(o[j:j+9])%3)
            cv2.imwrite('%s/n%02d.jpg'%(xem,j//9),cv2.cvtColor(np.vstack([np.hstack(b[i:i+3]) for i in range(0,len(b),3)]),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_JPEG_QUALITY,78])
    print(len(ks),'ảnh; số ô nhãn:',' '.join('%s:%d'%x for x in kq.items()))
