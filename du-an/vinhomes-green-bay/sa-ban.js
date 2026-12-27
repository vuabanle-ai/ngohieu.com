// Sa bàn Vinhomes Green Bay Mễ Trì: thấp tầng (390 lô) + 3 tòa G1, G2, G3 trên một sa bàn.
// du-lieu.json: lo[] (lô), toa[] (tòa, từng căn theo tầng), nen/ho/ct/cay/nhan/duong (cảnh nền). Đơn vị: mét, y hướng Nam.
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"TT2-05":{"tt":"con|check|ban","gia":25500,"ghi_chu":""},"G2-1205":{...}}} – gia tính theo triệu.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dungNha } from './nha.js?v=1';
import { toNuoc } from '/assets/mat-nuoc.js?v=17';
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const so = v => Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const MAU = { BT01: '#8fd8f7', BT02: '#62a9bd', BT03: '#c5e8fa', BT04: '#fbf4bd', BT05: '#9bd0f0', BT06: '#a6c0c5', SL01: '#9fd0ae', SL01A: '#c5cbc3', SL02: '#e1edc0', SL02A: '#92a585', SL03: '#cbdf70', SL03A: '#aeb07f', SL05: '#fbc6d2', LK01: '#cfcde5', LK02: '#bca7d2', LK03: '#f68aa8', LK04: '#cd9fae', LK05: '#ac9ea4', LK06: '#d3c6e2', SH1A: '#f3d6e8', SH1: '#9089c2', SH2: '#cb84ad' };
const LOAI = { BT: 'Biệt thự đơn lập', SL: 'Biệt thự song lập', LK: 'Liền kề', SH: 'Shophouse' };
const TEN = { 0: 'Studio', 1: '1 phòng ngủ', 2: '2 phòng ngủ', 3: '3 phòng ngủ', 4: '4 phòng ngủ' }, MPN = { 0: '#f3e3a1', 1: '#f7c98b', 2: '#a9d8ee', 3: '#d5b9e2', 4: '#f5a3a0' };
const ST = { con: ['Còn hàng', '#16a34a'], check: ['Check admin', '#eab308'], ban: ['Đã bán', '#9ca3af'] };
const H0 = 10, HT = 3.2; // cao khối đế 2 tầng, cao mỗi tầng căn hộ
const [D, Q] = await Promise.all([fetch('du-lieu.json?v=3').then(r => r.json()), fetch('quy-hang.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}))]);
const quy = Q.can || {}, coQuy = Object.keys(quy).length > 0;
const gia = v => !v ? '' : v >= 1000 ? (v / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ' : v + ' tr';
const tang2 = f => String(f).padStart(2, '0');

/* ---------- cảnh ---------- */
const view = $('#view'), cv = $('#cv'), nhe = matchMedia('(max-width:820px)').matches;
const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: false });
ren.setPixelRatio(Math.min(devicePixelRatio || 1, nhe ? 1.75 : 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.localClippingEnabled = true;
const sc = new THREE.Scene(); sc.background = new THREE.Color('#dbe8f0'); sc.fog = new THREE.Fog('#dbe8f0', 2000, 3800);
const cam = new THREE.PerspectiveCamera(38, 1, 4, 5500), ctl = new OrbitControls(cam, cv);
Object.assign(ctl, { enableDamping: true, dampingFactor: .12, minDistance: 20, maxDistance: 2000, maxPolarAngle: 1.45, screenSpacePanning: false, zoomToCursor: true });
sc.add(new THREE.HemisphereLight('#ffffff', '#b9c4a8', 1.75));
const sun = new THREE.DirectionalLight('#fff3dd', 2.1); sun.position.set(-260, 520, 330); sun.castShadow = true; sun.shadow.mapSize.set(nhe ? 2048 : 4096, nhe ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -640, right: 640, top: 520, bottom: -520, near: 50, far: 1500 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .6; sc.add(sun);
const [X0, Y0, X1, Y1] = D.nen;
const tex = new THREE.TextureLoader().load(nhe ? 'nen-green-bay-nho.webp?v=2' : 'nen-green-bay.webp?v=2', () => ve()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const nen = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Y1 - Y0), new THREE.MeshLambertMaterial({ map: tex })); nen.rotation.x = -Math.PI / 2; nen.position.set((X0 + X1) / 2, 0, (Y0 + Y1) / 2); nen.receiveShadow = true; sc.add(nen);
const rong = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshLambertMaterial({ color: '#e4e8e1' })); rong.rotation.x = -Math.PI / 2; rong.position.y = -2.4; sc.add(rong);
/* ảnh vệ tinh Esri: D.vt đổi tọa độ sa bàn <-> mét thật quanh gốc (la, lo), căn theo đường, góc lô và bờ hồ trên ảnh */
const NV = new THREE.Group(); sc.add(NV); let veTinh = true;
const vung = new THREE.TextureLoader().load('nen-vung.webp?v=1', () => ve());
nen.material.alphaMap = vung; nen.material.transparent = true; nen.renderOrder = -1;
{ const V = D.vt, R = 6378137, N = Math.PI * R, rad = Math.PI / 180, C = Math.cos(V.la * rad), gx = R * V.lo * rad, gy = R * Math.asinh(Math.tan(V.la * rad)), n = V.a * V.a + V.b * V.b;
  const qua = (mx, my) => { const e = (mx - gx) * C - V.x, s = (gy - my) * C - V.y; return [(V.a * e + V.b * s) / n, (V.a * s - V.b * e) / n] };
  const ld = new THREE.TextureLoader(); ld.setCrossOrigin('anonymous'); const tx0 = gx + 60 / C, ty0 = gy + 70 / C;
  const o = (z, k) => { const m = 2 * N / 2 ** z; return [m, Math.floor((tx0 - k / C + N) / m), Math.floor((N - ty0 - k * .8 / C) / m), Math.floor((tx0 + k / C + N) / m), Math.floor((N - ty0 + k * .8 / C) / m)] };
  // mỗi lớp: mức phóng, bán kính (m), cao độ; ô đã có lớp nét hơn che kín thì bỏ qua
  const lop = nhe ? [[15, 3400, -1.8], [17, 1150, -1.2], [18, 620, -.6]] : [[15, 3400, -1.8], [17, 1300, -1.2], [18, 800, -.6]];
  lop.forEach(([z, k, y], i) => { const [m, a0, b0, a1, b1] = o(z, k), t = lop[i + 1] && o(lop[i + 1][0], lop[i + 1][1]);
    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { if (t && a * m >= t[1] * t[0] && b * m >= t[2] * t[0] && (a + 1) * m <= (t[3] + 1) * t[0] && (b + 1) * m <= (t[4] + 1) * t[0]) continue;
      ld.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${b}/${a}`, T => { toNuoc(T, z, a, b); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const x = a * m - N, yy = N - b * m, q = [[x, yy], [x + m, yy], [x + m, yy - m], [x, yy - m]].map(p => qua(...p)), g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap(p => [p[0], y, p[1]]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
        const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: T })); o.receiveShadow = true; NV.add(o); ve() }) } }) }
let cayM = []; // cây ngoài ranh dự án chỉ hiện khi tắt vệ tinh
function doiNen(b) { veTinh = b; NV.visible = b; const m = nen.material; m.alphaMap = b ? vung : null; m.transparent = b; m.needsUpdate = true; rong.material.color.set(b ? '#5d6b54' : '#e4e8e1'); cayM.forEach(c => c.count = b ? D.cayTrong : D.cay.length / 3); $('#vt').setAttribute('aria-pressed', b); $('#ng').hidden = !b; ve() }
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
const san = new Khoi, vuon = new Khoi;
LO.forEach((l, i) => { l.tam = tam(l.p); l.s = tt(l.ma); san.mat(l.p, .25, mauc(MAU[l.l]), i); vuon.mat(l.p, .29, mauc(/^(BT|SL)/.test(l.l) ? '#93b878' : '#cfc7b8'), i) });
const mVC = new THREE.MeshLambertMaterial({ vertexColors: true }), mSan = san.luoi(mVC), mVuon = vuon.luoi(mVC), NHA = dungNha(Khoi, LO, nhe, l => l.s && mauc(ST[l.s][1]));
mSan.castShadow = mVuon.castShadow = false; sc.add(mSan); nhom3.add(mVuon, ...NHA);
{ const v = []; for (const l of LO) l.p.forEach((a, i) => { const b = l.p[(i + 1) % l.p.length]; v.push(a[0], .32, a[1], b[0], .32, b[1]) }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); sc.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffffff' }))) }
// mã căn in trên mái (3D) hoặc trên lô (2D)
function chuLo(dt2) { const C = 16, R = Math.ceil(LO.length / C), cw = 128, ch = 64, c = document.createElement('canvas'); c.width = C * cw; c.height = R * ch; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; const P = [], U = [];
  LO.forEach((l, i) => { const x = i % C * cw, y = (i / C | 0) * ch, cx = x + cw / 2; const t = l.ma; g.fillStyle = dt2 ? '#1f2329' : '#fff'; g.strokeStyle = dt2 ? 'rgba(255,255,255,.75)' : 'rgba(0,0,0,.6)'; g.lineWidth = 5; g.lineJoin = 'round'; g.font = `700 ${dt2 ? 30 : 34}px "Be Vietnam Pro",sans-serif`; const yy = y + (dt2 ? 21 : 33); g.strokeText(t, cx, yy, cw - 8); g.fillText(t, cx, yy, cw - 8); if (dt2) { g.font = '600 22px "Be Vietnam Pro",sans-serif'; g.lineWidth = 4; g.strokeText(so(l.dt) + ' m²', cx, y + 49, cw - 8); g.fillText(so(l.dt) + ' m²', cx, y + 49, cw - 8) }
    let a = Math.atan2(l.f[1], l.f[0]); if (Math.cos(a) < 0) a += Math.PI; const w = l.mt < 7.2 ? 9.6 : 12, h = Math.min(w / 2, l.mt * .88), W = h * 2, co = Math.cos(a), si = Math.sin(a), Y = dt2 ? .6 : 14.6;
    const q = (dx, dy) => [l.tam[0] + dx * co - dy * si, Y, l.tam[1] + dx * si + dy * co], A = q(-W / 2, -h / 2), B = q(W / 2, -h / 2), CC = q(W / 2, h / 2), DD = q(-W / 2, h / 2), u0 = x / c.width, u1 = (x + cw) / c.width, v1 = 1 - y / c.height, v0 = 1 - (y + ch) / c.height;
    P.push(...A, ...DD, ...B, ...B, ...DD, ...CC); U.push(u0, v1, u0, v0, u1, v1, u1, v1, u0, v0, u1, v0) });
  const g3 = new THREE.BufferGeometry(); g3.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g3.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.Mesh(g3, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })) }
let chu3, chu2; document.fonts.load('700 30px "Be Vietnam Pro"').catch(() => {}).then(() => { chu3 = chuLo(false); chu2 = chuLo(true); nhom3.add(chu3); nhom2.add(chu2); ve() });
if (coQuy) { const k = new Khoi; LO.forEach((l, i) => l.s && k.mat(l.p, .45, mauc(ST[l.s][1]), i)); const m = k.luoi(mVC); m.castShadow = false; nhom2.add(m) }
nhom2.visible = false;

/* 3 tòa tháp */
const TOA = {}; const VT = { G1: ['#f4f1ea', '#c9b48c', '#5b7c92'], G2: ['#f7f4ee', '#c2a878', '#4f7389'], G3: ['#efe9dd', '#b79b6b', '#587587'] };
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
const maCan = (t, f, u) => `${t.id}-${tang2(f)}${u.ma}`;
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
for (const k of ['Hoàng Lan', 'Mộc Lan', 'Thạch Thảo']) { const L = LO.filter(l => l.k === k), c = L.reduce((a, l) => [a[0] + l.tam[0] / L.length, a[1] + l.tam[1] / L.length], [0, 0]); const g = L.reduce((m, l) => Math.hypot(l.tam[0] - c[0], l.tam[1] - c[1]) < Math.hypot(m.tam[0] - c[0], m.tam[1] - c[1]) ? l : m); nhan('nk', k, g.tam[0], 22, g.tam[1], 9999, 330, () => { tab('thap'); $('#fK').value = k; loc(); bay(g.tam, 300) }) }
for (const [n, x, y] of D.nhan) nhan('ni', n, x, 6, y, 900, 0);
for (const [n, x, y] of D.duong) nhan('nd', n, x, 1, y, /Đại lộ|Đường/.test(n) ? 1100 : 430, 0);
const tmp = new THREE.Vector3;
// mã căn, diện tích nằm ngoài mép tòa, có đường gióng vào căn (assets/nhan-ngoai.js)
const NN = NhanNgoai.tao(view, { boQua: '#nhan', chon: ma => { const k = Object.keys(TOA).find(k => TOA[k].f); if (k) chonCan(k, TOA[k].f, ma) } });
function xepNhanCan() { const k = Object.keys(TOA).find(k => TOA[k].f), T = k && TOA[k]; if (!T) return NN.dat('', null); const t = T.t, f = T.f, b = boTang(t, f), w = view.clientWidth, h = view.clientHeight, y = (kieu === '2d' ? 0 : yTang(f)) + 1.1;
  NN.dat([k, f, chon].join('|'), b.can.map(u => { const m = maCan(t, f, u), s = tt(m); return { ma: u.ma, ten: u.ma, phu: u.tt ? so(u.tt) + ' m²' : '', tt: s && ST[s] ? s : '', on: m === chon, uu: m === chon ? 9 : s === 'con' ? 5 : s ? 3 : 1, p: u.p } }), t.loi);
  NN.xep(p => { tmp.set(p[0], y, p[1]).project(cam); return [(tmp.x + 1) / 2 * w, (1 - tmp.y) / 2 * h] }) }
function datNhan() { const ds = []; const w = view.clientWidth, h = view.clientHeight, d = cam.position.distanceTo(ctl.target) * (w < 600 ? 1.5 : 1); for (const n of NH) { tmp.copy(n.p).project(cam); const ok = d < n.xa * (w < 600 ? 1.5 : 1) && d > n.gan && tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1; let hien = ok; if (ok) { const x = (tmp.x + 1) / 2 * w, y = (1 - tmp.y) / 2 * h; n.w ||= n.e.offsetWidth || 60; n.h ||= n.e.offsetHeight || 20; if (n.e.className !== 'nt' && ds.some(b => Math.abs(b[0] - x) < (b[2] + n.w) / 2 + 3 && Math.abs(b[1] - y) < (b[3] + n.h) / 2 + 2)) hien = false; else { ds.push([x, y, n.w, n.h]); n.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)` } } n.e.style.display = hien ? '' : 'none' }
  if (chu3) { const kc = cam.position.distanceTo(ctl.target); chu3.visible = kc < 430 && (kc > 120 || ctl.getPolarAngle() < .72); chu2.visible = cam.position.distanceTo(ctl.target) < 620 } }

/* ---------- vẽ theo nhu cầu ---------- */
var can = 1, bong = 1, di = null, kieu = '3d'; function ve() { can = 1 }
function co() { const w = view.clientWidth, h = view.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); ve() } addEventListener('resize', co);
ctl.addEventListener('change', ve); ctl.addEventListener('start', () => di = null);
function bay(c, xa, y = 0, huong) { const t1 = new THREE.Vector3(c[0], y, c[1]), v = huong || cam.position.clone().sub(ctl.target).normalize(); if (kieu === '2d') v.set(0, 1, .0001); else if (!huong) { v.y = Math.max(v.y, .62); v.normalize() } di = { a: cam.position.clone(), b: t1.clone().addScaledVector(v, xa), t0: ctl.target.clone(), t1, s: performance.now() }; ve() }
const GOC = new THREE.Vector3(.1, .74, .86).normalize();
function toan() { const a = cam.aspect, r = a < 1.15 ? 930 : kieu === '2d' ? 1110 : 1130; bay(a < 1.15 ? [-20, 0] : kieu === '2d' ? [45, 10] : [35, 10], Math.min(1990, Math.max(930, r / (.6887 * a))), 0, kieu === '2d' ? null : GOC.clone()) }
(function vong(t) { requestAnimationFrame(vong); if (di) { const k = Math.min(1, (performance.now() - di.s) / 750), e = 1 - (1 - k) ** 3; cam.position.lerpVectors(di.a, di.b, e); ctl.target.lerpVectors(di.t0, di.t1, e); if (k === 1) di = null; can = 1 }
  ctl.update(); ctl.target.x = Math.min(600, Math.max(-560, ctl.target.x)); ctl.target.z = Math.min(380, Math.max(-320, ctl.target.z));
  if (can) { can = 0; sun.shadow.needsUpdate = !!bong; ren.render(sc, cam); datNhan(); xepNhanCan() } })();
function doi(m) { kieu = m; document.querySelectorAll('#che [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); const h = m === '2d'; nhom3.visible = !h; nhom2.visible = h; for (const k in TOA) { TOA[k].g.scale.y = h ? .01 : 1; TOA[k].nh.p.y = h ? 4 : TOA[k].cao + 14 } ctl.enableRotate = !h; ctl.mouseButtons.LEFT = h ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; ctl.touches.ONE = h ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; ctl.screenSpacePanning = h; toan() }
document.querySelectorAll('#che [data-m]').forEach(b => b.onclick = () => doi(b.dataset.m));
$('#zfit').onclick = () => { dong(); toan() }; const thu = k => { const v = cam.position.clone().sub(ctl.target), l = Math.min(1990, Math.max(22, v.length() * k)); di = { a: cam.position.clone(), b: ctl.target.clone().add(v.setLength(l)), t0: ctl.target.clone(), t1: ctl.target.clone(), s: performance.now() - 300 }; ve() }; $('#zin').onclick = () => thu(.62); $('#zout').onclick = () => thu(1.6);

/* ---------- mẫu nhà: diện tích từng sàn (m²) theo mặt bằng mẫu của chủ đầu tư ---------- */
const MAUNHA = {
  BT03: { ten: 'Đơn lập 03', dat: '306,8 – 397,3', xd: 132.3, kt: '8,57 × 15,37 m', san: [131.7, 133.6, 132.6, 120.7], tong: 518.6, ph: ['Phòng xem phim, hầm rượu, phòng giải trí, kho', 'Sảnh, hiên, phòng khách, phòng ăn, bếp khô, bếp ướt, phòng giúp việc, khu giặt', 'Phòng ngủ master, phòng ngủ 2 và 3, ban công', 'Phòng ngủ 4, sinh hoạt chung, phòng làm việc, hiên, ban công'] },
  SL01: { ten: 'Song lập 01', dat: '155,4 – 164', xd: 81.2, kt: '7,42 × 10,57 m', san: [80, 82.3, 81.3, 75.8], tong: 319.4, ph: ['Phòng xem phim, hầm rượu, phòng giải trí, kho', 'Sảnh, phòng khách, bếp và ăn, phòng giúp việc, phòng giặt', 'Phòng ngủ master, phòng ngủ 1', 'Phòng ngủ 3 và 4, ban công góc'] },
  SL02: { ten: 'Song lập 02', dat: '150 – 190', xd: 83.4, kt: '4,92 × 15,17 m', san: [82.2, 85, 87.4, 87.4], tong: 342, ph: ['Hầm rượu, phòng giải trí, phòng xem phim, kho', 'Phòng khách, phòng ăn, bếp, phòng giặt', 'Phòng ngủ master, phòng ngủ 2', 'Phòng ngủ 3 và 4, sinh hoạt chung'] },
  SL03: { ten: 'Song lập 03', dat: '180 – 205,3', xd: 89.9, kt: '5,62 × 15,17 m', san: [88.7, 91.5, 93.9, 93.9], tong: 367.9, ph: ['Hầm rượu, phòng giải trí, phòng xem phim, kho', 'Phòng khách, phòng ăn, bếp, phòng giặt', 'Phòng ngủ master, phòng ngủ 2', 'Phòng ngủ 3 và 4, sinh hoạt chung'] },
  LK01: { ten: 'Liền kề 01B', dat: '93,5', xd: 69.3, kt: '5,27 × 12,17 m', san: [48.7, 70.1, 71.5, 72.5], tong: 262.8, chi: 93.5, ph: ['Phòng giải trí, kho', 'Gara, sảnh chính, bếp và ăn', 'Phòng khách, phòng ngủ 1', 'Phòng ngủ 2, 3 và 4'] },
  SH1: { ten: 'Shophouse 01C', dat: '119,9', xd: 95.7, kt: '5,27 × 16,97 m', san: [65.9, 96.5, 97.1, 99], tong: 358.5, chi: 119.9, ph: ['Phòng xem phim, hầm rượu, kho', 'Không gian kinh doanh, sảnh riêng, kho', 'Phòng khách, phòng ăn, bếp, phòng giặt', 'Phòng ngủ chính, phòng ngủ 2 và 3, kho'] } };
const TSAN = ['Tầng hầm', 'Tầng 1', 'Tầng 2', 'Tầng 3'];
const mauCua = l => { const m = MAUNHA[l.l]; return m && (!m.chi || Math.abs(m.chi - l.dt) < .06) ? m : null };
const bangSan = m => `<table class="sn"><thead><tr><th>Sàn</th><th>Công năng</th><th>m²</th></tr></thead><tbody>${TSAN.map((t, i) => `<tr><td>${t}</td><td>${m.ph[i]}</td><td>${so(m.san[i])}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="2">Tổng diện tích sàn</td><td>${so(m.tong)}</td></tr></tfoot></table>`;

/* ---------- chọn căn ---------- */
let chon = null, vet = null;
let ghim = null; const gG = new THREE.ConeGeometry(2.2, 5.5, 20); gG.rotateX(Math.PI); function cam3(l) { if (ghim) { sc.remove(ghim); ghim = null } if (l && kieu === '3d') { ghim = new THREE.Mesh(gG, new THREE.MeshLambertMaterial({ color: '#e31b23', emissive: '#7a0a10' })); ghim.position.set(l.m[0], 17.6, l.m[1]); sc.add(ghim) } }
function danh(p, y0, y1) { cam3(null); if (vet) { sc.remove(vet); vet.geometry.dispose(); vet = null } if (!p) return ve(); const k = new Khoi, q = lon(p, 1.02); k.tuong(q, y0, y1, mauc('#e31b23'), 0); k.mat(q, y1, mauc('#e31b23'), 0); vet = k.luoi(new THREE.MeshBasicMaterial({ color: '#e31b23', transparent: true, opacity: .5, depthWrite: false })); vet.castShadow = false; vet.renderOrder = 3; sc.add(vet); ve() }
const anhCan = (id, f, ma) => `mb/${id}${id === 'G3' ? (f <= 34 ? '-thap' : '-cao') : ''}-${ma}.webp`;
function xemAnh(src, ten) { const z = $('#phong'); z.querySelector('img').src = innerWidth < 620 && /^mb\/(G[12]|mau)/.test(src) ? src.replace('.webp', src.includes('/mau-') ? '-d.webp' : '-n.webp') : src; z.querySelector('img').alt = ten; z.querySelector('b').textContent = ten; z.querySelector('a').href = src; z.hidden = false; z.querySelector('button').focus() }
function the(ten, phu, ma, hang, anh) { const q = quy[ma], s = q && ST[q.tt]; const c = $('#card'); c.innerHTML = `<div class="hd"><div><h2>${esc(ten)}</h2><div>${esc(phu)}</div></div><button class="x" type="button" aria-label="Đóng">×</button></div><div class="bd">${s ? `<span class="bg ${q.tt}" style="--c:${s[1]}">${s[0]}</span>` : ''}<dl>${hang.filter(h => h[1]).map(h => `<dt>${esc(h[0])}</dt><dd>${esc(h[1])}</dd>`).join('')}${q && q.tt !== 'ban' ? `<dt>Giá</dt><dd>${esc(gia(q.gia) || 'Liên hệ')}</dd>` : ''}</dl>${anh ? `<button type="button" class="mbc" aria-label="Phóng to mặt bằng căn ${esc(ma)}"><img src="${/^mb\/(G[12]|mau)/.test(anh) ? anh.replace('.webp', '-n.webp') : anh}" alt="Mặt bằng căn ${esc(ma)}"><span>Bấm để phóng to</span></button>` : ''}${q && q.ghi_chu ? `<p class="mo">${esc(q.ghi_chu)}</p>` : ''}<div class="nut"><button class="bt" type="button" id="cp">Sao chép link căn</button></div></div>`; c.style.display = 'block'; c.scrollTop = 0; c.querySelector('.x').onclick = dong; const im = c.querySelector('.mbc'); if (im) { im.onclick = () => xemAnh(anh, 'Mặt bằng căn ' + ma); im.querySelector('img').onerror = () => im.remove() }
  $('#cp').onclick = async e => { const u = location.origin + location.pathname + '?can=' + encodeURIComponent(ma); try { await navigator.clipboard.writeText(u); e.target.textContent = 'Đã sao chép' } catch (_) { prompt('Link căn', u) } }; history.replaceState(null, '', '?can=' + encodeURIComponent(ma)) }
function dong() { $('#card').style.display = 'none'; chon = null; danh(); history.replaceState(null, '', location.pathname); document.querySelectorAll('.row.on,#mb .on').forEach(e => e.classList.remove('on')) }
const matTienLo = l => { const f = l.f, s = l.m[4] ? 1 : -1; const xa = nhe ? 62 : 58, v = new THREE.Vector3(f[0] - f[1] * s * .42, .52, f[1] + f[0] * s * .42).normalize(), h = Math.hypot(v.x, v.z), le = innerWidth > 820 ? -171 * 2 * xa * Math.tan(cam.fov * Math.PI / 360) / view.clientHeight : 0; /* chừa chỗ cho thẻ căn bên trái */ bay([l.m[0] + f[0] * l.m[3] * .4 + v.z / h * le, l.m[1] + f[1] * l.m[3] * .4 - v.x / h * le], xa, 5, v) };
function chonLo(i, b) { const l = LO[i], k = l.l.slice(0, 2); chon = l.ma; danh(l.p, .3, kieu === '2d' ? .8 : .42); cam3(l); const mn = mauCua(l); the(l.ma, LOAI[k] + ' ' + l.l + ' · ' + l.k, l.ma, [['Diện tích đất', so(l.dt) + ' m²'], ['Mặt tiền', '~' + so(l.mt) + ' m'], ['Hướng', l.h], ['Mặt đường', l.d], ['Số tầng', '3,5 tầng'], ['MĐ xây dựng', k === 'LK' || k === 'SH' ? k === 'LK' ? '75 – 80%' : '60 – 80%' : k === 'BT' ? '30 – 40%' : '40 – 50%'], ...(mn ? [['Mẫu nhà', mn.ten], ['DT xây dựng', so(mn.xd) + ' m²'], ['Kích thước nhà', mn.kt], ['Tổng DT sàn', so(mn.tong) + ' m²']] : [])], mn && `mb/mau-${l.l}.webp`); { const nut = $('#card .nut'); nut.insertAdjacentHTML('afterbegin', '<button class="bt" type="button" id="mt">Xem mặt tiền</button>'); $('#mt').onclick = () => { if (kieu === '2d') { doi('3d'); cam3(l) } if (innerWidth < 820) $('#card').scrollTop = 0; matTienLo(l) }; (($('#card .mbc')) || nut).insertAdjacentHTML('beforebegin', mn ? bangSan(mn) + '<p class="mo">Diện tích từng sàn theo mẫu nhà của chủ đầu tư; số chính thức theo hợp đồng và sổ.</p>' : `<p class="mo">Mẫu ${esc(l.l)}${MAUNHA[l.l] ? ' diện tích ' + so(l.dt) + ' m²' : ''} chưa có mặt bằng từng sàn công bố.</p>`) } if (l.ma === 'TT1-09') $('#card .bd').insertAdjacentHTML('beforeend', '<p class="mo">Mặt bằng gốc in trùng số 08 ở lô này; đánh số 09 theo thứ tự.</p>'); if (b) kieu === '2d' ? bay(l.tam, 260) : matTienLo(l); document.querySelectorAll('.row').forEach(r => r.classList.toggle('on', +r.dataset.i === i)) }
function chonCan(id, f, ma, b) { const T = TOA[id], t = T.t, u = boTang(t, f).can.find(x => x.ma === ma); if (!u) return; moToa(id, f, false); chon = maCan(t, f, u); const y = kieu === '2d' ? 0 : yTang(f); danh(u.p, kieu === '2d' ? 1.3 : y + .1, kieu === '2d' ? 1.6 : y + HT);
  the(chon, `${TEN[u.pn]} · tòa ${id} · tầng ${f}`, chon, [['DT tim tường', so(u.tt) + ' m²'], ['DT thông thủy', so(u.tn) + ' m²'], ['Hướng thoáng', u.h], ['Căn số', u.ma], ['Sở hữu', id === 'G3' && f <= 34 ? '50 năm (căn đa năng)' : 'Lâu dài']], anhCan(id, f, u.ma)); document.querySelectorAll('#mb polygon').forEach(p => p.classList.toggle('on', p.dataset.u === ma)); if (b) bay(tam(u.p), kieu === '2d' ? 170 : 150, y) }
const ray = new THREE.Raycaster, ch = new THREE.Vector2; let xu = null;
cv.addEventListener('pointerdown', e => xu = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null);
cv.addEventListener('pointerup', e => { if (!xu || Math.hypot(e.clientX - xu[0], e.clientY - xu[1]) > 7 || performance.now() - xu[2] > 600) return; const r = cv.getBoundingClientRect(); ch.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(ch, cam);
  const ds = []; for (const k in TOA) { ds.push(...TOA[k].luoi); if (TOA[k].san) ds.push(TOA[k].san.children[0]) } ds.push(mSan); if (kieu === '3d') ds.push(...NHA);
  for (const h of ray.intersectObjects(ds, false)) { const t = h.object.userData.toa, i = h.object.userData.id[h.faceIndex];
    if (!t) return tab('thap'), chonLo(i);
    const T = TOA[t.id], sn = h.object.userData.tang; if (kieu === '3d' && T.f && !sn && h.point.y > yTang(T.f) + .03) continue;
    if (kieu === '2d') { const f = T.f || 3, u = boTang(t, f).can.find(u => trong(u.p, h.point.x, h.point.z)); tab('cao'); return u ? chonCan(t.id, f, u.ma) : moToa(t.id, f) }
    if (sn) { const u = boTang(t, sn).can[i]; return u && (tab('cao'), chonCan(t.id, sn, u.ma)) }
    const f = Math.min(t.tang, Math.floor((h.point.y - H0) / HT) + 3); tab('cao'); if (h.point.y < H0 || i < 0) return moToa(t.id);
    const g = t.bo[0].can[i], c = tam(g.p), u = boTang(t, f).can.find(u => trong(u.p, c[0], c[1])) || g; return chonCan(t.id, f, u.ma) }
  dong() });

/* ---------- bảng bên ---------- */
function tab(n) { document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === n)); $('#pThap').hidden = n !== 'thap'; $('#pCao').hidden = n !== 'cao'; $('#pTin').hidden = n !== 'tin'; if (n === 'thap') { for (const k in TOA) if (TOA[k].f) chuSan(TOA[k].t, 0); haToa() } if (n === 'cao' && !toa) veCao('G1', 0) }
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { dong(); tab(b.dataset.t); if (b.dataset.t === 'cao') moToa(toa || 'G1') });
const gon = s => s.toUpperCase().replace(/HOÀNG LAN|HOANG LAN/g, 'HL').replace(/MỘC LAN|MOC LAN/g, 'ML').replace(/THẠCH THẢO|THACH THAO/g, 'TT').replace(/SHOPHOUSE/g, 'SH').replace(/CH|[\s.\-–]/g, '');
let dsLo = [];
function loc() { const q = gon($('#q').value), k = $('#fK').value, l = $('#fL').value, h = $('#fH').value, d = $('#fD').value.split('-').map(Number);
  dsLo = LO.map((x, i) => i).filter(i => { const x = LO[i]; return (!q || /^G\d/.test(q) || gon(x.ma).includes(q)) && (!k || x.k === k) && (!l || x.l.startsWith(l)) && (!h || x.h === h) && (d.length < 2 || x.dt >= d[0] && x.dt < d[1]) });
  if (coQuy) dsLo.sort((a, b) => (LO[b].s === 'con') - (LO[a].s === 'con'));
  $('#dem').innerHTML = `<b>${dsLo.length}</b> căn${coQuy ? ` · <b>${dsLo.filter(i => LO[i].s === 'con').length}</b> còn hàng` : ''}`;
  $('#list').innerHTML = dsLo.map(i => { const x = LO[i], s = x.s && ST[x.s]; return `<button class="row" type="button" data-i="${i}"><i class="o" style="--c:${s ? s[1] : MAU[x.l]}"></i><span><b>${esc(x.ma)}</b><small>${esc(LOAI[x.l.slice(0, 2)])} · ${esc(x.h)}</small></span><span class="p">${s && x.s !== 'ban' && gia(quy[x.ma].gia) || so(x.dt) + ' m²'}</span></button>` }).join('') || '<p class="mo" style="padding:0 12px">Không có căn nào khớp bộ lọc.</p>' }
$('#list').onclick = e => { const r = e.target.closest('.row'); if (r) chonLo(+r.dataset.i, true) };
for (const s of ['#fK', '#fL', '#fH', '#fD']) $(s).onchange = loc;
$('#q').oninput = () => { if (!/^G\d/.test(gon($('#q').value))) { if ($('#pThap').hidden) tab('thap'); loc() } };
function tim(v) { const q = gon(v), m = q.match(/^G([123])(\d{2})(\d{2}[AB]?)$/); if (m) { const t = TOA['G' + m[1]].t, f = +m[2], b = boTang(t, f), u = b && b.can.find(u => u.ma === m[3]); if (u) { tab('cao'); chonCan(t.id, f, u.ma, true); return true } return false } if (/^G[123]$/.test(q)) { tab('cao'); moToa(q); return true } const i = LO.findIndex(l => gon(l.ma) === q); if (i >= 0) { tab('thap'); chonLo(i, true); return true } if (dsLo.length && q) { chonLo(dsLo[0], true); return true } return false }
$('#q').onkeydown = e => { if (e.key === 'Enter') { scrollTo(0, 0); if (!tim(e.target.value)) e.target.select(); else e.target.blur() } };
let toa = '', tangXem = 0;
const haToa = () => { const x = Object.keys(TOA).find(k => TOA[k].f); for (const k in TOA) if (!TOA[k].f) TOA[k].kep.constant = x ? H0 + .5 : 9999; ve() };
function moToa(id, f, b = true) { if ($('#pCao').hidden) tab('cao'); for (const k in TOA) if (k !== id && TOA[k].f) chuSan(TOA[k].t, 0); const t = TOA[id].t; if (f !== undefined && f !== TOA[id].f) chuSan(t, f); haToa(); veCao(id, TOA[id].f); if (b) { const y = kieu === '2d' ? 0 : TOA[id].f ? yTang(TOA[id].f) : TOA[id].cao * .48; bay(t.tam, kieu === '2d' ? 200 : TOA[id].f ? 190 : nhe ? 420 : 330, y) } }
function veCao(id, f) { toa = id; tangXem = f; const t = TOA[id].t, b = boTang(t, f || 3), P = b.can.flatMap(u => u.q), x0 = Math.min(...P.map(p => p[0])) - 12, y0 = Math.min(...P.map(p => p[1])) - 12, w = Math.max(...P.map(p => p[0])) - x0 + 12, h = Math.max(...P.map(p => p[1])) - y0 + 12, dsT = []; for (const x of t.bo) for (let i = x.tu; i <= x.den; i++) dsT.push(i);
  const cu = $('#pCao').scrollTop;
  $('#pCao').innerHTML = `<div class="toa">${D.toa.map(x => `<button type="button" data-toa="${x.id}" aria-pressed="${x.id === id}">${x.id}<small>${x.tang} tầng</small></button>`).join('')}</div>
  <div class="tang"><button type="button" data-d="-1" aria-label="Xuống một tầng">−</button><select id="sT" aria-label="Chọn tầng"><option value="0">Cả tòa</option>${dsT.map(i => `<option value="${i}" ${i === f ? 'selected' : ''}>Tầng ${i}</option>`).join('')}</select><input type="range" id="rT" min="3" max="${t.tang}" value="${f || t.tang}" aria-label="Kéo chọn tầng"><button type="button" data-d="1" aria-label="Lên một tầng">+</button></div>
  <svg id="mb" viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="Mặt bằng tầng tòa ${id}">${t.loiq.map(p => `<polygon class="loi" points="${p.map(q => q.join()).join(' ')}"/>`).join('')}${b.can.map(u => { const s = f && tt(maCan(t, f, u)), c = tam(u.q); return `<polygon data-u="${u.ma}" fill="${s ? ST[s][1] : MPN[u.pn]}" points="${u.q.map(q => q.join()).join(' ')}"><title>Căn ${u.ma} · ${so(u.tt)} m²</title></polygon><text x="${c[0]}" y="${c[1]}">${u.ma}</text>` }).join('')}</svg>
  <div class="chu">${[...new Set(b.can.map(u => u.pn))].sort().map(n => `<span><i class="o" style="--c:${MPN[n]}"></i>${TEN[n]}</span>`).join('')}</div>
  <dl class="tt"><dt>${f ? 'Tầng ' + f : 'Tầng ' + b.tu + '–' + b.den}</dt><dd>${b.can.length} căn/sàn</dd><dt>Tổng số căn</dt><dd>${t.so.toLocaleString('vi-VN')}</dd><dt>Thang máy</dt><dd>${esc(t.thang)}</dd></dl><p class="mo">Bấm vào căn trên mặt bằng hoặc trên tòa nhà để xem diện tích, hướng. Cạnh trên của mặt bằng là phía Đông Bắc.</p>`; $('#pCao').scrollTop = cu }
$('#pCao').addEventListener('click', e => { const a = e.target.closest('[data-toa]'), d = e.target.closest('[data-d]'), u = e.target.closest('[data-u]'); if (a) { dong(); moToa(a.dataset.toa, 0) } else if (d) { const m = TOA[toa].t.tang; dong(); moToa(toa, Math.min(m, Math.max(3, (tangXem || (d.dataset.d > 0 ? 2 : m + 1)) + +d.dataset.d))) } else if (u) chonCan(toa, tangXem || 3, u.dataset.u, true) });
$('#pCao').addEventListener('change', e => { if (e.target.id === 'sT' || e.target.id === 'rT') { dong(); moToa(toa, +e.target.value) } });
/* phần thông tin dưới sa bàn: chọn mẫu nhà, phóng ảnh, mở tòa */
const veMau = k => { const m = MAUNHA[k]; $('#chonMau').innerHTML = Object.entries(MAUNHA).map(([x, v]) => `<button type="button" data-k="${x}" aria-pressed="${x === k}">${v.ten}<small>${LO.filter(l => l.l === x && mauCua(l)).length} căn</small></button>`).join('');
  const anhm = innerWidth < 620 ? `mb/mau-${k}-d.webp` : `mb/mau-${k}-n.webp`; $('#ctMau').innerHTML = `<div class="ll"><dl class="tt"><dt>Diện tích lô đất</dt><dd>${m.dat} m²</dd><dt>Diện tích xây dựng</dt><dd>${so(m.xd)} m²</dd><dt>Kích thước nhà</dt><dd>${m.kt}</dd><dt>Tổng diện tích sàn</dt><dd>${so(m.tong)} m²</dd></dl><div class="bangm">${bangSan(m)}</div></div><button type="button" class="mbl" aria-label="Phóng to mặt bằng mẫu ${m.ten}"><img src="${anhm}" loading="lazy" alt="Mặt bằng tầng 1, tầng hầm, tầng 2, tầng 3 mẫu ${m.ten}"></button>`; $('#ctMau .mbl').onclick = () => xemAnh(`mb/mau-${k}.webp`, 'Mặt bằng mẫu ' + m.ten) };
$('#chonMau').onclick = e => { const b = e.target.closest('button'); if (b) veMau(b.dataset.k) }; veMau('BT03');
addEventListener('xem-anh', e => xemAnh(e.detail.src, e.detail.ten));
document.querySelectorAll('[data-xem]').forEach(b => b.onclick = () => xemAnh(b.dataset.xem, b.dataset.ten));
document.querySelectorAll('[data-mo]').forEach(a => a.addEventListener('click', () => { dong(); moToa(a.dataset.mo, 0) }));
$('#mau').innerHTML = Object.entries(MAU).map(([k, c]) => `<span><i class="o" style="--c:${c}"></i>${LOAI[k.slice(0, 2)].replace('Biệt thự ', '').replace(/^./, c => c.toUpperCase())} ${k}</span>`).join('');
co(); ctl.target.set(5, 0, 5); cam.position.copy(GOC).multiplyScalar(1500); loc(); $('#tai').remove(); toan();
const c0 = new URLSearchParams(location.search).get('can'); if (c0) setTimeout(() => tim(c0), 250);
$('#phong').onclick = e => { if (!e.target.closest('a,img')) $('#phong').hidden = true }; addEventListener('keydown', e => { if (e.key === 'Escape') $('#phong').hidden = true });
window.__gb = { NV, doiNen, TOA, LO, doi, moToa, tim, bay, cam, ctl, ren };
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
{ const MA_LO = new Map(LO.map(l => [l.ma, l])); window.SangCan?.ba(cv, cam, () => { const l = chon && MA_LO.get(chon); return !l ? null : vet ? [vet] : [l.p.flatMap(([x, z]) => [[x, .3, z], [x, kieu === '2d' ? .3 : 3, z]])] }) }
