# Thủy Tiên: shop tầng 1 từ "TMKD TT1 (TRT5) 05072022(RS).pdf", "TMKD TT2 (TRT6) 24062022.pdf" (Drive THỦY TIÊN / MẶT BẰNG).
# Khung shop = vùng màu cam chứa nhãn mã (flood theo màu quanh nhãn), DT "tim tường/thông thủy" chép đúng sơ đồ; tỉ lệ px/m theo DT tim tường.
# Khối nhà tầng 1 = vùng cam + xanh (utility) + hồng (lounge) + sảnh, khớp vào viền tòa (dời, tỉ lệ cố định; sơ đồ hướng Bắc lên như mặt bằng tầng điển hình).
import fitz,re,json,cv2,numpy as np,sys,os
from shapely.geometry import Polygon
from shapely.ops import unary_union
Z=6;OUT={}
for ma,f in [('TT1','/home/claude/work/tt/tmkd1.pdf'),('TT2','/home/claude/work/tt/tmkd2.pdf')]:
    p=fitz.open(f)[0];pix=p.get_pixmap(matrix=fitz.Matrix(Z,Z),alpha=False)
    a=np.frombuffer(pix.samples,np.uint8).reshape(pix.h,pix.w,3)[:,:,::-1].copy();ai=a.astype(int)
    W=p.get_text('words');S={}
    for j,w in enumerate(W):
        if re.fullmatch(r'TT\d01S\w+',w[4]):
            dt=W[j+1][4];tt,th=re.findall(r'([\d.]+)m2',dt)
            cx,cy=(w[0]+w[2])/2*Z,(w[1]+w[3])/2*Z;h=(w[3]-w[1])*Z
            ring=np.vstack([ai[int(cy+dy),int(cx+dx)] for dx,dy in [(0,-1.6*h),(0,2.8*h),(-2.5*h,0),(2.5*h,0),(-2.5*h,2.4*h),(2.5*h,2.4*h)]])
            col=np.median(ring,0);m=(np.abs(ai-col).sum(2)<20).astype(np.uint8)
            cv2.rectangle(m,(int(w[0]*Z)-4,int(w[1]*Z)-4),(int(max(w[2],W[j+1][2])*Z)+4,int(W[j+1][3]*Z)+4),1,-1)
            m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
            n,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=4);lab=l[int(cy),int(cx)]
            mm=(l==lab).astype(np.uint8);mm=cv2.morphologyEx(mm,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
            cs,_=cv2.findContours(mm,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
            P=Polygon(cs[0][:,0]).buffer(0).simplify(4);S[w[4]]={'p':[list(map(float,q)) for q in P.exterior.coords[:-1]],'tt':tt,'th':th,'col':col.tolist()}
    r=[Polygon(v['p']).area/float(v['tt']) for v in S.values()];print(ma,len(S),'px²/m² trung vị',round(np.median(r)),'lệch',round(min(r)/np.median(r),2),round(max(r)/np.median(r),2))
    OUT[ma]={'shop':S,'W':pix.w,'H':pix.h,'k':float(np.sqrt(np.median(r)))}
    v=a.copy()
    for c,s in S.items(): cv2.polylines(v,[np.int32(s['p'])],True,(0,0,255),8)
    cv2.imwrite(f'/tmp/shop-{ma}.jpg',cv2.resize(v,None,fx=.18,fy=.18))
json.dump(OUT,open(os.path.dirname(os.path.abspath(__file__))+'/shop.json','w'))
