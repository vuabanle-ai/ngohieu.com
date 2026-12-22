# Xoá hình tòa thật trên ảnh vệ tinh (mái + mặt đứng bị chụp nghiêng) ở chỗ sa bàn 3D đã dựng tòa: ghi `xoa` (đa giác mét) vào hinh-3d.json.
# Ảnh Esri chụp nghiêng: mái lệch khỏi chân tòa nghieng (px z19 / m chiều cao, đo khi đặt tòa: cfg_<khu>.py) × chiều cao tòa.
# Vùng xoá = hợp các bản viền tòa dời từ chân tới mái (quét), nới 2,5 m. sa-ban-cc.js tô lấp vùng này bằng màu nền xung quanh.
import json,math,sys
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.affinity import translate
import os
RR=20037508.342789244;MPP=2*RR/(256*2**19)
TAT=[]
KHU={'landmark':(-112/135.0,148/135.0),'onsen':(-112/135.0,148/135.0),'thuy-tien':(-112/135.0,148/135.0),'boutique':(-112/135.0,148/135.0)}
for k,ng in KHU.items():
  f=f'/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/{k}/hinh-3d.json';H=json.load(open(f));KM=1/math.cos(math.radians(H['lat']))
  ct=H['tang'].get('caoT',{});xs=[]
  for ma,t in H['toa'].items():
    cao=sum(ct.get(ma) or t.get('cao') or [H['tang'].get('h1',4.5)]+[H['tang'].get('h',3.3)]*(t.get('n',30)-1))
    dx,dz=-ng[0]*cao*MPP/KM,-ng[1]*cao*MPP/KM   # chân -> mái (mét)
    goc=unary_union([Polygon(t['vien']).buffer(0)]+[Polygon(v['p']).buffer(0) for v in t.get('vienT',[]) if v.get('p') and not v.get('kd')])
    u=unary_union([translate(goc,dx*s/12,dz*s/12) for s in range(13)]).buffer(2.5,join_style=2)
    for g in (u.geoms if u.geom_type=='MultiPolygon' else [u]): xs.append([[round(x,2),round(y,2)] for x,y in g.exterior.coords[:-1]])
    print(k,ma,'cao',round(cao,1),'lệch',round(dx,1),round(dz,1))
  TAT.append((H['tam'],KM,xs))
# ghi vào hinh-3d.json của mọi khu 3D (tòa khu bên cạnh cũng hiện trên ảnh vệ tinh), đổi về gốc từng khu
DA='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/'
for d in sorted(os.listdir(DA)):
  f=DA+d+'/hinh-3d.json'
  if not os.path.exists(f): continue
  H=json.load(open(f));KM=1/math.cos(math.radians(H['lat']));out=[]
  for tam,km,xs in TAT:
    for p in xs:
      q=[[round((tam[0]+x*km-H['tam'][0])/KM,2),round((H['tam'][1]-(tam[1]-z*km))/KM,2)] for x,z in p]
      if min(math.hypot(*a) for a in q)<3000: out.append(q)
  H['xoa']=out;json.dump(H,open(f,'w'),ensure_ascii=False,separators=(',',':'));print(d,len(out))
