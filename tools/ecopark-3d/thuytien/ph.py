# Thủy Tiên: tầng Sky Villas (PH) ốp lên sa bàn 3D. Ảnh can-ho/thuy-tien-05 (TT1, 3 căn) / -06 (TT2, 4 căn) cùng hướng, cùng khung tòa với mặt bằng điển hình:
# khớp hộp bao khối nhà (vùng tô màu + sân vườn) giữa ảnh Sky Villas và ảnh mặt bằng kiểu a đã ốp (op.m), khung căn tách theo màu (sv.py).
import json,cv2,numpy as np,sys
from shapely.geometry import Polygon
R='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/';H=json.load(open(R+'thuy-tien/hinh-3d.json'))
SV={'TT1':('thuy-tien-05',{'SV-01':'289.6','SV-02':'318.3','SV-03':'268.0'}),'TT2':('thuy-tien-06',{'SV-01':'271.5','SV-02':'250.7','SV-03':'242.5','SV-04':'262.2'})}
def bbox(img):
    a=img.astype(int);h,w=a.shape[:2]
    m=((a.max(2)-a.min(2))>18)&(a.mean(2)>120);m[:, :int(w*.27)]=0;m[int(h*.76):,:]=0
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25),np.uint8))
    n,l,st,_=cv2.connectedComponentsWithStats(m);i=1+st[1:,4].argmax();x,y,ww,hh=st[i,:4];return x,y,x+ww,y+hh
PH=H['tang']['caoT']['TT1'].__len__()
for ma,(f,dt) in SV.items():
    T=H['toa'][ma];T['nhom']=[g for g in T['nhom'] if g['mb']!='ph']
    ga=next(g for g in T['nhom'] if g['mb']=='a')
    A=cv2.imread(R+'thuy-tien/mb/'+ga['anh']+'.webp');S=cv2.imread(R+'can-ho/'+f+'.webp')
    a=bbox(A);s=bbox(S);sx=(a[2]-a[0])/(s[2]-s[0]);sy=(a[3]-a[1])/(s[3]-s[1]);print(ma,'tỉ lệ',round(sx,4),round(sy,4))
    k=(sx+sy)/2;tx=a[0]-s[0]*k;ty=a[1]-s[1]*k
    m=ga['op']['m'];M=np.array([[m[0],m[1],m[2]],[m[3],m[4],m[5]],[0,0,1]])@np.array([[k,0,tx],[0,k,ty],[0,0,1]])
    J=json.load(open('/home/claude/work/tt/'+f+'.json'))
    o=[]
    for c,p in J['unit'].items():
        P=(M@np.vstack([np.array(p).T,np.ones(len(p))]))[:2].T
        o.append({'c':c,'l':'Sky Villa','p':[[round(x,2),round(y,2)] for x,y in P],'tt':None,'th':None,'sv':None,'h':'','v':'','vt':[],'d':dt[c]})
        print(' ',c,dt[c],'m² sơ đồ / đo',round(Polygon(P).area,1))
    T['nhom'].append({'t':[PH],'mb':'ph','o':o,'op':{'w':S.shape[1],'h':S.shape[0],'m':[round(M[0,0],6),round(M[0,1],6),round(M[0,2],3),round(M[1,0],6),round(M[1,1],6),round(M[1,2],3)]},'anh':'../../can-ho/'+f,'ap':'tầng Sky Villas'})
json.dump(H,open(R+'thuy-tien/hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
