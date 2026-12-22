"""Vẽ ảnh mặt đứng (ốp 3D) cho sa bàn Heritage West Lake theo ảnh chụp, phối cảnh chủ đầu tư:
thân tòa tường trắng xen dải xám ấm, cửa kính đen, nẹp vàng đồng; khối đế kính tối viền vàng; 2 tầng đỉnh kính sáng; giàn mái nan vàng.
Ảnh tự vẽ (không cắt từ ảnh của ai). Chạy: python3 tools/heritage_mat_tien.py"""
import os
from PIL import Image, ImageDraw
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'du-an', 'Heritage-West-Lake', 'mt')
os.makedirs(D, exist_ok=True)
K = 48            # điểm ảnh / mét
FH = 3.3
VANG = (201, 162, 79)
def anh(rong, cao=FH, nen=(240, 238, 233), mode='RGB'):
    im = Image.new(mode, (int(rong * K), int(cao * K)), nen); return im, ImageDraw.Draw(im)
def r(d, x0, y0, x1, y1, c): d.rectangle([int(x0 * K), int(y0 * K), int(x1 * K) - 1, int(y1 * K) - 1], fill=c)
def cua(d, x, w, tuong, kinh=(44, 54, 64), khung=(196, 196, 192)):
    # ô cửa: kính tầng 0.25–2.85 m (y tính từ đỉnh tầng), lan can kính phần dưới
    r(d, x, .45, x + w, 3.05, khung); r(d, x + .06, .5, x + w - .06, 3.0, kinh)
    r(d, x + .06, 2.2, x + w - .06, 3.0, tuple(min(255, c + 30) for c in kinh)); r(d, x + .06, 2.18, x + w - .06, 2.24, (230, 230, 226))
    r(d, x + w / 2 - .03, .5, x + w / 2 + .03, 2.2, khung)
def than(ten, rong, dai):   # dai: [(x0, x1, màu tường)]
    im, d = anh(rong)
    for x0, x1, c in dai: r(d, x0, 0, x1, FH, c)
    x = .3
    while x + 1.0 < rong: cua(d, x, .95, None); x += 1.5
    r(d, 0, 0, rong, .14, (246, 245, 241)); r(d, 0, FH - .1, rong, FH, (200, 197, 190))
    r(d, 0, 0, .12, FH, VANG)
    im.save(os.path.join(D, ten + '.webp'), quality=88)
TRANG, XAM = (226, 223, 216), (96, 90, 83)   # đèn cảnh sáng (hemi + nắng) nên màu xám để đậm hơn ảnh chụp
than('t1', 12, [(0, 4.5, TRANG), (4.5, 9, XAM), (9, 12, TRANG)])
than('soho', 15, [(0, 15, (88, 82, 76)), (2.8, 3.4, TRANG), (7.3, 7.9, TRANG), (11.8, 12.4, TRANG)])
# văn phòng: kính tối, đố nhôm
im, d = anh(9, nen=(57, 67, 78))
for i in range(6): r(d, i * 1.5, 0, i * 1.5 + .08, FH, (108, 119, 130))
r(d, 0, 2.55, 9, FH, (42, 50, 59)); r(d, 0, 0, 9, .08, (120, 128, 136)); r(d, 0, 0, .12, FH, VANG)
im.save(os.path.join(D, 'vp.webp'), quality=88)
# khối đế: kính tối, viền vàng trên
im, d = anh(9, nen=(38, 49, 58))
for i in range(5): r(d, i * 1.8, 0, i * 1.8 + .1, FH, (89, 100, 110))
r(d, 0, 0, 9, .22, VANG); r(d, 0, FH - .35, 9, FH, (30, 38, 45))
im.save(os.path.join(D, 'de.webp'), quality=88)
# tầng đỉnh: kính sáng khung trắng, nẹp vàng dưới
im, d = anh(9, nen=(104, 128, 146))
for i in range(6): r(d, i * 1.5, 0, i * 1.5 + .1, FH, (236, 236, 232))
r(d, 0, 0, 9, .16, (236, 236, 232)); r(d, 0, FH - .2, 9, FH, VANG)
im.save(os.path.join(D, 'dinh.webp'), quality=88)
# giàn mái nan vàng (nền trong suốt)
im = Image.new('RGBA', (int(4 * K), int(3 * K)), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
for i in range(14): x = i * .3; r(d, x, 0, x + .1, 3, VANG + (255,))
r(d, 0, 0, 4, .14, VANG + (255,)); r(d, 0, 2.86, 4, 3, VANG + (255,))
im.save(os.path.join(D, 'gian.png'))
print('ok', sorted(os.listdir(D)))
