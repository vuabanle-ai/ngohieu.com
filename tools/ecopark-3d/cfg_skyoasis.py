import cv2
D='/home/claude/drv/so/'
BASE=['1','2','3','05A','5','6','08A','8','9','10','11','12','12A','15A','15','16','18A','18']
T41=BASE+[str(i) for i in range(19,42)]
DH=['05A','5','6','08A','8','9','10','11','12','12A','15A','15','16','18A','18','19']+[str(i) for i in range(24,40)]
def cao(T):
    c=[4.5,4.5,4.5]+[3.3]*(len(T)-3);return c
S3=dict(ma='S3',osm='Sky Oasis S3',ten='TÒA S3',tang=T41,cao=cao(T41),ref='dh',goc=-45,
  trang=[dict(pdf=D+'s3-dh.pdf',page=0,key='dh',ts=DH,anh='s3-dh',ap='tầng 05A – 19, 24 – 39'),
         dict(pdf=D+'s3-mz.pdf',page=0,key='mz',ts=['20'],anh='s3-mz',ap='tầng 20 (Mezza)'),
         dict(pdf=D+'s3-d22.pdf',page=0,key='d22',ts=['22'],anh='s3-d22',ap='tầng 22 (Duplex 22 – 23, tầng dưới)',clip=(0,100,850,445)),
         dict(pdf=D+'s3-d22.pdf',page=0,key='d23',ts=['23'],anh='s3-d22',ap='tầng 23 (Duplex 22 – 23, tầng trên)',clip=(0,445,850,800)),
         dict(pdf=D+'s3-d40.pdf',page=0,key='d40',ts=['40'],anh='s3-d40',ap='tầng 40 (Penthouse Duplex, tầng dưới)',clip=(0,100,850,445)),
         dict(pdf=D+'s3-d40.pdf',page=0,key='d41',ts=['41'],anh='s3-d40',ap='tầng 41 (Penthouse Duplex, tầng trên)',clip=(0,445,850,800))],
  cap=[('d22','d23'),('d40','d41')])
Z=dict(slug='sky-oasis',SC=0.3,dpi=300,nguon='Khung căn lấy từ bản vẽ vector mặt bằng tầng chủ đầu tư, đặt lên ảnh vệ tinh Esri; chiều cao tầng minh họa.',
  toa={'S3':S3},bo_osm=['tòa S1','tòa S2','tòa S3','tòa S-Premium'],
  anh=dict(img=cv2.imread('/home/claude/work/eco/vtso.jpg'),o=(416399,230904),nghieng=(0,0),r=150),
  khac={'1':'Tầng 1, 2 là khối đế thương mại, không có căn hộ.','2':'Tầng 1, 2 là khối đế thương mại, không có căn hộ.','3':'Tầng 3 là tầng Pool Villa / Garden Villa: bản vẽ xem ở mục Mặt bằng căn hộ của trang Ecopark, chưa ốp lên sa bàn.','20':'Tầng 20 (Mezza) của tòa này chưa ốp lên sa bàn: bản vẽ xem ở mục Mặt bằng căn hộ của trang Ecopark.','21':'Tầng 21: chủ đầu tư không công bố mặt bằng căn hộ.','40':'Tầng 40 – 41 (Penthouse / Sky Villa) của tòa này chưa ốp lên sa bàn: bản vẽ xem ở mục Mặt bằng căn hộ của trang Ecopark.','41':'Tầng 40 – 41 (Penthouse / Sky Villa) của tòa này chưa ốp lên sa bàn: bản vẽ xem ở mục Mặt bằng căn hộ của trang Ecopark.','22':'Tầng 22 của tòa này chưa có mặt bằng công bố.','23':'Tầng 23 của tòa này chưa có mặt bằng công bố.'})
s=3542/1945
NH={k:(x*s,y*s) for k,(x,y) in {'09':(676,567),'10':(910,567),'11':(1226,567),'12':(1538,567),'08':(466,604),'08A':(466,817),'06':(466,938),'01':(728,1046),'02':(728,1245),'05':(466,1260),'05A':(466,1585),'03':(728,1585),'15':(966,830),'15A':(1215,830),'12A':(1538,816)}.items()}
DT={'09':('2PN + 1WC','57.25','52.15','52.39'),'10':('2PN + 1WC','58.34','52.55','53.17'),'11':('2PN + 2WC','63.77','57.87','58.48'),'12':('3PN + 2WC','94.70','82.77','83.64'),
 '08':('3PN + 2WC','81.95','72.88','73.74'),'08A':('Studio','32.41','28.94','29.13'),'06':('Studio','32.35','28.94','29.32'),'01':('1PN + 1WC','39.42','34.77','35.28'),
 '02':('2PN + 2WC','64.85','58.98','59.36'),'05':('2PN + 1WC','58.34','52.33','53.03'),'05A':('3PN + 2WC','94.70','82.53','83.48'),'03':('3PN + 2WC','94.70','82.53','83.48'),
 '15':('2PN + 2WC','64.47','58.17','58.28'),'15A':('2PN + 2WC','65.94','59.90','60.51'),'12A':('3PN + 2WC','94.70','82.77','83.64')}
DH1=['05A','5','6','08A','8','9','10','11','12','12A','15A'];DH2=['15','16','18A','18','19']+[str(i) for i in range(24,40)]
SP=dict(ma='SP',osm='S-Premium Sky Oasis',ten='TÒA SP',tang=T41,cao=cao(T41),ref='mz',goc=None,dat='osm',
  trang=[dict(pdf=D+'sp-mz.pdf',page=0,key='mz',ts=['20'],anh='sp-mz',ap='tầng 20 (Mezza)'),
   dict(img=D+'sp-dh.jpg',tu='mz',nhan=NH,dt={k:(a,b,c) for k,(a,b,c,d) in DT.items()},key='dh1',ts=DH1,anh='sp-dh',ap='tầng 05A – 15A'),
   dict(img=D+'sp-dh.jpg',tu='mz',nhan=NH,dt={k:(a,b,d) for k,(a,b,c,d) in DT.items()},key='dh2',ts=DH2,anh='sp-dh',ap='tầng 15 – 19, 24 – 39'),
   dict(pdf=D+'sp-d22.pdf',page=0,key='d22',ts=['22'],anh='sp-d22',ap='tầng 22 (Duplex 22 – 23, tầng dưới)'),
   dict(pdf=D+'sp-d22.pdf',page=1,key='d23',ts=['23'],anh='sp-d23',ap='tầng 23 (Duplex 22 – 23, tầng trên)'),
   dict(pdf=D+'sp-d40.pdf',page=0,key='d40',ts=['40'],anh='sp-d40',ap='tầng 40 (Penthouse Duplex, tầng dưới)'),
   dict(pdf=D+'sp-d40.pdf',page=1,key='d41',ts=['41'],anh='sp-d41',ap='tầng 41 (Penthouse Duplex, tầng trên)')],
  cap=[('d22','d23'),('d40','d41')])
Z['toa']['SP']=SP;Z['dong']=6
# S1, S2: tầng đánh số 1 – 41 như sơ đồ ("Tầng 4 – 19 & 22 – 39")
TN=[str(i) for i in range(1,42)]
S1DT={'10':('2PN+1 2WC','83.4','75.62'),'11':('1PN 1WC','39.96','35.92'),'12':('2PN+1 2WC','74.68','67.56'),'12A':('2PN+1 2WC','74.18','68.03'),'15A':('3PN 2WC','93.65','83.99'),
 '06':('2PN+1 2WC','83.44','75.62'),'07':('2PN+1 2WC','74.18','67.52'),'08':('1PN 1WC','40.1','36.33'),'09':('Studio','32.87','29.7'),'17':('2PN+1 2WC','74.61','67.5'),
 '16':('2PN+1 2WC','73.46','66.92'),'15':('3PN 2WC','93.22','83.97'),'05':('3PN 2WC','106.19','96.87'),'05A':('2PN+1 2WC','73.89','66.52'),'03':('2PN+1 2WC','74.16','68.17'),
 '02':('Studio','32.21','29.08'),'01':('3PN 2WC','105.49','96.79')}
S2DT={'15A':('3PN + 2WC',['93.59','83.76'],['93.59','84.23'],['93.59','84.71']),'12A':('2PN + 2WC',['74.23','67.71'],['74.23','68.03'],['74.23','68.35']),
 '12':('2PN + 2WC',['74.49','67.17'],['74.42','67.56'],['74.35','67.96']),'11':('1PN + 1WC',['40.21','35.60'],['40.28','35.91'],['40.34','36.22']),
 '10':('2PN+1 + 1WC',['83.45','75.11'],['83.45','75.64'],['83.45','76.16']),'09':('Studio',['32.87','29.70'],['32.87','29.70'],['32.87','29.70']),
 '08':('1PN + 1WC',['40.06','36.18'],['40.06','36.29'],['40.06','36.40']),'07':('2PN + 2WC',['74.23','67.17'],['74.23','67.56'],['74.23','67.96']),
 '06':('2PN+1 + 2WC',['83.46','75.12'],['83.46','75.65'],['83.46','76.17']),'15':('3PN + 2WC',['93.03','83.35'],['93.03','83.83'],['93.03','84.30']),
 '16':('2PN + 2WC',['73.70','66.65'],['73.70','67.18'],['73.70','67.44']),'17':('2PN + 2WC',['74.66','67.01'],['74.66','67.50'],['74.66','67.81']),
 '01':('3PN + 2WC',['105.22','95.83'],['105.61','96.79'],['106.01','97.76']),'02':('Studio',['32.41','29.24'],['32.07','29.07'],['31.74','28.90']),
 '03':('2PN + 2WC',['74.00','67.79'],['73.99','68.12'],['74.11','68.44']),'05A':('2PN + 2WC',['73.38','66.00'],['73.38','66.39'],['73.38','66.79']),
 '05':('3PN + 2WC',['106.70','96.78'],['106.70','97.34'],['106.70','97.85'])}
K12='/home/claude/work/eco/s12/'
S1=dict(ma='S1',osm='Sky Oasis S1',ten='TÒA S1',tang=TN,cao=cao(TN),ref='dh',goc=-20,dat='osm',
  trang=[dict(img=K12+'s1p.png',khung=K12+'s1.json',dt=S1DT,key='dh',ts=[str(i) for i in list(range(4,20))+list(range(22,40))],anh='s1-dh',ap='tầng 4 – 19, 22 – 39')])
S2=dict(ma='S2',osm='Sky Oasis S2',ten='TÒA S2',tang=TN,cao=cao(TN),ref='dh1',goc=-20,dat='osm',
  trang=[dict(img=K12+'s2.png',khung=K12+'s2.json',dt={k:(v[0],*v[1+i]) for k,v in S2DT.items()},key=f'dh{i+1}',ts=[str(x) for x in r],anh='s2-dh',ap=a)
         for i,(r,a) in enumerate([(range(4,11),'tầng 4 – 10'),(range(11,20),'tầng 11 – 19'),(range(22,40),'tầng 22 – 39')])])
Z['toa']={'S1':S1,'S2':S2,'S3':S3,'SP':SP}
