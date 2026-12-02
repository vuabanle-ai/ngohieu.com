#!/usr/bin/env python3
"""Cập nhật quỹ hàng sa bàn The Windsor Collection (Ciputra Hà Nội) từ bảng hàng F1 (chạy trên GitHub Actions).

Nguồn: tools/nguon-windsor.json (Google Sheet bảng hàng dự án, link công khai, tải dạng xlsx).
  * Tab "QUỸ HÀNG CẬP NHẬT": mỗi dòng 1 căn đang chào bán.
      - Ô mã căn tô đỏ, gạch ngang, dòng bị ẩn, hoặc ghi "đã bán / đã cọc" -> đã bán.
      - Dòng có ghi "check" -> check admin.
      - Còn lại -> còn hàng.
  * Căn từng có trong quỹ (lần chạy trước) mà nay biến mất -> đã bán (xám).
  * Tab "MHS": danh sách căn đầy đủ hơn, chỉ dùng bổ sung thông số (DT đất, DT sàn, hướng...).
Giá ghi đồng: Giá niêm yết (gồm đất + CPXD), PATT hoàn thành 30 ngày / 7 tháng / 13 tháng sau CK, đơn giá niêm yết / m².
Không ghi tên đại lý / số điện thoại của bảng hàng ra web.
Dùng:  python3 tools/auto_sync_windsor.py [file.xlsx thử]
"""
import io, json, os, re, sys, datetime, urllib.request
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'The-Windsor-Collection', 'quy-hang.json')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-windsor.json'), encoding='utf-8'))
CODE = re.compile(r'^(M|V|Q2)\.(LK\d|BT\d?|DT)-\d{2}[A-Z]?$')
SOLD_TXT = re.compile(r'ĐÃ\s*(BÁN|CỌC)|\bSOLD\b|DỪNG\s*BÁN|KHÓA', re.I)
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
VN_TZ = datetime.timezone(datetime.timedelta(hours=7))


def norm(t):
    t = re.sub(r'\s+', '', str(t or '')).upper().replace('_', '-')
    m = re.match(r'^(M|V|Q2)[.\-]?(LK\d|BT\d?|DT)[.\-]?(\d{1,2})([A-Z]?)$', t)
    return f'{m[1]}.{m[2]}-{int(m[3]):02d}{m[4]}' if m else t


def num(v):
    if v is None or isinstance(v, (datetime.date, datetime.datetime)): return None
    if isinstance(v, (int, float)): return float(v)
    s = str(v).strip()
    if not re.search(r'\d', s) or re.search(r'[A-Za-zÀ-ỹ]', s): return None
    s = re.sub(r'[^\d.,]', '', s)
    if re.fullmatch(r'\d{1,3}([.,]\d{3})+', s): return float(re.sub(r'[.,]', '', s))
    try: return float(s.replace(',', '.'))
    except ValueError: return None


def dong(v, lo=3e9, hi=1e12):
    n = num(v)
    if not n or n <= 0: return None
    if n < 1e3: n *= 1e9
    elif n < 1e6: n *= 1e6
    return int(round(n)) if lo <= n <= hi else None


def area(v):
    n = num(v)
    return f'{n:.1f}' if n else None


def txt(v):
    if v is None or isinstance(v, (datetime.date, datetime.datetime)): return None
    s = re.sub(r'\s+', ' ', str(v)).strip()
    return s or None


def fetch(fid):
    for u in (f'https://docs.google.com/spreadsheets/d/{fid}/export?format=xlsx',
              f'https://drive.google.com/uc?export=download&id={fid}'):
        try:
            data = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
            if data[:2] == b'PK': return data
        except Exception as e:
            print('  lỗi tải', u.split('/')[2], e, file=sys.stderr)
    return None


def red(c):
    try:
        f = c.fill
        if f is not None and f.fill_type == 'solid' and f.fgColor.type == 'rgb' and f.fgColor.rgb and len(f.fgColor.rgb) == 8:
            R, G, B = (int(f.fgColor.rgb[i:i + 2], 16) / 255 for i in (2, 4, 6))
            return R > .55 and G < .45 and B < .45
    except Exception: pass
    return False


def cols(ws):
    for r in range(1, 15):
        row = [re.sub(r'\s+', ' ', str(ws.cell(r, c).value or '')).strip().lower() for c in range(1, ws.max_column + 1)]
        if 'mã căn' in row:
            m = {}
            for i, h in enumerate(row, 1):
                if h == 'mã căn': m['ma'] = i
                elif h.startswith('dòng sản phẩm'): m['dong'] = i
                elif h.startswith('phân khu'): m['khu'] = i
                elif h.startswith('diện tích đất'): m['dt'] = i
                elif h.startswith('diện tích sàn'): m['dtxd'] = i
                elif h.startswith('mặt tiền') or h.startswith('rộng mặt tiền'): m['mt'] = i
                elif h.startswith('số tầng'): m['tang'] = i
                elif h.startswith('đặc điểm'): m['dac_diem'] = i
                elif h == 'đường': m['duong'] = i
                elif h.startswith('đường trước'): m['lo_gioi'] = i
                elif h.startswith('hướng nhà'): m['huong'] = i
                elif h.startswith('hướng view'): m['view'] = i
                elif h.startswith('đơn giá'): m['don_gia'] = i
                elif h.startswith('tổng giá bán niêm yết'): m['tong'] = i
                elif 'patt' in h and '30 ngày' in h: m['p30'] = i
                elif 'patt' in h and '7 tháng' in h: m['p7'] = i
                elif 'patt' in h and '13 tháng' in h: m['p13'] = i
                elif h.startswith('giá niêm yết'): m['gia'] = i
                elif h.startswith('tình trạng') or h.startswith('trạng thái'): m['tt'] = i
            return r, m
    return None, {}


def rec(ws, r, C):
    g = lambda k: ws.cell(r, C[k]).value if k in C else None
    q = {'loai': txt(g('dong')), 'khu': txt(g('khu')), 'dt': area(g('dt')), 'dtxd': area(g('dtxd')),
         'mat_tien': txt(g('mt')), 'so_tang': txt(g('tang')), 'dac_diem': txt(g('dac_diem')),
         'duong': txt(g('duong')), 'lo_gioi': area(g('lo_gioi')), 'huong': txt(g('huong')), 'view': txt(g('view')),
         'gia': dong(g('gia')) or dong(g('tong'))}
    bg = {'p30': dong(g('p30')), 'p7': dong(g('p7')), 'p13': dong(g('p13')), 'don_gia': dong(g('don_gia'), 5e7, 5e9)}
    bg = {k: v for k, v in bg.items() if v}
    if bg: q['bg'] = bg
    return {k: v for k, v in q.items() if v not in (None, '', {})}


def doc(data):
    wv = openpyxl.load_workbook(io.BytesIO(data), data_only=True)
    wf = openpyxl.load_workbook(io.BytesIO(data))
    tab = next((n for n in wv.sheetnames if 'QUỸ' in n.upper()), None)
    if not tab: raise SystemExit('Không thấy tab QUỸ HÀNG')
    ws, wsf = wv[tab], wf[tab]
    hr, C = cols(ws)
    if not hr or 'ma' not in C: raise SystemExit('Không thấy cột Mã căn')
    avl, chk, sold = {}, {}, {}
    for r in range(hr + 1, ws.max_row + 1):
        code = norm(ws.cell(r, C['ma']).value)
        if not CODE.match(code): continue
        cf = wsf.cell(r, C['ma'])
        line = ' '.join(str(ws.cell(r, c).value or '') for c in range(1, ws.max_column + 1))
        q = rec(ws, r, C)
        if ws.row_dimensions[r].hidden or red(cf) or (cf.font and cf.font.strike) or SOLD_TXT.search(line):
            q['why'] = 'bảng hàng đánh dấu đã bán'; sold[code] = q
        elif re.search(r'\bCHECK\b', line, re.I):
            q['why'] = 'bảng hàng ghi Check admin'; chk[code] = q
        else:
            avl[code] = q
    # thông số bổ sung từ tab MHS
    ts = {}
    tab2 = next((n for n in wv.sheetnames if n.strip().upper() == 'MHS'), None)
    if tab2:
        w2 = wv[tab2]; h2, C2 = cols(w2)
        if h2:
            for r in range(h2 + 1, w2.max_row + 1):
                code = norm(w2.cell(r, C2['ma']).value)
                if CODE.match(code): ts[code] = {k: v for k, v in rec(w2, r, C2).items() if k in ('loai', 'khu', 'dt', 'dtxd', 'huong', 'view', 'dac_diem', 'duong')}
    return avl, chk, sold, ts


def main():
    if len(sys.argv) > 1: data = open(sys.argv[1], 'rb').read()
    else:
        data = fetch(CFG['id'])
        if not data: print('Không tải được bảng hàng, giữ nguyên quỹ cũ'); return
    avl, chk, sold, ts = doc(data)
    if not avl and not chk and not sold: print('Bảng hàng trống bất thường, giữ nguyên quỹ cũ'); return
    old = {}
    try: old = json.load(open(OUT, encoding='utf-8'))
    except Exception: pass
    # căn từng còn/check mà nay biến mất khỏi bảng hàng -> đã bán
    for c, prev in list((old.get('available') or {}).items()) + list((old.get('check') or {}).items()) + list((old.get('sold') or {}).items()):
        if c in avl or c in chk or c in sold: continue
        s = dict(prev); s['why'] = prev.get('why') if c in (old.get('sold') or {}) else 'không còn trong quỹ bảng hàng'
        sold[c] = s
    for d in (avl, chk, sold):
        for c, q in d.items():
            for k, v in ts.get(c, {}).items(): q.setdefault(k, v)
    now = datetime.datetime.now(VN_TZ).strftime('%H:%M %d/%m/%Y')
    out = {'ver': 1, 'updated': now, 'nguon': 'Bảng hàng F1 dự án The Windsor Collection',
           'available': dict(sorted(avl.items())), 'check': dict(sorted(chk.items())), 'sold': dict(sorted(sold.items()))}
    same = {k: old.get(k) for k in ('available', 'check', 'sold')} == {k: out[k] for k in ('available', 'check', 'sold')}
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(('KHÔNG ĐỔI' if same else 'THAY ĐỔI'), f'còn {len(avl)} · check {len(chk)} · đã bán {len(sold)}')


if __name__ == '__main__':
    main()
