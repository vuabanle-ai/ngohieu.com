"""Khối mọi tòa chung cư Vinhomes Ocean Park 2 và Ocean Park 3 cho sa bàn chung cư (tuỳ chọn `canh` của assets/sa-ban-cc.js) và sa bàn Ocean Park 2.
Ghi du-an/vinhomes-ocean-park-2/quanh/toan-khu-3d.json (mét quanh `tam`, trục z hướng nam), quanh/nen-cc.json (ô nét của nền mặt bằng cho nen-cc.js).
Nguồn viền tòa:
 - The Parkland: du-an/The-Parkland/hinh-3d.json (tools/parkland_hinh_3d.py)
 - Masteri Grand Coast: hinh-3d.json `bao` (điểm ảnh phối cảnh) qua phép đặt VT trong sa-ban-3d.js
 - Lumière SpringBay, Lumière Ocean Crest: Masteri-Grand-Coast/quanh/quanh.json
 - Masteri Trinity Square: Masteri-Trinity-Square/hinh-3d.json (tools/mts_hinh_3d.py), 9 tòa 27 tầng.
Chạy: python3 tools/ocp2_toan_khu_3d.py [--xem anh.png]"""
import json,os,sys,math
import numpy as np,cv2
G=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))+'/du-an/'
RR=20037508.342789244;N15=256*2**15;S15=.224147382
# mét bản đồ chung Ocean City <-> web mercator (GEO trong sa-ban.js Ocean Park 2, đã đối chiếu dãy nhà trên ảnh Esri)
oc2m=lambda x,z:((S15*x+699.4158+26026*256)/N15*2*RR-RR,RR-(S15*z+510.7424+14428*256)/N15*2*RR)
TAM=[11797300.0,2385500.0];LAT=20.9465;K=1/math.cos(math.radians(LAT))
xz=lambda X,Y:[round((X-TAM[0])/K,1),round((TAM[1]-Y)/K,1)]
MT={'crest':{'url':'/du-an/vinhomes-ocean-park-2/quanh/mt-crest.webp?v=1','rong':24,'tang':20},'coast':{'url':'/du-an/vinhomes-ocean-park-2/quanh/mt-coast.webp?v=1','rong':26,'tang':24},'park':{'url':'/du-an/The-Parkland/mat-tien.webp?v=1','rong':26.6,'tang':5}}
toa={};kt={}
def them(da,ma,p,n,mt,d3,ghi,ten=None):
    k=f'{da}·{ma}';toa[k]={'ten':ten or [da,ma],'vien':p,'n':n,'mt':MT[mt]};kt[k]={'d3':d3,'khu':da+' · '+(ma[:-2] if 'Trinity' in da else ma),'ghi':ghi}
H=json.load(open(G+'The-Parkland/hinh-3d.json'));KP=1/math.cos(math.radians(H['lat']))
for m,t in H['toa'].items():
    p=next((v['p'] for v in t.get('vienT',[]) if 1 not in v['t'] and len(v['t'])>3),t['vien'])
    them('The Parkland','Tòa '+m,[xz(H['tam'][0]+x*KP,H['tam'][1]-z*KP) for x,z in t['vien']],t['n'],'park','The-Parkland/','MIK Group, giai đoạn 1 gồm 9 tòa, đang bán 8 tòa (M2 chưa mở bán). Có mặt bằng từng tầng, bảng giá từng căn.')
for b in H['khoi']:
    them('The Parkland','Tòa M2',[xz(H['tam'][0]+x*KP,H['tam'][1]-z*KP) for x,z in b['vien']],b['n'],'park','The-Parkland/','Tòa chưa mở bán, khối minh họa.')
VT=np.array([[.0737185,-.1817855,11798185.16],[-.1727414,-.0657494,2386389.99]])
for m,t in json.load(open(G+'Masteri-Grand-Coast/hinh-3d.json'))['toa'].items():
    them('Masteri Grand Coast','Tòa '+m,[xz(*(VT@[x,y,1])) for x,y in t['bao']],27,'coast','Masteri-Grand-Coast/','Masterise Homes, 7 tòa cao 27 tầng bên hồ Wonder Wave Park.')
for q in json.load(open(G+'Masteri-Grand-Coast/quanh/quanh.json')):
    M=np.array(q['m']).reshape(2,3);oc='Crest' in q['ten'];i=0
    for t in q['toa']:
        ten=t['ten']
        if ten=='Chưa mở bán': i+=1;ten=f'Chưa mở bán {i}'
        them(q['ten'],ten,[xz(*(M@[x,y,1])) for x,y in t['p']],27,'crest','Lumiere-Ocean-Crest/' if oc else 'Lumiere-Spring-Bay/',
             'Masterise Homes, 4 tòa cao 27 tầng phía nam hồ Wonder Wave Park.' if oc else 'Masterise Homes, 4 tòa cao 27 tầng phía bắc hồ Wonder Wave Park. Mặt tiền minh họa.')
g=json.load(open(G+'Ocean-City/lots-ocean-city.json'))['meta']['grounds'][1]
a=cv2.imread(G+'vinhomes-ocean-park-2/nen-ocp2.webp');h,w=a.shape[:2];c=np.array(g['corners']);U=(c[1]-c[0])/w;V=(c[3]-c[0])/h
# 30/12/2026: viền 9 tòa lấy từ du-an/Masteri-Trinity-Square/hinh-3d.json (tools/mts_hinh_3d.py, theo mặt bằng tầng và tổng mặt bằng chủ đầu tư), không dò trên mặt bằng khu nữa
HT=json.load(open(G+'Masteri-Trinity-Square/hinh-3d.json'));KT=1/math.cos(math.radians(HT['lat']));PKT={'N':'Northern Square','C':'Central Square','S':'Southern Square'}
for m,t in HT['toa'].items():
    them('Masteri Trinity Square','Tòa '+m,[xz(HT['tam'][0]+x*KT,HT['tam'][1]-z*KT) for x,z in t['vien']],27,'coast','Masteri-Trinity-Square/','Masterise Homes, 9 tòa cao 27 tầng, 3 phân khu Northern, Central, Southern Square, cạnh công viên trung tâm Empire Park. Hàng chuyển nhượng.',['Masteri Trinity','Tòa '+m])
    kt['Masteri Trinity Square·Tòa '+m]['khu']='Masteri Trinity Square · '+PKT[m[0]]
# ---- Ocean Park 3 (anh Hiếu yêu cầu 23/12/2026: hiện hết các dự án chung cư ở Vin 2, Vin 3) ----
# mã tòa theo tổng mặt bằng chủ đầu tư (30/12/2026, tools/mel_hinh_3d.py dùng các khoá này để đặt tòa, đừng đổi tên khoá)
TEN_MEL={'The Spark 1': 'S1', 'The Spark 2': 'S2', 'The Spark 3': 'S3', 'The Vision 1': 'V1', 'The Vision 2': 'V3', 'The Vision 3': 'V2', 'The Vision 4': 'V3A', 'The Flow 1': 'F1', 'The Flow 2': 'F2', 'The Flow 3': 'F3'}
# Masteri Era Landmark: 10 tòa 28 tầng (cafeland.vn, thuviennhadat.vn), viền dò theo hình in trên mặt bằng Ocean Park 3 (màu nâu trên nền cây xanh).
# Phân khu theo mặt bằng tổng thể chủ đầu tư (mel-ldp.masterisehomes.com/uploads/img_floor_1a3dc30db3.webp, in tên The SPARK, The VISION, The FLOW):
# 10 tòa xếp bắc -> nam = 3 tòa The Spark, 4 tòa The Vision, 3 tòa The Flow (khớp dáng và hướng từng tòa, lệch dưới 7 m). Chủ đầu tư không ghi mã từng tòa nên chỉ đánh số thứ tự trong phân khu.
g3=json.load(open(G+'Ocean-City/lots-ocean-city.json'))['meta']['grounds'][0]
b3=cv2.imread(G+'vinhomes-ocean-park-3/nen-ocp3.webp');h3,w3=b3.shape[:2];c3=np.array(g3['corners']);U3=(c3[1]-c3[0])/w3;V3=(c3[3]-c3[0])/h3
hs=cv2.cvtColor(b3,cv2.COLOR_BGR2HSV);nau=cv2.inRange(hs,(6,60,130),(20,170,240));xanh=cv2.inRange(hs,(36,90,90),(56,255,220))
xanh=cv2.morphologyEx(xanh,cv2.MORPH_CLOSE,np.ones((61,61)));nau=cv2.morphologyEx(nau,cv2.MORPH_OPEN,np.ones((5,5)));E=[]
for k in cv2.findContours(nau,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)[0]:
    if not 600<cv2.contourArea(k)<9000: continue
    x,y,w1,h1=cv2.boundingRect(k)
    if not(780<x<1400 and 2700<y<3750) or min(w1,h1)<25: continue
    E.append((y,[xz(*oc2m(*(c3[0]+U3*u+V3*v))) for u,v in cv2.approxPolyDP(k,2.2,True)[:,0,:]],k))
E.sort(key=lambda t:t[0])
if '--xem3' in sys.argv:
    q=b3[2650:3800,700:1500].copy();[cv2.drawContours(q,[k-[700,2650]],-1,(255,0,0),3) for _,_,k in E];cv2.imwrite(sys.argv[sys.argv.index('--xem3')+1],q)
    print([(t[0],cv2.contourArea(t[2])) for t in E])
assert len(E)==10,len(E)
PK=[('The Spark',3),('The Vision',4),('The Flow',3)];PKE=[(t,j+1) for t,n in PK for j in range(n)]
for i,(_,p,_k) in enumerate(E):
    t,j=PKE[i]
    TT=TEN_MEL[f'{t} {j}'];them('Masteri Era Landmark',f'{t} {j}',p,28,'coast','Masteri-Era-Landmark/','Masterise Homes, Ocean Park 3, 10 tòa cao 28 tầng, 3 phân khu The Spark, The Vision, The Flow. Hàng chuyển nhượng.',['Masteri Era','Tòa '+TT]);kt[f'Masteri Era Landmark·{t} {j}']['khu']='Masteri Era Landmark · Tòa '+TT
# The CityOn: 4 tòa trong Imperia-The-Cityon/mat-bang.json (kinh, vĩ độ): A2 đang bán, 3 tòa sắp mở bán
CO=json.load(open(G+'Imperia-The-Cityon/mat-bang.json'));mer=lambda lo,la:(lo/180*RR,math.log(math.tan(math.pi/4+math.radians(la)/2))/math.pi*RR)
them('The CityOn','Tòa A2',[xz(*mer(*q)) for q in CO['canh']['podium']],35,'park','Imperia-The-Cityon/','MIK Group, Ocean Park 3. Tòa A2 đang mở bán, có bảng giá từng căn.')
for i,q in enumerate([b for b in CO['canh']['blocks'] if b['kind']=='soon']):
    them('The CityOn',f'Sắp mở bán {i+1}',[xz(*mer(*v)) for v in q['ring']],35,'park','Imperia-The-Cityon/','MIK Group, Ocean Park 3. Tòa sắp mở bán, khối minh họa.',['The CityOn','Sắp mở bán'])
D=G+'vinhomes-ocean-park-2/quanh/'
json.dump({'nguon':'Các tòa chung cư Vinhomes Ocean Park 2 (tools/ocp2_toan_khu_3d.py); chiều cao theo số tầng công bố, minh họa.','tam':TAM,'lat':LAT,'tang':{'h1':5.5,'h':3.3},'toa':toa,'kt':kt},open(D+'toan-khu-3d.json','w'),ensure_ascii=False,separators=(',',':'))
da={}
for k,t in toa.items(): da.setdefault(k.split('·')[0],[]).append(np.mean(t['vien'],0))
nh=[[k,len(v),*[round(q,1) for q in (TAM[0]+np.mean(v,0)[0]*K,TAM[1]-np.mean(v,0)[1]*K)]] for k,v in da.items()]
json.dump({'nhan':nh,'g':[[round(v,2) for v in oc2m(*p)] for p in g['corners']],'t':g['tiles'],'g3':[[round(v,2) for v in oc2m(*p)] for p in g3['corners']],'t3':g3['tiles']},open(D+'nen-cc.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(toa),'tòa',{k.split('·')[0]:sum(x.startswith(k.split('·')[0]+'·') for x in toa) for k in toa})
if '--xem' in sys.argv:
    q=cv2.resize(a,None,fx=.5,fy=.5);iv=np.linalg.inv(np.c_[U,V])
    for t in toa.values():
        P=[]
        for x,z in t['vien']:
            X=TAM[0]+x*K;Y=TAM[1]-z*K;px=((X+RR)/2/RR*N15-26026*256-699.4158)/S15;pz=((RR-Y)/2/RR*N15-14428*256-510.7424)/S15;P.append(iv@(np.array([px,pz])-c[0])*.5)
        cv2.fillPoly(q,[np.array(P,np.int32)],(0,0,220))
    cv2.imwrite(sys.argv[sys.argv.index('--xem')+1],q)
