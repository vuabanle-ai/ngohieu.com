"""Vẽ ảnh mặt bằng mã căn Royal Park (tải về, in được) từ du-lieu.json. Chạy sau tools/build_royal_park.py: python3 tools/ve_mat_bang_royal_park.py"""
import json, math, os, io, base64
from playwright.sync_api import sync_playwright
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DIR = os.path.join(R, 'du-an/Vincom-Shophouse-Royal-Park')
D = json.load(open(DIR + '/du-lieu.json')); N = json.load(open(DIR + '/nen-mat-bang.json')); S = 5.2 * 256 * 2 ** 18
P = lambda p: (p[1] / 360 * S, -math.asinh(math.tan(math.radians(p[0]))) / (2 * math.pi) * S)
(a, b), (c, d) = D['khung']; x0, y1 = P((a, b)); x1, y0 = P((c, d)); x0 -= 560; y0 -= 620; x1 += 360; y1 += 520; W, H = round(x1 - x0), round(y1 - y0); MET = 5.2 / (156543.034 * math.cos(math.radians(16.797)) / 2 ** 18)
q = lambda p: (P(p)[0] - x0, P(p)[1] - y0)
da = lambda ps, f, e='': '<polygon points="%s" fill="%s" %s/>' % (' '.join('%.1f,%.1f' % q(p) for p in ps), f, e)
M = dict(duong='#7a7a7a', he='#afafaf', nha='#f1f1f1', san='#d1ecd3', tttm='#00bcb1', dv='#96bfe6'); K = dict(P=('The Park', '#ff8585'), H=('The Central', '#fff37f'), M=('The Avenue', '#9ffaff'))
vn = lambda v: ('%g' % v).replace('.', ',')
o = [f'<rect width="{W}" height="{H}" fill="#f1f1f1"/>'] + [da(p, M[k], '' if k == 'duong' else 'stroke="#4a4a4a" stroke-width="1.6" stroke-linejoin="round"') for k in M for p in ([N['khung']] if k == 'duong' else N[k])]
ax, ay = q((N['anh'][1][0], N['anh'][0][1])); bx, by = q((N['anh'][0][0], N['anh'][1][1])); o.append(f'<image href="data:image/webp;base64,{base64.b64encode(open(DIR + "/nen-cong-vien.webp", "rb").read()).decode()}" x="{ax:.1f}" y="{ay:.1f}" width="{bx-ax:.1f}" height="{by-ay:.1f}" preserveAspectRatio="none"/>')
def chu(p, g, s, t, f='#14181c', w=700, vien=''): x, y = q(p); return f'<text transform="translate({x:.1f} {y:.1f}) rotate({g})" font-size="{s:.1f}" font-weight="{w}" fill="{f}" {vien} text-anchor="middle" dominant-baseline="central">{t}</text>'
for k in D['can']:
    g, dai, rong = k['t']; dai *= MET; rong *= MET; f = min(rong * .31, dai * .92 / (len(k['m']) * .62), 26); o.append(da(k['p'], K[k['u']][1], 'stroke="#33383d" stroke-width="1.6"')); x, y = q(k['c'])
    o.append(f'<g transform="translate({x:.1f} {y:.1f}) rotate({g})" text-anchor="middle" dominant-baseline="central"><text y="{-f*1.02:.1f}" font-size="{f:.1f}" font-weight="800">{k["m"]}</text><text y="{f*.04:.1f}" font-size="{f*.84:.1f}" font-weight="600">Đất {vn(k["d"])} m²</text><text y="{f*1.05:.1f}" font-size="{f*.84:.1f}" font-weight="600" fill="#a52a12">Sàn {vn(k["x"])} m²</text></g>')
o += [chu(t['p'], t['g'], 50, t['t'], '#fff') for t in D['duong']] + [chu(t['p'], t['g'], 40, t['t'], '#4a4f55') for t in N['nhan']]
for t in D['tienIch']:
    x, y = q(t['p']); n = (t['n'] + '. ' if t['n'] else '') + t['t']; w = len(n) * 21 + 50; o.append(f'<rect x="{x-w/2:.0f}" y="{y-34:.0f}" width="{w}" height="68" rx="14" fill="#fff" stroke="#1d3a6e" stroke-width="3"/>' + chu(t['p'], 0, 36, n, '#1d3a6e'))
o.append('<rect x="230" y="30" width="2560" height="430" rx="30" fill="#fff"/><rect x="230" y="%d" width="3560" height="100" rx="20" fill="#fff"/>' % (H - 150)); o.append('<text x="330" y="170" font-size="112" font-weight="800" fill="#e31b23">VINCOM SHOPHOUSE ROYAL PARK</text><text x="330" y="270" font-size="58" font-weight="600" fill="#3b4045">Mặt bằng mã căn, phường Nam Đông Hà, Quảng Trị</text>')
for i, (n, m) in enumerate(K.values()): o.append(f'<rect x="{330+i*520}" y="340" width="64" height="64" fill="{m}" stroke="#33383d" stroke-width="2"/><text x="{414+i*520}" y="388" font-size="48" font-weight="700">{n}</text>')
o.append(f'<g transform="translate({W-330} 330)"><path d="M0,-170 L48,60 L0,22 L-48,60 Z" fill="#e31b23"/><text y="-195" font-size="72" font-weight="800" text-anchor="middle">B</text></g>')
o.append(f'<text x="330" y="{H-90}" font-size="40" fill="#5c6166">ngohieu.com · Mã căn, diện tích đất và tổng diện tích xây dựng theo tổng mặt bằng của chủ đầu tư. Vẽ lại để tham khảo, số chính thức theo hợp đồng và sổ từng căn.</text>')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); t = b.new_page(viewport=dict(width=W, height=H)); t.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" style="font-family:\'Be Vietnam Pro\',Inter,\'Noto Sans\',\'DejaVu Sans\',sans-serif;display:block">{"".join(o)}</svg>'); im = Image.open(io.BytesIO(t.screenshot())).convert('RGB'); b.close()
im.save(DIR + '/mat-bang-ma-can.jpg', quality=86, progressive=True); n = im.copy(); n.thumbnail((1700, 1700)); n.save(DIR + '/mat-bang-nho.webp', quality=84); print(im.size, n.size)
