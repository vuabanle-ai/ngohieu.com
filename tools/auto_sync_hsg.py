#!/usr/bin/env python3
"""Cập nhật quỹ căn sa bàn LUMIÈRE Hanoi Seasons Garden – phân khu The Bloom (GitHub Actions mỗi 5 phút).

Nguồn: Google Sheet bảng hàng (mở công khai), đọc qua trang htmlview, 3 tab:
  Quỹ ĐQ   mỗi dòng một căn độc quyền: mã HH-A-13-23, hướng, view, loại, DT thông thủy, giá HTLS / TTTĐ / TTS (tỷ, gồm VAT + KPBT)
  Tòa L1, Tòa L2   bảng tầng × căn. Mỗi nhóm tầng có khối tiêu đề riêng (TẦNG/CĂN, Loại, DT tim, DT TT, Hướng BC, VIEW);
           số căn ở tầng 23 và 40–46 tòa L1, tầng 20 và 32 tòa L2 đánh lại nên LUÔN lấy theo khối tiêu đề ngay trên.
           Ô có giá = còn hàng (giá TTTĐ, tỷ, gồm VAT + KPBT); ô trống = không còn trên bảng hàng.
Ghi du-an/Lumiere-Hanoi-Seasons-Garden/quy-hang.json:
  toa.L1 = {cot:[vị trí chuẩn], nhom:[{c:[số căn theo vị trí, '' = không có], l, tim, tt, h, g}], view:[...],
            tang:[['05', chỉ số nhóm, [giá triệu | 0 | -1 = giá trên bảng cần kiểm tra]]]}
  available {mã: {loai, dt, huong, gia(đ), dq?, tts?, vay?}}, check {mã: {...}}, sold {mã: {}}
Dùng: python3 tools/auto_sync_hsg.py [thư mục chứa tab-<gid>.html để thử]
"""
import datetime, json, os, re, statistics, sys, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from auto_sync_parkland import bang, so

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Lumiere-Hanoi-Seasons-Garden', 'quy-hang.json')
SHEET = '1J6acx6bWNtfTMP5hKCPrjwySri3-9Wmo8OL5gIztyKg'
TAB = {'L1': ('HH-A', 884851387), 'L2': ('HH-B', 157512713)}
DQ = 0
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
TANG = re.compile(r'^\d{2}$')
LECH = .35            # giá/m² lệch quá mức này so với cùng trục căn = nghi gõ sai, không hiện giá


def tai(gid, thu=None):
    if thu: return open(os.path.join(thu, f'tab-{gid}.html'), encoding='utf-8').read()
    u = f'https://docs.google.com/spreadsheets/d/{SHEET}/htmlview/sheet?headers=false&gid={gid}'
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read().decode('utf-8')


def loai(s):
    s = re.sub(r'\s+', '', s.upper())
    goc = 'GÓC' in s
    s = re.sub(r'\(.*?\)', '', s)
    return ('Studio' if s.startswith('ST') else s), goc


def huong(s):
    s = re.sub(r'\s+', ' ', s.strip())
    for a, b in (('Đông Bắc', 'ĐB'), ('Đông Nam', 'ĐN'), ('Tây Bắc', 'TB'), ('Tây Nam', 'TN')): s = s.replace(a, b)
    return re.sub(r'\s*-\s*', '-', s)


def gia_ty(s):
    """'13.14' hoặc '9.627' hoặc '9,627' (tỷ) -> triệu đồng"""
    m = re.fullmatch(r'\**\s*(\d{1,3})(?:[.,](\d{1,3}))?\s*\**', s.strip())
    return round(float(f'{m[1]}.{m[2] or 0}') * 1000) if m else 0


def doc_toa(t):
    rows = bang(t)
    nhom, view, tang, cot, cur, thay = [], [], [], None, None, set()
    for r in rows:
        if not r: continue
        a = r[0][0].strip().upper()
        if a.startswith('TẦNG/CĂN'):
            cuoi = next((i for i in range(1, len(r)) if 'TẦNG' in r[i][0].upper()), len(r))
            cur = {'c': [x[0].strip() for x in r[1:cuoi]]}
            if cot is None: cot = cur['c'][:]
            if len(cur['c']) != len(cot): raise ValueError('số cột khối tiêu đề không khớp')
            nhom.append(cur)
        elif cur is None: continue
        else:
            o = [x[0].strip() for x in r[1:len(cot) + 1]]; o += [''] * (len(cot) - len(o))
            if a.startswith('LOẠI'): L = [loai(x) if x else ('', False) for x in o]; cur['l'] = [x[0] for x in L]; cur['g'] = [int(x[1]) for x in L]
            elif a.startswith('DT TIM'): cur['tim'] = [so(x) for x in o]
            elif a.startswith('DT TT'): cur['tt'] = [so(x) for x in o]
            elif a.startswith('HƯỚNG'): cur['h'] = [huong(x) for x in o]
            elif a == 'VIEW' and not view:
                last = ''
                for x in o: last = x or last; view.append(re.sub(r'\bview\s+', '', last, flags=re.I).strip())
            elif TANG.match(a):
                if a in thay: raise ValueError(f'tầng {a} lặp lại')
                thay.add(a); tang.append([a, len(nhom) - 1, [gia_ty(x) if cur['c'][i] else 0 for i, x in enumerate(o)]])
    # gộp các khối tiêu đề giống hệt nhau
    uniq, idx = [], []
    for n in nhom:
        for j, x in enumerate(n['tt']):          # diện tích ghi thiếu hoặc gõ lỗi thì để trống, không tự điền
            if x is not None and not (15 < x < 400): n['tt'][j] = None
        if n not in uniq: uniq.append(n)
        idx.append(uniq.index(n))
    for x in tang: x[1] = idx[x[1]]
    return {'cot': cot, 'nhom': uniq, 'view': view, 'tang': tang}


def doc_dq(t):
    out = {}
    for r in bang(t):
        o = [x[0].strip() for x in r]
        i = next((k for k, x in enumerate(o) if re.fullmatch(r'HH-?[AB]-\d{2}-\d{2}A?', x)), None)
        if i is None or i + 7 >= len(o): continue
        ma = re.sub(r'^HH-?', 'HH-', o[i])
        if ma in out: continue
        g = [gia_ty(x) for x in o[i + 5:i + 8]]
        if g[1]: out[ma] = {'loai': loai(o[i + 3])[0], 'dt': so(o[i + 4]), 'huong': huong(o[i + 1]), 'gia': g[1] * 10**6, 'vay': g[0] * 10**6, 'tts': g[2] * 10**6}
    return out


def main():
    thu = sys.argv[1] if len(sys.argv) > 1 else None
    toa = {k: doc_toa(tai(g, thu)) for k, (_, g) in TAB.items()}
    dq = doc_dq(tai(DQ, thu))
    av, chk, sold = {}, {}, {}
    for k, d in toa.items():
        pre, n = TAB[k][0], len(d['cot'])
        if len(d['tang']) < 35: raise ValueError(f'{k}: chỉ đọc được {len(d["tang"])} tầng, bỏ lượt này')
        mid = {}
        for j in range(n):
            v = [o[j] / d['nhom'][g]['tim'][j] for _, g, o in d['tang'] if o[j] and d['nhom'][g]['tim'][j]]
            mid[j] = statistics.median(v) if v else 0
        chung = statistics.median([m for m in mid.values() if m])
        for f, g, o in d['tang']:
            nh = d['nhom'][g]
            for j in range(n):
                if not nh['c'][j]: continue
                ma = f'{pre}-{f}-{nh["c"][j]}'
                info = {'loai': nh['l'][j], 'dt': nh['tt'][j], 'huong': nh['h'][j], 'view': d['view'][j], 'toa': k, **({'goc': 1} if nh['g'][j] else {})}
                x = dq.get(ma)
                if x and not o[j]: o[j] = x['gia'] // 10**6
                if not o[j]: sold[ma] = {}; continue
                moc = mid[j] if sum(1 for _, _, p in d['tang'] if p[j]) >= 3 else chung
                if nh['tim'][j] and abs(o[j] / nh['tim'][j] / moc - 1) > LECH:
                    chk[ma] = {**info, 'why': f'Bảng hàng ghi {o[j] / 1000:g} tỷ, lệch xa các căn cùng trục'}; o[j] = -1; continue
                av[ma] = {**info, 'gia': o[j] * 10**6}
                if x: av[ma].update(gia=x['gia'], dq=1, tts=x['tts'], vay=x['vay']); o[j] = x['gia'] // 10**6
    if len(av) + len(chk) < 20: raise ValueError('quỹ căn quá ít, nghi đọc lỗi, bỏ lượt này')
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    out = {'ver': 1, 'updated': now.strftime('%H:%M %d/%m/%Y'), 'nguon': 'Bảng hàng The Bloom – giá thanh toán tiến độ, gồm VAT + KPBT',
           'toa': toa, 'available': av, 'check': chk, 'sold': sold}
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for k in toa: print(k, 'còn', sum(v['toa'] == k for v in av.values()), 'căn,', len(toa[k]['tang']), 'tầng,', sum(1 for _, g, _ in toa[k]['tang'] for c in toa[k]['nhom'][g]['c'] if c), 'căn tổng')
    print('độc quyền', [m for m in av if av[m].get('dq')], '· check', chk)


if __name__ == '__main__':
    main()
