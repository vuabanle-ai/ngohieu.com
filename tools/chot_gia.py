"""Chốt chặn giá, diện tích sai cho các auto_sync_*.py nhà thấp tầng (22/12/2026).

Lỗi đã gặp: một tab có nhiều bảng xếp chồng, bảng dưới ghi tiêu đề "Mã căn mới" nên không được nhận ra,
máy đọc theo cột của bảng trên -> lấy tiền VAT làm giá (VN77-03 ra 2,59 tỷ thay vì 30,21 tỷ), mã căn làm diện tích.

* cot_ma(low): các cột tiêu đề là mã căn (None nếu dòng này không phải dòng tiêu đề).
* du_cot(low, col): tiêu đề "Mã căn mới" mà bảng không có cột giá, diện tích -> danh sách nội bộ, không phải bảng hàng.
* loc_dong(q): ô diện tích là chữ -> lệch cột, bỏ hết số của dòng đó.
* chuan(info, prev, sanity): dòng thiếu diện tích thì mượn diện tích từ nguồn khác để soát đơn giá; dọn số sai còn lưu lần trước.
Nguyên tắc: thà không hiện giá còn hơn hiện giá sai.
"""
import re, statistics

MA = re.compile(r'mã( c[ăǎa]n)?( mới| nhà| được phân bổ| thương mại)?|mã sp|mã sản phẩm|ma can')
SO = re.compile(r'\s*(\d+(?:[.,]\d+)?)\s*(?:m2|m²)?\s*', re.I)
GIA = ('gia', 'tttd', 'tts', 'vay', 'lh', 'db')


def so(x):
    m = SO.fullmatch(str(x if x is not None else ''))
    return float(m.group(1).replace(',', '.')) if m else None


def cot_ma(low):
    s = {i for i, x in enumerate(low) if MA.fullmatch(x.strip())}
    return s or None


def du_cot(low, col):
    moi = not any(MA.fullmatch(x.strip()) and not x.strip().endswith('mới') for x in low)
    return not moi or any(k in col for k in GIA + ('dt',))


def loc_dong(q):
    if 'dt' in q and so(q['dt']) is None:
        if re.match(r'\s*[^\W\d_]', str(q['dt'])): q.clear()      # diện tích là chữ -> lệch cột
        else: q.pop('dt')                                         # #REF!, #N/A
    for k in ('dtxd', 'loai', 'tcbg', 'huong'):
        if str(q.get(k, '')).startswith('#'): q.pop(k)


def _sach(kho, sanity):
    for c, q in (kho or {}).items():
        if 'dt' in q and so(q['dt']) is None:
            for k in ('dt', 'dtxd', 'loai', 'tcbg', 'huong', 'gia', 'bg', 'offers'): q.pop(k, None)
        elif q.get('gia') and q.get('dt'):
            t = {'dt': q['dt'], 'gia': q['gia']}; sanity(t)
            if 'gia' not in t:
                for k in ('gia', 'bg', 'offers'): q.pop(k, None)


def chuan(info, prev, sanity):
    for k in ('available', 'check', 'sold'): _sach((prev or {}).get(k), sanity)
    for c, rows in info.items():
        ds = [d for d in (so(r[2].get('dt')) for r in rows) if d]
        if not ds:
            for k in ('available', 'check', 'sold'):
                d = so((((prev or {}).get(k) or {}).get(c) or {}).get('dt'))
                if d: ds = [d]; break
        if not ds: continue
        dt = statistics.median(ds)
        for r in rows:
            q = r[2]
            if q.get('dt'): continue
            q['dt'] = dt; sanity(q); q.pop('dt')
