# Ảnh toàn dự án (leaflet Home Retreat), mặt bằng phân khu Rừng Mai, Retreat Island (ảnh xem trước PDF chủ đầu tư), hàng mặt tiền villa thứ 3 của mat-tien.webp.
# python3 tools/eco-retreat/anh3.py <thư mục ảnh chụp màn hình>
import sys, glob
import numpy as np
from PIL import Image
S, D = sys.argv[1], 'du-an/Eco-Retreat-Long-An/'
def cat(k):
    im = Image.open(glob.glob(f'{S}/*{k}*')[0]).convert('RGB'); a = np.asarray(im).max(2) > 26
    c, r = np.where(a.mean(0) > .3)[0], np.where(a.mean(1) > .3)[0]; return im.crop((c[0] + 2, r[0] + 2, c[-1] - 1, r[-1] - 1))
for k, t in {'g17t69': 'toan-du-an', 'jzn0kn': 'mb-rung-mai', '4ce70q': 'mb-retreat-island', '32lb0r': 'mb-home-retreat'}.items():
    im = cat(k); im.save(f'{D}pc/{t}.webp', quality=86, method=5); print(t, im.size); im.thumbnail((720, 720)); im.save(f'{D}pc/{t}-nho.webp', quality=78)
# hàng 3 của atlas: mặt trước villa song lập (phối cảnh Retreat Forest, Rừng Phượng)
A = Image.open(D + 'mat-tien.webp').convert('RGB'); W, H = A.size
if H == 768: B = Image.new('RGB', (W, 1152), (236, 233, 226)); B.paste(A, (0, 0))
else: B = A
def o(src, box, i, lat=False):
    t = Image.open(D + 'pc/' + src).convert('RGB').crop(box).resize((256, 384), Image.LANCZOS)
    if lat: t = t.transpose(Image.FLIP_LEFT_RIGHT)
    B.paste(t, ((i % 8) * 256, (i // 8) * 384))
rf, rp = 'retreat-forest-villa-song-lap.webp', 'rung-phuong-biet-thu-song-lap.webp'
o(rf, (428, 236, 738, 590), 16); o(rf, (738, 236, 1048, 590), 17); o(rf, (428, 236, 738, 590), 18, True); o(rp, (445, 338, 718, 612), 19); o(rp, (718, 338, 990, 612), 20); o(rp, (445, 338, 718, 612), 21, True); o(rf, (738, 236, 1048, 590), 22, True); o(rp, (718, 338, 990, 612), 23, True)
B.save(D + 'mat-tien.webp', quality=86, method=5); print(B.size)
