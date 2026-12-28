# Sa bàn toàn dự án Eco Retreat: thêm lô Retreat Forest (đọc từ PDF vector của chủ đầu tư), vị trí các phân khu, nền tổng thể.
# python3 tools/eco-retreat/toan_du_an.py <"261013 - TMB Rừng Thông + Rừng Bách_1.pdf">   (chạy sau dung.py; PDF lấy ở Drive 4. RETREAT FOREST / 3. TMB, không lưu trong kho)
import sys, re, json, math, collections
import numpy as np, cv2
import pymupdf as fitz
from shapely.geometry import Polygon, Point, MultiPoint
D='du-an/Eco-Retreat-Long-An/'; PDF=sys.argv[1]
K=json.load(open('tools/eco-retreat/khop-rf.json')); M=np.array(K['M']); bb=K['bbox']; ppm=K['rong']/(bb[2]-bb[0])
V=json.load(open(D+'vt.json')); DL=json.load(open(D+'du-lieu.json'))
TAM=V['tam']; KM=1/math.cos(math.radians(V['lat']))
d=fitz.open(PDF); p=d[0]
im=p.get_images(full=True)[0]; R=p.get_image_rects(im[0])[0]; W_=d.extract_image(im[0]); PT2PX=W_['width']/R.width
def met(pt):            # điểm trang PDF -> mét (x đông, z nam) quanh TAM
    a=np.atleast_2d(np.array(pt,float)); px=(a-[R.x0,R.y0])*PT2PX; s=px@M[:,:2].T+M[:,2]
    E=bb[0]+s[:,0]/ppm; N=bb[3]-s[:,1]/ppm; return np.c_[(E-TAM[0])/KM,(TAM[1]-N)/KM]
def metpx(px): a=np.atleast_2d(np.array(px,float)); return met(a/PT2PX+[R.x0,R.y0])
# ---- lô
LOAI={(0.99,0.53,0.79):'dld',(0.97,0.71,0.91):'dls',(0.88,0.95,0.38):'vds',(0.96,0.83,0.27):'vdd',(1.0,0.67,0.2):'rq',(0.45,1.0,0.55):'vrs',(0.0,0.75,0.39):'vrd'}
gan=lambda f:min(LOAI,key=lambda c:sum((a-b)**2 for a,b in zip(c,f)))
polys=[]
for g in p.get_drawings():
    if g['type'] not in('fs','f') or not g.get('fill'): continue
    f=tuple(round(c,2) for c in g['fill'])
    if sum((a-b)**2 for a,b in zip(gan(f),f))>0.03: continue
    pts=[]
    for it in g['items']:
        if it[0]=='l': pts+=[it[1],it[2]]
        elif it[0]=='c': pts+=[it[1],it[4]]
        elif it[0]=='re': r=it[1]; pts+=[r.tl,r.tr,r.br,r.bl]
        elif it[0]=='qu': q=it[1]; pts+=[q.ul,q.ur,q.lr,q.ll]
    P=[]
    for q in pts:
        t=(round(q.x,2),round(q.y,2))
        if not P or P[-1]!=t: P.append(t)
    if len(P)>2 and P[0]==P[-1]: P.pop()
    if len(P)<3: continue
    s=Polygon(P); s=s if s.is_valid else s.buffer(0)
    if 40<s.area<3000 and not (P[0][1]>690 and P[0][0]>915): polys.append((s,P,LOAI[gan(f)]))
Wd=p.get_text('words'); ctr=lambda x:((x[0]+x[2])/2,(x[1]+x[3])/2)
codes=[x for x in Wd if re.fullmatch(r'(B|T|MT|C|VD)\d*-\d+[A-Z]?',x[4])]; areas=[x for x in Wd if re.fullmatch(r'\d+[.,]\d+m²',x[4])]
DUONG=lambda m:(lambda a,n:{'T':'Rừng Thông','B':'Rừng Bách','C':'Rừng Cọ'}.get(a,'')+(' '+n if n else '') if a in'TBC' else {'MT':'Đại lộ Mùa Thu','VD':'Đại lộ Vịnh Đảo'}[a])(*re.match(r'([A-Z]+)(\d*)',m).groups())
lo=[]; used=set(); sot=[]
for c in codes:
    pt=Point(*ctr(c)); hit=[i for i,(s,_,_) in enumerate(polys) if i not in used and s.contains(pt)]
    if not hit: sot.append(c[4]); continue
    i=min(hit,key=lambda i:polys[i][0].area); used.add(i); s,P,l=polys[i]
    a=[x for x in areas if s.contains(Point(*ctr(x)))]
    if len(a)!=1: a=sorted(areas,key=lambda x:Point(*ctr(x)).distance(pt))[:1] if not a else sorted(a,key=lambda x:Point(*ctr(x)).distance(pt))[:1]
    pm=met(P); rc=cv2.minAreaRect(pm.astype(np.float32)); bx=cv2.boxPoints(rc); cen=np.array(Polygon(pm).centroid.coords[0])
    e=[np.linalg.norm(bx[(k+1)%4]-bx[k]) for k in range(4)]
    if e[0]>e[1]: bx=np.roll(bx,-1,axis=0)                       # A-B là cạnh ngắn (mặt trước / mặt sau)
    u=(bx[1]-bx[0])/2; v=(bx[3]-bx[0])/2; kw=.74 if l in('vrs','vds','dls') else .62; kd=.52
    n=[cen-u*kw-v*kd,cen+u*kw-v*kd,cen+u*kw+v*kd,cen-u*kw+v*kd]
    lo.append(dict(m=c[4],l=l,k='rf',p=[[round(float(x),2),round(float(z),2)] for x,z in pm],n=[[round(float(x),2),round(float(z),2)] for x,z in n],c=[round(float(cen[0]),2),round(float(cen[1]),2)],d=a[0][4][:-2].replace('.',','),r=DUONG(c[4])))
print('Retreat Forest:',len(lo),'lô; sót',sot,'; theo loại',collections.Counter(x['l'] for x in lo))
assert len({x['m'] for x in lo})==len(lo)
cu={x['m'] for x in V['lo'] if x.get('k','rh')=='rh'}; assert not cu&{x['m'] for x in lo}
V['lo']=[dict(x,k='rh') for x in V['lo'] if x.get('k','rh')=='rh']+[{k:x[k] for k in('m','l','k','p','n','c')} for x in lo]
DL['can']=[dict(x,k='rh') for x in DL['can'] if x.get('k','rh')=='rh']+[dict(m=x['m'],l=x['l'],k='rf',d=x['d'],r=x['r']) for x in lo]
# ---- tên đường, tiện ích trong PDF Retreat Forest
duong=[x for x in V['duong'] if not x.get('k')]; diem=[x for x in V['diem'] if not x.get('k')]
for b in p.get_text('dict')['blocks']:
    for ln in b.get('lines',[]):
        t=' '.join(s['text'] for s in ln['spans']).strip(); t=re.sub(r'\s+',' ',t); bx=ln['bbox']; c=((bx[0]+bx[2])/2,(bx[1]+bx[3])/2)
        if c[1]>690 and c[0]>915: continue
        if re.fullmatch(r'(RỪNG (THÔNG|BÁCH|CỌ)( \d+)?|ĐẠI LỘ (MÙA THU|VỊNH ĐẢO|CÔNG VIÊN|MÙA XUÂN|HỒ THIÊN NGA))',t):
            g=math.degrees(math.atan2(-ln['dir'][1],ln['dir'][0])); a=met([c,(c[0]+ln['dir'][0],c[1]+ln['dir'][1])]); gm=math.degrees(math.atan2(a[1,1]-a[0,1],a[1,0]-a[0,0]))
            if all(abs(a[0,0]-q['p'][0])+abs(a[0,1]-q['p'][1])>60 or q['t'].upper()!=t for q in duong): duong.append(dict(t=t.title().replace('Đại Lộ','Đại lộ'),p=[round(float(a[0,0]),1),round(float(a[0,1]),1)],g=round(gm,1),k='rf'))
ten={'FOREST CLUBHOUSE':'Forest Clubhouse','CẦU CẢNH QUAN':'Cầu cảnh quan','CÔNG VIÊN HỒ THIÊN NGA':'Công viên Hồ Thiên Nga'}
txt=p.get_text('blocks')
for b in txt:
    t=re.sub(r'\s+',' ',b[4]).strip().upper()
    if t in ten and not (b[1]>690 and b[0]>915): a=met([((b[0]+b[2])/2,(b[1]+b[3])/2)])[0]; diem.append(dict(t=ten[t],p=[round(float(a[0]),1),round(float(a[1]),1)],k='rf'))
V['duong']=duong; V['diem']=diem
# ---- các phân khu: tâm (px ảnh nền tổng thể 5000 x 2808, hoặc mét), bán kính nhìn, số căn theo thông tin chủ đầu tư / đại lý
hop=lambda ds:(lambda a:[float(a[:,0].min()),float(a[:,1].min()),float(a[:,0].max()),float(a[:,1].max())])(np.array([q for x in ds for q in x['p']]))
def khu(id,ten,px=None,m=None,r=300,**kw):
    c=metpx(px)[0] if px else np.array(m,float); return dict(id=id,t=ten,c=[round(float(c[0])),round(float(c[1]))],r=r,**kw)
rh=[x for x in V['lo'] if x['k']=='rh']; rf=[x for x in V['lo'] if x['k']=='rf']
b1,b2=hop(rh),hop(rf)
V['khu']=[dict(id='rh',t='Rừng Hồng',c=[round((b1[0]+b1[2])/2),round((b1[1]+b1[3])/2)],r=330,n=len(rh),lo=1),
 dict(id='rf',t='Retreat Forest',c=[round((b2[0]+b2[2])/2),round((b2[1]+b2[3])/2)],r=620,n=len(rf),lo=1),
 khu('fo','Forest Onsen',m=[-46,-140],r=220,n=662), khu('rp','Rừng Phượng',m=[-20,-560],r=300,n=325),
 khu('ri','Retreat Island',px=[1472,1611],r=520,n=483), khu('rm','Rừng Mai',px=[2833,2042],r=380),
 khu('thu','Home Retreat · Mùa Thu',px=[2778,972],r=520), khu('ha','Home Retreat · Mùa Hạ',px=[1167,1333],r=480), khu('xuan','Home Retreat · Mùa Xuân',px=[1444,2069],r=480),
 khu('sky','Sky Retreat',px=[667,1819],r=260)]
# tháp Sky Retreat (2 tòa 41 tầng, vị trí theo ảnh nền tổng thể, minh họa)
V['thap']=[t for t in V['thap'] if t.get('k')!='sky']
for dx in(-38,38):
    c=metpx([667+dx,1819-dx*.4])[0]; h=17; V['thap'].append(dict(t='Sky Retreat',p=[[round(float(c[0]+a*h),1),round(float(c[1]+b*h),1)] for a,b in((-1,-1),(1,-1),(1,1),(-1,1))],n=41,k='sky'))
# ---- nền tổng thể (ảnh render trong PDF, mờ ngoài Retreat Forest) + mảnh nét Retreat Forest
img=cv2.imdecode(np.frombuffer(W_['image'],np.uint8),cv2.IMREAD_COLOR); H,Wi=img.shape[:2]
RANH=np.array([[165,560],[195,495],[420,430],[640,385],[900,318],[1150,262],[1335,222],[1350,150],[1440,80],[1500,85],[1555,150],[1545,400],[1512,560],[1478,700],[1448,812],[1340,842],[1245,772],[1000,812],[800,812],[560,822],[300,792],[185,728],[160,640]])*(Wi/1800)
mk=np.zeros((H,Wi),np.uint8); cv2.fillPoly(mk,[RANH.astype(np.int32)],255); mk=cv2.GaussianBlur(mk,(0,0),28)
def ghi(ten,box,rong,q=80):
    x0,y0,x1,y1=box; c=img[y0:y1,x0:x1]; a=mk[y0:y1,x0:x1]; k=rong/(x1-x0); c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); a=cv2.resize(a,(c.shape[1],c.shape[0]))
    cv2.imwrite(D+ten,np.dstack([c,a]),[cv2.IMWRITE_WEBP_QUALITY,q]); g=metpx([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]); return [[round(float(x),1),round(float(z),1)] for x,z in g]
V['nenTong']=ghi('nen-tong.webp',(0,0,Wi,H),2800); ghi('nen-tong-nho.webp',(0,0,Wi,H),1500,74)
rfb=np.array([q for x in rf for q in x['p']]); 
ipx=lambda m_:None
x0,y0=np.floor(((np.array([[R.x0,R.y0]])*0)+0)[0]).astype(int)
allpt=np.vstack([np.array(P) for s,P,l in polys]); a0=((allpt.min(0)-[R.x0,R.y0])*PT2PX-90).astype(int); a1=((allpt.max(0)-[R.x0,R.y0])*PT2PX+90).astype(int)
a1[0]=min(a1[0]+420,Wi); a1[1]=min(a1[1]+260,H)                      # lấy thêm hồ Thiên Nga ở phía đông nam
V['nenRF']=ghi('nen-rf.webp',(max(a0[0],0),max(a0[1],0),a1[0],a1[1]),min(2400,a1[0]-max(a0[0],0)),82)
ghi('nen-rf-nho.webp',(max(a0[0],0),max(a0[1],0),a1[0],a1[1]),1200,76)   # bản nhỏ hiện trước, canh-3d.js nạp bản lớn sau
V['khungTong']=[[round(float(x)),round(float(z))] for x,z in metpx(RANH)]
json.dump(V,open(D+'vt.json','w'),ensure_ascii=False,separators=(',',':')); json.dump(DL,open(D+'du-lieu.json','w'),ensure_ascii=False,separators=(',',':'))
print('khu',[(k['id'],k['c']) for k in V['khu']]); print('đường',len(duong),'điểm',[x['t'] for x in diem if x.get('k')])
