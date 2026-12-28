# Ảnh Rừng Phượng, Retreat Forest, ảnh chụp thực tế (Drive Eco Retreat, bản xem trước 1.462 px): cắt viền đen, ghi pc/<tên>.webp + -nho.webp.
# python3 tools/eco-retreat/anh2.py <thư mục ảnh chụp màn hình>
import sys, glob, os
import numpy as np
from PIL import Image
S, D = sys.argv[1], 'du-an/Eco-Retreat-Long-An/pc/'
A = {'b9x0rx':'ho-thien-nga-cau-go','6wsn70':'retreat-forest-tu-tren-cao','uqfs5v':'retreat-forest-ven-ho','usdr6g':'retreat-forest-duong-ven-ho','rgjx25':'retreat-forest-vuon-boi-thu','s7dfec':'retreat-forest-vuon-binh-minh','7djn6n':'retreat-forest-villa-song-lap',
 'b7c799':'rung-phuong-toan-canh','6s3c8b':'rung-phuong-dai-lo-quang-truong','bnjnyo':'rung-phuong-dai-lo-mua-thu','t6952t':'rung-phuong-truong-edison','zdya0l':'rung-phuong-ven-song','r9vpm5':'rung-phuong-vuon-cong-dong',
 'nil90l':'tt-duong-cay','qwivgf':'tt-bo-ho','flw2lz':'tt-binh-minh','43ak8c':'tt-hoang-hon-cau-go','116rgg':'tt-duong-dao','bikr0z':'tt-nha-mau-ven-ho','s9h24o':'tt-thien-nga-den',
 '82guoz':'rung-phuong-phong-khach','lqwfc0':'rung-phuong-phong-ngu','jpvzxn':'rung-phuong-shophouse-ban-ngay','81otz0':'rung-phuong-shophouse-chieu-toi','0wsfiq':'rung-phuong-biet-thu-song-lap','6bxh8o':'rung-phuong-biet-thu','v0jpy9':'rung-phuong-nha-pho-vuon-tren-cao'}
for k, t in A.items():
    im = Image.open(glob.glob(f'{S}/*{k}*')[0]).convert('RGB'); a = np.asarray(im).max(2) > 24
    c, r = np.where(a.mean(0) > .3)[0], np.where(a.mean(1) > .3)[0]; im = im.crop((c[0]+2, r[0]+2, c[-1]-1, r[-1]-1))
    im.save(f'{D}{t}.webp', quality=84, method=5); im.thumbnail((720, 720)); im.save(f'{D}{t}-nho.webp', quality=78); print(t, im.size)
