#!/usr/bin/env python3
"""Cập nhật quỹ căn sa bàn Imperia Sky Park – MIK Group, An Khánh (GitHub Actions mỗi 5 phút).

Nguồn: sheet "JH - BẢNG HÀNG IMPERIA SKY PARK" (công khai):
  - 4 tab bảng tầng × căn S1, S2, S3, E1: ô có giá (gồm VAT, chưa KPBT) = còn hàng, ô trống = đã bán / khóa.
    Giá hiện kiểu "5.896" hoặc "11.29" đều là tỷ đồng. Dòng tầng 07 = mã 08A, 14 = mã 15A.
  - tab "Sheet 1": danh sách gốc mà các bảng tầng lấy giá sang (mã căn, loại, giá đủ số). Dùng để:
      + lấy giá chính xác đến đồng (một số ô bảng tầng bị Google đổi thành ngày hoặc gõ thừa số, VD 46.187, 44.145);
      + căn có trong danh sách gốc nhưng bảng tầng không hiện -> "check" (Check admin).
  - tab "BẢNG HÀNG ĐỘC QUYỀN": quỹ độc quyền; dòng tô đỏ / vàng là không còn.
Loại, diện tích, hướng từng trục căn: tools/isp-thong-so.json (theo mặt bằng của chủ đầu tư), không đọc từ bảng tầng.
Ghi du-an/Imperia-Sky-Park/quy-hang.json (toa, dq, available, check, sold).
Dùng:  python3 tools/auto_sync_sky_park.py [thư_mục_thử: S1.html S2.html S3.html E1.html DQ.html goc.csv]
"""
import csv, datetime, io, json, os, re, statistics, sys, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from auto_sync_cityon import bang, la_xanh, so, tien

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Imperia-Sky-Park', 'quy-hang.json')
SPEC = json.load(open(os.path.join(ROOT, 'tools', 'isp-thong-so.json'), encoding='utf-8'))
SHEET = '1y6mOjdu_ci0dIT9WU1DhYAdXcluykeqCF_u2WV1c3nw'
TABS = {'S1': 445445934, 'S2': 814004708, 'S3': 1234858492, 'E1': 1719372797}
TAB_DQ, TAB_GOC = 0, 1300434929
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
TANG = re.compile(r'^\d{1,2}[A-Z]?$')
MA = re.compile(r'^([SE]\d)\.(\d{2}A?|\dX)(\d{2}A?)$')
DOI_TANG = {'07': '08A', '14': '15A'}
LECH = (.65, 1.17)              # đơn giá/m² so với mức giữa toàn dự án; ngoài khoảng này là ô nhập lỗi


def lay(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read().decode('utf-8')


def tai(ten, gid, thu=None):
    if thu: return open(os.path.join(thu, ten + '.html'), encoding='utf-8').read()
    return lay(f'https://docs.google.com/spreadsheets/d/{SHEET}/htmlview/sheet?headers=false&gid={gid}')


def chuan(ma):
    m = MA.match(re.sub(r'\s+', '', str(ma or '').upper()))
    if not m: return None
    k, f, c = m.groups()
    if f.endswith('X'): f = f[0] + '0'          # E1.4X02 = tầng 40
    return f'{k}.{DOI_TANG.get(f, f)}{c}'


def doc_goc(thu=None):
    """Danh sách gốc -> {mã: giá (đồng) | None nếu ghi 'check'}; None nếu không đọc được."""
    if thu: ts = [open(os.path.join(thu, 'goc.csv'), encoding='utf-8').read()]
    else:
        ts = []
        for u in (f'https://docs.google.com/spreadsheets/d/{SHEET}/gviz/tq?tqx=out:csv&gid={TAB_GOC}',
                  f'https://docs.google.com/spreadsheets/d/{SHEET}/export?format=csv&gid={TAB_GOC}'):
            try: ts.append(lay(u))
            except Exception as ex: print('Danh sách gốc:', ex)
    for t in ts:
        out, cm, cg = {}, None, None
        for r in csv.reader(io.StringIO(t)):
            if cm is None:
                h = [re.sub(r'\s+', ' ', x).strip().upper() for x in r]
                i = next((i for i, x in enumerate(h) if x.startswith('MÃ CĂN')), None)
                j = next((i for i, x in enumerate(h) if x.startswith('GIÁ GỒM VAT')), None)
                if i is not None and j is not None: cm, cg = i, j
                continue
            ma = chuan(r[cm]) if cm < len(r) else None
            if not ma: continue
            g = tien(re.sub(r'[.,]\d{1,2}$', '', r[cg])) if cg < len(r) else 0
            if g and g < 1e6: g *= 10 ** 6      # có dòng chỉ ghi triệu đồng
            out[ma] = g or None
        if len(out) > 50: return out
    return None


def doc_toa(k, t):
    """Bảng tầng -> {mã: (giá đồng | None nếu ô ghi chữ, có tô xanh độc quyền)}."""
    out, idx, n = {}, [], 0
    for r in bang(t):
        a = r[0][0].strip() if r else ''
        if a.upper().replace(' ', '').startswith('TẦNG/CĂN'):
            idx = [(i, r[i][0]) for i in range(1, len(r)) if re.fullmatch(r'\d{2}A?', r[i][0])]
        elif idx and TANG.match(a):
            n += 1; f = a.zfill(2); f = DOI_TANG.get(f, f)
            for i, c in idx:
                v, bg = r[i] if i < len(r) else ('', '')
                v = v.replace('\xa0', ' ').strip()
                if not v: continue
                m = re.search(r'\d+(?:[.,]\d+)?', v)
                g = None
                if m:
                    x = float(m[0].replace(',', '.'))
                    g = round(x * 1e9) if x < 100 else round(x * 1e6)
                out[f'{k}.{f}{c}'] = (g, '*' in v or la_xanh(bg))
    if n < 20: raise ValueError(f'{k}: bảng tầng chỉ đọc được {n} tầng')
    return out


def mau_loai(bg):
    """Tô đỏ hoặc vàng ở tab độc quyền = không còn."""
    m = re.match(r'#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})', bg or '')
    if not m: return False
    r, g, b = (int(x, 16) for x in m.groups())
    return r > 200 and b < 90


def doc_dq(t):
    hdr, out = None, {}
    for r in bang(t):
        txt = [re.sub(r'\s+', ' ', c[0]).strip().upper() for c in r]
        if 'MÃ CĂN' in txt: hdr = txt; continue
        if not hdr: continue
        def o(p):
            i = next((i for i, x in enumerate(hdr) if x.startswith(p)), None)
            return r[i] if i is not None and i < len(r) else ('', '')
        ma = chuan(o('MÃ CĂN')[0])
        if not ma or mau_loai(o('MÃ CĂN')[1]): continue
        e = {'gia': tien(o('GIÁ GỒM VAT')[0]), 'dt': so(o('DT')[0])}
        for k, p in (('tts', 'GIÁ TTS'), ('tttd', 'GIÁ TTTĐ'), ('vay', 'GIÁ VAY')):
            x = tien(o(p)[0])
            if x: e[k] = x                       # triệu đồng
        if o('BÀN GIAO')[0]: e['tcbg'] = {'HTCB': 'Hoàn thiện cơ bản'}.get(o('BÀN GIAO')[0].strip(), o('BÀN GIAO')[0].strip())
        out[ma] = e
    return out


def main():
    thu = sys.argv[1] if len(sys.argv) > 1 else None
    old = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    o_gia = {}
    for k, g in TABS.items(): o_gia.update(doc_toa(k, tai(k, g, thu)))
    goc = doc_goc(thu)
    try: dq = doc_dq(tai('DQ', TAB_DQ, thu))
    except Exception as ex: print('Không đọc được tab độc quyền:', ex); dq = old.get('dq', {})
    dg = []
    for ma, (g, _) in o_gia.items():
        k, f, c = MA.match(ma).groups(); ki = dict(SPEC['toa'][k]['tang']).get(f)
        if g and ki is not None and c in SPEC['toa'][k]['khoi'][ki]['u']: dg.append(g / SPEC['toa'][k]['khoi'][ki]['u'][c][1])
    if len(dg) < 20: sys.exit('Bảng tầng gần như trống, giữ bản cũ')
    giua = statistics.median(dg)
    toa, av, check, sold = {}, {}, {}, {}
    for k, s in SPEC['toa'].items():
        cot = [{'c': c, 'h': s['h'].get(c, '')} for c in s['cot']]
        khoi = [{'c': list(x['u']), 'x': {c: {'l': l, 'tt': tt} for c, (l, tt) in x['u'].items()}} for x in s['khoi']]
        tang, o, kk = [], [], []
        for f, ki in s['tang']:
            hang = []
            for c in s['cot']:
                if ki is None or c not in s['khoi'][ki]['u']: hang.append(None); continue
                l, tt = s['khoi'][ki]['u'][c]
                ma = f'{k}.{f}{c}'
                if ma in SPEC['rieng']: l, tt = SPEC['rieng'][ma]['l'], SPEC['rieng'][ma]['tt']
                if ma in dq and dq[ma].get('dt'): tt = dq[ma]['dt']
                e = {'loai': l, 'dt': tt}
                if s['khoi'][ki]['mb'][-2:] not in ('30', '31', '39', '40') and s['h'].get(c): e['huong'] = s['h'][c]
                hop = lambda g: bool(g) and LECH[0] <= g / tt / giua <= LECH[1]
                g0 = (goc or {}).get(ma)
                if ma in o_gia:
                    g, xanh = o_gia[ma]
                    gia = g0 if hop(g0) and (not hop(g) or abs(g0 - g) < .02 * g) else g if hop(g) else None
                    if gia:
                        d = xanh or ma in dq
                        av[ma] = {**e, 'gia': gia, **({'dq': 1} if d else {})}
                        hang.append(-round(gia / 1e6) if d else round(gia / 1e6)); continue
                    check[ma] = e
                elif goc is not None and ma in goc: check[ma] = {**e, **({'gia': g0} if hop(g0) else {})}
                elif goc is None and ma in old.get('check', {}): check[ma] = old['check'][ma]
                else: sold[ma] = {}
                hang.append(0)
            tang.append(f); o.append(hang); kk.append(ki if ki is not None else 0)
        toa[k] = {'cot': cot, 'tang': tang, 'o': o, 'k': kk, 'khoi': khoi}
    la = [m for m in {**o_gia, **(goc or {})} if m not in av and m not in check]
    if la: print('Mã không có trên mặt bằng:', ' '.join(sorted(la)))
    cu = len(old.get('available', {}))
    if not av or (cu > 60 and len(av) < cu * .4): sys.exit(f'Nghi đọc lỗi: còn {len(av)} căn so với {cu} lần trước, giữ bản cũ')
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    out = {'ver': 1, 'updated': now.strftime('%H:%M %d/%m/%Y'), 'nguon': 'Bảng hàng Imperia Sky Park – giá gồm VAT, chưa KPBT',
           'toa': toa, 'dq': {m: v for m, v in dq.items() if m in av}, 'available': av, 'check': check, 'sold': sold}
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'Còn {len(av)} căn (độc quyền {sum(1 for v in av.values() if v.get("dq"))}), check {len(check)}, hết {len(sold)} ·',
          ' · '.join(f'{k} {sum(1 for m in av if m.startswith(k))}' for k in toa), '· danh sách gốc:', 'có' if goc else 'KHÔNG đọc được')


if __name__ == '__main__':
    main()
