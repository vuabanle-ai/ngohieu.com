# Dựng trang du-an/vinhomes-ocean-park/chung-cu/index.html (sa bàn chung cư Ocean Park 1).
# Chạy: python3 tools/ocp1-chung-cu/dung.py  rồi  python3 tools/seo.py
# Sửa số liệu tòa, khu ở data_info.py; hình khối, đường, nước ở data_geo.py; giao diện ở template.html.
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
for c,v in ILL.items(): geo[c]=rect(*v)
def key(c): return [int(x) if x.isdigit() else x for x in re.split(r'(\d+)',c)]
towers=[]
for c in sorted(T,key=lambda c:(list(ZONES).index(T[c][0]),key(c))):
    z,f,u,pf,l,b,sh,img,src=T[c]
    assert c in geo, c
    lb=c.replace('Senique ','S').replace('Premier','Premier').replace('Palma ','Palma ').replace('Foresta ','Foresta ')
    if c=='Senique Premier': lb='Premier'
    towers.append(dict(c=c,z=z,p=geo[c],m=centroid(geo[c]),lb=lb,f=str(f),u=u,pf=pf,l=l,b=b,sh=sh,img=img,si=SHOP.get(c,[]),src=src,sub=SUB.get(c,''),h=HAND.get(c,''),ill=1 if c in ILL else 0))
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
for z in zones.values(): z['plan']=loc(z['plan'])[0]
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
