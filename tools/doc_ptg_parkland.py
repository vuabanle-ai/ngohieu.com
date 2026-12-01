#!/usr/bin/env python3
"""In nội dung (giá trị + công thức) file mẫu phiếu tính giá The ParkLand để dựng PTG trên sa bàn (chạy trên GitHub Actions)."""
import io, urllib.request, openpyxl
FID = '1UeM5zEf5viuC9hBHvXnddQj1RpUbJc2N'
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
for u in (f'https://drive.usercontent.google.com/download?id={FID}&export=download&confirm=t', f'https://drive.google.com/uc?export=download&id={FID}'):
    try:
        data = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
        if data[:2] == b'PK': break
    except Exception as e: print('ERR', u, e)
wf = openpyxl.load_workbook(io.BytesIO(data), data_only=False)
wv = openpyxl.load_workbook(io.BytesIO(data), data_only=True)
for ws in wf.worksheets:
    print(f'===== SHEET {ws.title} {ws.max_row}x{ws.max_column} state={ws.sheet_state}')
    vs = wv[ws.title]
    for row in ws.iter_rows(max_row=min(ws.max_row, 120), max_col=min(ws.max_column, 30)):
        for c in row:
            if c.value is None: continue
            v = vs[c.coordinate].value
            s = f'{c.coordinate}: {c.value!r}'
            if isinstance(c.value, str) and c.value.startswith('='): s += f'  => {v!r}'
            print(s[:300])
