// Sa bàn Imperia Holiday Hạ Long – The Bayside: 4 tòa A1, A2, B1, B2, 80 trục căn mỗi tầng.
// mat-bang.json: viền từng trục căn vẽ theo mặt bằng tầng điển hình của chủ đầu tư (tầng 6–14, 16–28), toạ độ 4000 × 1315.
// quy-hang.json: quỹ căn, do tools/auto_sync_imperia_holiday.py ghi mỗi 5 phút.
const $ = id => document.getElementById(id), D = document;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const track = (e, d) => { try { window.__track && window.__track(e, d) } catch (_) { } };
const TANG = ['05', '06', '07', '08', '09', '10', '11', '12', '12A', '15A', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28'];
const so = f => f === '12A' ? 13 : f === '15A' ? 14 : +f;          // tầng 15 là tầng tiện ích
const TOA = ['A1', 'A2', 'B1', 'B2'], TEN = { con: 'Còn hàng', check: 'Check admin', ban: 'Đã bán', ngoai: 'Chưa có trong quỹ' };
const so1 = (x, n) => x.toLocaleString('vi-VN', { minimumFractionDigits: n, maximumFractionDigits: n });
const ty = d => so1(d / 1e9, 2), tyF = d => (d / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 3 }) + ' tỷ', dong = d => d.toLocaleString('vi-VN') + ' đ', m2 = v => v == null ? '' : v.toLocaleString('vi-VN') + ' m²';
// Quà tặng Sống Xanh Bên Vịnh (triệu/căn) theo trục căn – chính sách chủ đầu tư 06/2026
const QUA = {};
[[65, 'A1.17 A2.01 A2.02 A2.03 A2.05A A2.10 A2.11 A2.12 B1.01 B1.02 B1.08 B1.09 B1.10 B1.11 B1.23 B2.09'], [50, 'A1.08 A1.15A B2.01 B2.12'],
[80, 'A1.03 A2.09 B1.03 B2.06'], [70, 'A1.09 B2.17 A1.11 A1.12 A1.12A A2.16 A2.17 A2.18 A2.19 A2.20 A2.21 B1.15A B1.15 B1.16 B1.17 B1.18 B1.19 B2.12A B2.15A B2.15'],
[95, 'A1.16 A2.12A A2.15A A2.23 B1.12 B1.21 B1.22 B2.10 A1.10 B2.16'], [115, 'A1.02 A2.05 A2.08 A2.22 B1.05A B1.08A B1.12A B2.08A'], [85, 'A1.06 A1.08A A1.15 A2.15 B1.20 B2.02 B2.03 B2.11'],
[155, 'A1.01 A1.05 A1.05A A2.06 A2.08A B1.05 B1.06 B2.05A B2.05 B2.08']].forEach(([g, s]) => s.split(' ').forEach(c => QUA[c] = g));

let tap = null, lan = 0;   // tap: các căn khớp thanh lọc (assets/loc-can.js), null là không lọc
const stL = c => tap && !tap.has(c.ma) && (c.st === 'con' || c.st === 'check') ? 'ngoai' : c.st;
let MB, Q, vw = '3', toa = '', chiCon = false, tang = '17', chon = null, gToa = 'A2', moHet = false;
const tach = ma => { const m = /^(A1|A2|B1|B2)\.(\d{2}A?)(\d{2}A?)$/.exec(ma); return m && { toa: m[1], tang: m[2], can: m[3], truc: m[1] + '.' + m[3] } };
const maCua = (truc, f) => truc.slice(0, 3) + f + truc.slice(3);
function can(ma) {                                                   // trạng thái + thông số 1 căn
  for (const [k, t] of [['available', 'con'], ['check', 'check'], ['sold', 'ban']]) if (Q[k][ma]) return { ma, st: t, ...Q[k][ma] };
  return { ma, st: 'ngoai' };
}

/* ───────── Mặt bằng 2D: ảnh gốc chủ đầu tư + lớp màu trạng thái, chữ vẽ bằng vector nên luôn nét ───────── */
const CO = { con: ['#15803d', .34], check: ['#f5b301', .4], ban: ['#5d6166', .42], ngoai: ['#fff', .08] };
const dg = p => p.map(q => q.join(',')).join(' ');
function lopCan(f, hl, gon) {
  return Object.entries(MB.can).map(([t, u]) => {
    const ma = maCua(t, f), c = can(ma), [mau, mo] = CO[stL(c)], mo2 = !gon && ((toa && !t.startsWith(toa)) || (chiCon && c.st !== 'con' && c.st !== 'check'));
    return `<g class="u" data-ma="${ma}"${mo2 ? ' opacity=".35"' : ''}><polygon points="${dg(u.p)}" fill="${mau}" fill-opacity="${mo}" stroke="${ma === hl ? '#e31b23' : '#1d2023'}" stroke-width="${ma === hl ? 12 : 2}" stroke-linejoin="round"/>` + '</g>';
  }).join('');
}
// mã căn, diện tích, giá nằm ngoài mép tòa, có đường gióng vào căn (assets/nhan-ngoai.js)
let NN2 = null;
function nhan2() { const v = $('v2'); NN2 ||= NhanNgoai.tao(v, { chon: ma => mo(ma) }); const ds = Object.entries(MB.can).filter(([t]) => !toa || t.startsWith(toa));
  NN2.dat([tang, chon, toa, chiCon, lan, Q.updated].join('|'), ds.map(([t, u]) => { const ma = maCua(t, tang), c = can(ma), ban = c.st === 'con' || c.st === 'check'; return { ma, ten: ma, phu: m2(c.dt || u.tt) + (c.gia && c.st !== 'ban' ? `</i><i>${ty(c.gia)} tỷ` : c.st === 'ban' ? '</i><i>Đã bán' : ''), tt: stL(c) === 'ngoai' ? '' : c.st, mo: chiCon && !ban, on: ma === chon, uu: ma === chon ? 9 : c.st === 'con' ? 5 : c.st === 'check' ? 4 : c.st === 'ban' ? 2 : 1, p: u.p } }), MB.loi);
  const r = khung2(); NN2.xep(p => [(p[0] - VB.x) / VB.w * r.width, (p[1] - VB.y) / VB.h * r.height]) }
const VB = { x: 0, y: 0, w: 4000, h: 1315 }; let net = false, henN = 0;
const khung2 = () => $('v2').getBoundingClientRect();
function datVB() { const s = $('v2').firstElementChild; if (!s) return; s.setAttribute('viewBox', `${VB.x} ${VB.y} ${VB.w} ${VB.h}`);
  const r = khung2(); if (!net && r.width * (devicePixelRatio || 1) / VB.w * 4000 > 2900) { net = true; $('v2').querySelector('.nen').insertAdjacentHTML('beforeend', [0, 1, 2, 3].map(i => `<image href="net-${i}.webp" x="${i * 1000}" y="0" width="1001" height="${MB.h}" preserveAspectRatio="none"/>`).join('')) } if (!henN) henN = requestAnimationFrame(() => { henN = 0; nhan2() }) }
function vua2(t) {                                                   // đưa cả dãy hoặc 1 tòa vào vừa khung nhìn
  const r = khung2(); if (!r.width) return; let x0 = 0, x1 = 4000, y0 = 0, y1 = MB.h;
  const ds = Object.entries(MB.can).filter(([k]) => !t || k.startsWith(t)).flatMap(([, u]) => u.p); x0 = Math.min(...ds.map(p => p[0])) - 40; x1 = Math.max(...ds.map(p => p[0])) + 40; y0 = Math.min(...ds.map(p => p[1])) - 40; y1 = Math.max(...ds.map(p => p[1])) + 40;
  const tren = r.width < 700 ? 150 : 170, duoi = 100, a = r.width / Math.max(120, r.height - tren - duoi), k = Math.max(x1 - x0, (y1 - y0) * a) / r.width;
  VB.w = r.width * k; VB.h = r.height * k; VB.x = (x0 + x1 - VB.w) / 2; VB.y = (y0 + y1) / 2 - (tren + (r.height - tren - duoi) / 2) * k; datVB();
}
function ve2() {
  const v = $('v2'); if (!v.firstElementChild) v.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mặt bằng tầng"><g class="nen"><image href="mat-bang.webp" x="0" y="0" width="4000" height="${MB.h}" preserveAspectRatio="none"/></g><g class="lop"></g></svg>`;
  v.querySelector('.lop').innerHTML = lopCan(tang, chon); datVB();
  $('tangs').innerHTML = TANG.map(f => { const n = Object.keys(Q.available).filter(m => tach(m).tang === f).length; return `<button type="button" data-f="${f}" class="${f === tang ? 'on' : ''}${n ? '' : ' k'}" aria-label="Tầng ${f}, còn ${n} căn">${f}<small>${n || '–'}</small></button>` }).join('');
}
function phong(f, cx, cy) { const r = khung2(), w = Math.min(9000, Math.max(220, VB.w * f)); f = w / VB.w; const px = VB.x + (cx - r.left) / r.width * VB.w, py = VB.y + (cy - r.top) / r.height * VB.h; VB.x = px - (px - VB.x) * f; VB.y = py - (py - VB.y) * f; VB.w = w; VB.h *= f; datVB() }
{
  const v = $('v2'), P = new Map(); let di = 0, kc = 0;
  v.addEventListener('wheel', e => { e.preventDefault(); phong(Math.exp(e.deltaY * .0015), e.clientX, e.clientY) }, { passive: false });
  v.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); di = P.size > 1 ? 99 : 0; kc = 0 });
  addEventListener('pointermove', e => { const a = P.get(e.pointerId); if (!a) return; const b = [e.clientX, e.clientY], r = khung2(); P.set(e.pointerId, b);
    if (P.size === 1) { di += Math.hypot(b[0] - a[0], b[1] - a[1]); if (di > 5) { VB.x -= (b[0] - a[0]) / r.width * VB.w; VB.y -= (b[1] - a[1]) / r.height * VB.h; datVB() } }
    else { const [p, q] = [...P.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (kc) phong(kc / d, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); kc = d } });
  const het = e => { if (!P.delete(e.pointerId)) return; kc = 0 }; addEventListener('pointerup', het); addEventListener('pointercancel', het);
  v.addEventListener('click', e => { const g = e.target.closest('.u'); if (g && di <= 5) mo(g.dataset.ma) });
}

/* ───────── 3D: mỗi trục căn là một khối theo đúng viền mặt bằng, xếp theo tầng thật ───────── */
const S = .0476, CX = 2003.5, CZ = 640, FH = 3.3, Y5 = 18.5, MAU = { con: 0x16934a, check: 0xf5b301, ban: 0x85888d, ngoai: 0x9db0ba };
const yT = n => Y5 + (n - 5) * FH;
const MAU3 = { con: 0x46d27f, check: 0xffd04a, ban: 0xb9bec3, ngoai: 0xffffff };   // nhân lên ảnh mặt tiền: căn chưa có trong quỹ giữ màu thật của mặt tiền
// Mặt tiền theo phối cảnh chủ đầu tư: kính xanh xám, lan can kính, khung trắng kem, nẹp đồng. 1 ảnh = 15 m ngang × 1 tầng (vẽ bằng canvas nên luôn nét)
// Cảnh quan chân đế theo phối cảnh chủ đầu tư: sân tầng 4 (bể vô cực 100 m, bể trẻ em, sân thể thao đa năng, sân vườn Alfresco, lối dạo, bồn cây), quảng trường tầng 1 với lối dạo vàng, mặt khối đế thương mại.
function canhQuan(THREE, r) {
  const K = 10, tx = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t };
  let sd = 11; const ng = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const ve = (x0, z0, x1, z1, f) => { const c = D.createElement('canvas'); c.width = (x1 - x0) * K; c.height = (z1 - z0) * K; const x = c.getContext('2d'); x.setTransform(K, 0, 0, K, -x0 * K, -z0 * K); f(x); return tx(c) };
  const co = (x, x0, z0, x1, z1, a, b, n) => { x.fillStyle = a; x.fillRect(x0, z0, x1 - x0, z1 - z0); for (let i = 0; i < n; i++) { x.fillStyle = b[i % b.length]; x.globalAlpha = .35 + ng() * .4; x.beginPath(); x.arc(x0 + ng() * (x1 - x0), z0 + ng() * (z1 - z0), .3 + ng() * .9, 0, 7); x.fill() } x.globalAlpha = 1 };
  const bon = (x, cx, cz, rx, rz) => { x.fillStyle = '#c9bea6'; x.beginPath(); x.ellipse(cx, cz, rx + .4, rz + .4, 0, 0, 7); x.fill(); x.save(); x.beginPath(); x.ellipse(cx, cz, rx, rz, 0, 0, 7); x.clip(); co(x, cx - rx, cz - rz, cx + rx, cz + rz, '#4f7d3b', ['#3d6a2e', '#6c9a4a', '#e07aa0', '#f2d36b', '#ffffff'], rx * rz * 3); x.restore() };
  const loi = (x, pts, w, mau) => { x.strokeStyle = mau; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke() };
  const song = (x0, x1, z, a, buoc = 2) => { const p = []; for (let x = x0; x <= x1; x += buoc) p.push([x, z + Math.sin(x / 11) * a]); return p };
  const tang4 = ve(-96.5, -28.5, 96.5, 36.5, x => {
    co(x, -96.5, -28.5, 96.5, 36.5, '#8fb468', ['#7ea65a', '#a3c47b', '#6f9a4e'], 2600);
    loi(x, song(-94, 94, 19, 2.2), 3.2, '#e6d4a2'); loi(x, song(-94, 94, -14, 1.6), 2.6, '#e6d4a2');
    for (const xx of [-74, -38, 0, 38, 74]) loi(x, [[xx, 19], [xx + 3, 4], [xx - 2, -14]], 2.4, '#e6d4a2');
    x.fillStyle = '#b98d62'; x.fillRect(-56, 24.5, 112, 12); x.strokeStyle = 'rgba(90,60,35,.35)'; x.lineWidth = .08; for (let u = -56; u < 56; u += .6) { x.beginPath(); x.moveTo(u, 24.5); x.lineTo(u, 36.5); x.stroke() }
    x.fillStyle = '#e9e1cf'; x.fillRect(57, 26.5, 16, 9.5);                                                                      // sàn quanh bể trẻ em
    x.fillStyle = '#c86f4b'; x.fillRect(-91, 17.5, 28, 17.5); x.fillStyle = '#4f8f69'; x.fillRect(-89.5, 19, 25, 14.5);           // sân thể thao đa năng
    x.strokeStyle = '#fff'; x.lineWidth = .18; x.strokeRect(-88.5, 20, 23, 12.5); x.beginPath(); x.moveTo(-77, 20); x.lineTo(-77, 32.5); x.stroke(); x.beginPath(); x.arc(-77, 26.25, 2, 0, 7); x.stroke();
    x.fillStyle = '#eadfc6'; x.fillRect(75, 22, 19, 13.5); for (let i = 0; i < 12; i++) { const a = 77.5 + (i % 4) * 4.6, b = 24.5 + Math.floor(i / 4) * 4; x.fillStyle = '#f8f6f0'; x.beginPath(); x.arc(a, b, 1, 0, 7); x.fill(); x.fillStyle = '#8a6a4a'; x.beginPath(); x.arc(a, b, .35, 0, 7); x.fill() }   // sân vườn Alfresco
    for (let i = 0; i < 40; i++) { const cx = -92 + ng() * 184, cz = -26 + ng() * 42; if (Math.abs(cz - 19) < 4 || Math.abs(cz + 14) < 3.5 || (cz > 16 && (cx < -60 || cx > 72))) continue; bon(x, cx, cz, 1.5 + ng() * 3, 1 + ng() * 1.8) }
    x.fillStyle = '#4d7a39'; x.fillRect(-96.5, -28.5, 193, 1.4); x.fillRect(-96.5, 35.6, 193, .9); x.fillRect(-96.5, -28.5, 1.4, 65); x.fillRect(95.1, -28.5, 1.4, 65);
  });
  const san = ve(-104, -33, 104, 46, x => {
    co(x, -104, -33, 104, 46, '#d9cfbb', ['#cfc4ad', '#e4dbc9'], 3000);
    x.fillStyle = '#5f8a46'; x.fillRect(-104, 39, 208, 5.5); loi(x, song(-103, 103, 41.5, 1.6, 1.5), 2.6, '#e8c45e');           // dải cây + lối dạo vàng dọc Hoàng Quốc Việt
    for (let i = 0; i < 26; i++) bon(x, -100 + i * 8, 43.5 + (i % 2) * .6, 2.2, .9); for (let i = 0; i < 22; i++) bon(x, -98 + i * 9.3, -31, 2.4, 1);
    for (const cx of [-101, 101]) for (let i = 0; i < 7; i++) bon(x, cx, -24 + i * 9.5, 1.6, 2.6);
  });
  // mặt khối đế: tầng 1–2 kính cửa hàng sáng đèn, tầng 3–4 kính tối với lam gỗ đồng đứng; 1 ảnh = 24 m ngang × 13,3 m cao
  const c = D.createElement('canvas'); c.width = 1024; c.height = 576; const x = c.getContext('2d'), m = 1024 / 24, h = 576 / 13.3, y = v => 576 - v * h;
  const g1 = x.createLinearGradient(0, y(5.2), 0, y(0)); g1.addColorStop(0, '#d9c29a'); g1.addColorStop(1, '#f1e2c2'); x.fillStyle = g1; x.fillRect(0, y(5.2), 1024, 5.2 * h);
  x.fillStyle = 'rgba(70,95,108,.35)'; x.fillRect(0, y(5.2), 1024, 5.2 * h); x.fillStyle = '#7a5434'; for (let u = 0; u < 1024; u += 3 * m) x.fillRect(u - 3, y(5.2), 6, 5.2 * h); x.fillRect(0, y(2.6) - 2, 1024, 4);
  const g2 = x.createLinearGradient(0, 0, 0, y(5.6)); g2.addColorStop(0, '#2f3f48'); g2.addColorStop(1, '#4b6370'); x.fillStyle = g2; x.fillRect(0, 0, 1024, y(5.6));
  x.fillStyle = '#a5723f'; for (let u = 0; u < 1024; u += .6 * m) x.fillRect(u, 0, 5, y(5.6)); x.fillStyle = '#e9e2d4'; x.fillRect(0, y(9.4) - 4, 1024, 8);
  x.fillStyle = '#4f7f3a'; for (let u = 0; u < 1024; u += 9) { x.fillRect(u, y(9.4) + 4, 7, 6 + (u * 13 % 17)); x.fillRect(u + 3, 0, 6, 5 + (u * 7 % 15)) }
  const dt = tx(c), de = lam => [66, 66, 1, 1, 194, 194].map((w, i) => { if (i === 2 || i === 3) return lam(0xcdbfa8); const t = dt.clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(w / 24, 1); t.needsUpdate = true; return lam(0xffffff, { map: t }) });
  return { tang4, san, de };
}
function matTien(THREE, r) {
  const W = 1024, H = 256, c = D.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), m = W / 15, h = H / (FH - .42);
  let sd = 7; const ng = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const gk = x.createLinearGradient(0, 0, 0, H); gk.addColorStop(0, '#2a3a44'); gk.addColorStop(.55, '#3f5864'); gk.addColorStop(1, '#5b7682'); x.fillStyle = gk; x.fillRect(0, 0, W, H);
  // ô kính: rèm, đèn ấm trong phòng, vệt trời phản chiếu
  for (let u = 0; u < W; u += 1.25 * m) { const v = ng(); if (v < .32) { x.fillStyle = `rgba(226,210,180,${.35 + ng() * .3})`; x.fillRect(u + 3, 10, 1.25 * m - 6, H * (.45 + ng() * .3)) } else if (v < .42) { x.fillStyle = 'rgba(255,214,150,.28)'; x.fillRect(u + 3, 10, 1.25 * m - 6, H - 20) } }
  x.save(); x.globalAlpha = .16; x.fillStyle = '#e8f4fa'; for (let u = -H; u < W; u += 150) { x.beginPath(); x.moveTo(u, H); x.lineTo(u + 70, H); x.lineTo(u + 70 + H * .5, 0); x.lineTo(u + H * .5, 0); x.fill() } x.restore();
  x.fillStyle = '#b8a789'; for (let u = 0; u < W; u += 1.25 * m) x.fillRect(u - 2, 0, 4, H);                                // đố kính
  const lc = H - 1.05 * h; x.fillStyle = 'rgba(205,225,232,.42)'; x.fillRect(0, lc, W, H - lc);                              // lan can kính
  x.fillStyle = '#8a9aa2'; for (let u = 0; u < W; u += .625 * m) x.fillRect(u, lc, 2, H - lc);
  x.fillStyle = '#f4efe6'; x.fillRect(0, lc - 4, W, 7);                                                                         // tay vịn trắng
  let u = 0; while (u < W) { const w = .32 * m; x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(u + w, 0, 5, H); x.fillStyle = '#efe7d9'; x.fillRect(u, 0, w, H); u += (3 + ng() * 1.5) * m }   // lam trắng đứng
  x.fillStyle = '#8a5c3c'; x.fillRect(0, 0, W, 6);                                                                              // nẹp đồng dưới sàn trên
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 15, -1 / (FH - .42)); t.offset.set(0, 1 / (FH - .42)); t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
// Vị trí thật: tâm khu đất HHO-B1.8 trên đường Hoàng Quốc Việt, Bãi Cháy (đo trên ảnh vệ tinh), trục dài tòa nhà lệch về phía Nam 3,4° ở đầu phía Đông
const VT = { lat: 20.95847, lon: 107.009407, goc: .06, z: 6.5 }; let T = null, cho3 = null;
const init3 = () => cho3 || (cho3 = dung3());
async function dung3() {
  const THREE = await import('three'), { OrbitControls } = await import('three/addons/controls/OrbitControls.js'), { mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js');
  const box = $('v3'), r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); box.append(r.domElement);
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0xd5e4ec); sc.fog = new THREE.Fog(0xd5e4ec, 1100, 3400);
  const cam = new THREE.PerspectiveCamera(36, 1, 2, 6000), ctl = new OrbitControls(cam, r.domElement);
  ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.maxPolarAngle = Math.PI * .485; ctl.minDistance = 35; ctl.maxDistance = 1500;
  sc.add(new THREE.HemisphereLight(0xffffff, 0x9fb08a, 1.9)); const sun = new THREE.DirectionalLight(0xfff3df, 2.1); sun.position.set(-120, 190, 160); sc.add(sun);
  const lam = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const day = (pts, h, co = 1) => { const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((mx + (x - mx) * co - CX) * S, -(my + (y - my) * co - CZ) * S))), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g };
  const M = new THREE.Matrix4(), hop = (x0, x1, z0, z1, y0, y1, c, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), lam(c, o)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); sc.add(m); return m };
  // nền, đường Hoàng Quốc Việt phía Nam, mặt nước, khối đế, bể bơi vô cực tầng 4
  const g0 = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), lam(0xaab6a4)); g0.rotation.x = -Math.PI / 2; g0.position.y = -.9; g0.renderOrder = -100; g0.material.depthWrite = false; sc.add(g0);   // vẽ trước ảnh vệ tinh, không che ảnh
  veTinh(THREE, sc, r, () => T.can = true);
  const CQ = canhQuan(THREE, r); hop(-104, 104, -33, 46, 0, .3, 0xffffff, { map: CQ.san }); { const m = hop(-97, 97, -29, 37, .3, 13.6, 0xffffff); m.material = CQ.de(lam) } hop(-97.5, 97.5, -29.5, 37.5, 5.2, 5.9, 0x8a5c3c); hop(-97.5, 97.5, -29.5, 37.5, 12.9, 13.8, 0x8a5c3c); hop(-96.5, 96.5, -28.5, 36.5, 13.8, 13.9, 0xffffff, { map: CQ.tang4 });
  hop(-52, 52, 26.5, 36.8, 13.9, 14.1, 0xc49a6c); hop(60, 70, 28.5, 34, 13.9, 14.05, 0x7fd6ea); hop(-97.6, 97.6, 37, 38.1, 12.3, 12.9, 0x4f7f3a); hop(-97.6, 97.6, 37, 37.9, 4.6, 5.2, 0x5a8a42);   // bể bơi trẻ em, dải cây rủ mép khối đế hop(-50, 50, 29.5, 36.5, 14.1, 14.3, 0x3fb4d0);
  // tòa nhà
  const N = TANG.length, trucs = Object.keys(MB.can), tatTang = [...TANG.map(so), 15, 29, 30], khoi = [];
  const mt = matTien(THREE, r), kinh = lam(0xffffff, { map: mt }); for (const t of trucs) { const im = new THREE.InstancedMesh(day(MB.can[t].p, FH - .42, .985), kinh, N); im.userData.t = t; im.frustumCulled = false; sc.add(im); khoi.push(im) }
  const sanG = mergeGeometries([...trucs.map(t => day(MB.can[t].p, .42, 1.012)), ...MB.loi.map(p => day(p, .42))]), san = new THREE.InstancedMesh(sanG, lam(0xfbf6ea), 27); san.frustumCulled = false; sc.add(san);
  const loi = new THREE.Mesh(mergeGeometries(MB.loi.map(p => day(p, 1))), lam(0xb8b2a6)); sc.add(loi);
  const gT = mergeGeometries(trucs.map(t => day(MB.can[t].p, FH - .42, .9))), t15 = new THREE.Mesh(gT, lam(0x8a5c3c)); t15.position.y = yT(15) + .42; sc.add(t15);   // tầng 15 tiện ích
  const gTren = mergeGeometries(trucs.map(t => day(MB.can[t].p, FH - .42, .985))), tren = [29, 30].map(n => { const m = new THREE.Mesh(gTren, lam(0xf2f4f5, { map: mt })); m.position.y = yT(n) + .42; m.userData.n = n; sc.add(m); return m });
  // vành mái màu đồng ở 4 mũi tòa, cây xanh quanh khối đế
  const vanh = new THREE.Group(); for (const ds of [['A1.05', 'A1.05A'], ['A2.08A', 'A2.06'], ['B1.06', 'B1.05'], ['B2.05', 'B2.05A']]) { const ps = ds.flatMap(t => MB.can[t].p), x = (ps.reduce((a, p) => a + p[0], 0) / ps.length - CX) * S, z = (ps.reduce((a, p) => a + p[1], 0) / ps.length - CZ) * S; for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(5.2 + i * .35, .32, 6, 40), lam(0xa9673a)); o.rotation.x = Math.PI / 2; o.scale.y = .72; o.position.set(x, yT(31) + 2.6 + i * 1.1, z - 1); vanh.add(o) } } sc.add(vanh);
  const cay = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.4, 1), lam(0x5f8a4b), 150); let ic = 0; const trong = (x, y, z, k) => { if (ic < 150) cay.setMatrixAt(ic++, M.makeScale(k, k * 1.15, k).setPosition(x, y, z)) };
  for (let i = 0; i < 44; i++) { const x = -104 + i * 4.85; trong(x, 2.4, 43 + (i % 3) * 1.6, .8 + (i * 7 % 5) * .09); trong(x, 2.4, -38 - (i % 4) * 1.5, 1) } for (let i = 0; i < 18; i++) trong(-64 + i * 1.6 + (i > 8 ? 100 : 0), 15.4, 14 + (i % 3) * 3.4, .6); cay.count = ic; sc.add(cay);
  // cây dừa trên sân tầng 4 và quảng trường, ghế tắm nắng bên bể vô cực, chòi Trạm bình minh / Trạm hoàng hôn ở hai đầu (theo phối cảnh, danh mục tiện ích tầng 4)
  { const la = [], than = new THREE.CylinderGeometry(.16, .26, 7, 6); than.translate(0, 3.5, 0);
    for (let i = 0; i < 8; i++) { const f = new THREE.BoxGeometry(3.4, .07, .7); f.translate(1.7, 0, 0); f.rotateZ(-.42); f.rotateY(i * Math.PI / 4 + .2); f.translate(0, 7, 0); la.push(f) }
    const dua = [[-82, 14, 10], [-70, 14, 12], [-58, 14, 22], [-40, 14, 20], [-26, 14, 23], [-8, 14, 21], [8, 14, 22], [24, 14, 20], [40, 14, 23], [56, 14, 21], [72, 14, 12], [86, 14, 18], [-90, 14, -20], [-60, 14, -22], [-20, 14, -24], [20, 14, -22], [60, 14, -24], [90, 14, -20], [-100, .3, 41], [-78, .3, 42], [-30, .3, 41], [10, .3, 42], [52, .3, 41], [96, .3, 42]];
    const tm = new THREE.InstancedMesh(than, lam(0x8a6a4a), dua.length), lm = new THREE.InstancedMesh(mergeGeometries(la), lam(0x4f8a3a, { side: THREE.DoubleSide }), dua.length);
    dua.forEach(([x, y, z], i) => { const k = .85 + (i * 37 % 7) * .05; M.makeRotationY(i * 1.7).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z); tm.setMatrixAt(i, M); lm.setMatrixAt(i, M) }); sc.add(tm, lm);
    const ghe = new THREE.InstancedMesh(new THREE.BoxGeometry(.75, .3, 1.9), lam(0xf4f1ea), 30); for (let i = 0; i < 30; i++) ghe.setMatrixAt(i, M.makeTranslation(-46 + i * 3.15, 14.25, 27.6)); sc.add(ghe);
    const du = new THREE.InstancedMesh(new THREE.ConeGeometry(1.6, .7, 10), lam(0xf7f3ea), 10), cot = new THREE.InstancedMesh(new THREE.CylinderGeometry(.05, .05, 2.4, 4), lam(0x8a6a4a), 10);
    for (let i = 0; i < 10; i++) { du.setMatrixAt(i, M.makeTranslation(-44 + i * 9.6, 16.5, 27.2)); cot.setMatrixAt(i, M.makeTranslation(-44 + i * 9.6, 15.1, 27.2)) } sc.add(du, cot);
    for (const x of [-93, 93]) { hop(x - 3, x + 3, 6, 12, 16.6, 16.9, 0xa9673a); for (const [a, b] of [[-2.7, 6.3], [2.7, 6.3], [-2.7, 11.7], [2.7, 11.7]]) hop(x + a - .12, x + a + .12, b - .12, b + .12, 13.9, 16.6, 0x8a5c3c) } }
  // nhãn
  const nhan = (txt, nen, chu, w = 18, dt = false) => { const c = D.createElement('canvas'); const x = c.getContext('2d'), ft = '800 60px "Be Vietnam Pro",sans-serif'; x.font = ft; c.width = Math.ceil(x.measureText(txt).width) + 44; c.height = 88; x.font = ft; x.fillStyle = nen; x.beginPath(); x.roundRect ? x.roundRect(0, 0, c.width, 88, 18) : x.rect(0, 0, c.width, 88); x.fill(); x.fillStyle = chu; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, c.width / 2, 47);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: dt, transparent: true, fog: false })); s.scale.set(w, w * 88 / c.width, 1); s.renderOrder = 5; return s };
  const ten = TOA.map(k => { const ds = trucs.filter(t => t.startsWith(k)).map(t => MB.can[t].o), s = nhan('Tòa ' + k, '#1d2023', '#fff', 21); s.position.set((ds.reduce((a, o) => a + o[0], 0) / ds.length - CX) * S, 0, (ds.reduce((a, o) => a + o[1], 0) / ds.length - CZ) * S); s.userData.k = k; sc.add(s); return s });
  const giaN = new THREE.Group(); sc.add(giaN);
  // mặt bằng tầng chủ đầu tư ốp lên mặt cắt: 4 ô theo net-0..3 (mỗi ô 1000 × 1315 toạ độ mặt bằng)
  const mbG = new THREE.Group(); mbG.visible = false; sc.add(mbG); const kN = Math.min(innerWidth, innerHeight) < 600 ? 1 : 2;
  const mbO = [0, 1, 2, 3].map(i => { const cv = D.createElement('canvas'); cv.width = 1000 * kN; cv.height = MB.h * kN; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = r.capabilities.getMaxAnisotropy();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1000 * S, MB.h * S), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .35, toneMapped: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set((i * 1000 + 500 - CX) * S, 0, (MB.h / 2 - CZ) * S); m.renderOrder = 3; mbG.add(m);
    const im = new Image(); im.decoding = 'async'; im.onload = () => { mbKhoa = ''; opMB() }; im.src = `net-${i}.webp`; return { cv, tx, im, kN } });
  const vien = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xe31b23, depthTest: false })); vien.renderOrder = 6; vien.visible = false; sc.add(vien);
  T = { mbG, mbO, vanh, THREE, r, sc, cam, ctl, khoi, san, loi, t15, tren, ten, giaN, nhan, vien, M, tatTang, day, can: true };
  const co = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); T.can = true };
  new ResizeObserver(co).observe(box); co(); ctl.addEventListener('change', () => T.can = true);
  const ray = new THREE.Raycaster(), p = new THREE.Vector2(); let xuong = null;
  const tim = e => { const b = r.domElement.getBoundingClientRect(); p.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(p, cam); const h = ray.intersectObjects([...khoi, ...(chiCon ? [] : [san])], false).find(h => h.object !== san || true); return h && h.object !== san ? maCua(h.object.userData.t, TANG[h.instanceId]) : null };
  r.domElement.addEventListener('pointerdown', e => xuong = [e.clientX, e.clientY]);
  r.domElement.addEventListener('pointerup', e => { if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 6) return; const ma = tim(e); if (ma) mo(ma) });
  let hx = 0; r.domElement.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || hx) return; hx = requestAnimationFrame(() => { hx = 0; const ma = tim(e), t = $('tip'); r.domElement.style.cursor = ma ? 'pointer' : 'grab'; if (!ma) { t.style.display = 'none'; return }
    const c = can(ma), b = $('g3').getBoundingClientRect(), u = MB.can[tach(ma).truc]; t.innerHTML = `<b>${ma}</b> ${c.loai || u.l}, ${m2(c.dt || u.tt)}<br>${TEN[c.st]}${c.gia && c.st !== 'ban' ? ': ' + tyF(c.gia) : ''}`; t.style.display = 'block'; t.style.left = Math.min(b.width - 110, Math.max(110, e.clientX - b.left)) + 'px'; t.style.top = Math.max(70, e.clientY - b.top) + 'px' }) });
  r.domElement.addEventListener('pointerleave', () => $('tip').style.display = 'none');
  let thay = true; new IntersectionObserver(d => thay = d[0].isIntersecting).observe(box);
  (function v() { requestAnimationFrame(v); if (vw !== '3' || !thay) return; ctl.update(); if (T.can) { T.can = false; r.render(sc, cam); xep3() } })();
  to3(); vua3(); return T;
}
// Ảnh vệ tinh Esri quanh dự án: mức 15 phủ rộng 2,5 km (vịnh, núi), mức 17 quanh 800 m, mức 18 sát dự án. Ô gần tải trước.
async function veTinh(THREE, sc, r, xong) {
  let toNuoc = () => { }; try { ({ toNuoc } = await import('/assets/mat-nuoc.js?v=17')) } catch (_) { }
  const R = 20037508.342789244, la = VT.lat * Math.PI / 180, km = 1 / Math.cos(la), X0 = R * VT.lon / 180, Y0 = R / Math.PI * Math.log(Math.tan(Math.PI / 4 + la / 2));
  const g = new THREE.Group(); g.rotation.y = VT.goc; g.position.z = VT.z; sc.add(g); const tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous');
  const nhe = Math.min(innerWidth, innerHeight) < 600, c = Math.cos(VT.goc), s = Math.sin(VT.goc);
  const lop = (z, lay, y) => { const T = 2 * R / 2 ** z, k = T / km, n = Math.ceil(2600 / k), i0 = Math.floor((X0 + R) / T), j0 = Math.floor((R - Y0) / T), ds = [];
    for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) { const a = ((i + .5) * T - R - X0) / km, b = (Y0 - (R - (j + .5) * T)) / km, x = a * c + b * s, w = -a * s + b * c; if (lay(x, w, k)) ds.push({ i, j, a, b, d: Math.hypot(x, w - 60) }) }
    return ds.sort((p, q) => p.d - q.d).map(o => () => new Promise(ok => tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${o.j}/${o.i}`, t => {
      toNuoc(t, z, o.i, o.j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
      const m = new THREE.Mesh(new THREE.PlaneGeometry(k + .2, k + .2), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, depthWrite: false, fog: true })); m.material.color.setScalar(1.12);
      m.rotation.x = -Math.PI / 2; m.position.set(o.a, y, o.b); m.renderOrder = z - 40; g.add(m); xong(); ok() }, undefined, ok))) };
  const viec = [...lop(15, (x, z, k) => Math.hypot(x, z) < 2500 + k, -.6), ...lop(17, (x, z, k) => Math.abs(x) < 800 + k / 2 && Math.abs(z) < 650 + k / 2, -.4), ...(nhe ? [] : lop(18, (x, z, k) => Math.abs(x) < 330 + k / 2 && z > -260 - k / 2 && z < 300 + k / 2, -.2))];
  const chay = () => { const f = viec.shift(); if (f) f().then(chay) }; for (let i = 0; i < 6; i++) chay();
}
function vua3() {                                                   // góc nhìn từ phía biển (Nam)
  if (!T) return; const { cam, ctl } = T, a = cam.aspect, t = Math.tan(cam.fov * Math.PI / 360), n = +$('cut').value, cao = yT(n) + 4;
  let cx = 0, rong = 188, sau = 12; if (toa) { const ds = Object.entries(MB.can).filter(([k]) => k.startsWith(toa)).flatMap(([, u]) => u.p.map(p => (p[0] - CX) * S)); cx = (Math.min(...ds) + Math.max(...ds)) / 2; rong = Math.max(...ds) - Math.min(...ds) + 14 }
  const thap = n < 29, d = Math.max((rong / 2 * 1.06) / (t * a), (cao * .62 + 12) / t * (thap ? .85 : 1)) + 24, g = thap ? .86 : .3, l = toa ? (toa[0] === 'A' ? .18 : -.18) : -.3;
  ctl.target.set(cx, thap ? cao * .8 : cao * .47, sau * .2); cam.position.set(cx + Math.sin(l) * Math.cos(g) * d, ctl.target.y + Math.sin(g) * d, Math.cos(l) * Math.cos(g) * d); ctl.update(); T.can = true;
}
// Nhãn mã căn, diện tích, giá ở tầng cắt: đặt NGOÀI mép tòa có đường gióng (assets/nhan-ngoai.js), đủ mọi căn
let NN3 = null, nh3 = false; const v3 = { v: null };
function nhan3() {
  if (!window.NhanNgoai || !T) return; NN3 ||= NhanNgoai.tao($('v3'), { chon: ma => mo(ma) });
  const n = +$('cut').value, f = TANG.find(x => so(x) === n); nh3 = !!f && n < 29 && vw === '3';
  if (!nh3) { NN3.dat('rong', []); return }
  const ds = Object.entries(MB.can).filter(([t]) => !toa || t.startsWith(toa));
  NN3.dat([f, chon, toa, chiCon, lan, Q.updated].join('|'), ds.map(([t, u]) => { const ma = maCua(t, f), c = can(ma), ban = c.st === 'con' || c.st === 'check';
    return { ma, ten: ma, phu: m2(c.dt || u.tt) + (c.gia && c.st !== 'ban' ? `</i><i>${ty(c.gia)} tỷ` : c.st === 'ban' ? '</i><i>Đã bán' : ''), tt: stL(c) === 'ngoai' ? '' : c.st, mo: chiCon && !ban, on: ma === chon, uu: ma === chon ? 9 : c.st === 'con' ? 5 : c.st === 'check' ? 4 : c.st === 'ban' ? 2 : 1, p: u.p } }), MB.loi);
  xep3();
}
function xep3() {
  if (!NN3 || !nh3 || !T) return; const { cam, THREE } = T, b = $('v3'), w = b.clientWidth, h = b.clientHeight, y = yT(+$('cut').value) + FH; v3.v ||= new THREE.Vector3();
  NN3.xep(p => { v3.v.set((p[0] - CX) * S, y, (p[1] - CZ) * S).project(cam); return [(v3.v.x + 1) / 2 * w, (1 - v3.v.y) / 2 * h] });
}
// Ốp mặt bằng tầng gốc lên mặt cắt: chỉ trong viền căn + lõi + hành lang, phủ màu trạng thái nhạt để vẫn thấy rõ bố trí căn
let mbKhoa = '', mbHen = 0;
function opMB() {
  if (!T) return; const n = +$('cut').value, f = TANG.find(x => so(x) === n), g = T.mbG; g.visible = !!f && n < 29; if (!g.visible) return; g.position.y = yT(n) + FH + .04;
  const khoa = [n, toa, chiCon, lan, Q.updated, chon].join('|'); if (khoa === mbKhoa) return; mbKhoa = khoa; clearTimeout(mbHen); mbHen = setTimeout(() => veMB(f), 60);
}
function veMB(f) {
  const ds = Object.entries(MB.can).filter(([t]) => (!toa || t.startsWith(toa))).map(([t, u]) => ({ t, u, c: can(maCua(t, f)) })).filter(o => !chiCon || o.c.st === 'con' || o.c.st === 'check');
  const xs = ds.flatMap(o => o.u.p.map(p => p[0])), x0 = Math.min(...xs) - 30, x1 = Math.max(...xs) + 30;
  const loi = MB.loi.filter(p => { const x = p.reduce((a, q) => a + q[0], 0) / p.length; return x > x0 && x < x1 });
  const duong = (x, p) => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath() };
  const TO = { con: ['rgba(22,163,74,.38)', '#0b7a3f', 13], check: ['rgba(245,179,1,.42)', '#c58a00', 13], ban: ['rgba(70,74,78,.46)', '#4b5055', 4], ngoai: ['rgba(255,255,255,0)', '#1d2023', 2] };
  for (const [i, o] of T.mbO.entries()) {
    const x = o.cv.getContext('2d'), k = o.kN; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, o.cv.width, o.cv.height);
    if (!o.im.complete || !o.im.naturalWidth || x1 < i * 1000 || x0 > i * 1000 + 1000) { o.tx.needsUpdate = true; continue }
    x.setTransform(k, 0, 0, k, -i * 1000 * k, 0); x.fillStyle = '#000'; x.strokeStyle = '#000'; x.lineJoin = 'round'; x.lineWidth = 34;
    for (const d of ds) { duong(x, d.u.p); x.fill(); x.stroke() } for (const p of loi) { duong(x, p); x.fill(); x.stroke() }
    x.globalCompositeOperation = 'source-in'; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(o.im, 0, 0, o.cv.width, o.cv.height);
    x.globalCompositeOperation = 'source-over'; x.setTransform(k, 0, 0, k, -i * 1000 * k, 0);
    for (const d of ds) { const st = stL(d.c), [nen, vien, lw] = TO[st]; duong(x, d.u.p); x.fillStyle = nen; x.fill(); x.strokeStyle = maCua(d.t, f) === chon ? '#e31b23' : vien; x.lineWidth = maCua(d.t, f) === chon ? 10 : lw; x.stroke() }
    o.tx.needsUpdate = true;
  }
  T.can = true;
}
function to3() {
  if (!T || !Q) return; const { THREE, khoi, san, loi, t15, tren, ten, giaN, nhan, vien, M, tatTang, day } = T, n = +$('cut').value, mau = new THREE.Color(), an = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const im of khoi) { const t = im.userData.t; TANG.forEach((f, i) => { const c = can(maCua(t, f)), k = so(f), hien = k <= n && (!toa || t.startsWith(toa)) && (!chiCon || c.st === 'con' || c.st === 'check'); im.setMatrixAt(i, hien ? M.makeTranslation(0, yT(k) + .42, 0) : an); im.setColorAt(i, mau.setHex(MAU3[stL(c)])) }); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere() }
  tatTang.forEach((k, i) => san.setMatrixAt(i, k <= n + (n >= 30 ? 1 : 0) ? M.makeTranslation(0, yT(k), 0) : an)); san.setMatrixAt(26, n >= 30 ? M.makeTranslation(0, yT(31), 0) : an); san.instanceMatrix.needsUpdate = true; san.computeBoundingSphere();
  const mo = chiCon || toa; san.material.transparent = !!mo; san.material.opacity = mo ? .045 : 1; san.material.depthWrite = !mo; san.material.needsUpdate = true;
  loi.scale.y = yT(Math.min(n, 30)) + FH - .5 - 13.9; loi.position.y = 13.9; loi.material.transparent = !!mo; loi.material.opacity = mo ? .06 : 1; loi.material.depthWrite = !mo; loi.material.needsUpdate = true;
  T.vanh.visible = n >= 30 && !mo; t15.visible = n >= 15 && !mo; tren.forEach(m => m.visible = m.userData.n <= n && !mo);
  ten.forEach(s => { s.position.y = yT(n) + FH + 9; s.visible = !toa && n >= 29 });
  nhan3(); opMB();
  const c = chon && tach(chon); vien.visible = !!c && so(c.tang) <= n; if (c) { vien.geometry.dispose(); vien.geometry = new THREE.EdgesGeometry(day(MB.can[c.truc].p, FH, 1.02), 30); vien.position.y = yT(so(c.tang)) }
  T.can = true;
}

/* ───────── Thẻ căn ───────── */
function mo(ma, tu) {                                             // tu: chọn từ danh sách / ô tìm → đưa sa bàn tới đúng tầng, đúng tòa
  const t = tach(ma); if (!t || !MB.can[t.truc] || !TANG.includes(t.tang)) return false;
  const u = MB.can[t.truc], c = can(ma), dt = c.dt || u.tt, hien = c.gia && c.st !== 'ban'; chon = ma;
  $('cTag').textContent = TEN[c.st]; $('cTag').className = 'tag ' + c.st; $('cMa').textContent = ma;
  $('cGia').innerHTML = hien ? `${tyF(c.gia)}<small>Gồm VAT, chưa KPBT. Khoảng ${Math.round(c.gia / dt / 1e6).toLocaleString('vi-VN')} triệu/m² thông thủy</small>` : '';
  const dl = [...(hien ? [['Giá gồm VAT', tyF(c.gia)]] : []), ['Loại căn', c.loai || u.l], ['Diện tích thông thủy', m2(dt)], ['Tòa, tầng', `${t.toa}, tầng ${t.tang}`], ...(c.view ? [['View', c.view.toLowerCase() === 'biển' ? 'Biển' : c.view[0].toUpperCase() + c.view.slice(1)]] : []),
    ...(hien ? [['Giá chưa VAT', dong(c.gia_cv)], ['Giá gồm VAT và KPBT', dong(c.gia_kp)]] : []), ...(QUA[t.truc] && c.st !== 'ban' ? [['Quà Sống Xanh Bên Vịnh', QUA[t.truc] + ' triệu']] : [])];
  $('cDl').innerHTML = dl.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('cNote').textContent = { con: 'Giá tạm tính theo bảng hàng, chưa trừ chiết khấu theo phương án thanh toán.', check: 'Căn này đang tạm ẩn trên bảng hàng nhưng chưa báo bán. Giá là giá ghi nhận gần nhất, cần hỏi lại trước khi tư vấn.', ban: 'Căn này đã bán. Nhắn Zalo để tìm căn cùng trục hoặc cùng tầm giá.', ngoai: 'Căn chưa có trong quỹ hàng hiện tại. Loại căn và diện tích theo mặt bằng tầng điển hình của chủ đầu tư.' }[c.st] + (t.tang === '05' ? ' Tầng 5 có thể khác đôi chút so với mặt bằng tầng điển hình.' : '');
  const xs = u.p.map(p => p[0]), ys = u.p.map(p => p[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, h = Math.max(330, (Math.max(...ys) - Math.min(...ys)) * 1.5), w = h * 2.1;
  $('cVt').innerHTML = `<svg viewBox="${mx - w / 2} ${my - h / 2} ${w} ${h}" role="img" aria-label="Vị trí và bố trí căn ${ma} trên mặt bằng tầng"><image href="mat-bang.webp" width="4000" height="${MB.h}" preserveAspectRatio="none"/>${[0, 1, 2, 3].filter(i => i * 1000 < mx + w / 2 && (i + 1) * 1000 > mx - w / 2).map(i => `<image href="net-${i}.webp" x="${i * 1000}" width="1001" height="${MB.h}" preserveAspectRatio="none"/>`).join('')}${Object.entries(MB.can).filter(([k]) => k !== t.truc).map(([, v]) => `<polygon points="${dg(v.p)}" fill="#fff" fill-opacity=".62"/>`).join('')}<polygon points="${dg(u.p)}" fill="none" stroke="#e31b23" stroke-width="5" stroke-linejoin="round"/></svg>`;
  $('card').hidden = false;
  if (tang !== t.tang) tang = t.tang; if (toa && toa !== t.toa) datToa('', true); if (tu || +$('cut').value < so(t.tang)) { $('cut').value = so(t.tang); doCut(); cao = false; if (tu) datToa(t.toa, true); vua3() }
  ve2(); if (tu && vw === '2') vua2(t.toa); to3(); if (vw === '2') giuaTang(); track('xem_can', { code: ma }); return true;
}
$('card').querySelector('.x').onclick = () => { $('card').hidden = true; chon = null; ve2(); to3() };

/* ───────── Danh sách, bảng tầng ───────── */
function veDs() {
  const L = $('lL').value, W = $('lW').value, t = $('lT').value, s = $('lS').value;
  let ds = [...Object.keys(Q.available), ...Object.keys(Q.check)].map(can).filter(c => (!t || c.ma.startsWith(t)) && (!L || c.loai === L) && (!W || (c.view || '').toLowerCase() === W.toLowerCase()));
  const g = c => c.gia || 9e12; ds.sort((a, b) => (a.st === 'check') - (b.st === 'check') || (s === 'gia2' ? g(b) - g(a) : s === 'dg' ? g(a) / a.dt - g(b) / b.dt : s === 'tang' ? so(b.tang) - so(a.tang) || g(a) - g(b) : g(a) - g(b)));
  const n = moHet ? ds.length : 24;
  $('ds').innerHTML = ds.length ? ds.slice(0, n).map(c => `<button type="button" data-ma="${c.ma}"><b>${c.ma}</b><span>${c.loai}, ${m2(c.dt)}<small>${c.view ? 'View ' + c.view.toLowerCase() : ''} ${c.st === 'check' ? '<em>Check admin</em>' : ''}</small></span><span class="g">${ty(c.gia)} tỷ<small>${Math.round(c.gia / c.dt / 1e6)} tr/m²</small></span></button>`).join('') : '<div class="load">Không có căn nào khớp bộ lọc. Thử bỏ bớt điều kiện.</div>';
  $('them').hidden = ds.length <= n; $('them').textContent = `Xem tất cả ${ds.length} căn`;
}
function veBang() {
  $('gT').innerHTML = TOA.map(k => `<button type="button" data-g="${k}" class="${k === gToa ? 'on' : ''}">Tòa ${k}</button>`).join('');
  const cs = Object.keys(MB.can).filter(t => t.startsWith(gToa)).sort((a, b) => a.slice(3).replace('A', '!').localeCompare(b.slice(3).replace('A', '!'), 'en', { numeric: true }));
  $('gw').innerHTML = `<table class="g"><thead><tr><th class="t">Tầng</th>${cs.map(t => `<th>${t.slice(3)}<small>${MB.can[t].l}</small><small>${MB.can[t].tt.toLocaleString('vi-VN')}</small></th>`).join('')}</tr></thead><tbody>${TANG.slice().reverse().map(f => `<tr><td class="t">${f}</td>${cs.map(t => { const c = can(maCua(t, f)); return c.st === 'ngoai' ? '<td></td>' : `<td><button type="button" class="${c.st}" data-ma="${c.ma}" aria-label="${c.ma} ${TEN[c.st]}">${c.st === 'ban' ? 'Bán' : ty(c.gia)}</button></td>` }).join('')}</tr>`).join('')}</tbody></table>`;
}
['lT', 'lL', 'lW', 'lS'].forEach(i => $(i).onchange = () => { moHet = false; veDs() });
$('them').onclick = () => { moHet = true; veDs() };
D.addEventListener('click', e => { const b = e.target.closest('#ds [data-ma],#gw [data-ma]'); if (b) return mo(b.dataset.ma, 1); const g = e.target.closest('[data-g]'); if (g) { gToa = g.dataset.g; veBang() } });
$('srch').onsubmit = e => { e.preventDefault(); if (!Q) return; const s = $('q').value.toUpperCase().replace(/[\s.\-_]/g, '').replace(/^([AB][12])/, '$1.'); $('qm').textContent = mo(s, 1) ? '' : 'Không thấy mã căn này. Gõ tòa, tầng, số căn, ví dụ A2.1717.' };

/* ───────── Nút trên sa bàn ───────── */
let cao = true; const giuaTang = () => { const x = $('tangs'), on = x.querySelector('.on'); if (on) x.scrollLeft = on.offsetLeft - x.offsetLeft - x.clientWidth / 2 + 23 };
const datToa = (t, im) => { toa = t; D.querySelectorAll('#sT button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); if (im) return; ve2(); vua2(t); to3(); vua3() };
$('sT').onclick = e => { const b = e.target.closest('button'); if (b && Q) { datToa(b.dataset.t); track('xem_toa', { toa: b.dataset.t || 'tat-ca' }) } };
$('sC').onclick = () => { if (!Q) return; chiCon = !chiCon; const b = $('sC').firstElementChild; b.classList.toggle('on', chiCon); b.setAttribute('aria-pressed', chiCon); ve2(); to3() };
function datVw(v) { vw = v; D.querySelectorAll('#sV button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); $('v3').hidden = $('b3').hidden = v !== '3'; $('v2').hidden = $('b2').hidden = v !== '2'; $('b3').style.display = v === '3' ? '' : 'none'; $('b2').style.display = v === '2' ? '' : 'none'; $('tip').style.display = 'none';
  if (v === '2') { ve2(); vua2(toa || (innerWidth < 700 ? 'A2' : '')); giuaTang() } else if (T) T.can = true; nhan3() }
$('sV').onclick = e => { const b = e.target.closest('button'); if (b && Q) { datVw(b.dataset.v); track('xem_3d', { v: b.dataset.v }) } };
$('tangs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = $('tangs').scrollLeft; tang = b.dataset.f; ve2(); $('tangs').scrollLeft = x };
// Cột tầng bên trái: bấm số tầng để cắt sa bàn tới tầng đó (thay thanh kéo, anh Hiếu yêu cầu 24/12/2026)
const CUT = [[30, 'Tất cả'], ...TANG.slice().reverse().flatMap(f => so(f) === 14 ? [[15, '15', 'TI'], [14, f]] : [[so(f), f]])];
const doCut = () => { const n = +$('cut').value, f = TANG.find(x => so(x) === n); $('cutv').textContent = f || (n === 15 ? '15 (tiện ích)' : n); veCut() };
function veCut() {
  const l = $('cutl'); if (!l) return; const n = +$('cut').value;
  l.innerHTML = CUT.map(([k, ten, ghi]) => { const sl = Q && !ghi && k < 30 ? Object.keys(Q.available).filter(m => so(tach(m).tang) === k).length : 0;
    return `<button type="button" data-k="${k}" class="${k === n ? 'on' : ''}${sl || k === 30 ? '' : ' k'}" aria-label="${k === 30 ? 'Xem cả tòa' : 'Tầng ' + ten + (ghi ? ' tiện ích' : ', còn ' + sl + ' căn')}">${ten}<small>${k === 30 ? '' : ghi || sl || '–'}</small></button>` }).join('');
  const b = l.querySelector('.on'); if (b) { const r = b.offsetTop - l.clientHeight / 2 + b.offsetHeight / 2; if (r < l.scrollTop || r > l.scrollTop + l.clientHeight - b.offsetHeight) l.scrollTop = r }
}
$('cutl').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('cut').value = b.dataset.k; $('cut').oninput() };
$('cut').oninput = () => { doCut(); to3(); const c = +$('cut').value >= 29; if (c !== cao) { cao = c; vua3() } };
let rw = innerWidth; addEventListener('resize', () => { if (!Q) return; if (vw === '2') vua2(toa || (innerWidth < 700 ? 'A2' : '')); else if (Math.abs(innerWidth - rw) > 80) vua3(); rw = innerWidth });

LocCan.tao({ khung: '#g3', can: () => Q && MB ? LocCan.tuQuy(Q) : [], chon: ma => mo(ma, 1), loc: t => { tap = t; lan++; ve2(); to3() } });

/* ───────── Nạp dữ liệu, tự đọc lại mỗi 5 phút ───────── */
const doc = () => fetch('quy-hang.json', { cache: 'no-cache' }).then(r => r.json());
function nhan(q) {
  Q = q; veCut(); const n = Object.keys(q.available).length; $('upd').innerHTML = `Còn <b>${n}</b> căn, cập nhật ${esc(q.updated)}`;
  ve2(); veDs(); veBang(); to3();
}
Promise.all([fetch('mat-bang.json').then(r => r.json()), doc()]).then(([mb, q]) => {
  MB = mb; const dem = {}; Object.keys(q.available).forEach(m => { const f = tach(m).tang; dem[f] = (dem[f] || 0) + 1 }); tang = Object.entries(dem).sort((a, b) => b[1] - a[1])[0]?.[0] || '17';
  nhan(q); datVw('3');
  init3().catch(e => { console.warn('Không mở được 3D, chuyển sang mặt bằng', e); $('sV').hidden = true; $('sV').style.display = 'none'; datVw('2') });
  const h = new URLSearchParams(location.search).get('can') || decodeURIComponent(location.hash.slice(1)); if (tach(h.toUpperCase())) mo(h.toUpperCase(), 1);
  setInterval(() => { if (!D.hidden) doc().then(x => { if (x.updated !== Q.updated) nhan(x) }).catch(() => { }) }, 3e5);
}).catch(() => { $('ds').innerHTML = '<div class="load">Chưa tải được quỹ căn. Anh chị tải lại trang giúp em.</div>' });
