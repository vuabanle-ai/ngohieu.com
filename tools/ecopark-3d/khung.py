import sys,json,cv2,numpy as np
sys.path.insert(0,'../sf')
from chia import chia
from du import NHOM
from PIL import Image
R=json.load(open('../sf/tron.json'))
def rd(p): return cv2.imread(p) if not p.endswith('webp') else cv2.cvtColor(np.array(Image.open(p).convert('RGB')),cv2.COLOR_RGB2BGR)
OUT={}
for t,G in NHOM.items():
    for k,g in G.items():
        p=[q for q in R if q.split('/')[-1].split('.')[0]==g['rep']][0];im=rd(p);c=R[p]
        P,B=chia(im,c);ma=g['ma'].split()
        u={};r=[]
        for m,pp,(x,y,rr) in zip(ma,P,c):
            a=cv2.contourArea(pp.astype(np.float32));u[m]=dict(p=pp.tolist(),c=[x,y]);r.append(a/float(g['dt'][m][1]))
        cs,_=cv2.findContours(B,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);bb=max(cs,key=cv2.contourArea)
        OUT[t+k]=dict(u=u,B=cv2.approxPolyDP(bb,4,True).reshape(-1,2).tolist(),W=im.shape[1],H=im.shape[0],img=p)
        print(t,k,'px/m',round(np.sqrt(np.median(r)),2),'spread',np.round(np.sqrt(np.percentile(r,[20,80])),2))
json.dump(OUT,open('khung.json','w'))
