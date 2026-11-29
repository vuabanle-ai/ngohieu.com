#!/usr/bin/env python3
"""Gửi tin nhắn Telegram cho anh Hiếu (bot riêng của anh).

Cần secret TELEGRAM_BOT_TOKEN trên GitHub (Settings → Secrets and variables → Actions).
Người nhận: TELEGRAM_CHAT_ID nếu có; nếu không, lấy người đầu tiên đã bấm Start với bot
(qua getUpdates) và lưu vào tools/telegram-chat.json để lần sau chỉ gửi cho người đó.
Dùng thử:  TELEGRAM_BOT_TOKEN=... python3 tools/telegram.py "nội dung"
"""
import json, os, sys, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHAT_FILE = os.path.join(ROOT, 'tools', 'telegram-chat.json')


def _api(token, method, **params):
    data = urllib.parse.urlencode(params).encode() if params else None
    with urllib.request.urlopen(f'https://api.telegram.org/bot{token}/{method}', data=data, timeout=20) as r:
        return json.load(r)


def chat_id(token):
    if os.environ.get('TELEGRAM_CHAT_ID'): return os.environ['TELEGRAM_CHAT_ID']
    if os.path.exists(CHAT_FILE): return json.load(open(CHAT_FILE))['chat_id']
    ups = _api(token, 'getUpdates').get('result', [])
    try: print('Bot:', '@' + _api(token, 'getMe')['result'].get('username', '?'), '· số tin chờ:', len(ups), file=sys.stderr)
    except Exception as e: print('getMe lỗi:', e, file=sys.stderr)
    for u in ups:
        c = (u.get('message') or u.get('my_chat_member') or {}).get('chat') or {}
        if c.get('type') == 'private':
            json.dump({'chat_id': c['id'], 'ten': ' '.join(filter(None, [c.get('first_name'), c.get('last_name')]))},
                      open(CHAT_FILE, 'w'), ensure_ascii=False)
            print('Đã lưu người nhận Telegram:', c.get('first_name'), c['id'], file=sys.stderr)
            return c['id']
    return None


def send(text):
    token = os.environ.get('TELEGRAM_BOT_TOKEN')
    if not token: return False
    try:
        cid = chat_id(token)
        if not cid:
            print('Telegram: chưa ai bấm Start với bot nên chưa gửi được', file=sys.stderr); return False
        for i in range(0, len(text), 3900):          # Telegram giới hạn 4096 ký tự/tin
            _api(token, 'sendMessage', chat_id=cid, text=text[i:i + 3900], parse_mode='HTML', disable_web_page_preview='true')
        return True
    except Exception as e:
        print('Telegram lỗi:', e, file=sys.stderr); return False


if __name__ == '__main__':
    ok = send(' '.join(sys.argv[1:]) or '✅ ngohieu.com đã kết nối Telegram. Có căn mới lên quỹ, em sẽ báo anh ngay tại đây.')
    print('Đã gửi' if ok else 'CHƯA GỬI ĐƯỢC'); sys.exit(0 if ok else 1)
