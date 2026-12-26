// Sa bàn Masteri Grand Coast: 3D (sa-ban-3d.js) và 2D. Bản 2D: tổng mặt bằng + bản vẽ tầng của chủ đầu tư đặt đúng lên mái 7 tòa L1, Z1, L2, Z2, L3, Z3, L4.
// mat-bang.json (hình + thông số căn, dựng bằng tools/build_grand_coast.py), mb/<tòa>-<a|b|c>.webp (bản vẽ), quy-hang.json (quỹ căn).
const $ = id => document.getElementById(id), D = document;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const track = (e, d) => { try { window.__track && window.__track(e, d) } catch (_) { } };
const so = v => String(v).replace('.', ','), ty = g => (g / 1e9).toFixed(3).replace('.', ',');
const W = 4289, H = 1528, LE = 14;
// đặt bản vẽ lên ảnh tổng thể: x' = k·x + tx, y' = k·y + ty
const DAT = { L1: [.328, 603.4, 188], Z1: [.3695, 1004.5, 465.7], L2: [.328, 1502.7, 188], Z2: [.3695, 2052.5, 465.7], L3: [.328, 2734, 188], Z3: [.3695, 3014.3, 465.7], L4: [.328, 3454, 188] };
const PK = { W: ['The Wave', ['L1', 'Z1', 'L2'], [640, 250, 2330, 1000]], S: ['The Sand', ['Z2', 'L3', 'Z3', 'L4'], [2250, 250, 4130, 1000]] };
const MAU = { 'Studio': '--stu', '1PN': '--p1', '1PN+': '--p1p', '2PN': '--p2', '2PN+': '--p2p', '3PN': '--p3', '4PN': '--p4', 'Duplex': '--dup' };
const LOAI = Object.keys(MAU), THU = '01 02 03 05A 05 06 08A 08 09 10 11 12 12A 15A 15 16 18A 18 19 20 21 22'.split(' ');
const TI = [['Hồ Wonder Wave Park', 1900, 800, 2], ['Bãi cát ven hồ', 1300, 672, 2], ['Bể bơi Olympic 50 m', 1115, 493], ['Bể bơi trẻ em', 1043, 420], ['Bể bơi vô cực', 1790, 480], ['Công viên nước', 1606, 425], ['Pickleball', 838, 248], ['Bóng rổ', 2066, 235], ['Futsal mini', 2114, 235], ['Thảm cỏ trung tâm', 610, 395], ['Quảng trường', 1310, 372], ['Vườn thú cưng', 1322, 222], ['Suối cảnh quan', 1510, 245], ['Hồ cảnh quan', 2290, 455], ['Sân chơi nước', 470, 482], ['Bãi cỏ đón khách', 2240, 385]];
const TT = { con: 'Còn hàng', check: 'Check admin', ban: 'Đã bán' };
let MB, Q = { available: {}, check: {}, sold: {} }, toa = 'L1', tang = '12', chon = null, loc = 'all', nhin = 'all', qT = 'all', qL = 'all', qS = 'all', het = false, tap = null, lanL = 0; // tap: các căn khớp thanh lọc (assets/loc-can.js), null là không lọc
let G = null, b3 = false, cat = false; // lớp 3D; đang xem 3D; đang cắt tầng (3D)

const nhomT = (k, t) => MB[k].nhom.find(n => n.t.includes(t)), dsT = k => MB[k].nhom.flatMap(n => n.t).sort(), maCan = (k, t, c) => `${k}-${t}-${c}`;
const tinh = ma => Q.available[ma] ? 'con' : Q.check[ma] ? 'check' : ma in Q.sold ? 'ban' : '';
const gi = ma => Q.available[ma] || Q.check[ma], gt = ma => { const g = gi(ma); return g && g.gia ? ty(g.gia) + ' tỷ' : '' }; // giá theo tiến độ, gồm VAT và KPBT
const tam = s => { let a = 0, x = 0, y = 0; s.forEach(([p, q], i) => { const [r, t] = s[(i + 1) % s.length], c = p * t - r * q; a += c; x += (p + r) * c; y += (q + t) * c }); return [x / 3 / a, y / 3 / a] };
const pts = s => s.map(p => p.join()).join(' ');
const dt = u => so(u.tt) + (u.tt2 ? ' + ' + so(u.tt2) : '') + ' m²', phu = u => `${u.l} · ${dt(u)}`;

/* ---------- vẽ ---------- */
function veCan(k, t) {
  const n = nhomT(k, t), T = MB[k], [x, y, w, h0] = T.khung;
  let h = n.a ? `<image href="mb/${n.a}.webp" x="${x - LE}" y="${y - LE}" width="${w + 2 * LE}" height="${h0 + 2 * LE}"/>` : `<polygon class="hanh" points="${pts(T.nen)}"/>` + T.loi.map(s => `<polygon class="loi" points="${pts(s)}"/>`).join('');
  for (const u of n.o) {
    const ma = u.c ? maCan(k, t, u.c) : '', s = ma ? tinh(ma) : '', la = ma ? `${ma}, ${u.l}, ${so(u.tt)} m² thông thủy` : 'Tầng trên của căn Duplex';
    h += `<polygon class="can ${n.a ? 'anh' : 've'}${ma ? '' : ' tren'}${s ? ' ' + s : ''}${loc !== 'all' && u.l !== loc ? ' mo' : ''}${ma && ma === chon ? ' chon' : ''}" ${ma ? `data-ma="${ma}" role="button" aria-label="${esc(la)}"` : ''} style="fill:var(${MAU[u.l]})" points="${pts(u.s)}"><title>${esc(la)}${gt(ma) ? ' · ' + gt(ma) : ''}${s ? ' · ' + TT[s] : ''}</title></polygon>`;
  }
  return h;
}
const coToa = () => !!DAT[nhin];
function veSan() {
  if (b3) { G.capNhat(); datNhan(); veTang(); return }
  let h = '';
  for (const k in DAT) { const [a, x, y] = DAT[k]; h += `<g transform="matrix(${a} 0 0 ${a} ${x} ${y})">${nhin === k ? veCan(k, tang) : `<polygon class="vung" data-vao="${k}" points="${vien(k)}"><title>Xem từng căn ${MB[k].ten}</title></polygon>`}</g>` }
  $('ve').innerHTML = h + '<g id="nhan"></g>'; veNhan(); datNhan();
}
// viền tòa để bấm vào từ toàn cảnh
const VIEN = {}; function vien(k) {
  if (VIEN[k]) return VIEN[k]; const l = k[0] === 'L', g = k === 'L1' || k === 'L3' || k === 'Z3', ax = l ? 2162 : 2171;
  const p = l ? [[500, 387], [1283, 387], [1410, 460], [1700, 965], [1709, 990], [1680, 1038], [1448, 1166], [1400, 1137], [1212, 802], [1100, 726], [492, 732], [446, 702], [440, 574], [451, 440]] : [[876, 166], [1160, 166], [1160, 583], [1295, 583], [1295, 1204], [1010, 1204], [1010, 803], [876, 803]];
  return VIEN[k] = pts(g ? p.map(([x, y]) => [ax - x, y]) : p);
}
// nhãn tòa, tiện ích giữ cỡ chữ cố định trên màn hình
let nhanCu = 0;
function veNhan() {
  const g = $('nhan'); if (!g) return; const f = 1 / V.k; nhanCu = V.k; const px = 1.665, hep = box.clientWidth < 700, cho = [];
  const nhan = (t, x, y, nen, chu, fs, att = '') => { const w = (t.length * fs * .6 + 18) * f, c = (fs + 13) * f; x = Math.max(w / 2 + 6 * f, Math.min(W - w / 2 - 6 * f, x)); if (cho.some(o => Math.abs(o[0] - x) < (o[2] + w) / 2 + 4 * f && Math.abs(o[1] - y) < (o[3] + c) / 2 + 3 * f)) return ''; cho.push([x, y, w, c]); return `<g ${att}><rect x="${x - w / 2}" y="${y - c / 2}" width="${w}" height="${c}" rx="${7 * f}" fill="${nen}"/><text x="${x}" y="${y + fs * .36 * f}" font-size="${fs * f}" font-weight="700" fill="${chu}">${esc(t)}</text></g>` };
  let h = '';
  if (!coToa()) {
    for (const k in DAT) { const [a, x, y] = DAT[k], [kx, ky, kw, kh] = MB[k].khung, l = k[0] === 'L'; h += nhan(V.k > (hep ? .2 : .24) ? MB[k].ten : k, x + (kx + kw * (l ? (k === 'L1' || k === 'L3' ? .55 : .45) : .5)) * a, y + (ky + kh * (l ? .24 : .5)) * a, '#e31b23', '#fff', hep ? 13 : 16, `data-vao="${k}" style="cursor:pointer"`) }
    for (const [t, x, y, m] of TI) if (m === 2 || V.k > (hep ? .42 : .36)) h += nhan(t, x * px, y * px, m ? '#0b5563' : 'rgba(255,255,255,.94)', m ? '#fff' : '#1d2023', hep ? 11.5 : 13);
  }
  g.innerHTML = h;
}
// mã căn ngoài mép tòa
let N = null; const chieu = p => [p[0] * V.k + V.x, p[1] * V.k + V.y];
const dsNhan = (k, t) => { const [a, x, y] = DAT[k]; return nhomT(k, t).o.filter(u => u.c).map(u => { const ma = maCan(k, t, u.c), s = tinh(ma); return { ma, ten: ma, phu: dt(u) + (gt(ma) ? `</i><i>${gt(ma)}` : s === 'ban' ? '</i><i>Đã bán' : ''), tt: tap && !tap.has(ma) ? '' : s, uu: ma === chon ? 9 : s === 'con' ? 4 : s === 'check' ? 3 : 1, on: ma === chon, mo: loc !== 'all' && u.l !== loc, p: u.s.map(([p, q]) => [p * a + x, q * a + y]) } }) };
function datNhan() {
  if (!window.NhanNgoai) return; N ||= NhanNgoai.tao(box, { xa: 30, le: 1, chon: ma => moCan(ma), boQua: '#lop' });
  if (!coToa() || (b3 && !cat)) { N.dat('khong', []); return b3 && G.ve() }
  const [a, x, y] = DAT[nhin], T = MB[nhin]; N.dat([nhin, tang, loc, chon, lanL, Q.updated].join(), dsNhan(nhin, tang), [T.nen, ...T.loi, vien(nhin).split(' ').map(p => p.split(',').map(Number))].map(s => s.map(([p, q]) => [p * a + x, q * a + y]))); b3 ? G.ve() : henXep();
}
let hx = 0; const henXep = () => { if (!hx) hx = requestAnimationFrame(() => { hx = 0; if (N && !b3 && coToa()) N.xep(chieu) }) };

/* ---------- khung nhìn ---------- */
const box = $('khung'), V = { k: .3, x: 0, y: 0 }, kMax = 9, kMin = () => Math.min(box.clientWidth / W, box.clientHeight / H);
function ap() {
  const w = box.clientWidth, h = box.clientHeight; V.k = Math.max(kMin(), Math.min(kMax, V.k)); const iw = W * V.k, ih = H * V.k, t = coToa() ? .35 : 0;
  V.x = iw <= w ? (w - iw) / 2 : Math.min(w * t, Math.max(w - iw - w * t, V.x)); V.y = ih <= h && !t ? (h - ih) / 2 : Math.min(Math.max(h * t, t ? h - ih : 0), Math.max(Math.min(0, h - ih) - h * t, V.y));
  const l = $('lop'); l.style.width = iw + 'px'; l.style.height = ih + 'px'; l.style.transform = `translate(${V.x}px,${V.y}px)`;
  if (Math.abs(V.k / nhanCu - 1) > .04) veNhan(); henXep();
}
function phong(f, cx = box.clientWidth / 2, cy = box.clientHeight / 2) { if (b3) return G.phong(f); const k = Math.max(kMin(), Math.min(kMax, V.k * f)), r = k / V.k; V.x = cx - (cx - V.x) * r; V.y = cy - (cy - V.y) * r; V.k = k; ap() }
function khung(x0, y0, x1, y1, [tr, ph, du, tg]) { const w = box.clientWidth, h = box.clientHeight; V.k = Math.min((w - tg - ph) / (x1 - x0), (h - tr - du) / (y1 - y0)); V.x = tg + (w - tg - ph) / 2 - (x0 + x1) / 2 * V.k; V.y = tr + (h - tr - du) / 2 - (y0 + y1) / 2 * V.k; ap() }
function toiKhung() {
  if (b3) return G.nhin();
  const w = box.clientWidth, hep = w < 700;
  if (!coToa()) { const [x0, y0, x1, y1] = nhin === 'all' ? [600, 250, 4170, 1300] : PK[nhin][2]; return khung(x0, y0, x1, y1, [0, 0, 0, 0]) }
  const [a, tx, t0] = DAT[nhin], [x, y, kw, kh] = MB[nhin].khung, z = nhin[0] === 'Z'; // chừa lề cho mã căn bên ngoài
  khung(a * x + tx, a * y + t0, a * (x + kw) + tx, a * (y + kh) + t0, hep ? [190, z ? 74 : 40, z ? 26 : 90, z ? 74 : 30] : [z ? 70 : 130, 110, z ? 30 : 90, 110]);
}
function chuyen(n, c) {
  cat = !!DAT[n] && (c ?? (cat && coToa()));
  nhin = n; D.querySelectorAll('[data-nhin]').forEach(b => { const o = b.dataset.nhin === n || !!(PK[b.dataset.nhin] && PK[b.dataset.nhin][1].includes(n)); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) });
  if (coToa() && n !== toa) doiToa(n); veSan(); nutTang(); toiKhung();
}
// nút chọn tầng: cột tầng trên màn hình rộng, thanh cộng trừ trên điện thoại
function nutTang() { $('tangdk').hidden = !coToa(); $('cg').hidden = !coToa() || (b3 && !cat); $('cg3').hidden = !b3 || cat; $('tg').hidden = !b3 || !coToa(); $('caToa').hidden = !b3; $('tangdk').classList.toggle('ca', b3 && !cat); box.classList.toggle('b3', b3); veTang() }
function veTang() {
  if (!b3 || !coToa()) return; const dem = {}; for (const [o, l] of [[Q.available, 0], [Q.check, 1]]) for (const m in o) { const [k, t] = m.split('-'); if (k === toa && (loc === 'all' || o[m].loai === loc)) (dem[t] ||= [0, 0])[l]++ }
  $('tg').innerHTML = `<button type="button" data-cat="" class="ca${cat ? '' : ' on'}" aria-pressed="${!cat}">Cả tòa</button>` + dsT(toa).slice().reverse().map(t => { const [a, b] = dem[t] || [0, 0], on = cat && t === tang; return `<button type="button" data-cat="${t}" class="${on ? 'on' : ''}" aria-pressed="${on}" aria-label="Tầng ${+t}${a ? `, ${a} căn còn hàng` : ''}${b ? `, ${b} căn check admin` : ''}">${+t}${a + b ? `<i${a ? '' : ' class="c"'}>${a + b}</i>` : ''}</button>` }).join('');
}
function xemCat(t) { if (t) doiTang(t); else { cat = false; if (chon) dong(); else veSan(); nutTang(); toiKhung() } }
// nhãn tòa, tiện ích trên sa bàn 3D
const NH = []; function taoNhan3() { for (const k in DAT) NH.push({ k, t: MB[k].ten }); for (const [t, x, y, m] of TI) if (m === 2) NH.push({ t, x: x * 1.665, y: y * 1.665 }); for (const q of G.nhanQ) NH.push({ q, t: q.t }); const ds = NH.splice(0); ds.push({ q: { da: 1, xa0: 1, x: 0, y: 120, z: 0 }, t: 'Masteri Grand Coast · 7 tòa' }); ds.forEach(themNhan3) }
function themNhan3(n) { { const e = D.createElement(n.k ? 'button' : n.q && n.q.url ? 'a' : 'span'); e.className = 'lb3' + (n.k ? ' t' : n.q ? n.q.da ? ' da' : ' q' : ''); if (n.q && n.q.url) { e.href = n.q.url; e.title = 'Mở sa bàn ' + n.t } e.textContent = n.t; if (n.k) { e.type = 'button'; e.dataset.vao3 = n.k } else if (!e.href) e.setAttribute('aria-hidden', 'true'); $('lop3').append(e); n.e = e; n.u = n.k ? 3 : n.q && n.q.da ? 4 : n.q ? 2 : 1; NH.push(n); NH.sort((a, b) => b.u - a.u) } }
function sauVe() { if (N && cat) N.xep(G.chieu); const w = box.clientWidth, h = box.clientHeight; const d = G.xa(), co = Math.max(.6, Math.min(1, 1300 / d)), cho = [];   // nhìn xa: nhãn nhỏ lại, chạm nhau thì giữ tên dự án, ẩn tên từng tòa
  for (const n of NH) { const q = n.q ? G.chieuM(n.q.x, n.q.y, n.q.z) : n.k ? G.dinhToa(n.k) : G.diemDat(n.x, n.y, 2); let an = !q || q[0] < 30 || q[1] < 14 || q[0] > w - 30 || q[1] > h - 14 || (cat && (!n.k || n.k === nhin)) || (n.q && n.q.xa0 ? d < 1700 : !(n.q && n.q.da) && d > 1700);
    if (!an) { const bw = (n.bw ||= n.e.offsetWidth || n.t.length * 7.5 + 20) * co, bh = 30 * co, z = [q[0] - bw / 2, q[1] - bh / 2, q[0] + bw / 2, q[1] + bh / 2]; if (cho.some(o => o[0] < z[2] + 3 && o[2] > z[0] - 3 && o[1] < z[3] + 2 && o[3] > z[1] - 2)) an = true; else cho.push(z) }
    n.e.style.display = an ? 'none' : ''; if (!an) n.e.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%) scale(${co.toFixed(2)})` } $('laB').setAttribute('transform', `rotate(${-64 + G.gocBac()})`); $('laC').setAttribute('transform', `rotate(${G.gocBac()})`) }
function kieu(b) { b3 = b && !!G; $('lop').hidden = b3; $('lop3').hidden = !b3; G.canvas.style.display = b3 ? '' : 'none'; $('k2').textContent = b3 ? '2D' : '3D'; $('k2').setAttribute('aria-label', b3 ? 'Chuyển sang 2D' : 'Chuyển sang 3D'); D.querySelectorAll('[data-r]').forEach(x => { x.hidden = !b3 }); if (N) N.dat('khong', []); if (b3) G.co(); else { $('laB').setAttribute('transform', 'rotate(-64)'); $('laC').removeAttribute('transform') } veSan(); nutTang(); toiKhung() }
window.KHU3 = () => { if (!b3 || !G) return false; if (nhin !== 'all' || cat) chuyen('all'); G.toanKhu(); return true };
async function mo3D() {
<<<<<<< HEAD
  try { const [{ dung3D }, HB, QH] = await Promise.all([import('./sa-ban-3d.js?v=9'), lay('hinh-3d.json?v=1'), lay('quanh/quanh.json?v=1').catch(() => [])]); if (!b3 && !G) { G = dung3D({ box, MB, HB, QH, DAT, MAU, S: () => ({ b3, nhin, toa, tang, cat, chon, loc, tap }), tinh, maCan, nhomT, chonCan: moCan, chonToa: k => { if (chon && chon.split('-')[0] !== k) dong(); chuyen(k) }, sauVe, themNhan: ds => { for (const q of ds) themNhan3({ q, t: q.t }) } }); taoNhan3(); $('k2').hidden = false; b3 = true; cat = !!chon; kieu(true); G.nhin(true) } }
=======
  try { const [{ dung3D }, HB, QH] = await Promise.all([import('./sa-ban-3d.js?v=8'), lay('hinh-3d.json?v=1'), lay('quanh/quanh.json?v=1').catch(() => [])]); if (!b3 && !G) { G = dung3D({ box, MB, HB, QH, DAT, MAU, S: () => ({ b3, nhin, toa, tang, cat, chon, loc, tap }), tinh, maCan, nhomT, chonCan: moCan, chonToa: k => { if (chon && chon.split('-')[0] !== k) dong(); chuyen(k) }, sauVe, themNhan: ds => { for (const q of ds) themNhan3({ q, t: q.t }) } }); taoNhan3(); $('k2').hidden = false; b3 = true; cat = !!chon; kieu(true); G.nhin(true) } }
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
  catch (e) { console.warn('Không mở được 3D, dùng bản 2D', e); G = null; b3 = false }
}
const tro = new Map(); let di = 0, dau = null, kc = 0;
box.addEventListener('pointerdown', e => { if (b3 || e.target.closest('.dk,.ph,.bc-tom,#tmh')) return; tro.set(e.pointerId, [e.clientX, e.clientY]); if (tro.size === 1) { di = 0; dau = e.target } else di = 99; kc = 0; box.classList.add('keo') });
addEventListener('pointermove', e => {
  const p = tro.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1];
  if (tro.size === 1) { di += Math.hypot(dx, dy); if (di > 6) { V.x += dx; V.y += dy; ap() } }
  tro.set(e.pointerId, [e.clientX, e.clientY]);
  if (tro.size === 2) { const [a, b] = [...tro.values()], r = box.getBoundingClientRect(), d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (kc) { V.x += dx / 2; V.y += dy / 2; phong(d / kc, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top) } kc = d }
});
const tha = e => { if (!tro.delete(e.pointerId)) return; kc = 0; if (!tro.size) box.classList.remove('keo'); if (e.type === 'pointerup' && !tro.size && di <= 6 && dau) bam(dau); if (!tro.size) dau = null };
addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
box.addEventListener('wheel', e => { if (b3 || e.target.closest('.bc-tom')) return; e.preventDefault(); const r = box.getBoundingClientRect(); phong(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX - r.left, e.clientY - r.top) }, { passive: false });
function bam(el) { const v = el.closest && el.closest('[data-vao]'); if (v) return chuyen(v.dataset.vao); const c = el.closest && el.closest('[data-ma]'); if (c) moCan(c.dataset.ma) }

/* ---------- phần dưới ---------- */
function doiToa(k) { toa = k; if (!nhomT(k, tang)) tang = '04'; if (chon && chon.split('-')[0] !== k) dong(); veDuoi() }
function doiTang(t) { tang = t; cat = b3 && coToa(); if (chon && chon.split('-')[1] !== t) dong(); else veSan(); veMB(); $('tSel').value = t; if (b3) { nutTang(); if (cat) toiKhung() } }
function veMB() {
  const n = nhomT(toa, tang), [x, y, w, h] = MB[toa].khung; $('mbT').textContent = `Mặt bằng tầng ${tang} ${MB[toa].ten.toLowerCase().replace(/ (\w\d)$/, (_, m) => ' ' + m.toUpperCase())}`;
  $('plan').className = toa[0] === 'Z' ? 'dung' : '';
  $('plan').innerHTML = `<div class="plan-o"><svg viewBox="${x - LE} ${y - LE} ${w + 2 * LE} ${h + 2 * LE}" role="group" aria-label="Mặt bằng tầng ${tang} tòa ${toa}">${veCan(toa, tang)}${n.o.filter(u => u.c).map(u => { const [a, b] = tam(u.s), gg = gt(maCan(toa, tang, u.c)); return `<text x="${a.toFixed(1)}" y="${b.toFixed(1)}">${u.c}</text><text x="${a.toFixed(1)}" y="${(b + 5).toFixed(1)}">${gg || phu(u)}</text>` }).join('')}</svg></div>`;
  $('mbN').textContent = (n.a ? 'Bản vẽ theo tài liệu mặt bằng tầng của chủ đầu tư.' : `Hình tòa ${toa} ở tầng này vẽ lại theo tài liệu mặt bằng tầng của chủ đầu tư, không vẽ nội thất.`) + ' Diện tích chính thức theo hợp đồng mua bán.' + (+tang > 22 && !(+tang % 2) ? ' Ô Duplex không có mã là tầng trên của căn Duplex tầng ' + (tang - 1) + '.' : ''); xepPlan();
}
// nhan-ngoai.js bỏ lỡ lần vẽ lại sát nhau, nên xếp nhãn lại khi bản vẽ chưa có nhãn ngoài
let hp = 0; function xepPlan() { clearTimeout(hp); hp = setTimeout(() => { const o = D.querySelector('.plan-o'); if (window.NhanNgoai && o && !o.__nn) NhanNgoai.phang($('plan')) }, 160) }
function veBang() {
  let h = '<table class="g"><tbody>';
  for (const n of MB[toa].nhom.slice().reverse()) {
    const o = n.o.filter(u => u.c).sort((a, b) => THU.indexOf(a.c) - THU.indexOf(b.c));
    h += `<tr><th class="t" scope="col">Tầng</th>${o.map(u => `<th scope="col">${u.c}<small>${u.l}</small><small>${dt(u)}</small></th>`).join('')}</tr>`;
    for (const t of n.t.slice().reverse()) h += `<tr><th class="t" scope="row">${t}</th>${o.map(u => { const ma = maCan(toa, t, u.c), s = tinh(ma), g = gt(ma); return `<td><button type="button" data-ma="${ma}" class="${s}${loc !== 'all' && u.l !== loc ? ' mo' : ''}${ma === chon ? ' chon' : ''}" style="background:var(${MAU[u.l]})" aria-label="${ma}, ${u.l}${s ? ', ' + TT[s] : ', không có trên bảng hàng'}${g ? ', ' + g : ''}">${g ? g.slice(0, -4) : s === 'ban' ? 'bán' : s ? 'hỏi' : '·'}</button></td>` }).join('')}</tr>`;
  }
  $('gw').innerHTML = h + '</tbody></table>';
}
function veDuoi() {
  D.querySelectorAll('[data-toa]').forEach(b => { b.classList.toggle('on', b.dataset.toa === toa); b.setAttribute('aria-pressed', b.dataset.toa === toa) });
  const dem = {}; let tong = 0; MB[toa].nhom.forEach(n => n.o.forEach(u => { if (u.c) { dem[u.l] = (dem[u.l] || 0) + n.t.length; tong += n.t.length } }));
  const cua = o => Object.entries(o).filter(([m]) => m.startsWith(toa + '-')), con = cua(Q.available), hoi = cua(Q.check), gg = con.map(x => x[1].gia).filter(Boolean), T = dsT(toa);
  $('tomTat').innerHTML = `<b>${MB[toa].ten}, phân khu ${MB[toa].pk}</b>: ${tong} căn hộ từ tầng ${+T[0]} đến tầng ${T[T.length - 1]}. ` + (con.length || hoi.length ? `Bảng hàng đang có <b>${con.length} căn còn hàng</b>${gg.length ? `, giá từ <b>${ty(Math.min(...gg))} tỷ</b>` : ''}${hoi.length ? ` và ${hoi.length} căn cần check admin` : ''}.` : 'Web chưa có giá từng căn, anh chị nhắn Zalo để hỏi căn đang chuyển nhượng.');
  $('gwNote').textContent = con.length || hoi.length ? 'Số trong ô là giá theo tiến độ, tỷ đồng, gồm VAT và KPBT. Ô xanh: còn hàng. Ô vàng: check admin. Ô xám: đã bán. Dấu chấm: không có trên bảng hàng.' : 'Màu ô theo loại căn. Bấm vào ô để xem vị trí, diện tích của căn.';
  $('chips').innerHTML = `<button type="button" data-l="all" aria-pressed="${loc === 'all'}" class="${loc === 'all' ? 'on' : ''}">Tất cả</button>` + LOAI.filter(l => dem[l]).map(l => `<button type="button" data-l="${l}" aria-pressed="${loc === l}" class="${loc === l ? 'on' : ''}"><i style="background:var(${MAU[l]})"></i>${l} (${dem[l]} căn)</button>`).join('');
  $('tSel').innerHTML = T.slice().reverse().map(t => `<option${t === tang ? ' selected' : ''}>${t}</option>`).join('');
  veBang(); veMB();
}
function moCan(ma) {
  const [k, t, c] = ma.split('-'), n = MB[k] && nhomT(k, t), u = n && n.o.find(x => x.c === c); if (!u) return false;
  const doi = nhin !== k; chon = ma; toa = k; tang = t; if (doi) chuyen(k, b3); else { cat = b3; veSan(); if (b3) { nutTang(); toiKhung() } } veDuoi();
  const g = gi(ma), s = tinh(ma), tg = $('cTag'), tien = v => ty(v) + ' tỷ'; tg.textContent = TT[s] || 'Không có trên bảng hàng'; tg.className = 'tag ' + s;
  $('cTen').textContent = ma; $('cGia').textContent = gt(ma);
  const R = [['Loại căn', u.l], ['Thông thủy', so(u.tt) + ' m²' + (u.tt2 ? ' + ' + so(u.tt2) + ' m²' : '')], ['Tim tường', so(u.tim) + ' m²' + (u.tim2 ? ' + ' + so(u.tim2) + ' m²' : '')], ['Tầng', t + (u.tt2 ? ' và ' + (+t + 1) : '')], ['Tòa', k], ['Phân khu', MB[k].pk]];
  if (g) { const P = [['Giá theo tiến độ', g.gia], ['Giá thanh toán sớm', g.tts], ['Giá có vay ngân hàng', g.vay], ['Giá chưa VAT, KPBT', g.cv]].filter(x => x[1]).map(([a, v]) => [a, tien(v)]); if (g.cs && P.length) P.push(['Giá tính theo chính sách', g.cs]); R.unshift(...P) }
  $('cDl').innerHTML = R.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('cNote').textContent = (g && g.gia ? `Giá tạm tính theo bảng hàng cập nhật ${Q.updated}, gồm VAT và KPBT. ` : '') + (s === 'check' ? 'Căn này cần hỏi lại admin trước khi đặt cọc. ' : '') + 'Diện tích theo tài liệu mặt bằng tầng của chủ đầu tư.' + (u.tt2 ? ' Căn Duplex hai tầng, ghi diện tích tầng dưới + tầng trên.' : '') + ' Trạng thái và giá căn, anh chị nhắn Zalo để kiểm tra tại thời điểm hỏi.';
  $('card').hidden = false; track('xem_can', { code: ma }); setTimeout(() => loRa(u, k), 140); return true;
}
// thẻ tóm tắt nổi che mất căn vừa chọn thì kéo sa bàn cho căn hiện ra
function loRa(u, k) {
  if (b3) return; const t = D.querySelector('.bc-tom'); if (!t || t.hidden || !chon || nhin !== k) return; const [a, x, y] = DAT[k], P = u.s.map(([p, q]) => chieu([p * a + x, q * a + y])), r = t.getBoundingClientRect(), o = box.getBoundingClientRect(), x0 = r.left - o.left, y0 = r.top - o.top, mx = Math.max(...P.map(p => p[0])), my = Math.max(...P.map(p => p[1]));
  if (mx < x0 - 4 || my < y0 - 40) return; if (x0 < 60) V.y -= my - y0 + 56; else V.x -= mx - x0 + 90; ap();
}
/* ---------- bảng hàng ---------- */
function veQuy() {
  const d = Object.entries(Q.available).map(([m, v]) => [m, v, 'con']).concat(Object.entries(Q.check).map(([m, v]) => [m, v, 'check'])); $('quy').hidden = !d.length; if (!d.length) return;
  const n = [...new Set(d.map(x => x[1].loai))].sort((a, b) => LOAI.indexOf(a) - LOAI.indexOf(b)), chonO = (id, v, ds) => { $(id).innerHTML = ds.map(([a, b]) => `<option value="${a}"${a === v ? ' selected' : ''}>${b}</option>`).join('') };
  chonO('qT', qT, [['all', 'Tất cả tòa'], ...Object.keys(DAT).map(k => [k, 'Tòa ' + k])]); chonO('qL', qL, [['all', 'Tất cả loại căn'], ...n.map(l => [l, l])]); chonO('qS', qS, [['all', 'Còn hàng và check admin'], ['con', 'Chỉ căn còn hàng'], ['check', 'Chỉ căn check admin']]);
  const L = d.filter(([m, v, s]) => (qT === 'all' || m.startsWith(qT + '-')) && (qL === 'all' || v.loai === qL) && (qS === 'all' || s === qS)).sort((a, b) => (a[2] === 'con' ? 0 : 1) - (b[2] === 'con' ? 0 : 1) || (a[1].gia || 9e12) - (b[1].gia || 9e12)), g = v => v ? ty(v) : '–';
  $('qN').textContent = `${L.filter(x => x[2] === 'con').length} căn còn hàng, ${L.filter(x => x[2] === 'check').length} căn check admin. Giá tỷ đồng, tạm tính, gồm VAT và KPBT, cập nhật ${Q.updated}.`;
  $('qB').innerHTML = '<table><thead><tr><th>Mã căn</th><th>Loại</th><th>Thông thủy</th><th>Theo tiến độ</th><th>Thanh toán sớm</th><th>Có vay</th><th>Tình trạng</th></tr></thead><tbody>' + L.slice(0, het ? 999 : 15).map(([m, v, s]) => `<tr><td><button type="button" class="lk" data-ma="${m}">${m}</button></td><td>${v.loai}</td><td>${so(v.dt)} m²</td><td><b>${g(v.gia)}</b></td><td>${g(v.tts)}</td><td>${g(v.vay)}</td><td><span class="tag ${s}">${TT[s]}</span></td></tr>`).join('') + '</tbody></table>';
  $('qX').hidden = het || L.length <= 15; $('qX').textContent = `Xem tất cả ${L.length} căn`;
}
function dong() { if (!chon) return; chon = null; $('card').hidden = true; veSan(); veBang(); veMB() }

/* ---------- sự kiện ---------- */
D.addEventListener('click', e => {
  const b = e.target.closest('button,[data-to],#plan [data-ma]'); if (!b) return; const d = b.dataset;
  if (b.id === 'k2') return kieu(!b3); if ('cat' in d) return xemCat(d.cat); if (b.id === 'caToa') return xemCat(''); if (d.vao3) return chuyen(d.vao3); if (d.r) return G.xoay(+d.r);
  if (d.nhin) { if (chon && chon.split('-')[0] !== d.nhin) dong(); chuyen(d.nhin) } else if (d.z) phong(+d.z);
  else if (d.t) { const T = dsT(toa), i = T.indexOf(tang) + +d.t; if (T[i]) doiTang(T[i]) }
  else if (d.toa) { if (coToa()) { if (chon && chon.split('-')[0] !== d.toa) dong(); chuyen(d.toa) } else doiToa(d.toa) } else if (d.l) { loc = d.l; veDuoi(); veSan() }
  else if (d.ma) moCan(d.ma); else if ('to' in d) { const z = $('zoom'), i = z.querySelector('img'); i.src = b.src; i.alt = b.alt; z.hidden = false; $('zoomX').focus() }
});
$('qT').onchange = e => { qT = e.target.value; veQuy() }; $('qL').onchange = e => { qL = e.target.value; veQuy() }; $('qS').onchange = e => { qS = e.target.value; veQuy() }; $('qX').onclick = () => { het = true; veQuy() };
$('tSel').onchange = e => doiTang(e.target.value); $('cardX').onclick = dong;
$('zoom').onclick = () => { $('zoom').hidden = true }; addEventListener('keydown', e => { if (e.key === 'Escape') $('zoom').hidden = true });
$('srch').onsubmit = e => {
  e.preventDefault(); const m = $('q').value.toUpperCase().replace(/CH|TÒA|TOA|^\s*C5/g, '').trim().replace(/[\s._]+/g, '-').match(/^-?([LZ]\d)-?(\d{1,2})-?(\d{2}A?)$/), ma = m && `${m[1]}-${m[2].padStart(2, '0')}-${m[3]}`;
  if (ma && moCan(ma)) $('qm').textContent = ''; else $('qm').textContent = 'Không thấy mã căn này. Gõ theo dạng L1-12-05A: tòa, tầng, số căn.';
};
let rong = 0; new ResizeObserver(() => { if (!MB) return; const f = D.documentElement.classList.contains('tmh-bat'); if (Math.abs(box.clientWidth - rong) > 40 || f !== !!box.dataset.full) { rong = box.clientWidth; box.dataset.full = f ? '1' : ''; if (G) G.co(); toiKhung() } else { if (G) G.co(); ap() } }).observe(box);

LocCan.tao({ khung: '#khung', can: () => MB ? LocCan.tuQuy(Q) : [], chon: ma => moCan(ma), loc: t => { tap = t; lanL++; veSan() } });

/* ---------- dữ liệu ---------- */
const lay = f => fetch(f, { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json() });
function nhanQ(q) { Q = { ...q, available: q.available || {}, check: q.check || {}, sold: q.sold || {} }; const n = Object.keys(Q.available).length, c = Object.keys(Q.check).length; window.SB_Q = n ? Q : undefined; $('upd').textContent = n + c ? `Còn ${n} căn, ${c} căn check admin, cập nhật ${q.updated || ''}` : '3.128 căn, 7 tòa' }
const docQuy = () => lay('quy-hang.json?t=' + Math.floor(Date.now() / 60000)).then(nhanQ);
Promise.all([lay('mat-bang.json?v=3'), docQuy().catch(() => { $('upd').textContent = '' })]).then(([m]) => {
  MB = m; $('cg').innerHTML = LOAI.map(l => `<span><i style="background:var(${MAU[l]})"></i>${l}</span>`).join('');
  const p = new URLSearchParams(location.search), ma = (p.get('can') || '').toUpperCase(); rong = box.clientWidth;
  veQuy(); veDuoi(); chuyen(MB[p.get('toa')] ? p.get('toa') : 'all'); if (ma) moCan(ma); mo3D();
  setInterval(() => { if (!D.hidden) docQuy().then(() => { veSan(); veDuoi(); veQuy() }).catch(() => { }) }, 5 * 60 * 1000);
}).catch(e => { console.error(e); $('gw').innerHTML = '<p>Chưa tải được dữ liệu sa bàn. Anh chị tải lại trang giúp em.</p>' });
