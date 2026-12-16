#!/usr/bin/env python3
"""Tự cập nhật quỹ căn sa bàn Lumière Essence Peak (Y2 = Peak I, Y3 = Peak II) từ bảng hàng Joy Homes và các đại lý trong tab LEK của CHECK ĐL HUONG
(tools/nguon_essence_peak.py đọc từng đại lý; cách ghép, cách loại quỹ cũ ghi ở hàm gop).

Bảng Joy Homes (công khai theo link):
  - Tab "P1", "P2": bảng tầng × căn, mỗi nhóm tầng có khối tiêu đề riêng (mã căn, loại, DT tim, DT thông thủy, hướng, view).
    Ô có giá hoặc chữ "còn" = chưa bán, ô trống = không có trong bảng hàng. Giá gồm VAT và KPBT.
  - Tab "bảng tổng hợp P1/P2": giá đầy đủ từng căn (tab P1, P2 bị cắt bớt số lẻ).
  - Tab "Quỹ độc quyền": giá HTLS, TTTĐ, TTS và tháng chính sách; dòng ẩn = đại lý đã rút. Căn có ở đây mà tab P1, P2 không còn hiện -> Check admin.
  - Lượt trước còn hàng, lượt này không còn -> đã bán.
Bảng hàng ghi giá lẫn đơn vị (7.618 / 78803 / 14.382.652.896): đổi ra đồng bằng cách chọn bậc 10 cho đơn giá thông thủy nằm trong KHOANG.
Không ghi tên đại lý vào tệp đưa lên web.  Dùng: python3 tools/auto_sync_essence_peak.py [thư_mục_html_thử: p1.html, p2.html, th-p1.html, th-p2.html, dq.html]
"""
import datetime, json, os, re, sys, unicodedata, urllib.request
from html.parser import HTMLParser
import nguon_essence_peak

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Lumiere-Essence-Peak', 'quy-hang.json')
SHEET = '12_DHhdT2sUeC2QNuLxXWy4DFS6eMCeIOzZBKyF1-2IA'
TAB = {'p1': 893133204, 'p2': 965052408, 'th-p1': 78146801, 'th-p2': 1924611262, 'dq': 206934518}
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
KHOANG = (6e7, 5.5e8)      # đồng/m² thông thủy; hẹp hơn 10 lần nên chỉ có một bậc 10 hợp lệ
LOAI = {'STUDIO': 'Studio', '1BR': '1PN', '1BR+': '1PN+', '2BR': '2PN', '2BR+': '2PN+', '2BR-LIFT': '2PN thang máy riêng', '3BR': '3PN', '3BR-LIFT': '3PN thang máy riêng',
        '4BR-LIFT': '4PN thang máy riêng', 'DL-LIFT': 'Duplex thang máy riêng', 'PHDL': 'Penthouse Duplex'}
N = lambda s: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', '' if s is None else str(int(s)) if isinstance(s, float) and s.is_integer() else str(s))).strip()


def so(v):
    if isinstance(v, (int, float)): return float(v)
    try: return float(N(v).replace(',', '.'))
    except ValueError: return None


def tien(v, dt):
    """Số ghi trong bảng hàng -> đồng. Trả None nếu là chữ ("còn")."""
    s = repr(v) if isinstance(v, float) else str(v or '')
    d = re.sub(r'\D', '', s.split('e')[0]).lstrip('0')
    if not d or len(d) < 2 or not dt or re.search(r'[a-zà-ỹ]{2,}', N(v).lower()): return None
    x = float(d)
    while x / dt < KHOANG[0]: x *= 10
    while x / dt > KHOANG[1]: x /= 10
    return int(round(x)) if x / dt >= KHOANG[0] else None


def can2(v):
    t = re.sub(r'[^0-9A-Z]', '', N(v).upper())
    return t.zfill(3 if t.endswith('A') else 2) if re.fullmatch(r'\d{1,2}A?', t) else None


class Bang(HTMLParser):
    """Trang xem (htmlview) của Google Sheets -> các dòng ô; ô gộp được điền cho cả vùng gộp, gop = ô nằm trong vùng gộp (trừ ô đầu)."""
    def __init__(self):
        super().__init__(); self.g, self.gop, self.treo, self.o = [], set(), {}, None
    def lap(self):
        r = self.g[-1]
        while len(r) in self.treo:
            c = len(r); n, v = self.treo.pop(c); self.gop.add((len(self.g) - 1, c)); r.append(v)
            if n > 1: self.moi[c] = [n - 1, v]
    def handle_starttag(self, t, a):
        a = dict(a)
        if t == 'tr': self.g.append([]); self.moi = {}
        elif t == 'td' and self.g: self.lap(); self.o = ['', int(a.get('colspan') or 1), int(a.get('rowspan') or 1)]
        elif t == 'br' and self.o: self.o[0] += ' '
    def handle_data(self, d):
        if self.o: self.o[0] += d
    def handle_endtag(self, t):
        if t == 'td' and self.o:
            v, cs, rs = N(self.o[0]), self.o[1], self.o[2]; r = self.g[-1]
            for k in range(cs):
                if k: self.gop.add((len(self.g) - 1, len(r)))
                if rs > 1: self.moi[len(r)] = [rs - 1, v]
                r.append(v)
            self.o = None
        elif t == 'tr' and self.g: self.lap(); self.treo = self.moi


def tai(ten, thu_muc):
    """Chủ sheet tắt tải xuống nên đọc trang xem công khai, chỉ lấy các dòng đang hiện."""
    if thu_muc: t = open(os.path.join(thu_muc, ten + '.html'), encoding='utf-8').read()
    else: t = urllib.request.urlopen(urllib.request.Request(f'https://docs.google.com/spreadsheets/d/{SHEET}/htmlview/sheet?headers=true&gid={TAB[ten]}', headers=UA), timeout=90).read().decode('utf-8')
    i, j = t.find('<tbody>'), t.rfind('</tbody>')
    b = Bang(); b.feed(t[i + 7:j])
    if len(b.g) < 10: raise SystemExit(f'Không đọc được tab {ten}, giữ nguyên')
    return b.g, b.gop


def doc_toa(bg, toa):
    g, gop = bg; nhom, quy, hd = [], {}, None
    for i, r in enumerate(g):
        a = N(r[0]).upper() if r else ''
        if a.startswith('TẦNG/CĂN'):
            hd = {'cot': [(j, can2(x)) for j, x in enumerate(r) if j and can2(x) and (i, j) not in gop]}; cur = None
        elif hd is None: continue
        elif a == 'LOẠI': hd['loai'] = r
        elif a.startswith('DT TIM'): hd['tim'] = r
        elif a.startswith('DT TT'): hd['tt'] = r
        elif a.startswith('HƯỚNG'): hd['huong'] = r
        elif a == 'VIEW': hd['view'] = r
        elif re.fullmatch(r'\d{1,2}', a) and 'tt' in hd:
            f = int(a)
            if f == 13: continue
            if cur is None:
                cur = {'t': [], 'c': []}; nhom.append(cur)
                for j, c in hd['cot']:
                    l = re.sub(r'\(.*?\)|\s', '', N(hd['loai'][j])).upper(); dt = so(hd['tt'][j])
                    if not dt or l not in LOAI: continue
                    cur['c'].append([c, LOAI[l], so(hd['tim'][j]), dt, N(hd['huong'][j]), N(hd['view'][j])])
                hd['ok'] = {x[0] for x in cur['c']}
            cur['t'].append(f)
            for j, c in hd['cot']:
                v = r[j] if j < len(r) and (i, j) not in gop else ''
                if N(v) and c in hd['ok']: quy[f'{toa}-{f:02d}-{c}'] = v
    return nhom, quy


def doc_tong(bg, dt):
    """Mã căn -> danh sách giá đầy đủ (cột "Giá bán gồm VAT và KPBT")."""
    out = {}
    for r in bg[0]:
        if len(r) < 5: continue
        m = re.sub(r'\s', '', N(r[1])).upper()
        if m in dt and (p := tien(r[3], dt[m])): out.setdefault(m, []).append(p)
    return out


def doc_dq(bg, dt):
    out, cot = {}, {}
    for row in bg[0]:
        low = [t.lower() for t in row]
        if any('mã căn' in t for t in low):
            cot = {k: next((i for i, t in enumerate(low) if p in t), None) for k, p in (('ma', 'mã căn'), ('vay', 'giá htls'), ('tttd', 'giá tttđ'), ('tts', 'giá tts'), ('cs', 'csbh'))}; continue
        if not cot or len(row) < 12: continue
        m = re.sub(r'\s', '', row[cot['ma']]).upper()
        if m not in dt: continue
        o = {k: p for k in ('vay', 'tttd', 'tts') if cot[k] is not None and (p := tien(row[cot[k]], dt[m]))}
        t = row[cot['cs']].upper().lstrip('T') if cot['cs'] is not None else ''
        if re.fullmatch(r'\d{1,2}/\d{4}', t): o['cs'] = t.zfill(7)
        out[m] = o
    return out


def gop(can, joy, dq, nguon, cache):
    """Ghép bảng Joy Homes với các đại lý còn cập nhật.
    Còn hàng : có trong quỹ độc quyền ghi chính sách 4 tháng gần nhất; hoặc có ở bảng Joy Homes và được một bảng khác còn cập nhật xác nhận.
    Check    : chỉ có ở bảng Joy Homes, hoặc đại lý giữ căn còn ghi chính sách cũ; đại lý ghi check admin; hoặc nơi này còn, nơi khác bôi đỏ.
    Bỏ       : quỹ đại lý ghi chính sách cũ hơn 4 tháng mà không nơi nào khác còn."""
    thang = lambda t: (lambda m, y: (NAY.year - y) * 12 + NAY.month - m)(*map(int, t.split('/')))
    NAY = nguon_essence_peak.NAY; X = {k: {} for k in ('con', 'check', 'cu', 'ban')}; luoi, thuan, G, gl = {}, {}, {}, {}
    for ten, c in nguon.items():
        for m, st, q, tho in c['dong']:
            if m not in can: print('bỏ mã lạ', m, ten, file=sys.stderr); continue
            X[st].setdefault(m, []).append(ten)
            if st in ('con', 'check') and q: G.setdefault(m, []).append(((st == 'con', 'gia' in q, len(q)), q))
            if tho: thuan.setdefault(m, tho)
        for m, g in c['luoi'].items():
            luoi.setdefault(m, []).append(ten)
            if c.get('luoi_vat'): gl[m] = g
    for c in nguon.values():
        for m, g in (c.get('thuan') or {}).items(): thuan.setdefault(m, g)
    dqj = {m for m, o in dq.items() if o.get('cs') and thang(o['cs']) <= nguon_essence_peak.THANG}
    av, ck, sai = {}, {}, 0
    for m in sorted(set(joy) | set(dq) | set(X['con']) | set(X['check'])):
        src = list(dict.fromkeys(X['con'].get(m, []) + X['check'].get(m, []))); g = {}
        if m in G: g = max(G[m], key=lambda x: x[0])[1]
        elif m in dqj: g = dq[m]
        hop = lambda x: all(a <= g[k] / x <= b for k, (a, b) in nguon_essence_peak.KHOANG.items() if k in g)
        if 'gia' not in g and (joy.get(m) or gl.get(m)):
            t, j = thuan.get(m), joy.get(m)      # chỉ nhận giá Joy Homes khi đúng là giá gồm VAT và KPBT (khoảng 1,12 lần giá chưa VAT)
            if j and t and 1.09 <= j / t <= 1.14 and hop(j): g = {**g, 'gia': j}
            elif gl.get(m) and hop(gl[m]) and (not t or 1.09 <= gl[m] / t <= 1.14): g = {**g, 'gia': gl[m]}; sai += bool(j)
            elif j and not t and hop(j): g = {**g, 'gia': j, 'gc': 1}      # chưa có gì để kiểm lại
            else: sai += bool(j)
        if m in joy or m in dqj: src = src + ['Joy Homes']
        if m not in joy and m not in X['con'] and m not in X['check'] and m not in dqj: continue
        con = m in X['con'] or m in dqj or (m in joy and m not in X['cu'] and (m in X['check'] or m in luoi))
        x = {**can[m], **g, 'src': src}
        if con and m not in X['ban']: av[m] = x
        else: ck[m] = x
    print(f"Joy Homes {len(joy)} căn: {sum(m in av for m in joy)} được xác nhận, {sum(m in ck for m in joy)} chờ check · bỏ {sai} giá sai loại · chính sách cũ {len(X['cu'])} căn")
    nguon_essence_peak.luu(cache)
    return av, ck, X['ban']


def main():
    thu = sys.argv[1] if len(sys.argv) > 1 else None
    tab = {k: tai(k, thu) for k in TAB}
    tang, can, quy, gia = {}, {}, {}, {}
    for toa, t in (('Y2', 'p1'), ('Y3', 'p2')):
        tang[toa], q = doc_toa(tab[t], toa); quy.update(q)
        for n in tang[toa]:
            for f in n['t']:
                for c in n['c']: can[f'{toa}-{f:02d}-{c[0]}'] = {'loai': c[1], 'dt': c[3], 'tang': f}
        gia.update(doc_tong(tab['th-' + t], {m: v['dt'] for m, v in can.items()}))
    if len(can) < 1000 or not quy: raise SystemExit(f'Đọc thiếu ({len(can)} căn, {len(quy)} trong quỹ), giữ nguyên')
    dq = doc_dq(tab['dq'], {m: v['dt'] for m, v in can.items()})
    joy = {}
    for m, v in quy.items():
        g = tien(v, can[m]['dt'])
        if g and (gan := [p for p in gia.get(m, []) if abs(p / g - 1) < .011]): g = gan[0]      # lấy số đầy đủ của đúng giá đang hiện
        joy[m] = g
    av, ck, ban = gop(can, joy, dq, *nguon_essence_peak.doc(thu))
    cu = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    nay = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    sd = {m: v for m, v in (cu.get('sold') or {}).items() if m in can and m not in av and m not in ck}
    for k in ('available', 'check'):
        for m, v in (cu.get(k) or {}).items():
            if m in can and m not in av and m not in ck and m not in ban: sd[m] = {**can[m], **({'gia': v['gia']} if v.get('gia') else {}), 'since': nay.strftime('%d/%m/%Y')}
    for m in ban:
        if m not in av and m not in ck: sd[m] = {**can[m], 'why': 'đại lý bôi đỏ: ' + ', '.join(ban[m]), **({'since': sd[m]['since']} if sd.get(m, {}).get('since') else {})}
    s = lambda d: dict(sorted(d.items())); os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump({'updated': nay.strftime('%H:%M %d/%m/%Y'), 'tang': tang, 'available': s(av), 'check': s(ck), 'sold': s(sd)}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'{len(can)} căn · {len(av)} còn ({sum("gia" in v for v in av.values())} có giá) · {len(ck)} check · {len(sd)} đã bán · độc quyền {len(dq)}')


if __name__ == '__main__': main()
