// Sa bàn Vinhomes Central Park (Tân Cảng): 18 tòa căn hộ, khu The Villas, công viên, Landmark 81.
// du-lieu.json: toa[] (bo[]: bv = bản vẽ tầng trong D.bv, fl = các tầng áp dụng, a = phép đổi bản vẽ -> sa bàn), bv{} (can[]: căn, q = ranh; tg = tường chịu lực; v = đường bao; đơn vị dm), dat/ct/cay (cảnh nền, OpenStreetMap). Sa bàn: mét, x hướng Đông, y hướng Nam.
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"P2-25.12":{"tt":"con|check|ban","gia":16000,"ghi_chu":""},"P6A-20.05":{...}}} – gia tính theo triệu. Không đưa tên đại lý.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toNuoc } from '/assets/mat-nuoc.js?v=13';
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const so = v => Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const TEN = { 1: '1 phòng ngủ', 2: '2 phòng ngủ', 3: '3 phòng ngủ', 4: '4 phòng ngủ', P: 'Penthouse' }, MPN = { 1: '#f7c98b', 2: '#a9d8ee', 3: '#d5b9e2', 4: '#f5a3a0', P: '#e6cf7a' };
const ST = { con: ['Còn hàng', '#16a34a'], check: ['Check admin', '#eab308'], ban: ['Đã bán', '#9ca3af'] };
const [D, Q] = await Promise.all([fetch('du-lieu.json?v=1').then(r => r.json()), fetch('quy-hang.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}))]);
for (const t of D.toa) { t.h0 = t.id === 'L81' ? 22 : 9; t.ht = t.id === 'L81' ? 3.75 : (t.cao - 13) / (t.tang - 1); t.bo = t.bo.map(b => ({ ...D.bv[b.bv], ...b })); for (const b of t.bo) b.can = b.can.map(u => ({ ...u, p: u.q.map(q => [b.a[0] * q[0] + b.a[1] * q[1] + b.a[2], b.a[3] * q[0] + b.a[4] * q[1] + b.a[5]]) })) }
const HUONG = { B: 'Bắc', N: 'Nam', 'Đ': 'Đông', T: 'Tây', 'ĐB': 'Đông Bắc', 'ĐN': 'Đông Nam', TB: 'Tây Bắc', TN: 'Tây Nam' };
const quy = Q.can || {}, coQuy = Object.keys(quy).length > 0;
const gia = v => !v ? '' : v >= 1000 ? (v / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ' : v + ' tr';
const tang2 = f => f === 13 ? '12A' : f === 14 ? '12B' : String(f).padStart(2, '0'), tangChu = f => tang2(f).replace(/^0/, '');

/* ---------- cảnh ---------- */
const view = $('#view'), cv = $('#cv'), nhe = matchMedia('(max-width:820px)').matches;
const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: false });
ren.setPixelRatio(Math.min(devicePixelRatio || 1, nhe ? 2.5 : 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.localClippingEnabled = true;
const sc = new THREE.Scene(); sc.background = new THREE.Color('#dbe8f0'); sc.fog = new THREE.Fog('#dbe8f0', 2200, 4200);
const cam = new THREE.PerspectiveCamera(38, 1, 4, 5500), ctl = new OrbitControls(cam, cv);
Object.assign(ctl, { enableDamping: true, dampingFactor: .12, minDistance: 14, maxDistance: 2300, maxPolarAngle: 1.45, screenSpacePanning: false, zoomToCursor: true });
sc.add(new THREE.HemisphereLight('#ffffff', '#b9c4a8', 1.75));
const sun = new THREE.DirectionalLight('#fff3dd', 2.1); sun.position.set(-420, 640, 330); sun.castShadow = true; sun.shadow.mapSize.set(nhe ? 2048 : 4096, nhe ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -560, right: 560, top: 560, bottom: -560, near: 50, far: 1900 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .6; sc.add(sun);
// nền vector từ dữ liệu OpenStreetMap và bản vẽ chia lô: phóng gần vẫn nét. Vẽ theo thứ tự lớp, không ghi chiều sâu.
// k = 'xa': bối cảnh xung quanh, ẩn khi bật vệ tinh; k = 'khu': nền khu dự án
const nenXa = [], nenKhu = [];
D.dat.forEach((l, i) => { const h = l.p.map(r => { const s = new THREE.Shape(r[0].map(q => new THREE.Vector2(q[0], -q[1]))); s.holes = r.slice(1).map(x => new THREE.Path(x.map(q => new THREE.Vector2(q[0], -q[1])))); return s });
  const m = new THREE.Mesh(new THREE.ShapeGeometry(h), new THREE.MeshLambertMaterial({ color: l.c, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -40 + i; m.receiveShadow = true; sc.add(m); if (l.k === 'xa') nenXa.push(m); if (l.k === 'khu') nenKhu.push(m) });
const rong = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshLambertMaterial({ color: '#e4e8e1', depthWrite: false })); rong.renderOrder = -60; rong.rotation.x = -Math.PI / 2; rong.position.y = -2.4; sc.add(rong);
/* ảnh vệ tinh Esri: D.vt đổi tọa độ sa bàn <-> mét thật quanh gốc (la, lo), căn theo đường, góc lô và bờ hồ trên ảnh */
const NV = new THREE.Group(); sc.add(NV); let veTinh = false;
{ const V = D.vt, R = 6378137, N = Math.PI * R, rad = Math.PI / 180, C = Math.cos(V.la * rad), gx = R * V.lo * rad, gy = R * Math.asinh(Math.tan(V.la * rad)), k0 = 1;
  const qua = (mx, my) => [(mx - gx) * C, (gy - my) * C * .9935];
  const ld = new THREE.TextureLoader(); ld.setCrossOrigin('anonymous'); const tx0 = gx + 90 / C, ty0 = gy;
  const o = (z, k) => { const m = 2 * N / 2 ** z; return [m, Math.floor((tx0 - k / C + N) / m), Math.floor((N - ty0 - k * .8 / C) / m), Math.floor((tx0 + k / C + N) / m), Math.floor((N - ty0 + k * .8 / C) / m)] };
  // mỗi lớp: mức phóng, bán kính (m), cao độ; ô đã có lớp nét hơn che kín thì bỏ qua
  const lop = nhe ? [[15, 3000, -1.8], [17, 1000, -1.2], [18, 560, -.6]] : [[15, 3000, -1.8], [17, 1100, -1.2], [18, 620, -.6]];
  lop.forEach(([z, k, y], i) => { const [m, a0, b0, a1, b1] = o(z, k), t = lop[i + 1] && o(lop[i + 1][0], lop[i + 1][1]);
    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { if (t && a * m >= t[1] * t[0] && b * m >= t[2] * t[0] && (a + 1) * m <= (t[3] + 1) * t[0] && (b + 1) * m <= (t[4] + 1) * t[0]) continue;
      ld.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${b}/${a}`, T => { toNuoc(T, z, a, b); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const x = a * m - N, yy = N - b * m, q = [[x, yy], [x + m, yy], [x + m, yy - m], [x, yy - m]].map(p => qua(...p)), g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap(p => [p[0], y, p[1]]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
        const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: T, depthWrite: false })); o.renderOrder = -55 + i; NV.add(o); ve() }) } }) }
function doiNen(b) { veTinh = b; NV.visible = b; nenXa.forEach(m => m.visible = !b); nenKhu.forEach(m => m.visible = !b); rong.material.color.set(b ? '#5d6b54' : '#e6e9e0'); $('#vt').setAttribute('aria-pressed', b); $('#ng').textContent = b ? 'Ảnh vệ tinh: Esri, Maxar' : '© OpenStreetMap contributors'; ve() }
$('#vt').onclick = () => doiNen(!veTinh);

/* ---------- dựng hình ---------- */
const dt = p => { let a = 0; for (let i = 0; i < p.length; i++) { const b = p[(i + 1) % p.length]; a += p[i][0] * b[1] - b[0] * p[i][1] } return a / 2 };
const thuan = p => dt(p) > 0 ? p : [...p].reverse();
const tam = p => { let a = 0, x = 0, y = 0; for (let i = 0; i < p.length; i++) { const b = p[(i + 1) % p.length], c = p[i][0] * b[1] - b[0] * p[i][1]; a += c; x += (p[i][0] + b[0]) * c; y += (p[i][1] + b[1]) * c } return [x / 3 / a, y / 3 / a] };
const trong = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r };
class Khoi { // gom nhiều khối vào một lưới, nhớ mỗi tam giác thuộc đối tượng nào
  constructor() { this.v = []; this.uv = []; this.c = []; this.id = [] }
  tri(a, b, c, col, id, ua = [0, 0], ub = [0, 0], uc = [0, 0]) { this.v.push(...a, ...b, ...c); this.uv.push(...ua, ...ub, ...uc); for (let i = 0; i < 3; i++) this.c.push(col.r, col.g, col.b); this.id.push(id) }
  mat(p, y, col, id) { const V = p.map(q => new THREE.Vector2(q[0], q[1])); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V, [])) { const A = [p[a][0], y, p[a][1]], B = [p[b][0], y, p[b][1]], C = [p[c][0], y, p[c][1]]; ((B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0])) < 0 ? this.tri(A, B, C, col, id) : this.tri(A, C, B, col, id) } }
  tuong(p0, y0, y1, col, id, bx = 3.4, by = 3.5, tr = null) { const p = thuan(p0), t = tr && (p === p0 ? tr : [...tr].reverse()); for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length, a = p[i], b = p[j], A = t ? t[i] : a, B = t ? t[j] : b, l = Math.hypot(a[0] - b[0], a[1] - b[1]), u = Math.max(1, Math.round(l / bx)), h = (y1 - y0) / by;
      const a0 = [a[0], y0, a[1]], b0 = [b[0], y0, b[1]], a1 = [A[0], y1, A[1]], b1 = [B[0], y1, B[1]]; const w = l < 1.4 ? .04 : u; this.tri(a0, a1, b0, col, id, [0, 0], [0, h], [w, 0]); this.tri(b0, a1, b1, col, id, [w, 0], [0, h], [w, h]) } }
  luoi(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.userData.id = this.id; m.castShadow = m.receiveShadow = true; return m }
}
const mauc = h => new THREE.Color(h), TR = mauc('#ffffff');
function vai(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
// mặt tiền căn hộ: một nhịp 3,4 m × một tầng
const matTien = (nen, vien, kinh) => vai(256, 256, g => { const h = g.createLinearGradient(0, 30, 0, 232); h.addColorStop(0, kinh); h.addColorStop(.55, '#86a9ba'); h.addColorStop(1, kinh);
  g.fillStyle = nen; g.fillRect(0, 0, 256, 256); g.fillStyle = h; g.fillRect(20, 34, 146, 196); g.fillRect(186, 60, 50, 150); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(34, 34); g.lineTo(84, 34); g.lineTo(30, 150); g.lineTo(20, 150); g.lineTo(20, 60); g.fill();
  g.fillStyle = vien; for (const x of [66, 114]) g.fillRect(x, 34, 5, 196); g.fillRect(20, 78, 146, 4); g.fillRect(186, 130, 50, 4); g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(20, 34, 146, 196); g.strokeRect(186, 60, 50, 150);
  g.fillStyle = 'rgba(30,40,50,.55)'; g.fillRect(14, 176, 158, 4); for (let x = 16; x < 172; x += 11) g.fillRect(x, 178, 2, 52); g.fillStyle = vien; g.fillRect(0, 236, 256, 20); g.fillStyle = 'rgba(20,25,30,.28)'; g.fillRect(0, 230, 256, 6) });
const matNha = vai(256, 256, g => { g.fillStyle = '#f3ead9'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e2d3b6'; g.fillRect(56, 46, 144, 170); g.fillStyle = '#4c6274'; g.fillRect(70, 60, 116, 150); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(70, 60, 116, 40); g.fillStyle = '#f7f1e4'; g.fillRect(124, 60, 8, 150); g.fillRect(70, 104, 116, 6); g.fillStyle = '#cdbb98'; g.fillRect(48, 210, 160, 10); g.fillStyle = '#dccdb0'; g.fillRect(0, 240, 256, 16); g.fillStyle = 'rgba(60,45,20,.18)'; g.fillRect(0, 236, 256, 4) });

const nhat = (c, k) => '#' + mauc(c).lerp(mauc('#ffffff'), k).getHexString(), aniso = ren.capabilities.getMaxAnisotropy(), tt = ma => quy[ma] && quy[ma].tt;
const mVC = new THREE.MeshLambertMaterial({ vertexColors: true }), nhom3 = new THREE.Group(); sc.add(nhom3);
function lon(p, k) { const c = tam(p); return p.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]) }

/* 18 tòa tháp */
const TOA = {}; const VK = { P: ['#f1ede4', '#b7ab97', '#587f93'], C: ['#eef0ee', '#a9b0b0', '#4f7c8c'], L: ['#e9edf0', '#98a5ae', '#4a7087'] };
const kinhDe = vai(128, 128, g => { g.fillStyle = '#cdb98f'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#3f5a6b'; g.fillRect(8, 14, 112, 96); g.fillStyle = '#cdb98f'; g.fillRect(62, 14, 4, 96); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(8, 14, 112, 20) });
const raM = (b, q) => [b.a[0] * q[0] + b.a[1] * q[1] + b.a[2], b.a[3] * q[0] + b.a[4] * q[1] + b.a[5]]; // điểm trên bản vẽ -> sa bàn
const vuong = (t, c, w) => [[-w, -w], [w, -w], [w, w], [-w, w]].map(([a, b]) => [c[0] + a * t.r[0] + b * t.r[1], c[1] + a * t.r[1] - b * t.r[0]]);
const VAT = Object.fromEntries(Object.entries(VK).map(([k, v]) => [k, matTien(...v)]));
for (const t of D.toa) {
  const l81 = t.id === 'L81', cao = t.h0 + (t.tang - 1) * t.ht, kep = new THREE.Plane(new THREE.Vector3(0, -1, 0), 9999), g = new THREE.Group(), than = new Khoi, dinh = new Khoi, de = new Khoi, DY = [];
  t.bo.forEach((b, j) => { const y0 = j ? t.h0 + (b.fl[0] - 2) * t.ht : t.h0, y1 = j < t.bo.length - 1 ? t.h0 + (t.bo[j + 1].fl[0] - 2) * t.ht : l81 ? t.h0 + 46 * t.ht : cao; DY.push([y0, y1]);
    b.can.forEach((u, i) => { const id = j * 100 + i; than.tuong(u.p, y0, y1, TR, id, 3.4, t.ht); dinh.mat(u.p, y1, mauc('#b9bcc0'), id) });
    for (const v of b.v) { const p = lon(v.map(q => raM(b, q)), l81 ? .9 : .985); than.tuong(p, y0, y1, mauc('#d9dde0'), -1, 999, t.ht); dinh.mat(p, y1 + .05, mauc('#a9adb2'), -1) } });
  if (l81) { const y = t.h0 + 46 * t.ht, c = t.tam; let a = y; for (const [w, h] of [[19, 285], [14.5, 345], [10, 392], [5.5, 425]]) { than.tuong(vuong(t, c, w), a, h, TR, -1, 3.4, t.ht); dinh.mat(vuong(t, c, w), h, mauc('#b9bcc0'), -1); a = h } dinh.tuong(vuong(t, c, 1), a, 461, mauc('#e7e2d6'), -1); de.tuong(D.de, 0, 20, TR, -1, 5, 5); dinh.mat(D.de, 20, mauc('#cfd3d0'), -1) }
  for (const v of l81 ? [] : t.bo[0].v) { const p = v.map(q => raM(t.bo[0], q)), ch = lon(p, 1.02), m = lon(p, .42); de.tuong(p, 0, t.h0, TR, -1, 5, 4.5); dinh.tuong(ch, t.h0 - .6, t.h0 + .4, mauc('#c9b48c'), -1); dinh.mat(ch, t.h0 + .4, mauc('#c9b48c'), -1); if (t.id !== 'LP') { dinh.tuong(m, cao, cao + 5, mauc('#e7e2d6'), -1); dinh.mat(m, cao + 5, mauc('#c9c5bb'), -1) } }
  const M = than.luoi(new THREE.MeshLambertMaterial({ map: VAT[t.id[0]], vertexColors: true, clippingPlanes: [kep] })), N = dinh.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: [kep] })), P = de.luoi(new THREE.MeshLambertMaterial({ map: kinhDe }));
  for (const m of [M, N, P]) { m.userData.toa = t; g.add(m) } sc.add(g);
  TOA[t.id] = { t, g, kep, cao: l81 ? 461 : cao, luoi: [M, N, P], san: null, f: 0, cat: null };
}
const lech = t => /P[2567]/.test(t.id) ? ' (lệch nhẹ)' : '', boTang = (t, f) => t.bo.find(b => b.fl.includes(f)), yTang = (t, f) => t.h0 + (f - 2) * t.ht, dsTang = t => t.bo.flatMap(b => b.fl).sort((a, b) => a - b), ganTang = (t, f) => dsTang(t).reduce((a, b) => Math.abs(b - f) < Math.abs(a - f) ? b : a);
const maTruc = (t, u) => t.id === 'P6' ? `P6${u.ma[0]}-${u.ma.slice(1).padStart(2, '0')}` : `${t.id}-${u.ma}`, so2 = u => /^[AB]/.test(u.ma) ? u.ma.slice(1).padStart(2, '0') : u.ma;
const maCan = (t, f, u) => `${t.id === 'P6' ? 'P6' + u.ma[0] : t.id}-${tang2(f)}.${so2(u)}`;
// vẽ mặt bằng một tầng: nền màu theo số phòng ngủ, tường chịu lực, ranh căn, nhãn mã căn + diện tích
function veTang(c, t, f, b, k) { c.width = b.w * k; c.height = b.h * k; const g = c.getContext('2d'), duong = p => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath() }, F = '"Be Vietnam Pro",sans-serif'; g.scale(k, k);
  g.fillStyle = '#e9ebee'; g.fillRect(0, 0, b.w, b.h); for (const u of b.can) { const s = tt(maCan(t, f, u)); duong(u.q); g.fillStyle = s ? nhat(ST[s][1], .35) : nhat(MPN[u.pn], .3); g.fill() }
  g.fillStyle = '#4a515a'; for (const s of b.tg) { g.beginPath(); for (const r of s) { r.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath() } g.fill('evenodd') }
  g.lineJoin = 'round'; for (const u of b.can) { duong(u.q); g.lineWidth = 2.4; g.strokeStyle = '#c8141c'; g.stroke() } }
function boSan(T) { if (!T.san) return; sc.remove(T.san); T.san.traverse(o => { o.geometry?.dispose(); if (o.material?.map) o.material.map.dispose(); o.material?.dispose?.() }); T.san = null; T.san0 = '' }
function datSan(t, f, y, chinh) { // f: tầng; y: cao độ đặt sàn; chinh: tòa đang xem
  const T = TOA[t.id], b = boTang(t, f), kho = [f, y, chinh, kieu].join(); if (T.san0 === kho) return; boSan(T); T.san0 = kho; const G = new THREE.Group(), h2 = kieu === '2d', c = document.createElement('canvas'), k = (chinh ? 2.4 : nhe ? .9 : 1.4);
  veTang(c, t, f, b, k); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = aniso;
  document.fonts.load('800 30px "Be Vietnam Pro"').catch(() => {}).then(() => { if (T.san !== G) return; veTang(c, t, f, b, k); tx.needsUpdate = true; ve() });
  const bat = new Khoi; b.can.forEach((u, i) => bat.mat(u.p, y + .2, TR, i)); const S = bat.luoi(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); S.castShadow = S.receiveShadow = false; S.userData.toa = t; S.userData.tang = f; G.add(S);
  for (const v of b.v) { const V = [], U = [], P = v.map(q => raM(b, q)), q2 = v.map(q => new THREE.Vector2(q[0], q[1])); for (const tr of THREE.ShapeUtils.triangulateShape(q2, [])) for (const i of tr) { V.push(P[i][0], y + .2, P[i][1]); U.push(v[i][0] / b.w, 1 - v[i][1] / b.h) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide, fog: false }))) }
  if (!h2) { const CT = .95, tuong = new Khoi, den = mauc('#3c434b'), tr = mauc('#59616a'); // tường chịu lực nổi theo bản vẽ, vách ranh căn bằng kính mờ
    for (const s of b.tg) { const r = s.map(p => p.map(q => raM(b, q))); r.forEach(p => tuong.tuong(p, y + .2, y + CT, den, -1)); const sh = r.map(p => p.map(q => new THREE.Vector2(q[0], q[1]))), al = sh.flat(); if (!THREE.ShapeUtils.isClockWise(sh[0])) { } for (const [i, j, l] of THREE.ShapeUtils.triangulateShape(sh[0], sh.slice(1))) { const A = al[i], B = al[j], C = al[l]; tuong.tri([A.x, y + CT, A.y], [B.x, y + CT, B.y], [C.x, y + CT, C.y], tr, -1) } }
    const w = tuong.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); w.receiveShadow = false; G.add(w);
    const v = new Khoi; b.can.forEach(u => v.tuong(u.p, y + .2, y + CT, TR, -1)); const K2 = v.luoi(new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false })); K2.castShadow = false; K2.renderOrder = 4; G.add(K2) }
  T.san = G; sc.add(G); ve() }
// cập nhật 5 tòa: tòa đang xem cắt ở tầng đã chọn, các tòa còn lại hạ xuống khối đế và cũng ốp mặt bằng
function capNhat() { const h2 = kieu === '2d', x = Object.keys(TOA).find(k => TOA[k].f), fx = x ? TOA[x].f : 0;
  for (const k in TOA) { const T = TOA[k], f = T.f || (h2 || x ? ganTang(T.t, fx || T.t.bo[0].fl[0]) : 0); T.cat = f ? h2 ? .5 : T.f ? yTang(T.t, f) : T.t.h0 + .5 : null; T.g.visible = !h2; T.kep.constant = T.cat === null ? 9999 : T.cat + .02; T.hien = f; if (f) datSan(T.t, f, T.cat, !!T.f); else boSan(T) } ve() }
function chuSan(t, f) { TOA[t.id].f = f }
if (coQuy) for (const t of D.toa) { const k = new Khoi; for (const b of t.bo) for (const f of b.fl) for (const u of b.can) { const s = tt(maCan(t, f, u)); if (s) k.tuong(lon(u.p, 1.015), yTang(t, f) + .1, yTang(t, f) + t.ht - .1, mauc(ST[s][1]), 0) } if (k.id.length) { const m = k.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: [TOA[t.id].kep] })); m.castShadow = false; TOA[t.id].g.add(m) } }

/* The Villas, công trình, hồ bơi, cây */
{ const a = new Khoi, b = new Khoi; for (const p of D.vl) { a.tuong(p, 0, 9.5, TR, -1, 3, 3.2); const q = lon(p, 1.08), c = lon(p, .5); b.tuong(q, 9.5, 12.5, mauc('#9a5a44'), -1, 9, 9, c); b.mat(c, 12.5, mauc('#9a5a44'), -1) } const m = a.luoi(new THREE.MeshLambertMaterial({ map: matNha })), n = b.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); nhom3.add(m, n) }
const nhomXa = new THREE.Group(); nhom3.add(nhomXa);
for (const k1 of [0, 1]) { const k = new Khoi, r = new Khoi; D.ct.filter(o => !!o.t == !!k1).forEach(o => { k.tuong(o.p, 0, o.c, k1 ? TR : mauc('#d5dade'), -1, 5, 4); r.mat(o.p, o.c, mauc('#c9ccd0'), -1) }); (k1 ? nhom3 : nhomXa).add(k.luoi(new THREE.MeshLambertMaterial({ map: matNha, vertexColors: true })), r.luoi(mVC)) }
{ const k = new Khoi; D.vl.forEach(p => k.mat(p, .14, mauc('#c58a6c'), -1)); const m = k.luoi(mVC); m.castShadow = false; sc.add(m) }
{ const k = new Khoi; D.be.forEach(p => k.mat(p, .16, mauc('#35b3da'), -1)); const m = k.luoi(new THREE.MeshPhongMaterial({ color: '#3fb3d6', shininess: 90, specular: '#9fd4e6' })); m.castShadow = false; sc.add(m) }
{ const n = D.cay.length / 3, g = new THREE.IcosahedronGeometry(2.6, 1); g.scale(1, 1.15, 1); g.translate(0, 4.2, 0); const th = new THREE.CylinderGeometry(.25, .35, 2.6, 5); th.translate(0, 1.3, 0);
  const L = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), n), K = new THREE.InstancedMesh(th, new THREE.MeshLambertMaterial({ color: '#7a5c42' }), n), o = new THREE.Object3D, xanh = ['#5f9a4b', '#6fa957', '#4f8a45', '#83b565'].map(mauc);
  for (let i = 0; i < n; i++) { const s = D.cay[i * 3 + 2]; o.position.set(D.cay[i * 3], 0, D.cay[i * 3 + 1]); o.rotation.y = i * 1.7; o.scale.setScalar(s); o.updateMatrix(); L.setMatrixAt(i, o.matrix); K.setMatrixAt(i, o.matrix); L.setColorAt(i, xanh[i % 4]) } L.castShadow = true; nhom3.add(L, K); doiNen(false) }

/* ---------- nhãn ---------- */
const NH = []; const nhan = (cls, txt, x, y, z, xa, gan, fn) => { const e = document.createElement(fn ? 'button' : 'span'); if (fn) { e.type = 'button'; e.onclick = fn } e.className = cls; e.textContent = txt; $('#nhan').append(e); NH.push({ e, p: new THREE.Vector3(x, y, z), xa, gan, dai: txt }) ; return NH.at(-1) };
for (const t of D.toa) TOA[t.id].nh = nhan('nt', nhe ? t.id : t.ten, t.tam[0], TOA[t.id].cao + 14, t.tam[1], 9999, 0, () => moToa(t.id));
for (const t of D.toa) TOA[t.id].nh.ng = t.id;
for (const [n, x, y, z] of D.nhan) nhan('ni', n, x, z, y, 1500, 0);
for (const [n, x, y] of D.duong) nhan('nd', n, x, 1, y, 1500, 0);
const tmp = new THREE.Vector3;
function datNhan() { const ds = []; const w = view.clientWidth, h = view.clientHeight, d = cam.position.distanceTo(ctl.target) * (w < 600 ? 1.5 : 1); for (const k in TOA) { const T = TOA[k]; T.nh.p.x = T.t.tam[0]; T.nh.p.z = T.t.tam[1]; T.nh.p.y = kieu === '2d' ? 4 : T.cat === null ? T.cao + 14 : T.cat + 5; T.nh.an = T.cat !== null && (T.f || Object.values(TOA).some(o => o.f) && view.clientWidth < 700) ? true : T.cat !== null && cam.position.distanceTo(ctl.target) < (kieu === '2d' ? 190 : 150) } for (const n of NH) { tmp.copy(n.p).project(cam); const ok = !n.an && d < n.xa * (w < 600 ? 1.5 : 1) && d > n.gan && tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1; let hien = ok; if (ok) { const x = (tmp.x + 1) / 2 * w, y = (1 - tmp.y) / 2 * h; const de = () => ds.some(b => Math.abs(b[0] - x) < (b[2] + n.w) / 2 + 2 && Math.abs(b[1] - y) < (b[3] + n.h) / 2 + 1); const dat = s => { if (n.s === s) return; n.s = s; n.e.textContent = s; n.kt ||= {}; n.e.style.display = ''; const r = n.kt[s] ||= [n.e.offsetWidth || 60, n.e.offsetHeight || 20]; n.w = r[0]; n.h = r[1] };
    dat(n.dai); if (n.ng && de()) dat(n.ng); if (de() && !(n.ng && d < 500)) hien = false; else { ds.push([x, y, n.w, n.h]); n.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)` } } n.e.style.display = hien ? '' : 'none' } }

// mã căn, diện tích nằm ngoài mép tòa, có đường gióng vào căn (assets/nhan-ngoai.js)
const NN = NhanNgoai.tao(view, { boQua: '#nhan', chon: ma => { const k = Object.keys(TOA).find(k => TOA[k].f); if (k) chonCan(k, TOA[k].f, ma) } });
function xepNhanCan() { const k = Object.keys(TOA).find(k => TOA[k].f), T = k && TOA[k]; if (!T || T.cat === null) return NN.dat('', null); const t = T.t, f = T.f, b = boTang(t, f), w = view.clientWidth, h = view.clientHeight, y = T.cat + (kieu === '2d' ? .3 : .95);
  NN.dat([k, f, chon].join('|'), b.can.map(u => { const m = maCan(t, f, u), s = tt(m); return { ma: u.ma, ten: so2(u), phu: so(u.tt || u.tn) + ' m²', tt: s && ST[s] ? s : '', on: m === chon, uu: m === chon ? 9 : s === 'con' ? 5 : s ? 3 : 1, p: u.p } }), (Array.isArray(b.v[0][0]) ? b.v : [b.v]).map(v => v.map(q => raM(b, q))));
  NN.xep(p => { tmp.set(p[0], y, p[1]).project(cam); return [(tmp.x + 1) / 2 * w, (1 - tmp.y) / 2 * h] }) }

/* ---------- vẽ theo nhu cầu ---------- */
var can = 1, bong = 1, di = null, kieu = '3d'; function ve() { can = 1 }
function co() { const w = view.clientWidth, h = view.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; const lech = innerWidth > 820 && $('#card').style.display === 'block' ? 171 : 0; lech ? cam.setViewOffset(w, h, -lech, 0, w, h) : cam.clearViewOffset(); cam.updateProjectionMatrix(); ve() } addEventListener('resize', co);
ctl.addEventListener('change', ve); ctl.addEventListener('start', () => di = null);
function bay(c, xa, y = 0, huong) { const t1 = new THREE.Vector3(c[0], y, c[1]), v = huong ? huong.clone() : cam.position.clone().sub(ctl.target).normalize(); if (kieu === '2d') huong && huong.ban ? v.set((huong.ban[0] ?? 0) * .0001, 1, (huong.ban[1] ?? 1) * .0001) : v.set(0, 1, .0001); else if (!huong) { v.y = Math.max(v.y, .62); v.normalize() } di = { a: cam.position.clone(), b: t1.clone().addScaledVector(v, xa), t0: ctl.target.clone(), t1, s: performance.now() }; ve() }
const GOC = new THREE.Vector3(.7, .68, .45).normalize(); const xuoi = (t, n = .62) => { const u = [-t.r[1], t.r[0]], v = new THREE.Vector3(u[0] * (1 - n), n, u[1] * (1 - n)).normalize(); v.ban = u; return v }; // nhìn xuôi chiều bản vẽ
function toan() { const a = cam.aspect, h2 = kieu === '2d'; bay(h2 ? [110, 0] : [60, -10], Math.min(2200, Math.max(h2 ? 1250 : 1120, (h2 ? 760 : a < 1 ? 640 : 820) / (.6887 * a))), h2 ? 0 : 95, h2 ? null : GOC.clone()) }
(function vong(t) { requestAnimationFrame(vong); if (di) { const k = Math.min(1, (performance.now() - di.s) / 750), e = 1 - (1 - k) ** 3; cam.position.lerpVectors(di.a, di.b, e); ctl.target.lerpVectors(di.t0, di.t1, e); if (k === 1) di = null; can = 1 }
  ctl.update(); ctl.target.x = Math.min(560, Math.max(-330, ctl.target.x)); ctl.target.z = Math.min(480, Math.max(-480, ctl.target.z));
  if (can) { can = 0;  ren.render(sc, cam); datNhan(); xepNhanCan() } })();
function doi(m) { kieu = m; document.querySelectorAll('#che [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); const h = m === '2d'; nhom3.visible = !h; capNhat(); ctl.enableRotate = !h; ctl.mouseButtons.LEFT = h ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; ctl.touches.ONE = h ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; ctl.screenSpacePanning = h; const x = Object.keys(TOA).find(k => TOA[k].f); x ? moToa(x, undefined, true) : toan() }
document.querySelectorAll('#che [data-m]').forEach(b => b.onclick = () => doi(b.dataset.m));
$('#zfit').onclick = () => { dong(); toan() }; const thu = k => { const v = cam.position.clone().sub(ctl.target), l = Math.min(2250, Math.max(50, v.length() * k)); di = { a: cam.position.clone(), b: ctl.target.clone().add(v.setLength(l)), t0: ctl.target.clone(), t1: ctl.target.clone(), s: performance.now() - 300 }; ve() }; $('#zin').onclick = () => thu(.62); $('#zout').onclick = () => thu(1.6);

/* ---------- chọn căn ---------- */
let chon = null, vet = null;
function danh(p, y0, y1) { if (vet) { sc.remove(vet); vet.geometry.dispose(); vet = null } if (!p) return ve(); const k = new Khoi, q = lon(p, 1.02); k.tuong(q, y0, y1, mauc('#e31b23'), 0); k.mat(q, y1, mauc('#e31b23'), 0); vet = k.luoi(new THREE.MeshBasicMaterial({ color: '#e31b23', transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide })); vet.castShadow = false; vet.renderOrder = 3; sc.add(vet); ve() }
const dg = p => 'M' + p.map(q => q.join(' ')).join('L') + 'Z', tuongSvg = b => `<path d="${b.tg.map(s => s.map(dg).join('')).join('')}" fill="#4a515a" fill-rule="evenodd"/>`;
// căn u trên mặt bằng tầng b: phóng vào căn, làm mờ các căn khác
const svgCan = (b, u, r) => { const X = u.q.map(p => p[0]), Y = u.q.map(p => p[1]), k = r ? 40 : 16, x = Math.max(0, Math.min(...X) - k), y = Math.max(0, Math.min(...Y) - k), w = Math.min(b.w, Math.max(...X) + k) - x, h = Math.min(b.h, Math.max(...Y) + k) - y, d = dg(u.q), [cx, cy, cr] = u.lb, z = Math.min(cr * .42, 15);
  return `<svg class="cc" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="Ranh căn ${u.ma}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f4f5f6"/>${b.can.map(v => `<path d="${dg(v.q)}" fill="${v === u ? MPN[u.pn] : '#e6e9ec'}" stroke="#fff" stroke-width="1.5"/>`).join('')}${tuongSvg(b)}<path d="${d}" fill="none" stroke="#e31b23" stroke-width="2.5" stroke-linejoin="round"/><g text-anchor="middle" font-weight="800" fill="#1f2329" stroke="#fff" stroke-width="3" paint-order="stroke"><text x="${cx}" y="${cy}" font-size="${z}">Căn ${so2(u)}</text><text x="${cx}" y="${cy + z * 1.15}" font-size="${z * .8}">${so(u.tt)} m²</text></g></svg>` };
// cả mặt bằng tầng
const svgTang = (t, f, b, bam) => `<svg ${bam ? 'id="mb"' : 'class="cc"'} viewBox="0 0 ${b.w} ${b.h}" role="group" aria-label="Mặt bằng ${t.ten}">${b.can.map(u => { const s = f && tt(maCan(t, f, u)); return `<polygon data-u="${u.ma}" ${bam ? 'tabindex="0" role="button"' : ''} aria-label="Căn ${so2(u)}" fill="${s ? ST[s][1] : MPN[u.pn]}" points="${u.q.map(q => q.join()).join(' ')}"/>` }).join('')}${tuongSvg(b)}${b.can.map(u => { const z = bam ? Math.max(20, b.w / 36) : b.w / 58; return `<text x="${u.lb[0]}" y="${u.lb[1]}" style="font-size:${z}px">${so2(u)}${bam ? '' : `<tspan x="${u.lb[0]}" dy="1.15em" style="font-size:.72em">${so(u.tt)} m²</tspan>`}</text>` }).join('')}</svg>`;
function xem(html, ten) { const z = $('#phong'); z.querySelector('.hinh').innerHTML = html; z.querySelector('b').textContent = ten; z.hidden = false; z.querySelector('button').focus() }
function the(ten, phu, ma, hang, anh) { const q = quy[ma], s = q && ST[q.tt]; const c = $('#card'); c.innerHTML = `<div class="hd"><div><h2>${esc(ten)}</h2><div>${esc(phu)}</div></div><button class="x" type="button" aria-label="Đóng">×</button></div><div class="bd">${s ? `<span class="bg ${q.tt}" style="--c:${s[1]}">${s[0]}</span>` : ''}<dl>${hang.filter(h => h[1]).map(h => `<dt>${esc(h[0])}</dt><dd>${esc(h[1])}</dd>`).join('')}${q && q.tt !== 'ban' ? `<dt>Giá</dt><dd>${esc(gia(q.gia) || 'Liên hệ')}</dd>` : ''}</dl>${anh ? `<button type="button" class="mbc" aria-label="Phóng to mặt bằng căn ${esc(ma)}">${svgCan(anh[0], anh[1])}<span>Ranh căn trên mặt bằng tầng. Bấm để phóng to</span></button>` : ''}${q && q.ghi_chu ? `<p class="mo">${esc(q.ghi_chu)}</p>` : ''}<div class="nut"><button class="bt" type="button" id="cp">Sao chép link căn</button><a class="bt do" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi giá qua Zalo</a></div></div>`; c.style.display = 'block'; c.scrollTop = 0; co(); c.querySelector('.x').onclick = dong; const im = c.querySelector('.mbc'); if (im) im.onclick = () => xem(svgCan(anh[0], anh[1], 1), 'Mặt bằng căn ' + ma)
  $('#cp').onclick = async e => { const u = location.origin + location.pathname + '?can=' + encodeURIComponent(ma); try { await navigator.clipboard.writeText(u); e.target.textContent = 'Đã sao chép' } catch (_) { prompt('Link căn', u) } }; history.replaceState(null, '', '?can=' + encodeURIComponent(ma)) }
function dong() { $('#card').style.display = 'none'; co(); chon = null; danh(); history.replaceState(null, '', location.pathname); document.querySelectorAll('.row.on,#mb .on').forEach(e => e.classList.remove('on')) }
function chonCan(id, f, ma, b) { const T = TOA[id], t = T.t, bo = boTang(t, f), u = bo && bo.can.find(x => x.ma === ma); if (!u) return; moToa(id, f, false); chon = maCan(t, f, u); const y = kieu === '2d' ? .5 : yTang(t, f); danh(u.p, y + .22, y + (kieu === '2d' ? .3 : 1.6));
  the(chon, `${TEN[u.pn]} · ${t.ten} · tầng ${tangChu(f)}`, chon, [['DT tim tường', so(u.tt) + ' m²'], ['DT thông thủy', so(u.tn) + ' m²'], ['Hướng cửa', u.c && HUONG[u.c] + lech(t)], ['Hướng ban công', u.h && HUONG[u.h] + lech(t)], ['Trục căn', maTruc(t, u)]], [bo, u]); if (t.dh) $('#card dl').insertAdjacentHTML('afterend', '<p class="mo">Theo mặt bằng tầng điển hình. Tầng cao có thể khác, cần đối chiếu sổ hoặc hợp đồng của căn.</p>'); document.querySelectorAll('#mb polygon').forEach(p => p.classList.toggle('on', p.dataset.u === ma)); if (b) bay(tam(u.p), kieu === '2d' ? 62 : 58, y, xuoi(t, .74)) }
const ray = new THREE.Raycaster, ch = new THREE.Vector2; let xu = null;
cv.addEventListener('pointerdown', e => xu = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null);
cv.addEventListener('pointerup', e => { if (!xu || Math.hypot(e.clientX - xu[0], e.clientY - xu[1]) > 7 || performance.now() - xu[2] > 600) return; const r = cv.getBoundingClientRect(); ch.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(ch, cam);
  const ds = []; for (const k in TOA) { if (kieu === '3d') ds.push(...TOA[k].luoi); if (TOA[k].san) ds.push(TOA[k].san.children[0]) }
  for (const h of ray.intersectObjects(ds, false)) { const t = h.object.userData.toa, i = h.object.userData.id[h.faceIndex], T = TOA[t.id], sn = h.object.userData.tang; if (T.cat !== null && !sn && h.point.y > T.cat + .03) continue;
    if (sn) { const u = boTang(t, sn).can[i]; return u && (tab('cao'), chonCan(t.id, sn, u.ma)) }
    const f = Math.min(t.tang, Math.floor((h.point.y - t.h0) / t.ht) + 2); tab('cao'); if (h.point.y < t.h0 || i < 0 || !boTang(t, f)) return moToa(t.id);
    const g = t.bo[i / 100 | 0].can[i % 100], c = g.lb ? raM(t.bo[i / 100 | 0], g.lb) : tam(g.p), u = boTang(t, f).can.find(u => trong(u.p, c[0], c[1])); return u ? chonCan(t.id, f, u.ma) : moToa(t.id, f) }
  dong() });

/* ---------- bảng bên ---------- */
let toa = '', tangXem = 0;
function tab(n) { document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === n)); $('#pCao').hidden = n !== 'cao'; $('#pLoai').hidden = n !== 'loai'; if (n === 'cao' && !toa) veCao('P1', 0) }
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => tab(b.dataset.t));
const gon = s => s.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/Đ/g, 'D').replace(/LANDMARK\s*PLUS/g, 'LP').replace(/(LANDMARK|LM)\s*/g, 'L').replace(/PARK\s*/g, 'P').replace(/CENTRAL\s*/g, 'C').replace(/TANG|CAN( HO| SO)?|TOA/g, '').replace(/[^0-9A-Z.\-]/g, '');
// danh sách trục căn của 18 tòa
const TRUC = D.toa.flatMap(t => { const m = new Map; for (const b of t.bo) for (const u of b.can) { const k = t.id === 'L81' ? b.bv + u.ma : u.ma, o = m.get(k); if (o) { o.tt[0] = Math.min(o.tt[0], u.tt); o.tt[1] = Math.max(o.tt[1], u.tt) } else m.set(k, { t, u, f: b.fl[b.fl.length >> 1], fl: b.fl, tt: [u.tt, u.tt] }) } return [...m.values()] });
let dsT = [];
function loc() { const p = $('#fP').value, k = $('#fK').value, h = $('#fH').value, [a, b] = ($('#fD').value || '0-999').split('-').map(Number), q = gon($('#q').value).replace(/[.\-]/g, '');
  dsT = TRUC.filter(x => (!p || x.u.pn == p) && (!k || (k === 'LM' ? x.t.id[0] === 'L' && x.t.id !== 'L81' : k === 'L81' ? x.t.id === 'L81' : x.t.id[0] === k)) && (!h || x.u.h === h) && x.tt[1] >= a && x.tt[0] < b && (!q || /\d{3}/.test(q) || (maTruc(x.t, x.u).replace(/-/g, '')).startsWith(q)));
  $('#dem').innerHTML = `<b>${dsT.length}</b> trục căn khớp. Bấm để xem vị trí trên sa bàn`;
  $('#list').innerHTML = dsT.map((x, i) => `<button class="row" type="button" data-i="${i}"><i class="o" style="--c:${MPN[x.u.pn]}"></i><span><b>${esc(maTruc(x.t, x.u))}</b><small>${TEN[x.u.pn]}${x.u.h ? ' · ban công ' + HUONG[x.u.h] : ''}${x.t.id === 'L81' ? ' · tầng ' + tangChu(x.fl[0]) + '–' + tangChu(x.fl.at(-1)) : ''}</small></span><span class="p">${x.tt[0] === x.tt[1] ? so(x.tt[0]) : so(x.tt[0]) + '–' + so(x.tt[1])} m²</span></button>`).join('') || '<p class="mo" style="padding:0 12px">Không có căn nào khớp bộ lọc.</p>' }
$('#list').onclick = e => { const r = e.target.closest('.row'); if (r) { const x = dsT[+r.dataset.i]; chonCan(x.t.id, x.f, x.u.ma, true) } };
for (const s of ['#fP', '#fK', '#fH', '#fD']) $(s).onchange = loc;
$('#q').oninput = loc;
function tim(v) { const q = gon(v); for (const t of D.toa) { const m = q.match(/^(P6[AB]|[A-Z]+\d*)/); if (m && m[0].replace(/[AB]$/, '') === t.id && q.replace(/[AB]?[.\-]*$/, '').length <= t.id.length) { dong(); moToa(t.id, 0); return true } }
  const g = q.replace(/[.\-]/g, ''); for (const t of D.toa) for (const f of dsTang(t)) for (const u of boTang(t, f).can) { const m = gon(maCan(t, f, u)); if (m === q || m.replace(/[.\-]/g, '') === g) { chonCan(t.id, f, u.ma, true); return true } }
  const x = TRUC.find(x => maTruc(x.t, x.u).replace('-', '') === g); if (x) { chonCan(x.t.id, x.f, x.u.ma, true); return true } return false }
$('#q').onkeydown = e => { if (e.key === 'Enter') { if (!tim(e.target.value)) { tab('loai'); e.target.select() } else e.target.blur() } };
function moToa(id, f, b = true) { if ($('#pCao').hidden) tab('cao'); for (const k in TOA) if (k !== id && TOA[k].f) chuSan(TOA[k].t, 0); const t = TOA[id].t; if (f !== undefined) chuSan(t, f); capNhat(); veCao(id, TOA[id].f); if (b) { const f1 = TOA[id].f, h2 = kieu === '2d', rong = (id === 'L81' ? 104 : 124) / (.6887 * Math.min(cam.aspect, 2.4)); if (f1 || h2) bay(t.tam, Math.max(72, rong), h2 ? 0 : yTang(t, f1), xuoi(t, .76)); else bay(t.tam, (nhe ? 2.5 : 2) * Math.max(190, TOA[id].cao), TOA[id].cao * .46) } }
function veCao(id, f) { toa = id; tangXem = f; const t = TOA[id].t, dsF = dsTang(t), b = boTang(t, f) || t.bo[0], cu = $('#pCao').scrollTop, L81 = id === 'L81';
  const gonT = fl => { const r = []; fl.forEach(x => { const c = r.at(-1); c && c[1] === x - 1 ? c[1] = x : r.push([x, x]) }); return r.map(([a, b]) => a === b ? tangChu(a) : tangChu(a) + '–' + tangChu(b)).join(', ') };
  $('#pCao').innerHTML = `<div class="toa">${D.toa.map(x => `<button type="button" data-toa="${x.id}" aria-label="${x.ten}" aria-pressed="${x.id === id}">${x.id}</button>`).join('')}</div>
  <div class="tang"><button type="button" data-d="-1" aria-label="Xuống một tầng">−</button><select id="sT" aria-label="Chọn tầng"><option value="0">Cả tòa</option>${dsF.map(i => `<option value="${i}" ${i === f ? 'selected' : ''}>Tầng ${tangChu(i)}</option>`).join('')}</select><input type="range" id="rT" min="${dsF[0]}" max="${dsF.at(-1)}" value="${f || dsF.at(-1)}" aria-label="Kéo chọn tầng"><button type="button" data-d="1" aria-label="Lên một tầng">+</button></div>
  <h2 class="tn">${t.ten}${f ? ', tầng ' + tangChu(f) : ''}</h2>${svgTang(t, f, b, 1)}
  <button type="button" class="bt rong" id="toB">Phóng to mặt bằng</button>
  <div class="chu">${[...new Set(b.can.map(u => u.pn))].sort().map(n => `<span><i class="o" style="--c:${MPN[n]}"></i>${TEN[n]}</span>`).join('')}</div>
  <table class="bc"><thead><tr><th>Căn</th><th>Loại</th><th>Tim tường</th><th>Thông thủy</th></tr></thead><tbody>${b.can.map(u => `<tr data-u="${u.ma}"><td>${/^[AB]/.test(u.ma) ? u.ma[0] + '-' : ''}${so2(u)}</td><td>${u.pn}PN</td><td>${so(u.tt)}</td><td>${so(u.tn)}</td></tr>`).join('')}</tbody></table>
  <dl class="tt"><dt>Số tầng</dt><dd>${t.ts}</dd><dt>Số căn trên sàn</dt><dd>${b.can.length} căn</dd><dt>Mặt bằng áp dụng</dt><dd>${t.dh ? 'Tầng điển hình' : 'Tầng ' + gonT(b.fl)}</dd><dt>Thang máy</dt><dd>${t.thang} thang</dd></dl><p class="mo">${t.dh ? 'Bản vẽ điển hình không ghi rõ dải tầng áp dụng, nên mã căn từng tầng mang tính tham khảo.' : L81 ? 'Căn hộ ở tầng 6–40. Các tầng có sky villa (6, 11, 15, 18, 22, 27, 31) chưa đưa mã căn lên sa bàn.' : 'Tầng 23 và các tầng penthouse trên cùng có mặt bằng riêng, chưa đưa lên sa bàn.'}</p>`; $('#pCao').scrollTop = cu;
  $('#toB').onclick = () => xem(svgTang(t, f, b), `${t.ten}, tầng ${f ? tangChu(f) : t.dh ? 'điển hình' : gonT(b.fl)}`) }
$('#pCao').addEventListener('click', e => { const a = e.target.closest('[data-toa]'), d = e.target.closest('[data-d]'), u = e.target.closest('[data-u]'); if (a) { dong(); moToa(a.dataset.toa, 0) } else if (d) { const ds = dsTang(TOA[toa].t), k = +d.dataset.d, i = tangXem ? ds.indexOf(tangXem) + k : k > 0 ? 0 : ds.length - 1; dong(); moToa(toa, ds[Math.min(ds.length - 1, Math.max(0, i))]) } else if (u) chonCan(toa, tangXem || TOA[toa].t.bo[0].fl[0], u.dataset.u, true) });
$('#pCao').addEventListener('change', e => { if (e.target.id === 'sT' || e.target.id === 'rT') { dong(); moToa(toa, +e.target.value ? ganTang(TOA[toa].t, +e.target.value) : 0) } });
$('#pCao').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.u) chonCan(toa, tangXem || TOA[toa].t.bo[0].fl[0], e.target.dataset.u, true) });
$('#bangLoai').innerHTML = [1, 2, 3, 4].map(p => { const d = TRUC.filter(x => x.u.pn === p).flatMap(x => x.tt); return `<dt>${TEN[p]}</dt><dd>${so(Math.min(...d))}–${so(Math.max(...d))} m²</dd>` }).join('');
co(); ctl.target.set(5, 0, 5); cam.position.copy(GOC).multiplyScalar(1500); loc(); veCao('P1', 0); $('#tai').remove(); toan();
const c0 = new URLSearchParams(location.search).get('can'); if (c0) setTimeout(() => tim(c0), 250);
$('#phong').onclick = e => { if (!e.target.closest('a,img,svg')) $('#phong').hidden = true }; addEventListener('keydown', e => { if (e.key === 'Escape') $('#phong').hidden = true });
window.__gr = { TOA, doi, moToa, tim, bay, cam, ctl, ren, sc, TRUC };
