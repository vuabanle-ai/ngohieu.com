"""Chỉnh vị trí sa bàn sau góp ý anh Hiếu 26/12/2026: mép đông dự án phải áp sát, song song đường sắt.
Chạy MỘT LẦN sau xuat.py (chạy lại trên dữ liệu đã chỉnh sẽ bị dừng). Uốn mềm (thin plate) theo điểm khống chế (mét quanh `tam`):
đường sắt Hà Nội - Lào Cai lấy từ OpenStreetMap way 263053635, đường Cao Lỗ (way 972186117) giữ nguyên."""
import json,sys,os,cv2,numpy as np
from scipy.interpolate import RBFInterpolator as F
DA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../du-an/Flamingo-Co-Loa-City/')
RA=sys.argv[1] if len(sys.argv)>1 else DA
K=json.load(open(DA+'sa-ban.json'));assert not K.get('chinh'),'đã chỉnh rồi'
A=np.array([-63,-449.]);B=np.array([476,123.]);u=(B-A)/np.linalg.norm(B-A);n=np.array([-u[1],u[0]])  # đường sắt; n hướng vào dự án
R=np.array(K['ranh']);HO=13.   # mép đường phía đông cách tim đường sắt (m)
def mep(a):  # khoảng cách mép đông hiện tại tới đường sắt ở vị trí a dọc đường sắt
  P=np.vstack([R,R[:1]]);s=(P-A)@u;d=(P-A)@n;c=[]
  for i in range(len(P)-1):
    if (s[i]-a)*(s[i+1]-a)<=0 and s[i]!=s[i+1]: c.append(d[i]+(a-s[i])/(s[i+1]-s[i])*(d[i+1]-d[i]))
  return min(c)
g,t=[],[]
for a in (-280,-230,-180,-120,-60,0,60,120,180,240,300,350,400,440):
  d=mep(a);g.append(A+u*a+n*d);t.append(A+u*a+n*HO);print(a,round(d,1))
FIX=[(-485,-495),(-100,122),(0,122),(100,122),(200,122),(272,122),(-120,240),(-68,393),(-26,507),(20,585),(60,585),(120,450),(193,300),(235,210)]
DOI={(-485,-495):(6,4),(272,122):(12,0),(235,210):(10,3),(193,300):(8,3),(120,450):(6,2)}
for p in FIX: g.append(np.array(p,float));t.append(np.array(p,float)+DOI.get(p,(0,0)))
for p in [(-432,-439),(-393,-405),(-313,-324)]: g.append(np.array(p,float));t.append(np.array(p,float)+(9,-5))
for p in [(-265,-247),(-228,-174),(-186,-88)]: g.append(np.array(p,float));t.append(np.array(p,float)+(3,-1))
g,t=np.array(g),np.array(t);f=F(g,t-g,kernel='thin_plate_spline',smoothing=30)
W=lambda p:np.asarray(p,float)+f(np.asarray(p,float))
D=lambda ps:[[round(float(a),2),round(float(b),2)] for a,b in W(ps)]
ar=lambda p:abs((p[:,0]*np.roll(p[:,1],-1)-p[:,1]*np.roll(p[:,0],-1)).sum())/2
print('ha',ar(R)/1e4,'->',ar(W(R))/1e4)
X0,Z0,X1,Z1=K['khung']
def cat(ps,m=8.):  # cắt góc ngã tư tràn qua đường sắt
  r=[]
  for a,b in zip(ps,np.roll(ps,-1,0)):
    da,db=(a-A)@n-m,(b-A)@n-m
    if da>=0: r.append(a)
    if da*db<0: r.append(a+(b-a)*da/(da-db))
  return np.array(r)
RM=cat(W(R));print('ha sau cắt',ar(RM)/1e4)
# nền: ánh xạ ngược trên lưới 5 m rồi nội suy
gx,gz=np.meshgrid(np.arange(X0,X1+5,5.),np.arange(Z0,Z1+5,5.));T=np.c_[gx.ravel(),gz.ravel()];P=T.copy()
for _ in range(25): P=T-f(P)
print('sai số ngược',np.abs(W(P)-T).max())
for ten,q in (('nen-tmb.webp',84),('nen-tmb-nho.webp',74)):
  i=cv2.imread(DA+ten,-1);h,w=i.shape[:2];sx,sz=w/(X1-X0),h/(Z1-Z0)
  U,V=np.meshgrid((np.arange(w)+.5)/sx/5,(np.arange(h)+.5)/sz/5);U,V=U.astype(np.float32),V.astype(np.float32)
  mx=cv2.remap(((P[:,0]-X0)*sx-.5).reshape(gx.shape).astype(np.float32),U,V,1);mz=cv2.remap(((P[:,1]-Z0)*sz-.5).reshape(gx.shape).astype(np.float32),U,V,1)
  # lớp màu không lẫn viền đen: ảnh gốc có sẵn màu ngoài ranh
  o=cv2.remap(i,mx,mz,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);o[...,3]=cv2.remap(i[...,3],mx,mz,1,borderValue=0)
  m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.int32((RM-[X0,Z0])*[sx,sz])],255);o[...,3]=np.minimum(o[...,3],cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3))),(0,0),.8))
  cv2.imwrite(os.path.join(RA,ten),o,[cv2.IMWRITE_WEBP_QUALITY,q])
K['ranh']=[[round(float(a),1),round(float(b),1)] for a,b in RM]
n_=len(K['lo']);q=D([p for l in K['lo'] for p in l['p']])
for j,l in enumerate(K['lo']): l['p']=q[j*4:j*4+4]
q=D([c[:2] for c in K['cay']])
for c,p in zip(K['cay'],q): c[0],c[1]=round(p[0],1),round(p[1],1)
for k in K['kh']: k['p']=[D(p) for p in k['p']]
K['trung']=D([K['trung']])[0];K['chinh']='2026-12-26 mép đông áp đường sắt'
json.dump(K,open(os.path.join(RA,'sa-ban.json'),'w'),ensure_ascii=False,separators=(',',':'))
print('nhãn',D([(35,-22),(-330,-450),(-190,-40)]))
