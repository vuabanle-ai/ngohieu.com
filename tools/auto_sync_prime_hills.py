#!/usr/bin/env python3
"""Tự cập nhật quỹ hàng sa bàn Lumière Prime Hills (tòa B1 Skyline, A1 Cityline) từ bảng hàng đại lý. Nguồn: tools/nguon-prime-hills.json.

Quy tắc (giống các sa bàn khác):
  * Ô mã căn bôi đỏ / gạch ngang, ghi "Đã bán"                           -> đã bán.
  * Chưa bôi đỏ và cột CSBH ghi chính sách trong 4 tháng gần nhất        -> còn hàng.
  * Chưa bôi đỏ nhưng chính sách cũ hoặc không ghi; "Check", "lock"      -> Check admin.
  * Đại lý này chưa bôi đỏ mà đại lý khác bôi đỏ                         -> Check admin.
  * Dòng bị ẩn, "Thu hồi", "Trả CĐT"                                     -> đại lý đã rút, không tính.
  * Lượt trước còn hàng hoặc Check, lượt này không đâu còn               -> đã bán.
Nguồn lỗi mạng thì dùng lại lần đọc trước. Giá lấy đúng như bảng hàng:
gia = gồm VAT và KPBT trước ưu đãi, tttd / tts / vay = giá tạm tính theo phương án.
Dùng: python3 tools/auto_sync_prime_hills.py [thư_mục_xlsx_thử]
"""
import datetime, io, json, os, re, sys, unicodedata, urllib.request
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'du-an', 'Lumiere-Prime-Hills')
OUT = os.path.join(DIR, 'quy-hang.json')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-prime-hills.json'), encoding='utf-8'))
CACHE = os.path.join(ROOT, 'tools', 'bien-dong-trang-thai', 'prime-hills-nguon.json')
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
NAY = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
MA = re.compile(r'^([AB]1)[-. ]?(\d{2})[-. ]?(\d{2})$')
N = lambda s: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', '' if s is None else str(s))).strip()
HDR = [('tho', r'chưa.*vat|trước vat'), ('tts', r'\btts\b|thanh toán sớm'), ('tttd', r'ttt[đdc]|tiến độ|giá tđ'), ('vay', r'\bvay\b'),
       ('gia', r'(gồm|sau|full|có) ?vat|giá full'), ('csbh', r'csbh|chính sách'), ('tt', r'tình trạng|ghi chú|check ad')]
# khoảng hợp lý so với giá gồm VAT và KPBT: ngoài khoảng là ô gõ sai thì không lấy
KHOANG = {'tttd': (.84, 1.02), 'tts': (.76, .95), 'vay': (.93, 1.05)}


def ma(v):
    m = MA.match(N(v).upper())
    return f'{m[1]}-{m[2]}-{m[3]}' if m else None


def tien(v):
    if v is None or isinstance(v, (datetime.date, datetime.datetime, bool)): return None
    if isinstance(v, (int, float)): x = float(v)
    else:
        s = re.sub(r'[^\d.,]', '', str(v))
        if re.fullmatch(r'\d{1,3}([.,]\d{3}){2,}(,0+)?', s): x = float(re.sub(r'[.,]', '', re.sub(r',00?$', '', s)))
        else:
            try: x = float(s.replace(',', '.'))
            except ValueError: return None
    if x < 100: x *= 1e9            # ghi theo tỷ
    elif x < 1e5: x *= 1e6          # ghi theo triệu
    return int(round(x)) if 2e9 <= x <= 4e10 else None


def moi(v):     # chính sách bán hàng có trong 4 tháng gần nhất không
    if isinstance(v, (datetime.date, datetime.datetime)): t = (v.year, v.month)
    else:
        m = re.search(r'(\d{1,2})\s*[./-]\s*(20\d\d)\D*$', N(v))
        if not m: return False
        t = (int(m[2]), int(m[1]))
    return 0 <= (NAY.year - t[0]) * 12 + NAY.month - t[1] <= 4


def do(c):
    try:
        f = c.fill
        if f and f.fill_type == 'solid' and f.fgColor.type == 'rgb':
            r, g, b = (int(f.fgColor.rgb[i:i + 2], 16) for i in (2, 4, 6))
            return r > 170 and g < 90 and b < 90
    except Exception: pass
    return False


def doc_tab(ws):
    out, cot = [], {}
    for row in ws.iter_rows(max_row=1200, max_col=40):
        low = [N(c.value).lower() for c in row]
        if not any(low): continue
        if any(re.match(r'm[ãa] căn', t) for t in low):
            cot = {}
            for i, t in enumerate(low):
                for k, p in HDR:
                    if t and re.search(p, t): cot.setdefault(k, i); break
            continue
        o = next((c for c in row if ma(c.value)), None)
        if o is None or not cot: continue
        g = lambda k: row[cot[k]].value if k in cot and cot[k] < len(row) else None
        q = {k: t for k in ('gia', 'tttd', 'tts', 'vay') if (t := tien(g(k)))}
        tho = tien(g('tho'))
        if 'gia' in q and tho and not 1.09 <= q['gia'] / tho <= 1.14: q.pop('gia')     # cột gồm VAT chưa tính lại
        goc = q.get('gia') or (tho and tho * 1.12)
        for k, (a, b) in KHOANG.items():
            if k in q and not (goc and a <= q[k] / goc <= b): q.pop(k)
        tt = N(g('tt')).lower(); an = ws.row_dimensions[o.row].hidden
        if do(o) or (o.font and o.font.strike) or 'đã bán' in tt: st = 'ban'
        elif an or re.search(r'thu hồi|trả cđt', tt): st = 'rut'
        elif re.search(r'check|lock', tt) or not moi(g('csbh')): st = 'check'
        else: st = 'con'
        out.append([ma(o.value), st, q])
    return out


def tai(fid, local):
    if local:
        p = os.path.join(local, fid + '.xlsx'); return open(p, 'rb').read() if os.path.exists(p) else None
    for u in (f'https://docs.google.com/spreadsheets/d/{fid}/export?format=xlsx', f'https://drive.google.com/uc?export=download&id={fid}'):
        try:
            d = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
            if d[:2] == b'PK': return d
        except Exception as e: print('  lỗi tải', u.split('/')[2], e, file=sys.stderr)
    return None


def main():
    local = sys.argv[1] if len(sys.argv) > 1 else None
    toa = json.load(open(os.path.join(DIR, 'toa.json'), encoding='utf-8'))['toa']
    can = {f'{T}-{t["f"]}-{c[0]}': {'toa': T, 'tang': t['f'], 'loai': c[2], 'dt': c[3]} for T, x in toa.items() for t in x['tang'] for c in t['can']}
    cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
    cu = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    loi, dong = [], []
    for n in CFG['nguon']:
        khoa = n['ten']
        try:
            d = tai(n['id'], local)
            if not d: raise RuntimeError('không tải được')
            wb = openpyxl.load_workbook(io.BytesIO(d), data_only=True); tabs = [unicodedata.normalize('NFC', t) for t in n['tabs']]
            ws = [w for w in wb.worksheets if N(w.title) in tabs]
            if not ws: raise RuntimeError('không thấy tab quỹ độc quyền')
            cache[khoa] = [r for w in ws for r in doc_tab(w)]
        except Exception as e: loi.append(khoa); print('LỖI', khoa, e, file=sys.stderr)
        dong += [(khoa, *x) for x in cache.get(khoa, [])]
    if len(loi) == len(CFG['nguon']): print('Không đọc được nguồn nào, giữ nguyên'); return
    nhom, gia = {'con': {}, 'check': {}, 'ban': {}}, {}
    for dl, m, st, q in dong:
        if m not in can: print('bỏ mã lạ', m, dl, file=sys.stderr); continue
        if len(q) > len(gia.get(m, {})): gia[m] = q
        if st in nhom:
            x = nhom[st].setdefault(m, [])
            if dl not in x: x.append(dl)
    con, chk, ban = nhom['con'], nhom['check'], nhom['ban']
    av, ck, sd = {}, {}, {}
    for m in set(con) | set(chk) | set(ban):
        src = list(dict.fromkeys(con.get(m, []) + chk.get(m, []))); x = {**can[m], **gia.get(m, {})}
        if not src: sd[m] = {**x, 'why': 'đại lý bôi đỏ: ' + ', '.join(ban[m])}
        elif m in con and m not in chk and m not in ban: av[m] = {**x, 'src': src}
        else: ck[m] = {**x, 'src': src, 'why': 'cần kiểm tra lại tình trạng và giá'}
    # lượt trước còn trên bảng hàng, nay không đâu còn -> đã bán
    for nh in ('available', 'check'):
        for m, v in (cu.get(nh) or {}).items():
            if m not in av and m not in ck and m not in sd and m in can:
                sd[m] = {**{k: w for k, w in v.items() if k not in ('src', 'why')}, 'why': 'không còn trên bảng hàng', 'since': NAY.strftime('%d/%m/%Y')}
    for m, v in (cu.get('sold') or {}).items():
        if m not in av and m not in ck and m not in sd: sd[m] = v
        elif m in sd and v.get('since'): sd[m]['since'] = v['since']
    s = lambda d: dict(sorted(d.items()))
    moi_ = {'updated': NAY.strftime('%H:%M %d/%m/%Y'), 'available': s(av), 'check': s(ck), 'sold': s(sd)}
    if loi: moi_['loi_nguon'] = len(loi)
    json.dump(moi_, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    os.makedirs(os.path.dirname(CACHE), exist_ok=True); json.dump(cache, open(CACHE, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{len(av)} còn · {len(ck)} check · {len(sd)} đã bán · lỗi: {loi}')


if __name__ == '__main__':
    main()
