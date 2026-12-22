# Tách khung shop trên layout TMKD (ảnh trang PDF render 6x: h<i>.png, nhãn lab.json {trang: [{ma,x,y,dt}]}).
# Khung = vùng cùng màu tô chứa nhãn (flood fill), chọn hạt giống quanh nhãn cho vùng có diện tích sát DT in trên sơ đồ.
# Dùng: python3 shop_tach.py <thư mục> "r,g,b;r,g,b"   -> shop.json
import cv2,json,numpy as np,sys,os
os.chdir(sys.argv[1]);FILL=[tuple(map(int,c.split(','))) for c in sys.argv[2].split(';')]
L=json.load(open('lab.json'))
def vung(a,px,py):
  H,W=a.shape[:2];m=np.zeros((H+2,W+2),np.uint8)
  cv2.floodFill(a,m,(px,py),0,(8,8,8),(8,8,8),4|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE|(255<<8))
  m=cv2.morphologyEx(m[1:-1,1:-1],cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
  cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);c=max(cs,key=cv2.contourArea);return c,cv2.contourArea(c)
def seeds(rgb,x,y,W,H):
  for rad in range(10,200,6):
    for ang in np.linspace(0,2*np.pi,24,endpoint=False):
      px,py=int(x+rad*np.cos(ang)),int(y+rad*np.sin(ang))
      if 0<=px<W and 0<=py<H and min(np.abs(rgb[py,px]-f).sum() for f in FILL)<14: yield px,py
out={};IMG={}
for i in L:
  a=cv2.imread(f'h{i}.png');IMG[i]=a
# tỉ lệ m²/px²: lượt 1, hạt giống gần nhất
R=[]
for i in L:
  a=IMG[i];H,W=a.shape[:2];rgb=a[:,:,::-1].astype(int)
  for r in L[i][:25]:
    s=next(seeds(rgb,int(r['x']),int(r['y']),W,H),None)
    if s and r['dt']: c,A=vung(a,*s);A>0 and R.append(float(r['dt'])/A)
K=float(np.median(R));print('m2/px2',K)
for i in L:
  a=IMG[i];H,W=a.shape[:2];rgb=a[:,:,::-1].astype(int);res={}
  for r in L[i]:
    exp=float(r['dt'])/K if r['dt'] else None;best=None;n=0
    for px,py in seeds(rgb,int(r['x']),int(r['y']),W,H):
      n+=1
      if n>60: break
      c,A=vung(a,px,py);e=abs(np.log(A/exp)) if exp and A>0 else (-A if not exp else 9)
      if best is None or e<best[0]: best=(e,c)
      if exp and best[0]<.1: break
    if not best: print('khong tach duoc',r['ma']);continue
    res[r['ma']]={'p':cv2.approxPolyDP(best[1],4,True)[:,0].tolist(),'A':float(cv2.contourArea(best[1])),'lech':round(float(best[0]),3),**{k:v for k,v in r.items() if k not in('x','y')}}
  out[i]=res;print(i,len(res),'lech lon:',[k for k,v in res.items() if v['lech']>.25])
json.dump(out,open('shop.json','w'),ensure_ascii=False)
