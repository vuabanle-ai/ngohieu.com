"""Thủy Tiên Sky Villas (Ecopark): 2 tòa TT1, TT2 trung tầng. Nguồn: "MBT - Thuy Tien Sky Villas.pdf" (4 trang vector, Titan Luxury 06/12/2021;
Drive 1. ECOPARK HƯNG YÊN / TRUNG TẦNG / THỦY TIÊN / MẶT BẰNG). Khung căn: thuytien/tach.py (vùng tô màu căn + nhãn số/loại/diện tích in trên sơ đồ).
Tòa đặt: thuytien/dat.py khớp đường bao mặt bằng với mái tòa trên ảnh Esri z19, dời về chân tòa theo độ nghiêng ảnh (khu phía đông Ecopark)."""
import json,math,os,cv2,numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'thuytien')+'/'
W='/home/claude/work/tt/'
TANG=['1','02','03','5A','05','06','8A','PH']
CAO=[7.0,3.35,3.35,3.35,3.35,3.35,4.1,4.5]
R=json.load(open(D+'can.json'));DAT=json.load(open(D+'dat.json'))
def dt(key):
    out={}
    for c,v in R[key].items():
        l=v['loai'] if c!='12' or key!='tt2-b' else '2PN 2VS'
        out[c]=(l,v['dt'],v['dt'])
    return out
# khối "OSM" giả = đường bao mái tòa dò trên ảnh vệ tinh (thuytien/dat.py)
RR=20037508.342789244;MPP=2*RR/(256*2**19);X0,Y0=416419,230930
def roof(key):
    v=R[key];U=unary_union([Polygon(x['p']).buffer(2) for x in v.values()]).buffer(300,join_style=2).buffer(-300,join_style=2)
    d=DAT[key];P=np.array(U.exterior.coords)*d['k']+[d['x0'],d['y0']]
    mx=(X0*256+P[:,0])*MPP-RR;my=RR-(Y0*256+P[:,1])*MPP
    lat=np.degrees(2*np.arctan(np.exp(my/RR*math.pi))-math.pi/2);lng=mx/RR*180
    return [[float(a),float(b)] for a,b in zip(lat,lng)]
OSMX={'Thủy Tiên TT1':roof('tt1-a'),'Thủy Tiên TT2':roof('tt2-a')}
def toa(ma,a,b):
    return dict(ma=ma,osm='Thủy Tiên '+ma,ten='TÒA '+ma,tang=TANG,cao=CAO,ref='a',goc=0,dat='osm',
      trang=[dict(img=W+a+'.png',khung=D+a+'.json',dt=dt(a),key='a',ts=['02','5A','06'],anh='thuy-tien-'+ma.lower()+'-a',ap='tầng 02, 5A, 06'),
             dict(img=W+b+'.png',khung=D+b+'.json',dt=dt(b),key='b',ts=['03','05','8A'],anh='thuy-tien-'+ma.lower()+'-b',ap='tầng 03, 05, 8A')])
KH='Tầng 1 là khối đế shop thương mại (cao 7 m), không có căn hộ.'
PH={'TT1':'Tầng Penthouse là tầng Sky Villas: TT1 có SV-01 289,6 m², SV-02 318,3 m², SV-03 268,0 m² (theo sơ đồ). Bản vẽ xem ở mục Mặt bằng căn hộ, chưa ốp lên sa bàn.',
    'TT2':'Tầng Penthouse là tầng Sky Villas: TT2 có SV-01 271,5 m², SV-02 250,7 m², SV-03 242,5 m², SV-04 262,2 m² (theo sơ đồ). Bản vẽ xem ở mục Mặt bằng căn hộ, chưa ốp lên sa bàn.'}
Z=dict(slug='thuy-tien',dong=3.0,nguon='Khung căn lấy từ bản vẽ vector mặt bằng tầng điển hình của chủ đầu tư (Titan Luxury, 06/12/2021), đặt khớp mái tòa trên ảnh vệ tinh Esri; chiều cao tầng theo sơ đồ cắt tầng.',
  toa={'TT1':toa('TT1','tt1-a','tt1-b'),'TT2':toa('TT2','tt2-a','tt2-b')},bo_osm=['tòa TT1','tòa TT2'],
  anh=dict(img=cv2.imread('/home/claude/work/drv2/ttsat.jpg'),o=(X0,Y0),nghieng=(-112/135.0,148/135.0)),
  khac={'1':KH,'PH':'Tầng Penthouse (Sky Villas): bản vẽ xem ở mục Mặt bằng căn hộ của trang Ecopark, chưa ốp lên sa bàn.'})
