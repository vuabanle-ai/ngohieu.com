# Ghép mặt bằng tiện ích từng phân khu lên nền sa bàn (2D và 3D): đặt ảnh "mặt bằng tổng thể khu" (mb/mNNN.webp) vào đúng chỗ
# trên bản đồ, nắn về hướng Bắc, cắt quanh các toà của khu, ghi du-an/…/chung-cu/khu/<khu>.webp + tien-ich-khu.json.
# Cách đặt: điểm khớp ban đầu = tâm từng toà chấm tay trên ảnh (DIEM) hoặc khớp SIFT với tổng mặt bằng tmb.webp (SIFT),
# rồi tinh chỉnh cho viền toà OpenStreetMap trùng nét vẽ toà trên ảnh. Chạy SAU dung.py (đọc hình toà từ trang đã dựng), rồi chạy lại dung.py:
#   python3 tools/ocp1-chung-cu/tien_ich_khu.py [--xem <thư mục>]
# Chưa ghép: London (ảnh mặt bằng phân khu in chìm tên đơn vị phân phối khắp ảnh, không dùng; cần ảnh sạch của chủ đầu tư).
# The Senique, Lumière Orient Pearl: ảnh chỉ có 2 toà nên chỉ có 2 điểm khớp; hướng ảnh Senique chọn theo mũi tên Bắc và đường Đại Tây Dương nằm bên phải ảnh
# (như ảnh Masteri Lakeside lô bên cạnh), đã soi viền 2 toà trùng hình vẽ. Thử cách gán ngược: DAO_SEN=1.
import sys, os, re, json, math, cv2, numpy as np
G=os.path.dirname(os.path.abspath(__file__)); RA=os.path.join(G,'..','..','du-an','vinhomes-ocean-park','chung-cu')+os.sep
DIEM={'bev':('m001',{'BE1':(497,765),'BE2':(824,775),'BE3':(865,910),'BE4':(888,1048)}),
 'pav':('m003',{'P3':(487,218),'P4':(803,302),'P2':(370,445),'P1':(663,515)}),
 'par':('m005',{'PR6':(840,466),'PR5':(586,774),'PR3':(441,1033),'PR2':(918,1067),'PR1':(1275,954)}),
 'zen':('m008',{'R1.02':(511,529),'R1.03':(798,624),'R1.01':(502,1027),'R1.05':(811,1020)}),
 'lake':('m137',{'L2':(470,600),'L1':(325,1010),'L3':(1060,830)}),
 'sen':('m085',{'Senique 1':(592,318),'Senique 2':(660,677)}),
 'lum':('m004',{'Palma 1':(331,267),'Palma 2':(667,272)})}
# Lumière: điểm khớp là NHÃN TỪNG CĂN in trên ảnh (điểm ảnh gốc m004) ứng với tâm khung căn đó trong can-3d.json (tầng 6–17),
# không dùng tâm toà (toà chữ L, tâm nằm lệch vào sân trong). 17 điểm, không tinh chỉnh thêm.
DIEM_CAN={'lum':{('Palma 1','05'):(336,429),('Palma 1','06'):(281,420),('Palma 1','01'):(336,285),('Palma 1','11'):(281,227.5),('Palma 1','12'):(300,184),
  ('Palma 1','18A'):(432.5,109),('Palma 1','18'):(455,164),('Palma 1','21'):(370,212.5),('Palma 1','16'):(411,122),
  ('Palma 2','05'):(572.5,111),('Palma 2','05A'):(552.5,160),('Palma 2','09'):(690,182.5),('Palma 2','10'):(725,242.5),('Palma 2','16'):(725,436),
  ('Palma 2','18A'):(670,436),('Palma 2','21'):(670,290),('Palma 2','01'):(632.5,209)},
 # Masteri Lakeside: nhãn căn trên ảnh m137 (điểm ảnh gốc)
 'lake':{('L2','01'):(373.5,531.0), ('L2','08A'):(612.75,531.0), ('L2','25'):(236.25,583.5), ('L2','10'):(750.0,583.5), ('L2','24'):(234.0,637.5), ('L2','11'):(752.25,637.5), ('L2','20'):(402.75,637.5), ('L2','15'):(585.0,637.5), ('L2','19'):(441.0,583.5), ('L3','24'):(967.5,577.5), ('L3','25'):(1016.25,566.25), ('L3','20'):(1011.0,731.25), ('L3','01'):(1101.0,675.0), ('L3','08A'):(1164.0,896.25), ('L3','15'):(1059.75,897.75), ('L3','11'):(1102.5,1050.0), ('L3','10'):(1153.5,1035.0), ('L1','05A'):(315.0,870.0), ('L1','05'):(363.0,864.0), ('L1','09'):(363.0,1047.75), ('L1','17'):(267.75,1023.75), ('L1','01'):(315.0,984.0), ('L1','12A'):(267.75,1172.25), ('L1','12'):(316.5,1172.25)}}
if os.environ.get('DAO_SEN'): DIEM['sen']=('m085',{'Senique 2':(592,318),'Senique 1':(660,677)})   # thử cách gán ngược (ảnh chỉ có 2 toà)
SIFT={'s2':'m007','mw':'m138','zur':'m009','s1':'m006'}
# vùng ảnh được lấy (tỉ lệ ảnh x0,y0,x1,y1): bỏ tiêu đề, bảng chú thích, logo; DEM = cắt cách mép các toà của khu bao nhiêu mét
VUNG={'m001':(.25,.135,.925,.89),'m003':(0,.1,1,.62),'m005':(0,.04,1,.78),'m006':(0,0,1,.93),'m007':(.09,0,1,.9),'m008':(0,.02,1,.95),'m009':(.335,.03,1,.98),'m137':(0,.2,1,1),'m138':(0,.19,1,1),'m085':(0,.05,.82,.78),'m004':(0,.04,1,.4)}
BOVUNG={'m137':[(.22,.42,.56,.92)],'m006':[(.06,.2,.13,.36)],'m007':[(0,.18,.09,.5)],'m008':[(.82,.58,.97,.80),(.52,.02,1,.2)],'m003':[(0,0,.2,.12),(.78,0,1,.2)]}
DEM={'sen':40,'lum':30,'bev':75,'pav':45,'par':60,'zen':45,'lake':45,'s1':60,'s2':60,'mw':55,'zur':55}
THEM={'lum':[[(190,48),(1340,48),(1340,465),(190,465)]],'bev':[[(700,215),(900,215),(900,610),(700,610)],[(920,440),(1065,440),(1065,610),(920,610)],[(590,1120),(740,1120),(740,1270),(590,1270)]]}   # Beverly: công viên bể bơi, công viên thể thao (điểm ảnh)
RES0=0.3; COMAX=1500   # m/điểm ảnh nhỏ nhất, cạnh dài nhất của ảnh ghi ra (điểm ảnh)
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
def main():
    D=doc_trang(); TW={t['c']:t for t in D['towers']}; xem=sys.argv[sys.argv.index('--xem')+1] if '--xem' in sys.argv else None
    os.makedirs(RA+'khu',exist_ok=True); kq={}
    T=D['tmb']; tm=cv2.imread(RA+T['anh'].split('?')[0],cv2.IMREAD_UNCHANGED); g0=cv2.cvtColor(tm[...,:3],cv2.COLOR_BGR2GRAY)
    sift=cv2.SIFT_create(nfeatures=40000,contrastThreshold=0.02); k0,d0=sift.detectAndCompute(g0,None); fl=cv2.FlannBasedMatcher(dict(algorithm=1,trees=5),dict(checks=80)); m=T['mat']
    tmb2m=lambda P:np.c_[m[0]*P[:,0]+m[2]*P[:,1]+m[4],-(m[1]*P[:,0]+m[3]*P[:,1]+m[5])]
    for z in list(DIEM)+list(SIFT):
        k=DIEM[z][0] if z in DIEM else SIFT[z]; im=cv2.imread(RA+'mb/'+k+'.webp'); h,w=im.shape[:2]; ts=[t for t in D['towers'] if t['z']==z]
        if z in DIEM:
            d=DIEM[z][1]; A_=[d[c] for c in d]; B_=[TW[c]['m'] for c in d]
            if z in DIEM_CAN and os.path.exists(RA+'can-3d.json'):
                C3=json.load(open(RA+'can-3d.json',encoding='utf8'))['toa']; A_=[]; B_=[]
                for (toa,can),px in DIEM_CAN[z].items():
                    g=max(C3[toa]['g'],key=lambda g:len(g['t'])); u=next(u for u in g['o'] if u[0]==can); A_.append(px); B_.append(np.mean(C3[toa]['h'][u[3]],0))
            K=tuongtu(A_,B_); du=np.hypot(*(ap(*K,A_)-np.array(B_)).T)
            print(z,k,'chấm tay %d điểm: lệch %.1f m (lớn nhất %.1f)'%(len(A_),du.mean(),du.max()))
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
        # tinh chỉnh: khối toà trên ảnh (ô căn tô màu nhạt) nằm trong viền toà OpenStreetMap, vành quanh toà thì không
        hsv=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),2),cv2.COLOR_BGR2HSV); Hh,Ss,Vv=hsv[...,0],hsv[...,1],hsv[...,2]
        nhat=((Vv>170)&(Ss>10)&(Ss<125)&~((Hh>34)&(Hh<96)&(Ss>45))&~((Hh>84)&(Hh<131)&(Ss>95))).astype(np.float32)
        nhat=cv2.blur(nhat,(5,5))
        allq=np.vstack([np.array(t['p'],float) for t in ts]); gx0,gy0=allq.min(0)-20; gx1,gy1=allq.max(0)+20; gr=1.5
        gw=int((gx1-gx0)/gr); gh_=int((gy1-gy0)/gr); tr=np.zeros((gh_,gw),np.uint8)
        for t in ts: cv2.fillPoly(tr,[np.c_[(np.array(t['p'])[:,0]-gx0)/gr,(np.array(t['p'])[:,1]-gy0)/gr].astype(np.int32)],1)
        ng=cv2.dilate(tr,np.ones((19,19),np.uint8))-cv2.dilate(tr,np.ones((5,5),np.uint8))
        yy,xx=np.nonzero(tr); Pi=np.c_[xx*gr+gx0,yy*gr+gy0]; yy,xx=np.nonzero(ng); Po=np.c_[xx*gr+gx0,yy*gr+gy0]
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
        gh=(abs(p[0])>24 or abs(p[1])>24 or abs(p[2])>.08 or abs(p[3])>.08 or z in KHONG_CHINH or z in DIEM_CAN)
        print('   tinh chỉnh: dời %.1f, %.1f m, xoay %.2f°, tỉ lệ %+.1f%%; điểm khớp khối toà %.3f -> %.3f%s'%(p[0],p[1],math.degrees(p[2]),p[3]*100,-e0,-e,' (KHÔNG dùng)' if gh else ''))
        if not gh: K=f(p)
        s=abs(K[0]); print('   %.3f m/px, Bắc của ảnh lệch %.1f°'%(s,math.degrees(np.angle(K[0]))))
        # vùng lấy trên bản đồ: quanh các toà của khu (bao lồi + DEM) và các vùng thêm, trong phần ảnh được phép
        allp=np.vstack([np.array(t['p'],float) for t in ts]+[ap(*K,q) for q in THEM.get(z,[])]); x0,y0=allp.min(0)-DEM[z]-5; x1,y1=allp.max(0)+DEM[z]+5
        RES=max(RES0,.9*s,max(x1-x0,y1-y0)/COMAX); W=int((x1-x0)/RES); H=int((y1-y0)/RES); px=lambda P:np.c_[(np.asarray(P)[:,0]-x0)/RES,(y1-np.asarray(P)[:,1])/RES]
        c3=np.float32([[0,0],[w,0],[0,h]]); Mw=cv2.getAffineTransform(c3,np.float32(px(ap(*K,c3))))
        ra=cv2.warpAffine(im,Mw,(W,H),flags=cv2.INTER_AREA if s<RES else cv2.INTER_CUBIC)
        ok=np.zeros((h,w),np.uint8); a,b,c,d=VUNG[k]; ok[int(b*h):int(d*h),int(a*w):int(c*w)]=255
        for a,b,c,d in BOVUNG.get(k,[]): ok[int(b*h):int(d*h),int(a*w):int(c*w)]=0
        ok=cv2.warpAffine(ok,Mw,(W,H),flags=cv2.INTER_NEAREST)
        vg=np.zeros((H,W),np.uint8); hull=cv2.convexHull(np.float32(px(np.vstack([np.array(t['p'],float) for t in ts])))); cv2.fillConvexPoly(vg,hull.astype(np.int32),255)
        r=int(DEM[z]/RES); vg=cv2.dilate(vg,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))
        for q in THEM.get(z,[]): cv2.fillPoly(vg,[px(ap(*K,q)).astype(np.int32)],255)
        vg=cv2.bitwise_and(vg,ok); fe=int(6/RES)|1; al=cv2.GaussianBlur(cv2.erode(vg,np.ones((fe,fe),np.uint8)),(0,0),fe/2.5)
        cv2.imwrite(RA+'khu/%s.webp'%z,np.dstack([ra,al]),[cv2.IMWRITE_WEBP_QUALITY,84])
        kq[z]=dict(a='khu/%s.webp?v=2'%z,b=[round(float(x0),1),round(float(y0),1),round(float(x1),1),round(float(y1),1)])
        if xem:
            os.makedirs(xem,exist_ok=True); v=ra.copy(); v[al<128]=v[al<128]//3
            for t in D['towers']:
                q=px(t['p']).astype(np.int32)
                if (q[:,0].min()<W and q[:,0].max()>0 and q[:,1].min()<H and q[:,1].max()>0): cv2.polylines(v,[q],True,(0,0,255) if t['z']==z else (0,200,255),2)
            sc=1300/max(v.shape[:2]); cv2.imwrite('%s/%s.jpg'%(xem,z),cv2.resize(v,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,72])
    json.dump(kq,open(os.path.join(G,'tien-ich-khu.json'),'w'),ensure_ascii=False,indent=1); print('đã ghi',len(kq),'khu')
if __name__=='__main__': main()
