import cv2,json,numpy as np,sys
L=json.load(open('lab.json'));S=6;out={}
FILL=[(255,224,182),(247,238,146),(255,196,156),(194,237,255),(227,235,181)]
for i in '012':
  a=cv2.imread(f'h{i}.png');H,W=a.shape[:2];rgb=a[:,:,::-1].astype(int);res={}
  for r in L[i]:
    x,y=int(r['x']),int(r['y']);exp=float(r['dt'].split(' ')[0])/0.155*36;best=None
    for rad in range(10,160,6):
      for ang in np.linspace(0,2*np.pi,24,endpoint=False):
        px,py=int(x+rad*np.cos(ang)),int(y+rad*np.sin(ang))
        if not(0<=px<W and 0<=py<H) or min(np.abs(rgb[py,px]-f).sum() for f in FILL)>=12: continue
        m=np.zeros((H+2,W+2),np.uint8)
        cv2.floodFill(a,m,(px,py),0,(8,8,8),(8,8,8),4|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE|(255<<8))
        m=m[1:-1,1:-1];m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
        cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);c=max(cs,key=cv2.contourArea);A=cv2.contourArea(c)
        e=abs(np.log(A/exp)) if A>0 else 9
        if best is None or e<best[0]: best=(e,c,(px,py))
      if best and best[0]<.12: break
    if not best: print('no seed',r['ma']);continue
    e,c,sd=best
    ap=cv2.approxPolyDP(c,4,True)[:,0]
    res[r['ma']]={'p':ap.tolist(),'A':float(cv2.contourArea(c)),'dt':r['dt'],'mau':[int(v) for v in rgb[sd[1],sd[0]]]}
  out[i]=res
json.dump(out,open('shop.json','w'))
for i in '012':
  for k,v in out[i].items():
    s=v['dt'].split(' m²')[0]
    if s and v["A"]>0: print(i,k,round(v['A']/36,1),s, round(float(s)/(v['A']/36),4))
