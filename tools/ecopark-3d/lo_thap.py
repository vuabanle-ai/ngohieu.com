# Thêm khu thấp tầng có lô vector (mã, DT chép đúng sơ đồ) vào du-an/Ecopark-Hung-Yen/du-lieu.json (khu.lo). Chạy lại được nhiều lần.
import json,os
from shapely.geometry import Polygon
from shapely.ops import unary_union
R=os.path.dirname(os.path.abspath(__file__)) if __file__.endswith('lo_thap.py') else '/home/claude/ngohieu.com/tools/ecopark-3d';F=R+'/../../du-an/Ecopark-Hung-Yen/du-lieu.json'
D=json.load(open(F))
KHU=[
 dict(id='npvd-hp',f='thap/npvd-lo.json',t='Nhà phố Vịnh Đảo (Haven Park)',so='16 căn',sp='Nhà phố liền kề',anh=['haven-np-vinh-dao'],
      g='Hai dãy nhà phố cạnh tòa Haven Park, giáp hồ. Mã lô, diện tích theo tổng mặt bằng chủ đầu tư bản 11/06/2021.'),
 dict(id='npv-hp',f='thap/npv-lo.json',t='Nhà phố vườn Haven Park',so='16 căn',sp='Nhà phố vườn',anh=['haven-np-vuon'],
      g='Một dãy 16 căn, mặt tiền 5,5 m (2 căn góc 7,3 m), sâu 30,0 m, có bể bơi sân sau. Mã lô, diện tích theo tổng mặt bằng chủ đầu tư bản 31/05/2021.'),
]
D['khu']=[k for k in D['khu'] if k['id'] not in {x['id'] for x in KHU}]
for k in KHU:
  lo=json.load(open(R+'/'+k.pop('f')))
  u=unary_union([Polygon([(b,a) for a,b in x['p']]).buffer(0) for x in lo]).buffer(.00004,join_style=2).buffer(-.00002,join_style=2)
  gs=list(u.geoms) if u.geom_type=='MultiPolygon' else [u]
  k['vien']=[[[round(y,7),round(x,7)] for x,y in g.exterior.coords[:-1]] for g in gs]
  c=u.centroid;k['c']=[round(c.y,7),round(c.x,7)]
  ds=sorted({x['dt'] for x in lo},key=lambda s:float(s.replace(',','.')));k['dt']=ds[0]+' – '+ds[-1]+' m²' if len(ds)>1 else ds[0]+' m²'
  k['lo']=lo;k['lop']=None;k['khung']=None;D['khu'].append(k)
json.dump(D,open(F,'w'),ensure_ascii=False,separators=(',',':'))
print([(k['id'],len(k['lo']),k['dt']) for k in D['khu'] if k.get('lo')])
