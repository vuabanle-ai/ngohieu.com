# Nhà phố Vịnh Đảo Haven Park (TT-PT4.xx) lên sa bàn chính: lô vector từ "TMB - NP VĐ HP - 11062021.pdf".
# Điểm PDF -> điểm layout TMKD Haven Park (dời đo bằng SIFT, cùng tỉ lệ: m2tmkd.json) -> mét (khop.json của shop Haven) -> lat/lng.
import json,math,sys,numpy as np,fitz,cv2
W0=sys.argv[1];HV=json.load(open(sys.argv[2]));K=json.load(open(sys.argv[3]));M=np.array(json.load(open(W0+'/m2tmkd.json'))['M'])
k,th=K['k'],K['th'];c,s=math.cos(th),math.sin(th);T=np.array([K['tx'],K['ty']]);TAM=np.array(HV['tam']);KM=1/math.cos(math.radians(HV['lat']));RR=20037508.342789244
def pt2m(p):
  p=np.asarray(p,float)*2;p=(p@M[:,:2].T+M[:,2])/2   # pt npvd -> pt TMKD (M đo trên ảnh 2x)
  q=(p*1.5-T)/k;return np.c_[c*q[:,0]+s*q[:,1],-s*q[:,0]+c*q[:,1]]
def m2ll(P):
  P=np.asarray(P,float);mx=TAM[0]+P[:,0]*KM;my=TAM[1]-P[:,1]*KM
  return np.c_[np.degrees(2*np.arctan(np.exp(my/6378137))-math.pi/2),np.degrees(mx/6378137)]
def ll2m(P):  # lat,lng -> mercator
  P=np.asarray(P,float);return np.c_[np.radians(P[:,1])*6378137,np.log(np.tan(math.pi/4+np.radians(P[:,0])/2))*6378137]
if __name__=='__main__':
  L=json.load(open(W0+'/npvd-khung.json'))['0'];out=[]
  for mc,v in L.items():
    P=m2ll(pt2m(np.array(v['p'])/6));out.append({'m':mc,'dt':v['dt'],'p':[[round(a,7),round(b,7)] for a,b in P]})
  json.dump(out,open(W0+'/npvd-lo.json','w'),ensure_ascii=False);print(len(out))
