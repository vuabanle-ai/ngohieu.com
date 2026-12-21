# Cắt mảng mặt tiền từ ảnh phối cảnh chủ đầu tư thành ảnh ốp lặp cho sa bàn 3D: python3 mt.py anh.jpg x0 y0 x1 y1 ra.webp [cao_tang_m]
import sys,cv2,numpy as np
a=cv2.imread(sys.argv[1]);x0,y0,x1,y1=map(int,sys.argv[2:6]);H=float(sys.argv[7]) if len(sys.argv)>7 else 3.3
b=a[y0:y1,x0:x1]
def prof(z): g=cv2.cvtColor(z,cv2.COLOR_BGR2GRAY).astype(float);r=np.abs(np.diff(g,axis=0)).mean(1);return r-r.mean()
w3=b.shape[1]//3;L=prof(b[:,:w3]);R=prof(b[:,-w3:]);best=(-1e18,0)
for d in np.arange(-12,12.01,.25):
    Rs=np.interp(np.arange(len(L))+d,np.arange(len(R)),R);best=max(best,(float((L*Rs).sum()),d))
d=best[1];dx=b.shape[1]-w3
M=np.float32([[1,0,0],[d/dx,1,-d/dx*(w3/2)]]);b=cv2.warpAffine(b,M,(b.shape[1],b.shape[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
m=int(abs(d))+2;b=b[m:-m] if m else b
print('nghieng',d)
g=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY).astype(float);r=np.abs(np.diff(g,axis=0)).mean(1);r=r-r.mean()
ac=np.correlate(r,r,'full')[len(r)-1:];lo=int(sys.argv[8]) if len(sys.argv)>8 else 15;hi=len(r)//2
if len(sys.argv)>9: e=float(sys.argv[9]);lo,hi=int(e*.78),int(e*1.25)+1
p=lo+int(np.argmax(ac[lo:hi]))
# tinh chỉnh bước tầng bằng trung bình nhiều chu kỳ
k=max(1,int((y1-y0)//p));best=None
for q in np.arange(p-1.5,p+1.5,.05):
    s=sum(ac[int(round(q*i))] for i in range(1,k) if int(round(q*i))<len(ac));best=max(best or (s,q),(s,q))
p=best[1];k=min(6,int(b.shape[0]//p));hh=int(round(p*k))
c=b[:hh];ppm=p/H;w=c.shape[1]/ppm
sc=min(1.0,1600/(c.shape[1]*128/p));o=cv2.resize(c,(int(round(c.shape[1]*128/p*sc)),int(128*k*sc)),interpolation=cv2.INTER_CUBIC)
cv2.imwrite(sys.argv[6],o,[cv2.IMWRITE_WEBP_QUALITY,88])
print(f'buoc tang {p:.2f}px, {k} tang, rong {w:.2f} m, anh {o.shape[1]}x{o.shape[0]}')
