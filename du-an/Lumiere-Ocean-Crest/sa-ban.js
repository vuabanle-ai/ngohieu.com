// Sa bàn Lumière Ocean Crest: 3D (sa-ban-3d.js, đặt trong toàn khu Vin 2 và Vin 3) và 2D (phối cảnh chủ đầu tư, từng căn đặt đúng lên mái tòa The Rise 1, The Rise 2).
// mat-bang.json (hình + thông số căn, tools/build_ocean_crest.py), hinh-3d.json (tools/build_ocean_crest_3d.py), bang-gia.json (giá dự kiến), quy-hang.json (quỹ căn tự cập nhật).
// Bản vẽ mặt bằng tầng chủ đầu tư (anh Hiếu yêu cầu 20/12/2026): dán lên sàn tầng đang cắt ở 3D (sa-ban-3d.js) và nằm dưới mặt bằng tầng 2D. Ảnh lấy thẳng từ nguồn, không lưu bản sao.
// Mỗi ảnh: [tầng bắt đầu, tệp, s, cx, cy], điểm ảnh = s·toạ độ mat-bang.json + (cx, cy), khớp viền tòa và vách căn trên bản vẽ (lệch khoảng 1 px ảnh). Tầng 23, 25 và 24, 26 có bản vẽ riêng.
const BV_U = 'https://masterisevietnam.com/wp-content/uploads/2026/07/', BV = {
  R1: [[3, 'mat-bang-tang-3-toa-the-rise-1-lumiere-ocean-crest.jpg', 1.2246, 22.5, 67.9], [4, 'mat-bang-tang-4-6-toa-the-rise-1-lumiere-ocean-crest.jpg', 1.2396, 7, 64.4],
    [7, 'mat-bang-tang-7-22-toa-the-rise-1-lumiere-ocean-crest.jpg', 1.2436, 7, 64.4], [23, 'mat-bang-tang-23-25-toa-the-rise-1-lumiere-ocean-crest.jpg', 1.2426, 6, 65.9], [24, 'mat-bang-tang-24-26-toa-the-rise-1-lumiere-ocean-crest.jpg', 1.2356, 14.5, 64.9]],
  R2: [[4, 'mat-bang-tang-4-the-rise-2-lumiere-ocean-crest.jpg', 1.595, 5.5, 3], [5, 'mat-bang-tang-5-7-the-rise-2-lumiere-ocean-crest.jpg', 1.599, -6, 6],
    [8, 'mat-bang-tang-8-22-the-rise-2-lumiere-ocean-crest.jpg', 1.585, 13.5, 9], [23, 'mat-bang-tang-23-25-the-rise-2-lumiere-ocean-crest.jpg', 1.595, 4.5, 7.5], [24, 'mat-bang-tang-24-26-the-rise-2-lumiere-ocean-crest.jpg', 1.592, 3, 8]] };
const banVe = (k, f) => { const L = BV[k]; if (!L) return null; if (f >= 23) return L.find(b => b[0] === (f % 2 ? 23 : 24)); let r = null; for (const b of L) if (b[0] <= f && b[0] < 23) r = b; return r };
const $ = id => document.getElementById(id), D = document;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const track = (e, d) => { try { window.__track && window.__track(e, d) } catch (_) { } };
const so = v => String(v).replace('.', ','), ty = g => (g / 1e9).toFixed(3).replace('.', ',');
const W = 6000, H = 3610;
// đặt mặt bằng (toạ độ bản vẽ) lên ảnh tổng thể: x' = a·x − b·y + tx, y' = b·x + a·y + ty
const DAT = { R1: [1.26192, .0058, 3395.34, 724.73], R2: [1.00693, -.01428, 2919.19, 1985.82] };
const ra = (k, [x, y]) => { const [a, b, tx, ty0] = DAT[k]; return [a * x - b * y + tx, b * x + a * y + ty0] };
const MAU = { 'Studio': ['--stu'], '1PN': ['--p1'], '1PN+': ['--p1p'], '2PN': ['--p2'], '2PN+': ['--p2p'], '3PN': ['--p3', 1], '3PN+': ['--p3p', 1], '4PN': ['--p4', 1], 'Duplex': ['--dup'] };
const LOAI = Object.keys(MAU), THU = ['01', '02', '03', '05A', '05', '06', '08A', '08', '09', '10', '11', '12', '12A', '15A', '15', '16', '18A', '18', '19', '20', '21'];
// tiện ích chính theo tổng mặt bằng của chủ đầu tư (toạ độ ảnh 2352px nhân 2,551, trừ phần cắt trên)
const TI = [['Hồ Wonder Wave Park', 1000, 235, 2], ['Hồ bán đảo Ngọc Trai', 1170, 1500, 2], ['Bể bơi 50 m', 1190, 785], ['Bể bơi trẻ em', 893, 725], ['Bể bơi thư giãn', 965, 865], ['Quảng trường, sân khấu', 1180, 925], ['Sân đa năng', 1245, 575], ['Pickleball', 1375, 580], ['Tennis', 1485, 620], ['Đường chạy bộ', 1395, 735], ['Khu trượt ván', 1098, 560], ['Sân chơi trẻ em', 965, 525], ['Vườn hạnh phúc', 655, 560], ['Vườn thú cưng', 1870, 1050], ['Sân khấu ngoài trời', 1780, 1185], ['Hồ cảnh quan', 1172, 1045], ['Vườn hương liệu', 1715, 520]];
const K = (x, y) => [x * 2.551, y * 2.551 - 390];
let MB, BG, Q = { available: {}, sold: {} }, toa = 'R1', tang = '12', chon = null, loc = 'all', pa = 0, nhin = 'all', tap = null, lanL = 0; // tap: căn khớp thanh lọc (assets/loc-can.js)
let G = null, b3 = false, cat = false; // lớp 3D; đang xem 3D; đang cắt tầng

const nhomT = (k, t) => MB[k].nhom.find(n => n.t.includes(t));
const dsT = k => MB[k].nhom.flatMap(n => n.t).sort();
const maCan = (k, t, c) => `${k}-${t}-${c}`;
const tinh = ma => Q.available[ma] ? 'con' : ma in Q.sold ? 'ban' : '';
const gt = ma => { const g = Q.available[ma]; return g && g.gia ? ty(g.gia) + ' tỷ' : '' };
const tam = s => { let a = 0, x = 0, y = 0; s.forEach(([p, q], i) => { const [r, t] = s[(i + 1) % s.length], c = p * t - r * q; a += c; x += (p + r) * c; y += (q + t) * c }); return [x / 3 / a, y / 3 / a] };
const pts = s => s.map(p => p.join()).join(' ');
const dt = u => so(u.tt) + (u.tt2 ? ' + ' + so(u.tt2) : '') + ' m²';
const canMa = ma => { const [k, t, c] = ma.split('-'), n = MB[k] && nhomT(k, t); return n && n.o.find(x => x.c === c) };

/* ---------- vẽ 2D ---------- */
function veCan(k, t) {
  const n = nhomT(k, t), T = MB[k]; let h = `<polygon class="de" points="${pts(T.de)}"/>` + T.loi.map(s => `<polygon class="loi" points="${pts(s)}"/>`).join('');
  for (const u of n.o) {
    const ma = u.c ? maCan(k, t, u.c) : '', tt = ma ? tinh(ma) : '', [m] = MAU[u.l], la = u.c ? `${ma}, ${u.l}, ${so(u.tt)} m² thông thủy` : 'Tầng trên của căn Duplex';
    h += `<polygon class="can${tt ? ' ' + tt : ''}${ma ? '' : ' tren'}${loc !== 'all' && u.l !== loc ? ' mo' : ''}${tap && ma && tap.has(ma) ? ' khop' : ''}${ma && ma === chon ? ' chon' : ''}" ${ma ? `data-ma="${ma}" role="button" aria-label="${esc(la)}"` : ''} style="fill:var(${m})" points="${pts(u.s)}"><title>${esc(la)}${gt(ma) ? ' · ' + gt(ma) : tt === 'ban' ? ' · đã bán' : ''}</title></polygon>`;
  }
  const c = chon && n.o.find(u => u.c && maCan(k, t, u.c) === chon); if (c) h += `<polygon class="can chon" style="fill:none;pointer-events:none" points="${pts(c.s)}"/>`;
  return h;
}
// bản vẽ chủ đầu tư của tầng đang xem, đặt trong toạ độ mat-bang.json, cắt theo viền tòa
const anhBV = (k, t, id) => { const bv = banVe(k, +t); if (!bv) return ''; const [IW, IH] = k === 'R2' ? [2560, 1766] : [2000, 1500];
  return `<clipPath id="${id}"><polygon points="${pts(MB[k].de)}"/></clipPath><image href="${BV_U + bv[1]}" referrerpolicy="no-referrer" x="${(-bv[3] / bv[2]).toFixed(2)}" y="${(-bv[4] / bv[2]).toFixed(2)}" width="${(IW / bv[2]).toFixed(2)}" height="${(IH / bv[2]).toFixed(2)}" clip-path="url(#${id})" preserveAspectRatio="none"/>` };
const coToa = () => !!DAT[nhin];
function veSan() {
  if (b3) { G.capNhat(); datNhan(); veTang(); return }
  let h = '';
  for (const k in DAT) { const [a, b, x, y] = DAT[k], t = nhomT(k, tang) ? tang : '04'; const bv = nhin === k ? anhBV(k, t, 'bvs') : ''; h += `<g${bv ? ' class="bv"' : ''} transform="matrix(${a} ${b} ${-b} ${a} ${x} ${y})">${bv}${veCan(k, t)}${nhin === k ? '' : `<polygon class="vung" data-vao="${k}" points="${pts(MB[k].de)}"><title>Xem từng căn ${MB[k].ten}</title></polygon>`}</g>` }
  $('ve').innerHTML = h + '<g id="nhan"></g>'; veNhan(); datNhan();
}
// nhãn tòa, tiện ích giữ cỡ chữ cố định trên màn hình
let nhanCu = 0;
function veNhan() {
  const g = $('nhan'); if (!g) return; const f = 1 / V.k; nhanCu = V.k; const hep = box.clientWidth < 700, cho = [];
  const nhan = (t, x, y, nen, chu, fs = 13.5, att = '') => { const w = (t.length * fs * .6 + 18) * f, c = (fs + 13) * f; x = Math.max(w / 2 + 6 * f, Math.min(W - w / 2 - 6 * f, x)); if (cho.some(o => Math.abs(o[0] - x) < (o[2] + w) / 2 + 4 * f && Math.abs(o[1] - y) < (o[3] + c) / 2 + 3 * f)) return ''; cho.push([x, y, w, c]); return `<g ${att}><rect x="${x - w / 2}" y="${y - c / 2}" width="${w}" height="${c}" rx="${7 * f}" fill="${nen}"/><text x="${x}" y="${y + fs * .36 * f}" font-size="${fs * f}" font-weight="700" fill="${chu}">${esc(t)}</text></g>` };
  let h = '';
  if (!coToa()) {
    h += nhan(MB.R1.ten, ...K(1868, 640), '#e31b23', '#fff', hep ? 13 : 16, 'data-vao="R1" style="cursor:pointer"') + nhan(MB.R2.ten, ...K(1420, 1165), '#e31b23', '#fff', hep ? 13 : 16, 'data-vao="R2" style="cursor:pointer"');
    for (const [x, y] of [[490, 700], [900, 1110]]) h += nhan('Chưa mở bán', ...K(x, y), '#4b5157', '#fff', hep ? 12 : 13.5);
    for (const [t, x, y, m] of TI) if (m || V.k > (hep ? .3 : .18)) h += nhan(t, ...K(x, y), m ? '#0b5563' : 'rgba(255,255,255,.94)', m ? '#fff' : '#1d2023', hep ? 12 : 13.5);
  }
  g.innerHTML = h;
}
// mã căn, diện tích, giá ngoài mép tòa (assets/nhan-ngoai.js); lọc chỉ tô sáng, không ẩn nhãn căn nào
let N = null; const chieu = p => [p[0] * V.k + V.x, p[1] * V.k + V.y];
const dsNhan = (k, t) => nhomT(k, t).o.filter(u => u.c).map(u => { const ma = maCan(k, t, u.c), s = tinh(ma); return { ma, ten: ma, phu: dt(u) + (gt(ma) ? `</i><i>${gt(ma)}` : s === 'ban' ? '</i><i>Đã bán' : ''), tt: tap && !tap.has(ma) ? '' : s, uu: ma === chon ? 9 : s === 'con' ? 4 : 1, on: ma === chon, p: u.s.map(p => ra(k, p)) } });
function datNhan() {
  if (!window.NhanNgoai) return; N ||= NhanNgoai.tao(box, { xa: 30, le: 1, chon: ma => moCan(ma), boQua: '#lop' });
  if (!coToa() || (b3 && !cat)) { N.dat('khong', []); return b3 && G.ve() }
  const T = MB[nhin], t = nhomT(nhin, tang) ? tang : '04'; N.dat([nhin, t, loc, chon, lanL, Q.updated].join(), dsNhan(nhin, t), [T.de, ...T.loi].map(s => s.map(p => ra(nhin, p)))); b3 ? G.ve() : henXep();
}
let hx = 0; const henXep = () => { if (!hx) hx = requestAnimationFrame(() => { hx = 0; if (N && !b3 && coToa()) N.xep(chieu) }) };

/* ---------- khung nhìn 2D ---------- */
const box = $('khung'), V = { k: .2, x: 0, y: 0 }, kMax = 4, kMin = () => Math.min(box.clientWidth / W, box.clientHeight / H);
function ap() {
  const w = box.clientWidth, h = box.clientHeight; V.k = Math.max(kMin(), Math.min(kMax, V.k)); const iw = W * V.k, ih = H * V.k, t = coToa() ? .35 : 0;
  V.x = iw <= w ? (w - iw) / 2 : Math.min(w * t, Math.max(w - iw - w * t, V.x)); V.y = ih <= h && !t ? (h - ih) / 2 : Math.min(Math.max(h * t, t ? h - ih : 0), Math.max(Math.min(0, h - ih) - h * t, V.y));
  const l = $('lop'); l.style.width = iw + 'px'; l.style.height = ih + 'px'; l.style.transform = `translate(${V.x}px,${V.y}px)`;
  if (V.k * (devicePixelRatio || 1) > .42) net(); if (Math.abs(V.k / nhanCu - 1) > .04) veNhan(); henXep();
}
let coNet = 0; function net() { if (coNet) return; coNet = 1; const i = new Image(); i.onload = () => { $('nen').src = i.src }; i.onerror = () => { coNet = 0 }; i.src = 'tong-the-net.webp' }
function phong(f, cx = box.clientWidth / 2, cy = box.clientHeight / 2) { if (b3) return G.phong(f); const k = Math.max(kMin(), Math.min(kMax, V.k * f)), r = k / V.k; V.x = cx - (cx - V.x) * r; V.y = cy - (cy - V.y) * r; V.k = k; ap() }
function khung(x0, y0, x1, y1, [tr, ph, du, tg]) { const w = box.clientWidth, h = box.clientHeight; V.k = Math.min((w - tg - ph) / (x1 - x0), (h - tr - du) / (y1 - y0)); V.x = tg + (w - tg - ph) / 2 - (x0 + x1) / 2 * V.k; V.y = tr + (h - tr - du) / 2 - (y0 + y1) / 2 * V.k; ap() }
function toiKhung() {
  if (b3) return G.nhin();
  const w = box.clientWidth, h = box.clientHeight, hep = w < 700;
  if (!coToa()) { if (w / h > 1) { V.k = Math.max(w / W, h / H); V.x = w / 2 - W / 2 * V.k; V.y = h / 2 - 1750 * V.k; ap() } else khung(640, 0, 5360, H, [0, 0, 0, 0]); return }
  const [x, y, kw, kh] = MB[nhin].khung, P = [[x, y], [x + kw, y], [x + kw, y + kh], [x, y + kh]].map(p => ra(nhin, p)), X = P.map(p => p[0]), Y = P.map(p => p[1]); // chừa lề cho mã căn bên ngoài
  khung(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), hep ? [170, 40, 80, 30] : [120, 110, 80, 110]);
}
function chuyen(n, c) {
  if (n === 'vin' && !G) n = 'all';
  cat = !!DAT[n] && (c ?? (cat && coToa()));
  nhin = n; D.querySelectorAll('[data-nhin]').forEach(b => { const o = b.dataset.nhin === n; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) });
  if (n === 'vin' && !b3) kieu(true);
  if (coToa() && n !== toa) doiToa(n); veSan(); nutTang(); toiKhung();
}
// nút chọn tầng: cột tầng trên màn hình rộng, thanh cộng trừ trên điện thoại
function nutTang() { $('tangdk').hidden = !coToa(); $('cg').hidden = !coToa() || (b3 && !cat); $('cg3').hidden = !b3 || cat; $('tg').hidden = !coToa(); $('caToa').hidden = !b3; $('tangdk').classList.toggle('ca', b3 && !cat); box.classList.toggle('b3', b3); veTang() }
const soTang = t => MB[toa].nhom.filter(n => n.t.includes(t)).reduce((s, n) => s + n.o.length, 0);
function veTang() {
  if (!coToa()) return; const dem = {}; for (const m in Q.available) { const [k, t] = m.split('-'), u = canMa(m); if (k === toa && u && (loc === 'all' || u.l === loc)) dem[t] = (dem[t] || 0) + 1 }
  $('tg').innerHTML = `<b class="sl">Tầng</b>${b3 ? `<button type="button" data-cat="" class="ca${cat ? '' : ' on'}" aria-pressed="${!cat}">Cả tòa</button>` : ''}` + dsT(toa).slice().reverse().map(t => { const a = dem[t] || 0, on = (cat || !b3) && t === tang; return `<button type="button" data-cat="${t}" class="${on ? 'on' : ''}" aria-pressed="${on}" aria-label="Tầng ${+t}${a ? `, ${a} căn còn hàng` : ''}">${+t}${a ? `<i>${a}</i>` : !coQuy() ? `<small class="sl">${soTang(t)}</small>` : ''}</button>` }).join('');
}
function xemCat(t) { if (t) doiTang(t); else { cat = false; if (chon) dong(); else veSan(); nutTang(); toiKhung() } }
// nhãn tòa, tiện ích, khu vực trên sa bàn 3D
const NH = [];
function taoNhan3() {
  for (const k in DAT) NH.push({ k, t: MB[k].ten, u: 9 }); for (const k of ['T1', 'T2']) NH.push({ v: k, t: 'Chưa mở bán', c: 'cho', u: 6 });
  NH.push({ t: 'Lumière Ocean Crest', m: G.HB.tam, vao: 'all', u: 8, xa0: 1 });
  for (const [t, x, y, kd] of G.HB.nhan) NH.push({ t, m: [x, y], c: kd ? 'kd' : '', u: kd ? 7 : 3, xa: !kd });
  for (const n of NH) { const e = D.createElement(n.k || n.vao ? 'button' : 'span'); e.className = 'lb3' + (n.k || n.vao ? ' t' : n.c ? ' ' + n.c : ''); e.textContent = n.t; if (n.k || n.vao) { e.type = 'button'; e.dataset.vao3 = n.k || n.vao } else e.setAttribute('aria-hidden', 'true'); $('lop3').append(e); n.e = e }
  NH.sort((a, b) => b.u - a.u);
}
function sauVe() {
  if (N && cat) N.xep(G.chieu); const w = box.clientWidth, h = box.clientHeight, d = G.xa(), cho = [];
  for (const n of NH) {
    const q = n.k ? G.dinhToa(n.k) : n.v ? G.dinhToa(n.v) : n.p ? G.diemDat(...n.p, 2) : G.diemMet(...n.m);
    let an = !q || q[0] < 30 || q[1] < 14 || q[0] > w - 30 || q[1] > h - 14 || (cat && (!n.k || n.k === nhin)) || ((n.k || n.v) && d > 1500) || (n.xa0 && d <= 1500) || (n.xa && d > 3600);
    if (!an) { const bw = n.bw ||= n.e.offsetWidth || n.t.length * 7.5 + 20, bh = 28, r = [q[0] - bw / 2, q[1] - bh / 2, q[0] + bw / 2, q[1] + bh / 2]; if (cho.some(o => o[0] < r[2] + 4 && o[2] > r[0] - 4 && o[1] < r[3] + 3 && o[3] > r[1] - 3)) an = true; else cho.push(r) }
    n.e.style.display = an ? 'none' : ''; if (!an) n.e.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`;
  }
  $('laB').removeAttribute('transform'); $('laC').setAttribute('transform', `rotate(${G.gocBac()})`);
}
function kieu(b) {
  b3 = b && !!G; if (!b3 && nhin === 'vin') nhin = 'all'; $('lop').hidden = b3; $('lop3').hidden = !b3; if (G) { G.canvas.style.display = b3 ? '' : 'none'; if (!b3) G.anBanVe() } $('k2').textContent = b3 ? '2D' : '3D'; $('k2').setAttribute('aria-label', b3 ? 'Chuyển sang 2D' : 'Chuyển sang 3D');
  D.querySelectorAll('[data-r]').forEach(x => { x.hidden = !b3 }); if (N) N.dat('khong', []); if (b3) G.co(); else { $('laB').setAttribute('transform', 'rotate(22.6)'); $('laC').removeAttribute('transform') }
  D.querySelectorAll('[data-nhin]').forEach(x => { const o = x.dataset.nhin === nhin; x.classList.toggle('on', o); x.setAttribute('aria-pressed', o) }); veSan(); nutTang(); toiKhung();
}
async function mo3D() {
  try { const [{ dung3D }, HB] = await Promise.all([import('./sa-ban-3d.js?v=7'), lay('hinh-3d.json?v=2')]); if (!b3 && !G) { G = dung3D({ box, MB, HB, DAT, MAU, S: () => ({ b3, nhin, toa, tang, cat, chon, loc, tap }), tinh, maCan, nhomT, chonCan: moCan, chonToa: k => { if (chon && chon.split('-')[0] !== k) dong(); chuyen(k) }, sauVe, BV_U, banVe, themNhan: ds => { for (const q of ds) { const cu = NH.find(n => n.m && !n.vao && q.t.startsWith(n.t.split(' · ')[0])); if (cu) { cu.e.remove(); NH.splice(NH.indexOf(cu), 1) } const e = D.createElement(q.url ? 'a' : 'span'); e.className = 'lb3 kd'; if (q.url) { e.href = q.url; e.style.pointerEvents = 'auto'; e.style.textDecoration = 'none' } e.textContent = q.t; $('lop3').append(e); NH.push({ ...q, u: 7.5, e }) } NH.sort((a, b) => b.u - a.u) } }); G.HB = HB; taoNhan3(); $('k2').hidden = false; $('vin').hidden = false; b3 = true; cat = !!chon; kieu(true); G.nhin(true) } }
  catch (e) { console.warn('Không mở được 3D, dùng bản 2D', e); if (G) G.canvas.remove(); G = null; b3 = false }
}
const tro = new Map(); let di = 0, dau = null, kc = 0;
box.addEventListener('pointerdown', e => { if (b3 || e.target.closest('.dk,.ph,.bc-tom,#tmh,.lc')) return; tro.set(e.pointerId, [e.clientX, e.clientY]); if (tro.size === 1) { di = 0; dau = e.target } else di = 99; kc = 0; box.classList.add('keo') });
addEventListener('pointermove', e => {
  const p = tro.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1];
  if (tro.size === 1) { di += Math.hypot(dx, dy); if (di > 6) { V.x += dx; V.y += dy; ap() } }
  tro.set(e.pointerId, [e.clientX, e.clientY]);
  if (tro.size === 2) { const [a, b] = [...tro.values()], r = box.getBoundingClientRect(), d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (kc) { V.x += dx / 2; V.y += dy / 2; phong(d / kc, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top) } kc = d }
});
const tha = e => { if (!tro.delete(e.pointerId)) return; kc = 0; if (!tro.size) box.classList.remove('keo'); if (e.type === 'pointerup' && !tro.size && di <= 6 && dau) bam(dau); if (!tro.size) dau = null };
addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
box.addEventListener('wheel', e => { if (b3 || e.target.closest('.bc-tom,.lc')) return; e.preventDefault(); const r = box.getBoundingClientRect(); phong(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX - r.left, e.clientY - r.top) }, { passive: false });
function bam(el) { const v = el.closest && el.closest('[data-vao]'); if (v) return chuyen(v.dataset.vao); const c = el.closest && el.closest('[data-ma]'); if (c) moCan(c.dataset.ma) }

/* ---------- phần dưới ---------- */
function doiToa(k) { toa = k; if (!nhomT(k, tang)) tang = '04'; if (chon && chon.split('-')[0] !== k) dong(); veDuoi() }
function doiTang(t) { tang = t; cat = b3 && coToa(); if (chon && chon.split('-')[1] !== t) dong(); else veSan(); veMB(); $('tSel').value = t; if (b3) { nutTang(); if (cat) toiKhung() } else veTang() }
function veMB() {
  const n = nhomT(toa, tang), [x, y, w, h] = MB[toa].khung, LE = 14; $('mbT').textContent = `Mặt bằng tầng ${tang} ${MB[toa].ten}`;
  const bv = anhBV(toa, tang, 'bvp');
  $('plan').innerHTML = `<div class="plan-o"><svg${bv ? ' class="bv"' : ''} viewBox="${x - LE} ${y - LE} ${w + 2 * LE} ${h + 2 * LE}" role="group" aria-label="Mặt bằng tầng ${tang} ${MB[toa].ten}">${bv}${veCan(toa, tang)}${n.o.filter(u => u.c).map(u => { const [a, b] = tam(u.s), ma = maCan(toa, tang, u.c), gg = gt(ma); return `<text x="${a.toFixed(1)}" y="${b.toFixed(1)}">${ma}</text><text x="${a.toFixed(1)}" y="${(b + 5).toFixed(1)}">${dt(u)}${gg ? ' · ' + gg : ''}</text>` }).join('')}</svg></div>`;
  xepPlan();
}
// nhan-ngoai.js bỏ lỡ lần vẽ lại sát nhau, nên xếp nhãn lại khi bản vẽ chưa có nhãn ngoài
let hp = 0; function xepPlan() { clearTimeout(hp); hp = setTimeout(() => { const o = D.querySelector('.plan-o'); if (window.NhanNgoai && o && !o.__nn) NhanNgoai.phang($('plan')) }, 160) }
function veBang() {
  const N0 = MB[toa].nhom.slice().reverse(); let h = '<table class="g"><tbody>';
  for (const n of N0) {
    const o = n.o.filter(u => u.c).sort((a, b) => THU.indexOf(a.c) - THU.indexOf(b.c));
    h += `<tr><th class="t" scope="col">Tầng</th>${o.map(u => `<th scope="col">${u.c}<small>${u.l}</small><small>${so(u.tt)} m²</small></th>`).join('')}</tr>`;
    for (const t of n.t.slice().reverse()) h += `<tr><th class="t" scope="row">${t}</th>${o.map(u => { const ma = maCan(toa, t, u.c), s = tinh(ma), g = Q.available[ma], [m, sg] = MAU[u.l]; return `<td><button type="button" data-ma="${ma}" class="${s || (sg ? 'trang' : '')}${g && g.dq ? ' dq' : ''}${loc !== 'all' && u.l !== loc ? ' mo' : ''}${ma === chon ? ' chon' : ''}" style="background:var(${m})" aria-label="${ma}, ${u.l}${g ? ', ' + ty(g.gia) + ' tỷ' : s ? ', đã bán' : ', chưa có giá'}">${g ? ty(g.gia).slice(0, -1) : s ? 'bán' : '·'}</button></td>` }).join('')}</tr>`;
  }
  $('gw').innerHTML = h + '</tbody></table>';
}
function veDuoi() {
  D.querySelectorAll('[data-toa]').forEach(b => { b.classList.toggle('on', b.dataset.toa === toa); b.setAttribute('aria-pressed', b.dataset.toa === toa) });
  const dem = {}; let tong = 0; MB[toa].nhom.forEach(n => n.o.forEach(u => { if (u.c) { dem[u.l] = (dem[u.l] || 0) + n.t.length; tong += n.t.length } }));
  const con = Object.entries(Q.available).filter(([m]) => m.startsWith(toa + '-')), T = dsT(toa);
  $('tomTat').innerHTML = `<b>${tong} căn hộ</b> từ tầng ${T[0]} đến tầng ${T[T.length - 1]}. ` + (con.length ? `Bảng hàng đang có <b>${con.length} căn</b>, giá từ <b>${ty(Math.min(...con.map(x => x[1].gia)))} tỷ</b>.` : 'Bảng hàng hiện chưa có giá từng căn, web sẽ tự hiện giá ngay khi có.');
  $('gwNote').textContent = con.length ? 'Số trong ô là giá tỷ đồng, đã gồm VAT và KPBT. Ô xanh: còn hàng. Ô có dấu chấm: chưa có thông tin trên bảng hàng. ★ là quỹ độc quyền.' : 'Màu ô theo loại căn. Dấu chấm: chưa có thông tin trên bảng hàng. Bấm vào ô để xem thông số căn.';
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
  const doi = nhin !== k; chon = ma; toa = k; tang = t; if (doi) chuyen(k, b3); else { cat = b3; veSan(); if (b3) { nutTang(); toiKhung() } } veDuoi();
  const g = Q.available[ma], s = tinh(ma), tg = $('cTag'); tg.textContent = g ? (g.dq ? 'Còn hàng, quỹ độc quyền' : 'Còn hàng') : s ? 'Đã bán' : 'Chưa có giá trên bảng hàng'; tg.className = 'tag ' + (g ? 'con' : s ? 'ban' : '');
  $('cTen').textContent = ma; $('cGia').textContent = g ? `${ty(g.gia)} tỷ, gồm VAT và KPBT` : '';
  const R = [['Loại căn', u.l + (u.l === '4PN' ? ' (thang máy riêng)' : '')], ['Thông thủy', so(u.tt) + ' m²' + (u.tt2 ? ' + ' + so(u.tt2) + ' m²' : '')], ['Tim tường', so(u.tim) + ' m²' + (u.tim2 ? ' + ' + so(u.tim2) + ' m²' : '')], ['Hướng ban công', u.h], ['Tầng', t + (u.tt2 ? ' và ' + (+t + 1) : '')], ['View', u.v], ['Tòa', MB[k].ten]];
  if (g) R.unshift(['Giá', ty(g.gia) + ' tỷ']);
  $('cDl').innerHTML = R.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  const p = giaDK(u), v = x => x.toFixed(3).replace('.', ',');
  $('cBg').innerHTML = p ? `<h3>Khoảng giá dự kiến của loại căn này</h3><table>${[['Theo tiến độ', 3], ['Vay hỗ trợ lãi suất', 5], ['Thanh toán sớm', 7]].map(([a, i]) => `<tr><td>${a}</td><td>${v(p.d[i])} – ${v(p.d[i + 1])} tỷ</td></tr>`).join('')}</table>` : '';
  $('cNote').textContent = p ? `Bảng giá dự kiến tháng 7/2026, gồm VAT và KPBT, nhóm ${p.n.ten.toLowerCase().replace('wonder wave park', 'Wonder Wave Park').replace('ngọc trai', 'Ngọc Trai')}${p.dung ? '' : ' (bảng giá chưa có dòng riêng cho view của căn này)'}.` : 'Loại căn này chưa có trong bảng giá dự kiến, anh chị nhắn Zalo để hỏi giá.';
  $('card').hidden = false; track('xem_can', { code: ma }); setTimeout(() => loRa(u, k), 140); return true;
}
// thẻ tóm tắt nổi che mất căn vừa chọn thì kéo sa bàn cho căn hiện ra
function loRa(u, k) {
  if (b3) return; const t = D.querySelector('.bc-tom'); if (!t || t.hidden || !chon || nhin !== k) return; const P = u.s.map(p => chieu(ra(k, p))), r = t.getBoundingClientRect(), o = box.getBoundingClientRect(), x0 = r.left - o.left, y0 = r.top - o.top, mx = Math.max(...P.map(p => p[0])), my = Math.max(...P.map(p => p[1]));
  if (mx < x0 - 4 || my < y0 - 40) return; if (x0 < 60) V.y -= my - y0 + 56; else V.x -= mx - x0 + 90; ap();
}
function dong() { if (!chon) return; chon = null; $('card').hidden = true; veSan(); veBang(); veMB() }

/* ---------- sự kiện ---------- */
D.addEventListener('click', e => {
  const b = e.target.closest('button,[data-to],#plan [data-ma]'); if (!b) return; const d = b.dataset;
  if (b.id === 'k2') return kieu(!b3); if ('cat' in d) return xemCat(d.cat); if (b.id === 'caToa') return xemCat(''); if (d.vao3) return chuyen(d.vao3); if (d.r) return G.xoay(+d.r);
  if (d.nhin) { if (chon && chon.split('-')[0] !== d.nhin) dong(); chuyen(d.nhin) } else if (d.z) phong(+d.z);
  else if (d.t) { const T = dsT(toa), i = T.indexOf(tang) + +d.t; if (T[i]) doiTang(T[i]) }
  else if (d.toa) { if (coToa()) { if (chon && chon.split('-')[0] !== d.toa) dong(); chuyen(d.toa) } else { doiToa(d.toa); veSan() } } else if (d.l) { loc = d.l; veDuoi(); veSan() } else if (d.pa) { pa = +d.pa; veGia() }
  else if (d.ma) moCan(d.ma); else if ('to' in d) { const z = $('zoom'), i = z.querySelector('img'); i.src = b.src; i.alt = b.alt; z.hidden = false; $('zoomX').focus() }
});
$('tSel').onchange = e => doiTang(e.target.value); $('cardX').onclick = dong;
$('zoom').onclick = () => { $('zoom').hidden = true }; addEventListener('keydown', e => { if (e.key === 'Escape') $('zoom').hidden = true });
$('srch').onsubmit = e => {
  e.preventDefault(); const m = $('q').value.toUpperCase().replace(/[\s._]+/g, '-').match(/^(?:THE-?)?(?:RISE-?|R-?)?([12])-?(\d{1,2})-?(\d{2}A?)$/); const ma = m && `R${m[1]}-${m[2].padStart(2, '0')}-${m[3]}`;
  if (ma && moCan(ma)) $('qm').textContent = ''; else $('qm').textContent = 'Không thấy mã căn này. Gõ theo dạng R1-12-05A: tòa, tầng, số căn.';
};
let rong = 0; new ResizeObserver(() => { if (!MB) return; const f = D.documentElement.classList.contains('tmh-bat'); if (Math.abs(box.clientWidth - rong) > 40 || f !== !!box.dataset.full) { rong = box.clientWidth; box.dataset.full = f ? '1' : ''; if (G) G.co(); toiKhung() } else { if (G) G.co(); ap() } }).observe(box);

// thanh lọc căn: bảng hàng chỉ có mã và giá, loại căn, tầng, diện tích, hướng lấy từ mặt bằng chủ đầu tư
// chưa có bảng hàng từng căn: lọc trên đủ mọi căn của mặt bằng (như Masteri Grand Coast, The Senique), có bảng hàng thì lọc căn còn hàng và check
const tatCa = () => Object.entries(MB).flatMap(([k, T]) => T.nhom.flatMap(n => n.t.flatMap(t => n.o.map(u => { const ma = maCan(k, t, u.c), s = tinh(ma), g = Q.available[ma];
  return { ma, ten: ma, tt: s || 'con', toa: T.ten, tang: t, loai: u.l, dt: u.tt, huong: u.h, gia: g && g.gia ? +g.gia : null } })))).filter(u => !(u.ma in Q.sold));
const coQuy = () => Object.keys(Q.available || {}).length + Object.keys(Q.check || {}).length >= 5;
if (window.LocCan) LocCan.tao({ khung: '#khung', them: ['toa', 'dt'], can: () => !MB ? [] : coQuy() ? LocCan.tuQuy(Q, ma => { const u = canMa(ma); return u ? { loai: u.l, tang: ma.split('-')[1], dt: u.tt, huong: u.h, toa: (MB[ma.split('-')[0]] || {}).ten } : {} }) : tatCa(), chon: ma => moCan(ma), loc: t => { tap = t; lanL++; veSan(); if (MB) veMB() } });

/* ---------- dữ liệu ---------- */
const lay = f => fetch(f, { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json() });
function nhan(q) { Q = { ...q, available: q.available || {}, sold: q.sold || {} }; window.SB_Q = Object.keys(Q.available).length ? Q : undefined; const n = Object.keys(Q.available).length; $('upd').textContent = (n ? `Còn ${n} căn, cập nhật ` : 'Chưa có giá từng căn, kiểm tra ') + (q.updated || '') }
const docQuy = () => lay('quy-hang.json?t=' + Math.floor(Date.now() / 60000)).then(nhan);
Promise.all([lay('mat-bang.json?v=1'), lay('bang-gia.json?v=1'), docQuy().catch(() => { $('upd').textContent = '' })]).then(([m, g]) => {
  MB = m; BG = g; $('cg').innerHTML = LOAI.map(l => `<span><i style="background:var(${MAU[l][0]})"></i>${l}</span>`).join('');
  const p = new URLSearchParams(location.search), ma = (p.get('can') || '').toUpperCase(); rong = box.clientWidth;
  veDuoi(); veGia(); chuyen(MB[p.get('toa')] ? p.get('toa') : 'all'); if (ma) moCan(ma); mo3D();
  setInterval(() => { if (!D.hidden) docQuy().then(() => { veSan(); veDuoi() }).catch(() => { }) }, 5 * 60 * 1000);
}).catch(e => { console.error(e); $('gw').innerHTML = '<p>Chưa tải được dữ liệu sa bàn. Anh chị tải lại trang giúp em.</p>' });
