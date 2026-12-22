# Ốp viền phân khu, lô thấp tầng, chân tòa cao tầng lên ảnh phối cảnh tổng thể (5663x3185): cùng phép homography + bù thin-plate của pclab.py
# (12 điểm khớp sơ đồ <-> phối cảnh). Ghi D['pc']['v'] (viền khu), ['lo'] (lô có mã), ['ct'] (chân tòa) vào du-lieu.json. Minh họa, lệch vài chục px.
import json,math,cv2,numpy as np
from scipy.interpolate import RBFInterpolator
R0='/home/claude/ngohieu.com/tools/ecopark-3d/';DA='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/'
f=5663/1600
S=np.float64([[722,1145],[825,1305],[855,1515],[845,1375],[1065,1270],[380,1130],[615,950],[490,595],[455,1060],[262,880],[472,240],[822,412]])
I=np.float64([[805,570],[1048,636],[1258,798],[1120,678],[1240,528],[395,719],[613,490],[280,360],[505,615],[178,505],[235,165],[580,172]])
Hm,_=cv2.findHomography(np.float32(S),np.float32(I),0)
hp=lambda p:cv2.perspectiveTransform(np.float32(p)[None],Hm)[0].astype(np.float64)
rb=RBFInterpolator(S,I-hp(S),kernel='thin_plate_spline',smoothing=5)
pr=lambda p:(hp(p)+rb(np.float64(p)))*f
K=json.load(open(R0+'sch-k.json'));D=json.load(open(DA+'du-lieu.json'))
R=6378137;mx=lambda lat,lng:(math.radians(lng)*R, math.log(math.tan(math.pi/4+math.radians(lat)/2))*R)
P=lambda x,y:((x-K['X0'])*K['S'],(K['Y0']-y)*K['S'])
def chieu(pts,buoc=None):
  v=np.array([P(*mx(*q)) for q in pts])
  if buoc:  # chia nhỏ cạnh để bù cong đúng theo thin-plate
    w=[];n=len(v)
    for i in range(n):
      a,b=v[i],v[(i+1)%n];m=max(1,int(np.hypot(*(b-a))/buoc));w+=[a+(b-a)*t/m for t in range(m)]
    v=np.array(w)
  return [[round(x),round(y)] for x,y in pr(v)]
D['pc']['v']={k['id']:[chieu(r,8) for r in k['vien']] for k in D['khu']}
D['pc']['lo']={k['id']:[[x['m'],x['dt'],chieu(x['p'])] for x in k['lo']] for k in D['khu'] if k.get('lo')}
D['pc']['ct']={t['t']:[[n,chieu(p)] for n,h,p in t['h']] for t in D['toa'] if t.get('h')}
json.dump(D,open(DA+'du-lieu.json','w'),ensure_ascii=False,separators=(',',':'))
a=cv2.imread('/home/claude/work/eco/pc.jpg')
for v in D['pc']['v'].values():
  for r in v: cv2.polylines(a,[np.int32(r)],True,(0,255,255),5)
for v in D['pc']['ct'].values():
  for n,r in v: cv2.polylines(a,[np.int32(r)],True,(255,0,255),5)
cv2.imwrite('/tmp/pcv.jpg',cv2.resize(a,(1800,1012)))
print(len(D['pc']['v']),len(D['pc']['ct']))
