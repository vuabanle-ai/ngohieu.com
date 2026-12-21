import json,math,cv2,numpy as np
from scipy.interpolate import RBFInterpolator
f=5663/1600
S=np.float64([[722,1145],[825,1305],[855,1515],[845,1375],[1065,1270],[380,1130],[615,950],[490,595],[455,1060],[262,880],[472,240],[822,412]])
I=np.float64([[805,570],[1048,636],[1258,798],[1120,678],[1240,528],[395,719],[613,490],[280,360],[505,615],[178,505],[235,165],[580,172]])
Hm,_=cv2.findHomography(np.float32(S),np.float32(I),0)
hp=lambda p:cv2.perspectiveTransform(np.float32(p)[None],Hm)[0].astype(np.float64)
res=I-hp(S);rb=RBFInterpolator(S,res,kernel='thin_plate_spline',smoothing=5)
pr=lambda p:hp(p)+rb(np.float64(p))
K=json.load(open('sch-k.json'));D=json.load(open('/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/du-lieu.json'))
R=6378137;mx=lambda lat,lng:(math.radians(lng)*R, math.log(math.tan(math.pi/4+math.radians(lat)/2))*R)
P=lambda x,y:((x-K['X0'])*K['S'],(K['Y0']-y)*K['S'])
L=[]
for k in D['khu']:
    v=np.array([P(*mx(*q)) for q in k['vien'][0]]);L.append(('k',k['id'],k['t'],pr([v.mean(0)])[0]))
for t in D['toa']:
    if t.get('h'):
        for n,h,p in t['h']:
            v=np.array([P(*mx(*q)) for q in p]);L.append(('t',t['t'],n,pr([v.mean(0)])[0]))
    else: L.append(('t',t['t'],'',pr([P(*mx(*t['c']))])[0]))
a=cv2.resize(cv2.imread('eco/pc.jpg'),(1600,900))
for ty,i,n,(x,y) in L:
    c=(0,0,255) if ty=='k' else (255,255,0);cv2.circle(a,(int(x),int(y)),4,c,-1);cv2.putText(a,(n if ty=='k' else i[:10]+' '+n)[:22],(int(x)+5,int(y)),0,.4,c,1)
cv2.imwrite('/tmp/pclab.jpg',a)
json.dump([[ty,i,n,round(x,1),round(y,1)] for ty,i,n,(x,y) in L],open('pclab.json','w'),ensure_ascii=False)
