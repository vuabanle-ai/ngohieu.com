// Liệt kê câu mô tả quán/tiện ích chưa có bản dịch trong assets/dich-noi-dung.js
// Chạy: node tools/kiem-dich.js
global.window = global;
require('../am-thuc/data.js'); require('../tien-ich/data.js'); require('../assets/dich-noi-dung.js');
const B = window.NN_ND, L = new Set(Object.keys(B).map(k => k.toLowerCase()));
const co = s => !s || L.has(String(s).toLowerCase()) || !/[a-zA-ZÀ-ỹ]/.test(s) || /^[\d.,\s–\-~kđ\/()]+$/.test(s) || String(s).split(/\s*[,;·]\s*/).every(g => !g || L.has(g.toLowerCase()) || !/[a-zA-ZÀ-ỹ]/.test(g));
const thieu = new Set();
for (const k in AT_QUAN) for (const q of AT_QUAN[k]) { if (q.dong) continue; [q.m, q.x, q.p].forEach(s => { if (!co(s)) thieu.add(s); }); (q.menu || []).forEach(m => m.forEach(s => { if (!co(s)) thieu.add(s); })); }
for (const k in TI) for (const q of TI[k]) { if (q.dong) continue; [q.m, q.x].forEach(s => { if (!co(s)) thieu.add(s); }); }
console.log(JSON.stringify([...thieu].sort(), null, 1)); console.error('Thiếu:', thieu.size);
