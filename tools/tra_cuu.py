#!/usr/bin/env python3
"""Tra cứu 1 mã căn trong quỹ hàng các sa bàn ngohieu.com -> tin nhắn Telegram (HTML).
Dùng cho bot "Ngô Hiếu quỹ hàng": người đã đăng ký nhắn mã căn (vd SH22-49, /gia AD10-14) -> bot trả lời.
Thử:  python3 tools/tra_cuu.py SH22-49
"""
import glob, html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bien_dong import DU_AN, DL_MAC_DINH, dai_ly, dai_ly_ban, info, ty   # noqa: E402

MA = re.compile(r'(?<![\wĐđ])([A-Za-zĐđ]{1,5}\d{0,3}(?:\.[A-Za-z]{1,3})?[-.]\d{1,4}[A-Za-z]?)(?![\wĐđ])')
TT = {'available': '🟢 Còn hàng', 'check': '🟡 Check hàng (hỏi admin)', 'sold': '🔴 Đã bán'}


def tim_ma(text):
    return [m.upper() for m in MA.findall(text or '')]


def _bien_the(ma):
    m = ma.upper()
    out = [m]
    for a, b in (('DL', 'ĐL'), ('VTD', 'VTĐ'), ('HD', 'HĐ'), ('TD', 'TĐ'), ('DN', 'ĐN'), ('KD', 'KĐ'), ('DD', 'ĐD')):
        if m.startswith(a): out.append(b + m[len(a):])
    x = re.match(r'^(.*-)(\d)$', m)
    if x: out += [o[:-1] + '0' + o[-1] for o in out]
    return out


def _gia_cu(rel, ma):
    """Giá còn nhớ lúc căn còn hàng (trạng thái bien_dong)."""
    p = os.path.join(ROOT, 'tools', 'bien-dong-trang-thai', re.sub(r'[^\w.-]+', '_', rel))
    try: return json.load(open(p, encoding='utf-8')).get('info', {}).get(ma, {})
    except Exception: return {}


def tra(ma):
    for f in sorted(glob.glob(os.path.join(ROOT, 'du-an', '*', 'quy-hang*.json'))):
        rel = os.path.relpath(f, ROOT)
        try: q = json.load(open(f, encoding='utf-8'))
        except Exception: continue
        for m in _bien_the(ma):
            k = next((k for k in ('check', 'available', 'sold') if isinstance(q.get(k), dict) and m in q[k]), None)
            if not k: continue
            v = q[k][m] if isinstance(q[k][m], dict) else {}
            ten, link = next(((t, l) for pat, t, l in DU_AN.get(rel, [(None, rel, 'https://ngohieu.com/du-an/')]) if pat is None or re.match(pat, m)), (rel, ''))
            i = {**_gia_cu(rel, m), **info(q, m)}
            if k == 'sold':
                for x in ('loai', 'dt', 'dtxd', 'tcbg', 'gia'):
                    if v.get(x) and not i.get(x): i[x] = v[x]
            d = [f'🏠 <b>{html.escape(m)}</b> · {html.escape(ten)}', TT[k] + (f" (từ {v['since']})" if k == 'sold' and v.get('since') else '')]
            tt = [html.escape(str(i['loai'])) if i.get('loai') else None,
                  (f"{float(str(i['dt']).replace(',', '.')):g}".replace('.', ',') + ' m²') if i.get('dt') else None,
                  (f"DTXD {v['dtxd']} m²" if v.get('dtxd') else None), html.escape(str(v['tcbg'])) if v.get('tcbg') else None]
            if any(tt): d.append(' · '.join(x for x in tt if x))
            gia = i.get('gia') or v.get('gia')
            if isinstance(gia, (int, float)) and gia > 1e8:
                d.append(f'💰 Giá bảng hàng: <b>{ty(gia)}</b> (' + f'{int(gia):,}'.replace(',', '.') + ' đ)')
                bg = v.get('bg') or {}
                ten_bg = {'tts': 'TT sớm', 'tttd': 'TT tiến độ', 'vay': 'Vay', 'lh': 'Linh hoạt', 'db': 'Đặc biệt'}
                bgs = [f'{ten_bg.get(a, a)} {ty(b)}' for a, b in bg.items() if isinstance(b, (int, float)) and b > 1e8]
                if bgs: d.append('🧾 Phương án: ' + ' · '.join(bgs))
                offs = [f"{html.escape(o['src'])} {ty(o['gia'])}" for o in v.get('offers') or [] if o.get('gia')]
                if len(offs) > 1: d.append('📋 Giá từng đại lý: ' + ' · '.join(offs))
            else:
                d.append('💰 Giá: chưa có trên bảng hàng đại lý')
            dl = dai_ly_ban(q, m, rel) if k == 'sold' else dai_ly(q, m, rel)
            if dl: d.append(('🏢 Đại lý báo bán: ' if k == 'sold' else '🏢 Đại lý có căn: ') + '<b>' + html.escape(', '.join(dl)) + '</b>')
            if v.get('why') and k == 'check': d.append('ℹ️ ' + html.escape(v['why']))
            d.append('<i>Giá tham khảo theo bảng hàng đại lý, cập nhật ' + html.escape(str(q.get('updated', ''))) + '. Phiếu tính giá chi tiết theo CSBH: liên hệ anh Hiếu.</i>')
            if link: d.append(f'👉 <a href="{link}">Xem trên sa bàn</a>')
            return '\n'.join(d)
    return f'❓ Không tìm thấy mã <b>{html.escape(ma)}</b> trong quỹ hàng các sa bàn ngohieu.com.'


if __name__ == '__main__':
    for a in sys.argv[1:] or ['SH22-49']: print(tra(a)); print()
