#!/usr/bin/env python3
"""Gửi tin nhắn Telegram (bot "Ngô Hiếu quỹ hàng") cho anh Hiếu và những người anh cho phép.

Cần secret TELEGRAM_BOT_TOKEN trên GitHub (Settings → Secrets and variables → Actions).
Người nhận: TELEGRAM_CHAT_ID (nếu có) + mọi người trong tools/telegram-nguoi-nhan.json (nguoi_nhan).

Thêm người nhận theo số điện thoại (Telegram không cho bot nhắn theo số, nên người đó phải tự bấm Start):
  1. Thêm số vào secret TELEGRAM_SDT_DUOC_PHEP trên GitHub (các số cách nhau dấu phẩy) — KHÔNG ghi số vào kho code (kho công khai)
  2. Người đó mở bot, bấm Start → bot hỏi số → bấm "Gửi số điện thoại"
  3. Lượt `python3 tools/telegram.py dang-ky` kế tiếp (chạy 5–10 phút/lần) thấy số khớp → thêm chat_id vào nguoi_nhan.
Người đã đăng ký nhắn mã căn (vd SH22-49, /gia HK-23) → lượt dang-ky kế tiếp trả lời giá, tình trạng, đại lý (tools/tra_cuu.py).
Dùng thử:  TELEGRAM_BOT_TOKEN=... python3 tools/telegram.py "nội dung"
"""
import json, os, re, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DS_FILE = os.path.join(ROOT, 'tools', 'telegram-nguoi-nhan.json')
OLD_FILE = os.path.join(ROOT, 'tools', 'telegram-chat.json')


def _api(token, method, **params):
    data = urllib.parse.urlencode({k: (json.dumps(v) if isinstance(v, (dict, list)) else v) for k, v in params.items()}).encode() if params else None
    with urllib.request.urlopen(f'https://api.telegram.org/bot{token}/{method}', data=data, timeout=20) as r:
        return json.load(r)


def chuan(sdt):
    d = re.sub(r'\D', '', str(sdt))
    if d.startswith('84'): d = '0' + d[2:]
    elif d and not d.startswith('0'): d = '0' + d
    return d


def duoc_phep():
    return {chuan(x) for x in re.split(r'[,;\s]+', os.environ.get('TELEGRAM_SDT_DUOC_PHEP', '')) if chuan(x)}


def doc_ds():
    if os.path.exists(DS_FILE): return json.load(open(DS_FILE, encoding='utf-8'))
    ds = {'nguoi_nhan': [], 'offset': 0}
    if os.path.exists(OLD_FILE): ds['nguoi_nhan'].append(json.load(open(OLD_FILE)))
    return ds


def ghi_ds(ds):
    json.dump(ds, open(DS_FILE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def nguoi_nhan():
    ids = []
    if os.environ.get('TELEGRAM_CHAT_ID'): ids.append(str(os.environ['TELEGRAM_CHAT_ID']))
    for n in doc_ds().get('nguoi_nhan', []):
        if str(n['chat_id']) not in ids: ids.append(str(n['chat_id']))
    return ids


def send(text):
    token = os.environ.get('TELEGRAM_BOT_TOKEN')
    if not token: return False
    ok = False
    for cid in nguoi_nhan():
        try:
            for i in range(0, len(text), 3900):          # Telegram giới hạn 4096 ký tự/tin
                _api(token, 'sendMessage', chat_id=cid, text=text[i:i + 3900], parse_mode='HTML', disable_web_page_preview='true')
            ok = True
        except Exception as e:
            print('Telegram lỗi gửi', cid, ':', e, file=sys.stderr)
    if not ok: print('Telegram: chưa gửi được cho ai', file=sys.stderr)
    return ok


def dang_ky():
    """Đọc tin mới gửi tới bot: ai bấm Start thì hỏi số; ai gửi số đúng danh sách cho phép thì thêm vào người nhận."""
    token = os.environ.get('TELEGRAM_BOT_TOKEN')
    if not token: print('Thiếu TELEGRAM_BOT_TOKEN'); return
    ds = doc_ds(); da_co = {str(n['chat_id']) for n in ds['nguoi_nhan']}; ok_sdt = duoc_phep()
    if not ok_sdt: print('Chưa có secret TELEGRAM_SDT_DUOC_PHEP — chỉ trả lời, không thêm ai')
    ups = _api(token, 'getUpdates', offset=ds.get('offset', 0), timeout=0).get('result', [])
    for u in ups:
        ds['offset'] = u['update_id'] + 1
        m = u.get('message') or {}
        c = m.get('chat') or {}
        if c.get('type') != 'private': continue
        cid = str(c['id']); ten = ' '.join(filter(None, [c.get('first_name'), c.get('last_name')]))
        ct = m.get('contact')
        if ct:
            if ct.get('user_id') != (m.get('from') or {}).get('id'):
                _api(token, 'sendMessage', chat_id=cid, text='Anh/chị vui lòng gửi số điện thoại của chính mình (bấm nút bên dưới).'); continue
            if chuan(ct.get('phone_number', '')) in ok_sdt:
                if cid not in da_co:
                    ds['nguoi_nhan'].append({'chat_id': int(cid)}); da_co.add(cid)
                    print('Đã thêm 1 người nhận mới')
                _api(token, 'sendMessage', chat_id=cid, text='✅ Đã đăng ký. Từ giờ anh/chị sẽ nhận báo cáo quỹ hàng (căn mới lên quỹ, căn vừa bán, kèm đại lý) từ ngohieu.com.', reply_markup={'remove_keyboard': True})
            else:
                print('Có 1 số không nằm trong danh sách cho phép')
                _api(token, 'sendMessage', chat_id=cid, text='Số điện thoại này chưa được cấp quyền nhận báo cáo quỹ hàng. Vui lòng liên hệ anh Ngô Hiếu.', reply_markup={'remove_keyboard': True})
        elif cid in da_co and m.get('text'):
            if time.time() - m.get('date', 0) > 2 * 3600: continue          # tin quá cũ (bot chạy lại sau thời gian dài) thì bỏ
            import tra_cuu
            mas = list(dict.fromkeys(tra_cuu.tim_ma(m['text'])))[:5]
            tl = [tra_cuu.tra(x) for x in mas] or ['Anh/chị nhắn mã căn để tra giá, ví dụ: <b>SH22-49</b> hoặc <b>/gia HK-23</b> (tối đa 5 mã mỗi tin).']
            for t in tl: _api(token, 'sendMessage', chat_id=cid, text=t, parse_mode='HTML', disable_web_page_preview='true', reply_to_message_id=m.get('message_id'))
            print('Đã trả lời tra cứu', len(mas), 'mã')
        elif cid not in da_co and (m.get('text') or '').startswith('/start'):
            _api(token, 'sendMessage', chat_id=cid, text='Chào anh/chị! Để nhận báo cáo quỹ hàng ngohieu.com, vui lòng bấm nút "📱 Gửi số điện thoại" bên dưới.',
                 reply_markup={'keyboard': [[{'text': '📱 Gửi số điện thoại', 'request_contact': True}]], 'resize_keyboard': True, 'one_time_keyboard': True})
    ghi_ds(ds)
    print('Người nhận:', len(ds['nguoi_nhan']), '· tin đã đọc:', len(ups))


if __name__ == '__main__':
    if sys.argv[1:2] == ['dang-ky']: dang_ky(); sys.exit(0)
    ok = send(' '.join(sys.argv[1:]) or '✅ ngohieu.com đã kết nối Telegram. Có căn mới lên quỹ hoặc căn vừa bán, em sẽ báo anh ngay tại đây.')
    print('Đã gửi' if ok else 'CHƯA GỬI ĐƯỢC'); sys.exit(0 if ok else 1)
