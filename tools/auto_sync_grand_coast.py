#!/usr/bin/env python3
"""Tự cập nhật quỹ căn sa bàn Masteri Grand Coast từ bảng hàng các đại lý (tab MGC của sheet CHECK ĐL HUONG).

Nguồn khai ở tools/nguon-grand-coast.json. Ghi du-an/Masteri-Grand-Coast/quy-hang.json:
  available = còn hàng, check = cần hỏi lại (ô vàng, ghi "check admin", "lock"), sold = bôi đỏ / ghi đã bán.
  gia = giá thanh toán theo tiến độ, tts = thanh toán sớm, vay = có vay ngân hàng (đều gồm VAT, KPBT tạm tính), cv = giá chưa VAT, KPBT,
  cs = chính sách bán hàng mà đại lý dùng để tính giá.
Quy tắc:
  - Bảng hàng KHÔNG đổi nội dung quá cu_ngay ngày thì bỏ hẳn (anh Hiếu yêu cầu); đổi lại thì tự lấy lại. Ngày đổi nhớ ở STATE.
  - Tab ẩn, dòng ẩn = đại lý đã rút: bỏ qua, trừ dòng đỏ / ghi đã bán vẫn tính là đã bán.
  - Đại lý này báo đã bán mà đại lý khác còn rao: để check.
  - Mã căn phải có trong mat-bang.json; giá ngoài khoảng hợp lý trên m² thì bỏ giá.
  - Không tải được một nguồn thì dùng lần đọc trước của nguồn đó (cũng hết hạn sau cu_ngay ngày).
Dùng: python3 tools/auto_sync_grand_coast.py [thư_mục_thử chứa <id>.xlsx]
"""
import collections, datetime as dt, hashlib, html, io, json, os, re, sys, unicodedata, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DA = os.path.join(ROOT, 'du-an', 'Masteri-Grand-Coast')
OUT, CFG = os.path.join(DA, 'quy-hang.json'), os.path.join(ROOT, 'tools', 'nguon-grand-coast.json')
STATE = os.path.join(ROOT, 'tools', 'bien-dong-trang-thai', 'grand-coast-nguon.json')
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
KHOANG = (4e7, 1.4e8)          # đồng/m² thông thủy
MA = re.compile(r'^C5(L[1-4]|Z[1-3])-?(\d{1,2})-?(\d{1,2}A?)$')
N = lambda s: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', str('' if s is None else s))).strip()


def doc_mat_bang():
    mb, can = json.load(open(os.path.join(DA, 'mat-bang.json'), encoding='utf-8')), {}
    for k, t in mb.items():
        if not isinstance(t, dict) or 'nhom' not in t: continue
        for n in t['nhom']:
            for f in n['t']:
                for u in n['o']:
                    if u.get('c'): can[f'{k}-{f}-{u["c"]}'] = {'loai': u['l'], 'dt': u['tt'], 'tong': u['tt'] + (u.get('tt2') or 0)}
    return can


def ma_can(v):
    m = MA.match(re.sub(r'[\s._]+', '', N(v)).upper().replace('–', '-'))
    return f'{m[1]}-{m[2].zfill(2)}-{m[3].zfill(3 if m[3].endswith("A") else 2)}' if m else None


def tien(v, dien_tich):
    if isinstance(v, (dt.datetime, dt.date)) or v is None: return None
    if isinstance(v, (int, float)): x = float(v)
    else:
        s = re.sub(r'\s', '', str(v))
        if not re.fullmatch(r'[\d.,]+', s): return None
        x = float(re.sub(r'\D', '', s)) if len(re.sub(r'\D', '', s)) > 4 or re.fullmatch(r'\d[.,]\d{3}', s) else float(s.replace(',', '.'))
    for k in (1, 1e6, 1e9):
        if KHOANG[0] <= x * k / dien_tich <= KHOANG[1]: return int(round(x * k))
    return None


def chinh_sach(v, nay):
    if isinstance(v, (dt.datetime, dt.date)): return f'tháng {v.month}/{v.year}' if v.year <= nay.year + 1 else None
    s = re.sub(r'^(CSBH)?\s*(tháng|T)?\s*', '', N(v), flags=re.I).replace('.', '/')
    if m := re.fullmatch(r'0?(\d{1,2})/(20\d\d)', s): return f'tháng {int(m[1])}/{m[2]}' if (int(m[2]), int(m[1])) <= (nay.year, nay.month) else None
    if (m := re.fullmatch(r'\d{1,2}', s)) and 1 <= int(s) <= 12: return f'tháng {int(s)}/{nay.year if int(s) <= nay.month else nay.year - 1}'
    if m := re.fullmatch(r'(\d{1,2})(?:/(\d{1,2}))? ?- ?(\d{1,2})/(\d{1,2})/(\d{2,4})', s):
        return f'{int(m[1]):02d}/{int(m[2] or m[4]):02d} đến {int(m[3]):02d}/{int(m[4]):02d}/{m[5] if len(m[5]) == 4 else "20" + m[5]}'
    return None


def cot(hang):
    """Dòng tiêu đề -> cột. None nếu không phải tiêu đề bảng căn."""
    h = [N(c).lower().replace('thuỷ', 'thủy') for c in hang]
    ma = next((i for i, t in enumerate(h) if 'mã căn' in t), None)
    if ma is None or any(ma_can(x) for x in hang): return None      # dòng căn có bảng thống kê phụ bên cạnh thì không phải tiêu đề
    c = {'ma': ma, 'tttd': None, 'tts': None, 'vay': [], 'cv': None, 'cs': None}
    for i, t in enumerate(h):
        if not t or 'đơn giá' in t or i == ma: continue
        if 'csbh' in t: k = 'cs'
        elif re.search(r'\btts\b|thanh toán sớm', t): k = 'tts'
        elif re.search(r'tttđ|tttd|\bttc\b|tđc|tiến độ|giá tđ', t): k = 'tttd'
        elif re.search(r'\bvay\b|htls|vvnh', t): c['vay'].append(i); continue
        elif re.search(r'chưa|trước vat|giá thuần|giá ny', t) and re.search(r'giá', t): k = 'cv'
        else: continue
        if c[k] is None: c[k] = i
    return c if c['tttd'] is not None or c['tts'] is not None or c['cv'] is not None else None


def mau(o):
    f = o.fill
    if not f or not f.fill_type or f.fgColor.type != 'rgb' or not isinstance(f.fgColor.rgb, str): return ''
    r, g, b = (int(f.fgColor.rgb[-6:][i:i + 2], 16) for i in (0, 2, 4))
    return 'do' if r > 200 and g < 70 and b < 70 else 'vang' if r > 235 and g > 235 and b < 90 else ''


def dong_xlsx(ws):
    for row in ws.iter_rows(): yield [o.value for o in row], bool(ws.row_dimensions[row[0].row].hidden), (lambda i, row=row: mau(row[i]))


def dong_html(t):
    """Trang xem công khai (chủ sheet tắt tải xuống): không có dòng ẩn."""
    from auto_sync_parkland import bang
    MAU = {'#ff0000': 'do', '#ffff00': 'vang'}
    for row in bang(t): yield [o[0] or None for o in row], False, (lambda i, row=row: MAU.get(row[i][1], ''))


def doc_tab(ten, cac_dong, kieu, can, nay):
    c, het, ra = None, False, []
    for v, an, mau_o in cac_dong:
        if (m := cot(v)): c = m; continue
        chu = ' | '.join(N(x) for x in v if isinstance(x, str)).lower()
        if re.search(r'tài khoản nhận|nhận đặt cọc|nhận cọc|tên tài khoản|chủ tk|\bstk\b', chu): het = True
        if not c or c['ma'] >= len(v) or not (ma := ma_can(v[c['ma']])): continue
        if ma not in can: print('   mã lạ', ten, v[c['ma']], file=sys.stderr); continue
        m = mau_o(c['ma'])
        tt = 'ban' if m == 'do' or 'đã bán' in chu else 'check' if m == 'vang' or kieu == 'check' or re.search(r'check ad|\block|tạm khóa|tạm khoá', chu) else 'con'
        if tt != 'ban' and (an or het or 'giá cũ' in chu): continue
        o, d = {'ma': ma, 'tt': tt}, can[ma]['tong']
        for k in ('tttd', 'tts', 'cv'):
            if c[k] is not None and (g := tien(v[c[k]], d)): o[k] = g
        if g := next((g for i in c['vay'] if (g := tien(v[i], d))), None): o['vay'] = g
        if c['cs'] is not None and (s := chinh_sach(v[c['cs']], nay)): o['cs'] = s
        ra.append(o)
    if c is None: raise RuntimeError(f'tab {ten}: không thấy cột mã căn')
    return ra


def doc_web(t, can):
    """Trang bảng hàng dạng web: mỗi <tr> có mã căn và 4 giá tỷ đồng (gồm VAT, TTS, TTTĐ, vay)."""
    ra = {}
    for tr in re.split(r'<tr\b', t)[1:]:
        o = [N(html.unescape(re.sub(r'<[^>]+>', ' ', x))) for x in re.findall(r'<td\b[^>]*>([\s\S]*?)</td>', tr.split('</tr>')[0])]
        ma = next((m for x in o if (m := ma_can((x.split() or [''])[0]))), None)
        if ma not in can: continue
        g = [tien(x.split()[0], can[ma]['tong']) for x in o if re.match(r'\d{1,2}[.,]\d{1,3}(\s|$)', x)]
        g = [x for x in g if x]
        if len(g) == 4: ra[ma] = {'ma': ma, 'tt': 'check' if re.search('cần kiểm tra|đã khóa', ' '.join(o).lower()) else 'con', 'tts': g[1], 'tttd': g[2], 'vay': g[3]}
    if not ra: raise RuntimeError('không đọc được dòng căn nào')
    return list(ra.values())


def tai(n, local):
    if local:
        p = os.path.join(local, n.get('id', 'x') + '.xlsx')
        if not os.path.exists(p): raise RuntimeError('không có tệp thử')
        return open(p, 'rb').read()
    loi = None
    for u in ([n['url']] if 'url' in n else [f'https://docs.google.com/spreadsheets/d/{n["id"]}/export?format=xlsx', f'https://drive.google.com/uc?export=download&id={n["id"]}']):
        try:
            d = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120).read()
            if 'url' in n or d[:2] == b'PK': return d
            loi = 'cần quyền xem'
        except Exception as e: loi = e
    raise RuntimeError(f'không tải được ({loi})')


def doc_xem(n, can, nay):
    lay = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read().decode('utf-8', 'ignore')
    goc = f'https://docs.google.com/spreadsheets/d/{n["id"]}/htmlview'; t, ra, thay = lay(goc), [], 0
    for ten, gid in re.findall(r'items\.push\(\{name: "((?:[^"\\]|\\.)*)".*?gid: "(\d+)"', t):
        k = n['tabs'].get(N(json.loads('"' + re.sub(r'\\x([0-9a-fA-F]{2})', r'\\u00\1', ten).replace("\\'", "'").replace('\\/', '/') + '"')))
        if k: thay += 1; ra += doc_tab(ten, dong_html(lay(f'{goc}/sheet?headers=false&gid={gid}')), k, can, nay)
    if not thay: raise RuntimeError('trang xem không có tab: ' + ', '.join(n['tabs']))
    return ra


def doc(n, local, can, nay):
    try: d = tai(n, local)
    except RuntimeError:
        if local or 'url' in n: raise
        return doc_xem(n, can, nay)
    if 'url' in n: return doc_web(d.decode('utf-8', 'ignore'), can)
    import openpyxl
    wb, ra, thay = openpyxl.load_workbook(io.BytesIO(d), data_only=True), [], 0
    for ws in wb.worksheets:
        k = n['tabs'].get(N(ws.title))
        if not k: continue
        thay += 1
        if ws.sheet_state == 'visible': ra += doc_tab(N(ws.title), dong_xlsx(ws), k, can, nay)
    if not thay: raise RuntimeError('không thấy tab: ' + ', '.join(n['tabs']))
    return ra


def main():
    local = sys.argv[1] if len(sys.argv) > 1 else None
    cfg, can = json.load(open(CFG, encoding='utf-8')), doc_mat_bang()
    nay = dt.datetime.now(dt.timezone(dt.timedelta(hours=7))); hom_nay = nay.date()
    st = json.load(open(STATE, encoding='utf-8')) if os.path.exists(STATE) else {}
    theo, doc_duoc = collections.defaultdict(list), 0
    for n in cfg['nguon']:
        ten, s = n['ten'], st.get(n['ten'], {})
        try:
            r = doc(n, local, can, nay); doc_duoc += 1
            h = hashlib.sha1(json.dumps(sorted((o['ma'], o['tt'], o.get('tttd') or 0, o.get('tts') or 0, o.get('cs') or '') for o in r)).encode()).hexdigest()[:12]
            if 'h' not in s: s = {'h': h, 'ngay': s.get('ngay', n['sua'])}
            elif h != s['h']: s = {'h': h, 'ngay': hom_nay.isoformat()}
            s['can'] = r; gc = ''
        except Exception as e: r, gc = s.get('can', []), f' · LỖI {e}, dùng lần đọc trước'
        if s: st[ten] = s
        tuoi = (hom_nay - dt.date.fromisoformat(s['ngay'])).days if s.get('ngay') else None
        dung = tuoi is not None and tuoi <= cfg['cu_ngay']
        dem = collections.Counter(o['tt'] for o in r)
        print(f'{ten}: còn {dem["con"]}, check {dem["check"]}, bán {dem["ban"]} · ' + (f'đổi {s["ngay"]} ({tuoi} ngày)' if s.get('ngay') else 'chưa rõ ngày') + ('' if dung else ' · BỎ') + gc)
        if dung:
            for o in r: theo[o['ma']].append({**o, 'ten': ten, 'ngay': s['ngay']})
    if not doc_duoc: raise SystemExit('Không đọc được nguồn nào, giữ nguyên')
    av, ck, sd = {}, {}, {}
    for ma, ds in theo.items():
        ban, con, hoi = ([o for o in ds if o['tt'] == k] for k in ('ban', 'con', 'check'))
        nguon = lambda x: sorted({o['ten'] for o in x})
        e = {'loai': can[ma]['loai'], 'dt': can[ma]['dt']}
        if ban and not con: sd[ma] = {**e, 'why': 'đại lý bôi đỏ: ' + ', '.join(nguon(ban))}; continue
        o = max(con or hoi, key=lambda o: ('tttd' in o, o['ngay'], o['ten']))   # giá lấy trọn từ một bảng hàng, mới nhất
        e.update({a: o[b] for a, b in (('gia', 'tttd'), ('tts', 'tts'), ('vay', 'vay'), ('cv', 'cv'), ('cs', 'cs')) if o.get(b)}); e['src'] = nguon(con + hoi)
        (av if con and not ban else ck)[ma] = e
    x = lambda d: dict(sorted(d.items()))
    out = {'ver': 1, 'updated': nay.strftime('%H:%M %d/%m/%Y'), 'available': x(av), 'check': x(ck), 'sold': x(sd)}
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    json.dump(st, open(STATE, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'{len(av)} còn · {len(ck)} cần kiểm tra · {len(sd)} đã bán')


if __name__ == '__main__': main()
