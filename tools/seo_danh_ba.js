// Xuất dữ liệu quán ăn và tiện ích ra JSON cho tools/seo.py (chạy bằng node)
const path = require('path'), R = path.join(__dirname, '..'); global.window = {};
require(path.join(R, 'am-thuc/data.js')); require(path.join(R, 'tien-ich/data.js'));
const w = window, g = x => ({ n: x.n, c: x.c, a: x.a || '', m: x.m || '', t: x.t || '' });
const out = { khu: {}, at: {}, ti: {}, atl: {}, til: {} };
for (const k in w.AT_KHU) { out.khu[k] = { ten: w.AT_KHU[k].ten, full: w.AT_KHU[k].full }; out.at[k] = (w.AT_QUAN[k] || []).filter(x => !x.dong).map(g); }
for (const k in w.TI_KHU) out.ti[k] = (w.TI[k] || []).filter(x => !x.dong).map(g);
for (const c in w.AT_LOAI) out.atl[c] = w.AT_LOAI[c].vi;
for (const c in w.TI_LOAI) out.til[c] = w.TI_LOAI[c].vi;
process.stdout.write(JSON.stringify(out));
