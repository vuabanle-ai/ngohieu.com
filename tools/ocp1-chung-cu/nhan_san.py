# Ảnh ốp sàn có nhãn căn: từ bản vẽ mặt bằng tạo mb/nNNN.webp nền trong suốt, giữ khối nhà và các ô nhãn chủ đầu tư in quanh
# bản vẽ (mã căn, loại căn, DT tim tường, DT thông thuỷ), để khi ốp lên sàn 3D vẫn đọc được đúng số in.
# KHÔNG gõ lại, không nhận dạng chữ: chỉ cắt nguyên điểm ảnh của bản vẽ. Chạy sau op_san.py, trước dung.py:
#   python3 tools/ocp1-chung-cu/nhan_san.py [--ab] [--chi m088,m019] [--xem <thư mục>]
# Từ 02/01/2027 (anh Hiếu báo "thông số mờ"): làm trên ảnh NÉT NHẤT của bản vẽ, mb/hNNN.webp = bản gốc cỡ đủ của trang nguồn
# (2.000 – 3.000 px); mb/mNNN.webp (1.600 px, nhiều ảnh trước đây lấy từ ảnh thu nhỏ rồi phóng lại) chỉ còn dùng để khớp vị trí
# toà (op_san.py) và làm ảnh nhỏ trong bảng thông tin. Ảnh nào trang nguồn không có bản lớn hơn thì dùng chính mNNN.
# Mặt nạ khối nhà lấy bản sạch op_san.mat_sach (không dính ô nhãn), phóng theo cỡ ảnh nét.
import sys, os, json, cv2, numpy as np
from PIL import Image
G=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,G)
from op_san import doc, mat_sach, MB
XA=130      # ô nhãn cách mép nhà xa nhất (điểm ảnh ở ảnh rộng 1600)
# ảnh: [(x0,y0,x1,y1) theo tỉ lệ ảnh] vùng không lấy: bảng chú thích màu của Masteri Waterfront, ô KEY PLAN của Zurich nằm sát khối nhà
BO={**{k:[(.87,.62,.96,.9)] for k in ('m035','m039','m069','m083','m087','m088')},**{k:[(.83,.78,1,1)] for k in ('m019','m063','m082')}}
def anh(k):
    f=MB+'mb/h'+k[1:]+'.webp'
    return np.array(Image.open(f).convert('RGB')) if os.path.exists(f) else doc(k)
def khung(k):
    """ảnh nét, mặt nạ khối nhà cỡ ảnh nét, f = cỡ ảnh nét / cỡ mNNN, s = hệ số cỡ chữ (1 ở ảnh mNNN rộng 1600)"""
    rgb=anh(k); m0=mat_sach(k); h,w=rgb.shape[:2]; f=w/m0.shape[1]
    m=(cv2.resize(m0*255,(w,h),interpolation=cv2.INTER_LINEAR)>127).astype(np.uint8) if f!=1 else m0
    return rgb,m,f,m0.shape[1]/1600*f
def tieu_de(g,s):
    # khối chữ to nét đậm (tiêu đề "MẶT BẰNG ĐIỂN HÌNH", tên toà): có chữ cao hơn hẳn chữ trong ô nhãn và nét dày; dải màu, khung ô nhãn thì không
    d=(g<120).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(d,8)
    if n<2: return False
    dt=cv2.distanceTransform(d,cv2.DIST_L2,3); to=0
    for i in range(1,n):
        x,y,bw,bh,a=st[i]
        if bh<=15*s or bw/bh>=3 or dt[lab==i].max()<1.6*s: continue
        fill=a/(bw*bh)
        if .2<fill<.85 or (fill>=.85 and bw/bh<.5): to+=1
    return to>=2
def nhan(k):
    rgb,m,f,s=khung(k); h,w=m.shape
    g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY); hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV)
    ink=((g<225)|(hsv[...,1]>40)).astype(np.uint8); kn=int(7*f)|1
    nha=cv2.dilate(m,np.ones((kn,kn),np.uint8)); ink[nha>0]=0
    for x0,y0,x1,y1 in BO.get(k,[]): ink[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]=0
    cl=cv2.morphologyEx(ink,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_RECT,(int(9*s)|1,int(13*s)|1)))
    n,lab,st,_=cv2.connectedComponentsWithStats(cl,8)
    kc=cv2.distanceTransform((1-m).astype(np.uint8),cv2.DIST_L2,3)
    al=nha.copy()*255; ds=[]; p=int(round(3*f))
    for i in range(1,n):
        x,y,bw,bh,a=st[i]
        if not (16*s<=bw<=250*s and 9*s<=bh<=240*s): continue      # cao tới 240: mấy ô nhãn xếp chồng sát nhau dính thành một mảng
        if x<=2 or y<=2 or x+bw>=w-2 or y+bh>=h-2: continue
        if kc[y:y+bh,x:x+bw].min()>XA*s: continue
        if (g[y:y+bh,x:x+bw]>200).mean()<0.4 and bw*bh>3000*s*s: continue   # khối đặc lớn: tiêu đề nền sẫm, logo, ảnh
        if tieu_de(g[y:y+bh,x:x+bw],s): continue
        if (g[y:y+bh,x:x+bw]<140).mean()<.004: continue      # không có nét chữ sẫm nào: chữ chìm nhạt màu của nền bản vẽ
        ds.append((int(x),int(y),int(bw),int(bh)))
        al[max(0,y-p):y+bh+p,max(0,x-p):x+bw+p]=255
    return rgb,al,ds,m,f,s
# Ô nhãn có 2 cặp diện tích (dòng A, B chia theo tầng, data_info.AB): tạo thêm nNNNa.webp (chỉ còn dòng A) và nNNNb.webp
# (chỉ còn dòng B) để mỗi tầng chỉ hiện đúng diện tích của tầng đó. Vẫn chỉ dời, cắt nguyên điểm ảnh bản vẽ, không gõ lại số.
# Ô nhãn = dải màu in mã căn (vàng ở Sapphire 1, xanh ở Sapphire 2), dòng loại căn, rồi bảng diện tích. Bảng 4 dòng (A: Tim, TT;
# B: Tim, TT) là hai cặp; bảng 2 dòng (cột trái ghi cả A và B) là một cặp dùng cho mọi tầng, giữ nguyên.
# Đường kẻ ngang của bảng: kẻ suốt bề ngang ô (dưới dòng loại căn, giữa A và B, đáy) hoặc chỉ kẻ ở cột số (giữa Tim và TT).
def giong(g,X0,X1,Y0,b,H,s):
    # Đường gióng (nét mảnh nối ô nhãn với căn) bám vào cạnh nào của ô nhãn: bám đáy, hoặc bám cạnh bên ở phần dưới thì dồn nhãn
    # xuống (True) để nhãn thu gọn vẫn liền đường gióng; còn lại dồn lên.
    d=int(2*s)+2; e=int(4*s)+4; mx=max(4,int(5*s))
    manh=lambda v: 1<=int((v<215).sum())<=mx
    if manh(g[b+d:b+e,X0+d:X1-d].min(axis=0)): return True
    if manh(g[max(0,Y0-e):Y0-d,X0+d:X1-d].min(axis=0)): return False
    for c in (g[Y0+d:b-d,max(0,X0-e):X0-d].min(axis=1), g[Y0+d:b-d,X1+d+1:X1+e+1].min(axis=1)):
        r=np.where(c<215)[0]
        if 1<=len(r)<=mx: return bool(Y0+d+r.mean()>Y0+H)
    return False
def o_ab(rgb,m,s):
    """trả về (ô có 2 cặp diện tích, ô chỉ in một cặp, số ô không đọc được khung)"""
    h,w=m.shape; hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV); g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY)
    y=((hsv[...,1]>90)&(hsv[...,2]>140)).astype(np.uint8)
    y=cv2.morphologyEx(y,cv2.MORPH_CLOSE,np.ones((3,int(9*s)|1),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(y,8)
    kc=cv2.distanceTransform((1-m).astype(np.uint8),cv2.DIST_L2,3); o=[]; mot=[]; hong=0; e=int(2*s)+1
    for i in range(1,n):
        x,yy,bw,bh,a=st[i]
        if not(30*s<=bw<=130*s and 6*s<=bh<=20*s) or a<.7*bw*bh or kc[yy,x]>(XA+60)*s or m[yy+bh//2,x+bw//2]: continue
        x0,x1=x-1,x+bw; xa,xb=x0+int(3*s)+2,x1-int(3*s)-1; xr=x0+int(.32*bw); L=[]; trang=0
        for r in range(yy+bh,min(h-2,yy+bh+int(100*s))):
            if g[r,max(0,x0-e-1):x0+e+1].min()>215 and g[r,x1-e:x1+e+2].min()>215:      # hết viền trái, phải: ra khỏi ô nhãn
                trang+=1
                if trang>max(1,int(1.5*s)): break
                continue
            trang=0; fu=(g[r,xa:xb]<225).mean()>.9; pa=(g[r,xr:xb]<225).mean()>.9
            if fu or pa:
                if L and r-L[-1][1]<=1: L[-1][1]=r
                else: L.append([r,r])
        if L and L[0][0]<=yy+bh+e: L=L[1:]                 # nét ngay dưới dải màu
        d=[L[j+1][1]-L[j][1] for j in range(len(L)-1)]; deu=lambda v: len(v)>0 and max(v)-min(v)<=max(2,.28*np.mean(v)) and 6*s<=np.mean(v)<=17*s
        # khung ngoài của ô nhãn
        b=L[-1][1] if L else yy+bh; X0,X1,Y0=x0,x1,yy
        if L:      # bề ngang ô nhãn = chiều dài nét đáy (dải màu chuyển sắc nhạt dần về một đầu nên không lấy theo dải màu)
            day=g[L[-1][0]:b+1].min(axis=0)<225
            def di(c,buoc):
                hut=0
                while 0<c+buoc<w-1 and hut<=2:
                    c+=buoc; hut=0 if day[c] else hut+1
                return c-buoc*hut
            X0,X1=di(x0+e+1,-1),di(x1-e-1,1)
            if X1-X0>2.2*bw: X0,X1=x0,x1
        else:
            for c in range(x0,max(0,x0-int(4*s)-3),-1):
                if (g[yy+bh:b+1,c]<200).mean()>.5: X0=c
            for c in range(x1,min(w-1,x1+int(4*s)+3)):
                if (g[yy+bh:b+1,c]<200).mean()>.5: X1=c
        for r in range(yy,max(0,yy-int(3*s)-3),-1):
            if (g[r,X0:X1+1]<225).mean()>.5: Y0=r
        if len(L) in (5,6) and deu(d[-4:]):
            t,mi=L[-5][1],L[-3][1]; H=(t-Y0+1)+(mi-t)
            o.append(dict(X0=X0,X1=X1,Y0=Y0,t=t,m=mi,b=b,duoi=giong(g,X0,X1,Y0,b,H,s)))
        elif len(L) in (3,4) and deu(d[-2:]): mot.append(dict(X0=X0,X1=X1,Y0=Y0,b=b))
        else: hong+=1; mot.append(dict(X0=X0,X1=X1,Y0=Y0,b=b))
    return o,mot,hong
def cat_ab(rgb,al,m,ob,mot,ds,giu,f):
    # giu = 0: giữ dòng A, 1: giữ dòng B. Vùng trắng quanh ô nhãn cũ bỏ đi, chỉ giữ ô nhãn mới, đường gióng và khối nhà.
    R=rgb.copy(); A=al.copy(); xoa=np.zeros(al.shape,bool); con=np.zeros(al.shape,bool); cu=np.zeros(al.shape,bool); P=int(round(3*f))
    for o in ob:
        X0,X1,Y0,t,mi,b=o['X0'],o['X1'],o['Y0'],o['t'],o['m'],o['b']
        dau=rgb[Y0:t+1,X0:X1+1].copy(); than=(rgb[t+1:mi+1,X0:X1+1] if giu==0 else rgb[mi+1:b+1,X0:X1+1]).copy()
        moi=np.vstack([dau,than]); H=len(moi); y1=b+1-H if o['duoi'] else Y0
        R[Y0-1:b+2,X0-1:X1+2]=255; R[y1:y1+H,X0:X1+1]=moi; con[y1-1:y1+H+1,X0-1:X1+2]=True; cu[Y0-2:b+3,X0-2:X1+3]=True
        xoa[max(0,Y0-P):b+1+P,max(0,X0-P):X1+1+P]=True
        for x,y,bw,bh in ds:      # khung trắng cũ: bỏ dải hàng để trống sau khi dồn nhãn
            if x<=X1 and x+bw>X0 and y<=b and y+bh>Y0:
                ya,yb=(min(y,Y0)-P,y1-1) if o['duoi'] else (y1+H+1,max(y+bh,b+1)+P)
                xoa[max(0,ya):yb,max(0,x-P):x+bw+P]=True
    for o in mot: con[o['Y0']-1:o['b']+2,o['X0']-1:o['X1']+2]=True
    g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY); muc=(g<232)&~cu      # đường gióng, chữ khác nằm chung khung
    kn=int(7*f)|1; nha=cv2.dilate(m,np.ones((kn,kn),np.uint8))>0
    A[xoa&~con&~muc&~nha]=0; A[cu&~con]=0; A[con]=255      # ô nhãn sát khối nhà trước đây bị khuyết mép: cho hiện đủ
    return R,A
def luu(rgb,al,ten): Image.fromarray(np.dstack([rgb,al])).save(MB+'mb/'+ten+'.webp',quality=84,method=6,exact=False)
if __name__=='__main__':
    OP=json.load(open(os.path.join(G,'op-san.json'),encoding='utf8'))
    from data_info import AB
    ks=sorted({g['a'][3:7] for t in OP.values() for g in t['g']})
    kab={g['a'][3:7]:c for c,t in OP.items() if c in AB for g in t['g']}
    if '--ab' in sys.argv: ks=[k for k in ks if k in kab]   # chỉ làm lại ảnh của toà có dòng A, B
    if '--chi' in sys.argv: ks=[k for k in ks if k in sys.argv[sys.argv.index('--chi')+1].split(',')]   # chỉ làm lại mấy ảnh: --chi m088,m019
    xem=sys.argv[sys.argv.index('--xem')+1] if '--xem' in sys.argv else None
    fj=os.path.join(G,'nhan-san.json'); KQ=json.load(open(fj)) if os.path.exists(fj) else {}
    o=[]
    for k in ks:
        rgb,al,ds,m,f,s=nhan(k); KQ[k]=dict(w=rgb.shape[1],h=rgb.shape[0],o=len(ds)); luu(rgb,al,'n'+k[1:])
        ob,mot,hong=o_ab(rgb,m,s)
        if k in kab:
            print(k,kab[k],'ô nhãn 2 cặp diện tích:',len(ob),'· ô một cặp:',len(mot)-hong,'· không đọc được khung:',hong,'· dồn xuống:',sum(x['duoi'] for x in ob),flush=True)
            KQ[k].update(ab=len(ob),mot=len(mot))
            for i,c in enumerate('ab'):
                R,A=cat_ab(rgb,al,m,ob,mot,ds,i,f); luu(R,A,'n'+k[1:]+c)
        elif ob: print(k,'CÓ',len(ob),'ô nhãn 2 cặp diện tích nhưng toà chưa khai trong data_info.AB: đọc chú thích trên bản vẽ rồi khai',flush=True)
        if xem:
            v=np.full_like(rgb,(140,165,140)); v[al>0]=rgb[al>0]; W=900; v=cv2.resize(v,(W,int(W*v.shape[0]/v.shape[1])),interpolation=cv2.INTER_AREA)[:675]
            t=np.full((675,W,3),(140,165,140),np.uint8); t[:v.shape[0]]=v; cv2.putText(t,'%s %d'%(k,len(ds)),(6,24),0,.8,(255,0,0),2); o.append(t)
    json.dump(KQ,open(fj,'w'),separators=(',',':'),sort_keys=True)
    if xem:
        os.makedirs(xem,exist_ok=True)
        for j in range(0,len(o),4):
            b=o[j:j+4]+[np.full((675,900,3),255,np.uint8)]*(-len(o[j:j+4])%2)
            cv2.imwrite('%s/n%02d.jpg'%(xem,j//4),cv2.cvtColor(np.vstack([np.hstack(b[i:i+2]) for i in range(0,len(b),2)]),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_JPEG_QUALITY,80])
    print(len(ks),'ảnh; số ô nhãn:',' '.join('%s:%d'%(k,KQ[k]['o']) for k in ks))
