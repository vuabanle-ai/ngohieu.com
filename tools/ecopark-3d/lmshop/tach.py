# Tách khung shop trên ảnh layout TMKD The Landmark (ảnh raster 2402 px trong "FILE PRESENT SHOP LANDMARK.pdf" trang 33 = tầng 1, 39 = tầng 2)
import cv2,numpy as np,json,sys
MAU={'b':(182,219,255),'y':(239,250,180),'o':(254,198,142)}
R={}
for f,n in [('/home/claude/work/lmshop/im-001.png','1'),('/home/claude/work/lmshop/im39-000.png','2')]:
    a=cv2.imread(f)[:,:,::-1].astype(int);out=[]
    dark=(a.sum(2)<330)
    for k,c in MAU.items():
        m=(np.abs(a-np.array(c)).max(2)<14)
        m2=m.astype(np.uint8)
        m2=cv2.morphologyEx(m2,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
        nl,lab,st,cen=cv2.connectedComponentsWithStats(m2,connectivity=4)
        for i in range(1,nl):
            if st[i,4]<500: continue
            sel=(lab==i)
            
            cs,_=cv2.findContours(sel.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
            c0=max(cs,key=cv2.contourArea);ap=cv2.approxPolyDP(c0,1.5,True)[:,0].tolist()
            out.append({'m':k,'p':ap,'a':int(st[i,4]),'c':[float(cen[i,0]),float(cen[i,1])],'bb':st[i,:4].tolist()})
    out.sort(key=lambda o:(o['c'][0]));R[n]=out
    v=cv2.imread(f)
    for j,o in enumerate(out):
        cv2.polylines(v,[np.array(o['p'])],True,(0,0,255),1)
        cv2.putText(v,str(j),(int(o['c'][0])-6,int(o['c'][1])+14),cv2.FONT_HERSHEY_SIMPLEX,.45,(0,0,200),1)
    cv2.imwrite(f'v{n}.png',v[620:1220,620:2000])
    print(n,len(out),sorted(o['a'] for o in out)[:8])
json.dump(R,open('tach.json','w'))
