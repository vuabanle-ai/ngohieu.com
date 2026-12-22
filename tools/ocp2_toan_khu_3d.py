"""Khối mọi tòa chung cư Vinhomes Ocean Park 2 cho sa bàn chung cư (tuỳ chọn `canh` của assets/sa-ban-cc.js) và sa bàn Ocean Park 2.
Ghi du-an/vinhomes-ocean-park-2/quanh/toan-khu-3d.json (mét quanh `tam`, trục z hướng nam), quanh/nen-cc.json (ô nét của nền mặt bằng cho nen-cc.js).
Nguồn viền tòa:
 - The Parkland: du-an/The-Parkland/hinh-3d.json (tools/parkland_hinh_3d.py)
 - Masteri Grand Coast: hinh-3d.json `bao` (điểm ảnh phối cảnh) qua phép đặt VT trong sa-ban-3d.js
 - Lumière SpringBay, Lumière Ocean Crest: Masteri-Grand-Coast/quanh/quanh.json
 - Masteri Trinity Square: 9 tòa (3 phân khu × 3): 8 tòa dò theo hình in trên mặt bằng Ocean Park 2 (màu be), tòa giữa Central Square bị biển tên che nên dò theo móng trên ảnh Esri. Số tòa, 27 tầng: các báo, masterisehomes.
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
        them(q['ten'],ten,[xz(*(M@[x,y,1])) for x,y in t['p']],27,'crest','Lumiere-Ocean-Crest/' if oc else '',
             'Masterise Homes, 4 tòa cao 27 tầng phía nam hồ Wonder Wave Park.' if oc else 'Masterise Homes, 4 tòa cao 27 tầng phía bắc hồ Wonder Wave Park. Mặt tiền minh họa.')
g=json.load(open(G+'Ocean-City/lots-ocean-city.json'))['meta']['grounds'][1]
a=cv2.imread(G+'vinhomes-ocean-park-2/nen-ocp2.webp');h,w=a.shape[:2];c=np.array(g['corners']);U=(c[1]-c[0])/w;V=(c[3]-c[0])/h
x0,y0,x1,y1=884,693,1577,1649
mk=(np.abs(a[y0:y1,x0:x1].astype(int)-[160,185,226]).max(2)<14).astype(np.uint8)*255
mk=cv2.morphologyEx(mk,cv2.MORPH_CLOSE,np.ones((5,5)));T=[]
for k in cv2.findContours(mk,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)[0]:
    if cv2.contourArea(k)<400: continue
    q=cv2.approxPolyDP(k,2.2,True)[:,0,:];T.append((float(q[:,1].mean()),[xz(*oc2m(*(c[0]+U*(x+x0)+V*(y+y0)))) for x,y in q]))
mong=[(245,448),(312,402),(385,366),(412,398),(424,440),(486,482),(508,562),(468,588),(404,546),(330,536),(272,530)]   # ảnh Esri cắt (x3)
T.append((560,[xz(11796500+(x/3+370-252)/801*800,2385900-(y/3+400-10)/902*900) for x,y in mong]))
T.sort(key=lambda t:t[0]);assert len(T)==9,len(T)
for i,(_,p) in enumerate(T):
    s=['Northern','Central','Southern'][i//3]
    them('Masteri Trinity Square',f'{s} Square {i%3+1}',p,27,'coast','','Masterise Homes, 9 tòa cao 27 tầng, 3 phân khu Northern, Central, Southern Square, cạnh Công viên trung tâm Empire Park. Mặt tiền minh họa.',['Masteri Trinity',f'{s} Square'])
D=G+'vinhomes-ocean-park-2/quanh/'
json.dump({'nguon':'Các tòa chung cư Vinhomes Ocean Park 2 (tools/ocp2_toan_khu_3d.py); chiều cao theo số tầng công bố, minh họa.','tam':TAM,'lat':LAT,'tang':{'h1':5.5,'h':3.3},'toa':toa,'kt':kt},open(D+'toan-khu-3d.json','w'),ensure_ascii=False,separators=(',',':'))
da={}
for k,t in toa.items(): da.setdefault(k.split('·')[0],[]).append(np.mean(t['vien'],0))
nh=[[k,len(v),*[round(q,1) for q in (TAM[0]+np.mean(v,0)[0]*K,TAM[1]-np.mean(v,0)[1]*K)]] for k,v in da.items()]
json.dump({'nhan':nh,'g':[[round(v,2) for v in oc2m(*p)] for p in g['corners']],'t':g['tiles']},open(D+'nen-cc.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(toa),'tòa',{k.split('·')[0]:sum(x.startswith(k.split('·')[0]+'·') for x in toa) for k in toa})
if '--xem' in sys.argv:
    q=cv2.resize(a,None,fx=.5,fy=.5);iv=np.linalg.inv(np.c_[U,V])
    for t in toa.values():
        P=[]
        for x,z in t['vien']:
            X=TAM[0]+x*K;Y=TAM[1]-z*K;px=((X+RR)/2/RR*N15-26026*256-699.4158)/S15;pz=((RR-Y)/2/RR*N15-14428*256-510.7424)/S15;P.append(iv@(np.array([px,pz])-c[0])*.5)
        cv2.fillPoly(q,[np.array(P,np.int32)],(0,0,220))
    cv2.imwrite(sys.argv[sys.argv.index('--xem')+1],q)
