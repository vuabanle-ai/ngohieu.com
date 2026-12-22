# Nhà thấp tầng nổi khối cho sa bàn chính Ecopark -> du-an/Ecopark-Hung-Yen/nha-thap.json
# Nguồn: khung nhà OpenStreetMap (thap/osm-nha.json.gz: [levels, building, name, toạ độ nguyên lat*1e6-20900000, lng*1e6-105900000])
# lọc trong ranh Ecopark (mặt nạ lop/cdt.webp + bao các khu), bỏ tòa cao tầng; cộng lô nhà phố vector (khu.lo). Chiều cao minh họa.
import json,gzip,math,shapely,cv2,numpy as np
from shapely.geometry import Polygon,MultiPoint
from shapely.ops import unary_union
from shapely import STRtree
DA='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/';R0='/home/claude/ngohieu.com/tools/ecopark-3d/'
D=json.load(open(DA+'du-lieu.json'))
a=cv2.imread(DA+'lop/cdt.webp',cv2.IMREAD_UNCHANGED);m=(a[:,:,3]>10).astype(np.uint8)
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
(y0,x0),(y1,x1)=D['qh']['khung'];h,w=m.shape
my=lambda la:math.log(math.tan(math.pi/4+math.radians(la)/2));iy=lambda v:math.degrees(2*math.atan(math.exp(v))-math.pi/2)
Y0,Y1=my(y1),my(y0);ll=lambda px,py:(x0+(x1-x0)*px/w, iy(Y0+(Y1-Y0)*py/h))
P=[Polygon([ll(*p[0]) for p in c]) for c in cs if cv2.contourArea(c)>5000]
pts=[(b,a) for k in D['khu'] for r in k['vien'] for a,b in r]+[(b,a) for t in D['toa'] for hh in (t.get('h') or []) for a,b in hh[2]]
H=unary_union(P+[shapely.concave_hull(MultiPoint(pts),ratio=.25)]+[Polygon([(b,a) for a,b in r]).buffer(0) for k in D['khu'] for r in k['vien']]).buffer(40/104000).buffer(-20/104000)
A=json.load(gzip.open(R0+'thap/osm-nha.json.gz'))
T=[Polygon([(b,a) for a,b in hh[2]]).buffer(3/104000) for t in D['toa'] for hh in (t.get('h') or [])];tr=STRtree(T)
R=[]
for lv,b,nm,c in A:
  q=[((c[i+1]+105900000)/1e6,(c[i]+20900000)/1e6) for i in range(0,len(c),2)]
  if len(q)<4: continue
  g=Polygon(q).buffer(0)
  if not H.contains(g.centroid) or (lv and int(lv)>=8) or any(T[i].intersects(g) for i in tr.query(g)): continue
  ar=g.area*111320*104000
  cao=float(lv)*3.4 if lv else (13 if b in('school','hospital','university','office','retail','commercial') else 11 if ar<400 else 9)
  if ar>6000: cao=min(cao,8)
  R.append([round(cao),c[0],c[1]]+[c[i]-c[i-2] for i in range(2,len(c)-2)])
for k in D['khu']:
  for x in k.get('lo',[]):
    c=[v for a,b in x['p'] for v in (round(a*1e6)-20900000,round(b*1e6)-105900000)]
    if c[:2]==c[-2:]: c=c[:-2]
    R.append([14,c[0],c[1]]+[c[i]-c[i-2] for i in range(2,len(c))])
json.dump({'goc':[20.9,105.9],'s':1e-6,'nguon':'Nhà thấp tầng: khung nhà OpenStreetMap (© OSM contributors) và lô nhà phố theo sơ đồ CĐT; chiều cao minh họa','nha':R},open(DA+'nha-thap.json','w'),separators=(',',':'),ensure_ascii=False)
print(len(R))
