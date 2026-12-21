import json,math,numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union
from du import NHOM
K=json.load(open('khung.json'))
PXM={'H1':34.93,'H2':36.77};MPX=0.27883;RR=20037508.342789244;MPP=2*RR/(256*2**19)
DAT={'H1':(0,(545,1050)),'H2':(0,(822,702))};X0,Y0=416399,230913
def sat2merc(p): p=np.asarray(p,float);return np.c_[(X0*256+p[:,0])*MPP-RR, RR-(Y0*256+p[:,1])*MPP]
def img2sat(t,P):
    phi,T=DAT[t];k=K[t+'a'];c=np.array([k['W']/2,k['H']/2]);th=math.radians(phi);R=np.array([[math.cos(th),-math.sin(th)],[math.sin(th),math.cos(th)]])
    return (np.asarray(P,float)-c)@R.T/PXM[t]/MPX+np.array(T)
TAM=np.vstack([sat2merc(img2sat(t,K[t+'a']['B'])) for t in DAT]).mean(0)
LAT=math.degrees(2*math.atan(math.exp(TAM[1]/6378137))-math.pi/2);KM=1/math.cos(math.radians(LAT))
def loc(t,P): m=sat2merc(img2sat(t,P));return np.c_[(m[:,0]-TAM[0])/KM,(TAM[1]-m[:,1])/KM]
def op(t):
    k=K[t+'a'];w=loc(t,np.array([[0,0],[1000,0],[0,1000]],float));a,d=(w[1]-w[0])/1000;b,e=(w[2]-w[0])/1000;c,f=w[0]
    return {'w':k['W'],'h':k['H'],'m':[round(a,6),round(b,6),round(c,3),round(d,6),round(e,6),round(f,3)]}
r2=lambda g:[[round(x,2),round(y,2)] for x,y in list(g.exterior.coords)[:-1]]
def poly(t,p): q=Polygon(loc(t,p)).buffer(0);q=max(q.geoms,key=lambda x:x.area) if q.geom_type=='MultiPolygon' else q;return q.simplify(.2)
H={'nguon':'Khung căn tách từ mặt bằng tầng điển hình chủ đầu tư, đặt lên ảnh vệ tinh Esri khớp mái tòa; minh họa.','tam':[round(TAM[0],2),round(TAM[1],2)],'lat':round(LAT,7),'duong':[],'tang':{'h1':4.5,'h':3.3,'de':2},'toa':{}}
TANG={'H1':list(range(6,17)),'H2':[]}
T2=json.load(open('hvthem.json'));PW=json.load(open('../hv/phW.json'))
# ảnh 140,02 dpi của bản Mezza/Penthouse -> khung ảnh tầng điển hình (cùng bộ bản vẽ: H1 lệch 14,173 pt = 27,56 px; H2 khớp vòng tròn số căn)
def mz2dh(t,P):
    P=np.asarray(P,float)
    return P+[27.56,0] if t=='H1' else P*1.0557+[-601.2,-0.2]
def ph2dh(f,P):
    M=np.array(PW['a-ph-'+('1' if f=='40' else '2')]);P=np.asarray(P,float);return mz2dh('H1',P@M[:,:2].T+M[:,2])
def op2(t,fn,W,H,sc=1.5):   # ảnh 210 dpi
    u=np.array([[0,0],[1000,0],[0,1000]],float);w=loc(t,fn(u/sc));a,d=(w[1]-w[0])/1000;b,e=(w[2]-w[0])/1000;c,f=w[0]
    return {'w':int(W*sc),'h':int(H*sc),'m':[round(a,6),round(b,6),round(c,3),round(d,6),round(e,6),round(f,3)]}   # H1: "Layout DH1 (T06-16)" in trên bản vẽ rev12a; H2 bản vẽ không ghi tầng áp dụng
for t in ['H1','H2']:
    G=NHOM[t]['a'];o=[];gs=[]
    for m in G['ma'].split():
        q=poly(t,K[t+'a']['u'][m]['p']);gs.append(q);o.append({'c':m,'l':G['dt'][m][0],'p':r2(q)})
    u=unary_union([x.buffer(2.6,join_style=2) for x in gs]).buffer(-2.6,join_style=2)
    if u.geom_type=='MultiPolygon': u=max(u.geoms,key=lambda x:x.area)
    vien=Polygon(u.exterior).simplify(.3)
    nh=[{'t':TANG[t],'mb':'a','o':o,'op':op(t)}] if TANG[t] else []
    # tầng Mezza (20): cắt theo khối tầng điển hình
    g=T2[t+'m'];om=[]
    for m,uu in g['u'].items():
        q=Polygon(loc(t,mz2dh(t,uu['p']))).buffer(0).intersection(vien.buffer(.5))
        if q.geom_type!='Polygon': q=max(q.geoms,key=lambda x:x.area)
        om.append({'c':m,'l':g['dt'][m][0],'p':r2(q.simplify(.2))})
    nh.append({'t':[20],'mb':'m','o':om,'op':op2(t,lambda P:mz2dh(t,P),g['W'],g['H'])})
    if t=='H1':
        for fl in ['40','41']:
            g=T2['H1p'+fl];op_=[]
            for m,uu in g['u'].items():
                q=Polygon(loc(t,ph2dh(fl,uu['p']))).buffer(0);q=max(q.geoms,key=lambda x:x.area) if q.geom_type=='MultiPolygon' else q
                op_.append({'c':m,'l':g['dt'][m][0],'p':r2(q.simplify(.2))})
            nh.append({'t':[int(fl)],'mb':'p'+fl,'o':op_,'op':op2(t,lambda P,fl=fl:ph2dh(fl,P),g['W'],g['H'])})
    toa={'ten':['TÒA '+t,'41 tầng'],'vien':r2(vien),'n':41,'nhom':nh}
    H['toa'][t]=toa;print(t,round(u.area))
json.dump(H,open('hinh-hv.json','w'),ensure_ascii=False,separators=(',',':'))
