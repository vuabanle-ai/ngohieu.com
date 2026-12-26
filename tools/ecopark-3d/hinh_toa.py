# Thêm khối tòa (hinh) vào du-lieu.json Ecopark: tòa có sa bàn 3D lấy viền chân tòa từ hinh-3d.json, còn lại lấy nhà OSM (eco/osm.json)
import json,math
from shapely.geometry import Polygon
R=6378137;DA='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/'
lat=lambda y:math.degrees(math.atan(math.sinh(y/R)));lng=lambda x:math.degrees(x/R)
def gon(pts,tol):
    p=Polygon(pts).buffer(0).simplify(tol)
    if p.geom_type!='Polygon': p=max(p.geoms,key=lambda g:g.area)
    return list(p.exterior.coords)[:-1]
D=json.load(open(DA+'du-lieu.json'));O=json.load(open('eco/osm.json'))
OSM={'aqua-bay':'Aqua Bay','west-bay':'West Bay','rung-co':'Rừng Cọ'}
<<<<<<< HEAD
ID={'Rừng Cọ':'rung-co','West Bay':'west-bay','Aqua Bay':'aqua-bay','Grand Park':'grand-park','Sky Oasis':'sky-oasis','Sol Forest':'sol-forest','Haven Park':'haven-park','Sky Forest':'sky-forest','The Landmark':'landmark','Swanlake Onsen':'onsen','Thủy Tiên 1':'thuy-tien-1','Thủy Tiên 2':'thuy-tien-2','Swanlake Boutique':'boutique','Meraki Residences':'meraki'}
=======
ID={'Rừng Cọ':'rung-co','West Bay':'west-bay','Aqua Bay':'aqua-bay','Grand Park':'grand-park','Sky Oasis':'sky-oasis','Sol Forest':'sol-forest','Haven Park':'haven-park','Sky Forest':'sky-forest','The Landmark':'landmark','Swanlake Onsen':'onsen','Thủy Tiên 1':'thuy-tien-1','Thủy Tiên 2':'thuy-tien-2','Swanlake Boutique':'boutique'}
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
CHI={'thuy-tien-1':'TT1','thuy-tien-2':'TT2'}   # một hinh-3d chung 2 tòa, mỗi mục chỉ lấy tòa của mình
for t in D['toa']:
    i=ID.get(t['t']);t['h']=[]
    d3=json.load(open('toa.json'));d3={x['id']:x.get('d3') for x in d3}.get(i)
    if d3:
        H=json.load(open(DA+d3+'hinh-3d.json'));KM=1/math.cos(math.radians(H['lat']));tx,ty=H['tam']
        for ma,T in H['toa'].items():
            if CHI.get(i) and ma!=CHI[i]: continue
            c=T.get('cao') or H['tang'].get('caoT',{}).get(ma)
            cao=round(sum(c) if c else T['n']*3.3+2.4,1)
            # khối 2.5D = hợp mọi kiểu tầng của tòa (vien + vienT, bỏ khối đế kd): tòa đổi kiểu tầng như Sky Forest SF2, tòa giật cấp như SF1
            from shapely.geometry import Polygon as _P
            from shapely.ops import unary_union as _U
            _u=_U([_P(T['vien']).buffer(0)]+[_P(v['p']).buffer(0) for v in T.get('vienT',[]) if not v.get('kd')]).buffer(1.5,join_style=2).buffer(-1.5,join_style=2)
            if _u.geom_type!='Polygon': _u=max(_u.geoms,key=lambda g:g.area)
            P=gon([list(c) for c in _u.simplify(.4).exterior.coords[:-1]],.6)
            t['h'].append([ma,cao,[[round(lat(ty-y*KM),7),round(lng(tx+x*KM),7)] for x,y in P]])
        t['d3']=d3
    elif i in OSM:
        for o in O:
            if o['n'].startswith(OSM[i]):
                n=o['n'].replace(' Ecopark','').replace(OSM[i],'').strip() or o['n']
                t['h'].append([n,round((int(o['l'] or 30))*3.3+2.4,1),o['g'][:-1] if o['g'][0]==o['g'][-1] else o['g']])
    print(t['t'],len(t['h']),[(a,b,len(c)) for a,b,c in t['h']])
json.dump(D,open(DA+'du-lieu.json','w'),ensure_ascii=False,separators=(',',':'))
