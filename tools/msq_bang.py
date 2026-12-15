"""Đọc bảng hàng đại lý Masteri Sky Quarter (htmlview / gviz) -> dòng căn. Dùng bởi tools/auto_sync_msq.py."""
import csv, html as H, io, json, re, unicodedata
def bang(css, body):
    nen = {}
    for k, v in re.findall(r'\.ritz \.waffle \.(s\d+)\{([^}]*)\}', css):
        m = re.search(r'background-color:([^;]+)', v); nen[k] = m.group(1).strip().lower() if m else ''
        m2 = re.search(r'(?<!background-)color:([^;]+)', v); nen[k] += '|' + (m2.group(1).strip().lower() if m2 else '')
        if 'line-through' in v: nen[k] += '|strike'
    rows, treo = [], {}
    for tr in body.split('<tr')[1:]:
        cells, col = [], 0
        def lap():
            nonlocal col
            while col in treo:
                cells.append(('', treo[col][1])); treo[col][0] -= 1
                if treo[col][0] <= 0: del treo[col]
                col += 1
        for attr, inner in re.findall(r'<td([^>]*)>([\s\S]*?)</td>', tr):
            lap()
            cls = re.search(r'class="([^" ]+)', attr); cs = re.search(r'colspan="(\d+)"', attr); rs = re.search(r'rowspan="(\d+)"', attr)
            txt = H.unescape(re.sub(r'<[^>]+>', ' ', inner.replace('<br>', ' '))).strip()
            txt = re.sub(r'\s+', ' ', txt)
            bg = nen.get(cls.group(1), '') if cls else ''
            n = int(cs.group(1)) if cs else 1
            for k in range(n):
                cells.append((txt if k == 0 else '', bg))
                if rs and int(rs.group(1)) > 1: treo[col] = [int(rs.group(1)) - 1, bg]
                col += 1
        lap(); rows.append(cells)
    return rows

import csv, io, json, re, unicodedata
N = lambda s: unicodedata.normalize('NFC', s or '')


TEN = {'JH': 'Joy Homes', 'MICC': 'MICC', 'NVS': 'Novasky', 'MH': 'Mayhomes (MH)', 'VHS': 'VHS',
       'HD': 'HD Homes', 'ThanhPhat': 'Thành Phát Land', 'PL-AHS': 'PL-AHS', 'DV': 'Đất Việt',
       'PhuGia': 'Phú Gia', 'MV': 'MV', 'THP': 'Tân Hương Phát (THP)', 'BH': 'BH', 'TPLAND': 'TP.Land',
       'WDH': 'Wonderhomes (WDH)'}
LINK = {'JH': '10hsiOlTYQE_SayyVzs7NsiDlQuBIy_SUoc2arwJ8uMs', 'MICC': '1UHLj8qIqajelZEGvgtWAgR8iIzTqqcDLTTFvzXyd2kM',
        'NVS': '1wxSFdMeIwHcijdeqOj0oFQcFGqi_8RFT', 'MH': '1mN2yKQNjddl7fgF8BIJINGJPmSltFOdurE9D80WiU3I',
        'VHS': '1OUwyF50JscpK_0x9jXV96bM7BKSHrZYLa74buIr_t5g', 'HD': '1T1aDS2Os2yFEuxS8SaXunNSnkZn5B3Fc',
        'ThanhPhat': '1TXdAH40mUrMK-kPUSNAbQHDjKojquOYiYPwJr-ebQtI', 'PL-AHS': '19o5XCotAvgrnidY4m0MwWIvB87yRo8dud3vqw-O9pfA',
        'DV': '1SWX518lyLymd2h5wm8QUZOV_8X19GdRazCn69kaQmp8', 'PhuGia': '1WbHH9KOxCcCjnfL6oaTHYIthihMbl-MyWFnJHDp4WCY',
        'MV': '1ElS8YJFf0ENrRW4Xxyr6yIntkJMupzTV', 'THP': '1C4QEz69DxKrc8kGEslB--epmvDjSTHQm-F2wl5phek8',
        'BH': '1IznQPG_3ubJOfqbQGWQ2oc3IF7rXeRwg7U-3b2WDX6I', 'TPLAND': '1EFlDgh419SRQWMWNENsfq-KOQlj0yHYoc7NgvpUe2O0',
        'WDH': '1_6bI6bodgW_LLVfmAtp3yos9DF7cEFeus9rs8W-aODM'}

# tên đại lý ghi tắt trong các bảng quỹ chéo -> tên chuẩn
ALIAS = [(r'^jh$|joy', 'Joy Homes'), (r'micc', 'MICC'), (r'nova|^nvs$', 'Novasky'), (r'may ?homes?|^mh$', 'Mayhomes (MH)'),
         (r'^hd', 'HD Homes'), (r'th[àa]nh ph[áâa]t|^tp$', 'Thành Phát Land'), (r'^thp$|t[âa]n h[ưu][ơo]ng', 'Tân Hương Phát (THP)'),
         (r'đ[ấa]t vi[ệe]t|^đv$|^dv$', 'Đất Việt'), (r'ph[úu] gia', 'Phú Gia'), (r'tp\.? ?land', 'TP.Land'),
         (r'^wdh$|wonder', 'Wonderhomes (WDH)'), (r'^bhg?$', 'BH'), (r'^cen$', 'Cenland'), (r'^vsl$|vietstar', 'Vietstarland (VSL)'), (r'^pg$', 'Phú Gia'), (r'^hp$', 'Home Plus'), (r'^wh$', 'Wonderhomes (WDH)'), (r'^hdh$', 'HD Homes'), (r'^joy$', 'Joy Homes'), (r'eli cap|elite cap', 'Elite Capital'), (r'^elli$', 'Elite Homes'), (r'vinsland', 'Vinsland'), (r'^nsl$|ql ?- ?nsl', 'QL-NSL'), (r'hoàng gia', 'Hoàng Gia'), (r'm\.? ?warrior', 'M.Warrior'), (r'galaxy|^glx$', 'Galaxy (GLX)'),
         (r'home ?plus', 'Home Plus'), (r't[âa]n long', 'Tân Long'), (r'^nw$', 'NW'), (r'^1h$', '1H'), (r'ssm|sm group', 'SSM'),
         (r'^5s|five ?star', '5S / Five Star'), (r'future|^fh$', 'Future Homes'), (r'thi[êe]n ph[úu]c', 'Thiên Phúc'),
         (r'cel+a', 'Cella Homes'), (r'elite capital', 'Elite Capital'), (r'eli+t?e|elte', 'Elite Homes'), (r'^atd$|eh-atd|atd homes', 'ATD'), (r'ph[úu]c l[ộo]c', 'Phúc Lộc'),
         (r'cenland', 'Cenland'), (r'an holding', 'An Holding'), (r'^eg$', 'EG'), (r'^ddl$', 'DDL'), (r'^mv$', 'MV'),
         (r'vhs', 'VHS'), (r'pl-?ahs|^pl$', 'PL-AHS')]


def ten_dl(s):
    s0 = N(s).strip()
    for p, t in ALIAS:
        if re.search(p, s0, re.I): return t
    return s0


def ma_chuan(s):
    """Chuẩn hoá mã căn: HH520331 -> HH5-2-03-31, HH52TMDV31 -> HH5-2-TMDV31, HH5-2-TMDV-30 -> HH5-2-TMDV30."""
    s = re.sub(r'\s+', '', (s or '').upper()).replace('_', '-')
    m = re.match(r'^HH(\d)-?(\d)-?(TMDV)-?(\d{1,2}A?)$', s)
    if m: return f'HH{m.group(1)}-{m.group(2)}-TMDV{int(re.sub("A", "", m.group(4))):02d}{"A" if m.group(4).endswith("A") else ""}'
    m = re.match(r'^HH(\d)-?(\d)-?(0[345])-?(\d{1,2}A?)$', s)
    if m:
        so = m.group(4); a = 'A' if so.endswith('A') else ''
        return f'HH{m.group(1)}-{m.group(2)}-{m.group(3)}-{int(so.rstrip("A")):02d}{a}'
    m = re.match(r'^HH-?2E-?2-?(\d{2})-?(\d{2}A?)$', s)
    if m: return f'HH2E-2-{m.group(1)}-{m.group(2)}'
    m = re.match(r'^HH-?4-?3-?(\d{2})-?(\d{2}A?)$', s)
    if m: return f'HH4-3-{m.group(1)}-{m.group(2)}'
    m = re.match(r'^(A|B|SA|SB)-?(\d{2})-?(\d{2}A?)$', s)
    if m: return f'{m.group(1)}-{m.group(2)}-{m.group(3)}'
    return None


def so(s):
    """Chuỗi giá -> đồng. '16.051.730.489' -> 16051730489; '16.051' / '17200' -> triệu."""
    if s is None: return None
    t = str(s).replace('đ', '').replace(' ', '').strip()
    if not re.search(r'\d', t): return None
    t = re.sub(r'[^\d.,]', '', t)
    if re.fullmatch(r'\d{1,3}([.,]\d{3}){2,}', t):
        return int(re.sub(r'[.,]', '', t))
    if re.fullmatch(r'\d{1,3}[.,]\d{3}', t):
        v = int(re.sub(r'[.,]', '', t))
    else:
        try: v = float(t.replace(',', '.'))
        except ValueError: return None
    if 1000 <= v < 60000: return int(round(v * 1e6))   # triệu
    if 1 <= v < 60: return int(round(v * 1e9))          # tỷ
    return None


def dt(s):
    if not s: return None
    t = str(s).replace(',', '.').strip()
    try: v = float(re.sub(r'[^\d.]', '', t) or 'x')
    except ValueError: return None
    if v > 1000: v = v / 10       # 2499 -> 249.9 (ghi thiếu dấu phẩy)
    return round(v, 1) if 20 <= v <= 400 else None


COT = [('ma', r'm[ãa] căn'), ('dai_ly', r'đại lý|^quỹ$'), ('loai', r'loại căn|dạng căn|loại hình|loại sp|dòng căn|loại pn'),
       ('pn', r'số pn|^pn$'), ('dt_tim', r'tim'), ('dt_tt', r'thông th[uủ]y|thông thuỷ|dttt'), ('huong', r'hướng'),
       ('gia_truoc', r'trước kpbt|chưa có kpbt|chưa gồm kpbt|^giá gồm vat$|trả thẳng|chưa vat'),
       ('gia_full', r'gồm kpbt|vat\s*\+?\s*b?kpbt|bpbt|giá full|vat & kpbt|có vat kpbt|vat và kpbt|gồm vat và'),
       ('tts', r'tts|thanh toán sớm|tt sớm|vốn tự có'), ('vay', r'vay|htls|vvnh'), ('csbh', r'csbh'),
       ('tinh_trang', r'tình trạng|^check$|ghi chú'), ('huong2', r'^view$')]


def doc_bang(rows, dl_mac_dinh, nguon):
    """rows: list[list[(text,bg)]] -> list dict theo từng dòng căn."""
    out, cot, chu = [], None, {}
    for r in rows:
        txt = [N(c[0]) for c in r]
        for c in r:   # chú thích màu: ô có chữ "Đã bán", "Check"... và màu nền
            t0, b0 = N(c[0]).strip().lower(), c[1].split('|')[0]
            if b0 and b0 != '#ffffff' and len(t0) < 25:
                if re.search(r'đã bán|đã cọc', t0): chu[b0] = 'Đã bán'
                elif re.search(r'check|lock|khóa|khoá|giữ', t0): chu[b0] = 'Check admin / đang lock'
                elif re.search(r'độc quyền|quỹ đq|quỹ chung|chưa bán|còn', t0): chu[b0] = 'Còn hàng'
        txt = [N(c[0]) for c in r]
        low = [t.lower() for t in txt]
        if any(re.search(r'm[ãa] căn', t) for t in low) and sum(1 for t in low if t) >= 4:
            cot = {}
            for i, t in enumerate(low):
                for k, p in COT:
                    if k in cot: continue
                    if k == 'ma' and 'tòa' in t: continue
                    if re.search(p, t):
                        cot[k] = i; break
            continue
        if not cot: continue
        ma = None
        cand = [txt[cot['ma']]] if 'ma' in cot and cot['ma'] < len(txt) else []
        cand += txt
        for c in cand:
            ma = ma_chuan(c)
            if ma: break
        if not ma: continue
        g = lambda k: txt[cot[k]] if k in cot and cot[k] < len(txt) else ''
        bgs = {c[1].split('|')[0] for c in r if c[0]}
        mau = next((chu[b] for b in bgs if b in chu), '')
        if re.search(r'đã bán', N(g('tinh_trang')), re.I): mau = 'Đã bán'
        dl = N(g('dai_ly')).strip()
        if dl.upper() in ('ĐQ', 'DQ', 'ĐỘC QUYỀN'): dl = ''
        if any('strike' in c[1] for c in r if c[0]): mau = 'Đã bán'

        out.append({'ma': ma, 'dai_ly': ten_dl(dl) if dl else dl_mac_dinh, 'trang_thai_mau': mau, 'nguon': nguon,
                    'loai': g('loai'), 'pn': g('pn'), 'dt_tim': dt(g('dt_tim')), 'dt_tt': dt(g('dt_tt')), 'huong': g('huong'),
                    'gia_full': so(g('gia_full')), 'gia_truoc': so(g('gia_truoc')), 'tts': so(g('tts')), 'vay': so(g('vay')),
                    'csbh': g('csbh'), 'tinh_trang': g('tinh_trang'), 'bg': sorted(b for b in bgs if b and b not in ('#ffffff',))})
    return out


def csv_rows(t):
    return [[(c.strip().replace('\n', ' '), '') for c in r] for r in csv.reader(io.StringIO(t))]
