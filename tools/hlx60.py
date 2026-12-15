# Gom các căn DT đất 60 m² ở Hạ Long Xanh (TĐNĐ1 = mã TĐ.., VBM1 = mã BM..) từ bảng hàng các đại lý,
# kèm link PTG và mọi cột của dòng. Ra: ra/hlx60.json
import io, json, re, urllib.request, os, sys
import openpyxl
SRC = json.load(open('tools/hlx-nguon.json', encoding='utf-8'))
CODE = re.compile(r'^(TĐ|TD|BM)\d{1,2}[A-Z]?-\d{1,3}$')
UA = {'User-Agent': 'Mozilla/5.0'}
out = {'rows': [], 'log': []}
def norm(t):
    t = re.sub(r'\s+', '', str(t or '')).upper().replace('TD', 'TĐ', 1) if str(t or '').upper().startswith('TD') else re.sub(r'\s+', '', str(t or '')).upper()
    return t
def fnum(v):
    try: return float(str(v).replace(',', '.').replace('m2', '').replace('m²', '').strip())
    except: return None
for ten, sid in SRC:
    try:
        b = urllib.request.urlopen(urllib.request.Request(f'https://docs.google.com/spreadsheets/d/{sid}/export?format=xlsx', headers=UA), timeout=120).read()
        if b[:2] != b'PK':
            b = urllib.request.urlopen(urllib.request.Request(f'https://drive.google.com/uc?export=download&id={sid}', headers=UA), timeout=120).read()
        wb = openpyxl.load_workbook(io.BytesIO(b), data_only=True)
    except Exception as e:
        out['log'].append([ten, 'lỗi', str(e)[:120]]); print(ten, 'lỗi', e, flush=True); continue
    n = 0
    for ws in wb.worksheets:
        if ws.sheet_state != 'visible': continue
        hdr = None; ci_code = ci_dt = None
        for row in ws.iter_rows():
            vals = [c.value for c in row]
            texts = [str(v).strip() if v is not None else '' for v in vals]
            up = [t.upper() for t in texts]
            if ci_code is None or any('MÃ CĂN' in t for t in up):
                if any('MÃ CĂN' in t or t in ('MÃ', 'MÃ SẢN PHẨM') for t in up):
                    hdr = texts; ci_code = next(i for i, t in enumerate(up) if 'MÃ CĂN' in t or t in ('MÃ', 'MÃ SẢN PHẨM'))
                    ci_dt = next((i for i, t in enumerate(up) if ('DT' in t or 'DIỆN TÍCH' in t) and ('ĐẤT' in t or 'DAT' in t)), None)
                    continue
            if ci_code is None or ci_code >= len(row): continue
            code = norm(vals[ci_code])
            if not CODE.match(code): continue
            dt = fnum(vals[ci_dt]) if ci_dt is not None and ci_dt < len(vals) else None
            if dt is None or abs(dt - 60) > .01: continue
            c0 = row[ci_code]
            red = False
            try:
                fc = c0.font.color.rgb if c0.font and c0.font.color else None
                fill = c0.fill.fgColor.rgb if c0.fill and c0.fill.fill_type else None
                red = bool(c0.font.strike) or (isinstance(fill, str) and fill[-6:].upper() in ('FF0000', 'E06666', 'EA9999', 'CC0000', 'F4CCCC')) or (isinstance(fc, str) and fc[-6:].upper() == 'FF0000')
            except Exception: pass
            hidden = bool(ws.row_dimensions[c0.row].hidden)
            links = [c.hyperlink.target for c in row if c.hyperlink and c.hyperlink.target]
            rec = {'dl': ten, 'tab': ws.title, 'code': code, 'cols': {(hdr[i] if hdr and i < len(hdr) and hdr[i] else f'c{i}'): (v if isinstance(v, (int, float)) else (str(v) if v is not None else None)) for i, v in enumerate(vals) if v is not None},
                   'links': links, 'red': red, 'hidden': hidden}
            out['rows'].append(rec); n += 1
    out['log'].append([ten, 'ok', n]); print(ten, 'ok', n, flush=True)
os.makedirs('ra', exist_ok=True); json.dump(out, open('ra/hlx60.json', 'w'), ensure_ascii=False, indent=0, default=str)
