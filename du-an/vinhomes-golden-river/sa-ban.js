// Sa bàn Vinhomes Golden River (Ba Son): 5 tòa Aqua 1–4, Luxury 6 và khu biệt thự The Victoria trên một sa bàn.
// du-lieu.json: lo[] (lô biệt thự), toa[] (bo[]: mỗi bản vẽ tầng gồm fl = các tầng áp dụng, can = từng căn, q = ranh trên ảnh mb/<mb>.webp), nen/ct/cay (cảnh nền). Đơn vị mét, x hướng Đông, y hướng Nam.
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"VT-05":{"tt":"con|check|ban","gia":250000,"ghi_chu":""},"A1-12A.05":{...}}} – gia tính theo triệu. Không đưa tên đại lý.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const so = v => Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const MAU = { DL: '#f0b95a', SLG: '#8fc9a3', SL: '#c9e3c0', GOP: '#b9c6e4' };
const LOAI = { DL: 'Biệt thự đơn lập', SLG: 'Biệt thự song lập góc', SL: 'Biệt thự song lập', GOP: 'Lô lớn / ghép lô' };
const TEN = { 1: '1 phòng ngủ', 2: '2 phòng ngủ', 3: '3 phòng ngủ', 4: '4 phòng ngủ', P: 'Penthouse' }, MPN = { 1: '#f7c98b', 2: '#a9d8ee', 3: '#d5b9e2', 4: '#f5a3a0', P: '#e6cf7a' };
const ST = { con: ['Còn hàng', '#16a34a'], check: ['Check admin', '#eab308'], ban: ['Đã bán', '#9ca3af'] };
const H0 = 11.5, HT = 3.3; // cao độ sàn tầng 2, cao mỗi tầng (theo cao độ ghi trên bản vẽ Luxury 6)
const [D, Q] = await Promise.all([fetch('du-lieu.json?v=1').then(r => r.json()), fetch('quy-hang.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}))]);
const quy = Q.can || {}, coQuy = Object.keys(quy).length > 0;
const gia = v => !v ? '' : v >= 1000 ? (v / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ' : v + ' tr';
const tang2 = f => f === 13 ? '12A' : f === 14 ? '12B' : String(f).padStart(2, '0'), tangChu = f => tang2(f).replace(/^0/, '');

/* ---------- cảnh ---------- */
const view = $('#view'), cv = $('#cv'), nhe = matchMedia('(max-width:820px)').matches;
const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: false });
ren.setPixelRatio(Math.min(devicePixelRatio || 1, nhe ? 1.75 : 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.localClippingEnabled = true;
const sc = new THREE.Scene(); sc.background = new THREE.Color('#dbe8f0'); sc.fog = new THREE.Fog('#dbe8f0', 1500, 3000);
const cam = new THREE.PerspectiveCamera(38, 1, 4, 5500), ctl = new OrbitControls(cam, cv);
Object.assign(ctl, { enableDamping: true, dampingFactor: .12, minDistance: 45, maxDistance: 2000, maxPolarAngle: 1.45, screenSpacePanning: false, zoomToCursor: true });
sc.add(new THREE.HemisphereLight('#ffffff', '#b9c4a8', 1.75));
const sun = new THREE.DirectionalLight('#fff3dd', 2.1); sun.position.set(-230, 430, 300); sun.castShadow = true; sun.shadow.mapSize.set(nhe ? 2048 : 4096, nhe ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -380, right: 380, top: 330, bottom: -330, near: 50, far: 1300 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .6; sc.add(sun);
// nền vẽ từ dữ liệu OpenStreetMap: sông, rạch, công viên, đường, bể bơi (hiện khi tắt vệ tinh)
const NX = [-420, -330, 420, 330], NK = nhe ? 3 : 5;
const nen = (() => { const [a, b, c, d] = NX, e = document.createElement('canvas'); e.width = (c - a) * NK; e.height = (d - b) * NK; const g = e.getContext('2d'), N = D.nen; g.scale(NK, NK); g.translate(-a, -b);
  const ve1 = (p, kin) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (kin) g.closePath() }, to = (p, m) => { ve1(p, true); g.fillStyle = m; g.fill() };
  g.fillStyle = '#e9ebe4'; g.fillRect(a, b, c - a, d - b); g.lineJoin = g.lineCap = 'round';
  to(N.song, '#8fc4da'); to(N.kenh, '#8fc4da'); N.vuon.forEach(p => to(p, '#b9d7a2'));
  for (const [r, p] of N.duong) { ve1(p); g.lineWidth = r + 5; g.strokeStyle = '#d6d8d2'; g.stroke() } for (const [r, p] of N.duong) { ve1(p); g.lineWidth = r; g.strokeStyle = '#9ba0a6'; g.stroke() }
  to(N.dock, '#8fc4da'); D.ct.forEach(o => to(o.p, '#d2d4d8')); N.be.forEach(p => to(p, '#3fb3d6'));
  const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(c - a, d - b), new THREE.MeshLambertMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.set((a + c) / 2, 0, (b + d) / 2); m.receiveShadow = true; sc.add(m); return m })();
const rong = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshLambertMaterial({ color: '#e4e8e1' })); rong.rotation.x = -Math.PI / 2; rong.position.y = -2.4; sc.add(rong);
/* ảnh vệ tinh Esri: D.vt đổi tọa độ sa bàn <-> mét thật quanh gốc (la, lo), căn theo đường, góc lô và bờ hồ trên ảnh */
const NV = new THREE.Group(); sc.add(NV); let veTinh = true;
{ const V = D.vt, R = 6378137, N = Math.PI * R, rad = Math.PI / 180, C = Math.cos(V.la * rad), gx = R * V.lo * rad, gy = R * Math.asinh(Math.tan(V.la * rad)), k0 = 1;
  const qua = (mx, my) => [(mx - gx) * C, (gy - my) * C];
  const ld = new THREE.TextureLoader(); ld.setCrossOrigin('anonymous'); const tx0 = gx - 40 / C, ty0 = gy - 30 / C;
  const o = (z, k) => { const m = 2 * N / 2 ** z; return [m, Math.floor((tx0 - k / C + N) / m), Math.floor((N - ty0 - k * .8 / C) / m), Math.floor((tx0 + k / C + N) / m), Math.floor((N - ty0 + k * .8 / C) / m)] };
  // mỗi lớp: mức phóng, bán kính (m), cao độ; ô đã có lớp nét hơn che kín thì bỏ qua
  const lop = nhe ? [[15, 3000, -1.8], [17, 900, -1.2], [18, 420, -.6]] : [[15, 3000, -1.8], [17, 1000, -1.2], [19, 400, -.3]];
  lop.forEach(([z, k, y], i) => { const [m, a0, b0, a1, b1] = o(z, k), t = lop[i + 1] && o(lop[i + 1][0], lop[i + 1][1]);
    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { if (t && a * m >= t[1] * t[0] && b * m >= t[2] * t[0] && (a + 1) * m <= (t[3] + 1) * t[0] && (b + 1) * m <= (t[4] + 1) * t[0]) continue;
      ld.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${b}/${a}`, T => { T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const x = a * m - N, yy = N - b * m, q = [[x, yy], [x + m, yy], [x + m, yy - m], [x, yy - m]].map(p => qua(...p)), g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap(p => [p[0], y, p[1]]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
        const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: T })); o.receiveShadow = true; NV.add(o); ve() }) } }) }
function doiNen(b) { veTinh = b; NV.visible = b; nen.visible = !b; rong.material.color.set(b ? '#5d6b54' : '#e9ebe4'); $('#vt').setAttribute('aria-pressed', b); $('#ng').textContent = b ? 'Ảnh vệ tinh: Esri, Maxar' : '© OpenStreetMap contributors'; ve() }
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
const san = new Khoi, nha = new Khoi, mai = new Khoi;
LO.forEach((l, i) => {
  const f = l.f, n = [-f[1], f[0]], k = l.l; l.tam = tam(l.p); l.s = tt(l.ma);
  const A = l.p.map(q => q[0] * n[0] + q[1] * n[1]), B = l.p.map(q => q[0] * f[0] + q[1] * f[1]), a0 = Math.min(...A), a1 = Math.max(...A), b0 = Math.min(...B), b1 = Math.max(...B);
  const ben = k === 'DL' || k === 'GOP' ? 2 : k === 'SLG' ? 1.6 : .35, truoc = 4, sau = 1.6;
  let p = l.p; p = cat(p, f, b1 - truoc); p = cat(p, [-f[0], -f[1]], -(b0 + sau)); p = cat(p, n, a1 - ben); p = cat(p, [-n[0], -n[1]], -(a0 + ben));
  san.mat(l.p, .25, mauc(MAU[l.l]), i);
  const c = tam(p), co = p.map(q => [c[0] + (q[0] - c[0]) * .66, c[1] + (q[1] - c[1]) * .66]), h = 13.2, m = mauc(l.s ? ST[l.s][1] : '#7c8794');
  nha.tuong(p, .2, h, TR, i, 3.2, 3.5); mai.tuong(p, h, h + 2.3, m, i, 9, 9, co); mai.mat(co, h + 2.3, m, i);
});
const mVC = new THREE.MeshLambertMaterial({ vertexColors: true }), mSan = san.luoi(mVC), mNha = nha.luoi(new THREE.MeshLambertMaterial({ map: matNha })), mMai = mai.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
mSan.castShadow = false; sc.add(mSan); nhom3.add(mNha, mMai);
{ const v = []; for (const l of LO) l.p.forEach((a, i) => { const b = l.p[(i + 1) % l.p.length]; v.push(a[0], .32, a[1], b[0], .32, b[1]) }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); sc.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffffff' }))) }
// mã căn in trên mái (3D) hoặc trên lô (2D)
function chuLo(dt2) { const C = 16, R = Math.ceil(LO.length / C), cw = 128, ch = 64, c = document.createElement('canvas'); c.width = C * cw; c.height = R * ch; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; const P = [], U = [];
  LO.forEach((l, i) => { const x = i % C * cw, y = (i / C | 0) * ch, cx = x + cw / 2; const t = l.ma.slice(3); g.fillStyle = dt2 ? '#1f2329' : '#fff'; g.strokeStyle = dt2 ? 'rgba(255,255,255,.75)' : 'rgba(0,0,0,.6)'; g.lineWidth = 5; g.lineJoin = 'round'; g.font = `800 ${dt2 ? 42 : 46}px "Be Vietnam Pro",sans-serif`; const yy = y + (dt2 ? 21 : 33); g.strokeText(t, cx, yy, cw - 8); g.fillText(t, cx, yy, cw - 8); if (dt2) { g.font = '600 22px "Be Vietnam Pro",sans-serif'; g.lineWidth = 4; g.strokeText(so(l.dt) + ' m²', cx, y + 49, cw - 8); g.fillText(so(l.dt) + ' m²', cx, y + 49, cw - 8) }
    let a = Math.atan2(l.f[1], l.f[0]); if (Math.cos(a) < 0) a += Math.PI; const w = 15, h = Math.min(w / 2, l.mt * .8), W = h * 2, co = Math.cos(a), si = Math.sin(a), Y = dt2 ? .6 : 16.4;
    const q = (dx, dy) => [l.tam[0] + dx * co - dy * si, Y, l.tam[1] + dx * si + dy * co], A = q(-W / 2, -h / 2), B = q(W / 2, -h / 2), CC = q(W / 2, h / 2), DD = q(-W / 2, h / 2), u0 = x / c.width, u1 = (x + cw) / c.width, v1 = 1 - y / c.height, v0 = 1 - (y + ch) / c.height;
    P.push(...A, ...DD, ...B, ...B, ...DD, ...CC); U.push(u0, v1, u0, v0, u1, v1, u1, v1, u0, v0, u1, v0) });
  const g3 = new THREE.BufferGeometry(); g3.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g3.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.Mesh(g3, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })) }
let chu3, chu2; document.fonts.load('700 30px "Be Vietnam Pro"').catch(() => {}).then(() => { chu3 = chuLo(false); chu2 = chuLo(true); nhom3.add(chu3); nhom2.add(chu2); ve() });
if (coQuy) { const k = new Khoi; LO.forEach((l, i) => l.s && k.mat(l.p, .45, mauc(ST[l.s][1]), i)); const m = k.luoi(mVC); m.castShadow = false; nhom2.add(m) }
nhom2.visible = false;

/* 5 tòa tháp */
const TOA = {}; const VK = { L6: ['#eef1f2', '#9aa7b0', '#4d7388'] }, VA = ['#f1efe9', '#b9b0a0', '#5a8296'];
const kinhDe = vai(128, 128, g => { g.fillStyle = '#cdb98f'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#3f5a6b'; g.fillRect(8, 14, 112, 96); g.fillStyle = '#cdb98f'; g.fillRect(62, 14, 4, 96); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(8, 14, 112, 20) });
for (const t of D.toa) {
  const cao = H0 + (t.tang - 1) * HT, kep = new THREE.Plane(new THREE.Vector3(0, -1, 0), 9999), [a, b, c] = VK[t.id] || VA, g = new THREE.Group();
  const than = new Khoi, dinh = new Khoi, de = new Khoi, can = t.bo[0].can;
  can.forEach((u, i) => { than.tuong(u.p, H0, cao, TR, i); dinh.mat(u.p, cao, mauc('#b9bcc0'), i) });
  t.loi.forEach(p => { than.tuong(p, H0, cao, TR, -1, 999, HT); dinh.mat(p, cao + .05, mauc('#a9adb2'), -1) });
  de.tuong(t.bao, 0, H0, TR, -1, 5, 5);
  const ch = t.bao.map(q => { const k = t.tam; return [k[0] + (q[0] - k[0]) * 1.012, k[1] + (q[1] - k[1]) * 1.012] });
  dinh.tuong(ch, H0 - .7, H0 + .4, mauc('#c9b48c'), -1); dinh.mat(ch, H0 + .4, mauc('#c9b48c'), -1);
  t.loi.forEach(p => { if (Math.abs(dt(p)) < 100) return; dinh.tuong(p, cao, cao + 4, mauc('#e7e2d6'), -1); dinh.mat(p, cao + 4, mauc('#c9c5bb'), -1) });
  const M = than.luoi(new THREE.MeshLambertMaterial({ map: matTien(a, b, c), clippingPlanes: [kep] })), N = dinh.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: [kep] })), P = de.luoi(new THREE.MeshLambertMaterial({ map: kinhDe }));
  for (const m of [M, N, P]) { m.userData.toa = t; g.add(m) } sc.add(g);
  TOA[t.id] = { t, g, kep, cao, luoi: [M, N, P], san: null, f: 0 };
}
const boTang = (t, f) => t.bo.find(b => b.fl.includes(f)), yTang = f => H0 + (f - 2) * HT, dsTang = t => t.bo.flatMap(b => b.fl).sort((a, b) => a - b), ganTang = (t, f) => dsTang(t).reduce((a, b) => Math.abs(b - f) < Math.abs(a - f) ? b : a);
const maCan = (t, f, u) => `${t.id}-${tang2(f)}.${u.ma}`;
function chuSan(t, f) { // sàn tầng đang xem: từng căn tô theo số phòng ngủ
  const T = TOA[t.id]; if (T.san) { T.g.remove(T.san); T.san.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.() }); T.san = null } T.f = f;
  T.kep.constant = f ? yTang(f) + .02 : 9999; if (!f) return ve();
  const G = new THREE.Group(), k = new Khoi, y = yTang(f), bo = boTang(t, f);
  t.loi.forEach(p => k.mat(p, y + .15, mauc('#d9dce0'), -1)); bo.can.forEach((u, i) => { const s = tt(maCan(t, f, u)), m = mauc(s ? ST[s][1] : MPN[u.pn]); k.mat(u.p, y + .3, m, i); k.tuong(u.p, y, y + 1.1, mauc('#ffffff'), i) });
  const S = k.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); S.userData.toa = t; S.userData.tang = f; G.add(S);
  bo.can.forEach(u => { const c = tam(u.p), tx = vai(96, 48, g => { g.font = u.ma.length > 2 ? '800 27px' + ' "Be Vietnam Pro",sans-serif' : '800 34px "Be Vietnam Pro",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1f2329'; g.fillText(u.ma, 48, 25) }), r = 6.6, m = new THREE.Mesh(new THREE.PlaneGeometry(r, r / 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, .813); m.position.set(c[0], y + 1.5, c[1]); G.add(m) });
  T.san = G; T.g.add(G); ve() }
if (coQuy) for (const t of D.toa) { const k = new Khoi; for (const b of t.bo) for (const f of b.fl) for (const u of b.can) { const s = tt(maCan(t, f, u)); if (s) k.tuong(lon(u.p, 1.015), yTang(f) + .1, yTang(f) + HT - .1, mauc(ST[s][1]), 0) } if (k.id.length) { const m = k.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: [TOA[t.id].kep] })); m.castShadow = false; TOA[t.id].g.add(m) } }
function lon(p, k) { const c = tam(p); return p.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]) }

/* công trình, hồ, cây */
{ const k = new Khoi; D.ct.forEach(o => { if (!o.ga) k.tuong(o.p, 0, o.c, TR, -1, 5, 4) }); const m = k.luoi(new THREE.MeshLambertMaterial({ map: matNha })); const r = new Khoi; D.ct.forEach(o => { const m = mauc(o.ga ? '#eef1f3' : '#c9ccd0'); r.mat(o.p, o.c, m, -1); if (o.ga) r.tuong(o.p, o.c - 3, o.c, mauc('#cfd5da'), -1) }); nhom3.add(m, r.luoi(mVC)) }
{ const k = new Khoi; D.nen.be.forEach(p => k.mat(p, .12, mauc('#3fb3d6'), -1)); const m = k.luoi(new THREE.MeshPhongMaterial({ color: '#3fb3d6', shininess: 90, specular: '#9fd4e6' })); m.castShadow = false; sc.add(m) }
{ const n = D.cay.length / 3, g = new THREE.IcosahedronGeometry(2.6, 1); g.scale(1, 1.15, 1); g.translate(0, 4.2, 0); const th = new THREE.CylinderGeometry(.25, .35, 2.6, 5); th.translate(0, 1.3, 0);
  const L = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), n), K = new THREE.InstancedMesh(th, new THREE.MeshLambertMaterial({ color: '#7a5c42' }), n), o = new THREE.Object3D, xanh = ['#5f9a4b', '#6fa957', '#4f8a45', '#83b565'].map(mauc);
  for (let i = 0; i < n; i++) { const s = D.cay[i * 3 + 2]; o.position.set(D.cay[i * 3], 0, D.cay[i * 3 + 1]); o.rotation.y = i * 1.7; o.scale.setScalar(s); o.updateMatrix(); L.setMatrixAt(i, o.matrix); K.setMatrixAt(i, o.matrix); L.setColorAt(i, xanh[i % 4]) } L.castShadow = true; nhom3.add(L, K); doiNen(true) }
sun.shadow.autoUpdate = true;

/* ---------- nhãn ---------- */
const NH = []; const nhan = (cls, txt, x, y, z, xa, gan, fn) => { const e = document.createElement(fn ? 'button' : 'span'); if (fn) { e.type = 'button'; e.onclick = fn } e.className = cls; e.textContent = txt; $('#nhan').append(e); NH.push({ e, p: new THREE.Vector3(x, y, z), xa, gan }) ; return NH.at(-1) };
for (const t of D.toa) { TOA[t.id].nh = nhan('nt', nhe ? t.id : t.ten, t.tam[0], TOA[t.id].cao + 14, t.tam[1], 9999, 0, () => moToa(t.id)) }
{ const c = [-125, 150]; nhan('nk', 'The Victoria', c[0], 24, c[1], 9999, 260, () => { tab('thap'); bay(c, 300) }) }
for (const [n, x, y, z] of D.nhan) nhan('ni', n, x, z, y, 900, 0);
for (const [n, x, y] of D.duong) nhan('nd', n, x, 1, y, /Nguyễn/.test(n) ? 1100 : 500, 0);
const tmp = new THREE.Vector3;
function datNhan() { const ds = []; const w = view.clientWidth, h = view.clientHeight, d = cam.position.distanceTo(ctl.target) * (w < 600 ? 1.5 : 1); for (const n of NH) { tmp.copy(n.p).project(cam); const ok = d < n.xa * (w < 600 ? 1.5 : 1) && d > n.gan && tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1; let hien = ok; if (ok) { const x = (tmp.x + 1) / 2 * w, y = (1 - tmp.y) / 2 * h; n.w ||= n.e.offsetWidth || 60; n.h ||= n.e.offsetHeight || 20; if (n.e.className !== 'nt' && ds.some(b => Math.abs(b[0] - x) < (b[2] + n.w) / 2 + 3 && Math.abs(b[1] - y) < (b[3] + n.h) / 2 + 2)) hien = false; else { ds.push([x, y, n.w, n.h]); n.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)` } } n.e.style.display = hien ? '' : 'none' }
  if (chu3) { const v = cam.position.distanceTo(ctl.target) < 520; chu3.visible = v; chu2.visible = cam.position.distanceTo(ctl.target) < 900 } }

/* ---------- vẽ theo nhu cầu ---------- */
var can = 1, bong = 1, di = null, kieu = '3d'; function ve() { can = 1 }
function co() { const w = view.clientWidth, h = view.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); ve() } addEventListener('resize', co);
ctl.addEventListener('change', ve); ctl.addEventListener('start', () => di = null);
function bay(c, xa, y = 0, huong) { const t1 = new THREE.Vector3(c[0], y, c[1]), v = huong || cam.position.clone().sub(ctl.target).normalize(); if (kieu === '2d') v.set(0, 1, .0001); else if (!huong) { v.y = Math.max(v.y, .62); v.normalize() } di = { a: cam.position.clone(), b: t1.clone().addScaledVector(v, xa), t0: ctl.target.clone(), t1, s: performance.now() }; ve() }
const GOC = new THREE.Vector3(.62, .62, .62).normalize();
function toan() { const a = cam.aspect, h2 = kieu === '2d'; bay(h2 ? [-35, 45] : [-30, 35], Math.min(1500, Math.max(h2 ? 620 : 640, (h2 ? 500 : 560) / (.6887 * a))), h2 ? 0 : 35, h2 ? null : GOC.clone()) }
(function vong(t) { requestAnimationFrame(vong); if (di) { const k = Math.min(1, (performance.now() - di.s) / 750), e = 1 - (1 - k) ** 3; cam.position.lerpVectors(di.a, di.b, e); ctl.target.lerpVectors(di.t0, di.t1, e); if (k === 1) di = null; can = 1 }
  ctl.update(); ctl.target.x = Math.min(330, Math.max(-380, ctl.target.x)); ctl.target.z = Math.min(330, Math.max(-300, ctl.target.z));
  if (can) { can = 0; sun.shadow.needsUpdate = !!bong; ren.render(sc, cam); datNhan() } })();
function doi(m) { kieu = m; document.querySelectorAll('#che [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); const h = m === '2d'; nhom3.visible = !h; nhom2.visible = h; for (const k in TOA) { TOA[k].g.scale.y = h ? .01 : 1; TOA[k].nh.p.y = h ? 4 : TOA[k].cao + 14 } ctl.enableRotate = !h; ctl.mouseButtons.LEFT = h ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; ctl.touches.ONE = h ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; ctl.screenSpacePanning = h; toan() }
document.querySelectorAll('#che [data-m]').forEach(b => b.onclick = () => doi(b.dataset.m));
$('#zfit').onclick = () => { dong(); toan() }; const thu = k => { const v = cam.position.clone().sub(ctl.target), l = Math.min(1990, Math.max(50, v.length() * k)); di = { a: cam.position.clone(), b: ctl.target.clone().add(v.setLength(l)), t0: ctl.target.clone(), t1: ctl.target.clone(), s: performance.now() - 300 }; ve() }; $('#zin').onclick = () => thu(.62); $('#zout').onclick = () => thu(1.6);

/* ---------- chọn căn ---------- */
let chon = null, vet = null;
function danh(p, y0, y1) { if (vet) { sc.remove(vet); vet.geometry.dispose(); vet = null } if (!p) return ve(); const k = new Khoi, q = lon(p, 1.02); k.tuong(q, y0, y1, mauc('#e31b23'), 0); k.mat(q, y1, mauc('#e31b23'), 0); vet = k.luoi(new THREE.MeshBasicMaterial({ color: '#e31b23', transparent: true, opacity: .5, depthWrite: false })); vet.castShadow = false; vet.renderOrder = 3; sc.add(vet); ve() }
const anhBo = b => `mb/${b.mb}.webp?v=1`;
// căn u trên bản vẽ tầng b: phóng vào căn, làm mờ các căn khác
const svgCan = (b, u, r) => { const X = u.q.map(p => p[0]), Y = u.q.map(p => p[1]), k = r ? 40 : 14, x = Math.max(0, Math.min(...X) - k), y = Math.max(0, Math.min(...Y) - k), w = Math.min(b.w, Math.max(...X) + k) - x, h = Math.min(b.h, Math.max(...Y) + k) - y, d = 'M' + u.q.map(q => q.join(' ')).join('L') + 'Z';
  return `<svg class="cc" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="Mặt bằng căn ${u.ma}"><image href="${anhBo(b)}" width="${b.w}" height="${b.h}"/><path fill="#fff" fill-opacity="${r ? .62 : .8}" fill-rule="evenodd" d="M${x} ${y}h${w}v${h}h${-w}Z${d}"/><path d="${d}" fill="none" stroke="#e31b23" stroke-width="3" stroke-linejoin="round"/></svg>` };
function xem(html, ten, src) { const z = $('#phong'); z.querySelector('.hinh').innerHTML = html; z.querySelector('b').textContent = ten; z.querySelector('a').href = src; z.hidden = false; z.querySelector('button').focus() }
function the(ten, phu, ma, hang, anh) { const q = quy[ma], s = q && ST[q.tt]; const c = $('#card'); c.innerHTML = `<div class="hd"><div><h2>${esc(ten)}</h2><div>${esc(phu)}</div></div><button class="x" type="button" aria-label="Đóng">×</button></div><div class="bd">${s ? `<span class="bg ${q.tt}" style="--c:${s[1]}">${s[0]}</span>` : ''}<dl>${hang.filter(h => h[1]).map(h => `<dt>${esc(h[0])}</dt><dd>${esc(h[1])}</dd>`).join('')}${q && q.tt !== 'ban' ? `<dt>Giá</dt><dd>${esc(gia(q.gia) || 'Liên hệ')}</dd>` : ''}</dl>${anh ? `<button type="button" class="mbc" aria-label="Phóng to mặt bằng căn ${esc(ma)}">${svgCan(anh[0], anh[1])}<span>Bấm để phóng to</span></button>` : ''}${q && q.ghi_chu ? `<p class="mo">${esc(q.ghi_chu)}</p>` : ''}<div class="nut"><button class="bt" type="button" id="cp">Sao chép link căn</button></div></div>`; c.style.display = 'block'; c.scrollTop = 0; c.querySelector('.x').onclick = dong; const im = c.querySelector('.mbc'); if (im) im.onclick = () => xem(svgCan(anh[0], anh[1], 1), 'Mặt bằng căn ' + ma, anhBo(anh[0]))
  $('#cp').onclick = async e => { const u = location.origin + location.pathname + '?can=' + encodeURIComponent(ma); try { await navigator.clipboard.writeText(u); e.target.textContent = 'Đã sao chép' } catch (_) { prompt('Link căn', u) } }; history.replaceState(null, '', '?can=' + encodeURIComponent(ma)) }
function dong() { $('#card').style.display = 'none'; chon = null; danh(); history.replaceState(null, '', location.pathname); document.querySelectorAll('.row.on,#mb .on').forEach(e => e.classList.remove('on')) }
function chonLo(i, b) { const l = LO[i], k = l.l; chon = l.ma; danh(l.p, .3, kieu === '2d' ? .8 : 16); the('Biệt thự ' + l.ma.slice(3), LOAI[k] + ' · The Victoria', l.ma, [['Diện tích đất', so(l.dt) + ' m²'], ['Kích thước lô', k === 'GOP' ? '' : `khoảng ${so(l.mt)} × 22,5 m`], ['Hướng mặt tiền', l.h], ['Số tầng', k === 'GOP' ? '' : '1 hầm, 1 trệt, 3 lầu'], ['DT xây dựng', { DL: 978, SLG: 798, SL: 546 }[k] ? 'khoảng ' + { DL: 978, SLG: 798, SL: 546 }[k] + ' m²' : ''], ['Sở hữu', 'Lâu dài']]); if (b) bay(l.tam, kieu === '2d' ? 260 : 190); document.querySelectorAll('.row').forEach(r => r.classList.toggle('on', +r.dataset.i === i)) }
function chonCan(id, f, ma, b) { const T = TOA[id], t = T.t, bo = boTang(t, f), u = bo && bo.can.find(x => x.ma === ma); if (!u) return; moToa(id, f, false); chon = maCan(t, f, u); const y = kieu === '2d' ? 0 : yTang(f); danh(u.p, kieu === '2d' ? 1.3 : y + .1, kieu === '2d' ? 1.6 : y + HT);
  const of = /^OFT/.test(u.cu); the(chon, `${of ? 'Officetel ' : ''}${TEN[u.pn]} · ${t.ten} · tầng ${tangChu(f)}`, chon, [['DT tim tường', u.tt ? so(u.tt) + ' m²' : ''], ['DT thông thủy', u.tn ? so(u.tn) + ' m²' : ''], ['Hướng thoáng', u.h], ['Căn số', u.ma], ['Mã cũ', u.pn === 'P' ? '' : u.cu], ['Sở hữu', of ? '50 năm (officetel)' : 'Lâu dài']], [bo, u]); document.querySelectorAll('#mb polygon').forEach(p => p.classList.toggle('on', p.dataset.u === ma)); if (b) bay(tam(u.p), kieu === '2d' ? 150 : 130, y) }
const ray = new THREE.Raycaster, ch = new THREE.Vector2; let xu = null;
cv.addEventListener('pointerdown', e => xu = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null);
cv.addEventListener('pointerup', e => { if (!xu || Math.hypot(e.clientX - xu[0], e.clientY - xu[1]) > 7 || performance.now() - xu[2] > 600) return; const r = cv.getBoundingClientRect(); ch.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(ch, cam);
  const ds = []; for (const k in TOA) { ds.push(...TOA[k].luoi); if (TOA[k].san) ds.push(TOA[k].san.children[0]) } ds.push(mSan); if (kieu === '3d') ds.push(mNha, mMai);
  for (const h of ray.intersectObjects(ds, false)) { const t = h.object.userData.toa, i = h.object.userData.id[h.faceIndex];
    if (!t) return tab('thap'), chonLo(i);
    const T = TOA[t.id], sn = h.object.userData.tang; if (kieu === '3d' && T.f && !sn && h.point.y > yTang(T.f) + .03) continue;
    if (kieu === '2d') { const f = T.f || dsTang(t)[0], u = boTang(t, f).can.find(u => trong(u.p, h.point.x, h.point.z)); tab('cao'); return u ? chonCan(t.id, f, u.ma) : moToa(t.id, f) }
    if (sn) { const u = boTang(t, sn).can[i]; return u && (tab('cao'), chonCan(t.id, sn, u.ma)) }
    const f = Math.min(t.tang, Math.floor((h.point.y - H0) / HT) + 2); tab('cao'); if (h.point.y < H0 || i < 0 || !boTang(t, f)) return moToa(t.id);
    const g = t.bo[0].can[i], c = tam(g.p), u = boTang(t, f).can.find(u => trong(u.p, c[0], c[1])) ;  return u ? chonCan(t.id, f, u.ma) : moToa(t.id, f) }
  dong() });

/* ---------- bảng bên ---------- */
function tab(n) { document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === n)); $('#pThap').hidden = n !== 'thap'; $('#pCao').hidden = n !== 'cao'; $('#pTin').hidden = n !== 'tin'; if (n === 'thap') { for (const k in TOA) if (TOA[k].f) chuSan(TOA[k].t, 0); haToa() } if (n === 'cao' && !toa) veCao('A1', 0) }
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { dong(); tab(b.dataset.t); if (b.dataset.t === 'cao') moToa(toa || 'A1') });
const gon = s => s.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/Đ/g, 'D').replace(/AQUA\s*/g, 'A').replace(/(LUXURY|LUX)\s*/g, 'L').replace(/THE VICTORIA|BIET THU|VICTORIA/g, 'VT').replace(/TANG|CAN( SO)?/g, '').replace(/[^0-9A-Z]/g, '');
let dsLo = []; const LATOA = /^(A[1-4]?|L6?)($|P|\d)/;
function loc() { const q = gon($('#q').value), l = $('#fL').value, h = $('#fH').value;
  dsLo = LO.map((x, i) => i).filter(i => { const x = LO[i]; return (!q || LATOA.test(q) || gon(x.ma).includes(q)) && (!l || x.l === l) && (!h || x.h === h) }).sort((a, b) => LO[a].ma.localeCompare(LO[b].ma));
  if (coQuy) dsLo.sort((a, b) => (LO[b].s === 'con') - (LO[a].s === 'con'));
  $('#dem').innerHTML = `<b>${dsLo.length}</b> lô biệt thự${coQuy ? ` · <b>${dsLo.filter(i => LO[i].s === 'con').length}</b> còn hàng` : ''}`;
  $('#list').innerHTML = dsLo.map(i => { const x = LO[i], s = x.s && ST[x.s]; return `<button class="row" type="button" data-i="${i}"><i class="o" style="--c:${s ? s[1] : MAU[x.l]}"></i><span><b>Căn ${esc(x.ma.slice(3))}</b><small>${esc(LOAI[x.l])} · ${esc(x.h)}</small></span><span class="p">${s && x.s !== 'ban' && gia(quy[x.ma].gia) || so(x.dt) + ' m²'}</span></button>` }).join('') || '<p class="mo" style="padding:0 12px">Không có căn nào khớp bộ lọc.</p>' }
$('#list').onclick = e => { const r = e.target.closest('.row'); if (r) chonLo(+r.dataset.i, true) };
for (const s of ['#fL', '#fH']) $(s).onchange = loc;
$('#q').oninput = () => { if (!LATOA.test(gon($('#q').value))) { if ($('#pThap').hidden) tab('thap'); loc() } };
function tim(v) { const q = gon(v), m = q.match(/^(A[1-4]|L6)(\d*[AB]?\d*P?H?\d*)$/);
  if (m) { const t = TOA[m[1]].t; if (!m[2]) { tab('cao'); moToa(t.id); return true } for (const f of dsTang(t)) for (const u of boTang(t, f).can) if (gon(maCan(t, f, u)) === q || tangChu(f) + u.ma === m[2]) { tab('cao'); chonCan(t.id, f, u.ma, true); return true } return false }
  const s = q.replace(/^VT/, '').padStart(2, '0'), i = LO.findIndex(l => l.ma.slice(3).split('-').includes(s)); if (i >= 0) { tab('thap'); chonLo(i, true); return true } if (dsLo.length && q && !/\d/.test(q)) { chonLo(dsLo[0], true); return true } return false }
$('#q').onkeydown = e => { if (e.key === 'Enter') { if (!tim(e.target.value)) e.target.select(); else e.target.blur() } };
let toa = '', tangXem = 0;
const haToa = () => { const x = Object.keys(TOA).find(k => TOA[k].f); for (const k in TOA) if (!TOA[k].f) TOA[k].kep.constant = x ? H0 + .5 : 9999; ve() };
function moToa(id, f, b = true) { if ($('#pCao').hidden) tab('cao'); for (const k in TOA) if (k !== id && TOA[k].f) chuSan(TOA[k].t, 0); const t = TOA[id].t; if (f !== undefined && f !== TOA[id].f) chuSan(t, f); haToa(); veCao(id, TOA[id].f); if (b) { const y = kieu === '2d' ? 0 : TOA[id].f ? yTang(TOA[id].f) : TOA[id].cao * .48; bay(t.tam, kieu === '2d' ? 200 : TOA[id].f ? 190 : nhe ? 420 : 330, y) } }
function veCao(id, f) { toa = id; tangXem = f; const t = TOA[id].t, dsT = dsTang(t), b = boTang(t, f) || t.bo[0], cu = $('#pCao').scrollTop;
  const gonT = fl => { const r = []; fl.forEach(x => { const c = r.at(-1); c && c[1] === x - 1 ? c[1] = x : r.push([x, x]) }); return r.map(([a, b]) => a === b ? tangChu(a) : tangChu(a) + '–' + tangChu(b)).join(', ') };
  $('#pCao').innerHTML = `<div class="toa">${D.toa.map(x => `<button type="button" data-toa="${x.id}" aria-pressed="${x.id === id}">${x.id}<small>${x.tang} tầng</small></button>`).join('')}</div>
  <div class="tang"><button type="button" data-d="-1" aria-label="Xuống một tầng">−</button><select id="sT" aria-label="Chọn tầng"><option value="0">Cả tòa</option>${dsT.map(i => `<option value="${i}" ${i === f ? 'selected' : ''}>Tầng ${tangChu(i)}</option>`).join('')}</select><input type="range" id="rT" min="2" max="${dsT.at(-1)}" value="${f || dsT.at(-1)}" aria-label="Kéo chọn tầng"><button type="button" data-d="1" aria-label="Lên một tầng">+</button></div>
  <svg id="mb" viewBox="0 0 ${b.w} ${b.h}" role="group" aria-label="Mặt bằng ${t.ten}"><image href="${anhBo(b)}" width="${b.w}" height="${b.h}"/>${b.can.map(u => { const s = f && tt(maCan(t, f, u)), c = tam(u.q); return `<polygon data-u="${u.ma}" tabindex="0" role="button" aria-label="Căn ${u.ma}" fill="${s ? ST[s][1] : MPN[u.pn]}" points="${u.q.map(q => q.join()).join(' ')}"/><text x="${c[0]}" y="${c[1]}">${u.ma}</text>` }).join('')}</svg>
  <button type="button" class="bt rong" id="toB">Phóng to bản vẽ mặt bằng</button>
  <div class="chu">${[...new Set(b.can.map(u => u.pn))].sort().map(n => `<span><i class="o" style="--c:${MPN[n]}"></i>${TEN[n]}</span>`).join('')}</div>
  <dl class="tt"><dt>Đang xem</dt><dd>${t.ten}${f ? ', tầng ' + tangChu(f) : ''}</dd><dt>Số căn trên sàn</dt><dd>${b.can.length} căn</dd><dt>Bản vẽ áp dụng</dt><dd>Tầng ${gonT(b.fl)}</dd><dt>Căn có mã</dt><dd>${t.so.toLocaleString('vi-VN')} căn</dd><dt>Thang máy</dt><dd>${t.thang} thang</dd></dl><p class="mo">Bấm vào căn trên mặt bằng hoặc trên tòa nhà để xem diện tích, hướng. Cạnh trên của mặt bằng là phía Đông Bắc, cạnh phải là phía sông Sài Gòn.</p>`; $('#pCao').scrollTop = cu;
  $('#toB').onclick = () => xem(`<img src="${anhBo(b)}" alt="Mặt bằng ${t.ten}">`, `${t.ten}, tầng ${f ? tangChu(f) : gonT(b.fl)}`, anhBo(b)) }
$('#pCao').addEventListener('click', e => { const a = e.target.closest('[data-toa]'), d = e.target.closest('[data-d]'), u = e.target.closest('[data-u]'); if (a) { dong(); moToa(a.dataset.toa, 0) } else if (d) { const ds = dsTang(TOA[toa].t), k = +d.dataset.d, i = tangXem ? ds.indexOf(tangXem) + k : k > 0 ? 0 : ds.length - 1; dong(); moToa(toa, ds[Math.min(ds.length - 1, Math.max(0, i))]) } else if (u) chonCan(toa, tangXem || TOA[toa].t.bo[0].fl[0], u.dataset.u, true) });
$('#pCao').addEventListener('change', e => { if (e.target.id === 'sT' || e.target.id === 'rT') { dong(); moToa(toa, +e.target.value ? ganTang(TOA[toa].t, +e.target.value) : 0) } });
$('#pCao').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.u) chonCan(toa, tangXem || TOA[toa].t.bo[0].fl[0], e.target.dataset.u, true) });
$('#mau').innerHTML = Object.entries(MAU).map(([k, c]) => `<span><i class="o" style="--c:${c}"></i>${LOAI[k]}</span>`).join('');
co(); ctl.target.set(5, 0, 5); cam.position.copy(GOC).multiplyScalar(1000); loc(); $('#tai').remove(); toan();
const c0 = new URLSearchParams(location.search).get('can'); if (c0) setTimeout(() => tim(c0), 250);
$('#phong').onclick = e => { if (!e.target.closest('a,img,svg')) $('#phong').hidden = true }; addEventListener('keydown', e => { if (e.key === 'Escape') $('#phong').hidden = true });
window.__gr = { NV, doiNen, TOA, LO, doi, moToa, tim, bay, cam, ctl, ren };
