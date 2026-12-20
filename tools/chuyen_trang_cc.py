"""Chuyển một trang dự án (mẫu canh-3d.js cũ) sang giao diện chung assets/trang-cc.js + assets/sa-ban-cc.js.
Dùng: python3 tools/chuyen_trang_cc.py du-an/<Dự-án>/index.html cau-hinh.js
 - bỏ CSS sa bàn cũ (#tangNav, #mbt, #tom, .dsc, .chu, .nut, #mbg, #loi3d, #xem…), giữ CSS phần thông tin (.tq…)
 - thay khối #stage bằng khung mới (giữ thẻ .brand), thay script module bằng cấu hình, nạp tim-thong-minh / loc-can / nhan-ngoai."""
import re, sys
p, cfg = sys.argv[1], open(sys.argv[2]).read()
s = open(p).read()
a = s.index('<style>'); b = s.index('</style>', a)
css = s[a:b].split('\n'); BO = ('#stage', '#mbg', '#loi3d', '.top', '.brand', '.nut', '.chu', '#tangNav', '#mbt', '#xem', '.dsc', '#tom', '#stage.mb', '#stage.mt')
giu = [l for l in css if not (l.lstrip().startswith(BO) or (l.startswith('@media') and any(k in l for k in ('#tangNav', '.brand', '.chu', '#mbt', '.dsc', '.nut', '#tom'))))]
s = s[:a] + '\n'.join(giu) + s[b:]
st = s.index('<div class="bc-san" id="stage"'); en = s.index('<nav class="bc-thanh"')
khoi = s[st:en]; mo = khoi[:khoi.index('>') + 1]; br = re.search(r'<div class="brand">.*?</div>', khoi, re.S).group(0)
s = s[:st] + f'{mo}\n<header class="top">\n {br}\n</header>\n</div>\n' + s[en:]
s = re.sub(r'<div id="xem" hidden.*?</div>\n?', '', s, flags=re.S)
m0 = s.index('<script type="module">\n'); m1 = s.index('</script>', m0) + len('</script>')
s = s[:m0] + '<script type="module">\n' + cfg.strip() + '\n</script>' + s[m1:]
for f, v in (('tim-thong-minh.js', 2), ('loc-can.js', 1), ('nhan-ngoai.js', 6)):
    if f not in s: s = s.replace('<script src="/assets/thong-tin.js', f'<script src="/assets/{f}?v={v}"></script>\n<script src="/assets/thong-tin.js', 1)
open(p, 'w').write(s); print('ok', p)
