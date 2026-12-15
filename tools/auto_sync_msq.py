#!/usr/bin/env python3
"""Tự cập nhật quỹ hàng sa bàn Masteri Sky Quarter từ bảng hàng các đại lý (tab MSQ của sheet CHECK ĐL HUONG).

Đọc từng tab (htmlview để lấy màu đã bán / check, tab ẩn thì gviz CSV), gom theo mã căn, ghi
du-an/Masteri-Sky-Quarter/quy-hang.json: giữ nguyên phần tĩnh (khoi, towerA, towerB), thay can / available / sold.
Không đọc được nguồn nào thì giữ dữ liệu cũ của đại lý đó (không làm mất căn vì lỗi mạng).
"""
import datetime, json, os, re, sys, time, urllib.request
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from msq_bang import bang, doc_bang, csv_rows, ten_dl  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(ROOT, 'du-an/Masteri-Sky-Quarter/quy-hang.json')
CACHE = os.path.join(ROOT, 'tools/bien-dong-trang-thai/msq-nguon.json')
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36'}

# (tên đại lý, sheet id, gid, kiểu)  kiểu: own = quỹ của chính ĐL; cheo-* = bảng quỹ chéo có cột tên ĐL
NGUON = [
    ('Joy Homes', '10hsiOlTYQE_SayyVzs7NsiDlQuBIy_SUoc2arwJ8uMs', '0', 'own'),
    ('Joy Homes', '10hsiOlTYQE_SayyVzs7NsiDlQuBIy_SUoc2arwJ8uMs', '618945176', 'cheo-jh'),
    ('Joy Homes', '10hsiOlTYQE_SayyVzs7NsiDlQuBIy_SUoc2arwJ8uMs', '165196859', 'cheo-jh'),
    ('MICC', '1UHLj8qIqajelZEGvgtWAgR8iIzTqqcDLTTFvzXyd2kM', '1920178550', 'own'),
    ('MICC', '1UHLj8qIqajelZEGvgtWAgR8iIzTqqcDLTTFvzXyd2kM', '1246066959', 'own'),
    ('Novasky', '1wxSFdMeIwHcijdeqOj0oFQcFGqi_8RFT', '471891121', 'own'),
    ('Novasky', '1wxSFdMeIwHcijdeqOj0oFQcFGqi_8RFT', '1042589339', 'cheo'),
    ('Mayhomes (MH)', '1mN2yKQNjddl7fgF8BIJINGJPmSltFOdurE9D80WiU3I', '112278546', 'own'),
    ('VHS', '1OUwyF50JscpK_0x9jXV96bM7BKSHrZYLa74buIr_t5g', '0', 'own'),
    ('HD Homes', '1T1aDS2Os2yFEuxS8SaXunNSnkZn5B3Fc', '126403620', 'own'),
    ('HD Homes', '1T1aDS2Os2yFEuxS8SaXunNSnkZn5B3Fc', '1917772182', 'own'),
    ('HD Homes', '1T1aDS2Os2yFEuxS8SaXunNSnkZn5B3Fc', '1502772155', 'cheo-hd'),
    ('Thành Phát Land', '1TXdAH40mUrMK-kPUSNAbQHDjKojquOYiYPwJr-ebQtI', '686852046', 'own'),
    ('PL-AHS', '19o5XCotAvgrnidY4m0MwWIvB87yRo8dud3vqw-O9pfA', '1285701849', 'own'),
    ('Đất Việt', '1SWX518lyLymd2h5wm8QUZOV_8X19GdRazCn69kaQmp8', '0', 'own'),
    ('Vietstarland (VSL)', '1Ry6DKk0h-vUhK-6Hob78LN04NIxTnSTbqPvXjRm-2WE', '2087715705', 'own'),
    ('Vietstarland (VSL)', '1Ry6DKk0h-vUhK-6Hob78LN04NIxTnSTbqPvXjRm-2WE', '429042551', 'own'),
    ('Phú Gia', '1WbHH9KOxCcCjnfL6oaTHYIthihMbl-MyWFnJHDp4WCY', '2016757060', 'own'),
    ('MV', '1ElS8YJFf0ENrRW4Xxyr6yIntkJMupzTV', '36985689', 'own'),
    ('Tân Hương Phát (THP)', '1C4QEz69DxKrc8kGEslB--epmvDjSTHQm-F2wl5phek8', '68447719', 'own'),
    ('BH', '1IznQPG_3ubJOfqbQGWQ2oc3IF7rXeRwg7U-3b2WDX6I', '0', 'own'),
    ('TP.Land', '1EFlDgh419SRQWMWNENsfq-KOQlj0yHYoc7NgvpUe2O0', '1234667898', 'own'),
    ('Wonderhomes (WDH)', '1_6bI6bodgW_LLVfmAtp3yos9DF7cEFeus9rs8W-aODM', '0', 'own'),
    ('Thiên Phúc', '1zHQgjMAZ3wcQBdAOHM3gy8o0rHOFyHL8', '1355532680', 'own'),
    ('Thiên Phúc', '1zHQgjMAZ3wcQBdAOHM3gy8o0rHOFyHL8', '502767626', 'cheo'),
    ('Thiên Phúc', '1zHQgjMAZ3wcQBdAOHM3gy8o0rHOFyHL8', '1288045084', 'cheo'),
    ('NW', '1x9MZLhDmp36EnAxWoCUHKzlLrKzL398tTMBALhAuRJA', '245436566', 'own'),
    ('Elite Capital', '1Rm9pAWrdKQQsZzgxUFVh19CpTPU-JRLMLtyyUqd5u0E', '1448314038', 'own'),
    ('EG', '16trNVp2Zu7-0eO767_-VIQLNMCGHBfyf', '1629531107', 'own'),
    ('Home Plus', '16QwuXCNagYHT1YhhPO9pxPIAMl9SlIHE6h_ksHx4txA', '0', 'own'),
    ('ATD', '1fjRakJZ_wVvixHjBkbRu9rBbMi3-GmYm', '2087368722', 'own'),
    ('Trường Phát', '1fDQZwmOwHHisCTGbCR1fFvXI0j1U6YT1zsYbclDBmGw', '1499486684', 'own'),
]
KHONG_RO = 'Quỹ chéo (chưa rõ ĐL)'


def get(u):
    for i in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read().decode('utf-8', 'ignore')
        except Exception as e:
            err = e; time.sleep(2 + 3 * i)
    raise err


def doc_tab(sid, gid):
    t = get(f'https://docs.google.com/spreadsheets/d/{sid}/htmlview/sheet?headers=false&gid={gid}')
    i, j = t.find('<tbody>'), t.find('</tbody>')
    if i > 0:
        css = ''.join(re.findall(r'\.ritz \.waffle \.s\d+\{[^}]*\}', t))
        return bang(css, t[i:j + 8])
    t = get(f'https://docs.google.com/spreadsheets/d/{sid}/gviz/tq?tqx=out:csv&gid={gid}')   # tab ẩn
    if t.lstrip().startswith('<'): raise RuntimeError('không đọc được (cần quyền xem)')
    return csv_rows(t)


def MIN(m):
    return 2.5e9 if m.startswith(('HH4', 'HH2E')) else 15e9 if 'TMDV' in m else 9e9 if '-04-' in m else 5.5e9


def mode(v):
    v = [x for x in v if x]
    return Counter(v).most_common(1)[0][0] if v else None


def hg(s):
    s = (s or '').strip()
    for a, b in (('Đông', 'Đ'), ('Tây', 'T'), ('Nam', 'N'), ('Bắc', 'B')): s = s.replace(a, b)
    return re.sub(r'\s*-\s*', '-', re.sub(r'(?<=[ĐTNB]) (?=[NB]\b)', '', s)).strip()


def main():
    q = json.load(open(F))
    cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
    recs, loi = [], []
    for dl, sid, gid, kieu in NGUON:
        key = f'{sid}:{gid}'
        try:
            r = doc_bang(doc_tab(sid, gid), dl, kieu)
            cache[key] = r
        except Exception as e:
            loi.append(f'{dl} ({gid}): {e}')
            r = cache.get(key, [])
        for i in r:
            i['nguon'] = kieu
            if kieu == 'cheo-jh': i['dai_ly'] = KHONG_RO
            if kieu == 'cheo-hd':
                for k in ('gia_full', 'gia_truoc', 'tts', 'vay'): i[k] = None   # bảng quỹ chéo HD lệch cột -> chỉ lấy tên ĐL
            for k in ('gia_full', 'gia_truoc', 'tts', 'vay'):
                if i.get(k) and (i[k] < MIN(i['ma']) or i[k] > 4e10): i[k] = None
        if kieu == 'cheo-hd':   # tên ĐL ghi 1 lần cho cả nhóm
            cur = None
            for i in r:
                if i['dai_ly'] != dl: cur = i['dai_ly']
                i['dai_ly'] = cur or KHONG_RO
        recs += r
    if not recs:
        print('Không đọc được nguồn nào, giữ nguyên'); return
    os.makedirs(os.path.dirname(CACHE), exist_ok=True)
    json.dump(cache, open(CACHE, 'w'), ensure_ascii=False)

    theo = defaultdict(list)
    for r in recs: theo[r['ma']].append(r)
    kmap = {u[c]: u['k'] for los in q['khoi'].values() for u in los for c in ('tm', 'c3', 'c4') if c in u}
    can, available, sold = {}, {}, {}
    for m, ds in theo.items():
        tt = [r.get('trang_thai_mau') or '' for r in ds]
        st = 'ban' if 'Đã bán' in tt else 'check' if any(t.startswith('Check') for t in tt) else 'con'
        gf = [r['gia_full'] for r in ds if r['gia_full'] and not r['nguon'].startswith('cheo')] or [r['gia_full'] for r in ds if r['gia_full']]
        dls = []
        for r in ds:
            if r['dai_ly'] != KHONG_RO and r['dai_ly'] not in dls: dls.append(r['dai_ly'])
        lp = mode([(r['loai'] or r['pn'] or '').strip() for r in ds]) if m.startswith(('HH4', 'HH2E')) else None
        e = {'st': st, 'gia': mode(gf), 'dt': mode([r['dt_tt'] for r in ds]), 'tim': mode([r['dt_tim'] for r in ds]),
             'huong': mode([hg(r['huong']) for r in ds if 0 < len(hg(r['huong'])) <= 6]),
             'tts': mode([r['tts'] for r in ds if r['tts']]), 'vay': mode([r['vay'] for r in ds if r['vay']]), 'n': len(dls), 'lp': lp}
        can[m] = {k: v for k, v in e.items() if v not in (None, '', 0) or k == 'st'}
        if m.startswith('HH4') or m.startswith('HH2E'):
            pk, toa = ('Sky Tower B', 'Sky B') if m.startswith('HH4') else ('Sky Tower A', 'Sky A')
            loai = ('Căn hộ ' + lp) if lp else 'Căn hộ'
        else:
            pk, toa = ('River Quarter' if m.startswith('HH5') else 'Park Quarter'), m[:5]
            loai = 'Shop TMDV' if 'TMDV' in m else 'Duplex' if '-04-' in m else ('Simplex' if kmap.get(m) == 'sd' else 'Triplex')
        it = {'loai': loai, 'dt': e['dt'], 'gia': e['gia'], 'phan_khu': pk, 'toa': toa, 'tts': e['tts'], 'vay': e['vay'], 'huong': e['huong'], 'src': dls or None}
        if m.startswith('HH4'): it['tang'] = int(m[6:8])
        if m.startswith('HH2E'): it['tang'] = int(m[7:9])
        if not it['gia'] and e['vay']: it['gia'] = e['vay']; it['gia_la_vay'] = 1
        if st == 'check': it['check'] = 1
        it = {k: v for k, v in it.items() if v not in (None, '')}
        (sold if st == 'ban' else available)[m] = it
    q.update(can=can, available=available, sold=sold,
             updated=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).strftime('%H:%M %d/%m/%Y'))
    if loi: q['loi_nguon'] = loi
    else: q.pop('loi_nguon', None)
    json.dump(q, open(F, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{len(available)} còn · {len(sold)} đã bán · {sum(1 for m in available if m.startswith("HH4"))} căn Sky B · lỗi: {loi}')


if __name__ == '__main__':
    main()
