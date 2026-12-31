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
# Ô nhãn có 2 cặp diện tích (dòng A, B chia theo tầng, data_info.AB): tạo thêm nNNNa.webp (chỉ còn dòng A) và nNNNb.webp
# (chỉ còn dòng B) để mỗi tầng chỉ hiện đúng diện tích của tầng đó. Vẫn chỉ dời, cắt nguyên điểm ảnh bản vẽ, không gõ lại số.
# Ô nhãn = dải vàng mã căn, dòng loại căn, rồi bảng 4 dòng (A: Tim, TT; B: Tim, TT). Nhãn nằm phía trên khối nhà thì dồn
# xuống (đường gióng ở đáy nhãn), còn lại dồn lên.
def giong(g,x0,x1,y0,t,mi,b):
    # Đường gióng (nét mảnh nối ô nhãn với căn) bám vào cạnh nào của ô nhãn: bám đáy, hoặc bám cạnh bên ở nửa dưới thì
    # dồn nhãn xuống (True) để nhãn thu gọn vẫn liền đường gióng; còn lại dồn lên.
    manh=lambda v: 1<=int((v<228).sum())<=4
    if manh(g[b+3:b+7,x0+3:x1-2].min(axis=0)): return True
    if manh(g[max(0,y0-6):y0-2,x0+3:x1-2].min(axis=0)): return False
    H=(t-y0+1)+(mi-t)
    for c in (g[y0+2:b-1,max(0,x0-8):x0-3].min(axis=1), g[y0+2:b-1,x1+4:x1+9].min(axis=1)):
        r=np.where(c<228)[0]
        if 1<=len(r)<=4: return bool(y0+2+r.mean()>y0+H)
    return False
def o_ab(rgb,m):
    # trả về (ô có 2 cặp diện tích, ô chỉ in một cặp: diện tích như nhau ở mọi tầng, số ô không đọc được khung)
    h,w=m.shape; s=w/1600
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV); g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY)
    y=((hsv[...,0]>=18)&(hsv[...,0]<=32)&(hsv[...,1]>130)&(hsv[...,2]>190)).astype(np.uint8)
    y=cv2.morphologyEx(y,cv2.MORPH_CLOSE,np.ones((3,int(9*s)|1),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(y,8)
    kc=cv2.distanceTransform((1-m).astype(np.uint8),cv2.DIST_L2,3); o=[]; mot=[]; hong=0
    for i in range(1,n):
        x,yy,bw,bh,a=st[i]
        if not(35*s<=bw<=110*s and 7*s<=bh<=18*s) or kc[yy,x]>(XA+60)*s: continue
        x0,x1=x-1,x+bw; gr=[]
        for r in range(yy+bh,min(h-1,yy+bh+int(75*s))):
            if g[r:r+3,max(0,x0-1):x0+3].min(axis=1).min()>225 and g[r:r+3,x1-2:x1+2].min(axis=1).min()>225: break      # hết viền trái, phải: ra khỏi ô nhãn
            if (g[r,x0+2:x1-1]<228).mean()>0.93:
                if gr and r-gr[-1][1]<=1: gr[-1][1]=r
                else: gr.append([r,r])
        y0=yy-1; d=[gr[j+1][1]-gr[j][1] for j in range(len(gr)-1)]
        if len(gr)==3 and abs(d[1]-2*d[0])<=3: mot.append(dict(x0=x0,x1=x1,y0=y0,b=gr[-1][1])); continue
        if len(gr)<5 or max(d[-4:])-min(d[-4:])>2 or not 8*s<=d[-1]<=15*s: hong+=1; mot.append(dict(x0=x0,x1=x1,y0=y0,b=(gr[-1][1] if gr else yy+bh))); continue
        L=gr[-5:]; t,mi,b=L[0][1],L[2][1],L[4][1]
        o.append(dict(x0=x0,x1=x1,y0=y0,t=t,m=mi,b=b,duoi=giong(g,x0,x1,y0,t,mi,b)))
    return o,mot,hong
def cat_ab(rgb,al,m,ob,mot,ds,giu):
    # giu = 0: giữ dòng A, 1: giữ dòng B. Vùng trắng quanh ô nhãn cũ bỏ đi, chỉ giữ ô nhãn mới, đường gióng và khối nhà.
    R=rgb.copy(); A=al.copy(); xoa=np.zeros(al.shape,bool); con=np.zeros(al.shape,bool); cu=np.zeros(al.shape,bool); P=3
    for o in ob:
        x0,x1,y0,t,mi,b=o['x0']-2,o['x1']+3,o['y0']-1,o['t'],o['m'],o['b']
        dau=rgb[y0:t+1,x0:x1].copy(); than=(rgb[t+1:mi+1,x0:x1] if giu==0 else rgb[mi+1:b+1,x0:x1]).copy()
        moi=np.vstack([dau,than]); H=len(moi); y1=b+1-H if o['duoi'] else y0
        R[y0-1:b+3,x0:x1]=255; R[y1:y1+H,x0:x1]=moi; con[y1-1:y1+H+2,x0:x1]=True; cu[y0-2:b+4,x0-2:x1+2]=True
        xoa[max(0,y0-P):b+1+P,max(0,x0-P):x1+P]=True
        for x,y,bw,bh in ds:      # khung trắng cũ: bỏ dải hàng để trống sau khi dồn nhãn
            if x<x1 and x+bw>x0 and y<=b and y+bh>y0:
                ya,yb=(min(y,y0)-P,y1-1) if o['duoi'] else (y1+H+1,max(y+bh,b+1)+P)
                xoa[max(0,ya):yb,max(0,x-P):x+bw+P]=True
    for o in mot: con[o['y0']-2:o['b']+3,o['x0']-2:o['x1']+3]=True
    g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY); muc=(g<232)&~cu      # đường gióng, chữ khác nằm chung khung
    nha=cv2.dilate(m,np.ones((7,7),np.uint8))>0
    A[xoa&~con&~muc&~nha]=0; A[cu&~con]=0; A[con]=255      # ô nhãn sát khối nhà trước đây bị khuyết mép: cho hiện đủ
    return R,A
if __name__=='__main__':
    OP=json.load(open(os.path.join(G,'op-san.json'),encoding='utf8'))
    from data_info import AB
    ks=sorted({g['a'][3:7] for t in OP.values() for g in t['g']})
    if '--ab' in sys.argv: ks=[k for k in ks if k in {g['a'][3:7] for c,t in OP.items() if c in AB for g in t['g']}]   # chỉ làm lại ảnh của toà có dòng A, B
    xem=sys.argv[sys.argv.index('--xem')+1] if '--xem' in sys.argv else None
    kab={g['a'][3:7] for c,t in OP.items() if c in AB for g in t['g']}
    o=[]; kq={}
    for k in ks:
        rgb,al,ds=nhan(k); kq[k]=len(ds)
        Image.fromarray(np.dstack([rgb,al])).save(MB+'mb/n'+k[1:]+'.webp',quality=88,method=6,exact=False)
        if k in kab:
            ob,mot,hong=o_ab(rgb,mat(k)); print(k,'ô nhãn 2 cặp diện tích:',len(ob),'· ô một cặp:',len(mot)-hong,'· không đọc được khung:',hong,'· dồn xuống:',sum(x['duoi'] for x in ob))
            for i,c in enumerate('ab'):
                R,A=cat_ab(rgb,al,mat(k),ob,mot,ds,i)
                Image.fromarray(np.dstack([R,A])).save(MB+'mb/n'+k[1:]+c+'.webp',quality=88,method=6,exact=False)
        if xem:
            v=np.full_like(rgb,(140,165,140)); v[al>0]=rgb[al>0]; W=700; v=cv2.resize(v,(W,int(W*v.shape[0]/v.shape[1])),interpolation=cv2.INTER_AREA)[:525]
            t=np.full((525,W,3),(140,165,140),np.uint8); t[:v.shape[0]]=v; cv2.putText(t,'%s %d'%(k,len(ds)),(6,24),0,.8,(255,0,0),2); o.append(t)
    if xem:
        os.makedirs(xem,exist_ok=True)
        for j in range(0,len(o),9):
            b=o[j:j+9]+[np.full((525,700,3),255,np.uint8)]*(-len(o[j:j+9])%3)
            cv2.imwrite('%s/n%02d.jpg'%(xem,j//9),cv2.cvtColor(np.vstack([np.hstack(b[i:i+3]) for i in range(0,len(b),3)]),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_JPEG_QUALITY,78])
    print(len(ks),'ảnh; số ô nhãn:',' '.join('%s:%d'%x for x in kq.items()))
