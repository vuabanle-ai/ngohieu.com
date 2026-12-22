# Shop khối đế (TMKD) Sky Forest: ghép vào hinh-3d.json của sky-forest, tầng 1–3.
# Nguồn: "SF TMKD T12 rev11 09042022.pdf" (Drive, thư mục SHKĐ SKY FOREST / MẶT BẰNG), 3 trang = tầng 01, 02, 03.
# tach.py: khung shop = vùng tô màu chứa nhãn mã (ảnh 6x), shop.json. khop.py: khớp đường bao khối đế (hình xám 43 nét trang 1)
# với cạnh ảnh vệ tinh Esri z19 (gốc tile 416400/230915) -> sffit.json (tỉ lệ, góc, dời; điểm ảnh 150 dpi -> điểm ảnh vệ tinh).
import json,math,sys,numpy as np,fitz,cv2
from shapely.geometry import Polygon
from shapely.ops import unary_union
R='/home/claude/ngohieu.com/';D=R+'du-an/Ecopark-Hung-Yen/sky-forest/'
PDF=sys.argv[1]
H=json.load(open(D+'hinh-3d.json'));S=json.load(open('shop.json'));F=json.load(open('sffit.json'))
RR=20037508.342789244;MPP=2*RR/(256*2**19);X0,Y0=416400,230915;TAM=np.array(H['tam']);KM=1/math.cos(math.radians(H['lat']))
sc,th,tx,ty=F['x']
def p2m(p):   # điểm trang PDF (pt) -> mét
  p=np.asarray(p,float)*150/72;c,s=math.cos(th),math.sin(th);q=np.c_[sc*(c*p[:,0]-s*p[:,1])+tx,sc*(s*p[:,0]+c*p[:,1])+ty]
  mx=(q[:,0]+X0*256)*MPP-RR;my=RR-(q[:,1]+Y0*256)*MPP;return np.c_[(mx-TAM[0])/KM,(TAM[1]-my)/KM]
r2=lambda g:[[round(x,2),round(y,2)] for x,y in list(g.exterior.coords)[:-1]]
# ảnh mặt bằng: trang PDF render 3x, cắt quanh khối đế
doc=fitz.open(PDF);Z=3;BB=(60,230,1080,440)  # khung cắt (pt)
for i in range(3):
  pix=doc[i].get_pixmap(matrix=fitz.Matrix(Z,Z),clip=fitz.Rect(*BB));a=np.frombuffer(pix.samples,np.uint8).reshape(pix.h,pix.w,pix.n)[:,:,:3]
  cv2.imwrite(D+f'tmkd-{i+1}.webp',a[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]);W,Hh=pix.w,pix.h
def op():
  u=np.array([[0,0],[1000,0],[0,1000]],float);w=p2m(u/Z+[BB[0],BB[1]]);a,d=(w[1]-w[0])/1000;b,e=(w[2]-w[0])/1000;c,f=w[0]
  return {'w':W,'h':Hh,'m':[round(a,6),round(b,6),round(c,3),round(d,6),round(e,6),round(f,3)]}
OP=op();tong=0
for ma,t in H['toa'].items():
  t['nhom']=[n for n in t['nhom'] if not str(n.get('mb','')).startswith('kd')]
  t['vienT']=[v for v in t.get('vienT',[]) if not v.get('kd')]
  for i in range(3):
    f=i+1;o=[]
    for k,v in sorted(S[str(i)].items()):
      if k[2]!=ma[2]: continue
      p=Polygon(p2m(np.array(v['p'],float)/6)).buffer(0).simplify(.15)
      o.append({'c':k,'l':'TMKD','dt':v['dt'],'p':r2(p)})
    if not o: continue
    tong+=len(o)
    t['nhom'].insert(0,{'t':[f],'mb':f'kd{f}','o':o,'op':OP})
    # khối tầng: shop của tòa trên tầng đó gộp với chân tòa
    goc=((next((v for v in t.get('vienT',[]) if f in v['t']),None) or {}).get('p')) or t['vien']
    g=[Polygon(x['p']).buffer(0) for x in o]+[Polygon(goc).buffer(0)]
    u=unary_union([x.buffer(4,join_style=2) for x in g]).buffer(-4,join_style=2)
    if u.geom_type=='MultiPolygon': u=unary_union([u,*[x.convex_hull for x in []]]);u=max(u.geoms,key=lambda x:x.area) if u.geom_type=='MultiPolygon' else u
    t['vienT'].insert(0,{'t':[f],'p':r2(Polygon(u.exterior).simplify(.3)),'kd':1})
H['tang']['cao']=[6.0,4.5,4.5]
H['tmkd']='Shop khối đế: khung shop tách theo vùng tô màu trên layout TMKD tầng 01–03 của chủ đầu tư (TMKD_rev10_09042022), đặt lên ảnh vệ tinh bằng khớp đường bao khối đế; minh họa, sai lệch vài mét.'
json.dump(H,open(D+'hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
print('shop',tong,OP)
