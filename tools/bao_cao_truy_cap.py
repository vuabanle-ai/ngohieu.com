#!/usr/bin/env python3
"""Báo cáo truy cập choduan.com hằng tuần qua Telegram (bot "Ngô Hiếu quỹ hàng").

Đọc bộ đếm riêng của web (Firestore stats/YYYY-MM-DD, xem assets/dem-truy-cap.js) cho 7 ngày gần nhất,
so với 7 ngày trước đó: người truy cập, lượt xem, người mới / quay lại, nguồn khách, dự án được xem nhiều, số căn được bấm.
Chỉ gửi cho anh Hiếu (TELEGRAM_CHAT_ID, nếu trống thì người nhận đầu tiên trong tools/telegram-nguoi-nhan.json),
không gửi cho những người nhận báo cáo quỹ hàng khác.
Báo cáo ngày (22h): python3 tools/bao_cao_truy_cap.py --ngay
Chạy thử không gửi:  python3 tools/bao_cao_truy_cap.py [--ngay] --in
"""
import datetime as dt, html, json, os, re, sys, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))

cfg = open(os.path.join(ROOT, 'firebase-config.js'), encoding='utf-8').read()
API_KEY = re.search(r'apiKey:\s*"([^"]+)"', cfg).group(1)
PROJECT = re.search(r'projectId:\s*"([^"]+)"', cfg).group(1)
URL = f'https://firestore.googleapis.com/v1/projects/{PROJECT}/databases/(default)/documents/stats/{{}}?key={API_KEY}'

NGUON = {'facebook': 'Facebook', 'tiktok': 'TikTok', 'zalo': 'Zalo', 'google': 'Google', 'youtube': 'YouTube',
         'truc_tiep': 'Gõ thẳng / link trực tiếp', 'khac': 'Nguồn khác'}


def slug(path):
    p = re.sub(r'/index\.html$', '', path).strip('/') or 'trang-chu'
    return re.sub(r'[^\w-]+', '_', p)[:60]


def ten_trang():
    """slug → tên dễ đọc, lấy tên dự án từ assets/projects.js."""
    src = open(os.path.join(ROOT, 'assets', 'projects.js'), encoding='utf-8').read()
    m = {'trang-chu': 'Trang chủ', 'du-an': 'Danh sách dự án', 'tim-can-re': 'Tìm căn rẻ',
         'chinh-sach-bao-mat': 'Chính sách bảo mật', 'quan-tri': 'Quản trị'}
    for name, sb in re.findall(r"name:'([^']+)'[^}]*?saban:'([^']+)'", src):
        m.setdefault(slug(sb), name)
    return m


def gia_tri(v):
    if 'integerValue' in v: return int(v['integerValue'])
    if 'doubleValue' in v: return int(v['doubleValue'])
    if 'mapValue' in v: return {k: gia_tri(x) for k, x in v['mapValue'].get('fields', {}).items()}
    return 0


def doc_ngay(ngay):
    try:
        with urllib.request.urlopen(URL.format(ngay), timeout=20) as r:
            return {k: gia_tri(v) for k, v in json.load(r).get('fields', {}).items()}
    except urllib.error.HTTPError as e:
        if e.code == 404: return {}
        raise


def cong(ngays):
    t = {'visitors': 0, 'views': 0, 'newV': 0, 'returning': 0, 'units': 0, 'src': {}, 'pages': {}, 'ngay': {}}
    for n in ngays:
        d = doc_ngay(n)
        for k in ('visitors', 'views', 'newV', 'returning', 'units'): t[k] += d.get(k, 0)
        for k in ('src', 'pages'):
            for a, b in (d.get(k) or {}).items(): t[k][a] = t[k].get(a, 0) + b
        t['ngay'][n] = d.get('visitors', 0)
    return t


def tach_web_la(src):
    """Tách nguồn khách thật và tên miền lạ đang chạy bản chép của web (assets/chong-copy.js ghi khoá web_la_<tên miền>)."""
    src = src or {}
    la = {k[7:]: v for k, v in src.items() if k.startswith('web_la_') and v}
    return {k: v for k, v in src.items() if not k.startswith('web_la_')}, la


def canh_bao(la):
    if not la: return []
    return ['', '<b>⚠️ Có tên miền lạ đang chạy bản chép của web</b>'] + [
        f'• {html.escape(k.replace("_", " . "))}: {so(v)} lượt' for k, v in sorted(la.items(), key=lambda x: -x[1])[:10]]


def so(n): return f'{n:,}'.replace(',', '.')


def doi(nay, truoc):
    if not truoc: return '' if not nay else ' (tuần trước 0)'
    p = round((nay - truoc) * 100 / truoc)
    return f' ({"+" if p >= 0 else ""}{p}% so với tuần trước)'


def bao_cao():
    hom_nay = (dt.datetime.utcnow() + dt.timedelta(hours=7)).date()        # giờ Việt Nam
    tuan = [(hom_nay - dt.timedelta(days=i)).isoformat() for i in range(7, 0, -1)]      # 7 ngày trước hôm nay
    truoc = [(hom_nay - dt.timedelta(days=i)).isoformat() for i in range(14, 7, -1)]
    a, b = cong(tuan), cong(truoc)
    thu = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
    dd = lambda s: dt.date.fromisoformat(s).strftime('%d/%m')
    L = [f'<b>📊 Báo cáo truy cập choduan.com</b>', f'Tuần {dd(tuan[0])} – {dd(tuan[-1])}', '',
         f'👥 Người truy cập: <b>{so(a["visitors"])}</b>{doi(a["visitors"], b["visitors"])}',
         f'👀 Lượt xem trang: <b>{so(a["views"])}</b>{doi(a["views"], b["views"])}',
         f'🆕 Người mới: {so(a["newV"])} · 🔁 Quay lại: {so(a["returning"])}',
         f'🏠 Căn được bấm xem trên sa bàn: <b>{so(a["units"])}</b>{doi(a["units"], b["units"])}']
    if a['visitors']:
        dinh = max(tuan, key=lambda n: a['ngay'][n])
        L.append(f'📅 Ngày đông nhất: {thu[dt.date.fromisoformat(dinh).weekday()]} {dd(dinh)} ({so(a["ngay"][dinh])} người)')
    a['src'], la = tach_web_la(a['src'])
    L += canh_bao(la)
    if a['src']:
        L += ['', '<b>Khách đến từ</b>']
        tong = sum(a['src'].values()) or 1
        for k, v in sorted(a['src'].items(), key=lambda x: -x[1]):
            L.append(f'• {html.escape(NGUON.get(k, k))}: {so(v)} ({round(v * 100 / tong)}%)')
    if a['pages']:
        ten = ten_trang()
        L += ['', '<b>Trang / dự án được xem nhiều nhất</b>']
        for i, (k, v) in enumerate(sorted(a['pages'].items(), key=lambda x: -x[1])[:10], 1):
            L.append(f'{i}. {html.escape(ten.get(k, k.replace("du-an_", "").replace("-", " ")))}: {so(v)} lượt')
    L += ['', 'Giới tính, độ tuổi, tỉnh thành, thiết bị: xem trong app Google Analytics → choduan.com.',
          'Chi tiết từng ngày: choduan.com/quan-tri/']
    return '\n'.join(L)


def bao_cao_ngay():
    """Báo cáo trong ngày (gửi 22h): số liệu hôm nay so với hôm qua, kèm 7 ngày gần nhất.
    Chạy trễ qua nửa đêm (trước 12h trưa) thì báo trọn ngày hôm trước, không báo ngày mới vừa bắt đầu."""
    luc = dt.datetime.utcnow() + dt.timedelta(hours=7)        # giờ Việt Nam
    tre = luc.hour < 12
    hom_nay = luc.date() - dt.timedelta(days=1 if tre else 0)
    ngays = [(hom_nay - dt.timedelta(days=i)).isoformat() for i in range(6, -1, -1)]
    D = {n: doc_ngay(n) for n in ngays}
    a, b = D[ngays[-1]], D[ngays[-2]]
    g = lambda d, k: d.get(k, 0)
    thu = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
    dd = lambda s: dt.date.fromisoformat(s).strftime('%d/%m')
    def hq(k):
        x, y = g(a, k), g(b, k)
        return f' (hôm trước {so(y)})'
    L = [f'<b>📊 Truy cập choduan.com {"ngày" if tre else "hôm nay"} {thu[hom_nay.weekday()]} {hom_nay.strftime("%d/%m")}</b>',
         '(trọn ngày)' if tre else f'(tính đến {luc.strftime("%H:%M")})', '',
         f'👥 Người truy cập: <b>{so(g(a, "visitors"))}</b>{hq("visitors")}',
         f'👀 Lượt xem trang: <b>{so(g(a, "views"))}</b>{hq("views")}',
         f'🆕 Người mới: {so(g(a, "newV"))} · 🔁 Quay lại: {so(g(a, "returning"))}',
         f'🏠 Căn được bấm xem: <b>{so(g(a, "units"))}</b>{hq("units")}']
    src, la = tach_web_la(a.get('src'))
    L += canh_bao(la)
    if src:
        tong = sum(src.values()) or 1
        L += ['', '<b>Khách đến từ</b>'] + [f'• {html.escape(NGUON.get(k, k))}: {so(v)} ({round(v * 100 / tong)}%)'
                                           for k, v in sorted(src.items(), key=lambda x: -x[1])]
    pages = a.get('pages') or {}
    if pages:
        ten = ten_trang()
        L += ['', '<b>Trang / dự án được xem nhiều</b>'] + [
            f'{i}. {html.escape(ten.get(k, k.replace("du-an_", "").replace("-", " ")))}: {so(v)} lượt'
            for i, (k, v) in enumerate(sorted(pages.items(), key=lambda x: -x[1])[:5], 1)]
    L += ['', '<b>7 ngày gần nhất</b> (người · lượt xem)']
    L += [f'{thu[dt.date.fromisoformat(n).weekday()]} {dd(n)}: {so(g(D[n], "visitors"))} · {so(g(D[n], "views"))}' for n in ngays]
    return '\n'.join(L)


def gui(text):
    import telegram
    token = os.environ.get('TELEGRAM_BOT_TOKEN')
    cid = os.environ.get('TELEGRAM_CHAT_ID') or next((str(n['chat_id']) for n in telegram.doc_ds().get('nguoi_nhan', [])), None)
    if not token or not cid: print('Thiếu TELEGRAM_BOT_TOKEN hoặc người nhận', file=sys.stderr); return False
    telegram._api(token, 'sendMessage', chat_id=cid, text=text, parse_mode='HTML', disable_web_page_preview='true')
    return True


if __name__ == '__main__':
    t = bao_cao_ngay() if '--ngay' in sys.argv else bao_cao()
    print(t)
    if '--in' not in sys.argv and not gui(t): sys.exit(1)
