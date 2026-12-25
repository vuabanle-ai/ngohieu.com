# Mặt đứng Meraki Residences vẽ theo phối cảnh chủ đầu tư (tháp "rừng thẳng đứng": khung sàn sáng màu vàng nhạt, kính tối,
# bồn cây xanh so le từng tầng). Ảnh 2 tầng cao 6,6 m, ngang 12 m; bồn cây đổi chỗ theo tầng để không lặp đều.
from PIL import Image,ImageDraw,ImageFilter
import random
W,H=1200,660   # 100 px/m
im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im);random.seed(7)
for y in range(H):
    t=(y%330)/330; c=(int(70+40*t),int(86+38*t),int(96+40*t)); d.line([(0,y),(W,y)],fill=c)
for f in range(2):
    y0=f*330
    for x in range(0,W,150): d.rectangle([x,y0,x+8,y0+330],fill=(214,204,178))      # cột khung
    d.rectangle([0,y0,W,y0+44],fill=(226,216,190)); d.rectangle([0,y0+44,W,y0+50],fill=(160,150,128))   # sàn
    d.rectangle([0,y0+270,W,y0+276],fill=(200,206,210))   # lan can
    xs=[90,420,760,1040] if f==0 else [250,600,930]
    for x in xs:   # bồn cây, tán lá
        w=random.randint(130,190); d.rectangle([x-w//2,y0+230,x+w//2,y0+300],fill=(196,184,152))
        for k in range(70):
            cx=x+random.randint(-w//2,w//2); cy=y0+random.randint(120,240); r=random.randint(14,30)
            g=random.randint(90,150); d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(int(g*.45),g,int(g*.4)))
im=im.filter(ImageFilter.GaussianBlur(1.0))
im.save('/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/mat-tien/meraki.webp',quality=88)
print('ok')
