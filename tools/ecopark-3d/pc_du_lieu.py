# Thêm vị trí nhãn khu, tòa trên ảnh phối cảnh tổng thể (pclab.json, toạ độ khung 1600 px) vào du-lieu.json
import json
DA='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/';w,h=5663,3185;f=w/1600
L=json.load(open('/home/claude/work/pclab.json'));D=json.load(open(DA+'du-lieu.json'))
t={}
for ty,i,n,x,y in L:
    if ty=='t': t.setdefault(i,[]).append([n,round(x*f),round(y*f)])
D['pc']=dict(anh='phoi-canh/pc.webp',net='phoi-canh/pc-net.webp',w=w,h=h,k={i:[round(x*f),round(y*f)] for ty,i,n,x,y in L if ty=='k'},t=t)
json.dump(D,open(DA+'du-lieu.json','w'),ensure_ascii=False,separators=(',',':'))
