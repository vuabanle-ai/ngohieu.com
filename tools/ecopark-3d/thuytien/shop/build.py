# Ghép shop tầng 1 Thủy Tiên vào thuy-tien/hinh-3d.json: dời khung shop (px/40 m) cho khớp phần căn hộ tầng 02 nằm ngay trên (IoU lớn nhất), ghi nhóm `kd1` (mã đúng sơ đồ, DT tim tường / thông thủy), vienT tầng 1 = khối nhà tầng 1, ảnh layout ốp sàn mb/thuy-tien-ttX-kd1.webp.
import json,os,numpy as np,cv2,fitz
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely import affinity
D=os.path.dirname(os.path.abspath(__file__))+'/';R='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/thuy-tien/'
S=json.load(open(D+'shop.json'));H=json.load(open(R+'hinh-3d.json'))
PDF={'TT1':'/home/claude/work/tt/tmkd1.pdf','TT2':'/home/claude/work/tt/tmkd2.pdf'}
r2=lambda P:[[round(x,2),round(z,2)] for x,z in P]
for ma,T in H['toa'].items():
    T['nhom']=[n for n in T['nhom'] if n['mb']!='kd1'];T['vienT']=[v for v in T.get('vienT',[]) if not v.get('kd')]
    s=S[ma];k=s['k'];sh={c:Polygon(np.array(v['p'])/k) for c,v in s['shop'].items()}
    U=unary_union([g.buffer(.3) for g in sh.values()]).buffer(-.3)
    ga=next(n for n in T['nhom'] if n['mb']=='a');A=unary_union([Polygon(u['p']).buffer(.5) for u in ga['o']]).buffer(-.5)
    U0=affinity.translate(U,A.centroid.x-U.centroid.x,A.centroid.y-U.centroid.y);dx0,dy0=A.centroid.x-U.centroid.x,A.centroid.y-U.centroid.y
    best=(0,0,0)
    for st,rg in ((1,20),(.25,2)):
        bx,by=best[1],best[2]
        for dx in np.arange(bx-rg,bx+rg+.01,st):
            for dy in np.arange(by-rg,by+rg+.01,st):
                g=affinity.translate(U0,dx,dy);i=g.intersection(A).area/g.union(A).area
                if i>best[0]: best=(i,dx,dy)
    tx,ty=dx0+best[1],dy0+best[2];print(ma,'IoU shop ↔ tầng 02',round(best[0],3),'dời',round(best[1],1),round(best[2],1))
    o=[]
    for c,v in s['shop'].items():
        P=np.array(v['p'])/k+[tx,ty]
        o.append({'c':c,'ma':c,'l':'Shop thương mại','p':r2(P),'tt':v['tt'],'th':v['th'],'sv':None,'h':'','v':'','vt':[]})
    # ảnh layout ốp sàn: render 2.5x pt (= px/Z*2.5), khớp phép px6 -> m
    p=fitz.open(PDF[ma])[0];z=2.5;pix=p.get_pixmap(matrix=fitz.Matrix(z,z),alpha=False);f=6/z
    cv2.imwrite(R+f'mb/thuy-tien-{ma.lower()}-kd1.webp',np.frombuffer(pix.samples,np.uint8).reshape(pix.h,pix.w,3)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,88])
    T['nhom'].append({'t':[1],'mb':'kd1','o':o,'op':{'w':pix.w,'h':pix.h,'m':[round(f/k,6),0,round(tx,3),0,round(f/k,6),round(ty,3)]},'anh':f'thuy-tien-{ma.lower()}-kd1','ap':'tầng 1 (shop thương mại)'})
    kn=unary_union([affinity.translate(g,tx,ty).buffer(1.5) for g in sh.values()]).buffer(-1.5)   # khối nhà tầng 1 = shop + phần tầng 02 phía trên
    hull=unary_union([kn,A]).buffer(3,join_style=2).buffer(-3,join_style=2)
    if hull.geom_type!='Polygon': hull=max(hull.geoms,key=lambda g:g.area)
    T['vienT'].append({'t':[1],'p':r2(list(hull.exterior.coords)[:-1]),'kd':1})
H['vung']['khac'].pop('1',None)
json.dump(H,open(R+'hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
