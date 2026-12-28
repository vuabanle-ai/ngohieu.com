// Phiếu tính giá tạm tính Vinhomes King Park (anh Hiếu yêu cầu 28/12/2026: căn còn hàng nào cũng hiện sẵn phiếu).
// Số liệu theo mục Chính sách bán hàng trong index.html (CĐT công bố 12/2026). Có chính sách mới thì sửa CS, TIEN_DO ở đây.
// Căn giãn xây: chiết khấu, phần cộng khi vay tính trên TIỀN ĐẤT nên phải biết tiền xây (bg.tong_xay hoặc người xem nhập). Không tự đoán tiền xây.
export const CS = { som: .08, vay: { 18: .035, 24: .08, 36: .195 }, kpbt: .005, vat: 1.078,   // vat: giá gồm VAT / giá chưa VAT, trung vị các căn bảng hàng có tách VAT; chỉ dùng khi căn không ghi VAT
  uu: [['eb', 'Early Bird: trừ 100 triệu', 'cọc trước 01/01/2027', 0, 1e8, '2027-01-01'], ['tp', 'Tiên phong: 1%', 'đủ 10% và ký TTKQ trước 01/01/2027', .01, 0, '2027-01-01'], ['bl', 'Không nhận bảo lãnh ngân hàng: 0,5%', '', .005, 0], ['kb', 'Tri ân Kinh Bắc: 2%', 'khách sống, làm việc tại Bắc Ninh', .02, 0]] };
// mỗi đợt: [mốc, % tiền nhà hoặc tiền đất, % tiền xây, 1 = thêm 5% chưa VAT của phần đó, 'cuoi' = thêm VAT của 5% và KPBT, 'nh' = ngân hàng giải ngân]
const A = [['Ký TTKQ · 01/2027', 10], ['Ký HĐMB · 03/2027 (T)', 10, 0, 1]], L3 = [['T + 2 tháng', 15], ['T + 4 tháng', 15], ['T + 6 tháng', 15]];
const XAY = [['Tiền xây · T + 16 tháng', 0, 10, 1], ...[19, 22, 24, 26].map(t => [`Tiền xây · T + ${t} tháng`, 0, 15])], XLV = [['Tiền xây · T + 13 tháng', 0, 10, 1], ...[16, 19, 21, 23].map(t => [`Tiền xây · T + ${t} tháng`, 0, 15])];
const ALV = [['Ký TTKQ · 01/2027', 10], ['04/2027', 5], ['Ký HĐMB · 07/2027 (T)', 5, 0, 1]], BG = 'Bàn giao';
export const TIEN_DO = {
  tho: { chuan: [...A, ...L3, [BG + ' · dự kiến 12/2027', 30, 0, 'cuoi']], som: [...A, ['T + 30 ngày', 70], [BG + ' · dự kiến 12/2027', 5, 0, 'cuoi']], vay: [...A, ['Ngân hàng giải ngân · T + 30 ngày', 70, 0, 'nh'], [BG + ' · dự kiến 12/2027', 5, 0, 'cuoi']] },
  gian: { chuan: [...A, ...L3, ['12/2027', 30], ...XAY, [BG, 0, 25, 'cuoi']], som: [...A, ['T + 30 ngày', 70], ...XAY, [BG, 5, 25, 'cuoi']], vay: [...A, ['Ngân hàng giải ngân · T + 30 ngày', 70, 0, 'nh'], ...XAY, [BG, 5, 25, 'cuoi']] },
  lv: { chuan: [...ALV, ...L3, ['04/2028', 30], ...XLV, [BG, 0, 25, 'cuoi']], som: null,   // bảng CĐT in các đợt cộng lại 110% tiền đất: chờ bản đúng, không chia đợt
    vay: [...ALV, ['Ngân hàng giải ngân · T + 30 ngày', 70, 0, 'nh'], ...XLV, [BG, 5, 25, 'cuoi']] } };

export function tinh({ gia, chuaVat, tcbg, khu, xay, uu = [] }, pa) {
  const gian = /giãn/i.test(tcbg || ''), nhom = gian ? khu === 'LV' ? 'lv' : 'gian' : 'tho', r = chuaVat && chuaVat < gia ? chuaVat / gia : 1 / CS.vat;
  const X = gian ? (xay > 0 && xay < gia * .9 ? xay : 0) : 0, loai = pa.startsWith('v') ? 'vay' : pa, th = +pa.slice(1), dong = [['Giá trên bảng hàng, gồm VAT', gia]];
  let T = gia;
  for (const [k, ten, , p, tien] of CS.uu) if (uu.includes(k)) { const g = p * gia + tien; T -= g; dong.push([ten.replace(/:.*/, ''), -g]) }
  const thieu = gian && !X;
  if (thieu && loai !== 'chuan') return { nhom, loai, thieu, dong, ky: null };
  const goc = gian ? T - X : T, noi = gian ? ' tiền đất' : '';
  if (loai === 'som') { const g = CS.som * goc; T -= g; dong.push([`Chiết khấu thanh toán sớm 8%${noi}`, -g]) }
  if (loai === 'vay') { const g = CS.vay[th] * goc; T += g; dong.push([`Cộng ${(CS.vay[th] * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%${noi}, lãi suất 0% ${th} tháng`, g]) }
  const kp = CS.kpbt * T * r, dat = T - X;
  let ky = TIEN_DO[nhom][loai];
  if (ky) ky = ky.map(([moc, d, x, t]) => { let s = thieu ? null : d / 100 * dat + (x || 0) / 100 * X; if (s !== null) { if (t === 1) s += .05 * (d ? dat : X) * r; if (t === 'cuoi') s += .05 * T * (1 - r) + kp }
    return { moc, nh: t === 'nh', tien: s, chu: [d ? d + '%' + (gian ? ' tiền đất' : '') : '', x ? x + '% tiền xây' : '', t === 1 ? '5% chưa VAT' : '', t === 'cuoi' ? 'VAT của 5% + KPBT' : ''].filter(Boolean).join(' + ') } });
  const nh = loai === 'vay' ? .7 * dat : 0;
  return { nhom, loai, thieu, dong, tong: T, kp, tat: T + kp, vay: nh, tuCo: nh ? T + kp - nh : 0, ky, uocVat: !(chuaVat && chuaVat < gia) };
}

const PA = [['chuan', 'Tiến độ chuẩn'], ['som', 'Thanh toán sớm'], ['v18', 'Vay 70% · 0% 18 tháng'], ['v24', 'Vay 70% · 0% 24 tháng'], ['v36', 'Vay 70% · 0% 36 tháng']];
const d = n => Math.round(n).toLocaleString('vi-VN') + ' đ';
let pa = 'chuan', uu = [], u = null, luu = null; const XN = new Map();
const $ = id => document.getElementById(id), conHan = () => CS.uu.filter(x => !x[5] || new Date() < new Date(x[5] + 'T00:00:00+07:00'));

function ghiChu(k) {
  const o = [];
  if (k.uocVat || true) o.push(`KPBT ước tính 0,5% giá chưa VAT${k.uocVat ? '; bảng hàng không tách VAT nên phần VAT là ước tính' : ''}.`);
  if (k.nhom !== 'tho') o.push('Căn giãn xây: chiết khấu, phần cộng khi vay tính trên tiền đất; tiền đất = giá bán trừ tiền xây.');
  if (k.nhom === 'lv' && k.loai === 'som') o.push('Các đợt thanh toán sớm của biệt thự Lam Viên chờ chủ đầu tư xác nhận.');
  o.push(`Đặt cọc ${u.bt ? 200 : 100} triệu, trừ vào đợt 1. T là ngày ký HĐMB. Tạm tính theo chính sách công bố 12/2026, số chính thức theo phiếu của chủ đầu tư.`);
  return o.join(' ');
}
function ve() {
  const gian = /giãn/i.test(u.tcbg || ''), dang = conHan().map(x => x[0]); uu = uu.filter(x => dang.includes(x));
  const xay = u.xay || XN.get(u.ma) || 0, k = tinh({ ...u, xay, uu }, pa);
  $('ptgTabs').innerHTML = PA.map(([a, b]) => `<button type="button" data-p="${a}"${a === pa ? ' class="on" aria-pressed="true"' : ''}>${b}</button>`).join('');
  let h = k.dong.map(([a, b]) => `<tr><td>${a}</td><td>${b < 0 ? '−' : ''}${d(Math.abs(b))}</td></tr>`).join('');
  if (k.tong) { h += `<tr class="t"><td>Tổng giá gồm VAT</td><td>${d(k.tong)}</td></tr><tr><td>Kinh phí bảo trì (ước tính)</td><td>${d(k.kp)}</td></tr><tr class="t to"><td>Tổng gồm VAT và KPBT</td><td>${d(k.tat)}</td></tr>`;
    if (k.vay) h += `<tr><td>Ngân hàng cho vay tối đa 70%${gian ? ' tiền đất' : ''}</td><td>${d(k.vay)}</td></tr><tr class="t"><td>Vốn tự có</td><td>${d(k.tuCo)}</td></tr>` }
  h = `<table class="ptgt">${h}</table>`;
  if (gian && !u.xay) h += `<form class="ptgx" id="ptgX"><label for="ptgXi">Tiền xây, gồm VAT (tỷ đồng)</label><input id="ptgXi" inputmode="decimal" autocomplete="off" placeholder="VD 2,15" value="${xay ? String(+(xay / 1e9).toFixed(3)).replace('.', ',') : ''}"><button>Tính</button></form>` + (k.thieu ? `<p class="ptgn w">Bảng hàng chưa tách tiền đất, tiền xây của căn này. Nhập tiền xây để ra ${pa === 'chuan' ? 'số tiền từng đợt' : 'giá theo phương án này'}.</p>` : '');
  if (k.ky) h += `<table class="ptgt ky"><tr><th>Đợt thanh toán</th><th>Số tiền</th></tr>${k.ky.map(x => `<tr${x.nh ? ' class="nh"' : ''}><td>${x.moc}<small>${x.chu}</small></td><td>${x.tien === null ? '–' : d(x.tien)}</td></tr>`).join('')}</table>`;
  h += `<details class="ptgu"${uu.length ? ' open' : ''}><summary>Ưu đãi thêm (chọn nếu khách đủ điều kiện)</summary>${conHan().map(([a, b, c]) => `<label><input type="checkbox" value="${a}"${uu.includes(a) ? ' checked' : ''}><span>${b}${c ? `<small>${c}</small>` : ''}</span></label>`).join('')}</details><p class="ptgn">${ghiChu(k)}</p>`;
  $('ptgBody').innerHTML = h; $('ptgDl').hidden = !k.tong; u.k = k;
}
/** c: {ma, ten, gia, chuaVat, tcbg, khu, tenKhu, dt, dtxd, bt, xay, tron} hoặc null để ẩn */
export function moPhieu(c, save) { luu = save; u = c; $('ptg').hidden = !c; if (c) ve() }
$('ptgTabs').onclick = e => { const b = e.target.closest('button'); if (b) { pa = b.dataset.p; ve() } };
$('ptgBody').onchange = e => { if (e.target.type === 'checkbox') { uu = [...$('ptgBody').querySelectorAll('input:checked')].map(x => x.value); ve() } };
$('ptgBody').onsubmit = e => { e.preventDefault(); const v = parseFloat($('ptgXi').value.replace(/\s/g, '').replace(',', '.')) * 1e9;
  if (v > 0 && v < u.gia * .9) { XN.set(u.ma, v); ve() } else { XN.delete(u.ma); ve(); if (v) document.querySelector('.ptgn.w').textContent = 'Tiền xây phải nhỏ hơn giá bán. Nhập theo đơn vị tỷ, ví dụ 2,15.' } };
$('ptgDl').onclick = () => luu(anh(), `Phieu-tinh-gia-${u.ten}.png`);

function anh() {   // chỉ ghi ngày lập, không ghi tên người, tên web
  const k = u.k, W = 1080, P = 56, cn = document.createElement('canvas'), g = cn.getContext('2d'), F = (w, s) => g.font = `${w} ${s}px "Be Vietnam Pro",Arial,sans-serif`;
  const hang = [...k.dong.map(([a, b]) => [a, (b < 0 ? '−' : '') + d(Math.abs(b))]), ['Tổng giá gồm VAT', d(k.tong), 1], ['Kinh phí bảo trì (ước tính)', d(k.kp)], ['Tổng gồm VAT và KPBT', d(k.tat), 2], ...(k.vay ? [['Ngân hàng cho vay tối đa', d(k.vay)], ['Vốn tự có', d(k.tuCo), 1]] : [])];
  const ky = k.ky && !k.thieu ? k.ky : []; F(400, 21); const cat = []; { let l = ''; for (const w of ghiChu(k).split(' ')) { if (g.measureText(l + w).width > W - 2 * P) { cat.push(l); l = '' } l += w + ' ' } cat.push(l) }
  cn.width = W; cn.height = 262 + hang.length * 58 + (ky.length ? 76 + ky.length * 74 : 0) + 40 + cat.length * 31 + 40;
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, cn.height); g.fillStyle = '#a3141c'; g.fillRect(0, 0, W, 150);
  g.fillStyle = '#fff'; F(800, 44); g.fillText('PHIẾU TÍNH GIÁ TẠM TÍNH', P, 72); F(500, 27); g.fillText('Vinhomes King Park · ' + PA.find(x => x[0] === pa)[1], P, 118);
  g.fillStyle = '#222'; F(800, 36); g.fillText(u.ten, P, 206); const tw = g.measureText(u.ten).width; F(500, 24); g.fillStyle = '#555'; g.fillText([u.tenKhu, 'đất ' + u.dt + ' m²', u.dtxd && 'sàn ' + u.dtxd + ' m²', u.tcbg].filter(Boolean).join(' · '), P + tw + 22, 205);
  let y = 262; const ke = () => { g.fillStyle = '#e3dedb'; g.fillRect(P, y + 18, W - 2 * P, 1.5) };
  const dg = (a, b, m, c) => { g.textAlign = 'left'; g.fillStyle = m === 2 ? '#a3141c' : '#222'; F(m ? 700 : 500, 25); g.fillText(a, P, y - (c ? 12 : 0)); if (c) { F(400, 20); g.fillStyle = '#6b6460'; g.fillText(c, P, y + 14) } g.textAlign = 'right'; g.fillStyle = m === 2 ? '#a3141c' : '#222'; F(m === 2 ? 800 : 700, m === 2 ? 32 : 26); g.fillText(b, W - P, y); g.textAlign = 'left' };
  for (const [a, b, m] of hang) { dg(a, b, m); ke(); y += 58 }
  if (ky.length) { y += 30; F(800, 27); g.fillStyle = '#a3141c'; g.fillText('Tiến độ thanh toán', P, y); y += 46; y += 8; for (const x of ky) { dg(x.moc, d(x.tien), 0, x.chu); y += 8; ke(); y += 66 } }
  y += 16; F(400, 21); g.fillStyle = '#555'; for (const l of cat) { g.fillText(l, P, y); y += 31 }
  g.fillText('Ngày lập ' + new Date().toLocaleDateString('vi-VN'), P, y + 6);
  return cn;
}
