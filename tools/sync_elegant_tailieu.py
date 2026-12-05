#!/usr/bin/env python3
"""Tải tài liệu từng căn Elegant Park – MIK Thạch Bàn từ Drive F1 (link công khai) và gắn vào sa bàn.

Nguồn (tools/nguon-elegant-park.json):
  * tl_can : thư mục "1. PTG + ẢNH CHỈ CĂN" – mỗi căn 1 thư mục con (LK1-20 ...) gồm ảnh chỉ căn + phiếu tính giá
             (thư mục con "1. Đã bán" chứa các căn đã bán: chỉ lấy ảnh chỉ căn).
  * tl_tk  : thư mục "Thiết kế" – mỗi mẫu nhà 1 file PDF hồ sơ kiến trúc (mặt bằng các tầng, mặt đứng, mặt cắt).
  * mau    : tools/elegant-mau.json – bảng Mã căn -> Mẫu thiết kế (theo file "Bảng thống kê Mã căn - Mẫu thiết kế").
Kết quả: du-an/Elegant-Park-Thach-Ban/can/<MÃ>/..., tk/<MẪU>/..., tai-lieu-can.json
Xoá logo đại lý trên ảnh chỉ căn; bỏ khung tên đơn vị tư vấn trên bản vẽ.
Chạy trên GitHub Actions (cần gdown, pymupdf, pillow).
"""
import io, json, os, re, sys, shutil, tempfile, datetime, hashlib
from PIL import Image, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DA = os.path.join(ROOT, 'du-an', 'Elegant-Park-Thach-Ban')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-elegant-park.json'), encoding='utf-8'))
MAU = json.load(open(os.path.join(ROOT, 'tools', 'elegant-mau.json'), encoding='utf-8'))
CODE = re.compile(r'LK\s*(\d)\s*[-.]\s*(\d{1,2})\s*([A-Z]?)(?![0-9])', re.I)
VN_TZ = datetime.timezone(datetime.timedelta(hours=7))


def code_of(s):
    m = CODE.search(s.upper())
    return f'LK{m[1]}-{int(m[2]):02d}{m[3].upper()}' if m else None


def save_jpg(im, path, w=1600, q=82):
    im = im.convert('RGB')
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'JPEG', quality=q, optimize=True, progressive=True)


def save_webp(im, path, w=1700, q=74):
    im = im.convert('RGB')
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=q, method=6)


def bo_logo(im):
    """Ảnh chỉ căn mẫu F1 (dọc ~2000x3125): logo đại lý nằm ô thứ 3 hàng logo trên cùng -> phủ màu nền."""
    W, H = im.size
    if not (1.35 < H / W < 1.75): return im
    box = (int(.305 * W), int(.012 * H), int(.395 * W), int(.07 * H))
    ref = im.crop((int(.41 * W), int(.02 * H), int(.44 * W), int(.06 * H)))
    col = tuple(int(v) for v in ImageStat.Stat(ref.convert('RGB')).median)
    im = im.convert('RGB'); im.paste(col, box)
    return im


def pdf_imgs(path, zoom=1.6):
    import pymupdf
    d = pymupdf.open(path)
    for i, p in enumerate(d):
        pm = p.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom))
        yield i, p.get_text(), Image.frombytes('RGB', (pm.width, pm.height), pm.samples)


def trim(im, pad=16):
    g = im.convert('L').point(lambda v: 0 if v > 245 else 255)
    b = g.getbbox()
    if not b: return im
    return im.crop((max(0, b[0] - pad), max(0, b[1] - pad), min(im.width, b[2] + pad), min(im.height, b[3] + pad)))


def ten_mau(fn):
    s = os.path.splitext(fn)[0].upper()
    s = re.sub(r'^\s*\d+\s*\.\s*', '', s)            # "01. "
    s = re.sub(r'\bKT\b', ' ', s).replace('-KT', ' ').replace('KT-', ' ')
    s = re.sub(r'\s+', '', s).strip('-')
    if s.startswith('K') and not s.startswith('LK'): s = 'L' + s   # "18.K8B KT" -> LK8B
    return s


def nhan_trang(txt, st):
    t = txt.upper()
    if 'HỒ SƠ THIẾT KẾ' in t or 'BẢN VẼ THI CÔNG' in t and 'MẶT' not in t: return None
    if 'ĐỊNH VỊ' in t: return None
    if 'MẶT ĐỨNG' in t and 'NỘI THẤT TẦNG' not in t: return 'Mặt đứng'
    m = re.search(r'MẶT CẮT\s*([A-Z]-[A-Z])', t)
    if m and 'NỘI THẤT TẦNG' not in t: return f'Mặt cắt {m[1]}'
    if 'VỊ TRÍ' in t and 'MẶT BẰNG' in t: return 'Vị trí lô đất'
    if 'NỘI THẤT TUM' in t: return 'Tầng tum'
    if 'NỘI THẤT' in t:
        m = re.search(r'NỘI THẤT TẦNG\s*(\d)', t)
        st['tang'] = int(m[1]) if m else st.get('tang', 0) + 1
        return f'Tầng {st["tang"]}'
    if 'MÁI' in t and 'MẶT BẰNG' in t: return 'Mái'
    if 'MẶT ĐỨNG' in t: return 'Mặt đứng'
    m = re.search(r'MẶT CẮT\s*([A-Z]-[A-Z])', t)
    if m: return f'Mặt cắt {m[1]}'
    if 'MẶT CẮT' in t: return 'Mặt cắt'
    return None


def main():
    import gdown
    tmp = tempfile.mkdtemp()
    out = {'updated': datetime.datetime.now(VN_TZ).strftime('%H:%M %d/%m/%Y'), 'mau': MAU, 'tk': {}, 'can': {}}
    old = {}
    try: old = json.load(open(os.path.join(DA, 'tai-lieu-can.json'), encoding='utf-8'))
    except Exception: pass

    # ---- thiết kế mẫu nhà ----
    dtk = os.path.join(tmp, 'tk')
    try: ok_tk = gdown.download_folder(id=CFG['tl_tk'], output=dtk, quiet=True, remaining_ok=True)
    except Exception as e: print('Lỗi tải thiết kế:', e); ok_tk = os.path.isdir(dtk) and any(f.endswith('.pdf') for f in os.listdir(dtk))
    if ok_tk:
        for fn in sorted(os.listdir(dtk)):
            if not fn.lower().endswith('.pdf'): continue
            mau = ten_mau(fn); st = {}; pages = []
            od = os.path.join(DA, 'tk', mau)
            shutil.rmtree(od, ignore_errors=True)
            for i, txt, im in pdf_imgs(os.path.join(dtk, fn)):
                lab = nhan_trang(txt, st)
                if not lab: continue
                im = trim(im.crop((int(im.width * .062), int(im.height * .05), int(im.width * .812), int(im.height * .955))), 28)   # bỏ khung viền + khung tên bên phải
                f = f'tk/{mau}/{len(pages) + 1}.webp'
                save_webp(im, os.path.join(DA, f)); pages.append([lab, f])
            if pages and mau not in out['tk']: out['tk'][mau] = pages
            print('thiết kế', mau, len(pages), 'trang')
    else:
        out['tk'] = old.get('tk', {}); print('Không tải được thư mục thiết kế, giữ bản cũ')

    # ---- PTG + ảnh chỉ căn ----
    dcc = os.path.join(tmp, 'cc')
    # liệt kê trước rồi tải từng file: file nào không công khai / bị giới hạn thì bỏ qua, không làm hỏng cả lượt
    ok_cc = False
    try:
        lst = gdown.download_folder(id=CFG['tl_can'], output=dcc, quiet=True, remaining_ok=True, skip_download=True) or []
    except Exception as e:
        print('Không liệt kê được thư mục PTG:', e); lst = []
    for it in lst:
        try:
            os.makedirs(os.path.dirname(it.local_path), exist_ok=True)
            if gdown.download(id=it.id, output=it.local_path, quiet=True): ok_cc = True
        except Exception as e:
            print('  bỏ qua', it.path, '-', str(e)[:80])
    if ok_cc:
        shutil.rmtree(os.path.join(DA, 'can'), ignore_errors=True)
        for base, dirs, files in os.walk(dcc):
            code = code_of(os.path.basename(base))
            if not code: continue
            da_ban = 'ĐÃ BÁN' in base.upper() or 'DA BAN' in base.upper()
            rec = {'cc': None, 'ptg': []}
            for fn in sorted(files):
                p = os.path.join(base, fn); low = fn.lower(); name = os.path.splitext(fn)[0]
                ims = []
                if low.endswith(('.jpg', '.jpeg', '.png', '.webp')):
                    try: ims = [Image.open(p)]
                    except Exception: continue
                elif low.endswith('.pdf'):
                    ims = [im for _, _, im in pdf_imgs(p, 1.4)]
                else: continue
                lab = re.sub(CODE, '', name).strip(' -_.') or 'Phiếu tính giá'
                if re.search(r'chỉ\s*căn|chi\s*can', name, re.I):
                    f = f'can/{code}/chi-can.jpg'; save_jpg(bo_logo(ims[0]), os.path.join(DA, f), 1400, 84); rec['cc'] = f
                elif not da_ban:
                    for k, im in enumerate(ims):
                        f = f'can/{code}/ptg-{len(rec["ptg"]) + 1}.jpg'
                        save_jpg(im, os.path.join(DA, f), 1800, 84)
                        lab2 = re.sub(r'^PTG\s*', '', lab, flags=re.I)
                        rec['ptg'].append([('Phiếu tính giá ' + lab2).strip() + (f' ({k + 1})' if len(ims) > 1 else ''), f])
            if rec['cc'] or rec['ptg']:
                rec['ban'] = da_ban; out['can'][code] = rec
        print('tài liệu căn:', len(out['can']), 'căn')
    else:
        out['can'] = old.get('can', {}); print('Không tải được thư mục PTG + ảnh chỉ căn, giữ bản cũ')

    same = {k: old.get(k) for k in ('tk', 'can', 'mau')} == {k: out[k] for k in ('tk', 'can', 'mau')}
    if same and old.get('updated'): out['updated'] = old['updated']
    json.dump(out, open(os.path.join(DA, 'tai-lieu-can.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('KHÔNG ĐỔI' if same else 'THAY ĐỔI')


if __name__ == '__main__':
    main()
