// Dựng tien-ich/data.js từ kết quả quét Google Maps (tools/tien-ich-quet.json)
// Dòng quét: nhóm|tên|lat,lng|Loại · địa chỉ|điện thoại|24 (mở cả ngày)
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
global.window = {}; require(R + '/am-thuc/data.js');
const AQ = window.AT_QUAN, AK = window.AT_KHU;
const raw = fs.readdirSync(R + '/tools').filter(f => /^tien-ich-quet-\d+\.txt$/.test(f)).sort().flatMap(f => fs.readFileSync(R + '/tools/' + f, 'utf8').trim().split('\n'));
const cu = fs.existsSync(R + '/tools/tien-ich-them.json') ? JSON.parse(fs.readFileSync(R + '/tools/tien-ich-them.json', 'utf8')) : [];

const LOAI = {
  'giat': ['Giặt là', '🧺', '#e7f3fb', '#145a85', /giặt|ủi|laundry|là hơi/],
  'xe': ['Rửa xe, sửa xe', '🚗', '#eef1f4', '#33414f', /rửa xe|sửa xe|gara|garage|lốp|detailing|chăm sóc xe|car ?wash|phụ tùng|bảo dưỡng|xe máy|ô tô|oto|auto|dán phim|độ xe/],
  'sieu-thi': ['Siêu thị, tạp hoá, tiện lợi', '🛒', '#eaf6ee', '#16753c', /siêu thị|tạp hóa|tạp hoá|tiện lợi|mart|circle k|family ?mart|7-eleven|ministop|bách hóa|bách hoá|thực phẩm|cửa hàng rau|đồ khô|bigc|go!|aeon|co\.?op|hàng nhập|tạp phẩm|hữu cơ|thực phẩm sạch/],
  'hoa': ['Hoa, quà tặng', '💐', '#fdeef5', '#a8326a', /hoa|quà|gift|flower|lưu niệm/],
  'showroom': ['Showroom ô tô, xe điện, nội thất', '🏬', '#f1ecff', '#5a3db5', /showroom|đại lý|xe điện|xe máy điện|vinfast|yadea|dat bike|selex|honda|toyota|hyundai|kia|mazda|ford|nội thất|furniture|đồ gỗ|sofa|thiết bị nhà bếp/],
  'y-te': ['Nhà thuốc, phòng khám', '💊', '#e9f7f4', '#0f766e', /thuốc|pharma|phòng khám|nha khoa|bệnh viện|clinic|y tế|răng|dental|xét nghiệm|long châu|an khang|pharmacity|bác sĩ|vinmec|đa khoa|sản phụ|nhi khoa|mắt|vật lý trị liệu/],
  'lam-dep': ['Cắt tóc, spa, nail', '💇', '#fff0f3', '#b4235a', /tóc|hair|barber|spa|nail|móng|làm đẹp|salon|thẩm mỹ|massage|beauty|gội|lash|nối mi|phun xăm/],
  'the-thao': ['Gym, bể bơi', '🏋️', '#fff4e6', '#b45309', /gym|fitness|yoga|bể bơi|hồ bơi|bơi|thể hình|thể dục|pilates|phòng tập|tennis|cầu lông|pickleball|boxing|võ|bóng đá|sân thể thao|dance|khiêu vũ/],
  'ngan-hang': ['Ngân hàng, ATM', '🏦', '#eef2ff', '#3730a3', /ngân hàng|atm|bank|vietcombank|techcombank|bidv|vietinbank|agribank|\bmb\b|vpbank|tpbank|\bacb\b|sacombank|hdbank|\bshb\b|ocb|vib|seabank|msb|lpbank|nam a|abbank/],
  'thu-cung': ['Thú cưng', '🐶', '#fef6e4', '#92400e', /thú cưng|pet|thú y|chó|mèo|vet\b|cún/],
  'sua-chua': ['Sửa chữa điện nước, điện lạnh', '🔧', '#eef3f8', '#3b5a7a', /sửa|điện lạnh|điện nước|điều hòa|điều hoà|máy giặt|thợ|bảo trì|bảo hành|lắp đặt|thông tắc|chống thấm|điện máy/],
  'vat-tu': ['Vật tư điện nước', '🔌', '#fefce8', '#854d0e', /vật tư|điện nước|thiết bị vệ sinh|thiết bị điện|sen vòi|bồn|đèn|điện dân dụng|ống nước|thiết bị nhà tắm|inax|toto|kim khí|ngũ kim/],
  'vlxd': ['Vật liệu xây dựng', '🧱', '#f5ede6', '#7c3a12', /vật liệu|vlxd|xi măng|sắt|thép|gạch|sơn|đá ốp|kính|nhôm|cửa cuốn|tôn|gỗ ván|thạch cao|xây dựng/],
  'khach-san': ['Khách sạn, homestay', '🏨', '#eef2ff', '#3730a3', /khách sạn|hotel|homestay|home stay|nhà nghỉ|villa|resort|căn hộ dịch vụ|apartment|motel|hostel|inn\b|lưu trú/],
  'mua-sam': ['Mua sắm', '🛍️', '#fff1f2', '#be123c', /cửa hàng|shop|store|mỹ phẩm|thời trang|quần áo|giày|túi|đồng hồ|điện thoại|điện máy|đồ gia dụng|mẹ và bé|đồ chơi|sách|văn phòng phẩm|kính|trang sức|vàng bạc|outlet|boutique|mall|trung tâm thương mại|tttm|samsonite|vali|nước hoa|đồ lót/],
  'xay-dung': ['Thiết kế – xây dựng', '📐', '#eef6f0', '#1f4a32', /thiết kế|xây dựng|kiến trúc|thi công|nội thất|construction|design|nhà thầu|cải tạo|sửa nhà/]
};
const LANG = /\b(thôn|xóm|làng)\b|an đào|lê cao|phúc thọ|trâu quỳ|lý thánh tông|đa tốn|kiêu kỵ|dương xá|cửu cao|ninh hiệp|bát tràng|ngô xuân quảng|nguyễn đức thuận|cổ bi|yên viên|đặng xá/i;
const bo = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const slug = s => bo(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const km = (a, b) => Math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 104);
const TIEN = { 'ecopark': 'ep', 'vinhomes-ocean-park-1': 'o1', 'vinhomes-ocean-park-2': 'o2', 'vinhomes-ocean-park-3': 'o3' };
// Khu chỉ có trang tiện ích (chưa có trang ẩm thực): chỉ số quét 4, 5, 6…
const KHU_THEM = {
  'vinhomes-riverside': { ten: 'Vinhomes Riverside – The Harmony', tien: 'rv', duoi: 'Long Biên, Hà Nội', nhan: /vinhomes|riverside|harmony|symphony|long biên/i },
  'vinhomes-times-city': { ten: 'Vinhomes Times City', tien: 'tc', duoi: 'Times City, Hà Nội', nhan: /times ?city|park ?hill|minh khai/i },
  'vinhomes-royal-city': { ten: 'Vinhomes Royal City', tien: 'rc', duoi: 'Thanh Xuân, Hà Nội', nhan: /royal ?city|nguyễn trãi/i }
};
for (const k in KHU_THEM) TIEN[k] = KHU_THEM[k].tien;
const MOC = []; for (const k in AQ) AQ[k].forEach(x => x.ll && !x.dong && MOC.push([x.ll, k]));
function khuCua(ll) {
  let best = null, d0 = 9; for (const [p, k] of MOC) { const d = km(p, ll); if (d < d0) { d0 = d; best = k; } }
  return d0 <= (best === 'ecopark' ? 0.45 : 0.3) ? best : null;
}
const out = { 'ecopark': [], 'vinhomes-ocean-park-1': [], 'vinhomes-ocean-park-2': [], 'vinhomes-ocean-park-3': [] };
for (const k in KHU_THEM) out[k] = [];
const thongke = { bo_loai: 0, bo_xa: 0, bo_lang: 0, trung: 0, dong: 0 };
const ids = new Set();
const KHU_I = Object.keys(AK).concat(Object.keys(KHU_THEM));
for (const r of raw) {
  const [ki, cat, n0, lls, ty, ad, ph, a24] = r.split('|');
  const n = (n0 || '').trim(); if (!LOAI[cat] || !n) continue;
  const k = KHU_I[+ki]; const ll = lls.split(',').map(Number);
  if (LANG.test((ad || '') + ' ' + n)) { thongke.bo_lang++; continue; }
  const dsk = out[k];
  const STOP = new Set('vinhomes vinhome ocean park oceanpark ecopark cua hang shop the va cs co so vin hn ha noi phong kham nha thuoc khoa spa nail hair salon toc homestay hotel khach san sieu thi mart tap hoa giat la tiem beauty sua chua xe tri lieu duong sinh noi that thiet ke xay dung kien truc cong ty gym fitness ngan atm my pham thoi trang dien thoai home studio center trung tam'.split(' '));
  const tk = t => new Set(slug(t).split('-').filter(w => w.length > 1 && !STOP.has(w) && !/^\d+$/.test(w)));
  const t1 = tk(n);
  if (dsk.some(x => (x.c === cat || km(x.ll, ll) < 0.01) && km(x.ll, ll) < 0.06 && (slug(x.n) === slug(n) || [...tk(x.n)].filter(w => t1.has(w)).length >= Math.min(2, t1.size)))) { thongke.trung++; continue; }
  let a = (ad || '').replace(/^[,\s]+/, '').trim();
  if (KHU_THEM[k]) { const T = KHU_THEM[k]; if (!a) a = T.ten; else if (!T.nhan.test(a)) a = a + ', ' + T.duoi; }
  else if (!a) a = AK[k].ten; else if (!/ecopark|ocean park|vinhomes/i.test(a)) a = a + ', ' + AK[k].ten;
  let id = TIEN[k] + '-' + slug(n); let i = 2; while (ids.has(id)) id = TIEN[k] + '-' + slug(n) + '-' + i++; ids.add(id);
  const o = { id, n, c: cat, a, ll, m: ty || '' }; if (a24 === '24') o.h = [[0, 24]];
  if (ph) o.t = ph.replace(/^(1[89]00)(\d+)$/, '$1 $2').replace(/^(0\d{3})(\d{3})(\d+)$/, '$1 $2 $3');
  dsk.push(o);
}
cu.forEach(x => { const k = x.khu; delete x.khu; const d = out[k]; const j = d.findIndex(y => y.id === x.id); if (j >= 0) d[j] = Object.assign(d[j], x); else d.push(x); });
for (const k in out) out[k].sort((a, b) => Object.keys(LOAI).indexOf(a.c) - Object.keys(LOAI).indexOf(b.c) || a.n.localeCompare(b.n, 'vi'));
const SO = {}; for (const k in AQ) SO[k] = AQ[k].filter(x => !x.dong && x.c !== 'khu').length;
const TAM = {}; for (const k in AQ) { const a = AQ[k].filter(x => x.ll).map(x => x.ll); TAM[k] = [a.reduce((s, p) => s + p[0], 0) / a.length, a.reduce((s, p) => s + p[1], 0) / a.length].map(v => +v.toFixed(5)); }
let s = '// Tiện ích khu đô thị – tự sinh bởi tools/tien-ich-build.js, không sửa tay (sửa ở tools/tien-ich-them.json)\n';
for (const k in KHU_THEM) { const a = out[k].filter(x => x.ll).map(x => x.ll); TAM[k] = a.length ? [a.reduce((s, p) => s + p[0], 0) / a.length, a.reduce((s, p) => s + p[1], 0) / a.length].map(v => +v.toFixed(5)) : null; }
s += 'window.TI_KHU = ' + JSON.stringify(Object.fromEntries(Object.keys(AK).map(k => [k, { ten: AK[k].ten, tam: TAM[k] }]).concat(Object.keys(KHU_THEM).map(k => [k, { ten: KHU_THEM[k].ten, tam: TAM[k] }]))), null, 0) + ';\n';
s += 'window.TI_SO_QUAN = ' + JSON.stringify(SO) + ';\n';
s += 'window.TI_LOAI = {\n' + Object.entries(LOAI).map(([k, v]) => "  '" + k + "': { vi: '" + v[0] + "', ic: '" + v[1] + "', mau: '" + v[2] + "', chu: '" + v[3] + "' }").join(',\n') + '\n};\n';
s += 'window.TI = {\n' + Object.entries(out).map(([k, v]) => "  '" + k + "': [\n" + v.map(x => '    ' + JSON.stringify(x)).join(',\n') + '\n  ]').join(',\n') + '\n};\n';
fs.writeFileSync(R + '/tien-ich/data.js', s);
fs.writeFileSync(R + '/tien-ich/loai.js', '// Nhóm tiện ích (tự sinh)\nwindow.TI_LOAI = {\n' + Object.entries(LOAI).map(([k, v]) => "  '" + k + "': { vi: '" + v[0] + "', ic: '" + v[1] + "' }").join(',\n') + '\n};\n');
const dem = {}; for (const k in out) { dem[k] = {}; out[k].forEach(x => dem[k][x.c] = (dem[k][x.c] || 0) + 1); }
console.log(JSON.stringify(thongke), Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])));
console.log(JSON.stringify(dem));
