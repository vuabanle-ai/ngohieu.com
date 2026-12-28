#!/usr/bin/env python3
"""tools/harbor-skyline/bang-L1.txt -> du-an/The-Harbor-Skyline-Vu-Yen/quy-hang.json (định dạng trang-cc.js).
Có bảng hàng mới: sửa bang-L1.txt (và dòng ngày) rồi chạy lại. Căn lệch quá 15% so với đơn giá giữa cùng trục thì để "check", không ghi giá.
Căn không hiện giá trên bảng hàng: KHÔNG ghi đã bán (chưa rõ đã bán hay chưa bung), web ghi "Chưa có trong bảng hàng"."""
import json, os, re, statistics as st, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'du-an', 'The-Harbor-Skyline-Vu-Yen')
TS = json.load(open(os.path.join(D, 'thong-so.json'), encoding='utf-8'))
txt = open(os.path.join(R, 'tools', 'harbor-skyline', 'bang-L1.txt'), encoding='utf-8').read()
ng = re.search(r'chép (\d\d/\d\d/\d{4}) (\d\d:\d\d)', txt); gia = {}
for ln in txt.splitlines():
    if not re.match(r'\d\d:', ln): continue
    f, r = ln.split(':', 1); x = r.split(); assert len(x) == 21, (f, len(x))
    for i, v in enumerate(x, 1):
        if '.' in v: gia[f, f'{i:02d}'] = float(v)
        else: assert int(v) == i, (f, i, v)
giua = {c: st.median(v for (f, k), v in gia.items() if k == c) for c in {k for _, k in gia}}
q = {'updated': f'{ng[2]} {ng[1]}', 'available': {}, 'check': {}, 'sold': {}}
for (f, c), v in sorted(gia.items()):
    t = '3' if f == '03' else '29' if f == '29' else '30' if f == '30' else '4-28'; l, tt, tim = TS['can'][t][c]; ma = f'L1-{f}-{c}'
    x = {'tang': f, 'loai': l, 'dt': tt, 'toa': 'L1', 'huong': TS['huong'][c], 'gia': round(v * 1e9), 'gia_tron': True, 'src': ['Nguồn 1']}
    if abs(v / giua[c] - 1) > .15: x.pop('gia'); x.pop('gia_tron'); q['check'][ma] = x; print('nghi sai giá, để check:', ma, v, 'giữa', giua[c])
    else: q['available'][ma] = x
json.dump(q, open(os.path.join(D, 'quy-hang.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
g = {}
for x in q['available'].values(): g.setdefault(x['loai'], []).append((x['gia'] / 1e9, x['gia'] / x['dt'] / 1e6))
print('còn', len(q['available']), 'check', len(q['check'])); [print(l, len(v), min(a for a, _ in v), max(a for a, _ in v), 'tr/m2', round(min(b for _, b in v), 1), round(max(b for _, b in v), 1)) for l, v in g.items()]
