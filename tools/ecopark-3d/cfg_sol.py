import cv2,json
D='/home/claude/drv/sol/';K='/home/claude/work/eco/sol/'
T=['1','2','3','5A','5','6','8A','8','9','10','11','12','12A','15A','15','16','18A','18','19']+[str(i) for i in range(20,42)]
V={'A':['5A','8','12','16','25','29','33','37'],'B':['5','9','12A','18A','26','30','34','38'],'C':['6','10','15A','18','27','31','35','39'],'D':['8A','11','15','19','24','28','32','36']}
G=[(['5A','5','6','8A','8','9','10'],'05A – 10'),(['11','12','12A','15A','15','16','18A','18'],'11 – 18'),([str(i) for i in range(24,40)],'24 – 39')]
DT=json.load(open(K+'dt.json'))
IMG={'SO1':{'A':'sol-forest-02','B':'sol-forest-03','C':'sol-forest-04','D':'sol-forest-05'},'SO2':{v:'sol-so2-'+v.lower() for v in 'ABCD'}}
def cao(): return [4.5,4.5,4.5]+[3.3]*(len(T)-3)
def toa(t,osm,goc,dpdf):
    tr=[]
    for v,fl in V.items():
        dd=DT[t+v]
        for gi,(gf,gt) in enumerate(G):
            ts=[f for f in fl if f in gf]
            if not ts: continue
            tr.append(dict(img=f'/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/can-ho/{IMG[t][v]}.webp',khung=K+f'{t}{v}-k.json',key=f'{v}{gi+1}',ts=ts,anh=f'{t.lower()}-{v.lower()}',
              ap=f'mặt bằng điển hình {v} (tầng {", ".join(fl)}), diện tích nhóm tầng {gt}',dt={k:(x['l'],x['n'][gi*2],x['n'][gi*2+1]) for k,x in dd.items()}))
        if '19' in fl:
            tr.append(dict(img=f'/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/can-ho/{IMG[t][v]}.webp',khung=K+f'{t}{v}-k.json',key=f'{v}19',ts=['19'],anh=f'{t.lower()}-{v.lower()}',
              ap=f'mặt bằng điển hình {v}; sơ đồ không ghi diện tích tầng 19',dt={k:(x['l'],'','') for k,x in dd.items()}))
    p0=0 if t=='SO1' else 2
    tr+=[dict(pdf=D+dpdf,page=p0,key='d22',ts=['22'],anh=f'{t.lower()}-d22',ap='tầng 22 (Duplex 22 – 23, tầng dưới)'),
         dict(pdf=D+dpdf,page=p0+1,key='d23',ts=['23'],anh=f'{t.lower()}-d23',ap='tầng 23 (Duplex 22 – 23, tầng trên)',them={'DS16':['Duplex','55.30 m2','50.62 m2']} if t=='SO2' else {}),
         dict(pdf=D+'t3.pdf',page=0 if t=='SO1' else 1,key='gv',ts=['3'],anh=f'{t.lower()}-gv',ap='tầng 3 (Garden Villa)',ghi='Căn G có sân vườn riêng theo sơ đồ')]
    return dict(ma='SO[12]',osm=osm,ten='TÒA '+t,tang=T,cao=cao(),ref='A1',goc=goc,dat='osm',trang=tr,cap=[('d22','d23')])
Z=dict(slug='sol-forest',SC=0.3,dpi=200,dong=4,nguon='Khung căn tách theo màu tô trên mặt bằng tầng điển hình A, B, C, D và bản vẽ vector Duplex, Garden Villa của chủ đầu tư; đặt lên khối nhà OpenStreetMap trên ảnh vệ tinh Esri; chiều cao tầng minh họa.',
  toa={'SO1':toa('SO1','Solforest 1 (SO1)',0,'d1.pdf'),'SO2':toa('SO2','Solforest 2 (SO2)',-90,'d1.pdf')},bo_osm=['tòa SO1','tòa SO2'],
  anh=dict(img=cv2.imread('/home/claude/work/eco/vtso.jpg'),o=(416399,230904),nghieng=(0,0),r=150),
  khac={'1':'Tầng 1, 2 là khối đế, không có căn hộ.','2':'Tầng 1, 2 là khối đế, không có căn hộ.','20':'Tầng 20, 21: chủ đầu tư không công bố mặt bằng căn hộ.','21':'Tầng 20, 21: chủ đầu tư không công bố mặt bằng căn hộ.','40':'Tầng 40, 41: chủ đầu tư không công bố mặt bằng căn hộ.','41':'Tầng 40, 41: chủ đầu tư không công bố mặt bằng căn hộ.'})
