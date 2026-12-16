"""Đọc bảng hàng các đại lý của Lumière Essence Peak (tools/nguon-essence-peak.json) cho auto_sync_essence_peak.py.

Mỗi nguồn ra: dong = [mã, trạng thái, {giá}], luoi = các căn đang có giá trên bảng tầng, thuan = giá chưa VAT từng căn (để kiểm giá).
Trạng thái: con (chính sách trong THANG tháng gần nhất) · check (đại lý ghi check admin, hoặc không ghi chính sách) · cu (chính sách đã cũ) · ban (bôi đỏ). Dòng ẩn, tab ẩn = đã rút.
Nguồn mà nội dung quỹ Essence Peak không đổi quá CU_NGAY ngày thì bỏ hẳn."""
import datetime, hashlib, io, json, os, re, sys, unicodedata, urllib.request
from nguon_cu import CU_NGAY

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-essence-peak.json'), encoding='utf-8'))['nguon']
CACHE = os.path.join(ROOT, 'tools', 'bien-dong-trang-thai', 'essence-peak-nguon.json')
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
THANG = 4
NAY = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
MA = re.compile(r'^(Y[23])[-. ]?(\d{2})[-. ]?(\d{2}A?)\W*$')
N = lambda s: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', '' if s is None else str(s))).strip()
HDR = [('tho', r'(chưa|thuần).*|trước vat'), ('tts', r'\btts\b|thanh toán sớm'), ('tttd', r'tttđ|tttd|\bttc\b|tiến độ|giá t[đd]c?\b'), ('vay', r'\bvay\b|vvnh'),
       ('gia', r'(gồm|sau|full|có) ?vat|giá full'), ('cs', r'csbh|chính sách'), ('tt', r'tình trạng|ghi chú|check ad|^note')]
KHOANG = {'tttd': (.84, 1.02), 'tts': (.74, .95), 'vay': (.93, 1.05)}      # so với giá gồm VAT và KPBT


def ma(v):
    m = MA.match(N(v).upper()); return f'{m[1]}-{m[2]}-{m[3]}' if m else None


def tien(v):
    if v is None or isinstance(v, (datetime.date, datetime.datetime, bool)): return None
    if isinstance(v, (int, float)): x = float(v)
    else:
        s = re.sub(r'[^\d.,]', '', str(v))
        if not s: return None
        if re.fullmatch(r'\d{1,3}([.,]\d{3})+', s): x = float(re.sub(r'[.,]', '', s))
        else:
            try: x = float(s.replace(',', '.'))
            except ValueError: return None
    if x < 100: x *= 1e9
    elif x < 1e5: x *= 1e6
    return int(round(x)) if 3e9 <= x <= 6e10 else None


def han(v):
    """Tháng cuối chính sách còn hiệu lực -> (năm, tháng) hoặc None."""
    if isinstance(v, (datetime.date, datetime.datetime)): return (v.year, v.month)
    t = N(v).lower(); ds = [(int(y), int(m)) for m, y in re.findall(r'(\d{1,2})\s*[./-]\s*(20\d\d)', t) if 1 <= int(m) <= 12]
    ds = [x for x in ds if x[0] <= NAY.year + 1]
    if ds: return min(ds, key=lambda x: abs((NAY.year - x[0]) * 12 + NAY.month - x[1])) if len(ds) > 1 and max(ds)[0] > NAY.year else max(ds)
    m = re.search(r'tháng\s*(\d{1,2})', t)
    if m and 1 <= int(m[1]) <= 12: return (NAY.year if int(m[1]) <= NAY.month else NAY.year - 1, int(m[1]))
    return None


def do(c):
    f = c.fill
    if f and f.fill_type == 'solid' and f.fgColor.type == 'rgb' and isinstance(f.fgColor.rgb, str):
        r, g, b = (int(f.fgColor.rgb[i:i + 2], 16) for i in (2, 4, 6)); return r > 170 and g < 90 and b < 90
    return False


def doc_dq(ws):
    if ws.sheet_state != 'visible': return []
    out, cot, gan = [], {}, None
    for row in ws.iter_rows(max_row=400, max_col=40):
        low = [N(c.value).lower() for c in row]
        if not any(low): continue
        if any(re.match(r'm[ãa] căn', t) for t in low):
            cot = {}
            for i, t in enumerate(low):
                for k, p in HDR:
                    if t and 'đơn giá' not in t and re.search(p, t): cot.setdefault(k, []).append(i); break
            continue
        o = next((c for c in row if ma(c.value)), None)
        if o is None or not cot: continue
        lay = lambda k, fn: next((x for i in cot.get(k, []) if i < len(row) and (x := fn(row[i].value))), None)
        q = {k: t for k in ('gia', 'tttd', 'tts', 'vay') if (t := lay(k, tien))}; tho = lay('tho', tien)
        if 'gia' in q and ('vay' in q and q['vay'] / q['gia'] > 1.07 or tho and not 1.08 <= q['gia'] / tho <= 1.14): q.pop('gia')     # cột "giá full" thực ra chưa gồm VAT
        if 'gia' in q:
            for k, (a, b) in KHOANG.items():
                if k in q and not a <= q[k] / q['gia'] <= b: q.pop(k)
        h = lay('cs', han); tt = ' '.join(N(row[i].value).lower() for i in cot.get('tt', []) if i < len(row)); an = ws.row_dimensions[o.row].hidden
        if do(o) or (o.font and o.font.strike) or 'đã bán' in tt: st = 'ban'
        elif an or re.search(r'thu hồi|trả cđt', tt): continue
        elif h and (NAY.year - h[0]) * 12 + NAY.month - h[1] > THANG: st = 'cu'
        elif not h or re.search(r'check|lock', tt): st = 'check'
        else: st = 'con'
        if h and len(q) > ('gia' in q): q['cs'] = f'{h[1]:02d}/{h[0]}'
        out.append([ma(o.value), st, q, tho])
    return out


def doc_luoi(ws, toa):
    """Bảng tầng: các căn đang ghi giá ở dòng không ẩn, ô không đỏ, không vàng (check)."""
    ma2 = lambda v: (m := re.fullmatch(r'(\d{1,2})(?:\.0)?(A?)', N(v).strip('- '))) and m[1].zfill(2) + m[2]
    out, hd = {}, {}
    if ws.sheet_state != 'visible': return out
    for row in ws.iter_rows(max_row=130, max_col=24):
        v = [ma2(c.value) for c in row]
        if N(row[0].value) and not v[0] and sum(1 for x in v if x) >= 12: hd = {i: x for i, x in enumerate(v) if x and i}; continue
        if not v[0] or not hd or ws.row_dimensions[row[0].row].hidden: continue
        for i, c in hd.items():
            g = tien(re.sub(r'[-.]+$', '', N(row[i].value)))
            if g and not do(row[i]) and str(row[i].fill.fgColor.rgb) != 'FFFFFF00': out[f'{toa}-{int(v[0]):02d}-{c}'] = g
    return out


def doc_thuan(ws):
    """Cột "Giá chưa VAT" theo đúng tiêu đề, chỉ nhận số ghi đủ đồng."""
    out, cot = {}, None
    for row in ws.iter_rows(max_row=2100, max_col=20, values_only=True):
        if cot is None:
            cot = next((i for i, v in enumerate(row) if re.search(r'giá.*chưa.*vat', N(v).lower())), None); continue
        m = next((ma(v) for v in row if ma(v)), None); v = row[cot]
        x = float(v) if isinstance(v, (int, float)) else float(re.sub(r'\D', '', str(v)) or 0) if v and re.fullmatch(r'[\d.,\s]+', str(v)) else 0
        if m and 3e9 < x < 6e10: out.setdefault(m, x)
    return out


def tai(fid, local):
    if local:
        p = os.path.join(local, fid + '.xlsx'); return open(p, 'rb').read() if os.path.exists(p) else None
    for u in (f'https://docs.google.com/spreadsheets/d/{fid}/export?format=xlsx', f'https://drive.google.com/uc?export=download&id={fid}'):
        try:
            d = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120).read()
            if d[:2] == b'PK': return d
        except Exception as e: print('  lỗi tải', u.split('/')[2], e, file=sys.stderr)
    return None


def doc(local=None):
    import openpyxl
    cache = json.load(open(CACHE, encoding='utf-8')) if os.path.exists(CACHE) else {}; ra = {}
    cache = {k: v for k, v in cache.items() if k in {n['ten'] for n in CFG}}
    for n in CFG:
        c = cache.get(n['ten'], {}); loi = None
        try:
            d = tai(n['id'], local)
            if not d: raise RuntimeError('không tải được')
            wb = openpyxl.load_workbook(io.BytesIO(d), data_only=True); T = {N(w.title): w for w in wb.worksheets}
            moi = {'dong': [r for t in n.get('dq', []) if N(t) in T for r in doc_dq(T[N(t)])], 'luoi': {m: g for t, toa in n.get('luoi', {}).items() if N(t) in T for m, g in doc_luoi(T[N(t)], toa).items()}, 'luoi_vat': n.get('luoi_vat', 0)}
            if not any(N(t) in T for t in n.get('dq', [])): raise RuntimeError('không thấy tab ' + ', '.join(n['dq']))
            h = hashlib.sha1(json.dumps(moi, sort_keys=True).encode()).hexdigest()[:12]
            c = {'doi': c.get('doi', n['doi']) if c.get('h') in (None, h) else NAY.strftime('%Y-%m-%d'), 'h': h, **moi, 'thuan': {k: v for t in n.get('gia', []) if N(t) in T for k, v in doc_thuan(T[N(t)]).items()}}
        except Exception as e: loi = str(e); print('LỖI', n['ten'], e, file=sys.stderr)
        if not c: continue
        cache[n['ten']] = {k: v for k, v in c.items() if k != 'thuan'}
        tuoi = (NAY.date() - datetime.date.fromisoformat(c['doi'])).days
        dem = {s: sum(r[1] == s for r in c['dong']) for s in ('con', 'check', 'cu', 'ban')}
        print(f"{n['ten']:14} đổi {c['doi']} ({tuoi} ngày){' BỎ: quá cũ' if tuoi > CU_NGAY else ''} · {dem} · bảng tầng {len(c['luoi'])}" + (f' · {loi}, dùng lần đọc trước' if loi else ''))
        if tuoi <= CU_NGAY: ra[n['ten']] = {**c, 'chinh': n.get('chinh', 0)}
    return ra, cache


def luu(cache):
    os.makedirs(os.path.dirname(CACHE), exist_ok=True); json.dump(cache, open(CACHE, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
