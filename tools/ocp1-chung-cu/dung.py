# Dựng trang du-an/vinhomes-ocean-park/chung-cu/index.html: sa bàn Vinhomes Ocean Park 1 (từ 02/01/2027 là trang DUY NHẤT của dự án,
# gộp cả sa bàn tổng cũ: phân khu thấp tầng, tiện ích, Malibu Walk ở khu_them.py; trang du-an/vinhomes-ocean-park/ chỉ còn chuyển hướng về đây).
# Chạy: python3 tools/ocp1-chung-cu/dung.py  rồi  python3 tools/seo.py
# Sửa số liệu tòa, khu ở data_info.py; hình khối, đường, nước ở data_geo.py; giao diện ở template.html.
# Mặt bằng tầng ốp lên sàn 3D: python3 tools/ocp1-chung-cu/op_san.py (ghi op-san.json) rồi mới chạy tệp này.
# ten-anh.json: tên ảnh trong mb/ (m001.webp…) -> tên tệp gốc. Thêm ảnh mới: đặt vào mb/, thêm dòng vào ten-anh.json.
import json, math, re, os, sys
G=os.path.dirname(os.path.abspath(__file__)); os.chdir(G); sys.path.insert(0,G)
RA=os.path.join(G,'..','..','du-an','vinhomes-ocean-park','chung-cu','index.html')
from data_geo import *
from data_info import *
KX=math.cos(math.radians(21))*111320/1e6; KY=110574/1e6
def mu(s): # µdeg "lat,lon" -> m [x,y]
    return [[round(int(b)*KX,1), round(int(a)*KY,1)] for a,b in (p.split(',') for p in s.split())]
def m(s): return [[int(a),int(b)] for a,b in (p.split(',') for p in s.split())]
def centroid(p):
    a=cx=cy=0
    for i in range(len(p)-1):
        c=p[i][0]*p[i+1][1]-p[i+1][0]*p[i][1]; a+=c; cx+=(p[i][0]+p[i+1][0])*c; cy+=(p[i][1]+p[i+1][1])*c
    return [round(cx/(3*a),1), round(cy/(3*a),1)] if a else p[0]
def rect(cx,cy,L,W,deg):
    r=math.radians(deg); ux,uy=math.cos(r),math.sin(r); vx,vy=-uy,ux
    c=[(-L/2,-W/2),(L/2,-W/2),(L/2,W/2),(-L/2,W/2),(-L/2,-W/2)]
    return [[round(cx+a*ux+b*vx,1), round(cy+a*uy+b*vy,1)] for a,b in c]
geo={}
for line in BLD.strip().split('\n'):
    c,lv,pp=line.split('|'); geo[c]=mu(pp)
# 10 tòa Masteri Lakeside, Lumière Orient Pearl, The Senique: viền thật lấy từ bộ khối 3D Ocean Park 1 (du-an/The-Senique/vin1/toan-khu-3d.json)
RR=6378137.0; TAM3=[11794351,2392034]; KS3=1/math.cos(math.radians(21.0013))
def canh2m(x,z):   # mét cảnh 3D -> mét sa bàn 2D (y lên bắc)
    X=TAM3[0]+x*KS3; Y=TAM3[1]-z*KS3
    return [round((math.degrees(X/RR)-105.930)*1e6*KX,1), round((math.degrees(2*math.atan(math.exp(Y/RR))-math.pi/2)-20.986)*1e6*KY,1)]
def m2canh(x,y):
    lon=x/1e6/KX+105.930; lat=y/1e6/KY+20.986
    return [round((math.radians(lon)*RR-TAM3[0])/KS3,1), round((TAM3[1]-RR*math.log(math.tan(math.pi/4+math.radians(lat)/2)))/KS3,1)]
H3=json.load(open(os.path.join(G,'..','..','du-an','The-Senique','vin1','toan-khu-3d.json'),encoding='utf8'))['toa']
DOI3={'Lumière Orient Pearl·61':'Foresta 1','Lumière Orient Pearl·62':'Foresta 2','The Senique·S1':'Senique 1','The Senique·S2':'Senique 2','The Senique·SP':'Senique Premier'}
K3={DOI3.get(k,k.split('·')[1]):k for k in H3}
assert set(K3)==set(T), set(K3)^set(T)
# Khối 3D gốc đặt theo tổng mặt bằng cũ, khớp quanh The Senique; càng xuống nam càng lệch so với OpenStreetMap (tới khoảng 60 m).
# 10 tòa lấy viền từ đó được dời theo độ lệch của 3 tòa OpenStreetMap gần nhất để nằm đúng chỗ trên nền của trang này.
ct3={c:centroid((lambda v:v+v[:1])([canh2m(*p) for p in H3[K3[c]]['vien']])) for c in T}
lech={c:(centroid(geo[c])[0]-ct3[c][0],centroid(geo[c])[1]-ct3[c][1]) for c in geo}
print('lệch khối OSM so với khối 3D gốc (m): tb %.0f, lớn nhất %.0f'%(sum(math.hypot(*d) for d in lech.values())/len(lech),max(math.hypot(*d) for d in lech.values())))
for c in ILL:
    gan=sorted(lech,key=lambda o:math.hypot(ct3[o][0]-ct3[c][0],ct3[o][1]-ct3[c][1]))[:3]; dx=sum(lech[o][0] for o in gan)/3; dy=sum(lech[o][1] for o in gan)/3
    v=[[round(x+dx,1),round(y+dy,1)] for x,y in (canh2m(*p) for p in H3[K3[c]]['vien'])]; geo[c]=v+v[:1]; print('  ',c,'dời',round(dx),round(dy),'theo',gan)
# 8 toà có khung từng căn (can_3d.py): hình toà lấy đúng viền mặt bằng của dự án, để bản 2D, 3D và mặt bằng tầng trùng nhau
if os.path.exists(os.path.join(os.path.dirname(RA),'can-3d.json')):
    for c,t in json.load(open(os.path.join(os.path.dirname(RA),'can-3d.json'),encoding='utf8'))['toa'].items(): geo[c]=t['v']+t['v'][:1]
def key(c): return [int(x) if x.isdigit() else x for x in re.split(r'(\d+)',c)]
towers=[]
for c in sorted(T,key=lambda c:(list(ZONES).index(T[c][0]),key(c))):
    z,f,u,pf,l,b,sh,img,src=T[c]
    assert c in geo, c
    lb=c.replace('Senique ','S').replace('Premier','Premier').replace('Palma ','Palma ').replace('Foresta ','Foresta ')
    if c=='Senique Premier': lb='Premier'
    towers.append(dict(c=c,z=z,p=geo[c],m=centroid(geo[c]),lb=lb,f=str(f),u=u,pf=pf,l=l,b=b,sh=sh,img=img,si=SHOP.get(c,[]),src=src,sub=SUB.get(c,''),h=HAND.get(c,''),ill=0))
assert len(towers)==66 and not (set(geo)-set(T)), set(geo)-set(T)
zones={}
LOFF={'s2':(0,0),'s1':(0,0)}
for k,z in ZONES.items():
    ts=[t for t in towers if t['z']==k]
    xs=[q[0] for t in ts for q in t['p']]; ys=[q[1] for t in ts for q in t['p']]
    z=dict(z); z['lx']=round((min(xs)+max(xs))/2); z['ly']=round((min(ys)+max(ys))/2); zones[k]=z
# chỉnh tay vị trí nhãn khu để không đè nhau
zones['s2']['lx'],zones['s2']['ly']=1210,585
zones['s1']['lx'],zones['s1']['ly']=1270,985
zones['mw']['lx'],zones['mw']['ly']=1560,905
zones['lum']['lx'],zones['lum']['ly']=1640,1560
zones['zen']['lx'],zones['zen']['ly']=1330,1690
zones['pav']['lx'],zones['pav']['ly']=1560,1900
zones['lake']['lx'],zones['lake']['ly']=1840,2030
zones['sen']['lx'],zones['sen']['ly']=2150,1700
allx=[q[0] for t in towers for q in t['p']]; ally=[q[1] for t in towers for q in t['p']]
data=dict(zones=zones,towers=towers,
  water=[dict(n=l.split('|')[0],p=m(l.split('|')[1])) for l in WATER.strip().split('\n')],
  roads=[dict(k=l.split('|')[0],p=m(l.split('|')[1])) for l in ROADS.strip().split('\n')],
  sites=[dict(z=l.split('|')[0],p=m(l.split('|')[1])) for l in SITES.strip().split('\n')],
  other=[dict(n=l.split('|')[0],p=mu(l.split('|')[1])) for l in OTHER.strip().split('\n')],
  labels=[dict(t='Hồ Ngọc Trai',x=2150,y=760),dict(t='Hồ San Hô',x=800,y=735,r=-48),dict(t='Đại học VinUni',x=1640,y=250),
          dict(t='Đường Lý Thánh Tông',x=870,y=1590,r=-33),dict(t='Đường Đại Tây Dương',x=2420,y=1600,r=38.5),dict(t='Đường Hải Đăng',x=745,y=1205,r=46),
          dict(t='Nhà xe',x=1675,y=1560-0,r=0) if False else dict(t='Đường Biển Hồ',x=1500,y=1330,r=54)],
  box=[min(allx)-40,min(ally)-40,max(allx)+40,max(ally)+40], shopsrc=SHOPSRC, tmb=json.load(open('tmb.json')))
# bản đồ 3D (assets/sa-ban-cc.js): cảnh mét quanh tâm khu, x sang đông, z sang nam; mặt tiền ảnh thật và số tầng lấy từ bộ khối 3D Ocean Park 1
_cx=round((min(allx)+max(allx))/2); _cy=round((min(ally)+max(ally))/2); _lon=_cx/1e6/KX+105.930; _lat=_cy/1e6/KY+20.986
_v=H3['The Zenpark·R1.01']['vien']; _s=1 if sum(_v[i][0]*_v[(i+1)%len(_v)][1]-_v[(i+1)%len(_v)][0]*_v[i][1] for i in range(len(_v)))>0 else -1
data['h3']=dict(s=_s,c=[_cx,_cy],lat=round(_lat,5),tam=[round(math.radians(_lon)*RR,1),round(RR*math.log(math.tan(math.pi/4+math.radians(_lat)/2)),1)],
  n={t['c']:(int(t['f']) if str(t['f']).isdigit() else H3[K3[t['c']]].get('n') or 26) for t in towers}, mt={t['c']:H3[K3[t['c']]].get('mt') for t in towers})
# mặt bằng tầng ốp lên sàn trong bản đồ 3D (op_san.py): viền toà theo bản vẽ, nhóm tầng + phép đặt ảnh
OP=json.load(open('op-san.json',encoding='utf8'))
NS=json.load(open('nhan-san.json')) if os.path.exists('nhan-san.json') else {}     # cỡ ảnh ốp sàn, số ô nhãn A/B (nhan_san.py)
MBD=os.path.join(os.path.dirname(RA),'mb')
VN='3'      # ?v= của ảnh ốp sàn nNNN*.webp: đổi ảnh thì tăng số (máy chủ nhớ ảnh cũ, kể cả lỗi 404, tới 4 giờ)
for t in towers:
    o=OP.get(t['c'])
    if o:
        for g in o['g']:   # ảnh ốp sàn có nhãn căn (nhan_san.py): mb/nNNN.webp, làm trên bản vẽ nét nhất nên cỡ ảnh khác mNNN: đổi cỡ và phép đặt theo
            k=g['a'][3:7]
            if os.path.exists(os.path.join(MBD,'n'+k[1:]+'.webp')):
                g['n']='mb/n'+k[1:]+'.webp?v='+VN; q=NS.get(k)
                if q and (q['w'],q['h'])!=(g['w'],g['h']):
                    fx,fy=q['w']/g['w'],q['h']/g['h']; m=g['m']
                    g['m']=[round(m[0]/fx,5),round(m[1]/fy,5),m[2],round(m[3]/fx,5),round(m[4]/fy,5),m[5]]; g['w'],g['h']=q['w'],q['h']
        if t['c'] in AB:   # ô nhãn có dòng A, B chia theo tầng: mỗi khoảng tầng dùng ảnh đã cắt còn đúng dòng của nó (nNNNa, nNNNb)
            gs=[]
            for g in o['g']:
                con=list(g['t']); k=g['a'][3:7]
                for (f0,f1),c in zip(AB[t['c']],'ab'):
                    n='mb/n'+k[1:]+c+'.webp'; fs=[f for f in con if f0<=f<=f1]
                    if g.get('n') and fs and os.path.exists(os.path.join(os.path.dirname(RA),n)):
                        gs.append(dict(g,t=fs,n=n+'?v='+VN)); con=[f for f in con if f not in fs]
                if con: gs.append(dict(g,t=con))
            o['g']=gs
        t['o3']=dict(v=o['v'],g=o['g']); data['h3']['n'][t['c']]=o['n']
# phí dịch vụ (data_info.PHI): từng toà và từng khu
for k,ds in PHI.items():
    zones[k]['phi']=[[a,b] for a,b,_ in ds]
    for t in towers:
        if t['z']!=k: continue
        for a,b,c in ds:
            if (c and t['c'] in c) or (not c and 'phi' not in t): t['phi']=b
        for a,b,c in ds:
            if c and t['c'] in c: t['phi']=b
assert all('phi' in t for t in towers if t['z'] in PHI)
data['phighi']=PHI_GHI
for t in towers:
    if t['c'] in AB:   # dòng A, B trong ô nhãn áp dụng cho tầng nào; ab1 = có ô chỉ in một cặp số cho cả A và B
        t['ab']=AB[t['c']]
        if any(NS.get(g['a'][3:7],{}).get('mot') for g in OP[t['c']]['g']): t['ab1']=1
# khu shop thương mại dịch vụ (tmdv.py): nền khu, dãy nhà, từng căn HD09-SP
if os.path.exists('tmdv.json'): data['tm']=json.load(open('tmdv.json',encoding='utf8'))
# phần gộp từ sa bàn tổng Ocean Park 1 cũ (khu_them.py): Malibu Walk, 4 phân khu thấp tầng, tiện ích lớn. Xếp SAU các khu shop để bấm trúng khu shop trước
if os.path.exists('khu-them.json'):
    data['tm']=data.get('tm',[])+json.load(open('khu-them.json',encoding='utf8'))
    data['labels']=[l for l in data['labels'] if l['t']!='Đại học VinUni']   # đã có nhãn bấm được
# lớp nền nét (nen_net.py): ô 1.024 px mức 2, mức 4 cắt từ bản phóng 4 lần của tổng mặt bằng, trang chỉ nạp ô đang nhìn
if os.path.exists('net.json'): data['net']=json.load(open('net.json'))
_r=data['tmb'].pop('ranh'); data['box0']=[min(p[0] for p in _r),min(-p[1] for p in _r),max(p[0] for p in _r),max(-p[1] for p in _r)]
# ảnh mặt bằng đã tải về: đổi link ngoài sang file cạnh trang (tên ngắn mNNN.webp, chú thích tính sẵn)
def cap(n):
    if 'shop-chan-de' in n: return 'Shop chân đế'
    if 'tang-thuong' in n: return 'Mặt bằng tầng thượng'
    mm=re.search(r'mat-bang-tang-([\d-]+?)-toa',n)
    if mm:
        a=mm.group(1).split('-')
        if len(a)<=4: return 'Mặt bằng tầng '+'-'.join(a)   # giữ nguyên cách ghi của nguồn
        return 'Mặt bằng tầng %s…%s (%d tầng)'%(a[0],a[-1],len(a))
    if 'tien-ich' in n: return 'Mặt bằng tiện ích'
    if 'phan-khu' in n or 'tong-the' in n: return 'Mặt bằng tổng thể khu'
    return 'Mặt bằng tầng điển hình'
short={v:k for k,v in json.load(open('ten-anh.json',encoding='utf8')).items()}
def loc(u):
    f=re.sub(r'\.jpg$','.webp',os.path.basename(u)); return [short[f],cap(f)]
for t in towers:
    t['img']=[loc(u) for u in t['img']]
    t['si']=[[loc(u)[0],('Shop chân đế '+t['c']) if 'shop-chan-de' in u else 'Mặt bằng tầng 1 (shop chân đế)'] for u in t['si']]
for z in zones.values(): z['plan']=loc(z['plan'])[0] if z['plan'] else None
for k,v in TI.items(): zones[k]['ti']=v
# mặt bằng tiện ích từng khu đã nắn về hướng Bắc, đặt đúng chỗ (tien_ich_khu.py): ảnh + khung [x0,y0,x1,y1] mét
data['hd']=sorted(f[1:4] for f in os.listdir(MBD) if re.fullmatch(r'h\d{3}\.webp',f))     # bản vẽ có bản nét mb/hNNN.webp: khung phóng ảnh mở bản này
data['tik']=json.load(open('tien-ich-khu.json',encoding='utf8')) if os.path.exists('tien-ich-khu.json') else {}
for k,z in zones.items(): z['link']=LINK.get(k)
html=open('template.html',encoding='utf8').read().replace('/*DATA*/',json.dumps(data,ensure_ascii=False,separators=(',',':')))
# ---- bản đưa lên choduan.com: không ghi tên trang nguồn, nạp các tệp dùng chung của web
dw=json.loads(json.dumps(data)); dw['shopsrc']=''
for t in dw['towers']: t.pop('src',None)
for z in dw['zones'].values(): z.pop('src',None)
w=open('template.html',encoding='utf8').read().replace('/*DATA*/',json.dumps(dw,ensure_ascii=False,separators=(',',':')))
w=re.sub(r'<meta name="claude:search"[^>]*>\n?','',w)
GA='<!-- GA4 --><script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PT2SF4JR"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n</script><!-- /GA4 -->\n'
w=w.replace('<meta charset="utf-8">',GA+'<meta charset="utf-8">',1)
w=w.replace('</head>','<script src="/assets/chong-copy.js?v=1"></script>\n<script src="/assets/nhay.js?v=1"></script>\n</head>',1)
w=w.replace('</body>','<script src="/assets/nut-trang-chu.js?v=2" defer></script>\n<script type="module" src="/assets/dem-truy-cap.js?v=1"></script>\n<script src="/assets/toan-man-hinh.js?v=2" defer></script>\n</body>',1)
w=w.replace('const WEB=0;','const WEB=1;')
assert 'const WEB=1;' in w
open(RA,'w',encoding='utf8').write(w)

print('đã ghi', os.path.normpath(RA), len(w))
