"""Tiện ích chung cho các auto_sync_*.py: nhận biết bảng hàng đại lý đã cũ và giữ trạng thái đã bán.

* ngay_sua(data): ngày sửa cuối của file xlsx (docProps/core.xml). File Google Sheets xuất ra thường không có
  hoặc mang giờ xuất -> không bị coi là cũ.
* qua_cu(data): file không sửa quá CU_NGAY ngày (2 tháng) -> đại lý không còn làm F1, BỎ HẲN bảng hàng đó
  (không lấy căn còn hàng, không lấy căn bôi đỏ), ví dụ QTC OCP2 sửa lần cuối 9/2025.
* giu_da_ban(prev_sold, ok, marked): căn đang "đã bán" do đại lý X bôi đỏ, lượt này X không tải được
  -> coi như X vẫn bôi đỏ (không lật lại thành còn hàng chỉ vì nguồn khác còn liệt kê).
"""
import datetime as dt, io, re, zipfile

CU_NGAY = 60   # anh Hiếu 12/2026: đại lý không cập nhật bảng hàng 2 tháng -> bỏ hẳn (trước đây 3 tháng)
BO = set()     # tên đại lý bị bỏ ở lượt chạy này: căn chỉ có ở các đại lý này thì gỡ khỏi quỹ, KHÔNG ghi đã bán


def ngay_sua(data):
    try:
        x = zipfile.ZipFile(io.BytesIO(data)).read('docProps/core.xml').decode('utf-8', 'ignore')
        m = re.search(r'<dcterms:modified[^>]*>([^<]+)<', x)
        return dt.datetime.fromisoformat(m.group(1).replace('Z', '+00:00')) if m else None
    except Exception:
        return None


def qua_cu(data, now=None):
    d = ngay_sua(data)
    if not d: return False
    if d.tzinfo is None: d = d.replace(tzinfo=dt.timezone.utc)
    return ((now or dt.datetime.now(dt.timezone.utc)) - d).days > CU_NGAY


def giu_da_ban(prev_sold, ok, marked):
    for c, v in (prev_sold or {}).items():
        why = str((v or {}).get('why', ''))
        if c in marked or not why.startswith('đại lý bôi đỏ') or ':' not in why: continue
        srcs = {s.strip() for s in why.split(':', 1)[1].split(',') if s.strip()}
        lo = srcs - ok
        if lo: marked[c] = set(lo)
