// Sa bàn Vinhomes Gardenia Hàm Nghi trên ảnh vệ tinh: thấp tầng The Botanica (364 lô) + 3 tòa The Arcadia A1, A2, A3.
// du-lieu.json: lo[] (lô: p = ranh lô, n = chân nhà), toa[] (tòa, từng căn theo tầng), nen/ho/cay/nhan/duong. Đơn vị: mét, x hướng Đông, y hướng Nam, gốc tại vt.la/vt.lo.
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"B1-05":{"tt":"con|check|ban","gia":39000,"ghi_chu":""},"A1-1205":{...}}} – gia tính theo triệu. Không ghi tên đại lý.
// Căn thông tầng (duplex) lấy mã theo tầng dưới: A1-0412 gồm tầng 4 và 5.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toNuoc } from '/assets/mat-nuoc.js?v=17';
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const so = v => Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const MAU = { SH: '#f6ea8c', LK: '#f2b062', SL: '#a5ec8b', BT: '#62c777' }, MAI = { SH: '#4b7f96', LK: '#c4734a', SL: '#8c4a3d', BT: '#6f3a30' }, TANG = { SH: ['4,5 tầng', 15.4], LK: ['4 tầng', 13.2], SL: ['3 tầng', 10.2], BT: ['3 tầng', 10.2] };
const LOAI = { SH: 'Shophouse', LK: 'Liền kề', SL: 'Biệt thự song lập', BT: 'Biệt thự đơn lập' };
const MAUNHA = { sh: ['mb/mau-shophouse.webp', 'Mẫu shophouse S11', '92,3 – 116,2 m²'], lk: ['mb/mau-lien-ke.webp', 'Mẫu liền kề T12', '152,06 – 196 m²'], bt: ['mb/mau-biet-thu.webp', 'Mẫu biệt thự điển hình', '280 – 319,9 m²'] };
const TEN = { 0: 'Studio', 1: '1 phòng ngủ', 2: '2 phòng ngủ', 3: '3 phòng ngủ', 4: '4 phòng ngủ' }, MPN = { 0: '#f3e3a1', 1: '#f7c98b', 2: '#a9d8ee', 3: '#d5b9e2', 4: '#f5a3a0' };
const ST = { con: ['Còn hàng', '#16a34a'], check: ['Check admin', '#eab308'], ban: ['Đã bán', '#9ca3af'] };
const H0 = 10, HT = 3.2; // cao khối đế 2 tầng, cao mỗi tầng căn hộ
const [D, Q] = await Promise.all([fetch('du-lieu.json?v=2').then(r => r.json()), fetch('quy-hang.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}))]);
const quy = Q.can || {}, coQuy = Object.keys(quy).length > 0;
const gia = v => !v ? '' : v >= 1000 ? (v / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ' : v + ' tr';
const so2 = v => Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const tang2 = f => String(f).padStart(2, '0');

/* ---------- cảnh ---------- */
const view = $('#view'), cv = $('#cv'), nhe = matchMedia('(max-width:820px)').matches;
const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: false });
ren.setPixelRatio(Math.min(devicePixelRatio || 1, nhe ? 1.75 : 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.localClippingEnabled = true;
const sc = new THREE.Scene(); sc.background = new THREE.Color('#dbe8f0'); sc.fog = new THREE.Fog('#dbe8f0', 1700, 3000);
const cam = new THREE.PerspectiveCamera(38, 1, 4, 5500), ctl = new OrbitControls(cam, cv);
Object.assign(ctl, { enableDamping: true, dampingFactor: .12, minDistance: 45, maxDistance: 1500, maxPolarAngle: 1.45, screenSpacePanning: false, zoomToCursor: true });
sc.add(new THREE.HemisphereLight('#ffffff', '#b9c4a8', 1.75));
const sun = new THREE.DirectionalLight('#fff3dd', 2.1); sun.position.set(-260, 520, 330); sun.castShadow = true; sun.shadow.mapSize.set(nhe ? 2048 : 4096, nhe ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -360, right: 360, top: 380, bottom: -380, near: 50, far: 1300 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .6; sc.add(sun);
const [X0, Y0, X1, Y1] = D.nen;
const tex = new THREE.TextureLoader().load(nhe ? 'nen-gardenia-nho.webp?v=1' : 'nen-gardenia.webp?v=1', () => ve()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const nen = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Y1 - Y0), new THREE.MeshLambertMaterial({ map: tex })); nen.rotation.x = -Math.PI / 2; nen.position.set((X0 + X1) / 2, 0, (Y0 + Y1) / 2); nen.receiveShadow = true; sc.add(nen);
const rong = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshLambertMaterial({ color: '#e4e8e1' })); rong.rotation.x = -Math.PI / 2; rong.position.y = -2.4; sc.add(rong);
/* ảnh vệ tinh Esri: D.vt đổi tọa độ sa bàn <-> mét thật quanh gốc (la, lo), căn theo đường, góc lô và bờ hồ trên ảnh */
const NV = new THREE.Group(); sc.add(NV); let veTinh = true;
const vung = new THREE.TextureLoader().load('nen-vung.webp?v=1', () => ve());
nen.material.alphaMap = vung; nen.material.transparent = true; nen.renderOrder = -1;
{ const V = D.vt, R = 6378137, N = Math.PI * R, rad = Math.PI / 180, C = Math.cos(V.la * rad), gx = R * V.lo * rad, gy = R * Math.asinh(Math.tan(V.la * rad)), n = V.a * V.a + V.b * V.b;
  const qua = (mx, my) => { const e = (mx - gx) * C - V.x, s = (gy - my) * C - V.y; return [(V.a * e + V.b * s) / n, (V.a * s - V.b * e) / n] };
  const ld = new THREE.TextureLoader(); ld.setCrossOrigin('anonymous'); const tx0 = gx, ty0 = gy;
  const o = (z, k) => { const m = 2 * N / 2 ** z; return [m, Math.floor((tx0 - k / C + N) / m), Math.floor((N - ty0 - k * .8 / C) / m), Math.floor((tx0 + k / C + N) / m), Math.floor((N - ty0 + k * .8 / C) / m)] };
  // mỗi lớp: mức phóng, bán kính (m), cao độ; ô đã có lớp nét hơn che kín thì bỏ qua
  const lop = nhe ? [[15, 2600, -1.8], [17, 900, -1.2], [18, 430, -.6]] : [[15, 2600, -1.8], [17, 1050, -1.4], [18, 620, -1], [19, 330, -.6]];
  lop.forEach(([z, k, y], i) => { const [m, a0, b0, a1, b1] = o(z, k), t = lop[i + 1] && o(lop[i + 1][0], lop[i + 1][1]);
    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { if (t && a * m >= t[1] * t[0] && b * m >= t[2] * t[0] && (a + 1) * m <= (t[3] + 1) * t[0] && (b + 1) * m <= (t[4] + 1) * t[0]) continue;
      ld.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${b}/${a}`, T => { toNuoc(T, z, a, b); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const x = a * m - N, yy = N - b * m, q = [[x, yy], [x + m, yy], [x + m, yy - m], [x, yy - m]].map(p => qua(...p)), g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap(p => [p[0], y, p[1]]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
        const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: T, color: new THREE.Color(1.28, 1.28, 1.28) })); o.receiveShadow = true; NV.add(o); ve() }) } }) }
let cayM = [], matBang = true;
function doiNen(b) { veTinh = b; NV.visible = b; const m = nen.material; m.alphaMap = b ? vung : null; m.transparent = b; m.needsUpdate = true; rong.material.color.set(b ? '#5d6b54' : '#e4e8e1'); if (!b && !matBang) doiMB(true); $('#vt').setAttribute('aria-pressed', b); $('#ng').hidden = !b; ve() }
$('#vt').onclick = () => doiNen(!veTinh);
// nút Mặt bằng: tắt đi thì thấy ảnh vệ tinh thật ngay dưới các lô
function doiMB(b) { matBang = b; nen.visible = b; nuoc.visible = b; cayM.forEach(c => c.visible = b); mSan.material.opacity = b ? 1 : .5; $('#mbg').setAttribute('aria-pressed', b); $('#nhan').classList.toggle('dem', !b); if (!b && !veTinh) doiNen(true); ve() }
$('#mbg').onclick = () => doiMB(!matBang);

/* ---------- dựng hình ---------- */
const dt = p => { let a = 0; for (let i = 0; i < p.length; i++) { const b = p[(i + 1) % p.length]; a += p[i][0] * b[1] - b[0] * p[i][1] } return a / 2 };
const thuan = p => dt(p) > 0 ? p : [...p].reverse();
const tam = p => { let a = 0, x = 0, y = 0; for (let i = 0; i < p.length; i++) { const b = p[(i + 1) % p.length], c = p[i][0] * b[1] - b[0] * p[i][1]; a += c; x += (p[i][0] + b[0]) * c; y += (p[i][1] + b[1]) * c } return [x / 3 / a, y / 3 / a] };
const trong = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r };
class Khoi { // gom nhiều khối vào một lưới, nhớ mỗi tam giác thuộc đối tượng nào
  constructor() { this.v = []; this.uv = []; this.c = []; this.id = [] }
  tri(a, b, c, col, id, ua = [0, 0], ub = [0, 0], uc = [0, 0]) { this.v.push(...a, ...b, ...c); this.uv.push(...ua, ...ub, ...uc); for (let i = 0; i < 3; i++) this.c.push(col.r, col.g, col.b); this.id.push(id) }
  mat(p, y, col, id) { const V = p.map(q => new THREE.Vector2(q[0], q[1])); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V, [])) { const A = [p[a][0], y, p[a][1]], B = [p[b][0], y, p[b][1]], C = [p[c][0], y, p[c][1]]; ((B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0])) < 0 ? this.tri(A, B, C, col, id) : this.tri(A, C, B, col, id) } }
  tuong(p0, y0, y1, col, id, bx = 3.4, by = HT, tr = null) { const p = thuan(p0), t = tr && (p === p0 ? tr : [...tr].reverse()); for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length, a = p[i], b = p[j], A = t ? t[i] : a, B = t ? t[j] : b, l = Math.hypot(a[0] - b[0], a[1] - b[1]), u = Math.max(1, Math.round(l / bx)), h = (y1 - y0) / by;
      const a0 = [a[0], y0, a[1]], b0 = [b[0], y0, b[1]], a1 = [A[0], y1, A[1]], b1 = [B[0], y1, B[1]]; const w = l < 1.4 ? .04 : u; this.tri(a0, a1, b0, col, id, [0, 0], [0, h], [w, 0]); this.tri(b0, a1, b1, col, id, [w, 0], [0, h], [w, h]) } }
  luoi(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.userData.id = this.id; m.castShadow = m.receiveShadow = true; return m }
}
const mauc = h => new THREE.Color(h), TR = mauc('#ffffff');
function vai(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
// mặt tiền căn hộ: một nhịp 3,4 m × một tầng
const matTien = (nen, vien, kinh) => vai(128, 128, (g) => { g.fillStyle = nen; g.fillRect(0, 0, 128, 128); g.fillStyle = kinh; g.fillRect(16, 26, 62, 84); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(16, 26, 62, 12); g.fillStyle = vien; g.fillRect(45, 26, 4, 84); g.fillRect(0, 118, 128, 10); g.fillStyle = '#7d858d'; g.fillRect(88, 40, 28, 70); g.fillStyle = kinh; g.fillRect(91, 43, 22, 40); g.fillStyle = 'rgba(40,50,60,.35)'; g.fillRect(12, 88, 70, 3); g.fillRect(0, 115, 128, 3) });
const matNha = vai(128, 128, g => { g.fillStyle = '#f5efe3'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#54687a'; g.fillRect(34, 30, 60, 72); g.fillStyle = '#e9dfcb'; g.fillRect(61, 30, 6, 72); g.strokeStyle = '#d8c9ab'; g.lineWidth = 6; g.strokeRect(31, 27, 66, 78); g.fillStyle = '#dccfb5'; g.fillRect(0, 120, 128, 8) });

/* thấp tầng */
const nhom3 = new THREE.Group(), nhom2 = new THREE.Group(); sc.add(nhom3, nhom2);
const LO = D.lo; const tt = ma => quy[ma] && quy[ma].tt;
const cat = (p, n, d) => { const r = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], x = a[0] * n[0] + a[1] * n[1] - d, y = b[0] * n[0] + b[1] * n[1] - d; if (x <= 0) r.push(a); if (x * y < 0) { const t = x / (x - y); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } } return r };
const san = new Khoi, nha = new Khoi, mai = new Khoi;
LO.forEach((l, i) => {
  l.tam = tam(l.p); l.s = tt(l.ma); const p = l.n, h = l.cao = TANG[l.l][1];
  san.mat(l.p, .25, mauc(MAU[l.l]), i);
  const c = tam(p), co = p.map(q => [c[0] + (q[0] - c[0]) * .66, c[1] + (q[1] - c[1]) * .66]), m = mauc(l.s ? ST[l.s][1] : MAI[l.l]);
  nha.tuong(p, .2, h, TR, i, 3.2, 3.5); mai.tuong(p, h, h + 2.3, m, i, 9, 9, co); mai.mat(co, h + 2.3, m, i);
});
const mVC = new THREE.MeshLambertMaterial({ vertexColors: true }), mSan = san.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true })), mNha = nha.luoi(new THREE.MeshLambertMaterial({ map: matNha })), mMai = mai.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
mSan.castShadow = false; sc.add(mSan); nhom3.add(mNha, mMai);
{ const v = []; for (const l of LO) l.p.forEach((a, i) => { const b = l.p[(i + 1) % l.p.length]; v.push(a[0], .32, a[1], b[0], .32, b[1]) }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); sc.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffffff' }))) }
// mã căn in trên mái (3D) hoặc trên lô (2D)
// nhãn từng lô: mã căn + diện tích đất; tự quay đầu chữ theo phía đang nhìn (xoayChu)
function chuLo(dt2) { const C = 10, R = Math.ceil(LO.length / C), cw = 192, ch = 96, c = document.createElement('canvas'); c.width = C * cw; c.height = R * ch; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; const P = [], UV = [], goc = [];
  LO.forEach((l, i) => { const x = i % C * cw, y = (i / C | 0) * ch, cx = x + cw / 2, ghi = (t, f, yy, lw) => { g.font = f + 'px "Be Vietnam Pro",sans-serif'; g.lineWidth = lw; g.strokeText(t, cx, y + yy, cw - 10); g.fillText(t, cx, y + yy, cw - 10) };
    g.fillStyle = dt2 ? '#1f2329' : '#fff'; g.strokeStyle = dt2 ? 'rgba(255,255,255,.8)' : 'rgba(0,0,0,.7)'; g.lineJoin = 'round'; ghi(l.ma, '700 46', 29, 7); ghi('≈ ' + l.dt + ' m²', '700 38', 71, 6);
    let a = Math.atan2(l.f[1], l.f[0]); if (Math.cos(a) < 0) a += Math.PI; const w = l.mt < 7.2 ? 10.4 : 13, h = Math.min(w / 2, l.mt * .9), W = h * 2, co = Math.cos(a), si = Math.sin(a), Y = dt2 ? .6 : l.cao + 2.7; goc.push([co, si]);
    const q = (dx, dy) => [l.tam[0] + dx * co - dy * si, Y, l.tam[1] + dx * si + dy * co], A = q(-W / 2, -h / 2), B = q(W / 2, -h / 2), CC = q(W / 2, h / 2), DD = q(-W / 2, h / 2), u0 = x / c.width, u1 = (x + cw) / c.width, v1 = 1 - y / c.height, v0 = 1 - (y + ch) / c.height;
    P.push(...A, ...DD, ...B, ...B, ...DD, ...CC); UV.push([[u0, v1, u0, v0, u1, v1, u1, v1, u0, v0, u1, v0], [u1, v0, u1, v1, u0, v0, u0, v0, u1, v1, u0, v1]]) });
  const g3 = new THREE.BufferGeometry(); g3.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g3.setAttribute('uv', new THREE.Float32BufferAttribute(UV.flatMap(u => u[0]), 2)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(g3, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.userData = { UV, goc, lat: goc.map(() => 0) }; return m }
function xoayChu(m) { const z = ctl.getAzimuthalAngle(), co = Math.cos(z), si = Math.sin(z), { UV, goc, lat } = m.userData, u = m.geometry.attributes.uv; let doi = false; goc.forEach((g, i) => { const k = g[0] * co - g[1] * si, n = k < -.12 ? 1 : k > .12 ? 0 : lat[i]; if (n !== lat[i]) { lat[i] = n; u.array.set(UV[i][n], i * 12); doi = true } }); if (doi) { u.needsUpdate = true; ve() } }
let chu3, chu2; Promise.race([document.fonts.load('700 30px "Be Vietnam Pro"').catch(() => {}), new Promise(r => setTimeout(r, 2500))]).then(() => { chu3 = chuLo(false); chu2 = chuLo(true); nhom3.add(chu3); nhom2.add(chu2); ve() });
if (coQuy) { const k = new Khoi; LO.forEach((l, i) => l.s && k.mat(l.p, .45, mauc(ST[l.s][1]), i)); const m = k.luoi(mVC); m.castShadow = false; nhom2.add(m) }
nhom2.visible = false;

/* 3 tòa tháp */
const TOA = {}; const VT = { A1: ['#f4f1ea', '#c9b48c', '#5b7c92'], A2: ['#f7f4ee', '#c2a878', '#4f7389'], A3: ['#efe9dd', '#b79b6b', '#587587'] };
const kinhDe = vai(128, 128, g => { g.fillStyle = '#cdb98f'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#3f5a6b'; g.fillRect(8, 14, 112, 96); g.fillStyle = '#cdb98f'; g.fillRect(62, 14, 4, 96); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(8, 14, 112, 20) });
for (const t of D.toa) {
  const cao = H0 + (t.tang - 2) * HT, kep = new THREE.Plane(new THREE.Vector3(0, -1, 0), 9999), [a, b, c] = VT[t.id], g = new THREE.Group();
  const than = new Khoi, dinh = new Khoi, de = new Khoi, can = t.bo[0].can;
  can.forEach((u, i) => { than.tuong(u.p, H0, cao, TR, i); dinh.mat(u.p, cao, mauc('#b9bcc0'), i) });
  t.loi.forEach(p => { than.tuong(p, H0, cao, TR, -1, 999, HT); dinh.mat(p, cao + .05, mauc('#a9adb2'), -1) });
  de.tuong(t.bao, 0, H0, TR, -1, 5, 5);
  const ch = t.bao.map(q => { const k = t.tam; return [k[0] + (q[0] - k[0]) * 1.012, k[1] + (q[1] - k[1]) * 1.012] });
  dinh.tuong(ch, H0 - .7, H0 + .4, mauc('#c9b48c'), -1); dinh.mat(ch, H0 + .4, mauc('#c9b48c'), -1);
  t.loi.slice(2).forEach(p => { dinh.tuong(p, cao, cao + 5, mauc('#e7e2d6'), -1); dinh.mat(p, cao + 5, mauc('#c9b48c'), -1) });
  const M = than.luoi(new THREE.MeshLambertMaterial({ map: matTien(a, b, c), clippingPlanes: [kep] })), N = dinh.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: [kep] })), P = de.luoi(new THREE.MeshLambertMaterial({ map: kinhDe }));
  for (const m of [M, N, P]) { m.userData.toa = t; g.add(m) } sc.add(g);
  TOA[t.id] = { t, g, kep, cao, luoi: [M, N, P], san: null, f: 0 };
}
const boTang = (t, f) => t.bo.find(b => f >= b.tu && f <= b.den), yTang = f => H0 + (f - 3) * HT;
const tangMa = (f, u) => u.dup ? f - f % 2 : f, maCan = (t, f, u) => `${t.id}-${tang2(tangMa(f, u))}${u.ma}`;
function chuSan(t, f) { // sàn tầng đang xem: từng căn tô theo số phòng ngủ
  const T = TOA[t.id]; if (T.san) { T.g.remove(T.san); T.san.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.() }); T.san = null } T.f = f;
  T.kep.constant = f ? yTang(f) + .02 : 9999; if (!f) return ve();
  const G = new THREE.Group(), k = new Khoi, y = yTang(f), bo = boTang(t, f);
  t.loi.forEach(p => k.mat(p, y + .15, mauc('#d9dce0'), -1)); bo.can.forEach((u, i) => { const s = tt(maCan(t, f, u)), m = mauc(s ? ST[s][1] : MPN[u.pn]); k.mat(u.p, y + .3, m, i); k.tuong(u.p, y, y + 1.1, mauc('#ffffff'), i) });
  const S = k.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); S.userData.toa = t; S.userData.tang = f; G.add(S);
  T.san = G; T.g.add(G); ve() }
if (coQuy) for (const t of D.toa) { const k = new Khoi; for (const b of t.bo) for (let f = b.tu; f <= b.den; f++) for (const u of b.can) { const s = tt(maCan(t, f, u)); if (s) k.tuong(lon(u.p, 1.015), yTang(f) + .1, yTang(f) + HT - .1, mauc(ST[s][1]), 0) } if (k.id.length) { const m = k.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: [TOA[t.id].kep] })); m.castShadow = false; TOA[t.id].g.add(m) } }
function lon(p, k) { const c = tam(p); return p.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]) }

/* công trình, hồ, cây */
{ const k = new Khoi; D.ct.forEach(o => { k.tuong(o.p, 0, o.c, TR, -1, 5, 4); }); const m = k.luoi(new THREE.MeshLambertMaterial({ map: matNha })); const r = new Khoi; D.ct.forEach(o => r.mat(o.p, o.c, mauc('#c9ccd0'), -1)); nhom3.add(m, r.luoi(mVC)) }
const nuoc = (() => { const k = new Khoi; k.mat(D.ho, .06, mauc('#2b93b6'), -1); const m = k.luoi(new THREE.MeshPhongMaterial({ color: '#2b93b6', shininess: 90, specular: '#9fd4e6', transparent: true, opacity: .55 })); m.castShadow = false; return m })(); sc.add(nuoc);
{ const n = D.cay.length / 3, g = new THREE.IcosahedronGeometry(2.6, 1); g.scale(1, 1.15, 1); g.translate(0, 4.2, 0); const th = new THREE.CylinderGeometry(.25, .35, 2.6, 5); th.translate(0, 1.3, 0);
  const L = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), n), K = new THREE.InstancedMesh(th, new THREE.MeshLambertMaterial({ color: '#7a5c42' }), n), o = new THREE.Object3D, xanh = ['#5f9a4b', '#6fa957', '#4f8a45', '#83b565'].map(mauc);
  for (let i = 0; i < n; i++) { const s = D.cay[i * 3 + 2]; o.position.set(D.cay[i * 3], 0, D.cay[i * 3 + 1]); o.rotation.y = i * 1.7; o.scale.setScalar(s); o.updateMatrix(); L.setMatrixAt(i, o.matrix); K.setMatrixAt(i, o.matrix); L.setColorAt(i, xanh[i % 4]) } L.castShadow = true; nhom3.add(L, K); cayM = [L, K]; doiNen(true) }
sun.shadow.autoUpdate = true;

/* ---------- nhãn ---------- */
const NH = []; const nhan = (cls, txt, x, y, z, xa, gan, fn) => { const e = document.createElement(fn ? 'button' : 'span'); if (fn) { e.type = 'button'; e.onclick = fn } e.className = cls; e.textContent = txt; $('#nhan').append(e); NH.push({ e, p: new THREE.Vector3(x, y, z), xa, gan }) ; return NH.at(-1) };
for (const t of D.toa) { TOA[t.id].nh = nhan('nt', t.id, t.tam[0], TOA[t.id].cao + 14, t.tam[1], 9999, 0, () => moToa(t.id)) }
const DAY = [...new Set(LO.map(l => l.d))]; for (const k of DAY) { const L = LO.filter(l => l.d === k), c = L.reduce((a, l) => [a[0] + l.tam[0] / L.length, a[1] + l.tam[1] / L.length], [0, 0]); const g = L.reduce((m, l) => Math.hypot(l.tam[0] - c[0], l.tam[1] - c[1]) < Math.hypot(m.tam[0] - c[0], m.tam[1] - c[1]) ? l : m); nhan('nk', k, g.tam[0], 22, g.tam[1], 9999, 360, () => { tab('thap'); $('#fK').value = k; loc(); bay(c, 210) }) }
for (const [n, x, y] of D.nhan) nhan('ni', n, x, 6, y, 900, 0);
for (const [n, x, y] of D.duong) nhan('nd', n, x, 1, y, /Đại lộ|Đường/.test(n) ? 1100 : 430, 0);
const tmp = new THREE.Vector3;
// mã căn, diện tích nằm ngoài mép tòa, có đường gióng vào căn (assets/nhan-ngoai.js)
const NN = NhanNgoai.tao(view, { boQua: '#nhan', chon: ma => { const k = Object.keys(TOA).find(k => TOA[k].f); if (k) chonCan(k, TOA[k].f, ma) } });
function xepNhanCan() { const k = Object.keys(TOA).find(k => TOA[k].f), T = k && TOA[k]; if (!T) return NN.dat('', null); const t = T.t, f = T.f, b = boTang(t, f), w = view.clientWidth, h = view.clientHeight, y = (kieu === '2d' ? 0 : yTang(f)) + 1.1;
  NN.dat([k, f, chon].join('|'), b.can.map(u => { const m = maCan(t, f, u), s = tt(m); return { ma: u.ma, ten: u.ma, phu: u.tt ? so2(u.tt) + ' m²' : '', tt: s && ST[s] ? s : '', on: m === chon, uu: m === chon ? 9 : s === 'con' ? 5 : s ? 3 : 1, p: u.p } }), t.loi);
  NN.xep(p => { tmp.set(p[0], y, p[1]).project(cam); return [(tmp.x + 1) / 2 * w, (1 - tmp.y) / 2 * h] }) }
function datNhan() { const ds = []; const w = view.clientWidth, h = view.clientHeight, d = cam.position.distanceTo(ctl.target) * (w < 600 ? 1.5 : 1); for (const n of NH) { tmp.copy(n.p).project(cam); const ok = d < n.xa * (w < 600 ? 1.5 : 1) && d > n.gan && tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1; let hien = ok; if (ok) { const x = (tmp.x + 1) / 2 * w, y = (1 - tmp.y) / 2 * h; n.w ||= n.e.offsetWidth || 60; n.h ||= n.e.offsetHeight || 20; if (n.e.className !== 'nt' && ds.some(b => Math.abs(b[0] - x) < (b[2] + n.w) / 2 + 3 && Math.abs(b[1] - y) < (b[3] + n.h) / 2 + 2)) hien = false; else { ds.push([x, y, n.w, n.h]); n.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)` } } n.e.style.display = hien ? '' : 'none' }
  if (chu3) { const k = cam.position.distanceTo(ctl.target), v = k < 400, v2 = k < 620; if (chu3.visible !== v || chu2.visible !== v2) ve(); chu3.visible = v; chu2.visible = v2; xoayChu(kieu === '2d' ? chu2 : chu3) }
  const z = ctl.getAzimuthalAngle(); for (const id in TOA) if (TOA[id].san) for (const m of TOA[id].san.children) if (m.userData.chu && m.rotation.z !== z) { m.rotation.z = z; ve() } }

/* ---------- vẽ theo nhu cầu ---------- */
var can = 1, bong = 1, di = null, kieu = '3d'; function ve() { can = 1 }
function co() { const w = view.clientWidth, h = view.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; const n = $('#noi'); if (n.hidden || n.classList.contains('gap')) cam.clearViewOffset(); else if (w < 760) cam.setViewOffset(w, h, 0, n.offsetHeight / 2, w, h); else cam.setViewOffset(w, h, n.offsetWidth / 2, 0, w, h); cam.updateProjectionMatrix(); ve() } addEventListener('resize', co);
ctl.addEventListener('change', ve); ctl.addEventListener('start', () => di = null);
function bay(c, xa, y = 0, huong) { const t1 = new THREE.Vector3(c[0], y, c[1]), v = huong || cam.position.clone().sub(ctl.target).normalize(); if (kieu === '2d') v.set(0, 1, .0001); else if (!huong) { v.y = Math.max(v.y, .62); v.normalize() } di = { a: cam.position.clone(), b: t1.clone().addScaledVector(v, xa), t0: ctl.target.clone(), t1, s: performance.now() }; ve() }
const GOC = new THREE.Vector3(.52, .86, .56).normalize();
function toan() { const a = cam.aspect, h = kieu === '2d'; bay(h ? [-16, -10] : [-35, 0], Math.min(1450, Math.max(h ? 860 : 760, (h ? 640 : 560) / (.6887 * a))), 0, h ? null : GOC.clone()) }
(function vong(t) { requestAnimationFrame(vong); if (di) { const k = Math.min(1, (performance.now() - di.s) / 750), e = 1 - (1 - k) ** 3; cam.position.lerpVectors(di.a, di.b, e); ctl.target.lerpVectors(di.t0, di.t1, e); if (k === 1) di = null; can = 1 }
  ctl.update(); ctl.target.x = Math.min(260, Math.max(-290, ctl.target.x)); ctl.target.z = Math.min(330, Math.max(-340, ctl.target.z));
  if (can) { can = 0; sun.shadow.needsUpdate = !!bong; ren.render(sc, cam); datNhan(); xepNhanCan(); $('#kim').setAttribute('transform', `rotate(${ctl.getAzimuthalAngle() * 180 / Math.PI})`) } })();
function doi(m) { kieu = m; document.querySelectorAll('#che [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); const h = m === '2d'; nhom3.visible = !h; nhom2.visible = h; for (const k in TOA) { TOA[k].g.scale.y = h ? .01 : 1; TOA[k].nh.p.y = h ? 4 : TOA[k].cao + 14 } ctl.enableRotate = !h; ctl.mouseButtons.LEFT = h ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; ctl.touches.ONE = h ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; ctl.screenSpacePanning = h; toan() }
document.querySelectorAll('#che [data-m]').forEach(b => b.onclick = () => doi(b.dataset.m));
$('#zfit').onclick = () => { dong(); if (toa && TOA[toa].f) moToa(toa, 0, false); toan() }; const thu = k => { const v = cam.position.clone().sub(ctl.target), l = Math.min(1450, Math.max(50, v.length() * k)); di = { a: cam.position.clone(), b: ctl.target.clone().add(v.setLength(l)), t0: ctl.target.clone(), t1: ctl.target.clone(), s: performance.now() - 300 }; ve() }; $('#zin').onclick = () => thu(.62); $('#zout').onclick = () => thu(1.6);

/* ---------- chọn căn ---------- */
let chon = null, vet = null;
function danh(p, y0, y1) { if (vet) { sc.remove(vet); vet.geometry.dispose(); vet = null } if (!p) return ve(); const k = new Khoi, q = lon(p, 1.02); k.tuong(q, y0, y1, mauc('#e31b23'), 0); k.mat(q, y1, mauc('#e31b23'), 0); vet = k.luoi(new THREE.MeshBasicMaterial({ color: '#e31b23', transparent: true, opacity: .5, depthWrite: false })); vet.castShadow = false; vet.renderOrder = 3; sc.add(vet); ve() }
const anhCan = (id, f, u) => u.x3 || u.v3 ? '' : `mb/${id}-${u.ma}.webp`;
const laBan = f => Math.round((Math.atan2(f[0], -f[1]) * 180 / Math.PI + 360) % 360);
function xemAnh(src, ten) { const z = $('#phong'); z.querySelector('img').src = src; z.querySelector('img').alt = ten; z.querySelector('b').textContent = ten; z.querySelector('a').href = src; z.hidden = false; z.querySelector('button').focus() }
function the(ten, phu, ma, hang, anh) { const q = quy[ma], s = q && ST[q.tt]; const c = $('#card'); c.innerHTML = `<div class="hd"><div><h2>${esc(ten)}</h2><div>${esc(phu)}</div></div><button class="x" type="button" aria-label="Đóng">×</button></div><div class="bd">${s ? `<span class="bg ${q.tt}" style="--c:${s[1]}">${s[0]}</span>` : ''}<dl>${hang.filter(h => h[1]).map(h => `<dt>${esc(h[0])}</dt><dd>${esc(h[1])}</dd>`).join('')}<dt>Giao dịch</dt><dd>Chuyển nhượng</dd>${q && q.tt !== 'ban' ? `<dt>Giá</dt><dd>${esc(gia(q.gia) || 'Liên hệ')}</dd>` : ''}</dl>${anh ? `<button type="button" class="mbc" aria-label="Phóng to mặt bằng căn ${esc(ma)}"><img src="${anh}" alt="Mặt bằng căn ${esc(ma)}"><span>Bấm để phóng to</span></button>` : ''}${q && q.ghi_chu ? `<p class="mo">${esc(q.ghi_chu)}</p>` : ''}<div class="nut"><button class="bt" type="button" id="cp">Sao chép link căn</button></div></div>`; c.style.display = 'block'; c.scrollTop = 0; c.querySelector('.x').onclick = dong; const im = c.querySelector('.mbc'); if (im) { im.onclick = () => xemAnh(anh, 'Mặt bằng căn ' + ma); im.querySelector('img').onerror = () => im.remove() }
  $('#cp').onclick = async e => { const u = location.origin + location.pathname + '?can=' + encodeURIComponent(ma); try { await navigator.clipboard.writeText(u); e.target.textContent = 'Đã sao chép' } catch (_) { prompt('Link căn', u) } }; history.replaceState(null, '', '?can=' + encodeURIComponent(ma)) }
function dong() { $('#card').style.display = 'none'; const cu = chon; chon = null; danh(); if (cu && /^A\d-/.test(cu) && !$('#noi').hidden) veNoi(toa, tangXem); history.replaceState(null, '', location.pathname); document.querySelectorAll('.row.on,#mb .on').forEach(e => e.classList.remove('on')) }
function chonLo(i, b) { const l = LO[i], M = MAUNHA[l.m]; chon = l.ma; danh(l.p, .3, kieu === '2d' ? .8 : l.cao + 2.4);
  the(l.ma, LOAI[l.l] + ' · The Botanica', l.ma, [['DT đất đo trên mặt bằng', '≈ ' + l.dt + ' m²'], ['DT đất CĐT công bố', M && M[2]], ['Mặt tiền', l.g ? 'Lô góc' : '≈ ' + so(l.mt) + ' m'], ['Hướng', l.h], ['La bàn', '≈ ' + laBan(l.f) + '°'], ['Dãy', l.d], ['Số tầng', TANG[l.l][0]], ['Sở hữu', 'Lâu dài']], M && M[0]);
  if (M) $('#card .bd').insertAdjacentHTML('beforeend', `<p class="mo">${M[1]} của chủ đầu tư, diện tích công bố là khoảng chung cho nhóm lô này.</p>`);
  if (b) bay(l.tam, kieu === '2d' ? 230 : 170); document.querySelectorAll('.row').forEach(r => r.classList.toggle('on', +r.dataset.i === i)) }
function chonCan(id, f, ma, b) { const T = TOA[id], t = T.t, u = boTang(t, f).can.find(x => x.ma === ma); if (!u) return; chon = maCan(t, f, u); moToa(id, f, false); const y = kieu === '2d' ? 0 : yTang(f), f0 = tangMa(f, u), V = { 'Đông Bắc': 0, 'Đông Nam': 90, 'Tây Nam': 180, 'Tây Bắc': 270 }; danh(u.p, kieu === '2d' ? 1.3 : y + .1, kieu === '2d' ? 1.6 : y + HT);
  the(chon, `${u.dup ? 'Duplex ' : ''}${TEN[u.pn]} · tòa ${id} · tầng ${u.dup ? f0 + ' và ' + (f0 + 1) : f}`, chon, [['DT tim tường', u.tt && so2(u.tt) + ' m²'], ['DT thông thủy', u.tn && so2(u.tn) + ' m²'], ['Riêng tầng ' + f0, u.dup && so2(u.dup[0][0]) + ' / ' + so2(u.dup[1][0]) + ' m²'], ['Riêng tầng ' + (f0 + 1), u.dup && so2(u.dup[0][1]) + ' / ' + so2(u.dup[1][1]) + ' m²'], ['Hướng ban công khách', u.h], ['La bàn', '≈ ' + (V[u.h] + 19) + '°'], ['Căn số', u.ma], ['Sở hữu', 'Lâu dài']], anhCan(id, f, u));
  if (f === 3) $('#card .bd').insertAdjacentHTML('beforeend', u.x3 ? '<p class="mo">Căn này ở tầng 3 chưa có bản vẽ công bố. Từ tầng 4 trở lên là căn duplex.</p>' : id === 'A3' && u.v3 ? '<p class="mo">Tầng 3 là căn 1 phòng ngủ; từ tầng 4 trở lên là căn duplex.</p>' : '<p class="mo">Số liệu theo bản vẽ tầng điển hình từ tầng 4; tầng 3 có thể khác.</p>');
  document.querySelectorAll('#mb [data-u]').forEach(p => p.classList.toggle('on', p.dataset.u === ma)); if (b) bay(tam(u.p), kieu === '2d' ? 170 : 150, y) }
const ray = new THREE.Raycaster, ch = new THREE.Vector2; let xu = null;
cv.addEventListener('pointerdown', e => xu = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null);
cv.addEventListener('pointerup', e => { if (!xu || Math.hypot(e.clientX - xu[0], e.clientY - xu[1]) > 7 || performance.now() - xu[2] > 600) return; const r = cv.getBoundingClientRect(); ch.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(ch, cam);
  const ds = []; for (const k in TOA) { ds.push(...TOA[k].luoi); if (TOA[k].san) ds.push(TOA[k].san.children[0]) } ds.push(mSan); if (kieu === '3d') ds.push(mNha, mMai);
  for (const h of ray.intersectObjects(ds, false)) { const t = h.object.userData.toa, i = h.object.userData.id[h.faceIndex];
    if (!t) return tab('thap'), chonLo(i);
    const T = TOA[t.id], sn = h.object.userData.tang; if (kieu === '3d' && T.f && !sn && h.point.y > yTang(T.f) + .03) continue;
    if (kieu === '2d') { const f = T.f || 4, u = boTang(t, f).can.find(u => trong(u.p, h.point.x, h.point.z)); tab('cao'); return u ? chonCan(t.id, f, u.ma) : moToa(t.id, f) }
    if (sn) { const u = boTang(t, sn).can[i]; return u && (tab('cao'), chonCan(t.id, sn, u.ma)) }
    const f = Math.min(t.tang, Math.floor((h.point.y - H0) / HT) + 3); tab('cao'); if (h.point.y < H0 || i < 0) return moToa(t.id);
    const g = t.bo[0].can[i], c = tam(g.p), u = boTang(t, f).can.find(u => trong(u.p, c[0], c[1])) || g; return chonCan(t.id, f, u.ma) }
  dong() });

/* ---------- bảng bên ---------- */
function tab(n) { document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === n)); $('#pThap').hidden = n !== 'thap'; $('#pCao').hidden = n !== 'cao'; $('#pTin').hidden = n !== 'tin'; if (n !== 'cao') { noi(false); for (const k in TOA) if (TOA[k].f) chuSan(TOA[k].t, 0); haToa() } if (n === 'cao' && !toa) veCao('A1', 0) }
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { dong(); tab(b.dataset.t); if (b.dataset.t === 'cao') moToa(toa || 'A1') });
const gon = s => s.toUpperCase().replace(/CH|[\s.\-–]/g, '');
let dsLo = [];
function loc() { const q = gon($('#q').value), k = $('#fK').value, l = $('#fL').value, h = $('#fH').value, d = $('#fD').value.split('-').map(Number);
  dsLo = LO.map((x, i) => i).filter(i => { const x = LO[i]; return (!q || /^A\d/.test(q) || gon(x.ma).includes(q)) && (!k || x.d === k) && (!l || x.l === l || l === 'V' && (x.l === 'SL' || x.l === 'BT')) && (!h || x.h === h) && (d.length < 2 || x.dt >= d[0] && x.dt < d[1]) });
  if (coQuy) dsLo.sort((a, b) => (LO[b].s === 'con') - (LO[a].s === 'con'));
  $('#dem').innerHTML = `<b>${dsLo.length}</b> căn${coQuy ? ` · <b>${dsLo.filter(i => LO[i].s === 'con').length}</b> còn hàng` : ''}`;
  $('#list').innerHTML = dsLo.map(i => { const x = LO[i], s = x.s && ST[x.s]; return `<button class="row" type="button" data-i="${i}"><i class="o" style="--c:${s ? s[1] : MAU[x.l]}"></i><span><b>${esc(x.ma)}</b><small>${esc(LOAI[x.l])} · ${esc(x.h)}</small></span><span class="p">${s && x.s !== 'ban' && gia(quy[x.ma].gia) || '≈ ' + x.dt + ' m²'}</span></button>` }).join('') || '<p class="mo" style="padding:0 12px">Không có căn nào khớp bộ lọc.</p>' }
$('#list').onclick = e => { const r = e.target.closest('.row'); if (r) chonLo(+r.dataset.i, true) };
for (const s of ['#fK', '#fL', '#fH', '#fD']) $(s).onchange = loc;
$('#q').oninput = () => { if (!/^A\d/.test(gon($('#q').value))) { if ($('#pThap').hidden) tab('thap'); loc() } };
function tim(v) { const q = gon(v), m = q.match(/^A([123])(\d{2})(\d{2}[AB]?)$/); if (m) { const t = TOA['A' + m[1]].t, f = +m[2], b = boTang(t, f), u = b && b.can.find(u => u.ma === m[3]); if (u) { tab('cao'); chonCan(t.id, f, u.ma, true); return true } return false } if (/^A[123]$/.test(q)) { tab('cao'); moToa(q); return true } const i = LO.findIndex(l => gon(l.ma) === q); if (i >= 0) { tab('thap'); chonLo(i, true); return true } if (dsLo.length && q) { chonLo(dsLo[0], true); return true } return false }
$('#q').onkeydown = e => { if (e.key === 'Enter') { if (!tim(e.target.value)) e.target.select(); else e.target.blur() } };
let toa = '', tangXem = 0;
const haToa = () => { const x = Object.keys(TOA).find(k => TOA[k].f); for (const k in TOA) if (!TOA[k].f) TOA[k].kep.constant = x ? H0 + .5 : 9999; ve() };
function moToa(id, f, b = true) { if ($('#pCao').hidden) tab('cao'); for (const k in TOA) if (k !== id && TOA[k].f) chuSan(TOA[k].t, 0); const t = TOA[id].t; if (f !== undefined && f !== TOA[id].f) chuSan(t, f); haToa(); veCao(id, TOA[id].f); if (b) { const y = kieu === '2d' ? 0 : TOA[id].f ? yTang(TOA[id].f) : TOA[id].cao * .48; bay(t.tam, kieu === '2d' ? 200 : TOA[id].f ? 190 : nhe ? 420 : 330, y) } }
function svgTang(id, f, k) { const t = TOA[id].t, b = boTang(t, f || 4), P = b.can.flatMap(u => u.q), x0 = Math.min(...P.map(p => p[0])) - 12, y0 = Math.min(...P.map(p => p[1])) - 12, w = Math.max(...P.map(p => p[0])) - x0 + 12, h = Math.max(...P.map(p => p[1])) - y0 + 12, c1 = id === 'A3' ? 26 : 31, c2 = id === 'A3' ? 22 : 26;
  return `<svg class="mbt ${id}" ${k || ''} viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="Mặt bằng ${f ? 'tầng ' + f : 'tầng điển hình'} tòa ${id}">${t.loiq.map(p => `<polygon class="loi" points="${p.map(q => q.join()).join(' ')}"/>`).join('')}${b.can.map(u => { const s = f && tt(maCan(t, f, u)), c = tam(u.q); return `<g data-u="${u.ma}" tabindex="0" role="button" aria-label="Căn ${u.ma}${u.tt ? ', ' + so2(u.tt) + ' mét vuông' : ''}"><polygon fill="${s ? ST[s][1] : MPN[u.pn]}" points="${u.q.map(q => q.join()).join(' ')}"/><text x="${c[0]}" y="${c[1] - (u.tt ? c1 * .5 : 0)}" style="font-size:${c1}px">${u.ma}</text>${u.tt ? `<text class="m" x="${c[0]}" y="${c[1] + c1 * .62}" style="font-size:${c2}px">${so(u.tt)}</text>` : ''}</g>` }).join('')}</svg>` }
const oTang = (t, f, k) => `<div class="tang"><button type="button" data-d="-1" aria-label="Xuống một tầng">−</button><select class="sT" aria-label="Chọn tầng"><option value="0">Cả tòa</option>${[...Array(t.tang - 2)].map((_, i) => `<option value="${i + 3}" ${i + 3 === f ? 'selected' : ''}>Tầng ${i + 3}</option>`).join('')}</select><input type="range" class="rT" min="3" max="${t.tang}" value="${f || t.tang}" aria-label="Kéo chọn tầng"><button type="button" data-d="1" aria-label="Lên một tầng">+</button></div>`;
const oToa = id => `<div class="toa">${D.toa.map(x => `<button type="button" data-toa="${x.id}" aria-pressed="${x.id === id}">${x.id}<small>${x.tang} tầng</small></button>`).join('')}</div>`;
const oMau = b => `<div class="chu">${[...new Set(b.can.map(u => u.pn))].sort().map(n => `<span><i class="o" style="--c:${MPN[n]}"></i>${TEN[n]}</span>`).join('')}</div>`;
/* bảng nổi trên sa bàn: chọn tòa, chọn tầng, mặt bằng tầng, bấm căn hiện diện tích và bản vẽ */
function noi(b) { const n = $('#noi'); if (b === !n.hidden) return; n.hidden = !b; document.body.classList.toggle('co-noi', b); co() }
function veNoi(id, f) { const t = TOA[id].t, b = boTang(t, f || 4), n = $('#noi'), cs = n.querySelector('.khung'), cx = cs && n.dataset.toa === id ? cs.scrollLeft : 0, m = chon && chon.startsWith(id + '-') ? chon.slice(5) : '', u = m && b.can.find(x => x.ma === m);
  const r0 = n.querySelector('.ruot').scrollTop, moi = m && n.dataset.can !== m; n.dataset.can = m; n.dataset.toa = id; n.classList.toggle('ngang', id === 'A3'); const anh = u && anhCan(id, f || 4, u), f0 = u && tangMa(f || 4, u);
  n.querySelector('.ruot').innerHTML = `${oTang(t, f)}<div class="khung">${svgTang(id, f)}</div>${u ? '' : oMau(b)}
  ${u ? `<div class="cn"><div class="ct"><b>${esc(chon)}</b><span>${u.dup ? 'Duplex ' : ''}${TEN[u.pn]} · tầng ${u.dup ? f0 + ' và ' + (f0 + 1) : f}</span></div>${anh ? `<button type="button" class="ha" data-ha="${anh}" aria-label="Phóng to bản vẽ căn ${esc(chon)}"><img src="${anh}" alt="Bản vẽ căn ${esc(chon)}"></button>` : ''}<dl>${u.tt ? `<dt>Tim tường</dt><dd>${so2(u.tt)} m²</dd><dt>Thông thủy</dt><dd>${so2(u.tn)} m²</dd>` : '<dt>Diện tích</dt><dd>Chưa có bản vẽ tầng 3</dd>'}<dt>Ban công khách</dt><dd>${u.h}</dd>${quy[chon] ? `<dt>Giá</dt><dd>${esc(gia(quy[chon].gia) || 'Liên hệ')}</dd>` : ''}</dl><button type="button" class="bt rong" data-ct>Xem chi tiết căn</button></div>` : `<p class="mo">${f ? `Tầng ${f} có ${b.can.length} căn. ` : `Mặt bằng điển hình tầng 4 – ${t.tang}. `}Số dưới mã căn là m² tim tường. Bấm vào căn để xem bản vẽ.</p><button type="button" class="bt rong" data-mbt="${id}">Xem bản vẽ mặt bằng tầng</button>`}`;
  n.querySelector('.dau').innerHTML = oToa(id) + '<button type="button" class="thu" aria-label="Thu gọn bảng" aria-expanded="true">⌄</button><button type="button" class="tat" aria-label="Đóng bảng chọn tầng">×</button>'; gapNoi(n.classList.contains('gap'));
  noi(true); const k = n.querySelector('.khung'), o = u && n.querySelector(`[data-u="${m}"]`); if (o) { o.classList.add('on'); o.parentNode.append(o) } k.scrollLeft = cx; if (o) { const a = o.getBoundingClientRect(), z = k.getBoundingClientRect(); if (a.left < z.left || a.right > z.right) k.scrollLeft += a.left - z.left - (z.width - a.width) / 2 } const R = n.querySelector('.ruot'), q = n.querySelector('.cn'); R.scrollTop = moi && q ? Math.max(0, q.offsetTop + q.offsetHeight + 12 - R.clientHeight) : r0; co() }
function gapNoi(b) { const n = $('#noi'), x = n.querySelector('.thu'); n.classList.toggle('gap', b); if (x) { x.textContent = b ? '⌃' : '⌄'; x.setAttribute('aria-expanded', !b); x.setAttribute('aria-label', b ? 'Mở bảng' : 'Thu gọn bảng') } co() }
function veCao(id, f) { toa = id; tangXem = f; const t = TOA[id].t, b = boTang(t, f || 4);
  const cu = $('#pCao').scrollTop;
  $('#pCao').innerHTML = `${oToa(id)}${oTang(t, f)}<div class="khung">${svgTang(id, f, 'id="mb"')}</div>${oMau(b)}
  <dl class="tt"><dt>${f ? 'Tầng ' + f : 'Tầng ' + b.tu + '–' + b.den}</dt><dd>${b.can.length} căn/sàn</dd><dt>Tổng số căn</dt><dd>${t.so.toLocaleString('vi-VN')}</dd><dt>Thang máy</dt><dd>${esc(t.thang)}</dd><dt>Tầng 1 – 2</dt><dd>Shophouse</dd><dt>Tầng hầm</dt><dd>3 tầng</dd></dl><button type="button" class="bt rong" data-mbt="${id}">Xem mặt bằng tầng tòa ${id}</button><h2>Vị trí tòa ${id}</h2><p>${esc(t.vt)}.</p><h2>Tầm nhìn</h2><p>${esc(t.nhin)}.</p><p class="mo">Bấm vào căn trên mặt bằng hoặc trên tòa nhà để xem diện tích, hướng và bản vẽ căn. Cạnh trên của mặt bằng là phía Đông Bắc, hướng ra đường Hàm Nghi.</p>`; $('#pCao').scrollTop = cu; veNoi(id, f) }
const bamTang = e => { const a = e.target.closest('[data-toa]'), d = e.target.closest('[data-d]'), z = e.target.closest('[data-mbt]'), u = e.target.closest('[data-u]'), h = e.target.closest('[data-ha]');
  if (z) xemAnh(`mb/tang-${z.dataset.mbt}.webp`, `Mặt bằng tầng điển hình tòa ${z.dataset.mbt}`); else if (h) xemAnh(h.dataset.ha, 'Bản vẽ căn ' + chon); else if (a && a.matches('button')) { dong(); moToa(a.dataset.toa, 0) } else if (d) { const m = TOA[toa].t.tang; sangTang(Math.min(m, Math.max(3, (tangXem || (d.dataset.d > 0 ? 2 : m + 1)) + +d.dataset.d))) } else if (u) chonCan(toa, tangXem || 4, u.dataset.u) };
// đổi tầng: đang chọn căn nào thì giữ căn đó ở tầng mới
function sangTang(f) { const m = chon && /^A\d-/.test(chon) ? chon.slice(5) : ''; if (f && m) return chonCan(toa, f, m); dong(); moToa(toa, f) }
for (const o of ['#pCao', '#noi']) { $(o).addEventListener('click', bamTang); $(o).addEventListener('change', e => { if (e.target.matches('.sT,.rT')) sangTang(+e.target.value) }); $(o).addEventListener('input', e => { if (e.target.matches('.rT')) e.target.parentNode.querySelector('.sT').value = e.target.value }); $(o).addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-u]')) { e.preventDefault(); chonCan(toa, tangXem || 4, e.target.dataset.u) } }) }
$('#noi').addEventListener('click', e => { if (e.target.closest('.tat')) { dong(); tab('tin') } else if (e.target.closest('.thu')) gapNoi(!$('#noi').classList.contains('gap')); else if (e.target.closest('[data-ct]')) document.querySelector('.bc-tom .x')?.click() });
$('#mau').innerHTML = Object.entries(MAU).map(([k, c]) => `<span><i class="o" style="--c:${c}"></i>${LOAI[k]}</span>`).join('');
$('#fK').insertAdjacentHTML('beforeend', DAY.map(d => `<option>${d}</option>`).join(''));
$('#pTin').addEventListener('click', e => { const z = e.target.closest('[data-anh]'), t = e.target.closest('[data-di]'); if (z) xemAnh(z.dataset.anh, z.dataset.ten); if (t) { const v = t.dataset.di; if (/^A/.test(v)) moToa(v, 0); else { tab('thap'); $('#fK').value = ''; $('#fL').value = v; loc() } } });
// bảng diện tích theo số phòng ngủ, tính từ chính dữ liệu từng căn
{ const H = [['1PN', u => u.pn === 1], ['2PN', u => u.pn === 2], ['3PN', u => u.pn === 3 && !u.dup], ['4PN', u => u.pn === 4], ['Duplex', u => u.dup]]; $('#dtToa').innerHTML = H.map(([n, f]) => `<tr><td>${n}</td>${D.toa.map(t => { const a = t.bo[1].can.filter(f).map(u => u.tt), x = Math.min(...a), y = Math.max(...a); return `<td>${a.length ? x === y ? so(x) : so(x) + ' – ' + so(y) : '–'}</td>` }).join('')}</tr>`).join('') }
co(); ctl.target.set(5, 0, 5); cam.position.copy(GOC).multiplyScalar(1300); loc(); $('#tai').remove(); doiMB(false); toan();
const c0 = new URLSearchParams(location.search).get('can'); if (c0) setTimeout(() => tim(c0), 250);
$('#phong').onclick = e => { if (!e.target.closest('a,img')) $('#phong').hidden = true }; addEventListener('keydown', e => { if (e.key === 'Escape') $('#phong').hidden = true });
window.__gd = { doiMB, chonLo, chonCan, chuSan, tab, NV, doiNen, TOA, LO, doi, moToa, tim, bay, cam, ctl, ren };
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
{ const MA_LO = new Map(LO.map(l => [l.ma, l])); window.SangCan?.ba(cv, cam, () => { const l = chon && MA_LO.get(chon); return !l ? null : vet ? [vet] : [l.p.flatMap(([x, z]) => [[x, .3, z], [x, kieu === '2d' ? .3 : 3, z]])] }) }
