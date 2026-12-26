"""Nắn lô về đúng ô màu trên nền mới (chạy một lần sau nen_moi.py): mỗi lô chỉ dời vuông góc với dãy khi độ phủ màu tăng rõ."""
import json,os,cv2,numpy as np
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../du-an/Flamingo-Co-Loa-City/')
K=json.load(open(D+'sa-ban.json'));i=cv2.imread(D+'nen-tmb.webp',-1)[...,:3];x0,z0,x1,z1=K['khung'];s=i.shape[1]/(x1-x0)
H,S,V=cv2.split(cv2.cvtColor(i,cv2.COLOR_BGR2HSV));m=lambda a,b,sa,v:cv2.morphologyEx(((H>=a)&(H<=b)&(S>sa)&(V>v)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)))
B={'IV':m(74,88,120,130),'GV':m(46,60,90,140),'FT':m(8,18,170,190),'FS':m(21,29,170,190),'GT':m(98,112,90,130),'BS':m(168,179,90,170)}
def phu(t,p):
  q=(np.array(p)-[x0,z0])*s;a=np.floor(q.min(0)).astype(int);b=np.ceil(q.max(0)).astype(int)+1;M=np.zeros((b-a)[::-1],np.uint8);cv2.fillPoly(M,[np.int32(np.round(q-a))],1);w=B[t][a[1]:b[1],a[0]:b[0]];return (w*M).sum()/M.sum()
L=K['lo'];k=next(k for k in L[0] if L[0][k] in B);C=np.array([np.mean(l['p'],0) for l in L]);n=0;tr=[];sa=[];moi=[]
for j,l in enumerate(L):
  p=np.array(l['p']);d=np.linalg.norm(C-C[j],axis=1);d[j]=9e9;u=C[d.argmin()]-C[j];u/=np.linalg.norm(u);v=np.array([-u[1],u[0]])
  c0=phu(l[k],p);best=max((phu(l[k],p+v*e)-.012*abs(e),-abs(e),e) for e in np.arange(-6,6.1,.4));c1=phu(l[k],p+v*best[2])
  if l[k] not in('IV','GV'): c1=c0
  if c1-c0>.08: moi.append((j,p+v*best[2],best[2]))
  tr.append(c0);sa.append(max(c0,c1) if c1-c0>.08 else c0)
for j,p,e in moi: L[j]['p']=[[round(float(a),2),round(float(b),2)] for a,b in p]
print('dời',len(moi),'lô; dời xa nhất',max([abs(e) for *_,e in moi] or [0]));tr,sa=np.array(tr),np.array(sa);print('độ phủ nhỏ nhất',tr.min().round(2),'->',sa.min().round(2),'trung bình',tr.mean().round(3),sa.mean().round(3),'dưới .7:',(tr<.7).sum(),(sa<.7).sum())
json.dump(K,open(D+'sa-ban.json','w'),ensure_ascii=False,separators=(',',':'))
