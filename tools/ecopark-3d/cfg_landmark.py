import cv2
D='/home/claude/drv/lm/'
BASE=['1','2','3','05A','5','6','08A','8','9','10','11','12','12A','15A','15','16','18A','18']
T=BASE+[str(i) for i in range(19,41)]
def cao():
    c=[4.5,4.5,6.0]+[3.3]*(len(T)-3);c[T.index('19')]=3.9;c[T.index('21')]=6.0;c[T.index('39')]=4.5;c[T.index('40')]=4.5;return c
G=[('05A',['05A']),('05 – 10',['5','6','08A','8','9','10']),('11 – 18A',['11','12','12A','15A','15','16','18A']),('18',['18']),('22',['22']),
   ('23 – 28',[str(i) for i in range(23,29)]),('29',['29']),('30 – 33',[str(i) for i in range(30,34)]),('34',['34']),('35 – 38',[str(i) for i in range(35,39)])]
PH39={'PH02':['PENTHOUSE','144.5 m2','135.6 m2','sv: 85.7 m2'],'PH03':['PENTHOUSE','153.9 m2','143.9 m2','sv: 54.7 m2'],'PH01':['PENTHOUSE','172.5 m2','163.2 m2','sv: 114.9 m2'],'PH05A':['PENTHOUSE','172.5 m2','163.2 m2','sv: 114.9 m2']}
PH40={'PH02':['PENTHOUSE','122.5 m2','112.8 m2'],'PH03':['PENTHOUSE','128.0 m2','117.2 m2'],'PH01':['PENTHOUSE','137.9 m2','127.6 m2'],'PH05A':['PENTHOUSE','137.9 m2','127.6 m2']}
def toa(ma,osm):
    m=ma.lower()
    tr=[dict(pdf=D+f'{m}-dh.pdf',page=i,key=f'd{i}',ts=ts,anh=f'{m}-d{i}',ap='tầng '+ap) for i,(ap,ts) in enumerate(G)]
    tr+=[dict(pdf=D+f'{m}-db.pdf',page=0,key='gv',ts=['3'],anh=f'{m}-gv',ap='tầng 3 (Garden Villa)',ghi='Tầng Garden Villa cao 6,0 m theo sơ đồ; căn G có sân vườn riêng'),
         dict(pdf=D+f'{m}-db.pdf',page=1,key='mz',ts=['19'],anh=f'{m}-mz',ap='tầng 19 (Mezza)'),
         dict(pdf=D+f'{m}-db.pdf',page=2,key='sv',ts=['21'],anh=f'{m}-sv',ap='tầng 21 (Sky Villa)',ghi='Tầng Sky Villa cao 6,0 m theo sơ đồ'),
         dict(pdf=D+f'{m}-db.pdf',page=3,key='p39',ts=['39'],anh=f'{m}-p39',ap='tầng 39 (Penthouse, tầng dưới)',them=PH39),
         dict(pdf=D+f'{m}-db.pdf',page=4,key='p40',ts=['40'],anh=f'{m}-p40',ap='tầng 40 (Penthouse, tầng trên)',them=PH40)]
    return dict(ma=ma,osm=osm,ten='TÒA '+ma,tang=T,cao=cao(),ref='d2',trang=tr,cap=[('p39','p40')],goc=45,r=200,vt=(1280,850) if ma=='L1' else (1000,590))
Z=dict(slug='landmark',xoay=True,dong=8,nguon='Khung căn lấy từ bản vẽ vector mặt bằng tầng chủ đầu tư (Titan Luxury, 2021), đặt lên ảnh vệ tinh Esri; chiều cao tầng minh họa.',
  toa={'L1':toa('L1','Landmark 1'),'L2':toa('L2','Landmark 2')},bo_osm=['tòa L1','tòa L2'],
  anh=dict(img=cv2.imread('/home/claude/work/eco/vtonp.jpg'),o=(416414,230919),nghieng=(-112/135.0,148/135.0)),
  khac={'1':'Tầng 1, 2 là sảnh, khối đế: chủ đầu tư không công bố mặt bằng căn hộ.','2':'Tầng 1, 2 là sảnh, khối đế: chủ đầu tư không công bố mặt bằng căn hộ.','20':'Tầng 20: chủ đầu tư không công bố mặt bằng căn hộ.'})
