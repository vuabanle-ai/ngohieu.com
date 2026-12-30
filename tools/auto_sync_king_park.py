#!/usr/bin/env python3
"""Tự cập nhật quỹ hàng sa bàn Vinhomes King Park từ link bảng hàng đại lý (GitHub Actions 5 phút/lần).

Nguồn: tools/nguon-king-park.json (tab "King Park" của CHECK ĐL HUONG) + căn nhập tay tools/nguon-thu-cong/king-park.json.
Mỗi tab: tìm dòng tiêu đề có "MÃ CĂN", đọc từng dòng có mã căn ĐẦY ĐỦ đúng với lots-king-park.json
(mã có thể nằm ở cột mã căn hoặc cột PTG / chỉ căn; "TĐ5-58" = "TD5-58"). Mã giấu số (HT2-0x lẻ, TD6-5x) bỏ qua.
Tình trạng: "đã bán", "đã cọc", ô mã nền đỏ / gạch ngang -> sold; "lock", "check" -> check; còn lại -> available.
Luật như các dự án khác: dòng bị ẩn = đại lý đã rút, không tính còn hàng; ô mã nền vàng đậm = check admin; căn từng còn hàng/check nay
mất khỏi bảng hàng của chính đại lý đó = đã bán (giữ xám); đại lý lỗi tải thì giữ nguyên căn cũ của họ, không lật thành đã bán.
Một đại lý ghi đã bán thì là đã bán, ghi check thì là check, kể cả căn nhập tay.
Giá = cột "gồm VAT, chưa KPBT" / "GIÁ FULL"; số nhỏ hơn 1.000 hiểu là tỷ. Đơn giá ngoài 40 - 400 tr/m² đất thì bỏ giá.
Dùng: python3 tools/auto_sync_king_park.py   (--tu-thu-muc DIR: đọc DIR/<TÊN>.xlsx thay vì tải)
"""
import csv, datetime as dt, io, json, os, re, sys, urllib.request
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DA = os.path.join(ROOT, 'du-an', 'Vinhomes-King-Park')
OUT = os.path.join(DA, 'quy-hang.json')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-king-park.json'), encoding='utf-8'))
TAY = os.path.join(ROOT, 'tools', 'nguon-thu-cong', 'king-park.json')
LOTS = {l[0]: l for l in json.load(open(os.path.join(DA, 'lots-king-park.json')))['lots']}
TS = json.load(open(os.path.join(DA, 'thong-so.json'), encoding='utf-8')) if os.path.exists(os.path.join(DA, 'thong-so.json')) else {}
UA = {'User-Agent': 'Mozilla/5.0 choduan-sync'}
MA = re.compile(r'(?<![A-Z0-9Đ])((?:ĐLTH|DLTH|ĐLTV|DLTV|ĐLLV|DLLV|ĐLDS|DLDS|TĐ|TD|HT|VHO|PQ|LV|CT)\d*-\d{1,3}[A-Z]?)(?![0-9]|[.,]\d|\s*M[²2]|M)')
MA_AN = re.compile(r'(?<![A-Z0-9Đ])((?:ĐLTH|DLTH|ĐLTV|DLTV|ĐLLV|DLLV|ĐLDS|DLDS|TĐ|TD|HT|VHO|PQ|LV|CT)\d*-\d{1,2})[XY]')   # HT3-6X: giấu số cuối
ANH = {'JH', 'VHS', 'SSM', 'DHD', 'ĐẤT VIỆT', 'MICC', 'TAY'}   # tên nguồn của căn từng nhập tay theo ảnh
BIET = {'JH': 'JOYHOMES', 'VHS': 'VHS GROUP', 'SSM': 'SSM GROUP', 'DHD': 'DIAMOND'}   # tên ghi ở căn nhập tay -> tên nguồn có link
VN = dt.timezone(dt.timedelta(hours=7))


def chuan(m):
    m = m.upper().replace('Đ', 'D').strip()
    a, b = m.rsplit('-', 1)
    b2 = re.sub(r'^(\d+)', lambda x: x.group(1).zfill(2), b)
    for k in (f'{a}-{b2}', f'{a}-{b}'):
        if k in LOTS: return k
    return None


def so(v, tien=False):
    """'13.541.856.415' / '8,401,595,356' / '6.694.528.015,00' / '60,00' / '7.103' / số -> float"""
    if v is None: return None
    if isinstance(v, (int, float)):
        x = float(v)
    else:
        s = str(v).strip().replace(' ', '').replace('\xa0', '')
        if not s or '#' in s: return None
        s = re.sub(r'[^\d.,-]', '', s)
        if not re.search(r'\d', s): return None
        if '.' in s and ',' in s:
            dec = '.' if s.rfind('.') > s.rfind(',') else ','
            s = s.replace(',' if dec == '.' else '.', '').replace(dec, '.')
        elif s.count('.') > 1 or s.count(',') > 1:
            s = s.replace('.', '').replace(',', '')
        elif ',' in s:
            s = s.replace(',', '.')                    # một dấu phân cách = dấu thập phân (60,00 / 7.103 tỷ)
        try: x = float(s)
        except ValueError: return None
    if tien and x and x < 1000: x *= 1e9          # ghi theo tỷ (7.103 = 7,103 tỷ)
    return x


def tai(fid):
    for u in (f'https://docs.google.com/spreadsheets/d/{fid}/export?format=xlsx',
              f'https://drive.google.com/uc?export=download&id={fid}'):
        try:
            d = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
            if d[:2] == b'PK': return d
        except Exception as e:
            print('  lỗi tải', u.split('/')[2], e, file=sys.stderr)
    return None


def do_(c):
    try:
        f = c.fill
        if f is None or f.fill_type != 'solid': return False
        v = f.fgColor
        if v.type == 'rgb' and v.rgb and len(v.rgb) == 8:
            r, g, b = (int(v.rgb[i:i + 2], 16) / 255 for i in (2, 4, 6))
            return r > .55 and g < .45 and b < .45
    except Exception: pass
    return False


def vang(c):
    try:
        f = c.fill
        if f is None or f.fill_type != 'solid' or f.fgColor.type != 'rgb': return False
        v = f.fgColor.rgb; a, b, d = (int(v[i:i + 2], 16) for i in (2, 4, 6))
        return a > 235 and b > 225 and d < 90
    except Exception: return False


def cot(head, *mau, tru=()):
    for i, h in enumerate(head):
        H = re.sub(r'\s+', ' ', h.upper())
        if any(re.search(m, H) for m in mau) and not any(re.search(t, H) for t in tru): return i
    return None


def doc_bang(rows, an_ds=None, can_gia=False, mau_phu=True, doan=None):
    """rows: [(dòng ẩn?, [(giá trị, 'do' nền đỏ/gạch | 'vang' | '')])] -> {mã: thông tin}"""
    out = {}; head = None; lech = []; mo_ho = []; phu = {}
    for an, r in rows:
        txt = [('' if v is None else str(v)) for v, _ in r]
        if head is None or re.search(r'M[ÃA] CĂN', ' '.join(txt).upper()) and not any(MA.search(t.upper()) for t in txt):
            if any(re.fullmatch(r'\s*M[ÃA] (CĂN|SẢN PHẨM)\s*', t.upper()) for t in txt):
                head = txt
                C = dict(ma=cot(head, r'^M[ÃA] (CĂN|SẢN PHẨM)$'), tt=cot(head, r'TÌNH TRẠNG', r'TRẠNG THÁI'),
                         gia=cot(head, r'GỒM VAT', r'GIÁ FULL', r'GÍA FULL', r'NIÊM YẾT', tru=(r'CHƯA GỒM VAT', r'CHƯA VAT', r'TRƯỚC VAT', r'TTS', r'TIẾN ĐỘ', r'VAY')),
                         cv=cot(head, r'TRƯỚC VAT', r'CHƯA VAT', r'CHƯA GỒM VAT', tru=(r'GỒM VAT, CHƯA KPBT$',)),
                         dt=cot(head, r'D(IỆN )?T(ÍCH)? ĐẤT'), xd=cot(head, r'D(IỆN )?T(ÍCH)? ?X(ÂY )?D', r'^DTXD'),
                         tc=cot(head, r'BÀN GIAO', r'^TCBG$', r'HÌNH THỨC'), huong=cot(head, r'^HƯỚNG'),
                         note=cot(head, r'GHI CHÚ', r'^NOTE'))
            continue
        if head is None: continue
        ma = None
        for v, mau in ([r[C['ma']]] if C['ma'] is not None and C['ma'] < len(r) else []) + r:
            if v is None: continue
            m = MA.search(str(v).upper())
            if m and (k := chuan(m.group(1))): ma = k; mau_ma = mau if mau_phu else ''; break
        g = lambda k: r[C[k]][0] if C[k] is not None and C[k] < len(r) else None
        if can_gia and C['gia'] is None and C['cv'] is None: continue   # bảng thông số, bảng giá dự kiến: không phải quỹ hàng
        if not ma and doan is not None:            # nguồn ẩn cột mã: giữ cả dòng, bôi cả đoạn căn (gan_doan)
            c = re.sub(r'\s*-\s*', '-', str(g('ma') or '').upper()); m = MA_AN.search(c); gia, dd = so(g('gia'), True), so(g('dt'))
            if gia and 1e3 <= gia < 1e6: gia *= 1e6    # ô ghi theo triệu, chỉ định dạng hiện ra tỷ
            if not m or an or r[C['ma']][1] == 'do' or not gia or not dd or not 40e6 <= gia / dd <= 400e6 or re.search(r'ĐÃ\s*(BÁN|CỌC)|\bSOLD\b|HẾT HÀNG|THU CĂN', ' '.join(txt).upper()): continue
            o = c + ' ' + ' '.join(t.strip().upper() for t in txt if t.strip().upper() in ('LẺ', 'CHẴN'))
            doan.append(dict(ma=m.group(1).replace('Đ', 'D'), dt=dd, dtxd=so(g('xd')), gia=round(gia), tc=str(g('tc') or '').strip(), le=1 if 'LẺ' in o else 0 if 'CHẴN' in o else None,
                             ck=r[C['ma']][1] == 'vang' or bool(re.search(r'LOCK|CHECK|GIỮ', ' '.join(txt).upper()))))
            continue
        if not ma:
            m = MA_AN.search(str(g('ma') or '').upper()) if an_ds is not None and not an else None
            mc = r[C['ma']][1] if m else ''; gia, xd, dd = so(g('gia'), True), so(g('xd')), so(g('dt'))
            if m and mc != 'do' and gia and xd and dd and 40e6 <= gia / dd <= 400e6 and not re.search(r'ĐÃ\s*(BÁN|CỌC)|\bSOLD\b|HẾT HÀNG|THU CĂN', ' '.join(txt).upper()):
                an_ds.append(dict(ma=m.group(1).replace('Đ', 'D'), dt=dd, dtxd=xd, gia=round(gia), tron=bool(so(g('gia')) < 1000)))
            continue
        full = ' '.join(txt).upper()
        tt = (str(g('tt') or '') + ' ' + str(g('note') or '')).upper()
        mc = r[C['ma']][1] if C['ma'] is not None and C['ma'] < len(r) else ''; do_ma = 'do' in (mc, mau_ma)
        if re.search(r'ĐÃ\s*(BÁN|CỌC)|\bSOLD\b|HẾT HÀNG', tt or full) or do_ma: st = 'sold'
        elif an or re.search(r'THU CĂN', full): continue   # dòng ẩn / lọc đi: đại lý đã rút khỏi quỹ
        elif re.search(r'LOCK|CHECK|GIỮ', tt) or 'vang' in (mc, mau_ma): st = 'check'
        else: st = 'available'
        o = {'st': st}
        gia, cv = so(g('gia'), True), so(g('cv'), True)
        dtd = so(g('dt')) or LOTS[ma][4]
        if gia and dtd and not (40e6 <= gia / dtd <= 400e6): gia = None
        if cv and (not gia or not (.85 <= cv / gia <= 1)): cv = None
        if gia: o['gia'] = round(gia)
        if cv: o['chua_vat'] = round(cv)
        if g('tc'): o['tcbg'] = re.sub(r'(?i)giän', 'Giãn', str(g('tc')).strip()).replace('thô', 'Xây thô').replace('Thô', 'Xây thô').replace('Xây Xây', 'Xây')
        if g('huong'): o['huong'] = str(g('huong')).strip()
        x = so(g('xd'))
        if x: o['dtxd'] = x
        # chốt chặn lệch dòng (30/12/2026: có đại lý xoá ô cột mã làm mã nằm cạnh giá, DT của căn khác): DT đất, DT sàn trên dòng phải đúng DT CĐT của mã đó
        d0, x0 = so(g('dt')), float(TS[ma][3].replace(',', '.')) if ma in TS else None
        khac = {k for v, _ in r for z in MA.finditer(str(v or '').upper()) if (k := chuan(z.group(1)))} - {ma}
        if d0 and LOTS[ma][4] and abs(d0 - LOTS[ma][4]) > .6 or x and x0 and abs(x - x0) > 2 and khac:
            lech.append(ma); gc = o.get('gia'); o = {'st': st}
            for k in khac:                          # ô khác cùng dòng ghi mã khác, DT khớp đúng: giá là của căn đó
                if gc and d0 and LOTS[k][4] and abs(d0 - LOTS[k][4]) < .06 and (not x or k not in TS or abs(x - float(TS[k][3].replace(',', '.'))) < .06): phu[k] = gc
        elif not (d0 and x and x0 and abs(x - x0) < .06) and not (d0 and not x0 and {'LV': 'LAM VIÊN', 'PQ': 'PHÚ QUÝ', 'VHO': 'VINH HOA', 'CT': 'CÁT TƯỜNG', 'VH': 'VĂN HIẾN'}.get(LOTS[ma][3], '?') in full): mo_ho.append(ma)
        if ma not in out or out[ma]['st'] == 'sold': out[ma] = o   # căn ghi đã bán ở trên, ghi lại còn hàng ở dưới: lấy dòng sau
    if len(lech) >= 5:                             # cả bảng bị lệch: dòng không kiểm được bằng DT cũng không lấy giá
        for k in mo_ho:
            if k in out: out[k] = {'st': out[k]['st']}
    for k, v in phu.items():
        if k in out and out[k]['st'] != 'sold' and not out[k].get('gia'): out[k]['gia'] = v
    if lech: print('  lệch DT với CĐT, không lấy giá:', len(lech), ' '.join(lech[:60]))
    return out


def doc_xlsx(data, tabs=None, an_ds=None, moi=False, mau_phu=True, cot_an=True, doan=None):
    """cot_an=False (nguồn khai "cot_an": false): đại lý ẩn cột mã đầy đủ thì không đọc cột đó, chỉ dùng mã đầy đủ đang hiện; căn giấu số gom vào `doan` để bôi cả đoạn."""
    wb = openpyxl.load_workbook(io.BytesIO(data), data_only=True)
    kq = {}
    for ws in wb.worksheets:
        if tabs and ws.title.strip() not in [t.strip() for t in tabs]: continue
        if moi and (ws.sheet_state != 'visible' or re.search(r'THÔNG SỐ|DỰ KIẾN|CSBH', ws.title.upper())): continue
        che = set() if cot_an else {i for d in ws.column_dimensions.values() if d.hidden for i in range(d.min, d.max + 1)}
        rows = [(ws.row_dimensions[i].hidden, [(None, '') if c.column in che else (c.value, 'do' if do_(c) or bool(c.font and c.font.strike) else 'vang' if vang(c) else '') for c in row])
                for i, row in enumerate(ws.iter_rows(), ws.min_row)]
        for k, v in doc_bang(rows, an_ds, moi, mau_phu, doan).items(): kq.setdefault(k, v)
    return kq


def ma_bi_an(data, tabs):
    """Mã căn chỉ nằm ở cột ẩn / tab ẩn (không hiện ở đâu cho người xem): để gỡ căn đã lỡ lấy từ đó, không ghi nhầm thành đã bán."""
    wb = openpyxl.load_workbook(io.BytesIO(data), data_only=True); kin, ho = set(), set()
    for ws in wb.worksheets:
        tab_an = ws.sheet_state != 'visible' or bool(tabs) and ws.title.strip() not in [t.strip() for t in tabs]
        che = {i for d in ws.column_dimensions.values() if d.hidden for i in range(d.min, d.max + 1)}
        for row in ws.iter_rows():
            for c in row:
                for m in MA.finditer(str(c.value or '').upper()):
                    if k := chuan(m.group(1)): (kin if tab_an or c.column in che else ho).add(k)
    return kin - ho


def do_link(nguon):
    """Link mới đại lý vừa thêm vào tab King Park của CHECK ĐL HUONG mà chưa khai trong nguon-king-park.json."""
    try:
        u = f"https://docs.google.com/spreadsheets/d/{CFG['check_sheet']}/export?format=csv&gid={CFG['check_gid']}"
        t = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read().decode('utf-8')
        if '<html' in t[:300].lower(): raise ValueError('không phải CSV')
    except Exception as e: print('Dò link mới: không đọc được CHECK ĐL HUONG', e); return []
    co = {n['id'] for n in nguon}; ra = []
    for r in csv.reader(io.StringIO(t)):
        for c in r:
            for i in re.findall(r'/d/([\w-]{25,})', c):
                if i in co: continue
                co.add(i); ten = next((x.strip() for x in r if x.strip() and not x.strip().isdigit() and 'http' not in x), i[:8]).upper()
                ra.append({'ten': ten, 'id': i, 'moi': True}); print('Link mới:', ten, i)
    return ra


def gan_cum(ds, av, sd, cum):
    """Căn giấu số: khớp DT đất + tổng DT sàn với bảng thông số CĐT. ds: [(nguồn, dòng)] -> thêm cụm vào `cum`, trả về căn khớp đúng một lô."""
    f = lambda s: float(str(s).replace(',', '.')); mot = []
    gan = lambda a, b: a and b and abs(a - b) <= .006 * b
    for src, r in ds:
        lo = [k for k, t in TS.items() if re.fullmatch(re.escape(r['ma']) + r'\d', k) and abs(f(t[2]) - r['dt']) < .06 and abs(f(t[3]) - r['dtxd']) < .06 and k not in sd]
        if not lo: print('  giấu số, không khớp lô nào:', src, r['ma'] + 'x', r['dt'], r['dtxd']); continue
        if any(k in av and gan(av[k].get('gia'), r['gia']) for k in lo): continue            # chính là căn đã rõ mã
        lo = [k for k in lo if k not in av]
        if len(lo) == 1: mot.append((lo[0], src, r)); continue
        if not lo: continue
        c = next((c for c in cum if c['ten'].upper() == (r['ma'] + 'X') and abs(f(c['dt']) - r['dt']) < .06 and abs(f(c.get('dtxd') or 0) - r['dtxd']) < .06 and (c.get('sau_ud') or gan(c['gia'], r['gia']))), None)
        if c:
            if c['src'] == src and c.get('tu') : c['n'] = min(c['n'] + 1, len(c['lo']))
            continue
        s = lambda x: f'{x:g}'.replace('.', ',')
        cum.append({'ten': r['ma'] + 'x', 'lo': sorted(lo), 'src': src, 'tcbg': TS[lo[0]][1], 'dt': s(r['dt']), 'dtxd': s(r['dtxd']), 'gia': r['gia'], 'gia_tron': r['tron'], 'n': 1, 'tu': 1})
    return mot


def gan_doan(ds, co, ban, cum):
    """Căn giấu số của nguồn ẩn cột mã (anh Hiếu yêu cầu 28/12/2026): bôi cả đoạn căn cùng chục, cùng DT đất, cùng phía đường nếu bảng ghi lẻ / chẵn.
    Không bao giờ chốt ra một mã. Trùng giá (lệch dưới 6 triệu do làm tròn) với căn đã rõ mã hoặc cụm đã có trong cùng đoạn thì bỏ. co: căn đang có, ban: căn chắc chắn đã bán."""
    f = lambda x: float(str(x).replace(',', '.')); gan = lambda a, b: a and b and abs(a - b) <= 6e6; s = lambda x: f'{x:g}'.replace('.', ',')
    for src, r in ds:
        lo = [k for k, l in LOTS.items() if re.fullmatch(re.escape(r['ma']) + r'\d', k) and l[4] and abs(f(l[4]) - r['dt']) < .06 and k not in ban]
        lo = [k for k in lo if r['le'] is not None and int(k[-1]) % 2 == r['le']] or lo   # bảng ghi nhầm lẻ / chẵn thì theo DT đất
        if r['le'] is None and r['dtxd']:           # không ghi lẻ / chẵn: lấy DT sàn để biết phía đường
            lo = [k for k in lo if k in TS and abs(f(TS[k][3]) - r['dtxd']) < .06] or lo
        if not lo: print('  giấu số, không có đoạn căn nào khớp DT đất:', src, r['ma'] + 'x', r['dt']); continue
        if any(gan(co.get(k, {}).get('gia'), r['gia']) for k in lo): continue
        c = next((c for c in cum if c['ten'].upper() == r['ma'] + 'X' and abs(f(c['dt']) - r['dt']) < .06 and gan(c['gia'], r['gia'])), None)
        if c:
            if c['src'] == src and c.get('doan'): c['n'] = min(c['n'] + 1, len(c['lo']))
            continue
        tc = next((TS[k][1] for k in lo if k in TS), '') or ('Xây thô' if 'THÔ' in r['tc'].upper() else 'Giãn xây' if 'GIÃN' in r['tc'].upper() else '')
        cum.append({'ten': r['ma'] + 'x', 'lo': sorted(lo), 'src': src, 'tcbg': tc, 'dt': s(r['dt']), 'dtxd': s(r['dtxd']) if r['dtxd'] else '', 'gia': r['gia'], 'gia_tron': False, 'n': 1, 'tu': 1, 'doan': 1, **({'ck': 1} if r['ck'] else {})})


def main():
    tu = sys.argv[sys.argv.index('--tu-thu-muc') + 1] if '--tu-thu-muc' in sys.argv else None
    gom = {}; ok = set(); bo = set()           # mã -> [(nguồn, thông tin)]
    an_all = []; doan_all = []; kin = {}       # kin: nguồn ẩn cột mã -> mã không được hiện
    for n in CFG['nguon'] + ([] if tu else do_link(CFG['nguon'])):
        if n.get('bo'): bo.add(n['ten']); continue
        if tu:
            p = os.path.join(tu, n['ten'] + '.xlsx'); data = open(p, 'rb').read() if os.path.exists(p) else None
        else: data = tai(n['id'])
        if not data: print(f"{n['ten']}: không tải được"); continue
        an_ds = [] if n.get('moi') and n.get('cot_an', True) else None; doan = None if n.get('cot_an', True) else []
        try: kq = doc_xlsx(data, n.get('tabs'), an_ds, bool(n.get('moi')), n.get('mau_phu', True), n.get('cot_an', True), doan)
        except Exception as e: print(f"{n['ten']}: lỗi đọc {e}"); continue
        if n.get('xanh'):                        # anh Hiếu yêu cầu 28/12/2026: căn đại lý này ghi check vẫn là còn hàng (xanh)
            for v in kq.values():
                if v['st'] == 'check': v['st'] = 'available'
        if not n.get('cot_an', True): kin[n['ten']] = ma_bi_an(data, n.get('tabs'))
        ok.add(n['ten']); print(f"{n['ten']}: {len(kq)} căn có mã đầy đủ")
        for k, v in kq.items(): gom.setdefault(k, []).append((n['ten'], v))
        an_all += [(n['ten'], a) for a in an_ds or []]; doan_all += [(n['ten'], a) for a in doan or []]
    for k, v in json.load(open(TAY, encoding='utf-8')).get('available', {}).items():
        if BIET.get(v.get('src')) in ok: continue        # link của chính đại lý đó đã đọc được: bỏ căn nhập từ ảnh
        if (v.get('anh') or v.get('check')) and gom.get(k): continue        # căn theo ảnh: đại lý khác có link ghi căn này thì theo link
        gom.setdefault(k, []).append((v.get('src', 'TAY'), dict(st='check' if v.get('check') else 'available', gia=v.get('gia'), chua_vat=v.get('bg', {}).get('chua_vat'), tcbg=v.get('tcbg'), huong=v.get('huong'), dtxd=v.get('dtxd'), gia_tron=v.get('gia_tron'), sau_ud=v.get('sau_ud'), tts=v.get('bg', {}).get('tts'), vay18=v.get('bg', {}).get('vay18'))))
    av, ck, sd = {}, {}, {}
    cum = []
    cu0 = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    f0 = {k: v[0][1] for k, v in gom.items() if all(x['st'] != 'sold' for _, x in v)}
    for c in json.load(open(TAY, encoding='utf-8')).get('an', []):      # căn giấu số nhập từ ảnh
        if BIET.get(c['src']) in ok: continue
        if any(k in f0 and f0[k].get('gia') and abs(f0[k]['gia'] - c['gia']) <= 1e7 for k in c['lo']): continue   # chính là căn đã rõ mã
        c['lo'] = [k for k in c['lo'] if k not in gom and k not in (cu0.get('sold') or {})]
        if c['lo']: cum.append(c)
    for k, src, r in gan_cum(an_all, f0, {**(cu0.get('sold') or {}), **{k: 1 for k, v in gom.items() if k not in f0}}, cum):
        gom.setdefault(k, []).append((src, dict(st='available', gia=r['gia'], gia_tron=r['tron'])))
    f1 = {k: max((x for _, x in v), key=lambda x: x.get('gia') or 0) for k, v in gom.items() if all(x['st'] != 'sold' for _, x in v)}
    gan_doan(doan_all, f1, {k for k, v in gom.items() if k not in f1} | {k for k, v in (cu0.get('sold') or {}).items() if v.get('why') != 'không còn trên bảng hàng đại lý' and k not in f1} | set(json.load(open(TAY, encoding='utf-8')).get('sold', {})), cum)
    cum += [c for c in cu0.get('an', []) if c.get('tu') and c['src'] not in ok | bo]      # đại lý lỗi tải: giữ cụm cũ
    for k, ds in sorted(gom.items()):
        L = LOTS[k]; t = TS.get(k)
        ct = {v['st'] for _, v in ds}; st = 'sold' if 'sold' in ct else 'check' if 'check' in ct else 'available'
        co = [(s, v) for s, v in ds if v['st'] == st]
        gi = [v for _, v in co if v.get('gia')]
        o = {'src': co[0][0], 'loai': {'S': 'Shophouse', 'Y': 'Liền kề', 'K': 'Biệt thự đơn lập', 'P': 'Biệt thự song lập'}.get(L[1], L[1]), 'dt': L[4]}
        if t: o['dtxd'] = float(t[3].replace(',', '.')); o['tcbg'] = t[1]
        for v in co:
            for f in ('tcbg', 'huong', 'dtxd'):
                if v[1].get(f) and f not in o: o[f] = v[1][f]
        if gi:
            best = min(gi, key=lambda v: v['gia'])
            if best.get('gia_tron'): o['gia_tron'] = True     # bảng hàng chỉ ghi giá làm tròn (9.058 tỷ)
            o['gia'] = best['gia']; o['chua_kpbt'] = True; o['bg'] = {'tttd': best['gia']}
            if best.get('sau_ud'):                            # giá TTTĐ sau ưu đãi, đã gồm VAT + KPBT (bảng SSM 26/12/2026)
                o['sau_ud'] = True; o['chua_kpbt'] = False
                for f in ('tts', 'vay18'):
                    if best.get(f): o['bg'][f] = best[f]
            if best.get('chua_vat'): o['bg']['chua_vat'] = best['chua_vat']; o['bg']['vat'] = best['gia'] - best['chua_vat']
        if len(co) > 1: o['offers'] = [{'src': s, 'gia': v.get('gia')} for s, v in co]
        (av if st == 'available' else ck if st == 'check' else sd)[k] = o
    cu = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    nay = dt.datetime.now(VN).strftime('%d/%m/%Y')
    BAN = json.load(open(TAY, encoding='utf-8')).get('sold', {})
    for loai, dich in (('available', av), ('check', ck)):
        for k, v in (cu.get(loai) or {}).items():
            if k in av or k in ck or k in sd: continue
            srcs = {v.get('src')} | {o.get('src') for o in v.get('offers', [])}
            if srcs <= bo: continue                    # đại lý bị bỏ: gỡ căn, không ghi đã bán
            if srcs <= bo | ANH: continue              # căn chỉ có trên ảnh (không lấy nữa từ 28/12/2026): gỡ khỏi quỹ, không ghi đã bán
            srcs -= ANH
            if all(k in kin.get(s, ()) for s in srcs): continue   # mã đại lý đã ẩn: gỡ khỏi quỹ, không ghi đã bán
            if srcs - ok - bo: dich[k] = v; continue   # có đại lý lỗi tải: giữ nguyên
            sd[k] = {**{x: v[x] for x in ('src', 'loai', 'dt', 'dtxd', 'tcbg', 'huong', 'gia', 'chua_kpbt', 'gia_tron', 'sau_ud', 'bg') if x in v}, 'since': nay, 'why': 'không còn trên bảng hàng đại lý'}
    for k, v in (cu.get('sold') or {}).items():        # đã bán thì giữ xám tới khi có đại lý mở lại
        if v.get('why') == 'báo thủ công' and k not in BAN: continue   # anh Hiếu rút lại lời báo đã bán
        if k not in sd and k not in BAN and k in kin.get(v.get('src'), ()): continue   # mã đại lý đã ẩn
        if k not in av and k not in ck: sd[k] = {**sd.get(k, {}), **v}
    for k, ngay in BAN.items():   # anh Hiếu báo đã bán: thắng mọi nguồn
        L = LOTS[k]; t = TS.get(k); o = av.pop(k, None) or ck.pop(k, None) or sd.get(k) or {}
        g = {'loai': {'S': 'Shophouse', 'Y': 'Liền kề', 'K': 'Biệt thự đơn lập', 'P': 'Biệt thự song lập'}.get(L[1], L[1]), 'dt': L[4]}
        if t: g['dtxd'] = float(t[3].replace(',', '.')); g['tcbg'] = t[1]
        sd[k] = {**g, **{x: y for x, y in o.items() if x not in ('since', 'why', 'offers')}, 'since': ngay, 'why': 'báo thủ công'}
    av, ck, sd = (dict(sorted(d.items())) for d in (av, ck, sd))
    q = {'ver': 1, 'updated': dt.datetime.now(VN).strftime('%H:%M %d/%m/%Y'),
         'nguon': 'Bảng hàng các đại lý phân phối', 'available': av, 'check': ck, 'sold': sd,
         'an': cum}
    if {k: cu.get(k) for k in ('available', 'check', 'sold', 'an')} == {k: q[k] for k in ('available', 'check', 'sold', 'an')}:
        print('KHÔNG ĐỔI', len(av), len(ck), len(sd)); return
    json.dump(q, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('THAY ĐỔI: còn hàng', len(av), '· check', len(ck), '· đã bán', len(sd))


if __name__ == '__main__':
    main()
