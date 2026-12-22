"""Cắt mặt tiền thật từ phối cảnh chủ đầu tư, nắn phẳng theo 4 góc, chia đúng từng tầng (40 px/tầng) cho sa bàn The Senique (vin1/mt-*.webp).
Ảnh nguồn đặt trong thư mục ghi ở biến ANH: masterisehomes.com (Lakeside, Waterfront), baodautu.vn (Pavilion, Beverly), vtcnews.vn (Paris), vietnamnet (Zurich), baophapluat.vn (London), batdongsan (Zenpark), market.vinhomes.vn (Sapphire).
Chạy: ANH=<thư mục> python3 tools/senique_mat_tien.py, rồi chép dòng in cuối vào MT của tools/senique_vin1.py"""
import os,cv2,numpy as np
G=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));ANH=os.environ.get('ANH','.')
R=40 # px mot tang
q3=lambda p:[(540+x/3.2,270+y/3.2) for x,y in p]
S={ # ten:(anh,[quad TL,TR,BR,BL]...,rong tung quad (m))
'senique':(G+'/du-an/The-Senique/anh-the-senique.jpg',[([(632,88),(804,133),(804,792),(632,845)],30)]),
'senique-hoi':(G+'/du-an/The-Senique/anh-the-senique.jpg',[([(547,97),(630,62),(630,862),(547,820)],13)]),
'lop':(G+'/du-an/Lumiere-Orient-Pearl/anh-lumiere-orient-pearl.jpg',[([(632,186),(692,184),(692,452),(632,450)],22)]),
'lakeside':('lakeside.png',[([(135,190),(530,88),(530,955),(135,968)],46)]),
'waterfront':('waterfront.png',[([(90,275),(315,258),(315,962),(90,948)],30)]),
'zenpark':('zenpark.png',[([(247,95),(935,195),(935,1118),(247,1138)],50)]),
'pavilion':('pavilion.png',[([(413,225),(683,165),(683,1400),(413,1325)],26)]),
'sapphire':('sapphire.png',[([(240,95),(635,185),(635,850),(240,875)],40)]),
'paris':('paris.png',[([(187,75),(785,170),(785,1258),(187,1258)],46)]),
'zurich':('zurich.png',[([(525,160),(832,255),(832,795),(512,745)],16)]),
'beverly':('beverly.png',[(q3([(72,290),(262,335),(355,1560),(160,1490)]),14),(q3([(262,335),(455,292),(532,1412),(355,1562)]),16)]),
'london':('london.png',[([(430,295),(740,280),(615,1395),(335,1395)],28)]),
}
import json
if __name__=='__main__':
  o=[];meta={};D=G+'/du-an/The-Senique/vin1/'
  CH={'senique':37,'senique-hoi':37,'lop':30,'lakeside':37,'waterfront':26,'zenpark':24,'pavilion':30,'sapphire':20,'paris':28,'zurich':6,'beverly':26,'london':24}
  for k,(f,q) in S.items():
    a=cv2.imread(f if f[0]=='/' else os.path.join(ANH,f));ps=[];wt=sum(w for _,w in q)
    for p,w in q:
        W=int(w*12);H=1600;M=cv2.getPerspectiveTransform(np.float32(p),np.float32([(0,0),(W,0),(W,H),(0,H)]));ps.append(cv2.warpPerspective(a,M,(W,H),flags=cv2.INTER_CUBIC))
    b=np.hstack(ps)
    g=cv2.cvtColor(ps[-1] if k!='beverly' else ps[1],cv2.COLOR_BGR2GRAY).astype(float);e=np.abs(np.diff(g,axis=0)).mean(1);e-=np.convolve(e,np.ones(121)/121,'same');best=None
    for n in np.arange(CH[k]*.72,CH[k]*1.3,.05):
        c=abs((e*np.exp(2j*np.pi*n*np.arange(len(e))/1600)).sum());best=max(best or (0,0),(c,n))
    n=best[1];N=int(round(n)) if abs(n-round(n))<.25 else int(n)
    H2=int(round(n*R));b=cv2.resize(b,(b.shape[1],H2),interpolation=cv2.INTER_AREA);b=b[H2-N*R:] if H2>=N*R else cv2.resize(b,(b.shape[1],N*R))
    if k in('waterfront','pavilion'):
        h=cv2.cvtColor(b,cv2.COLOR_BGR2HSV);m=(h[...,0]>22)&(h[...,0]<90)&(h[...,1]>40);h[...,1][m]=h[...,1][m]//4;b=cv2.cvtColor(h,cv2.COLOR_HSV2BGR)
    if k=='zenpark': b=np.clip(b*1.28+6,0,255).astype(np.uint8)
    if k=='senique-hoi': b=b[:-3*R];N-=3
    if k=='zurich': b=np.hstack([b,b[:,::-1]]);wt*=2
    cv2.imwrite(D+'mt-'+k+'.webp',b,[cv2.IMWRITE_WEBP_QUALITY,82]);meta[k]=[N,wt];print(k,round(n,2),N,b.shape)
  print(meta)
