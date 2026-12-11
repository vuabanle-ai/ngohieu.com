#!/usr/bin/env python3
"""Đọc chi tiết từng căn (giá, diện tích, hướng, link phiếu tính giá) từ tab bảng hàng đại lý Phố Hiến.

Được gọi từ tools/auto_sync_pho_hien.py cho mỗi tab đã nhận (dùng chung workbook đã tải).
Kết quả ghi ra du-an/bang-hang-tong-hop/pho-hien-chi-tiet.csv: mỗi dòng = 1 căn tại 1 đại lý
(đại lý đó chưa bôi đỏ căn này), kèm tình trạng tổng hợp lấy từ quy-hang.json.
Google Sheet "Bảng hàng còn hàng – Happy Home Phố Hiến" đọc file này bằng IMPORTDATA.
"""
import csv, json, os, re

CODE = re.compile(r'^(HK|TC[123]|ĐLTC|DLTC|TP|TV)-0*\d+$')
HDR = re.compile(r'MÃ\s*(CĂN|SP|LÔ|SẢN PHẨM)|^CĂN$|^MÃ$')
URL = re.compile(r'https?://\S+')


def norm_code(t):
    t = t.strip().upper().replace('DLTC', 'ĐLTC')
    return re.sub(r'-0*(\d+)$', lambda m: '-%02d' % int(m.group(1)), t)


def num(v):
    """Số từ ô Excel hoặc chuỗi kiểu Việt ('7.566', '70,1', '7.474.000.000')."""
    if isinstance(v, bool) or v is None: return None
    if isinstance(v, (int, float)): return float(v)
    s = re.sub(r'[^\d.,]', '', str(v))
    if not s or not re.search(r'\d', s): return None
    if ',' in s and '.' in s:
        s = s.replace('.', '').replace(',', '.') if s.rfind(',') > s.rfind('.') else s.replace(',', '')
    elif ',' in s:
        s = s.replace(',', '') if re.fullmatch(r'\d{1,3}(,\d{3})+', s) else s.replace(',', '.')
    elif re.fullmatch(r'\d{1,3}(\.\d{3})+', s):
        s = s.replace('.', '')
    try: return float(s)
    except ValueError: return None


def money(v):
    """Quy về đồng: <1.000 hiểu là tỷ, <1.000.000 hiểu là triệu."""
    x = num(v)
    if not x or x <= 0: return None
    if x < 1000: x *= 1e9
    elif x < 1e6: x *= 1e6
    return int(round(x)) if x >= 5e8 else None          # dưới 500 triệu: không phải tổng giá căn


def red(c):
    try:
        f = c.fill
        if f is None or f.fill_type != 'solid': return False
        v = f.fgColor
        if v.type == 'rgb' and v.rgb and len(v.rgb) == 8:
            r, g, b = (int(v.rgb[i:i + 2], 16) / 255 for i in (2, 4, 6))
            return r > .55 and g < .45 and b < .45
    except Exception: pass
    return False


def link(c):
    try:
        if c.hyperlink is not None and c.hyperlink.target and c.hyperlink.target.startswith('http'):
            return c.hyperlink.target
    except Exception: pass
    v = c.value
    if isinstance(v, str):
        m = re.search(r'HYPERLINK\(\s*"([^"]+)"', v, re.I) or URL.search(v)
        if m: return m.group(1) if m.lastindex else m.group(0)
    return ''


def headers(rows):
    """Tìm dòng tiêu đề (có 'Mã căn') trong 20 dòng đầu, ghép thêm dòng tiêu đề phụ ngay dưới nếu có."""
    for i, row in enumerate(rows[:20]):
        txt = [str(c.value).strip().upper() if c.value is not None else '' for c in row]
        if any(HDR.search(t) for t in txt):
            h = list(txt)
            if i + 1 < len(rows):
                nxt = [str(c.value).strip().upper() if c.value is not None else '' for c in rows[i + 1]]
                if not any(CODE.match(t) for t in nxt) and any(nxt):
                    last = ''
                    for j in range(len(h)):                      # ô gộp: tiêu đề cha kéo sang phải
                        last = h[j] or (last if j < len(nxt) and nxt[j] else '')
                        if j < len(nxt) and nxt[j]: h[j] = (last + ' ' + nxt[j]).strip()
                    return i + 2, h
            return i + 1, h
    return None, []


def kind(h):
    h = re.sub(r'\s+', ' ', h)
    if not h: return None
    if re.search(r'PTG|PHIẾU|PHIEU|CHỈ CĂN|LINK', h): return 'ptg'
    if re.search(r'GIÁ|TỔNG TIỀN|TỔNG GT|GTHĐ|GIÁ TRỊ', h) or re.match(r'(TTS|TTTĐ|TTC|VAY \d+)', h):
        if re.search(r'ĐƠN GIÁ|/M2|/M²|CHIẾT KHẤU|\bCK\b|CỌC|ĐỢT', h): return None
        return 'gia'
    if re.search(r'LOẠI', h): return 'loai'
    if re.search(r'TCBG|BÀN GIAO', h): return 'tcbg'
    if re.search(r'XÂY DỰNG|DTXD|\bXD\b|DTSD|SÀN', h): return 'dtxd'
    if re.search(r'DT|DIỆN TÍCH', h): return 'dt'
    if re.search(r'HƯỚNG', h): return 'huong'
    if re.search(r'PHÂN KHU|KHU', h): return 'khu'
    return None


def extract(ws, src):
    """Trả về list dict cho mọi căn trong tab: code, src, sold(bôi ở đại lý này), các trường chi tiết."""
    rows = list(ws.iter_rows())
    start, h = headers(rows)
    kinds = [kind(x) for x in h]
    out = []
    for row in rows[(start or 0):]:
        code_cell = next((c for c in row if isinstance(c.value, str) and CODE.match(c.value.strip().upper())), None)
        if code_cell is None: continue
        rtxt = ' '.join(str(c.value) for c in row if c.value is not None).upper()
        d = {'code': norm_code(code_cell.value), 'src': src, 'gia': [], 'ptg': '',
             'sold': red(code_cell) or bool(code_cell.font and code_cell.font.strike)
                     or bool(re.search(r'ĐÃ\s*(BÁN|CỌC)|\bSOLD\b', rtxt))}
        for j, c in enumerate(row):
            k = kinds[j] if j < len(kinds) else None
            lk = link(c)
            if lk and (k == 'ptg' or not d['ptg']): d['ptg'] = lk
            if c is code_cell or c.value is None or k in (None, 'ptg'): continue
            if k == 'gia':
                m = money(c.value)
                if m: d['gia'].append((re.sub(r'\s+', ' ', h[j]).strip().capitalize(), m))
            elif k in ('dt', 'dtxd'):
                x = num(c.value)
                if x and 10 <= x <= 5000 and k not in d: d[k] = round(x, 1)
            elif k not in d:
                v = str(c.value).strip()
                if v and v.upper() != d['code']: d[k] = v
        out.append(d)
    import sys
    print(f'    chi tiết {src}: {len(out)} dòng, có giá {sum(1 for d in out if d["gia"])}, có PTG {sum(1 for d in out if d["ptg"])}; tiêu đề: {[x for x in h if x][:16]}', file=sys.stderr)
    return out


def pick_prices(gia):
    """Chọn giá chuẩn, giá thanh toán sớm, giá vay; các giá khác gom vào 1 ô."""
    std = tts = vay = None; khac = []
    for name, v in gia:
        u = name.upper()
        if tts is None and re.search(r'TTS|SỚM|TT NHANH|THANH TOÁN NHANH|1 LẦN|TTN', u): tts = v
        elif vay is None and re.search(r'VAY|HTLS|ÂN HẠN', u): vay = v
        elif std is None: std = v
        else: khac.append(f'{name}: {v:,.0f}'.replace(',', '.'))
    return std, tts, vay, '; '.join(khac)


def write_csv(root, details, quy_path):
    q = json.load(open(quy_path, encoding='utf-8'))
    status = {c: 'Còn hàng' for c in q.get('available', {})}
    status.update({c: 'Check hàng' for c in q.get('check', {})})
    for c in q.get('sold', {}): status.setdefault(c, 'Đã bán')
    old_price = q.get('price', {})
    seen, rows = set(), []
    for d in details:
        if d['sold']: continue
        key = (d['code'], d['src'])
        if key in seen: continue
        seen.add(key)
        std, tts, vay, khac = pick_prices(d['gia'])
        rows.append([d['code'], status.get(d['code'], ''), d['src'].replace(':dq', ''),
                     'Độc quyền' if d['src'].endswith(':dq') else '',
                     d.get('loai', ''), d.get('tcbg', ''), d.get('dt', ''), d.get('dtxd', ''), d.get('huong', ''),
                     std or '', tts or '', vay or '', khac, d['ptg']])
    have = {r[0] for r in rows}
    for c, st in status.items():                      # căn còn hàng nhưng chưa đọc được dòng chi tiết
        if c not in have and st != 'Đã bán':
            p = old_price.get(c, {})
            rows.append([c, st, ', '.join(q.get('available', {}).get(c, [])), '', '', '', p.get('dt', ''), p.get('x', ''),
                         '', p.get('tot', ''), '', '', '', ''])
    key = lambda r: (re.sub(r'-\d+$', '', r[0]), int(re.search(r'\d+$', r[0]).group()), r[2])
    rows.sort(key=key)
    path = os.path.join(root, 'du-an', 'bang-hang-tong-hop', 'pho-hien-chi-tiet.csv')
    with open(path, 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f)
        w.writerow(['Mã căn', 'Tình trạng', 'Đại lý', 'Quỹ', 'Loại hình', 'TCBG', 'DT đất (m²)', 'DTXD (m²)', 'Hướng',
                    'Giá chuẩn (đ)', 'Giá TT sớm (đ)', 'Giá vay (đ)', 'Giá khác', 'Phiếu tính giá'])
        w.writerows(rows)
    return path, len(rows), sum(1 for r in rows if r[13]), sum(1 for r in rows if r[9])


def write_unit_csv(root, details, quy_path):
    """Mỗi căn 1 dòng, không ghi tên đại lý: giá thấp nhất mỗi loại giữa các đại lý, 1 link phiếu tính giá."""
    import statistics
    q = json.load(open(quy_path, encoding='utf-8'))
    status = {c: 'Còn hàng' for c in q.get('available', {})}
    status.update({c: 'Check hàng' for c in q.get('check', {})})
    old_price = q.get('price', {})
    try: bd = json.load(open(os.path.join(os.path.dirname(quy_path), 'bien-dong.json'), encoding='utf-8'))
    except Exception: bd = {}
    days = [bd] + (bd.get('lich_su') or [])[:1]                 # hôm nay + hôm qua
    moi = {c for d in days for c in (d.get('moi') or {})}
    vua_ban = {}
    for d in reversed(days): vua_ban.update(d.get('da_ban') or {})
    vua_ban = {c: v for c, v in vua_ban.items() if c in q.get('sold', {}) and c not in status}
    for c in vua_ban: status[c] = 'Đã bán'
    by = {}
    for d in details:
        if d['code'] not in status: continue
        if d['sold'] and d['code'] not in vua_ban: continue
        by.setdefault(d['code'], []).append(d)
    rows = []
    for c, st in status.items():
        ds = by.get(c, [])
        info = lambda k: next((d[k] for d in ds if d.get(k)), '')
        vals = [d.get(k, '') for d in ds for k in ('loai', 'tcbg') if d.get(k)]
        TC = re.compile(r'THÔ|HOÀN THIỆN|HT|BÀN GIAO', re.I)
        loai = next((v for v in vals if not TC.search(v) and len(v) < 30), '')
        loai = {'LK': 'Liền kề', 'SH': 'Shophouse', 'BT': 'Biệt thự', 'SL': 'Song lập', 'ĐL': 'Đơn lập'}.get(loai.upper(), loai)
        tcbg = next((v for v in vals if TC.search(v) and len(v) < 30), '')
        prices = [pick_prices(d['gia']) for d in ds]
        def low(i):
            v = [p[i] for p in prices if p[i]]
            if not v: return ''
            m = statistics.median(v)
            v = [x for x in v if x >= .6 * m]                      # bỏ số nhập nhầm cột (quá thấp)
            return min(v) if v else ''
        std = low(0) or old_price.get(c, {}).get('tot', '') or vua_ban.get(c, {}).get('gia', '')
        ptg = next((d['ptg'] for d in ds if d['ptg'] and ('drive.google' in d['ptg'] or 'docs.google' in d['ptg'])), '') \
              or info('ptg')
        rows.append([c, st, loai, tcbg, info('dt') or old_price.get(c, {}).get('dt', ''),
                     info('dtxd') or old_price.get(c, {}).get('x', ''), info('huong'), std, low(1), low(2), ptg,
                     'Vừa bán' if c in vua_ban else 'Mới' if c in moi else ''])
    rows.sort(key=lambda r: (re.sub(r'-\d+$', '', r[0]), int(re.search(r'\d+$', r[0]).group())))
    path = os.path.join(root, 'du-an', 'bang-hang-tong-hop', 'pho-hien-con-hang.csv')
    with open(path, 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f)
        w.writerow(['Mã căn', 'Tình trạng', 'Loại hình', 'TCBG', 'DT đất (m²)', 'DTXD (m²)', 'Hướng',
                    'Giá gồm VAT + KPBT (đ)', 'Giá TT sớm (đ)', 'Giá vay (đ)', 'Phiếu tính giá', 'Biến động'])
        w.writerows(rows)
    return path, len(rows), sum(1 for r in rows if r[10]), sum(1 for r in rows if r[7])


if __name__ == '__main__':          # chạy lại sau tools/bien_dong.py để cờ Mới / Vừa bán khớp ngay lần cập nhật này
    import sys
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    cache = os.path.join(root, 'tools', '.chi-tiet-cache.json')
    if os.path.exists(cache):
        print(write_unit_csv(root, json.load(open(cache, encoding='utf-8')),
                             os.path.join(root, 'du-an', 'Happy-Home-Pho-Hien', 'quy-hang.json')), file=sys.stderr)
