#!/usr/bin/env python3
"""Tự cập nhật quỹ căn sa bàn Masteri Grand Avenue (The Sunset S2 = A2, The Sunrise S1 = B2). GitHub Actions mỗi 5 phút.

Nguồn: bảng hàng tổng hợp cao tầng Cổ Loa của đại lý (link ở tab "MGA & LPH" sheet CHECK ĐL HUONG), đọc bản xlsx để giữ màu ô.
  * Tab "S2", "S1" (bảng tầng): ô giá nền xanh đậm  -> ĐÃ BÁN
                                ô giá nền kem (')    -> CÒN HÀNG (quỹ chéo)
                                ô giá nền vàng (*)   -> CÒN HÀNG (độc quyền)
    Giá trong ô là giá tạm tính phương án vay, gồm VAT và KPBT, đơn vị triệu đồng.
  * Tab "ĐQ Cổ Loa mga" và "ĐQ MAS CỔ LOA": giá đầy đủ từng căn (chưa VAT, vay, TTTĐ, TTS). Căn có ở đây mà bảng tầng
    không có ô giá -> CHECK ADMIN.
  * Lượt trước còn hàng / check, lượt này không còn ở đâu -> ĐÃ BÁN.
Giá, diện tích chép đúng bảng hàng, không tự tính. Ghi du-an/Masteri-Grand-Avenue/quy-hang.json:
  available / check / sold = {"A2-19-14": {tang, loai, dt, gia, gia_cv, vay, tttd, tts, src}}  (gia = giá vay gồm VAT và KPBT, đồng)
Dùng: python3 tools/auto_sync_grand_avenue.py [file.xlsx để thử]
"""
import datetime, io, json, os, re, sys, urllib.request
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'du-an', 'Masteri-Grand-Avenue')
OUT = os.path.join(DIR, 'quy-hang.json')
MB = json.load(open(os.path.join(DIR, 'mat-bang.json'), encoding='utf-8'))
SHEET = '1An3X9uGUES8Ia0Rc97vxNrZlFO2qg0vbsaxNX2hHg2A'
NGUON = 'Elite Capital'                       # chỉ dùng trong tin Telegram, không hiện trên web
NGUNG = 'Bảng hàng này sửa lần cuối 27/11/2025; tab MGA & LPH của CHECK ĐL HUONG ghi mọi đại lý hết quỹ (kiểm tra 22/12/2026). Có bảng hàng mới thì đổi SHEET và để NGUNG = \'\'.'
TAB_TANG = {'S2': 'A2', 'S1': 'B2'}
TAB_DS = ['ĐQ Cổ Loa mga', 'ĐQ MAS CỔ LOA']
MA = re.compile(r'^(A2|B2)[-. ]?(\d{2})[-. ]?(\d{2})$')


def N(v): return re.sub(r'\s+', ' ', '' if v is None else str(v)).strip()


def tai():
    for u in (f'https://docs.google.com/spreadsheets/d/{SHEET}/export?format=xlsx', f'https://drive.google.com/uc?export=download&id={SHEET}'):
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 ngohieu-sync'}), timeout=120).read()
            if b[:2] == b'PK': return b
        except Exception as e: print('Lỗi tải', u, e)
    raise SystemExit('Không tải được bảng hàng – giữ nguyên quỹ cũ')


def nen(c):
    f = c.fill
    if not f or f.fill_type != 'solid' or f.fgColor.type != 'rgb': return None
    h = str(f.fgColor.rgb)[-6:]
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def trang_thai(c, v):
    """Ô giá trên bảng tầng -> 'ban' / 'con' / None."""
    rgb = nen(c)
    if rgb and max(rgb) < 130 and rgb[2] > rgb[0]: return 'ban'           # xanh đậm
    if v.endswith("'") or v.endswith('*'): return 'con'
    if rgb and rgb[0] > 200 and rgb[1] > 200: return 'con'                 # kem / vàng
    return None


def trieu(v):
    n = re.sub(r'[^\d]', '', v.split('.')[0] if re.fullmatch(r'\d+\.0', v) else v)
    return int(n) * 10 ** 6 if n and 1000 <= int(n) <= 99999 else None


def dong(v):
    """'5.092.945.250' / 5092945250 / '5093' (triệu) -> đồng."""
    if isinstance(v, (int, float)):
        x = float(v); return int(round(x * 1e6)) if 1000 <= x <= 99999 else int(round(x)) if x >= 1e8 else None
    s = N(v)
    if not s: return None
    n = re.sub(r'\D', '', re.sub(r'[.,]00$', '', s))
    if not n: return None
    x = int(n)
    return x * 10 ** 6 if 1000 <= x <= 99999 else x if x >= 1e8 else None


def so(v):
    if isinstance(v, (int, float)): return round(float(v), 2)
    if isinstance(v, datetime.datetime): return float(f'{v.day}.{v.month}')
    try: return float(N(v).replace(',', '.'))
    except ValueError: return None


def ts(toa, f, u):
    """Thông số căn theo bảng tầng (mat-bang.json)."""
    return (MB['thong_so'].get(toa, {}).get(f) or {}).get(u) or {}


def doc_tang(ws, toa):
    hdr, out = None, {}
    for r in ws.iter_rows(max_row=100, max_col=26):
        a = N(r[0].value)
        if a.startswith('TẦNG/CĂN'): hdr = [N(c.value) for c in r[1:24]]; continue
        if hdr is None or not re.fullmatch(r'\d{1,2}', a): continue
        y = N(r[24].value) if len(r) > 24 else ''
        f = '%02d' % int(y if re.fullmatch(r'\d{1,2}', y) else a)
        for i, c in enumerate(r[1:24]):
            v = N(c.value)
            if not v or not hdr[i]: continue
            u = '%02d' % int(float(hdr[i].replace(',', '.')))
            st = trang_thai(c, v)
            if st: out[f'{toa}-{f}-{u}'] = (st, trieu(v.rstrip("'*")))
    return out


def doc_ds(ws):
    """Danh sách căn kèm giá. Tìm cột theo tiêu đề."""
    cot, out = None, {}
    for r in ws.iter_rows(max_col=27):
        v = [c.value for c in r]
        t = [N(x).lower() for x in v]
        if any(x == 'mã căn' for x in t):
            cot = {'ma': t.index('mã căn')}
            for k, pat in (('loai', r'^loại căn'), ('dt', r'thông thủy'), ('huong', r'^hướng'), ('cv', r'chưa vat'), ('vay', r'vay'),
                           ('tttd', r'tttđ|tdc|tiến độ'), ('tts', r'tts')):
                j = next((j for j, x in enumerate(t) if re.search(pat, x)), None)
                if j is not None: cot[k] = j
            continue
        if not cot: continue
        m = MA.match(N(v[cot['ma']]).upper().replace(' ', ''))
        if not m: continue
        ma = f'{m[1]}-{m[2]}-{m[3]}'
        e = {}
        for k in ('cv', 'vay', 'tttd', 'tts'):
            if k in cot and dong(v[cot[k]]): e[k] = dong(v[cot[k]])
        if 'dt' in cot and so(v[cot['dt']]): e['dt'] = so(v[cot['dt']])
        if 'huong' in cot and N(v[cot['huong']]): e['huong'] = N(v[cot['huong']])
        out.setdefault(ma, e)
    return out


def main():
    if NGUNG and len(sys.argv) < 2: print('NGƯNG:', NGUNG); return
    data = open(sys.argv[1], 'rb').read() if len(sys.argv) > 1 else tai()
    wb = openpyxl.load_workbook(io.BytesIO(data), data_only=True)
    bang = {}
    for tab, toa in TAB_TANG.items(): bang.update(doc_tang(wb[tab], toa))
    ds = {}
    for tab in TAB_DS:
        if tab in wb.sheetnames:
            for k, e in doc_ds(wb[tab]).items(): ds.setdefault(k, e)
    if len(bang) < 50: raise SystemExit(f'Bảng tầng đọc ra quá ít căn ({len(bang)}) – giữ nguyên quỹ cũ')
    co, chk, ban = {}, {}, {}
    for ma in sorted(set(bang) | set(ds)):
        toa, f, u = ma.split('-')
        t = ts(toa, f, u); x = ds.get(ma, {})
        e = {'tang': f}
        if t.get('l'): e['loai'] = t['l']
        dt = x.get('dt') or t.get('tt')
        if dt: e['dt'] = dt
        st, gia = bang.get(ma, ('check', None))
        if x.get('vay'): e['gia'] = x['vay']
        elif gia: e['gia'] = gia
        for k, kk in (('cv', 'gia_cv'), ('tttd', 'tttd'), ('tts', 'tts'), ('vay', 'vay')):
            if x.get(k): e[kk] = x[k]
        e['src'] = [NGUON]
        {'con': co, 'ban': ban, 'check': chk}[st][ma] = e
    old = {}
    if os.path.exists(OUT):
        try: old = json.load(open(OUT, encoding='utf-8'))
        except ValueError: pass
    for k in ('available', 'check'):                      # mất khỏi bảng hàng = đã bán
        for m, e in (old.get(k) or {}).items():
            if m not in co and m not in chk and m not in ban: ban[m] = e
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    s = lambda d: dict(sorted(d.items()))
    out = {'ver': 1, 'updated': now.strftime('%H:%M %d/%m/%Y'), 'available': s(co), 'check': s(chk), 'sold': s(ban)}
    same = all(old.get(k) == out[k] for k in ('available', 'check', 'sold'))
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(('KHÔNG ĐỔI' if same else 'THAY ĐỔI') + f': còn {len(co)} căn, check {len(chk)}, đã bán {len(ban)}')


if __name__ == '__main__':
    main()
