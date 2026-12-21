# tách khung căn tầng Mezza (H1, H2) và Penthouse 40, 41 (H1) trên ảnh 140,02 dpi (a-*.png)
import json,re,cv2,numpy as np,sys
sys.path.insert(0,'../sf')
from chia import chia
from tron import tron
F=json.load(open('hvfit.json'));PW=json.load(open('../hv/phW.json'))
def nhan(f):
    W=[(float(a),float(b),t) for a,b,t in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)"[^>]*>([^<]*)</word>',open('../hv/'+f+'.html').read())]
    o={}
    for x,y,t in W:
        if re.match(r'H[12][–-]',t):
            near=sorted([(yy,xx,tt) for xx,yy,tt in W if abs(xx-x)<60 and 0<yy-y<60]);ln={}
            for yy,xx,tt in near: ln.setdefault(round(yy-y),[]).append(tt)
            rows=[' '.join(v) for k,v in sorted(ln.items())]
            loai=rows[0];so=[r.split()[0] for r in rows[1:] if re.match(r'[\d.]+',r)]
            o[re.split('[–-]',t,1)[1]]=[loai]+so
    return o
OUT={}
for t,f in [('H1','mezza-1'),('H2','mezza-2')]:
    im=cv2.imread('../hv/a-'+f+'.png');k=json.load(open('../hv/a-'+f+'.json'));lab=nhan(f)
    P,_=chia(im,k);ma=[]
    for c in F[t]['ma']: ma.append('M'+c if 'M'+c in lab else c)
    assert set(ma)==set(lab),(t,set(ma)^set(lab))
    OUT[t+'m']=dict(u={m:dict(p=p.tolist(),c=list(c[:2])) for m,p,c in zip(ma,P,k)},dt=lab,W=im.shape[1],H=im.shape[0])
S=1.867  # ảnh xem nửa cỡ 150 dpi -> 140,02 dpi
HAT={'PH05':(690,230),'PH06':(1040,240),'PH08A':(1300,230),'PH05A':(670,410),'PH08':(1165,410),'PH03':(650,580),'PH02':(860,580),'PH01':(1180,580)}
for f,fl in [('ph-1','40'),('ph-2','41')]:
    im=cv2.imread('../hv/a-'+f+'.png');lab=nhan(f);ks=list(HAT);pts=[(int(x*S),int(y*S),8) for x,y in HAT.values()]
    P,_=chia(im,pts);assert set(ks)==set(lab),(set(ks)^set(lab))
    OUT['H1p'+fl]=dict(u={m:dict(p=p.tolist(),c=list(c[:2])) for m,p,c in zip(ks,P,pts)},dt=lab,W=im.shape[1],H=im.shape[0])
json.dump(OUT,open('hvthem.json','w'),ensure_ascii=False)
for k,v in OUT.items(): print(k,{m:v['dt'][m] for m in list(v['dt'])[:3]})
# ảnh kiểm tra
for k,f in [('H1m','mezza-1'),('H2m','mezza-2'),('H1p40','ph-1'),('H1p41','ph-2')]:
    im=cv2.imread('../hv/a-'+f+'.png')
    for m,u in OUT[k]['u'].items(): cv2.polylines(im,[np.array(u['p'],np.int32)],True,(0,0,255),3);cv2.putText(im,m,tuple(map(int,u['c'])),0,1,(0,0,200),3)
    cv2.imwrite('k-'+k+'.jpg',cv2.resize(im,None,fx=.45,fy=.45))
