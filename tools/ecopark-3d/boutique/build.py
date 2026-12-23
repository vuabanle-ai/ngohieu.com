"""Swanlake Boutique (Ecopark): 3 tòa B1, B2, B3 trung tầng xen giữa các tòa Landmark / Onsen.
Nguồn: "TMB B123 rev6 27102021.pdf" (Drive 1. ECOPARK / TRUNG TẦNG / SWANLAKE BOUTIQUE; 4 trang tầng 3, 05A, 5, 6, dùng chung cho B1, B2, B3; tầng 01, 02 cao 7,0 m, tầng 03 – 06 3,5 m theo sơ đồ cắt tầng in trên trang).
Khung căn: tach.py (vùng tô màu quanh nhãn căn), tỉ lệ m/px theo DT tim tường in trên sơ đồ, các trang khớp nhau theo căn Studio x03.
Vị trí: sơ đồ "Tổng mặt bằng" nhỏ trên trang (dung.py, dat.py): 2 tòa Landmark + 3 tòa Onsen khớp khối đã dựng (lệch 0,5 – 5,5 m), ô tòa Boutique = ô sẫm giữa các tòa, đặt viền tầng 3 vào ô (IoU 0,6 – 0,74). Minh họa, lệch vài mét."""
import json,math,os,numpy as np,fitz
from shapely.geometry import Polygon
D=os.path.dirname(os.path.abspath(__file__))+'/';R='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/'
PDF='/home/claude/work/bq/src/tmb.pdf'
L=json.load(open(D+'loc.json'));DAT=json.load(open(D+'dat.json'));K=json.load(open(D+'khung.json'));N=json.load(open(D+'nhan.json'))
# lo.json, dat.json tính trong khung toan-khu-3d có tâm này (toan_khu_3d.py đổi tâm khi thêm tòa, nên ghi cố định)
T0=[11791837.96, 2386673.13];LAT=20.9563381;k=1/math.cos(math.radians(LAT))
TANG=['01','02','03','05A','05','06'];CAO=[7.0,7.0,3.5,3.5,3.5,3.5]
TR={'0':('03','boutique-3','tầng 3'),'1':('05A','boutique-5a','tầng 05A'),'2':('05','boutique-5','tầng 5'),'3':('06','boutique-6','tầng 6')}
W6=6000;W2=K['0']['W']
def Fw(d):   # local mét bản vẽ -> mét khung toan-khu
    g=math.radians(d['g']);c,s=math.cos(g),math.sin(g);Rm=np.array([[c,-s],[s,c]])@np.diag([1,d['fl']])
    return Rm,np.array(d['t'])
cen=np.mean([Polygon(np.array(L['V']['0'])@Fw(d)[0].T+Fw(d)[1]).centroid.coords[0] for d in DAT.values()],0)
TAM=[T0[0]+cen[0]*k,T0[1]-cen[1]*k]
H={'nguon':__doc__.split('\n')[1],'tam':[round(TAM[0],2),round(TAM[1],2)],'lat':LAT,'duong':[],'tang':{'h1':7.0,'h':3.5,'de':2,'caoT':{}},'toa':{}}
r2=lambda P:[[round(x,2),round(z,2)] for x,z in P]
for ma,d in DAT.items():
    Rm,t=Fw(d);w=lambda P:np.asarray(P,float)@Rm.T+t-cen
    nhom=[];vt=[]
    for i,(tg,anh,ap) in TR.items():
        S=L['S'][i];O=np.array(L['O'][i]);f=W6/W2
        o=[]
        for code,p in K[i]['unit'].items():
            suf=code[len(tg) if code.startswith(tg) else 1:] if len(code)>3 or i!='0' else code[1:]
            if i=='0': suf=code[1:]
            elif i=='1': suf=code[3:]
            else: suf=code[1:]
            a=N[i][code][3].split();tt,th=a[0],a[2];sv=a[4].replace('m2','')
            o.append({'c':suf,'l':'','p':r2(w((np.array(p)-O)*S)),'tt':tt,'th':th,'sv':sv,'h':'','v':'','vt':[]})
        A=Rm*S/f;b=t-cen-Rm@(O*S)
        nhom.append({'t':[TANG.index(tg)+1],'mb':tg.lower(),'o':o,'op':{'w':W6,'h':int(round(K[i]['H']*f)),'m':[round(A[0,0],7),round(A[0,1],7),round(b[0],3),round(A[1,0],7),round(A[1,1],7),round(b[1],3)]},'anh':anh,'ap':ap})
        if i!='0': vt.append({'t':[TANG.index(tg)+1],'p':r2(w(np.array(L['V'][i])))})
    H['toa'][ma]={'ten':['TÒA '+ma,'6 tầng'],'vien':r2(w(np.array(L['V']['0']))),'n':6,'nhom':nhom,'vienT':vt,'cao':CAO}
    H['tang']['caoT'][ma]=CAO
os.makedirs(R+'boutique/mb',exist_ok=True)
d_=fitz.open(PDF)
for i,(tg,anh,ap) in TR.items():
    p=d_[int(i)];z=W6/p.rect.width;pix=p.get_pixmap(matrix=fitz.Matrix(z,z),alpha=False)
    from PIL import Image;Image.frombytes('RGB',(pix.width,pix.height),pix.samples).save(R+'boutique/mb/'+anh+'.webp',quality=86,method=4)
json.dump(H,open(R+'boutique/hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
print({m:[ (n['mb'],[u['c'] for u in n['o']]) for n in t['nhom']] for m,t in H['toa'].items()}['B1'])
# hướng, tầm view (view.py như các khu khác), dữ liệu trang
import sys;sys.path.insert(0,os.path.dirname(D.rstrip('/')))
import view
from shapely.ops import unary_union
KM=1/math.cos(math.radians(LAT));TM=np.array(H['tam'])
V=view.Vat(lambda M:np.c_[(M[:,0]-TM[0])/KM,(TM[1]-M[:,1])/KM],KM)
V.b=V.b+[('tòa '+t,Polygon(H['toa'][t]['vien'])) for t in H['toa']]
for t,T in H['toa'].items():
    for nh in T['nhom']:
        ps={u['c']:Polygon(u['p']) for u in nh['o']};out=unary_union([q.buffer(3.2,join_style=2) for q in ps.values()]).buffer(-3.2,join_style=2)
        if out.geom_type!='Polygon': out=max(out.geoms,key=lambda g:g.area)
        for u in nh['o']: u['h'],u['v'],u['vt']=V.tinh(ps[u['c']],out,t)
H['vung']={'toa':{t:{'tang':TANG} for t in H['toa']},'khac':{'01':'Tầng 01, 02 (cao 7,0 m mỗi tầng theo sơ đồ cắt tầng) là khối đế, sơ đồ không có mặt bằng căn hộ.','02':'Tầng 01, 02 (cao 7,0 m mỗi tầng theo sơ đồ cắt tầng) là khối đế, sơ đồ không có mặt bằng căn hộ.'}}
json.dump(H,open(R+'boutique/hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
print('hướng mẫu',[(u['c'],u['h'],u['v']) for u in H['toa']['B1']['nhom'][0]['o']])
