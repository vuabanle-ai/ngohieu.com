// Sa bàn Lumière Ocean Crest: tổng mặt bằng + từng căn của tầng đang chọn đặt đúng lên mái tòa The Rise 1, The Rise 2.
// mat-bang.json (hình + thông số căn, dựng bằng tools/build_ocean_crest.py), bang-gia.json (giá dự kiến), quy-hang.json (quỹ căn tự cập nhật).
const $ = id => document.getElementById(id), D = document;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const track = (e, d) => { try { window.__track && window.__track(e, d) } catch (_) { } };
const so = v => String(v).replace('.', ',');
const ty = g => (g / 1e9).toFixed(3).replace('.', ',');
const W = 6000, H = 3610;
// đặt mặt bằng (toạ độ bản vẽ) lên ảnh tổng thể: x' = a·x − b·y + tx, y' = b·x + a·y + ty
const DAT = { R1: [1.26192, .0058, 3395.34, 724.73], R2: [1.00693, -.01428, 2919.19, 1985.82] };
const MAU = { 'Studio': ['--stu'], '1PN': ['--p1'], '1PN+': ['--p1p'], '2PN': ['--p2'], '2PN+': ['--p2p'], '3PN': ['--p3', 1], '3PN+': ['--p3p', 1], '4PN': ['--p4', 1], 'Duplex': ['--dup'] };
const LOAI = Object.keys(MAU), THU = ['01', '02', '03', '05A', '05', '06', '08A', '08', '09', '10', '11', '12', '12A', '15A', '15', '16', '18A', '18', '19', '20', '21'];
// tiện ích chính theo tổng mặt bằng của chủ đầu tư (toạ độ ảnh 2352px nhân 2,551, trừ phần cắt trên)
const TI = [['Hồ Wonder Wave Park', 1000, 235, 2], ['Hồ bán đảo Ngọc Trai', 1170, 1500, 2], ['Bể bơi 50 m', 1190, 785], ['Bể bơi trẻ em', 893, 725], ['Bể bơi thư giãn', 965, 865], ['Quảng trường, sân khấu', 1180, 925], ['Sân đa năng', 1245, 575], ['Pickleball', 1375, 580], ['Tennis', 1485, 620], ['Đường chạy bộ', 1395, 735], ['Khu trượt ván', 1098, 560], ['Sân chơi trẻ em', 965, 525], ['Vườn hạnh phúc', 655, 560], ['Vườn thú cưng', 1870, 1050], ['Sân khấu ngoài trời', 1780, 1185], ['Hồ cảnh quan', 1172, 1045], ['Vườn hương liệu', 1715, 520]];
let MB, BG, Q = { available: {}, sold: {} }, toa = 'R1', tang = '12', chon = null, loc = 'all', pa = 0, nhin = 'all';

const nhomT = (k, t) => MB[k].nhom.find(n => n.t.includes(t));
const dsT = k => MB[k].nhom.flatMap(n => n.t).sort();
const maCan = (k, t, c) => `${k}-${t}-${c}`;
const tinh = ma => Q.available[ma] ? 'con' : ma in Q.sold ? 'ban' : '';
const tam = s => { let a = 0, x = 0, y = 0; s.forEach(([p, q], i) => { const [r, t] = s[(i + 1) % s.length], c = p * t - r * q; a += c; x += (p + r) * c; y += (q + t) * c }); return [x / 3 / a, y / 3 / a] };
const pts = s => s.map(p => p.join()).join(' ');

/* ---------- vẽ ---------- */
function veCan(k, t, dam) {
  const n = nhomT(k, t), T = MB[k]; let h = `<polygon class="de" points="${pts(T.de)}"/>` + T.loi.map(s => `<polygon class="loi" points="${pts(s)}"/>`).join(''), chu = '';
  for (const u of n.o) {
    const ma = u.c ? maCan(k, t, u.c) : '', tt = ma ? tinh(ma) : '', [m, sang] = MAU[u.l], g = Q.available[ma];
    const la = u.c ? `${ma}, ${u.l}, ${so(u.tt)} m² thông thủy` : 'Tầng trên của căn Duplex';
    h += `<polygon class="can${tt === 'ban' ? ' ban' : ''}${loc !== 'all' && u.l !== loc ? ' mo' : ''}${ma && ma === chon ? ' chon' : ''}" ${ma ? `data-ma="${ma}" role="button" aria-label="${esc(la)}"` : ''} style="fill:var(${m})" points="${pts(u.s)}"><title>${esc(la)}${g ? ' · ' + ty(g.gia) + ' tỷ' : tt === 'ban' ? ' · đã bán' : ''}</title></polygon>`;
    const [x, y] = tam(u.s), s = sang && tt !== 'ban' ? ' sang' : '';
    chu += `<text class="ma${s}" x="${x.toFixed(1)}" y="${(y - 1).toFixed(1)}" font-size="${dam ? 13 : 14}">${u.c || 'Duplex'}</text><text class="lo2${s}" x="${x.toFixed(1)}" y="${(y + 11).toFixed(1)}" font-size="9">${g ? ty(g.gia) : u.c ? u.l : 'tầng trên'}</text>`;
  }
  const c = chon && n.o.find(u => u.c && maCan(k, t, u.c) === chon); if (c) h += `<polygon class="can chon" style="fill:none;pointer-events:none" points="${pts(c.s)}"/>`;
  return h + chu;
}
function veSan() {
  let h = '';
  for (const k of ['R1', 'R2']) {
    const [a, b, x, y] = DAT[k], t = nhomT(k, tang) ? tang : '04';
    h += `<g transform="matrix(${a} ${b} ${-b} ${a} ${x} ${y})" data-k="${k}">${veCan(k, t, 1)}${nhin === k ? '' : `<polygon class="vung" data-vao="${k}" points="${pts(MB[k].de)}"><title>Xem từng căn ${MB[k].ten}</title></polygon>`}</g>`;
  }
  $('ve').innerHTML = h + '<g id="nhan"></g>'; veNhan();
}
// nhãn giữ cỡ chữ cố định trên màn hình
let nhanCu = 0;
function veNhan() {
  const g = $('nhan'); if (!g) return; const f = 1 / V.k; nhanCu = V.k; const px = 2.551, K = (x, y) => [x * px, y * px - 390], hep = box.clientWidth < 700;
  const cho = []; const nhan = (t, x, y, nen, chu, fs = 13.5, att = '') => { const w = (t.length * fs * .6 + 18) * f, c = (fs + 13) * f; x = Math.max(w / 2 + 6 * f, Math.min(W - w / 2 - 6 * f, x)); if (cho.some(o => Math.abs(o[0] - x) < (o[2] + w) / 2 + 4 * f && Math.abs(o[1] - y) < (o[3] + c) / 2 + 3 * f)) return ''; cho.push([x, y, w, c]); return `<g ${att}><rect x="${x - w / 2}" y="${y - c / 2}" width="${w}" height="${c}" rx="${7 * f}" fill="${nen}"/><text x="${x}" y="${y + fs * .36 * f}" font-size="${fs * f}" font-weight="700" fill="${chu}">${esc(t)}</text></g>` };
  let h = '';
  if (nhin === 'all') {
    for (const [x, y] of [[490, 700], [900, 1110]]) h += nhan('Chưa mở bán', ...K(x, y), '#4b5157', '#fff', hep ? 12 : 13.5);
    h += nhan(MB.R1.ten, ...K(1868, 640), '#e31b23', '#fff', hep ? 13 : 16, 'data-vao="R1" style="cursor:pointer"') + nhan(MB.R2.ten, ...K(1420, 1165), '#e31b23', '#fff', hep ? 13 : 16, 'data-vao="R2" style="cursor:pointer"');
    for (const [t, x, y, m] of TI) if (m || V.k > (hep ? .3 : .18)) h += nhan(t, ...K(x, y), m ? '#0b5563' : 'rgba(255,255,255,.94)', m ? '#fff' : '#1d2023', hep ? 12 : 13.5);
  }
  g.innerHTML = h;
}

/* ---------- khung nhìn ---------- */
const box = $('khung'), V = { k: .2, x: 0, y: 0 };
const kMin = () => Math.min(box.clientWidth / W, box.clientHeight / H);
function ap() {
  const w = box.clientWidth, h = box.clientHeight; V.k = Math.max(kMin(), Math.min(3.2, V.k)); const iw = W * V.k, ih = H * V.k;
  V.x = iw <= w ? (w - iw) / 2 : Math.min(0, Math.max(w - iw, V.x)); V.y = ih <= h ? (h - ih) / 2 : Math.min(0, Math.max(h - ih, V.y));
  const l = $('lop'); l.style.width = iw + 'px'; l.style.height = ih + 'px'; l.style.transform = `translate(${V.x}px,${V.y}px)`;
  if (V.k * (window.devicePixelRatio || 1) > .42) net(); if (Math.abs(V.k / nhanCu - 1) > .04) veNhan();
}
let coNet = 0; function net() { if (coNet) return; coNet = 1; const i = new Image(); i.onload = () => { $('nen').src = i.src }; i.onerror = () => { coNet = 0 }; i.src = 'tong-the-net.webp' }
function phong(f, cx = box.clientWidth / 2, cy = box.clientHeight / 2) { const k = Math.max(kMin(), Math.min(3.2, V.k * f)), r = k / V.k; V.x = cx - (cx - V.x) * r; V.y = cy - (cy - V.y) * r; V.k = k; ap() }
function khung(x0, y0, x1, y1, le) { const w = box.clientWidth, h = box.clientHeight, tr = le ? 112 : 0, d = le ? 12 : 0, c = le && w > 700 ? 44 : 0; V.k = Math.min((w - d * 2) / (x1 - x0), (h - tr - d - c) / (y1 - y0)); V.x = w / 2 - (x0 + x1) / 2 * V.k; V.y = tr + (h - tr - d - c) / 2 - (y0 + y1) / 2 * V.k; ap() }
function toiKhung() {
  if (nhin === 'all') { const w = box.clientWidth, h = box.clientHeight; if (w / h > 1) { V.k = Math.max(w / W, h / H); V.x = w / 2 - W / 2 * V.k; V.y = h / 2 - 1750 * V.k; ap() } else khung(640, 0, 5360, H); return }
  const [a, b, tx, ty0] = DAT[nhin], [x, y, w, h] = MB[nhin].khung; khung(a * x - b * y + tx, b * x + a * y + ty0, a * (x + w) - b * (y + h) + tx, b * (x + w) + a * (y + h) + ty0, 1);
}
function chuyen(n) { nhin = n; D.querySelectorAll('[data-nhin]').forEach(b => { b.classList.toggle('on', b.dataset.nhin === n); b.setAttribute('aria-pressed', b.dataset.nhin === n) }); if (n !== 'all' && n !== toa) doiToa(n); $('tangdk').hidden = $('cg').hidden = n === 'all'; veSan(); toiKhung() }

const tro = new Map(); let di = 0, dau = null, kc = 0;
box.addEventListener('pointerdown', e => { if (e.target.closest('.dk,.ph,.bc-tom,#tmh')) return; tro.set(e.pointerId, [e.clientX, e.clientY]); if (tro.size === 1) { di = 0; dau = e.target } else di = 99; kc = 0; box.classList.add('keo') });
addEventListener('pointermove', e => {
  const p = tro.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1];
  if (tro.size === 1) { di += Math.hypot(dx, dy); if (di > 6) { V.x += dx; V.y += dy; ap() } }
  tro.set(e.pointerId, [e.clientX, e.clientY]);
  if (tro.size === 2) { const [a, b] = [...tro.values()], r = box.getBoundingClientRect(), d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (kc) { V.x += dx / 2; V.y += dy / 2; phong(d / kc, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top) } kc = d }
});
const tha = e => { if (!tro.delete(e.pointerId)) return; kc = 0; if (!tro.size) box.classList.remove('keo'); if (e.type === 'pointerup' && !tro.size && di <= 6 && dau) bam(dau); if (!tro.size) dau = null };
addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
box.addEventListener('wheel', e => { if (e.target.closest('.bc-tom')) return; e.preventDefault(); const r = box.getBoundingClientRect(); phong(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX - r.left, e.clientY - r.top) }, { passive: false });
function bam(el) { const v = el.closest && el.closest('[data-vao]'); if (v) return chuyen(v.dataset.vao); const c = el.closest && el.closest('[data-ma]'); if (c) moCan(c.dataset.ma) }

/* ---------- phần dưới ---------- */
function doiToa(k) { toa = k; if (!nhomT(k, tang)) tang = '04'; if (chon && !chon.startsWith(k)) dong(); veDuoi() }
function doiTang(t) { tang = t; if (chon && chon.split('-')[1] !== t) dong(); veSan(); veMB(); $('tSel').value = t }
function veMB() {
  const [x, y, w, h] = MB[toa].khung; $('mbT').textContent = `Mặt bằng tầng ${tang} ${MB[toa].ten}`;
  $('plan').innerHTML = `<svg viewBox="${x} ${y} ${w} ${h}" role="group" aria-label="Mặt bằng tầng ${tang} ${MB[toa].ten}">${veCan(toa, tang)}</svg>`;
}
function veBang() {
  const N = MB[toa].nhom.slice().reverse(); let h = '<table class="g"><tbody>';
  for (const n of N) {
    const o = n.o.filter(u => u.c).sort((a, b) => THU.indexOf(a.c) - THU.indexOf(b.c));
    h += `<tr><th class="t" scope="col">Tầng</th>${o.map(u => `<th scope="col">${u.c}<small>${u.l}</small><small>${so(u.tt)} m²</small></th>`).join('')}</tr>`;
    for (const t of n.t.slice().reverse()) h += `<tr><th class="t" scope="row">${t}</th>${o.map(u => { const ma = maCan(toa, t, u.c), s = tinh(ma), g = Q.available[ma], [m, sg] = MAU[u.l]; return `<td><button type="button" data-ma="${ma}" class="${s === 'ban' ? 'ban' : sg ? 'trang' : ''}${g && g.dq ? ' dq' : ''}${loc !== 'all' && u.l !== loc ? ' mo' : ''}${ma === chon ? ' chon' : ''}" style="background:var(${m})" aria-label="${ma}, ${u.l}${g ? ', ' + ty(g.gia) + ' tỷ' : s ? ', đã bán' : ', chưa có giá'}">${g ? ty(g.gia).slice(0, -1) : s ? 'bán' : '·'}</button></td>` }).join('')}</tr>`;
  }
  $('gw').innerHTML = h + '</tbody></table>';
}
function veDuoi() {
  D.querySelectorAll('[data-toa]').forEach(b => { b.classList.toggle('on', b.dataset.toa === toa); b.setAttribute('aria-pressed', b.dataset.toa === toa) });
  const dem = {}; let tong = 0; MB[toa].nhom.forEach(n => n.o.forEach(u => { if (u.c) { dem[u.l] = (dem[u.l] || 0) + n.t.length; tong += n.t.length } }));
  const con = Object.entries(Q.available).filter(([m]) => m.startsWith(toa)), T = dsT(toa);
  $('tomTat').innerHTML = `<b>${tong} căn hộ</b> từ tầng ${T[0]} đến tầng ${T[T.length - 1]}. ` + (con.length ? `Bảng hàng đang có <b>${con.length} căn</b>, giá từ <b>${ty(Math.min(...con.map(x => x[1].gia)))} tỷ</b>.` : 'Bảng hàng hiện chưa có giá từng căn, web sẽ tự hiện giá ngay khi có.');
  $('gwNote').textContent = con.length ? 'Số trong ô là giá tỷ đồng, đã gồm VAT và KPBT. Ô có dấu chấm: chưa có thông tin trên bảng hàng. ★ là quỹ độc quyền.' : 'Màu ô theo loại căn. Dấu chấm: chưa có thông tin trên bảng hàng. Bấm vào ô để xem thông số căn.';
  $('chips').innerHTML = `<button type="button" data-l="all" aria-pressed="${loc === 'all'}" class="${loc === 'all' ? 'on' : ''}">Tất cả</button>` + LOAI.filter(l => dem[l]).map(l => `<button type="button" data-l="${l}" aria-pressed="${loc === l}" class="${loc === l ? 'on' : ''}"><i style="background:var(${MAU[l][0]})"></i>${l} (${dem[l]} căn)</button>`).join('');
  $('tSel').innerHTML = T.slice().reverse().map(t => `<option${t === tang ? ' selected' : ''}>${t}</option>`).join('');
  veBang(); veMB();
}
function veGia() {
  D.querySelectorAll('[data-pa]').forEach(b => { b.classList.toggle('on', +b.dataset.pa === pa); b.setAttribute('aria-pressed', +b.dataset.pa === pa) });
  const s = v => v.toFixed(3).replace('.', ',');
  $('bgs').innerHTML = BG.nhom.map(n => `<div><h3>${n.ten}</h3><table><tr><th>Loại căn</th><th>Tim tường</th><th>Khoảng giá</th></tr>${n.d.map(d => `<tr><td>${d[0]}</td><td>${d[1] === d[2] ? so(d[1]) : so(d[1]) + ' – ' + so(d[2])} m²</td><td>${s(d[3 + pa * 2])} – ${s(d[4 + pa * 2])}</td></tr>`).join('')}</table></div>`).join('');
}
// dòng giá dự kiến của một căn: đúng loại + đúng diện tích tim tường, ưu tiên nhóm view của căn
function giaDK(u) {
  const nv = /Wonder/.test(u.v) ? 'W' : /Ngọc Trai/.test(u.v) ? 'N' : 'K'; let r = null;
  for (const n of BG.nhom) for (const d of n.d) if (d[0] === u.l && u.tim >= d[1] - .05 && u.tim <= d[2] + .05 && (!r || n.k === nv)) r = { n, d, dung: n.k === nv };
  return r;
}
function moCan(ma) {
  const [k, t, c] = ma.split('-'), n = MB[k] && nhomT(k, t), u = n && n.o.find(x => x.c === c); if (!u) return false;
  const doi = k !== toa; chon = ma; toa = k; tang = t; if (doi || nhin !== k) { nhin = k; D.querySelectorAll('[data-nhin]').forEach(b => b.classList.toggle('on', b.dataset.nhin === k)); $('tangdk').hidden = $('cg').hidden = false; toiKhung() }
  veSan(); veDuoi(); setTimeout(() => loRa(u, k), 130);
  const g = Q.available[ma], s = tinh(ma), tg = $('cTag'); tg.textContent = g ? (g.dq ? 'Còn hàng, quỹ độc quyền' : 'Còn hàng') : s ? 'Đã bán' : 'Chưa có giá trên bảng hàng'; tg.className = 'tag ' + (g ? 'con' : s ? 'ban' : '');
  $('cTen').textContent = ma; $('cGia').textContent = g ? `${ty(g.gia)} tỷ, gồm VAT và KPBT` : '';
  const R = [['Loại căn', u.l + (u.l === '4PN' ? ' (thang máy riêng)' : '')], ['Thông thủy', so(u.tt) + ' m²' + (u.tt2 ? ' + ' + so(u.tt2) + ' m²' : '')], ['Tim tường', so(u.tim) + ' m²' + (u.tim2 ? ' + ' + so(u.tim2) + ' m²' : '')], ['Hướng ban công', u.h], ['Tầng', t + (u.tt2 ? ' và ' + (+t + 1) : '')], ['View', u.v], ['Tòa', MB[k].ten]];
  if (g) R.unshift(['Giá', ty(g.gia) + ' tỷ']);
  $('cDl').innerHTML = R.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  const p = giaDK(u), v = x => x.toFixed(3).replace('.', ',');
  $('cBg').innerHTML = p ? `<h3>Khoảng giá dự kiến của loại căn này</h3><table>${[['Theo tiến độ', 3], ['Vay hỗ trợ lãi suất', 5], ['Thanh toán sớm', 7]].map(([a, i]) => `<tr><td>${a}</td><td>${v(p.d[i])} – ${v(p.d[i + 1])} tỷ</td></tr>`).join('')}</table>` : '';
  $('cNote').textContent = p ? `Bảng giá dự kiến tháng 7/2026, gồm VAT và KPBT, nhóm ${p.n.ten.toLowerCase().replace('wonder wave park', 'Wonder Wave Park').replace('ngọc trai', 'Ngọc Trai')}${p.dung ? '' : ' (bảng giá chưa có dòng riêng cho view của căn này)'}.` : 'Loại căn này chưa có trong bảng giá dự kiến, anh chị nhắn Zalo để hỏi giá.';
  $('card').hidden = false; track('xem_can', { code: ma }); return true;
}
// thẻ tóm tắt nổi che mất căn vừa chọn thì kéo sa bàn cho căn hiện ra
function loRa(u, k) {
  const t = D.querySelector('.bc-tom'); if (!t || t.hidden || chon === null) return; const [a, b, tx, ty0] = DAT[k], X = [], Y = [];
  for (const [x, y] of u.s) { X.push((a * x - b * y + tx) * V.k + V.x); Y.push((b * x + a * y + ty0) * V.k + V.y) }
  const r = t.getBoundingClientRect(), o = box.getBoundingClientRect(), x0 = r.left - o.left, y0 = r.top - o.top, mx = Math.max(...X), my = Math.max(...Y), le = 14;
  if (mx < x0 - 4 || my < y0 - 4) return; if (x0 < 60) V.y -= my - y0 + le; else V.x -= mx - x0 + le; apTuDo();
}
function apTuDo() { $('lop').style.transform = `translate(${V.x}px,${V.y}px)` }
function dong() { if (!chon) return; chon = null; $('card').hidden = true; veSan(); veBang(); veMB() }

/* ---------- sự kiện ---------- */
D.addEventListener('click', e => {
  const b = e.target.closest('button,[data-to],#plan [data-ma]'); if (!b) return; const d = b.dataset;
  if (d.nhin) { if (chon && !chon.startsWith(d.nhin)) dong(); chuyen(d.nhin) } else if (d.z) phong(+d.z);
  else if (d.t) { const T = dsT(toa), i = T.indexOf(tang) + +d.t; if (T[i]) doiTang(T[i]) }
  else if (d.toa) { doiToa(d.toa); if (nhin !== 'all') chuyen(d.toa); else veSan() } else if (d.l) { loc = d.l; veDuoi(); veSan() } else if (d.pa) { pa = +d.pa; veGia() }
  else if (d.ma) moCan(d.ma); else if ('to' in d) { const z = $('zoom'), i = z.querySelector('img'); i.src = b.src; i.alt = b.alt; z.hidden = false; $('zoomX').focus() }
});
$('tSel').onchange = e => doiTang(e.target.value); $('cardX').onclick = dong;
$('zoom').onclick = () => { $('zoom').hidden = true }; addEventListener('keydown', e => { if (e.key === 'Escape') $('zoom').hidden = true });
$('srch').onsubmit = e => {
  e.preventDefault(); const m = $('q').value.toUpperCase().replace(/[\s._]+/g, '-').match(/^(?:THE-?)?(?:RISE-?|R-?)?([12])-?(\d{1,2})-?(\d{2}A?)$/); const ma = m && `R${m[1]}-${m[2].padStart(2, '0')}-${m[3]}`;
  if (ma && moCan(ma)) $('qm').textContent = ''; else $('qm').textContent = 'Không thấy mã căn này. Gõ theo dạng R1-12-05A: tòa, tầng, số căn.';
};
let rong = 0; new ResizeObserver(() => { if (!MB) return; if (Math.abs(box.clientWidth - rong) > 40 || D.documentElement.classList.contains('tmh-bat') !== !!box.dataset.full) { rong = box.clientWidth; box.dataset.full = D.documentElement.classList.contains('tmh-bat') ? '1' : ''; toiKhung() } else ap() }).observe(box);

/* ---------- dữ liệu ---------- */
const lay = f => fetch(f, { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json() });
function nhan(q) { Q = { ...q, available: q.available || {}, sold: q.sold || {} }; window.SB_Q = Object.keys(Q.available).length ? Q : undefined; const n = Object.keys(Q.available).length; $('upd').textContent = (n ? `Còn ${n} căn, cập nhật ` : 'Chưa có giá từng căn, kiểm tra ') + (q.updated || '') }
const docQuy = () => lay('quy-hang.json?t=' + Math.floor(Date.now() / 60000)).then(nhan);
Promise.all([lay('mat-bang.json?v=1'), lay('bang-gia.json?v=1'), docQuy().catch(() => { $('upd').textContent = '' })]).then(([m, g]) => {
  MB = m; BG = g; $('cg').innerHTML = LOAI.map(l => `<span><i style="background:var(${MAU[l][0]})"></i>${l}</span>`).join('');
  const p = new URLSearchParams(location.search), ma = (p.get('can') || '').toUpperCase(); rong = box.clientWidth;
  veDuoi(); veGia(); chuyen(MB[p.get('toa')] ? p.get('toa') : 'all'); if (ma) moCan(ma);
  setInterval(() => { if (!D.hidden) docQuy().then(() => { veSan(); veDuoi() }).catch(() => { }) }, 5 * 60 * 1000);
}).catch(() => { $('gw').innerHTML = '<p>Chưa tải được dữ liệu sa bàn. Anh chị tải lại trang giúp em.</p>' });
