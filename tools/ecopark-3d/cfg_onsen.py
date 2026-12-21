D='/home/claude/drv/on/'
BASE=['1','2','3','05A','5','6','08A','8','9','10','11','12','12A','15A','15','16','18A','18']
def toa(ma,n,osm):
    T=BASE+[str(i) for i in range(19,n+1)]
    dh=['08A','8','9','10','11','12','12A','15A','15','16','18A','18']+[str(i) for i in range(22,n-1)]
    cao=[4.5,4.5,6.0]+[3.3]*(n-3);cao[T.index('19')]=3.9;cao[T.index('21')]=6.0;cao[n-2]=4.5;cao[n-1]=4.5
    tr=[dict(pdf=D+f'{ma.lower()}-dh.pdf',page=1,key='dh2',ts=dh,anh=f'onsen-{ma.lower()}-dh2',ap=f'tầng 08A – 18, 22 – {n-2}'),
        dict(pdf=D+f'{ma.lower()}-dh.pdf',page=0,key='dh1',ts=['05A','5','6'],anh=f'onsen-{ma.lower()}-dh1',ap='tầng 05A – 06'),
        dict(pdf=D+f'{ma.lower()}-db.pdf',page=0,key='gv',ts=['3'],anh=f'onsen-{ma.lower()}-gv',ap='tầng 3 (Garden Villa)',ghi='Tầng Garden Villa cao 6,0 m theo sơ đồ; căn G có sân vườn riêng'),
        dict(pdf=D+f'{ma.lower()}-db.pdf',page=1,key='mz',ts=['19'],anh=f'onsen-{ma.lower()}-mz',ap='tầng 19 (Mezza)',ghi='Tầng Mezza theo sơ đồ chủ đầu tư'),
        dict(pdf=D+f'{ma.lower()}-db.pdf',page=2,key='sv',ts=['21'],anh=f'onsen-{ma.lower()}-sv',ap='tầng 21 (Sky Villa)',ghi='Tầng Sky Villa cao 6,0 m theo sơ đồ'),
        dict(pdf=D+f'{ma.lower()}-db.pdf',page=3,key='ph1',ts=[str(n-1)],anh=f'onsen-{ma.lower()}-ph1',ap=f'tầng {n-1} (Penthouse, tầng dưới)',alias={'M10':'PH06'}),
        dict(pdf=D+f'{ma.lower()}-db.pdf',page=4,key='ph2',ts=[str(n)],anh=f'onsen-{ma.lower()}-ph2',ap=f'tầng {n} (Penthouse, tầng trên)')]
    return dict(ma=ma,osm=osm,ten='TÒA '+ma,tang=T,cao=cao,trang=tr,ref='dh2')
Z=dict(slug='onsen',nguon='Khung căn lấy từ bản vẽ vector mặt bằng tầng chủ đầu tư (Titan Luxury, 2021), đặt lên khối nhà OpenStreetMap trên ảnh vệ tinh Esri; chiều cao tầng minh họa.',
  toa={'R1':toa('R1',39,'Swanlake Residences R1'),'R2':toa('R2',36,'Swanlake Residences R2'),'R3':toa('R3',33,'Swanlake Residences R3')})
import cv2
Z['bo_osm']=['tòa R1','tòa R2','tòa R3']
Z['anh']=dict(img=cv2.imread('/home/claude/work/eco/vtonp.jpg'),o=(416414,230919),nghieng=(-112/135.0,148/135.0))
for t in Z['toa'].values(): t['cap']=[('ph1','ph2')]
Z['khac']={'1':'Tầng 1 là sảnh, khối đế thương mại: chủ đầu tư không công bố mặt bằng căn hộ.','2':'Tầng 2 thuộc khối đế: chủ đầu tư không công bố mặt bằng căn hộ.','20':'Tầng 20: chủ đầu tư không công bố mặt bằng (bộ mặt bằng tầng đặc biệt chỉ có tầng 3, 19, 21 và Penthouse).'}
