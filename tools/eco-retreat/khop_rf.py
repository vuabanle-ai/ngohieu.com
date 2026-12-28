import json, numpy as np, cv2
L=json.load(open('lots-rf.json')); PT2PX=5000/(2230.739013671875+1155.970703125); OX,OY=1155.970703125,499.2652587890625
polys=[(np.array(l['p'])+[OX,OY])*PT2PX for l in L]
im=cv2.imread('sat-rf.jpg'); H,W=im.shape[:2]
b,g,r=[im[...,i].astype(np.float32) for i in range(3)]
T=((r>140)&(g>115)&(r>b+20)&(r>=g-2)).astype(np.float32); T=cv2.GaussianBlur(T,(0,0),1.0)
A=np.float32([[2975,1590],[3130,1575],[3410,1650],[3610,1205]]); B=np.float32([[880,515],[985,482],[1195,480],[1210,180]])
ca0=A.mean(0); cb0=B.mean(0)
kq=[]
for s in np.arange(0.615,0.6651,0.005):
  for a in np.arange(9,18.01,0.25):
    c,sn=np.cos(np.radians(a))*s,np.sin(np.radians(a))*s; R=np.array([[c,sn],[-sn,c]])
    P=[(p-ca0)@R.T for p in polys]; allp=np.vstack(P); mn=np.floor(allp.min(0))-10; sz=(np.ceil(allp.max(0))-mn+10).astype(int)
    lot=np.zeros((sz[1],sz[0]),np.uint8); cv2.fillPoly(lot,[np.round(p-mn).astype(np.int32) for p in P],1)
    band=cv2.dilate(lot,np.ones((13,13),np.uint8))-lot
    tpl=band.astype(np.float32)/band.sum()-lot.astype(np.float32)/lot.sum()
    Rr=cv2.filter2D(T,-1,tpl,anchor=(0,0),borderType=cv2.BORDER_CONSTANT)
    # vị trí (x,y) của góc mẫu sao cho tâm điểm khống chế rơi vào cb0 + (dx,dy)
    x0=int(round(cb0[0]+mn[0])); y0=int(round(cb0[1]+mn[1])); w=45
    ys=slice(max(0,y0-w),min(H,y0+w+1)); xs=slice(max(0,x0-w),min(W,x0+w+1)); sub=Rr[ys,xs]
    if sub.size==0: continue
    _,mx,_,loc=cv2.minMaxLoc(sub); kq.append((mx,s,a,loc[0]+xs.start-x0,loc[1]+ys.start-y0))
kq.sort(reverse=True)
for k in kq[:12]: print([round(float(v),3) for v in k])
mx,s,a,dx,dy=kq[0]; c,sn=np.cos(np.radians(a))*s,np.sin(np.radians(a))*s
M=np.array([[c,sn,0],[-sn,c,0]]); M[:,2]=cb0+[dx,dy]-M[:,:2]@ca0; np.save('M_master2satrf.npy',M); print(M, (np.c_[A,np.ones(4)]@M.T-B).round(1).tolist())
o=im.copy(); cv2.polylines(o,[np.round(p@M[:,:2].T+M[:,2]).astype(np.int32) for p in polys],True,(0,255,255),1,cv2.LINE_AA); cv2.imwrite('ov3.jpg',o,[cv2.IMWRITE_JPEG_QUALITY,80])
