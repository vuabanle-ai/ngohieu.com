"""Tạo ảnh nhẹ cho thẻ dự án ở trang chủ: assets/the/<tên>-<mã ảnh gốc>.webp, rộng 900px (iPad màn hình 2x) và bản -600.webp cho điện thoại.
Ảnh gốc đổi thì mã đổi, tự tạo bản mới và xoá bản cũ. Máy không có Pillow thì bỏ qua, thẻ dùng ảnh gốc."""
import re, os, glob, hashlib
def chay():
    try: from PIL import Image, ImageOps
    except ImportError: print('Ảnh thẻ: không có Pillow, bỏ qua'); return
    os.makedirs('assets/the', exist_ok=True); giu = set()
    for img in dict.fromkeys(re.findall(r"\bimg:'(/[^'?]+)[^']*'", open('assets/projects.js', encoding='utf-8').read())):
        f = img.lstrip('/')
        if not os.path.exists(f): continue
        ra = 'assets/the/' + re.sub(r'[^\w-]', '-', os.path.splitext(os.path.basename(f))[0]) + '-' + hashlib.md5(open(f, 'rb').read()).hexdigest()[:8] + '.webp'
        nho = ra[:-5] + '-600.webp'; giu |= {ra, nho}
        if os.path.exists(ra) and os.path.exists(nho): continue
        try: a = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
        except Exception as e: print('Ảnh thẻ: lỗi', f, e); continue
        for w, o, q in ((900, ra, 82), (600, nho, 80)):   # thẻ khung 16:10, cắt giữa: giữ đủ w px ngang cho phần nhìn thấy
            k = min(1, max(w / a.width, w * .625 / a.height)); a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS).save(o, quality=q, method=6)
    for x in glob.glob('assets/the/*.webp'):
        if x not in giu: os.remove(x)
    print('Ảnh thẻ:', len(giu), 'ảnh,', sum(os.path.getsize(x) for x in glob.glob('assets/the/*.webp')) // 1024, 'KB')
if __name__ == '__main__': chay()
