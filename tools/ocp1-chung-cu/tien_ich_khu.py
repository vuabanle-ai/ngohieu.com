# Ghép mặt bằng tiện ích từng phân khu lên nền sa bàn (2D và 3D): đặt ảnh "mặt bằng tổng thể khu" (mb/mNNN.webp) vào đúng chỗ
# trên bản đồ, nắn về hướng Bắc, cắt quanh các toà của khu, ghi du-an/…/chung-cu/khu/<khu>.webp + tien-ich-khu.json.
# Cách đặt: điểm khớp ban đầu = tâm từng toà chấm tay trên ảnh (DIEM) hoặc khớp SIFT với tổng mặt bằng tmb.webp (SIFT),
# rồi tinh chỉnh cho viền toà OpenStreetMap trùng nét vẽ toà trên ảnh. Chạy SAU dung.py (đọc hình toà từ trang đã dựng), rồi chạy lại dung.py:
#   python3 tools/ocp1-chung-cu/tien_ich_khu.py [--xem <thư mục>]
# 01/01/2027 (anh Hiếu: "một số toà bị lệch chân toà và chưa có ảnh tiện ích"):
#  - NẮN RIÊNG QUANH TỪNG TOÀ để mặt bằng in trên ảnh nằm ngay dưới chân khối 3D (xem chú thích trong main): ảnh tiện ích phần lớn là phối cảnh nhìn
#    từ trên, mặt bằng căn vẽ ở đỉnh toà nên lệch chân toà 5 – 15 m. Toà dò tự động sai thì chốt tay ở CHOT sau khi soi ảnh --xem.
#  - Masteri Lakeside: bảng chú thích giữa lô thay bằng nền cỏ của chính ảnh (hết lỗ trống giữa 3 toà). Lumière: dùng tổng mặt bằng cả dự án của trang Lumière.
#  - Chỉ làm lại vài khu: --khu lake,sen (giữ số liệu khu khác). Đổi ảnh thì tăng PB (?v=).
# Chưa ghép: London (ảnh mặt bằng phân khu in chìm tên đơn vị phân phối khắp ảnh, không dùng; đã tìm lại 01/01/2027 vẫn chưa có ảnh sạch của chủ đầu tư),
# The Senique Premier (chủ đầu tư mới có mặt bằng tiện ích Senique 1, 2).
# The Senique, Lumière Orient Pearl: ảnh chỉ có 2 toà nên chỉ có 2 điểm khớp; hướng ảnh Senique chọn theo mũi tên Bắc và đường Đại Tây Dương nằm bên phải ảnh
# (như ảnh Masteri Lakeside lô bên cạnh), đã soi viền 2 toà trùng hình vẽ. Thử cách gán ngược: DAO_SEN=1.
import sys, os, re, json, math, cv2, numpy as np
G=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,G); RA=os.path.join(G,'..','..','du-an','vinhomes-ocean-park','chung-cu')+os.sep
DIEM={'bev':('m001',{'BE1':(497,765),'BE2':(824,775),'BE3':(865,910),'BE4':(888,1048)}),
 'pav':('m003',{'P3':(487,218),'P4':(803,302),'P2':(370,445),'P1':(663,515)}),
 'par':('m005',{'PR6':(840,466),'PR5':(586,774),'PR3':(441,1033),'PR2':(918,1067),'PR1':(1275,954)}),
 'zen':('m008',{'R1.02':(511,529),'R1.03':(798,624),'R1.01':(502,1027),'R1.05':(811,1020)}),
 'lake':('m137',{'L2':(470,600),'L1':(325,1010),'L3':(1060,830)}),
 'sen':('m085',{'Senique 1':(592,318),'Senique 2':(660,677)})}
# Lumière Orient Pearl (01/01/2027): dùng tổng mặt bằng cả dự án của trang Lumière (du-an/Lumiere-Orient-Pearl/nen-lumiere.webp, đủ Palma 1, 2,
# công viên giữa và lô Foresta), phép đặt lấy đúng như trang đó (7,4 điểm ảnh/mét quanh điểm 905, 695) rồi đổi sang trang này bằng chính phép
# khớp của can_3d.py (khung 2 toà Palma). Ảnh m004 cũ chỉ có 2 toà Palma nên Foresta 1, 2 để trống.
DIEM_CAN={
 # Masteri Lakeside: nhãn căn trên ảnh m137 (điểm ảnh gốc)
 'lake':{('L2','01'):(373.5,531.0), ('L2','08A'):(612.75,531.0), ('L2','25'):(236.25,583.5), ('L2','10'):(750.0,583.5), ('L2','24'):(234.0,637.5), ('L2','11'):(752.25,637.5), ('L2','20'):(402.75,637.5), ('L2','15'):(585.0,637.5), ('L2','19'):(441.0,583.5), ('L3','24'):(967.5,577.5), ('L3','25'):(1016.25,566.25), ('L3','20'):(1011.0,731.25), ('L3','01'):(1101.0,675.0), ('L3','08A'):(1164.0,896.25), ('L3','15'):(1059.75,897.75), ('L3','11'):(1102.5,1050.0), ('L3','10'):(1153.5,1035.0), ('L1','05A'):(315.0,870.0), ('L1','05'):(363.0,864.0), ('L1','09'):(363.0,1047.75), ('L1','17'):(267.75,1023.75), ('L1','01'):(315.0,984.0), ('L1','12A'):(267.75,1172.25), ('L1','12'):(316.5,1172.25)}}
if os.environ.get('DAO_SEN'): DIEM['sen']=('m085',{'Senique 2':(592,318),'Senique 1':(660,677)})   # thử cách gán ngược (ảnh chỉ có 2 toà)
SIFT={'s2':'m007','mw':'m138','zur':'m009','s1':'m006'}
# vùng ảnh được lấy (tỉ lệ ảnh x0,y0,x1,y1): bỏ tiêu đề, bảng chú thích, logo; DEM = cắt cách mép các toà của khu bao nhiêu mét
NGUON={'lum':os.path.join(RA,'..','..','Lumiere-Orient-Pearl','nen-lumiere.webp')}   # ảnh không nằm trong mb/
VUNG={'m001':(.25,.135,.925,.89),'m003':(0,.1,1,.62),'m005':(0,.04,1,.78),'m006':(0,0,1,.93),'m007':(.09,0,1,.9),'m008':(0,.02,1,.95),'m009':(.335,.03,1,.98),'m137':(0,.2,1,1),'m138':(0,.19,1,1),'m085':(0,.07,.82,.855),'lum':(.012,.03,.988,.97)}
BOVUNG={'m006':[(.06,.2,.13,.36)],'m007':[(0,.18,.09,.5)],'m008':[(.82,.58,.97,.80),(.52,.02,1,.2)],'m003':[(0,0,.2,.12),(.78,0,1,.2)]}
DEM={'sen':55,'lum':30,'bev':75,'pav':45,'par':60,'zen':45,'lake':45,'s1':60,'s2':60,'mw':55,'zur':55}
THEM={'lum':[[(395,300),(3510,300),(3510,1085),(395,1085)]],'bev':[[(700,215),(900,215),(900,610),(700,610)],[(920,440),(1065,440),(1065,610),(920,610)],[(590,1120),(740,1120),(740,1270),(590,1270)]]}   # Beverly: công viên bể bơi, công viên thể thao (điểm ảnh)
PB=3   # số bản ảnh khu (?v=): đổi ảnh thì tăng, máy chủ nhớ ảnh cũ tới 4 giờ
RES0=0.3; COMAX=1500; TIM=22   # TIM: dò độ dời riêng từng toà trong ±TIM mét
MAT_NA={'s1'}
CHOT={}   # độ dời chốt tay cho toà dò tự động sai (đã soi ảnh --xem): {'toà': (dx, dy)}   # m/điểm ảnh nhỏ nhất, cạnh dài nhất của ảnh ghi ra (điểm ảnh)
KHONG_CHINH=set()   # khu giữ nguyên điểm khớp ban đầu
CHI_DOI={'lake'}    # khu chỉ dời, không xoay, không đổi tỉ lệ khi tinh chỉnh (viền 3 toà Masteri Lakeside lấy từ bộ khối 3D, không phải OpenStreetMap)
def doc_trang():
    s=open(RA+'index.html',encoding='utf8').read(); return json.loads(re.search(r'const D=(\{.*?\});\n',s,re.S).group(1))
def tuongtu(A,B):   # phép đồng dạng (không lật) A -> B, bình phương tối thiểu
    A=np.asarray(A,float); B=np.asarray(B,float); ca=A.mean(0); cb=B.mean(0); a=A-ca; b=B-cb
    z=(a[:,0]-1j*a[:,1]); w=(b[:,0]+1j*b[:,1])   # ảnh y xuống, bản đồ y lên
    k=(np.conj(z)*w).sum()/(np.abs(z)**2).sum(); return k, ca, cb
def ap(k,ca,cb,P):
    P=np.asarray(P,float); z=(P[:,0]-ca[0])-1j*(P[:,1]-ca[1]); w=k*z; return np.c_[w.real+cb[0],w.imag+cb[1]]
def nguoc(k,ca,cb,Q):
    Q=np.asarray(Q,float); w=(Q[:,0]-cb[0])+1j*(Q[:,1]-cb[1]); z=w/k; return np.c_[z.real+ca[0],-z.imag+ca[1]]
def doc_anh(z,k):
    """ảnh nguồn của khu (BGR) + kênh trong suốt nếu có; Masteri Lakeside: bảng chú thích trắng in giữa lô đất (che mất bãi cỏ) thay bằng
    chính nền cỏ của ảnh, lấy ở dải cỏ ngay dưới bảng, lát đối xứng lên trên: không còn lỗ trống giữa 3 toà"""
    im=cv2.imread(NGUON.get(z) or RA+'mb/'+k+'.webp',cv2.IMREAD_UNCHANGED); a=None
    if im.shape[2]==4: a=im[...,3].copy(); im=np.ascontiguousarray(im[...,:3])
    if k=='m137':
        h,w=im.shape[:2]; g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); tr=(g>236).astype(np.uint8); tr[:int(.4*h)]=0; tr[:,:int(.2*w)]=0; tr[:,int(.62*w):]=0
        n,lab,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(tr,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)),8); b=1+int(np.argmax(st[1:,cv2.CC_STAT_AREA]))
        x0,y0,bw,bh=[int(v) for v in st[b,:4]]; assert bw>.2*w and bh>.25*h,(bw,bh)       # bảng chú thích: khối trắng lớn nhất giữa ảnh
        x0-=5; y0-=5; bw+=10; bh+=10; cao=0
        while cao<70:          # dải cỏ ngay dưới bảng: lấy tới khi hết màu cỏ (xanh sẫm)
            hang=cv2.cvtColor(im[y0+bh+4+cao:y0+bh+5+cao,x0:x0+bw],cv2.COLOR_BGR2HSV)[0]
            if not (((hang[:,0]>30)&(hang[:,0]<75)&(hang[:,2]<140)).mean()>.9): break
            cao+=1
        assert cao>=12,cao; co=im[y0+bh+4:y0+bh+4+cao,x0:x0+bw]; lat=np.vstack([co[::-1],co]); lat=np.vstack([lat]*(bh//lat.shape[0]+2))
        lat=lat[lat.shape[0]-bh:]; lat=cv2.addWeighted(lat,.18,cv2.GaussianBlur(lat,(0,0),13),.82,0)      # làm dịu vệt lặp của dải cỏ
        im[y0:y0+bh,x0:x0+bw]=lat; print('   Masteri Lakeside: thay bảng chú thích %d×%d điểm ảnh tại (%d, %d) bằng nền cỏ (dải %d hàng)'%(bw,bh,x0,y0,cao))
    return im,a
def dat_lumiere():
    """phép đặt tổng mặt bằng Lumière (điểm ảnh nen-lumiere.webp -> mét trang này): cảnh trang Lumière = ((u-905)/7.4, (v-695)/7.4), x sang phải, z xuống dưới;
    can_3d.py khớp khung 2 toà Palma của dự án vào hình toà trên trang này (cùng phép dùng để đặt từng căn)"""
    import can_3d as C
    Hh=C.doc('Lumiere-Orient-Pearl','hinh-3d.json'); lat=lambda p:[[x,-z] for x,z in p]; TEN=(('L31-1','Palma 1'),('L31M-1','Palma 2'))
    A0,iou,goc=C.khop([lat(Hh['toa'][k]['bao']) for k,_ in TEN],[C.NEO[t] for _,t in TEN],goc0=range(0,360,2),rong=8)
    P=np.array([[0,0],[3540,0],[0,1232],[3540,1232]],float); Q=np.array(C.ap(A0,[[(u-905)/7.4,-(v-695)/7.4] for u,v in P]))
    print('lum nen-lumiere.webp: đặt theo trang Lumière + can_3d (trùng hình toà %.3f, xoay %.1f°)'%(iou,goc)); return tuongtu(P,Q)
def vien_toa(t): return np.array(t['o3']['v'] if t.get('o3') else t['p'],float)   # hình khối 3D của toà (theo bản vẽ tầng) nếu có, không thì viền 2D
def main():
    D=doc_trang(); TW={t['c']:t for t in D['towers']}; xem=sys.argv[sys.argv.index('--xem')+1] if '--xem' in sys.argv else None
    chi=sys.argv[sys.argv.index('--khu')+1].split(',') if '--khu' in sys.argv else None      # chỉ làm lại vài khu (giữ số liệu khu khác trong tien-ich-khu.json)
    os.makedirs(RA+'khu',exist_ok=True); kqp=os.path.join(G,'tien-ich-khu.json'); kq=json.load(open(kqp)) if chi and os.path.exists(kqp) else {}
    T=D['tmb']; tm=cv2.imread(RA+T['anh'].split('?')[0],cv2.IMREAD_UNCHANGED); g0=cv2.cvtColor(tm[...,:3],cv2.COLOR_BGR2GRAY)
    sift=cv2.SIFT_create(nfeatures=40000,contrastThreshold=0.02); k0,d0=sift.detectAndCompute(g0,None); fl=cv2.FlannBasedMatcher(dict(algorithm=1,trees=5),dict(checks=80)); m=T['mat']
    tmb2m=lambda P:np.c_[m[0]*P[:,0]+m[2]*P[:,1]+m[4],-(m[1]*P[:,0]+m[3]*P[:,1]+m[5])]
    C3=json.load(open(RA+'can-3d.json',encoding='utf8'))['toa'] if os.path.exists(RA+'can-3d.json') else {}
    for z in list(DIEM)+list(SIFT)+list(NGUON):
        if chi and z not in chi: continue
        k=DIEM[z][0] if z in DIEM else SIFT.get(z,z); im,alpha=doc_anh(z,k); h,w=im.shape[:2]; ts=[t for t in D['towers'] if t['z']==z]; rieng0={}
        if z=='lum': K=dat_lumiere()
        elif z in DIEM:
            d=DIEM[z][1]; A_=[d[c] for c in d]; B_=[TW[c]['m'] for c in d]; toa_=list(d)
            if z in DIEM_CAN and C3:
                A_=[]; B_=[]; toa_=[]
                for (toa,can),px in DIEM_CAN[z].items():
                    g=max(C3[toa]['g'],key=lambda g:len(g['t'])); u=next(u for u in g['o'] if u[0]==can); A_.append(px); B_.append(np.mean(C3[toa]['h'][u[3]],0)); toa_.append(toa)
            K=tuongtu(A_,B_); lech=np.array(B_)-ap(*K,A_); du=np.hypot(*lech.T)
            print(z,k,'chấm tay %d điểm: lệch %.1f m (lớn nhất %.1f)'%(len(A_),du.mean(),du.max()))
            if z in DIEM_CAN and C3:      # nhãn từng căn: độ lệch còn lại của TỪNG TOÀ (ảnh vẽ các toà cách nhau hơi khác hình khối) dùng để nắn riêng quanh toà đó
                for c in sorted(set(toa_)): rieng0[c]=lech[[i for i,x in enumerate(toa_) if x==c]].mean(0)
        else:
            g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); best=None
            for sc in (0.35,0.5,0.7,1.0):
                gs=cv2.resize(g,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA); k1,d1=sift.detectAndCompute(gs,None)
                mm=[a for a,b in fl.knnMatch(d1,d0,k=2) if a.distance<0.75*b.distance]
                if len(mm)<8: continue
                A=np.float32([k1[x.queryIdx].pt for x in mm])/sc; B=np.float32([k0[x.trainIdx].pt for x in mm]); M,inl=cv2.estimateAffinePartial2D(A,B,method=cv2.RANSAC,ransacReprojThreshold=4)
                n=int(inl.sum()); s=math.hypot(M[0,0],M[1,0])
                if s>.05 and (best is None or n>best[0]): best=(n,A[inl.ravel()>0],B[inl.ravel()>0])
            n,A,B=best; K=tuongtu(A,tmb2m(B)); print(z,k,'SIFT với tổng mặt bằng: %d điểm khớp'%n)
        # khối toà trên ảnh = ô căn tô màu nhạt; dùng để tinh chỉnh cả ảnh rồi nắn riêng quanh từng toà
        hsv=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),2),cv2.COLOR_BGR2HSV); Hh,Ss,Vv=hsv[...,0],hsv[...,1],hsv[...,2]
        nhat=((Vv>170)&(Ss>10)&(Ss<125)&~((Hh>34)&(Hh<96)&(Ss>45))&~((Hh>84)&(Hh<131)&(Ss>95))).astype(np.float32)
        nhat=cv2.blur(nhat,(5,5))
        allq=np.vstack([np.array(t['p'],float) for t in ts]); gx0,gy0=allq.min(0)-30; gx1,gy1=allq.max(0)+30; gr=1.0
        gw=int((gx1-gx0)/gr); gh_=int((gy1-gy0)/gr); tung=[]
        for t in ts: mk=np.zeros((gh_,gw),np.uint8); cv2.fillPoly(mk,[np.c_[(np.array(t['p'])[:,0]-gx0)/gr,(np.array(t['p'])[:,1]-gy0)/gr].astype(np.int32)],1); tung.append(mk)
        tr=np.clip(sum(tung),0,1).astype(np.uint8); ell=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
        diem_luoi=lambda mk:(lambda yx:np.c_[yx[1]*gr+gx0,yx[0]*gr+gy0])(np.nonzero(mk))
        Pi=diem_luoi(tr); Po=diem_luoi(cv2.dilate(tr,ell(14))-cv2.dilate(tr,ell(3)))
        def lay(K,P):
            q=nguoc(*K,P); x=q[:,0].astype(int); y=q[:,1].astype(int); ok=(x>=0)&(x<w)&(y>=0)&(y<h); v=np.zeros(len(P),np.float32); v[ok]=nhat[y[ok],x[ok]]; return v.mean()
        diem=lambda K:lay(K,Po)-lay(K,Pi)
        k_,ca,cb=K; p=[0.,0.,0.,0.]; st=[5.,5.,0.,0.] if z in CHI_DOI else [5.,5.,.015,.015]; f=lambda p:(k_*(1+p[3])*np.exp(1j*p[2]),ca,cb+np.array(p[:2])); e0=e=diem(f(p))
        for it in range(48):
            for i in range(4):
                for sg in (1,-1):
                    q=list(p); q[i]+=sg*st[i]; e2=diem(f(q))
                    if e2<e-1e-5: e=e2; p=q
            if it%6==5: st=[x*.7 for x in st]
        gh=(abs(p[0])>24 or abs(p[1])>24 or abs(p[2])>.08 or abs(p[3])>.08 or z in KHONG_CHINH or z in DIEM_CAN or z in NGUON)
        print('   tinh chỉnh: dời %.1f, %.1f m, xoay %.2f°, tỉ lệ %+.1f%%; điểm khớp khối toà %.3f -> %.3f%s'%(p[0],p[1],math.degrees(p[2]),p[3]*100,-e0,-e,' (KHÔNG dùng)' if gh else ''))
        if not gh: K=f(p)
        s=abs(K[0]); print('   %.3f m/px, Bắc của ảnh lệch %.1f°'%(s,math.degrees(np.angle(K[0]))))
        # NẮN RIÊNG QUANH TỪNG TOÀ (anh Hiếu báo 01/01/2027 "một số toà bị lệch chân toà"): một phép đặt chung cho cả ảnh vẫn để hình toà in trên ảnh lệch
        # khối 3D: ảnh tiện ích phần lớn là phối cảnh nhìn từ trên (mặt bằng căn vẽ ở ĐỈNH toà, lệch chân toà 5 – 15 m theo phối cảnh), vài toà hình khối theo bản vẽ
        # tầng lệch viền OpenStreetMap vài mét. Mỗi toà: nắn bản vẽ tầng của toà (op-san, đã đặt đúng chỗ khối 3D) rồi dò độ dời làm nó trùng hình toà in trên ảnh
        # (tương quan màu, ±TIM m); toà dò không chắc thì theo quy luật chung của khu (độ dời đổi đều theo vị trí, đúng với ảnh phối cảnh). Sau đó nắn ảnh mềm theo
        # các độ dời đó (càng gần toà nào càng theo toà đó) để mặt bằng in trên ảnh nằm ngay dưới chân khối 3D.
        rieng={}; do={}
        for t in ts:
            c=t['c']
            if c in rieng0: rieng[c]=rieng0[c]; print('   %-16s nắn riêng %+.1f, %+.1f m (theo nhãn căn)'%(c,*rieng[c])); continue
            if z in NGUON or not t.get('o3'): rieng[c]=np.zeros(2); continue
            e=t['o3']['g'][0]; pm=np.array(e['m'],float).reshape(2,3); S=1/max(.35,s); V=vien_toa(t); lo=V.min(0)-2; hi=V.max(0)+2; Wp,Hp=((hi-lo)*S).astype(int); Tp=int(TIM*S)
            G2=np.array([[S,0,-lo[0]*S],[0,-S,hi[1]*S]]); pl=cv2.warpAffine(cv2.imread(RA+e['a'].split('?')[0]),G2@np.vstack([pm,[0,0,1]]),(Wp,Hp),flags=cv2.INTER_AREA,borderValue=(255,255,255))
            mk=np.zeros((Hp,Wp),np.uint8); cv2.fillPoly(mk,[(V@G2[:,:2].T+G2[:,2]).astype(np.int32)],255); mk=cv2.erode(mk,np.ones((3,3),np.uint8))
            yy,xx=np.mgrid[0:Hp+2*Tp,0:Wp+2*Tp].astype(np.float32); X=lo[0]+(xx-Tp+.5)/S; Y=hi[1]-(yy-Tp+.5)/S; wz=((X-K[2][0])+1j*(Y-K[2][1]))/K[0]
            am=cv2.remap(im,(wz.real+K[1][0]).astype(np.float32),(-wz.imag+K[1][1]).astype(np.float32),cv2.INTER_AREA if s<1/S else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
            if z in MAT_NA:      # ảnh tô ô căn bằng bảng màu khác hẳn bản vẽ tầng (Sapphire 1): so HÌNH toà với vùng ô căn tô màu đậm trên ảnh (trong hình nhiều, vành ngoài ít)
                hs=cv2.cvtColor(am,cv2.COLOR_BGR2HSV); o=((hs[...,1]>90)&(hs[...,2]>110)&~((hs[...,0]>34)&(hs[...,0]<86))).astype(np.float32)
                vanh=cv2.dilate(mk,ell(int(9*S)))-cv2.dilate(mk,ell(int(1.5*S))); kh=(mk>0).astype(np.float32)/max(1,(mk>0).sum())-(vanh>0).astype(np.float32)/max(1,(vanh>0).sum())
                r=cv2.matchTemplate(o,kh.astype(np.float32),cv2.TM_CCORR); _,v1,_,pos=cv2.minMaxLoc(r); d=np.array([(pos[0]-Tp)/S,-(pos[1]-Tp)/S])
                do[c]=(d,float(r[Tp,Tp]),float(v1),(v1>=.22 and np.abs(d).max()<=TIM-1)); continue
            # bốn cách đo tương quan giữa bản vẽ tầng và ảnh (màu ở 3 mức mờ + riêng độ đậm màu); lấy cụm kết quả trùng nhau: từ 3 cách trùng (trong 2,5 m) mới coi là chắc
            m3=np.dstack([mk]*3).astype(np.float32)/255; hs=cv2.cvtColor(am,cv2.COLOR_BGR2HSV)[...,1]; hp=cv2.cvtColor(pl,cv2.COLOR_BGR2HSV)[...,1]; ung=[]; v0=0
            for sg,fa,fb,mm in ((1.2,am,pl,m3),(2.5,am,pl,m3),(4.0,am,pl,m3),(2.5,hs,hp,mk.astype(np.float32)/255)):
                mo=lambda x:cv2.GaussianBlur(x,(0,0),sg).astype(np.float32); r=cv2.matchTemplate(mo(fa),mo(fb),cv2.TM_CCOEFF_NORMED,mask=mm); r[~np.isfinite(r)]=-1
                _,v1,_,pos=cv2.minMaxLoc(r); ung.append(((pos[0]-Tp)/S,-(pos[1]-Tp)/S,float(v1))); v0=max(v0,float(r[Tp,Tp]))
            U=np.array(ung); cum=[]
            for u in U:
                g=U[np.hypot(*(U[:,:2]-u[:2]).T)<=3]; g=U[np.hypot(*(U[:,:2]-g[:,:2].mean(0)).T)<=2.5]; cum.append(g)
            g=max(cum,key=lambda g:(len(g),g[:,2].mean() if len(g) else 0)); d=g[:,:2].mean(0) if len(g) else U[0,:2]
            do[c]=(d,v0,float(g[:,2].mean()) if len(g) else 0.,(len(g)>=3 and np.abs(d).max()<=TIM-1),len(g))
        chac=[c for c in do if do[c][3]]; tam_=lambda c:np.array(TW[c]['m'],float)
        if do:
            # quy luật chung của khu: độ dời = a + B·(vị trí toà) khi có từ 4 toà chắc (ảnh phối cảnh: đỉnh toà lệch ra xa tâm ảnh), không thì lấy trung vị; bỏ dần toà lệch quy luật quá 6 m
            dung=list(chac)
            for _ in range(4):
                if len(dung)>=4:
                    A_=np.c_[np.ones(len(dung)),[tam_(c) for c in dung]]; he,*_=np.linalg.lstsq(A_,np.array([do[c][0] for c in dung]),rcond=None); luat=lambda c:np.r_[1,tam_(c)]@he
                elif dung: tv=np.median([do[c][0] for c in dung],0); luat=lambda c:tv
                else: luat=lambda c:np.zeros(2)
                xa=[c for c in dung if np.hypot(*(do[c][0]-luat(c)))>6]
                if not xa: break
                dung.remove(max(xa,key=lambda c:np.hypot(*(do[c][0]-luat(c)))))
            for c,kqd in do.items():
                d,v0,v1=kqd[:3]; theo=c in dung; dd=d if theo else luat(c); ghi='' if theo else '  -> không chắc, theo quy luật khu %+.1f, %+.1f'%tuple(dd)
                if not theo and len(kqd)>4 and kqd[4]==2 and np.hypot(*(d-dd))<=4: dd=d; ghi='  (2 cách đo trùng nhau, gần quy luật khu)'
                if c in CHOT: dd=np.array(CHOT[c],float); ghi='  -> CHỐT TAY %+.1f, %+.1f'%tuple(dd)
                rieng[c]=-dd      # ảnh dời ngược với độ dời bản vẽ -> hình toà trên ảnh
                print('   %-16s bản vẽ khớp hình toà trên ảnh khi dời %+5.1f, %+5.1f m (tương quan %.2f -> %.2f)%s'%(c,d[0],d[1],v0,v1,ghi))
        # vùng lấy trên bản đồ: quanh các toà của khu (bao lồi + DEM) và các vùng thêm, trong phần ảnh được phép
        allp=np.vstack([vien_toa(t) for t in ts]+[ap(*K,q) for q in THEM.get(z,[])]); x0,y0=allp.min(0)-DEM[z]-5; x1,y1=allp.max(0)+DEM[z]+5
        RES=max(RES0,.9*s,max(x1-x0,y1-y0)/COMAX); W=int((x1-x0)/RES); H=int((y1-y0)/RES); px=lambda P:np.c_[(np.asarray(P)[:,0]-x0)/RES,(y1-np.asarray(P)[:,1])/RES]
        # trường độ dời (mét) trên lưới ảnh ra: trung bình các độ dời riêng, trọng số 1/(khoảng cách tới toà + 4 m)^2
        ux=np.zeros((H,W),np.float32); uy=np.zeros((H,W),np.float32); tw=np.zeros((H,W),np.float32)
        for t in ts:
            mk=np.ones((H,W),np.uint8); cv2.fillPoly(mk,[px(vien_toa(t)).astype(np.int32)],0); kc=cv2.distanceTransform(mk,cv2.DIST_L2,3)*RES; tso=1/(kc+4)**2
            ux+=tso*rieng[t['c']][0]; uy+=tso*rieng[t['c']][1]; tw+=tso
        ux/=tw; uy/=tw
        nho=min(1.,s/RES*1.15); im2=cv2.resize(im,None,fx=nho,fy=nho,interpolation=cv2.INTER_AREA) if nho<.999 else im      # ảnh nguồn nét hơn ảnh ra: thu trước cho khỏi răng cưa
        yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=x0+(xx+.5)*RES-ux; Y=y1-(yy+.5)*RES-uy
        wz=((X-K[2][0])+1j*(Y-K[2][1]))/K[0]; mx=(wz.real+K[1][0]).astype(np.float32); my=(-wz.imag+K[1][1]).astype(np.float32)
        ra=cv2.remap(im2,(mx*nho).astype(np.float32),(my*nho).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
        ok=np.zeros((h,w),np.uint8); a,b,c,d=VUNG[k]; ok[int(b*h):int(d*h),int(a*w):int(c*w)]=255
        for a,b,c,d in BOVUNG.get(k,[]): ok[int(b*h):int(d*h),int(a*w):int(c*w)]=0
        if alpha is not None: ok[alpha<250]=0
        ok=cv2.remap(ok,mx,my,cv2.INTER_NEAREST,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
        vg=np.zeros((H,W),np.uint8); hull=cv2.convexHull(np.float32(px(np.vstack([vien_toa(t) for t in ts])))); cv2.fillConvexPoly(vg,hull.astype(np.int32),255)
        r=int(DEM[z]/RES); vg=cv2.dilate(vg,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))
        for q in THEM.get(z,[]): cv2.fillPoly(vg,[px(ap(*K,q)).astype(np.int32)],255)
        vg=cv2.bitwise_and(vg,ok); fe=int(6/RES)|1; al=cv2.GaussianBlur(cv2.erode(vg,np.ones((fe,fe),np.uint8)),(0,0),fe/2.5)
        cv2.imwrite(RA+'khu/%s.webp'%z,np.dstack([ra,al]),[cv2.IMWRITE_WEBP_QUALITY,84])
        kq[z]=dict(a='khu/%s.webp?v=%d'%(z,PB),b=[round(float(x0),1),round(float(y0),1),round(float(x1),1),round(float(y1),1)])
        if xem:
            os.makedirs(xem,exist_ok=True); v=ra.copy(); v[al<128]=v[al<128]//3
            for t in D['towers']:
                q=px(vien_toa(t)).astype(np.int32)
                if (q[:,0].min()<W and q[:,0].max()>0 and q[:,1].min()<H and q[:,1].max()>0): cv2.polylines(v,[q],True,(0,0,255) if t['z']==z else (0,200,255),2)
            sc=1500/max(v.shape[:2]); cv2.imwrite('%s/%s.jpg'%(xem,z),cv2.resize(v,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,76])
    json.dump(kq,open(kqp,'w'),ensure_ascii=False,indent=1); print('đã ghi',len(kq),'khu')
if __name__=='__main__': main()
