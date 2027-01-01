# Khớp ảnh mặt bằng tầng (mb/mNNN.webp) vào viền toà để ỐP LÊN SÀN trong bản đồ 3D (cắt tầng như các sa bàn chung cư khác).
# Chạy: python3 tools/ocp1-chung-cu/op_san.py [--xem thư_mục]   -> ghi op-san.json; sau đó chạy dung.py.   Cần numpy, opencv, Pillow.
#       python3 tools/ocp1-chung-cu/op_san.py --vien   -> chỉ tính lại viền khối toà + khoảng tầng, giữ nguyên phép đặt (không làm xê dịch toà).
# Cách làm:
#  1. Mặt nạ khối nhà trên ảnh (nét vẽ + màu tô, lấp lỗ), khớp vào viền toà OpenStreetMap (data_geo.BLD) bằng phép xoay + co giãn + dời,
#     KHÔNG lật gương, chọn nghiệm trùng diện tích nhiều nhất (IoU).
#  2. Toà đối xứng quay 180° (chữ Z, thanh thẳng) hình dáng không phân biệt được hai đầu: đọc mũi tên Bắc in trên từng ảnh rồi khai ở DAO.
#     Đã đối chiếu mũi tên Bắc: S1.01, S1.03, S1.07, S1.11, S2.01, S2.02, S2.03, S2.06, R1.01, R1.02, P1, P2, M1–M3, H1–H3 (thêm số căn trên
#     tổng mặt bằng Masteri Waterfront), ZR1–ZR3, BE1–BE4, LD1, LD3, PR1, PR2, PR3, PR5, PR6. Ảnh mới thì phải đọc lại mũi tên Bắc.
#  3. Tầng khác (tầng 1, 2, 13, 20, tầng thượng) khớp vào ảnh tầng điển hình cùng toà bằng điểm đặc trưng SIFT (lõi thang, vách chung).
#  4. TANG: tầng nào dùng ảnh nào, chép theo tiêu đề in trên ảnh / tên tệp nguồn. Tầng không có ảnh thì không ốp.
import sys, os, math, json, re
import numpy as np, cv2
from PIL import Image
G=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,G)
MB=os.path.join(G,'..','..','du-an','vinhomes-ocean-park','chung-cu')+os.sep
import data_geo as DG, data_info as DI
KX=math.cos(math.radians(21))*111320/1e6; KY=110574/1e6
GEO={}
for line in DG.BLD.strip().split('\n'):
    c,lv,pp=line.split('|'); GEO[c]=np.array([[int(b)*KX,int(a)*KY] for a,b in (p.split(',') for p in pp.split())][:-1])
SHORT={v:k for k,v in json.load(open(os.path.join(G,'ten-anh.json'),encoding='utf8')).items()}
loc=lambda u: SHORT[re.sub(r'\.jpg$','.webp',os.path.basename(u))]
# 10 toà đã có sa bàn 3D từng tầng ở trang dự án riêng (Masteri Lakeside, Lumière Orient Pearl, The Senique)
BO={'L1','L2','L3','Palma 1','Palma 2','Foresta 1','Foresta 2','Senique 1','Senique 2','Senique Premier'}
# toà mà nghiệm khớp tốt nhất bị ngược 180° so với mũi tên Bắc in trên ảnh
DAO={'S1.11','S2.01','BE4','LD1','PR1','PR2'}
# tuỳ chọn tách mặt nạ riêng từng ảnh: kc (cỡ đóng), cat (chỉ lấy khung x0,y0,x1,y1 theo tỉ lệ ảnh)
TC={'m094':dict(cat=(.29,.1,1,.95)),'m095':dict(cat=(.29,.1,1,.95)),'m021':dict(kc=31),'m078':dict(kc=31),'m054':dict(kc=31,cat=(0,.12,1,1)),'m055':dict(kc=31,cat=(.08,.12,1,1))}
R=lambda a,b: list(range(a,b+1))
# Sapphire 1, 2: khoảng tầng của mặt bằng điển hình, chép đúng chú thích "Diện tích tầng x - y" in trên từng bản vẽ (toà có hai dòng
# A, B thì lấy từ tầng đầu của A tới tầng cuối của B; khoảng tầng riêng của A, B khai ở data_info.AB). Đọc lại 02/01/2027 trên ảnh nét.
DH_S={'S1.01':(3,27),'S1.02':(3,27),'S1.03':(2,28),'S1.05':(3,27),'S1.06':(3,27),'S1.07':(2,28),'S1.08':(2,26),'S1.09':(2,26),'S1.10':(2,27),'S1.11':(2,28),'S1.12':(3,27),
 'S2.01':(2,27),'S2.02':(2,27),'S2.03':(2,26),'S2.05':(2,26),'S2.06':(2,26),'S2.07':(3,25),'S2.08':(3,26),'S2.09':(3,26),'S2.10':(3,26),'S2.11':(3,26),'S2.12':(3,26),
 'S2.15':(3,26),'S2.16':(2,26),'S2.17':(3,25),'S2.18':(3,26),'S2.19':(3,26)}
DH='Mặt bằng tầng điển hình'
def tang(c,n):
    """[(ảnh, [tầng], chú thích)] của toà c cao n tầng; ảnh đầu là tầng điển hình"""
    z,sh=DI.T[c][0],DI.T[c][6]; a0='m'+loc(DI.T[c][7][0])[-8:-5]; mw=lambda k,t,cap: (k,t,cap)
    if z in ('s1','s2'): return [(a0,R(*DH_S[c]),DH)]
    if z=='zen': return [(a0,R(2,31) if c=='R1.02' else R(3,19)+R(21,31),DH)]
    if z=='pav': return [(a0,{'P1':R(3,12)+R(14,31),'P2':R(3,12)+R(14,30),'P3':R(3,12)+R(14,32),'P4':R(3,13)+R(15,30)}[c],DH)]
    T1='Mặt bằng tầng 1 (shop chân đế)'
    if c in ('M1','H1','M3','H3'):
        k=('m083','m012') if c in ('M1','H1') else ('m084','m014')
        return [(a0,R(2,n-1),DH),(k[0],[n],'Mặt bằng tầng thượng'),(k[1],[1],T1)]
    if c=='M2': return [(a0,R(3,19)+R(21,29),DH),('m035',[2],'Mặt bằng tầng 2'),('m039',[20],'Mặt bằng tầng 20'),('m069',[30],'Mặt bằng tầng 30'),('m013',[1],T1)]
    if c=='H2': return [(a0,R(3,19)+R(21,35),DH),('m034',[2],'Mặt bằng tầng 2'),('m038',[20],'Mặt bằng tầng 20'),('m070',[36],'Mặt bằng tầng 36'),('m072',[37],'Mặt bằng tầng 37'),('m010',[1],T1)]
    if c=='ZR1': return [(a0,R(10,19)+R(21,37),'Mặt bằng tầng 10–19, 21–37'),('m042',[20],'Mặt bằng tầng 20'),('m015',[1],T1)]
    if c=='ZR2': return [(a0,R(10,12)+R(14,30),'Mặt bằng tầng 10–12, 14–30'),('m022',[13],'Mặt bằng tầng 13'),('m016',[1],T1)]
    if c=='ZR3': return [(a0,R(10,12)+R(14,30),'Mặt bằng tầng 10–12, 14–30'),('m063',[3,4],'Mặt bằng tầng 3–4'),('m082',R(6,9),'Mặt bằng tầng 6–9'),('m023',[13],'Mặt bằng tầng 13'),('m017',[1],T1)]
    if z=='bev':
        r=[(a0,R(3,{'BE1':26,'BE2':24,'BE3':25,'BE4':25}[c]),DH)]
        if c=='BE2': r.append(('m032',[2],'Mặt bằng tầng 2'))
        if c=='BE3': r.append(('m033',[2],'Mặt bằng tầng 2'))
        return r
    if z=='lon': return [(a0,R(10,29) if c=='LD1' else R(5,26),'Mặt bằng tầng 10–29' if c=='LD1' else 'Mặt bằng tầng 5–26')]
    if z=='par': return [(a0,{'PR1':R(3,12)+R(14,30),'PR5':R(3,12)+R(14,30),'PR2':R(3,19)+R(21,30),'PR3':R(3,19)+R(21,30),'PR6':R(3,19)+R(21,37)}[c],DH)]
    raise KeyError(c)
# ---------- mặt nạ ----------
def doc(k): return np.array(Image.open(MB+'mb/'+k+'.webp').convert('RGB'))
def mat_na(rgb, kc=None, sat=18):
    h,w=rgb.shape[:2]; kc=kc or (int(w/95)|1)
    g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY); hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV)
    mau=((hsv[...,1]>sat)&(hsv[...,2]>120)).astype(np.uint8); ink=((g<232)|(mau>0)).astype(np.uint8)
    ink=cv2.morphologyEx(ink,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    m=cv2.morphologyEx(ink,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_RECT,(kc,kc)))
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8)
    diem=[(mau[lab==i].sum()*1.0,i) for i in range(1,n) if st[i,cv2.CC_STAT_AREA]>w*h/400]
    m=(lab==max(diem)[1]).astype(np.uint8)
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); out=np.zeros_like(m); cv2.drawContours(out,cs,-1,1,-1)
    out=cv2.morphologyEx(out,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_RECT,(kc,kc)))
    n,lab,st,_=cv2.connectedComponentsWithStats(out,8)
    return (lab==1+np.argmax(st[1:,cv2.CC_STAT_AREA])).astype(np.uint8) if n>2 else out
_MN={}
def mat(k):
    if k not in _MN:
        o=TC.get(k,{}); rgb=doc(k)
        if 'cat' in o:
            h,w=rgb.shape[:2]; x0,y0,x1,y1=o['cat']; r2=np.full_like(rgb,255); r2[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]=rgb[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]; rgb=r2
        _MN[k]=mat_na(rgb,kc=o.get('kc'))
    return _MN[k]
# Mặt nạ SẠCH để lấy viền khối toà và cắt ảnh ốp sàn (anh Hiếu báo 02/01/2027: khối toà "chìa ra" sai ở chỗ ô nhãn căn). mat() đóng nét cả ô nhãn
# nằm sát tường vào khối nhà; ở đây chỉ đóng nét các mảng lớn của bản vẽ (cánh nhà), phần còn lại của mặt nạ cũ chỉ giữ khi nối hai cánh nhà, có
# tường đậm (lõi thang), là phòng tô màu hoặc nằm lọt trong khối nhà; tai ô nhãn (nền trắng, chữ mảnh, dải màu) thì bỏ. Phép đặt toà vẫn khớp bằng mat() như cũ.
_MS={}
def mat_sach(k):
    if k in _MS: return _MS[k]
    m=mat(k); o=TC.get(k,{}); rgb=doc(k); h,w=m.shape; kc=o.get('kc') or (int(w/95)|1)
    g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY); hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV)
    mau=(hsv[...,1]>18)&(hsv[...,2]>120); ink=((g<232)|mau).astype(np.uint8)
    ink=cv2.morphologyEx(ink,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); ink[cv2.dilate(m,np.ones((3,3),np.uint8))==0]=0
    n,lab,st,_=cv2.connectedComponentsWithStats(ink,8); a=st[:,cv2.CC_STAT_AREA].astype(float); a[0]=0
    giu=np.isin(lab,[i for i in range(1,n) if a[i]>=.02*a.max()]).astype(np.uint8)
    K=cv2.getStructuringElement(cv2.MORPH_RECT,(kc,kc)); c=cv2.morphologyEx(giu,cv2.MORPH_CLOSE,K)
    cs,_=cv2.findContours(c,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); out=np.zeros_like(m); cv2.drawContours(out,cs,-1,1,-1)
    out=cv2.morphologyEx(out,cv2.MORPH_OPEN,K)&m
    n0,l0=cv2.connectedComponents(out,8); nr,lr,sr,_=cv2.connectedComponentsWithStats(((m>0)&(out==0)).astype(np.uint8),4)
    dam=cv2.morphologyEx(((g<110)&(hsv[...,1]<70)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); K5=np.ones((5,5),np.uint8)
    for i in range(1,nr):
        if sr[i,cv2.CC_STAT_AREA]<30: continue
        x,y,bw,bh=sr[i,:4]; sl=(slice(y,y+bh),slice(x,x+bw)); c=lr[sl]==i; s2=(slice(max(0,y-2),y+bh+2),slice(max(0,x-2),x+bw+2))
        cham=set(np.unique(l0[s2][cv2.dilate((lr[s2]==i).astype(np.uint8),K5)>0]))-{0}
        vanh=cv2.dilate((lr[s2]==i).astype(np.uint8),np.ones((3,3),np.uint8))-(lr[s2]==i)     # mép của mảng: phần lớn giáp khối nhà thì là hốc trong nhà
        if len(cham)>=2 or dam[sl][c].mean()>=.05 or mau[sl][c].mean()>.6 or out[s2][vanh>0].mean()>=.6: out[sl][c]=1
    out=cv2.morphologyEx(out,cv2.MORPH_CLOSE,K5)
    cs,_=cv2.findContours(out,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); out=np.zeros_like(m); cv2.drawContours(out,[max(cs,key=cv2.contourArea)],-1,1,-1)
    _MS[k]=out; return out
# ---------- khớp mặt nạ vào viền toà ----------
def ras(P,res,pad=30):
    mn=P.min(0)-pad; mx=P.max(0)+pad; W=int((mx[0]-mn[0])/res); H=int((mx[1]-mn[1])/res)
    q=np.c_[(P[:,0]-mn[0])/res,(mx[1]-P[:,1])/res]; im=np.zeros((H,W),np.uint8); cv2.fillPoly(im,[q.astype(np.int32)],1); return im,(mn[0],mx[1])
def khop(m,P,ths,ds=(0.88,1.13,0.03),res=1.0,tim=14):
    F,(x0,y1)=ras(P,res); Fa=float(F.sum()); H,W=F.shape; T=int(tim/res)
    Fp=cv2.copyMakeBorder(F.astype(np.float32),T,T,T,T,cv2.BORDER_CONSTANT,value=0)
    fy,fx=np.nonzero(F); fcx,fcy=fx.mean(),fy.mean(); ys,xs=np.nonzero(m); cu,cv_=xs.mean(),ys.mean(); Ma=len(xs); s0=math.sqrt(Fa/Ma); kq=[]
    for sc in np.arange(ds[0],ds[1]+1e-9,ds[2]):
        s=s0*sc
        for th in ths:
            c,sn=math.cos(math.radians(th))*s,math.sin(math.radians(th))*s
            A=np.array([[c,-sn,fcx-(c*cu-sn*cv_)],[sn,c,fcy-(sn*cu+c*cv_)]])
            w=cv2.warpAffine(m,A,(W,H),flags=cv2.INTER_NEAREST); wa=Ma*s*s
            _,I,_,pos=cv2.minMaxLoc(cv2.matchTemplate(Fp,w.astype(np.float32),cv2.TM_CCORR)); kq.append((I/(Fa+wa-I),th,s,pos[0]-T,pos[1]-T))
    iou,th,s,tx,ty=max(kq); c,sn=math.cos(math.radians(th))*s,math.sin(math.radians(th))*s
    a=np.array([[c,-sn,fcx-(c*cu-sn*cv_)+tx],[sn,c,fcy-(sn*cu+c*cv_)+ty]])
    return iou,th,s*res,np.array([[res,0,x0],[0,-res,y1]])@np.vstack([a,[0,0,1]])     # A: điểm ảnh -> mét sa bàn (x đông, y bắc)
def dat_toa(c,k):
    m=mat(k); iou,th,s,A=khop(m,GEO[c],np.arange(0,360,3))
    if c in DAO: th=(th+180)%360
    return khop(m,GEO[c],np.arange(th-3,th+3.01,.5),ds=(0.90,1.10,.01),res=0.4,tim=8)
_sift=None; _DT={}
def dac(k):
    global _sift
    if k not in _DT:
        _sift=_sift or cv2.SIFT_create(6000); _DT[k]=_sift.detectAndCompute(cv2.cvtColor(doc(k),cv2.COLOR_RGB2GRAY),cv2.dilate(mat(k),np.ones((25,25),np.uint8))*255)
    return _DT[k]
def khop_anh(k,dh):
    """ảnh tầng khác k -> ảnh tầng điển hình dh: ma trận 2x3 (điểm ảnh k -> điểm ảnh dh), số điểm khớp"""
    (k1,d1),(k0,d0)=dac(k),dac(dh); good=[a for a,b in cv2.BFMatcher().knnMatch(d1,d0,k=2) if a.distance<.75*b.distance]
    A,inl=cv2.estimateAffinePartial2D(np.float32([k1[g.queryIdx].pt for g in good]),np.float32([k0[g.trainIdx].pt for g in good]),method=cv2.RANSAC,ransacReprojThreshold=3)
    assert A is not None and inl.sum()>=10 and abs(math.degrees(math.atan2(A[1,0],A[0,0])))<1, (k,dh,None if A is None else int(inl.sum()))
    return A,int(inl.sum())
def vien(k,A,eps=.35):
    m=mat_sach(k); cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); cc=max(cs,key=cv2.contourArea); s=math.hypot(A[0,0],A[1,0])
    ap=cv2.approxPolyDP(cc,eps/s,True)[:,0,:].astype(float)
    return [[round(A[0,0]*u+A[0,1]*v+A[0,2],1),round(A[1,0]*u+A[1,1]*v+A[1,2],1)] for u,v in ap]
if __name__=='__main__':
    if '--vien' in sys.argv:      # chỉ tính lại viền khối toà (mặt nạ sạch) và khoảng tầng theo tang(); GIỮ NGUYÊN phép đặt ảnh đã khớp trong op-san.json
        f=os.path.join(G,'op-san.json'); RA=json.load(open(f,encoding='utf8'))
        for c,o in RA.items():
            ds={k:(t,cap) for k,t,cap in tang(c,o['n'])}; assert set(ds)=={e['a'][3:7] for e in o['g']},c
            for i,e in enumerate(o['g']):
                k=e['a'][3:7]; A=np.array(e['m']).reshape(2,3); e['t'],e['c']=ds[k]
                if i: e['v']=vien(k,A)
                else: o['v']=vien(k,A)
            print(c,'viền',len(o['v']),'đỉnh, tầng điển hình',o['g'][0]['t'][0],'–',o['g'][0]['t'][-1],flush=True)
        json.dump(RA,open(f,'w'),ensure_ascii=False,separators=(',',':')); print('đã ghi lại viền trong op-san.json',len(RA),'toà'); sys.exit()
    N3=json.load(open(os.path.join(G,'..','..','du-an','The-Senique','vin1','toan-khu-3d.json'),encoding='utf8'))['toa']; n3={k.split('·')[1]:v.get('n') for k,v in N3.items()}
    RA={}
    for c in DI.T:
        if c in BO: continue
        f=DI.T[c][1]; n=int(f) if str(f).isdigit() else (n3.get(c) or 26)
        if not str(f).isdigit(): n=max([n]+[max(t) for k,t,_ in tang(c,n)])    # toà chưa rõ số tầng: ít nhất bằng tầng cao nhất có bản vẽ
        ds=tang(c,n); k0=ds[0][0]; iou,th,s,A=dat_toa(c,k0); g=[]
        for k,t,cap in ds:
            Ak=A; nd=None
            if k!=k0: B,nd=khop_anh(k,k0); Ak=A@np.vstack([B,[0,0,1]])
            h,w=mat(k).shape; e=dict(a='mb/'+k+'.webp',t=t,c=cap,w=w,h=h,m=[round(x,5) for x in Ak.flatten().tolist()])
            if k!=k0: e['v']=vien(k,Ak)
            g.append(e)
        RA[c]=dict(n=n,iou=round(iou,3),th=round(th,1),s=round(s,4),v=vien(k0,A),g=g)
        print(c,k0,'n %d iou %.3f xoay %.1f° %.4f m/px, %d nhóm tầng, viền %d đỉnh'%(n,iou,th,s,len(g),len(RA[c]['v'])),flush=True)
    json.dump(RA,open(os.path.join(G,'op-san.json'),'w'),ensure_ascii=False,separators=(',',':'))
    print('đã ghi op-san.json',len(RA),'toà')
    if '--xem' in sys.argv:      # vẽ kiểm tra: bản vẽ nắn lên sa bàn (bắc hướng lên), viền OSM màu đỏ
        ra=sys.argv[sys.argv.index('--xem')+1]; os.makedirs(ra,exist_ok=True)
        for z in sorted({DI.T[c][0] for c in RA}):
            ts=[c for c in RA if DI.T[c][0]==z]; P=np.vstack([GEO[c] for c in ts]); mn=P.min(0)-25; mx=P.max(0)+25; S=3.0; W=int((mx[0]-mn[0])*S); H=int((mx[1]-mn[1])*S)
            G2=np.array([[S,0,-mn[0]*S],[0,-S,mx[1]*S]]); out=np.full((H,W,3),255,np.uint8)
            for c in ts:
                e=RA[c]['g'][0]; A2=G2@np.vstack([np.array(e['m']).reshape(2,3),[0,0,1]]); w=cv2.warpAffine(doc(e['a'][3:7]),A2,(W,H),flags=cv2.INTER_AREA,borderValue=(255,255,255))
                v=np.array(RA[c]['v'])@G2[:,:2].T+G2[:,2]; mk=np.zeros((H,W),np.uint8); cv2.fillPoly(mk,[v.astype(np.int32)],1); mk=cv2.dilate(mk,np.ones((9,9),np.uint8)); out[mk>0]=w[mk>0]
                q=GEO[c]@G2[:,:2].T+G2[:,2]; cv2.polylines(out,[q.astype(np.int32)],True,(255,0,0),2); cv2.putText(out,c,(int(q[:,0].mean())-20,int(q[:,1].mean())),0,.8,(0,0,255),2)
            cv2.imwrite(os.path.join(ra,z+'.jpg'),cv2.cvtColor(out,cv2.COLOR_RGB2BGR))
