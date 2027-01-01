"""Mục "Tin tức dự án" (anh Hiếu yêu cầu 30/12/2026): bài báo xếp theo thư mục từng dự án, tóm tắt sẵn để sales copy. tools/seo.py tự gọi chay().
Dữ liệu tin-tuc-du-an/tin.json: id (năm-tháng-ngày báo đăng-<tên>), da [id dự án trong projects.js, một tin có thể thuộc nhiều dự án], ngay (ngày báo đăng), bao (tên báo), url,
tieu_de, tom_tat (viết lại bằng lời mình, không chép câu của báo, không số điện thoại), the (hashtag).
Ảnh đăng kèm 1080x1350 (anh Hiếu yêu cầu 01/01/2027, tin nào cũng phải có): anh (ảnh nền trong kho, KHÔNG lấy ảnh của báo), so (2 – 4 ô [số hoặc chữ ngắn, chú thích], phải có trong bài báo),
tuỳ chọn tren_anh (dòng to trên ảnh, không khai thì dùng tieu_de), tam, vua, cat như bai.json. Ảnh lưu ở tin-tuc-du-an/anh/<id>.jpg, đã có thì không vẽ lại; vẽ lại: python3 tools/tin_tuc_du_an.py --ve [id]. Thứ tự hiện theo ngày, mới nhất trước."""
import json, os, re, sys
from noi_dung_dang_bai import R, E, du_an, thay, ve
G = os.path.join(R, 'tin-tuc-du-an')
ng = lambda s: '/'.join(reversed(s.split('-')))

def doc():
    B, P = json.load(open(os.path.join(G, 'tin.json'), encoding='utf-8')), du_an(); ids, urls = set(), set()
    for b in B:
        loi = [k for k in ('id', 'da', 'ngay', 'bao', 'url', 'tieu_de', 'tom_tat', 'the', 'anh', 'so') if not b.get(k)]
        loi += ['không có dự án ' + d for d in b['da'] if d not in P]
        if b['id'] in ids or b['url'] in urls: loi.append('trùng id hoặc link')
        if not re.match(r'https://', b['url']): loi.append('link phải là https')
        if re.search(r'0\d{2,3}[ .]?\d{3}[ .]?\d{3}', b['tom_tat'] + b['tieu_de']): loi.append('có số điện thoại')
        if loi: raise SystemExit(f"✗ {b.get('id')}: {', '.join(loi)}")
        ids.add(b['id']); urls.add(b['url'])
    return sorted(B, key=lambda b: b['ngay'], reverse=True), P

def hinh(b, P, nhanh=False):
    return f'<img src="/tin-tuc-du-an/anh/{b["id"]}-nho.webp" width="540" height="675" alt="{E(P[b["da"][0]]["ten"])}: {E(b["tieu_de"])}"{"" if nhanh else " loading=lazy"}>'

def bai(b, P, nhanh=False):
    ten = ', '.join(f'<a href="{P[d]["url"]}">{E(P[d]["ten"])}</a>' for d in b['da'])
    return (f'<article class="nd-bai tin" id="{b["id"]}" data-da="{" ".join(b["da"])}"><div class="nd-anh">{hinh(b, P, nhanh)}</div><div class="nd-c"><p class="nd-m"><span class="nd-l bao-chi">{E(b["bao"])}</span> <span class="nd-n">{ng(b["ngay"])}</span></p>'
            f'<h2>{E(b["tieu_de"])}</h2><p class="tin-da">{ten}</p><div class="nd-loi"><div class="nd-chu">{E(b["tom_tat"])}</div>'
            f'<div class="nd-bl">📰 Đọc bài trên {E(b["bao"])}: <a href="{E(b["url"])}" target="_blank" rel="noopener">{E(b["url"])}</a></div><div class="nd-lh"></div><div class="nd-tag">{E(" ".join("#" + t for t in b["the"]))}</div></div>'
            f'<div class="nd-nut"><button type="button" class="btn red" data-v="copy">Copy bài kèm link báo</button><button type="button" class="btn dark" data-v="anh">Lưu ảnh</button><button type="button" class="btn line" data-v="nguon" data-u="{E(b["url"])}">Chỉ copy link</button></div></div></article>')

def gon(b, P):
    return (f'<a class="nd-t tin-t" href="/tin-tuc-du-an/#{b["id"]}">{hinh(b, P)}<span class="nd-b"><span><span class="nd-l bao-chi">{E(b["bao"])}</span> <span class="nd-n">{ng(b["ngay"])}</span></span>'
            f'<b>{E(P[b["da"][0]]["ten"])}</b><span class="nd-d">{E(b["tieu_de"])}</span><span class="nd-go">Lấy bài và ảnh ›</span></span></a>')

def chay(ve_lai=()):
    B, P = doc(); M = {}; kho = os.path.join(G, 'anh')
    for b in B:
        if b['id'] in ve_lai or '*' in ve_lai or not os.path.exists(os.path.join(kho, b['id'] + '.jpg')):
            try: import PIL
            except ImportError: raise SystemExit('Chưa có ảnh ' + b['id'] + ', cần chạy ở máy có Pillow')
            ve({**b, 'tieu_de': b.get('tren_anh') or b['tieu_de']}, P[b['da'][0]]['ten'], kho, 'Tin tức dự án', 'Theo ' + b['bao'])
    for b in B:
        for d in b['da']: M.setdefault(d, []).append(b)
    tm = ''.join(f'<button type="button" class="tm" data-t="{d}" aria-pressed="false"><b>{E(P[d]["ten"])}</b><span>{len(x)} tin · {ng(x[0]["ngay"])}</span></button>' for d, x in sorted(M.items(), key=lambda i: P[i[0]]['ten']))
    thay('tin-tuc-du-an/index.html', 'TT-CHON', ''.join(f'<option value="{d}">{E(P[d]["ten"])}</option>' for d in sorted(M, key=lambda d: P[d]['ten'])))
    thay('tin-tuc-du-an/index.html', 'TT-TM', tm)
    thay('tin-tuc-du-an/index.html', 'TT-BAI', '\n'.join(bai(b, P, i < 2) for i, b in enumerate(B)))
    thay('index.html', 'TT-BAI', ''.join(gon(b, P) for b in B[:4]))
    print(len(B), 'tin báo chí,', len(M), 'dự án có tin')
    return {P[d]['url']: d for d in M}

if __name__ == '__main__':
    x = sys.argv[1:]; chay(x[1:] or ['*'] if x[:1] == ['--ve'] else ())
