#!/usr/bin/env python3
"""Theo dõi biến động quỹ hàng trong ngày cho sa bàn: căn MỚI lên quỹ và căn ĐÃ BÁN hôm nay.

Mỗi lần quỹ hàng (quy-hang*.json) thay đổi, chạy:
    python3 tools/bien_dong.py du-an/Happy-Home-Pho-Hien/quy-hang.json [file khác ...]
→ so trạng thái hiện tại với ĐẦU NGÀY (giờ Việt Nam) và ghi ra bien-dong*.json cạnh file quỹ hàng:
    {"ngay": "30/11/2026", "cap_nhat": "08:15",
     "moi":    {"HK-23": {"gio": "08:15", "gia": 7518092167, "loai": "LK", "dt": 70}},
     "da_ban": {"TC3-13": {"gio": "09:40", ...}},
     "lich_su": [{"ngay": "29/11/2026", "moi": {...}, "da_ban": {...}}, ...]}   # 7 ngày gần nhất
Báo Telegram (bot Ngô Hiếu quỹ hàng) mỗi căn mới / vừa bán, kèm tên đại lý.
Trạng thái đầu ngày / lần chạy trước lưu ở tools/bien-dong-trang-thai/ (không phải tải về trình duyệt).

Định nghĩa:  còn = available ∪ check (còn hàng + check admin);  bán = sold.
  căn mới   = đang "còn" nhưng đầu ngày chưa "còn"  (mới lên bảng hàng, hoặc mở bán lại)
  đã bán    = đang "bán" nhưng đầu ngày chưa "bán"
Tùy chọn (dùng khi dựng lại lịch sử từ git):  --now "2026-11-29 20:25"  --quy-rev <commit>
"""
import argparse, datetime as dt, html, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE_DIR = os.path.join(ROOT, 'tools', 'bien-dong-trang-thai')
VN = dt.timezone(dt.timedelta(hours=7))
GIU_NGAY = 7
# Tên + link sa bàn để báo Telegram (file quỹ hàng -> [(mẫu mã căn, tên, link)])
DU_AN = {
    'du-an/Happy-Home-Pho-Hien/quy-hang.json': [(None, 'Phố Hiến Heritage', 'https://choduan.com/du-an/Happy-Home-Pho-Hien/')],
    'du-an/Ocean-City/quy-hang.json': [(r'^(HĐ|TĐ|AD|PB|VTĐ|VT|ĐLHĐ|VX|ĐLBM|ĐN)', 'Ocean Park 3', 'https://choduan.com/du-an/vinhomes-ocean-park-3/'),
                                       (None, 'Ocean Park 2', 'https://choduan.com/du-an/vinhomes-ocean-park-2/')],
    'du-an/Vinhomes-Global-Gate-Ha-Long/quy-hang.json': [(None, 'Hạ Long Xanh', 'https://choduan.com/du-an/Vinhomes-Global-Gate-Ha-Long/')],
    'du-an/Vinhomes-Hai-Van-Bay/quy-hang.json': [(None, 'Hải Vân Bay', 'https://choduan.com/du-an/Vinhomes-Hai-Van-Bay/')],
    'du-an/Vinhomes-Hai-Van-Bay/quy-hang-vinh-may.json': [(None, 'Hải Vân Bay · Vịnh Mây', 'https://choduan.com/du-an/Vinhomes-Hai-Van-Bay/')],
    'du-an/Vinhomes-Hai-Van-Bay/quy-hang-bach-van.json': [(None, 'Hải Vân Bay · Bạch Vân', 'https://choduan.com/du-an/Vinhomes-Hai-Van-Bay/')],
    'du-an/Gamuda-Central-Park/quy-hang.json': [(None, 'Gamuda Central Park · Brighton', 'https://choduan.com/du-an/Gamuda-Central-Park/')],
    'du-an/Maison-Privee/quy-hang.json': [(None, 'Maison Privée – Ciputra', 'https://choduan.com/du-an/Maison-Privee/')],
    'du-an/Lumiere-Orient-Pearl/quy-hang.json': [(None, 'Lumière Orient Pearl', 'https://choduan.com/du-an/Lumiere-Orient-Pearl/')],
    'du-an/Vinhomes-King-Park/quy-hang.json': [(None, 'King Park', 'https://choduan.com/du-an/Vinhomes-King-Park/')],
    'du-an/Vinhomes-Global-Gate-Co-Loa/quy-hang.json': [(None, 'Vin Cổ Loa', 'https://choduan.com/du-an/Vinhomes-Global-Gate-Co-Loa/')],
    'du-an/Vinhomes-Wonder-City-Dan-Phuong/quy-hang.json': [(None, 'Vin Đan Phượng', 'https://choduan.com/du-an/Vinhomes-Wonder-City-Dan-Phuong/')],
    'du-an/Vinhomes-Saigon-Park/quy-hang.json': [(None, 'Vinhomes Saigon Park', 'https://choduan.com/du-an/Vinhomes-Saigon-Park/')],
    'du-an/Vinhomes-Green-Paradise-Can-Gio/quy-hang.json': [(None, 'Green Paradise Cần Giờ', 'https://choduan.com/du-an/Vinhomes-Green-Paradise-Can-Gio/')],
    'du-an/Masteri-Sky-Quarter/quy-hang.json': [(r'^HH4-3', 'Masteri Sky Quarter · Sky Tower B', 'https://choduan.com/du-an/Masteri-Sky-Quarter/'), (None, 'Masteri Sky Quarter · thấp tầng', 'https://choduan.com/du-an/Masteri-Sky-Quarter/')],
    'du-an/Lumiere-Orient-Pearl/quy-hang.json': [(None, 'Lumière Orient Pearl', 'https://choduan.com/du-an/Lumiere-Orient-Pearl/')],
    'du-an/Lumiere-Essence-Peak/quy-hang.json': [(None, 'Lumière Essence Peak – Cổ Loa', 'https://choduan.com/du-an/Lumiere-Essence-Peak/')],
    'du-an/Lumiere-Prime-Hills/quy-hang.json': [(None, 'Lumière Prime Hills – Cổ Loa', 'https://choduan.com/du-an/Lumiere-Prime-Hills/')],
    'du-an/Masteri-Grand-Avenue/quy-hang.json': [(r'^A2', 'Masteri Grand Avenue · The Sunset S2', 'https://choduan.com/du-an/Masteri-Grand-Avenue/'), (None, 'Masteri Grand Avenue · The Sunrise S1', 'https://choduan.com/du-an/Masteri-Grand-Avenue/')],
    'du-an/Lumiere-Ocean-Crest/quy-hang.json': [(None, 'Lumière Ocean Crest', 'https://choduan.com/du-an/Lumiere-Ocean-Crest/')],
    'du-an/Lumiere-Hanoi-Seasons-Garden/quy-hang.json': [(None, 'Lumière Hanoi Seasons Garden', 'https://choduan.com/du-an/Lumiere-Hanoi-Seasons-Garden/')],
    'du-an/Masteri-Grand-Coast/quy-hang.json': [(None, 'Masteri Grand Coast – Ocean Park 2', 'https://choduan.com/du-an/Masteri-Grand-Coast/')],
    'du-an/The-Parkland/quy-hang.json': [(None, 'The Parkland – Imperia Ocean City', 'https://choduan.com/du-an/The-Parkland/')],
    'du-an/vinhomes-ocean-park/quy-hang.json': [(r'^MLS:', 'Masteri Lakeside – Ocean Park 1', 'https://choduan.com/du-an/vinhomes-ocean-park/chung-cu/'),
                                                (r'^MWF:', 'Masteri Waterfront – Ocean Park 1', 'https://choduan.com/du-an/vinhomes-ocean-park/chung-cu/'),
                                                (None, 'The Pavilion – Ocean Park 1', 'https://choduan.com/du-an/vinhomes-ocean-park/chung-cu/')],
    'du-an/Imperia-Holiday-Ha-Long/quy-hang.json': [(None, 'Imperia Holiday Hạ Long', 'https://choduan.com/du-an/Imperia-Holiday-Ha-Long/')],
    'du-an/The-Magnolia/quy-hang.json': [(None, 'The Magnolia – Khai Sơn City', 'https://choduan.com/du-an/The-Magnolia/')],
    'du-an/Sunshine-Legend-City/quy-hang.json': [(None, 'Sunshine Legend City', 'https://choduan.com/du-an/Sunshine-Legend-City/')],
    'du-an/The-Matrix-One/quy-hang.json': [(None, 'The Matrix One Premium – Mễ Trì', 'https://choduan.com/du-an/The-Matrix-One/')],
    'du-an/Imperia-Sky-Park/quy-hang.json': [(None, 'Imperia Sky Park – An Khánh', 'https://choduan.com/du-an/Imperia-Sky-Park/')],
    'du-an/Imperia-The-Cityon/quy-hang.json': [(None, 'The CityOn - Imperia Ocean City', 'https://choduan.com/du-an/Imperia-The-Cityon/')],
    'du-an/The-Fullton-Regal/quy-hang.json': [(None, 'The Fullton Regal', 'https://choduan.com/du-an/The-Fullton-Regal/')],
    'du-an/Elegant-Park-Thach-Ban/quy-hang.json': [(None, 'Elegant Park – MIK Thạch Bàn', 'https://choduan.com/du-an/Elegant-Park-Thach-Ban/')],
    'du-an/The-Windsor-Collection/quy-hang.json': [(None, 'The Windsor Collection', 'https://choduan.com/du-an/The-Windsor-Collection/')],
    'du-an/Alluvia-City/quy-hang-alumi.json': [(None, 'Căn hộ Alumi – Alluvia City', 'https://choduan.com/du-an/Alluvia-City/')],
}


def ty(v):
    t = v / 1e9
    return (f'{t:.2f}' if t >= 10 else f'{t:.3f}').rstrip('0').rstrip('.').replace('.', ',') + ' tỷ'


# Dự án chỉ có 1 nguồn bảng hàng (không ghi đại lý theo từng căn)
DL_MAC_DINH = {
    'du-an/Maison-Privee/quy-hang.json': 'SSM',
    'du-an/Gamuda-Central-Park/quy-hang.json': 'CBRE',
    'du-an/Imperia-Sky-Park/quy-hang.json': 'Joy Homes',
    'du-an/Imperia-The-Cityon/quy-hang.json': 'Joy Homes',
    'du-an/Imperia-Holiday-Ha-Long/quy-hang.json': 'Joy Homes',
    'du-an/Lumiere-Ocean-Crest/quy-hang.json': 'Joy Homes',
    'du-an/Lumiere-Hanoi-Seasons-Garden/quy-hang.json': 'Joy Homes',
    'du-an/The-Parkland/quy-hang.json': 'Joy Homes',
    'du-an/Elegant-Park-Thach-Ban/quy-hang.json': 'Bảng hàng F1',
    'du-an/The-Windsor-Collection/quy-hang.json': 'Bảng hàng F1',
    'du-an/Alluvia-City/quy-hang-alumi.json': 'Zen Homes',
}
MAX_DONG = 40   # tối đa số căn liệt kê trong 1 tin


def _ds(x):
    if isinstance(x, str): x = [x]
    return [str(t).strip() for t in (x or []) if str(t).strip() and str(t).strip() not in ('#N/A', 'Salepro?')]


def _them(out, xs):
    for t in _ds(xs):
        if t not in out: out.append(t)


def dai_ly(q, ma, rel):
    """Các đại lý đang có căn (còn hàng / check)."""
    out = []
    for k in ('available', 'check'):
        v = (q.get(k) or {}).get(ma)
        if isinstance(v, list): _them(out, v)
        elif isinstance(v, dict):
            _them(out, v.get('src'))
            _them(out, [o.get('src') for o in v.get('offers') or [] if isinstance(o, dict)])
            if isinstance(v.get('dq'), (list, str)): _them(out, v['dq'])
            if v.get('quy') and not out: _them(out, v['quy'])
            if v.get('dq') and not isinstance(v.get('dq'), (list, str)): _them(out, (DL_MAC_DINH.get(rel) or 'Quỹ') + ' (độc quyền)')
    if isinstance((q.get('dq') or {}).get(ma), dict): _them(out, (DL_MAC_DINH.get(rel) or 'Quỹ') + ' (độc quyền)')
    if not out and rel in DL_MAC_DINH: out.append(DL_MAC_DINH[rel])
    return out


def dai_ly_ban(q, ma, rel):
    """Đại lý báo đã bán (bôi đỏ / ghi đã bán), lấy từ ghi chú 'why' hoặc 'src' của căn bán."""
    v = (q.get('sold') or {}).get(ma)
    out = []
    if isinstance(v, dict):
        why = str(v.get('why') or '')
        if ':' in why:
            _them(out, [t for t in re.split(r'[,;/]| và ', why.split(':', 1)[1]) if t.strip()])
        _them(out, v.get('src'))
        _them(out, v.get('boi_do'))
    elif isinstance(v, list): _them(out, v)
    if not out and rel in DL_MAC_DINH: out.append(DL_MAC_DINH[rel])
    return out


def _dong(m, v, dl, nhan):
    chi = [html.escape(v['loai']) if v.get('loai') else None, (f"{v['dt']:g}".replace('.', ',') + ' m²') if v.get('dt') else None, ty(v['gia']) if v.get('gia') else None]
    s = '• <b>' + html.escape(m) + '</b>' + ''.join(' · ' + x for x in chi if x)
    if dl: s += f'\n   🏢 {nhan}: <b>' + html.escape(', '.join(dl)) + '</b>'
    return s


def bao_telegram(rel, vua_moi, vua_ban, gio, dl_moi, dl_ban):
    """Báo Telegram căn vừa lên quỹ và căn vừa bán, kèm đại lý (chỉ chạy khi có TELEGRAM_BOT_TOKEN, tức trên GitHub Actions)."""
    if not (vua_moi or vua_ban) or not os.environ.get('TELEGRAM_BOT_TOKEN'): return
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import telegram
    nhom = {}
    for loai, ds in (('moi', vua_moi), ('ban', vua_ban)):
        for m, v in ds.items():
            for pat, ten, link in DU_AN.get(rel, [(None, rel, 'https://choduan.com/du-an/')]):
                if pat is None or re.match(pat, m): nhom.setdefault((ten, link), {'moi': [], 'ban': []})[loai].append((m, v)); break
    for (ten, link), g in nhom.items():
        dong = []
        if g['moi']:
            dong.append(f'🆕 <b>{ten}</b>: {len(g["moi"])} căn mới lên quỹ ({gio})')
            dong += [_dong(m, v, dl_moi.get(m), 'Đại lý có căn') for m, v in sorted(g['moi'])[:MAX_DONG]]
            if len(g['moi']) > MAX_DONG: dong.append(f'… và {len(g["moi"]) - MAX_DONG} căn khác')
        if g['ban']:
            if dong: dong.append('')
            dong.append(f'🔴 <b>{ten}</b>: {len(g["ban"])} căn vừa bán ({gio})')
            dong += [_dong(m, v, *(dl_ban.get(m) or ([], ''))) for m, v in sorted(g['ban'])[:MAX_DONG]]
            if len(g['ban']) > MAX_DONG: dong.append(f'… và {len(g["ban"]) - MAX_DONG} căn khác')
        dong.append(f'👉 <a href="{link}">Xem trên sa bàn</a>')
        telegram.send('\n'.join(dong))


def num(v):
    if isinstance(v, (int, float)): return v
    try: return float(str(v).replace(',', '.'))
    except Exception: return None


def info(q, ma):
    """Thông tin gọn của 1 căn (giá, loại, diện tích) để hiện trong danh sách."""
    o = None
    for k in ('available', 'check', 'sold'):
        v = (q.get(k) or {}).get(ma)
        if isinstance(v, dict) and any(x in v for x in ('gia', 'loai', 'dt', 'offers')): o = v; break
    p = (q.get('price') or {}).get(ma) or {}
    r = {}
    gia = (o or {}).get('gia') or p.get('tot')
    if not gia and o and o.get('offers'):
        g = [x.get('gia') for x in o['offers'] if isinstance(x.get('gia'), (int, float)) and x['gia'] > 0]
        gia = min(g) if g else None
    if isinstance(gia, (int, float)) and gia > 1e8: r['gia'] = int(gia)
    loai = (o or {}).get('loai')
    if loai and loai != '#N/A': r['loai'] = loai
    d = num((o or {}).get('dt') or p.get('dt'))
    if d and d > 0: r['dt'] = d
    return r


def sets(q):
    con = set(q.get('available') or {}) | set(q.get('check') or {})
    ban = set(q.get('sold') or {})
    return con - ban, ban


def run(path, now, quy_rev=None):
    rel = os.path.relpath(os.path.abspath(path), ROOT)
    if quy_rev:
        q = json.loads(subprocess.check_output(['git', '-C', ROOT, 'show', f'{quy_rev}:{rel}']))
    else:
        q = json.load(open(path, encoding='utf-8'))
    out = os.path.join(os.path.dirname(path), os.path.basename(path).replace('quy-hang', 'bien-dong'))
    sp = os.path.join(STATE_DIR, re.sub(r'[^\w.-]+', '_', rel))
    st = json.load(open(sp, encoding='utf-8')) if os.path.exists(sp) else None
    bd = json.load(open(out, encoding='utf-8')) if os.path.exists(out) else {}
    ngay, gio = now.strftime('%d/%m/%Y'), now.strftime('%H:%M')
    con, ban = sets(q)

    if st is None:                      # lần đầu: lấy hiện trạng làm mốc đầu ngày (chưa có biến động)
        st = {'ngay': ngay, 'dau_ngay': {'con': sorted(con), 'ban': sorted(ban)}}
        bd = {'ngay': ngay, 'moi': {}, 'da_ban': {}, 'lich_su': []}
    elif st['ngay'] != ngay:            # sang ngày mới: cuối hôm trước = đầu hôm nay
        if bd.get('ngay') and (bd.get('moi') or bd.get('da_ban')):
            bd.setdefault('lich_su', []).insert(0, {'ngay': bd['ngay'], 'moi': bd.get('moi', {}), 'da_ban': bd.get('da_ban', {})})
        bd['lich_su'] = [h for h in bd.get('lich_su', []) if h['ngay'] != ngay][:GIU_NGAY]
        st = {'ngay': ngay, 'dau_ngay': st.get('cuoi') or st['dau_ngay'], 'info': st.get('info', {})}
        bd.update({'ngay': ngay, 'moi': {}, 'da_ban': {}, 'cap_nhat': gio})

    c0, b0 = set(st['dau_ngay']['con']), set(st['dau_ngay']['ban'])
    lan_truoc = st.get('cuoi') or st['dau_ngay']      # trạng thái lần đọc trước (để báo Telegram)
    con_truoc, ban_truoc = set(lan_truoc['con']), set(lan_truoc['ban'])
    old_moi, old_ban = bd.get('moi', {}), bd.get('da_ban', {})
    moi = {m: {**info(q, m), 'gio': old_moi.get(m, {}).get('gio', gio)} for m in sorted(con - c0)}
    prev = st.get('info', {})
    da_ban = {m: {**prev.get(m, {}), **old_ban.get(m, {}), **info(q, m), 'gio': old_ban.get(m, {}).get('gio', gio)} for m in sorted(ban - b0)}
    changed = (moi, da_ban) != (old_moi, old_ban)
    bd.update({'ngay': ngay, 'moi': moi, 'da_ban': da_ban})
    if changed or 'cap_nhat' not in bd: bd['cap_nhat'] = gio
    bd.setdefault('lich_su', [])
    bd = {k: bd[k] for k in ('ngay', 'cap_nhat', 'moi', 'da_ban', 'lich_su')}
    st['cuoi'] = {'con': sorted(con), 'ban': sorted(ban)}
    st['info'] = {**{m: v for m, v in st.get('info', {}).items() if m in con or m in da_ban}, **{m: info(q, m) for m in con}}   # nhớ giá lúc còn hàng
    prev_dl = st.get('dl', {})
    st['dl'] = {**{m: v for m, v in prev_dl.items() if m in con or m in da_ban}, **{m: d for m in con if (d := dai_ly(q, m, rel))}}   # nhớ đại lý lúc còn hàng (chỉ để báo Telegram, không lên web)

    os.makedirs(STATE_DIR, exist_ok=True)
    json.dump(st, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(bd, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    im = os.path.exists(sp + '.im')                     # cờ im lặng 1 lần (đổi nguồn hàng loạt, không phải căn mới/bán thật)
    if im: os.remove(sp + '.im'); print('Bỏ báo Telegram lượt này (đổi nguồn đại lý)')
    if not quy_rev and not im:
        # so với LẦN ĐỌC TRƯỚC (không phải đầu ngày): căn vừa lên quỹ / vừa bán, kể cả căn lên rồi bán lại trong ngày
        vua_moi = {m: moi.get(m) or {**info(q, m), 'gio': gio} for m in sorted(con - con_truoc)}
        vua_ban = {m: da_ban.get(m) or {**prev.get(m, {}), **info(q, m), 'gio': gio} for m in sorted((ban - ban_truoc) & con_truoc)}
        dl_moi = {m: st['dl'].get(m, []) for m in vua_moi}
        # căn bán: đại lý báo bán; nếu bảng hàng không ghi thì lấy đại lý từng có căn đó
        dl_ban = {}
        for m in vua_ban:
            d = dai_ly_ban(q, m, rel)
            dl_ban[m] = (d, 'Đại lý báo bán') if d else (prev_dl.get(m, []), 'Đại lý từng có căn')
        bao_telegram(rel, vua_moi, vua_ban, gio, dl_moi, dl_ban)
    print(f'{rel}: {ngay} · mới {len(moi)} · đã bán {len(da_ban)}' + (' (có thay đổi)' if changed else ''))


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('files', nargs='+')
    ap.add_argument('--now', help='giờ Việt Nam "YYYY-MM-DD HH:MM" (mặc định: bây giờ)')
    ap.add_argument('--quy-rev', help='đọc quỹ hàng ở commit này thay vì file hiện tại')
    a = ap.parse_args()
    now = dt.datetime.strptime(a.now, '%Y-%m-%d %H:%M').replace(tzinfo=VN) if a.now else dt.datetime.now(VN)
    for f in a.files:
        if os.path.exists(f) or a.quy_rev: run(f, now, a.quy_rev)
        else: print('không thấy', f, file=sys.stderr)
