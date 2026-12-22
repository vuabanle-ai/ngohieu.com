# Sa bàn 3D toàn khu Ecopark (xoay, nghiêng xem các tòa): gộp khối tòa trong du-lieu.json (toa[].h: [mã, cao m, viền lat/lng]) về một gốc chung
# -> du-an/Ecopark-Hung-Yen/toan-khu-3d.json, định dạng hinh-3d.json của assets/sa-ban-cc.js. Mặt tiền ảnh thật theo khu (MT). Số tầng = cao / 3,3 m (minh họa).
import json,math
DA='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/';D=json.load(open(DA+'du-lieu.json'))
MT={'landmark/':('landmark',25.5,4),'sky-forest/':('sky-forest',45.59,6),'haven-park/':('haven-park',31.49,6),'sky-oasis/':('sky-oasis',15.38,6),'sol-forest/':('sol-forest',75.71,6),'onsen/':('onsen',32.55,6),'thuy-tien/':('thuy-tien',8.67,3),'boutique/':('boutique',10.4,2)}
R=6378137
def merc(lat,lng): return R*math.radians(lng),R*math.log(math.tan(math.pi/4+math.radians(lat)/2))
P=[merc(*p) for t in D['toa'] for h in t.get('h',[]) for p in h[2]]
TAM=[sum(p[0] for p in P)/len(P),sum(p[1] for p in P)/len(P)];LAT=math.degrees(2*math.atan(math.exp(TAM[1]/R))-math.pi/2);KM=1/math.cos(math.radians(LAT))
toa={};kt={}
for t in D['toa']:
  for ma,cao,p in t.get('h',[]):
    k=f"{t['d3'].strip('/') if t.get('d3') else t['id'] if 'id' in t else t['t']}·{ma}";n=max(4,round(cao/3.3))
    v=[[round((merc(*q)[0]-TAM[0])/KM,2),round((TAM[1]-merc(*q)[1])/KM,2)] for q in p]
    x={'ten':[t['t'],'Tòa '+ma if len(ma)<=4 else ma],'vien':v,'n':n}
    if t.get('d3') in MT: u,rg,tg=MT[t['d3']];x['mt']={'url':f'/du-an/Ecopark-Hung-Yen/mat-tien/{u}.webp?v=2','rong':rg,'tang':tg}
    toa[k]=x;kt[k]={'d3':(t.get('d3') or '')+('#'+ma if t.get('d3') else ''),'khu':t['t']}
xoa=[]   # vùng xoá hình tòa thật trên ảnh vệ tinh của từng khu (xoa_mai.py), đổi về gốc chung
for d3 in MT:
  try: Hk=json.load(open(DA+d3+'hinh-3d.json'))
  except Exception: continue
  km=1/math.cos(math.radians(Hk['lat']))
  for p in Hk.get('xoa',[]): xoa.append([[round((Hk['tam'][0]+x*km-TAM[0])/KM,2),round((TAM[1]-(Hk['tam'][1]-z*km))/KM,2)] for x,z in p])
H={'xoa':xoa,'nguon':'Khối tòa theo sa bàn 3D từng khu và nhà OpenStreetMap; số tầng, chiều cao minh họa.','tam':[round(TAM[0],2),round(TAM[1],2)],'lat':round(LAT,7),'duong':[],'tang':{'h1':4.5,'h':3.3,'de':1},'toa':toa,'kt':kt}
json.dump(H,open(DA+'toan-khu-3d.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(toa),'toa',[k for k in toa][:6])
