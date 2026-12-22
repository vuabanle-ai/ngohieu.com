# Ghép shop khối đế (TMKD) vào hinh-3d.json của một khu: nhóm `kd<tầng>` (khung shop + ảnh layout ốp sàn) và vienT tầng khối đế.
# Dùng: python3 shop_build.py <thư mục shop> <layout.pdf> <thư mục trang khu> <khung cắt pt x0,y0,x1,y1> <cao tầng 1,2,..> "<regex mã: (tòa)(tầng)>"
#   thư mục shop có shop.json (shop_tach.py, ảnh 6x) và khop.json (shop_khop_toa.py: px 1.5x = k·R·[x,z] + t)
import json,math,sys,re,numpy as np,fitz,cv2
from shapely.geometry import Polygon
from shapely.ops import unary_union
W0,PDF,D,BB,CAO,RX=sys.argv[1:7];BB=list(map(float,BB.split(',')));CAO=list(map(float,CAO.split(',')))
H=json.load(open(D+'/hinh-3d.json'));S=json.load(open(W0+'/shop.json'));K=json.load(open(W0+'/khop.json'))
k,th=K['k'],K['th'];c,s=math.cos(th),math.sin(th);T=np.array([K['tx'],K['ty']])
def p2m(p):  # điểm PDF (pt) -> mét
  q=(np.asarray(p,float)*1.5-T)/k;return np.c_[c*q[:,0]+s*q[:,1],-s*q[:,0]+c*q[:,1]]
r2=lambda g:[[round(x,2),round(y,2)] for x,y in list(g.exterior.coords)[:-1]]
doc=fitz.open(PDF);Z=3;OPS={}
for i in range(len(doc)):
  pix=doc[i].get_pixmap(matrix=fitz.Matrix(Z,Z),clip=fitz.Rect(*BB));a=np.frombuffer(pix.samples,np.uint8).reshape(pix.h,pix.w,pix.n)[:,:,:3]
  cv2.imwrite(D+f'/tmkd-{i+1}.webp',a[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,90])
  u=np.array([[0,0],[1000,0],[0,1000]],float);w=p2m(u/Z+BB[:2]);A,Dd=(w[1]-w[0])/1000;B,E=(w[2]-w[0])/1000;C,F=w[0]
  OPS[i]={'w':pix.w,'h':pix.h,'m':[round(float(v),6) for v in (A,B)]+[round(float(C),3)]+[round(float(v),6) for v in (Dd,E)]+[round(float(F),3)]}
tong=0;RX=re.compile(RX)
for ma,t in H['toa'].items():
  t['nhom']=[n for n in t['nhom'] if not str(n.get('mb','')).startswith('kd')]
  t['vienT']=[v for v in t.get('vienT',[]) if not v.get('kd')]
  for i in sorted(S,key=int):
    o=[]
    for mc,v in sorted(S[i].items()):
      m=RX.match(mc)
      if not m or m[1]!=ma: continue
      f=int(i)+1;p=Polygon(p2m(np.array(v['p'],float)/6)).buffer(0).simplify(.15)
      ma2=mc if int(m[2])==f else mc[:m.start(2)]+f'{f:02d}'+mc[m.end(2):]   # sơ đồ in nhầm tầng trong mã (VD H1.01.S29 trên layout T2)
      o.append({'c':ma2,'l':'TMKD','dt':v.get('dt',''),'sv':v.get('sv',''),'p':r2(p),**({'in':mc} if ma2!=mc else {})})
      if ma2!=mc: print('sua ma',mc,'->',ma2,'tang',f)
    if not o: continue
    tong+=len(o);t['nhom'].insert(0,{'t':[f],'mb':f'kd{f}','o':o,'op':OPS[int(i)]})
    goc=((next((v for v in t.get('vienT',[]) if f in v['t']),None) or {}).get('p')) or t['vien']
    g=[Polygon(x['p']).buffer(0) for x in o]+[Polygon(goc).buffer(0)]
    u=unary_union([x.buffer(4,join_style=2) for x in g]).buffer(-4,join_style=2)
    if u.geom_type=='MultiPolygon': u=max(u.geoms,key=lambda x:x.area)
    t['vienT'].insert(0,{'t':[f],'p':r2(Polygon(u.exterior).simplify(.3)),'kd':1})
for ma,t in H['toa'].items(): t['cao']=CAO
json.dump(H,open(D+'/hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
print('shop',tong)
