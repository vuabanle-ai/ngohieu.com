# Shop khối đế The Landmark tầng 1, 2 -> landmark/hinh-3d.json (nhóm kd1, kd2 của L1, L2; vienT tầng 1, 2; ảnh layout ốp sàn mb/tmkd-1, -2).
# Nguồn: "FILE PRESENT SHOP LANDMARK.pdf" (Drive SHKD LANDMARK / FILE ĐÀO TẠO), trang 33 "LAYOUT TẦNG 1", trang 39 "LAYOUT TẦNG 2" (ảnh 2402 px).
# Mã shop chép đúng chữ in trên layout (đọc từng ô phóng to); diện tích in quá nhỏ, ảnh mờ nên KHÔNG chép (không đoán).
# Khung shop: tach.py (vùng màu); phép đặt: khop.py (khối đế ôm 2 tòa chữ Y).
import json,math,numpy as np,cv2
from shapely.geometry import Polygon
from shapely.ops import unary_union
R='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/landmark/'
H=json.load(open(R+'hinh-3d.json'));S=json.load(open('tach.json'))
LOAI={'b':'Shophouse 2 tầng, tách sổ','o':'Shophouse 2 tầng, 1 sổ','y':'Shophouse 1 tầng'}
# chỉ số mảnh (tach.json) -> mã in trên layout; nhiều chỉ số = một shop bị vách chữ cắt đôi
MA={'1':{'L2.01.SH05A':[0],'L2.01.SH05':[1],'L2.01.S03':[2],'L2.01.SH06':[3],'L2.01.S02':[4],'L2.01.S06A':[5],'L2.01.S01':[6],'L2.01.S09':[7],'L2.01.S08':[8],
  'L2.01.S08A':[9],'L2.01.S10':[11],'L2.01.S11':[12],'L2.01.S012':[13],'L2.01.S23':[14,15],'L2.01.S12A':[16],'L2.01.S22':[17],'L2.01.S21':[18],'L2.01.S15A':[19],
  'L2.01.S20':[20],'L2.01.S15':[21],'L2.01.S16':[23],'L2.01.S18A':[24],'L2.01.S19':[25],
  'L1.01.S05':[26],'L1.01.S08A':[27],'L1.01.S06':[28],'L1.01.S08':[30],'L1.01.S05A':[31],'L1.01.S09':[32],'L1.01.S03':[33],'L1.01.S02':[34],'L1.01.S10':[35],
  'L1.01.S01':[36,37],'L1.01.S11':[38],'L1.01.S12':[39],'L1.01.S12A':[40],'L1.01.S16':[41],'L1.01.S15':[42],'L1.01.S15A':[43],'L1.01.S23':[44],'L1.01.S18A':[45],
  'L1.01.S22':[46],'L1.01.S18':[47],'L1.01.S21':[48],'L1.01.S19':[49],'L1.01.S20':[50]},
 '2':{'L2.02.SH05A':[0,1],'L2.02.SH05':[2],'L2.02.SH06':[3],'L2.02.S09':[4],'L2.02.S08':[5],'L2.02.S08A':[6],'L2.02.S10':[8],'L2.02.S11':[9],'L2.02.S012':[10],
  'L2.02.S12A':[11,13],'L2.02.S22':[12],'L2.02.S21':[14],'L2.02.S15A':[15],'L2.02.S20':[16],'L2.02.S15':[18],'L2.02.S16':[19],'L2.02.S18A':[20],'L2.02.S19':[21],
  'L1.02.S06A':[22],'L2.02.S18':[23],'L1.02.S05':[24],'L1.02.S08A':[25],'L1.02.S06':[26],'L1.02.S08':[28],'L1.02.S05A':[29],'L1.02.S09':[30],'L1.02.S03':[31],
  'L1.02.S10':[32],'L1.02.S02':[33],'L1.02.S01':[34,35],'L1.02.S11':[36],'L1.02.S12':[37],'L1.02.S12A':[38],'L1.02.S16':[39],'L1.02.S15A':[40],'L1.02.S15':[41],
  'L1.02.S18A':[42],'L1.02.S18':[43],'L1.02.S19':[44],'L1.02.S20':[45]}}
IMG={'1':'/home/claude/work/lmshop/im-001.png','2':'/home/claude/work/lmshop/im39-000.png'}
X0,Y0,X1,Y1=600,600,2000,1250   # vùng ảnh cắt ra ốp sàn
r2=lambda P:[[round(float(x),2),round(float(z),2)] for x,z in P]
DG='Bản vẽ chủ đầu tư in chữ quá nhỏ, chưa đọc chắc diện tích (hỏi để nhận số chính xác)'
for t in H['toa'].values():
    t['nhom']=[n for n in t['nhom'] if not str(n.get('mb','')).startswith('kd')];t['vienT']=[v for v in t.get('vienT',[]) if not v.get('kd')]
dem={}
for f in '12':
    K=json.load(open(f'khop{f}.json'));k,th=K['k'],K['th'];c,s=math.cos(th),math.sin(th);T=np.array([K['tx'],K['ty']])
    def p2m(p):
        q=(np.asarray(p,float)-T)/k;return np.c_[c*q[:,0]+s*q[:,1],-s*q[:,0]+c*q[:,1]]
    a=cv2.imread(IMG[f])[Y0:Y1,X0:X1];cv2.imwrite(R+f'mb/tmkd-{f}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,92])
    w=p2m(np.array([[X0,Y0],[X0+1000,Y0],[X0,Y0+1000]]));A,D=(w[1]-w[0])/1000;B,E=(w[2]-w[0])/1000;C,F=w[0]
    op={'w':X1-X0,'h':Y1-Y0,'m':[round(float(A),6),round(float(B),6),round(float(C),3),round(float(D),6),round(float(E),6),round(float(F),3)]}
    M=cv2.imread(f'bm{f}.png',0);cs,_=cv2.findContours((M>0).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    de=Polygon(p2m(cv2.approxPolyDP(max(cs,key=cv2.contourArea),2,True)[:,0])).buffer(0)   # khối đế cả 2 tòa
    for ma,t in H['toa'].items():
        o=[]
        for mc,ids in MA[f].items():
            if not mc.startswith(ma+'.'): continue
            g=unary_union([Polygon(S[f][i]['p']).buffer(1.5) for i in ids]).buffer(-1.5)
            if g.geom_type!='Polygon': g=max(g.geoms,key=lambda x:x.area)
            P=p2m(np.array(g.exterior.coords)[:-1]);P=Polygon(P).simplify(.15).exterior.coords[:-1]
            o.append({'c':mc,'ma':mc,'l':LOAI[S[f][ids[0]]['m']],'p':r2(P),'tt':None,'th':None,'dg':DG,'sv':None,'h':'','v':'','vt':[]})
        dem[(ma,f)]=len(o)
        t['nhom'].insert(0,{'t':[int(f)],'mb':f'kd{f}','o':o,'op':op,'anh':f'tmkd-{f}','ap':f'tầng {f} (shophouse khối đế)'})
        # khối đế chia đôi theo đường giữa 2 tòa: phần gần tòa này
        cen={m:Polygon(x['vien']).centroid for m,x in H['toa'].items()};oth=[m for m in cen if m!=ma][0]
        mx=(cen[ma].x+cen[oth].x)/2;dirx=1 if cen[ma].x>mx else -1
        half=de.intersection(Polygon([[mx,-1e3],[mx+dirx*1e3,-1e3],[mx+dirx*1e3,1e3],[mx,1e3]]))
        if half.geom_type!='Polygon': half=max(half.geoms,key=lambda x:x.area)
        t['vienT'].insert(0,{'t':[int(f)],'p':r2(Polygon(half.exterior).simplify(.3).exterior.coords[:-1]),'kd':1})
for m in H['tang']['caoT']: H['tang']['caoT'][m][0]=7.0;H['tang']['caoT'][m][1]=7.0   # brochure: shophouse khối đế tầng 1, 2 cao 7 m
for t in H['toa'].values():
    if t.get('cao'): t['cao'][0]=7.0;t['cao'][1]=7.0
for k in ('1','2'): H['vung']['khac'].pop(k,None)
json.dump(H,open(R+'hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
print(dem)
