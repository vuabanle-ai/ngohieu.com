# Khối tầng theo mặt bằng: tầng có căn tràn ra ngoài viền tòa (`vien` lấy theo tầng trên cùng) thì thêm vienT = hợp các căn của nhóm tầng đó
# (đóng khe 2,6 m, nới tới 10 m nếu các cánh tòa rời nhau). Mọi tầng từ 1 tới tầng có mặt bằng cao nhất dùng chung một khối = hợp khối các nhóm (mặt ngoài liền mạch, không răng cưa giữa các kiểu tầng). Dùng: python3 vien_tang.py <khu> ...
import json,sys
from shapely.geometry import Polygon
from shapely.ops import unary_union
for k in sys.argv[1:]:
  f=f'/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/{k}/hinh-3d.json';H=json.load(open(f))
  for ma,t in H['toa'].items():
    V=Polygon(t['vien']).buffer(0);t['vienT']=[v for v in t.get('vienT',[]) if not v.get('vt')];co={f for v in t['vienT'] for f in v['t']};them=[];lon=None
    for n in t['nhom']:
      if str(n.get('mb','')).startswith('kd'): continue
      U0=unary_union([Polygon(o['p']).buffer(0) for o in n['o']]+[V])
      for r in (2.6,4,6,8,10):   # đóng khe hành lang giữa các cánh tòa cho tới khi liền một khối
        U=U0.buffer(r,join_style=2).buffer(-r,join_style=2)
        if U.geom_type=='Polygon': break
      if U.geom_type=='MultiPolygon': U=max(U.geoms,key=lambda g:g.area)
      if U.difference(V.buffer(1)).area<20: continue
      p=[[round(x,2),round(y,2)] for x,y in Polygon(U.exterior).simplify(.3).exterior.coords[:-1]];ts=[x for x in n['t'] if x not in co]
      if ts: them.append({'t':ts,'p':p,'vt':1})
      if lon is None or U.area>lon[0]: lon=(U.area,p)
    if them:
      top=max(x for v in them for x in v['t']);G=unary_union([Polygon(v['p']).buffer(0) for v in them])
      for r in (0,2.6,4,6,8,10):
        W=G.buffer(r,join_style=2).buffer(-r,join_style=2) if r else G
        if W.geom_type=='Polygon': break
      if W.geom_type=='MultiPolygon': W=max(W.geoms,key=lambda g:g.area)
      them=[{'t':[x for x in range(1,top+1) if x not in co],'p':[[round(x,2),round(y,2)] for x,y in Polygon(W.exterior).simplify(.4).exterior.coords[:-1]],'vt':1}]
    t['vienT']+=them;print(k,ma,[(v['t'][:3],len(v['t'])) for v in them])
  json.dump(H,open(f,'w'),ensure_ascii=False,separators=(',',':'))
