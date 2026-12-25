# Mặt đứng Swanlake Boutique vẽ theo ảnh chụp thực tế anh Hiếu gửi 25/12/2026 (khối bậc thang giữa các tháp Onsen):
# mỗi tầng một dải sàn trắng dày, dưới là dải kính xanh xám có đố đứng mảnh. Ảnh 1 tầng cao 3,5 m, ngang 12 m.
from PIL import Image,ImageDraw,ImageFilter
import random
W,H=1200,350   # 100 px/m
im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im);random.seed(3)
for y in range(H):   # kính: trên tối, dưới sáng (phản trời)
    t=y/H; c=(int(96+50*t),int(124+48*t),int(160+40*t)); d.line([(0,y),(W,y)],fill=c)
for x in range(0,W,120):   # đố kính 1,2 m
    d.rectangle([x,0,x+5,H],fill=(206,212,220))
for x in range(60,W,120): d.line([(x,int(H*.35)),(x,H)],fill=(150,170,195),width=2)
d.rectangle([0,0,W,int(H*.24)],fill=(236,238,240))            # dải sàn, mép ban công
d.rectangle([0,int(H*.24),W,int(H*.27)],fill=(176,182,190))    # bóng dưới mép sàn
d.rectangle([0,int(H*.80),W,int(H*.83)],fill=(222,226,232))    # lan can kính
im=im.filter(ImageFilter.GaussianBlur(.8))
im.save('/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/mat-tien/boutique.webp',quality=90)
print('ok')
