#!/usr/bin/env python3
"""Cập nhật quỹ hàng sa bàn Elegant Park – MIK Thạch Bàn (Long Biên) từ bảng hàng F1 (chạy trên GitHub Actions).

Nguồn: tools/nguon-elegant-park.json (Google Sheet bảng hàng dự án, link công khai, tải dạng xlsx).
  * Tab "QUỸ HÀNG": mỗi dòng 1 căn, cột "Tình trạng" = Còn hàng / Check admin.
      - "Còn hàng" (quỹ lock chung)  -> available
      - "Check admin" / ô giá ghi Check admin -> check
      - Ô mã căn tô đỏ, gạch ngang, ghi "đã bán / đã cọc", hoặc dòng bị ẩn -> không tính còn.
  * Tab "Thông số": danh sách đủ 52 căn của dự án (DT đất, DT sàn).
      Căn có trên mặt bằng nhưng không còn trong tab QUỸ HÀNG -> đã bán (xám trên sa bàn).
Giá (bảng hàng ghi triệu đồng): TTTĐ, TTS, Vay 70% HTLS 18T, Vay 70% HTLS 18T + cố định LS 18T tiếp;
"Tổng giá gồm VAT chưa KPBT" ghi đồng.
Không ghi tên đại lý / số điện thoại của bảng hàng ra web.
Dùng:  python3 tools/auto_sync_elegant_park.py [file.xlsx thử]
"""
import io, json, os, re, sys, datetime, urllib.request
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Elegant-Park-Thach-Ban', 'quy-hang.json')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-elegant-park.json'), encoding='utf-8'))
CODE = re.compile(r'^LK\d-\d{2}[A-Z]?$')
SOLD_TXT = re.compile(r'ĐÃ\s*(BÁN|CỌC)|\bSOLD\b|DỪNG\s*BÁN|KHÓA', re.I)
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
VN_TZ = datetime.timezone(datetime.timedelta(hours=7))


def norm(t):
    t = re.sub(r'\s+', '', str(t or '')).upper().replace('.', '-')
    m = re.match(r'^LK(\d)-(\d{1,2})([A-Z]?)$', t)
    return f'LK{m[1]}-{int(m[2]):02d}{m[3]}' if m else t


def num(v):
    if v is None or isinstance(v, (datetime.date, datetime.datetime)): return None
    if isinstance(v, (int, float)): return float(v)
    s = str(v).strip()
    if not re.search(r'\d', s) or re.search(r'[A-Za-zÀ-ỹ]', s): return None
    s = re.sub(r'[^\d.,]', '', s)
    if re.fullmatch(r'\d{1,3}([.,]\d{3})+', s): return float(re.sub(r'[.,]', '', s))
    try: return float(s.replace('.', '').replace(',', '.')) if ',' in s else float(s)
    except ValueError: return None


def dong(v):
    """số đồng từ ô ghi đồng (31.831.893.872) hoặc triệu (29.996) hoặc tỷ (31,8)."""
    n = num(v)
    if not n or n <= 0: return None
    if n < 1e3: n *= 1e9
    elif n < 1e6: n *= 1e6
    return int(round(n)) if 3e9 <= n <= 5e11 else None


def area(v):
    n = num(v)
    return (f'{n:.1f}' if n else None)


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
    """tìm dòng tiêu đề (có 'Mã căn') và gán cột theo tên."""
    for r in range(1, 15):
        row = [str(ws.cell(r, c).value or '').strip().lower() for c in range(1, ws.max_column + 1)]
        if any(x == 'mã căn' for x in row):
            m = {}
            for i, h in enumerate(row, 1):
                h1 = re.sub(r'\s+', ' ', h)
                if h1 == 'mã căn': m['ma'] = i
                elif h1.startswith('loại hình'): m['loai'] = i
                elif h1.startswith('số tầng'): m['tang'] = i
                elif h1.startswith('hướng'): m['huong'] = i
                elif h1.startswith('dt đất'): m['dt'] = i
                elif h1.startswith('dtxd') or h1.startswith('dt xây'): m['dtxd'] = i
                elif h1.startswith('tổng giá'): m['gia'] = i
                elif 'tttđ' in h1: m['tttd'] = i
                elif h1.startswith('giá tts') and 'tts' not in m: m['tts'] = i
                elif 'vay' in h1 and ('cố định' in h1 or 'cđls' in h1): m['vay_cd'] = i
                elif 'vay' in h1 and 'vay' not in m: m['vay'] = i
                elif h1.startswith('đơn giá'): m['don_gia'] = i
                elif h1.startswith('đặc điểm'): m['dac_diem'] = i
                elif h1.startswith('tình trạng'): m['tt'] = i
            return r, m
    return None, {}


def doc(data):
    wv = openpyxl.load_workbook(io.BytesIO(data), data_only=True)
    wf = openpyxl.load_workbook(io.BytesIO(data))          # để đọc màu / gạch ngang
    tab = next((n for n in wv.sheetnames if n.strip().upper() == 'QUỸ HÀNG'), None)
    if not tab: raise SystemExit('Không thấy tab QUỸ HÀNG')
    ws, wsf = wv[tab], wf[tab]
    hr, C = cols(ws)
    if not hr or 'ma' not in C: raise SystemExit('Không thấy cột Mã căn')
    avl, chk = {}, {}
    nhom = ''
    for r in range(hr + 1, ws.max_row + 1):
        raw = ws.cell(r, C['ma']).value
        line = ' '.join(str(ws.cell(r, c).value or '') for c in range(1, min(ws.max_column, 21) + 1))
        if raw is None and re.search(r'QUỸ', line, re.I): nhom = line.upper(); continue
        code = norm(raw)
        if not CODE.match(code): continue
        if ws.row_dimensions[r].hidden: continue
        cf = wsf.cell(r, C['ma'])
        tt = str(ws.cell(r, C['tt']).value or '') if 'tt' in C else ''
        if red(cf) or (cf.font and cf.font.strike) or SOLD_TXT.search(tt): continue
        g = lambda k: ws.cell(r, C[k]).value if k in C else None
        q = {'loai': str(g('loai') or '').strip() or None, 'dt': area(g('dt')), 'dtxd': area(g('dtxd')),
             'huong': str(g('huong') or '').strip() or None, 'so_tang': (int(num(g('tang'))) if num(g('tang')) else None),
             'dac_diem': str(g('dac_diem') or '').strip() or None, 'gia': dong(g('gia'))}
        bg = {k: dong(g(k)) for k in ('tttd', 'tts', 'vay', 'vay_cd')}
        dg = num(g('don_gia'))
        if dg: bg['don_gia'] = int(round(dg * 1e6)) if dg < 1e4 else int(dg)
        bg = {k: v for k, v in bg.items() if v}
        if bg: q['bg'] = bg
        q = {k: v for k, v in q.items() if v not in (None, '', {})}
        if re.search(r'CHECK', tt + ' ' + str(g('gia') or ''), re.I) or 'CHECK' in nhom and not re.search(r'CÒN', tt, re.I):
            q['why'] = 'bảng hàng ghi Check admin'; chk[code] = q
        else:
            avl[code] = q
    # danh sách đủ căn
    tong = {}
    ts = next((n for n in wv.sheetnames if n.strip().lower() == 'thông số'), None)
    if ts:
        w2 = wv[ts]
        for r in range(2, w2.max_row + 1):
            code = norm(w2.cell(r, 4).value)
            if CODE.match(code): tong[code] = {'dt': area(w2.cell(r, 5).value), 'dtxd': area(w2.cell(r, 6).value)}
    return avl, chk, tong


def main():
    if len(sys.argv) > 1: data = open(sys.argv[1], 'rb').read()
    else:
        data = fetch(CFG['id'])
        if not data: print('Không tải được bảng hàng, giữ nguyên quỹ cũ'); return
    avl, chk, tong = doc(data)
    if not avl and not chk: print('Bảng hàng trống bất thường, giữ nguyên quỹ cũ'); return
    for c in avl: chk.pop(c, None)
    old = {}
    try: old = json.load(open(OUT, encoding='utf-8'))
    except Exception: pass
    sold = {}
    for c, t in tong.items():
        if c in avl or c in chk: continue
        prev = (old.get('available') or {}).get(c) or (old.get('check') or {}).get(c) or (old.get('sold') or {}).get(c) or {}
        s = {k: prev[k] for k in ('loai', 'huong', 'gia', 'bg') if k in prev}
        s.update({k: v for k, v in t.items() if v})
        s['why'] = prev.get('why') if c in (old.get('sold') or {}) and prev.get('why') else 'không còn trong quỹ bảng hàng'
        sold[c] = s
    now = datetime.datetime.now(VN_TZ).strftime('%H:%M %d/%m/%Y')
    out = {'ver': 1, 'updated': now, 'nguon': 'Bảng hàng F1 dự án Elegant Park – MIK Thạch Bàn',
           'available': dict(sorted(avl.items())), 'check': dict(sorted(chk.items())), 'sold': dict(sorted(sold.items()))}
    same = {k: old.get(k) for k in ('available', 'check', 'sold')} == {k: out[k] for k in ('available', 'check', 'sold')}
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(('KHÔNG ĐỔI' if same else 'THAY ĐỔI'), f'còn {len(avl)} · check {len(chk)} · đã bán {len(sold)}')


if __name__ == '__main__':
    main()
