import json,math,numpy as np
from shapely.geometry import Polygon,MultiPolygon
from shapely.ops import unary_union
from du import NHOM
K=json.load(open('khung.json'));A=json.load(open('nhomA.json'))
PXM={'SF1':27.9,'SF2':23.3,'SF3':25.6}
MPX=0.27883;RR=20037508.342789244;MPP=2*RR/(256*2**19)
DAT={'SF1':(26,(1118,966)),'SF2':(26,(928,862)),'SF3':(25.5,(594,686))};X0,Y0=416403,230918
def sat2merc(p): p=np.asarray(p,float);return np.c_[(X0*256+p[:,0])*MPP-RR, RR-(Y0*256+p[:,1])*MPP]
# tâm: giữa 3 tòa
def img2sat(t,P):
    phi,T=DAT[t];k=K[t+'a'];c=np.array([k['W']/2,k['H']/2]);th=math.radians(phi);R=np.array([[math.cos(th),-math.sin(th)],[math.sin(th),math.cos(th)]])
    return (np.asarray(P,float)-c)@R.T/PXM[t]/MPX+np.array(T)
allm=np.vstack([sat2merc(img2sat(t,K[t+'a']['B'])) for t in DAT]);TAM=allm.mean(0)
LAT=math.degrees(2*math.atan(math.exp(TAM[1]/6378137))-math.pi/2);KM=1/math.cos(math.radians(LAT))
def loc(t,g,P):   # điểm ảnh của nhóm g -> mét (x đông, z nam)
    P=np.asarray(P,float)
    if t+g in A: M=np.array(A[t+g]);P=P@M[:,:2].T+M[:,2]
    m=sat2merc(img2sat(t,P));return np.c_[(m[:,0]-TAM[0])/KM,(TAM[1]-m[:,1])/KM]
def op(t,g):
    k=K[t+g];u=np.array([[0,0],[1000,0],[0,1000]],float);w=loc(t,g,u)
    a,d=(w[1]-w[0])/1000;b,e=(w[2]-w[0])/1000;c,f=w[0]
    return {'w':k['W'],'h':k['H'],'m':[round(a,6),round(b,6),round(c,3),round(d,6),round(e,6),round(f,3)]}
r2=lambda g:[[round(x,2),round(y,2)] for x,y in list(g.exterior.coords)[:-1]]
def poly(t,g,p): q=Polygon(loc(t,g,p)).buffer(0);q=max(q.geoms,key=lambda x:x.area) if q.geom_type=='MultiPolygon' else q;return q.simplify(.2)
def dong(gs):
    u=unary_union([x.buffer(2.6,join_style=2) for x in gs]).buffer(-2.6,join_style=2)
    if u.geom_type=='MultiPolygon': u=max(u.geoms,key=lambda x:x.area)
    return Polygon(u.exterior).simplify(.3)
# tên tầng theo sơ đồ chủ đầu tư (trang -> tầng)
TR={'SF1':[['05A','05'],['06'],['08A','08'],['09'],['10','11'],['12A'],['15A'],['15'],['16'],['18A'],['18'],['19'],['22'],['23','24'],['25'],['26','27'],['28'],['29']],
    'SF2':[['05A','05'],['06'],['08A','08'],['09'],['10','11'],['12A'],['15A'],['15'],['16'],['18A'],['18'],['19'],['22'],['23','24'],['25'],['26','27'],['28'],['29'],['31'],['32'],['33'],['34'],['35'],['36'],['37']],
    'SF3':[['05A','05','06','08A','08','09','10','11'],['12A'],['15A'],['15'],['16'],['18A'],['18'],['19'],['22'],['23','24','25','26','27','28','29'],['31'],['32'],['33'],['34'],['35'],['36'],['37'],['39']]}
VCM={'SF1':['12A','22'],'SF2':['12A','22','31'],'SF3':['22','39']}
ANH={'SF1':'skyforest-sf1-%02d','SF2':'skyforest-sf2-%02d','SF3':'skyforest-sf3-%02d'}
H={'nguon':'Khung căn tách theo màu và số căn trên mặt bằng tầng chủ đầu tư (tỉ lệ từ diện tích in trên sơ đồ), đặt lên ảnh vệ tinh Esri khớp mái tòa (vị trí theo OpenStreetMap); minh họa, sai lệch vài mét.',
   'tam':[round(TAM[0],2),round(TAM[1],2)],'lat':round(LAT,7),'duong':[],'tang':{'h1':4.5,'h':3.3,'de':3},'toa':{}}
TANG={}
for t in ['SF1','SF2','SF3']:
    ten=['1','2','3']+[x for p in TR[t] for x in p]
    if t=='SF3': ten+=['40','41']
    TANG[t]=ten;idx={n:i+1 for i,n in enumerate(ten)}
    nhom=[];gall=[];vt=[]
    for g,G in NHOM[t].items():
        ms=G['ma'].split();o=[]
        for m in ms:
            q=poly(t,g,K[t+g]['u'][m]['p']);gall.append(q);l,a,b=G['dt'][m]
            o.append({'c':m,'l':l,'p':r2(q)})
        # mỗi trang một nhóm (ảnh riêng), cùng khung căn
        fl=sorted(idx[n] for pi in G['trang'] for n in TR[t][pi if t!='SF3' else pi-1])
        nhom.append({'t':fl,'mb':g,'o':o,'op':op(t,g)})
        vt.append((g,dong([poly(t,g,u['p']) for u in K[t+g]['u'].values()]),[idx[n] for pi in G['trang'] for n in TR[t][pi if t!='SF3' else pi-1]]))
    full=dong(gall);toa={'ten':['TÒA '+t,str(len(ten))+' tầng'],'vien':r2(full),'n':len(ten),'nhom':nhom}
    if t=='SF1':   # tầng 22–29 chỉ còn cánh tây
        c=[v for v in vt if v[0]=='c'][0];toa['vien']=r2(c[1]);toa['vienT']=[{'t':list(range(1,idx['19']+1)),'p':r2(full)}]
    if t=='SF3': toa['vienT']=[]
    H['toa'][t]=toa
    print(t,len(ten),'tầng',round(full.area),'m2')
json.dump(H,open('hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(TANG,open('tang.json','w'),ensure_ascii=False)
# tầng -> ảnh trang mặt bằng
PG={t:{n:ANH[t]%(i+1) for i,p in enumerate(TR[t]) for n in p} for t in TR}
json.dump(PG,open('trang.json','w'),ensure_ascii=False)
