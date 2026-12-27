// Sa bàn Vinhomes Golden River (Ba Son): 5 tòa Aqua 1–4, Luxury 6 và khu biệt thự The Victoria trên một sa bàn.
// du-lieu.json: lo[] (lô biệt thự), toa[] (bo[]: mỗi bản vẽ tầng gồm fl = các tầng áp dụng, can = từng căn, q = ranh trên ảnh mb/<mb>.webp), nen/ct/cay (cảnh nền). Đơn vị mét, x hướng Đông, y hướng Nam.
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"VT-05":{"tt":"con|check|ban","gia":250000,"ghi_chu":""},"A1-12A.05":{...}}} – gia tính theo triệu. Không đưa tên đại lý.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toNuoc } from '/assets/mat-nuoc.js?v=17';
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const so = v => Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const MAU = { DL: '#f0b95a', SLG: '#8fc9a3', SL: '#c9e3c0', GOP: '#b9c6e4' };
const LOAI = { DL: 'Biệt thự đơn lập', SLG: 'Biệt thự song lập góc', SL: 'Biệt thự song lập', GOP: 'Lô lớn / ghép lô' };
const TEN = { 1: '1 phòng ngủ', 2: '2 phòng ngủ', 3: '3 phòng ngủ', 4: '4 phòng ngủ', P: 'Penthouse' }, MPN = { 1: '#f7c98b', 2: '#a9d8ee', 3: '#d5b9e2', 4: '#f5a3a0', P: '#e6cf7a' };
const ST = { con: ['Còn hàng', '#16a34a'], check: ['Check admin', '#eab308'], ban: ['Đã bán', '#9ca3af'] };
const H0 = 11.5, HT = 3.3; // cao độ sàn tầng 2, cao mỗi tầng (theo cao độ ghi trên bản vẽ Luxury 6)
const [D, Q] = await Promise.all([fetch('du-lieu.json?v=2').then(r => r.json()), fetch('quy-hang.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}))]);
const quy = Q.can || {}, coQuy = Object.keys(quy).length > 0;
const gia = v => !v ? '' : v >= 1000 ? (v / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ' : v + ' tr';
const tang2 = f => f === 13 ? '12A' : f === 14 ? '12B' : String(f).padStart(2, '0'), tangChu = f => tang2(f).replace(/^0/, '');

/* ---------- cảnh ---------- */
const view = $('#view'), cv = $('#cv'), nhe = matchMedia('(max-width:820px)').matches;
const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: false });
ren.setPixelRatio(Math.min(devicePixelRatio || 1, nhe ? 2.5 : 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.localClippingEnabled = true;
const sc = new THREE.Scene(); sc.background = new THREE.Color('#dbe8f0'); sc.fog = new THREE.Fog('#dbe8f0', 1500, 3000);
const cam = new THREE.PerspectiveCamera(38, 1, 4, 5500), ctl = new OrbitControls(cam, cv);
Object.assign(ctl, { enableDamping: true, dampingFactor: .12, minDistance: 14, maxDistance: 1700, maxPolarAngle: 1.45, screenSpacePanning: false, zoomToCursor: true });
sc.add(new THREE.HemisphereLight('#ffffff', '#b9c4a8', 1.75));
const sun = new THREE.DirectionalLight('#fff3dd', 2.1); sun.position.set(-230, 430, 300); sun.castShadow = true; sun.shadow.mapSize.set(nhe ? 2048 : 4096, nhe ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -380, right: 380, top: 330, bottom: -330, near: 50, far: 1300 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .6; sc.add(sun);
// nền vector từ dữ liệu OpenStreetMap và bản vẽ chia lô: phóng gần vẫn nét. Vẽ theo thứ tự lớp, không ghi chiều sâu.
// k = 'xa': bối cảnh xung quanh, ẩn khi bật vệ tinh; k = 'khu': nền khu dự án, hiện khi bật vệ tinh
const nenXa = [], nenKhu = [];
D.dat.forEach((l, i) => { const h = l.p.map(r => { const s = new THREE.Shape(r[0].map(q => new THREE.Vector2(q[0], -q[1]))); s.holes = r.slice(1).map(x => new THREE.Path(x.map(q => new THREE.Vector2(q[0], -q[1])))); return s });
  const m = new THREE.Mesh(new THREE.ShapeGeometry(h), new THREE.MeshLambertMaterial({ color: l.c, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -40 + i; m.receiveShadow = true; sc.add(m); if (l.k === 'xa') nenXa.push(m); if (l.k === 'khu') nenKhu.push(m) });
const rong = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshLambertMaterial({ color: '#e4e8e1', depthWrite: false })); rong.renderOrder = -60; rong.rotation.x = -Math.PI / 2; rong.position.y = -2.4; sc.add(rong);
/* ảnh vệ tinh Esri: D.vt đổi tọa độ sa bàn <-> mét thật quanh gốc (la, lo), căn theo đường, góc lô và bờ hồ trên ảnh */
const NV = new THREE.Group(); sc.add(NV); let veTinh = false;
{ const V = D.vt, R = 6378137, N = Math.PI * R, rad = Math.PI / 180, C = Math.cos(V.la * rad), gx = R * V.lo * rad, gy = R * Math.asinh(Math.tan(V.la * rad)), k0 = 1;
  const qua = (mx, my) => [(mx - gx) * C, (gy - my) * C];
  const ld = new THREE.TextureLoader(); ld.setCrossOrigin('anonymous'); const tx0 = gx - 40 / C, ty0 = gy - 30 / C;
  const o = (z, k) => { const m = 2 * N / 2 ** z; return [m, Math.floor((tx0 - k / C + N) / m), Math.floor((N - ty0 - k * .8 / C) / m), Math.floor((tx0 + k / C + N) / m), Math.floor((N - ty0 + k * .8 / C) / m)] };
  // mỗi lớp: mức phóng, bán kính (m), cao độ; ô đã có lớp nét hơn che kín thì bỏ qua
  const lop = nhe ? [[15, 3000, -1.8], [17, 900, -1.2], [18, 420, -.6]] : [[15, 3000, -1.8], [17, 1000, -1.2], [19, 400, -.3]];
  lop.forEach(([z, k, y], i) => { const [m, a0, b0, a1, b1] = o(z, k), t = lop[i + 1] && o(lop[i + 1][0], lop[i + 1][1]);
    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { if (t && a * m >= t[1] * t[0] && b * m >= t[2] * t[0] && (a + 1) * m <= (t[3] + 1) * t[0] && (b + 1) * m <= (t[4] + 1) * t[0]) continue;
      ld.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${b}/${a}`, T => { toNuoc(T, z, a, b); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const x = a * m - N, yy = N - b * m, q = [[x, yy], [x + m, yy], [x + m, yy - m], [x, yy - m]].map(p => qua(...p)), g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap(p => [p[0], y, p[1]]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
        const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: T, depthWrite: false })); o.renderOrder = -55 + i; NV.add(o); ve() }) } }) }
function doiNen(b) { veTinh = b; NV.visible = b; nenXa.forEach(m => m.visible = !b); nenKhu.forEach(m => m.visible = b); rong.material.color.set(b ? '#5d6b54' : '#e6e9e0'); $('#vt').setAttribute('aria-pressed', b); $('#ng').textContent = b ? 'Ảnh vệ tinh: Esri, Maxar' : '© OpenStreetMap contributors'; ve() }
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
const matTien = (nen, vien, kinh) => vai(256, 256, g => { const h = g.createLinearGradient(0, 30, 0, 232); h.addColorStop(0, kinh); h.addColorStop(.55, '#86a9ba'); h.addColorStop(1, kinh);
  g.fillStyle = nen; g.fillRect(0, 0, 256, 256); g.fillStyle = h; g.fillRect(20, 34, 146, 196); g.fillRect(186, 60, 50, 150); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(34, 34); g.lineTo(84, 34); g.lineTo(30, 150); g.lineTo(20, 150); g.lineTo(20, 60); g.fill();
  g.fillStyle = vien; for (const x of [66, 114]) g.fillRect(x, 34, 5, 196); g.fillRect(20, 78, 146, 4); g.fillRect(186, 130, 50, 4); g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(20, 34, 146, 196); g.strokeRect(186, 60, 50, 150);
  g.fillStyle = 'rgba(30,40,50,.55)'; g.fillRect(14, 176, 158, 4); for (let x = 16; x < 172; x += 11) g.fillRect(x, 178, 2, 52); g.fillStyle = vien; g.fillRect(0, 236, 256, 20); g.fillStyle = 'rgba(20,25,30,.28)'; g.fillRect(0, 230, 256, 6) });
const matNha = vai(256, 256, g => { g.fillStyle = '#f3ead9'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e2d3b6'; g.fillRect(56, 46, 144, 170); g.fillStyle = '#4c6274'; g.fillRect(70, 60, 116, 150); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(70, 60, 116, 40); g.fillStyle = '#f7f1e4'; g.fillRect(124, 60, 8, 150); g.fillRect(70, 104, 116, 6); g.fillStyle = '#cdbb98'; g.fillRect(48, 210, 160, 10); g.fillStyle = '#dccdb0'; g.fillRect(0, 240, 256, 16); g.fillStyle = 'rgba(60,45,20,.18)'; g.fillRect(0, 236, 256, 4) });

/* thấp tầng */
const V3 = [.7266, .6871], U3 = [.6871, -.7266]; // trục bản vẽ: V3 ra sông (cạnh phải), U3 Đông Bắc (cạnh trên)
const nhom3 = new THREE.Group(), nhom2 = new THREE.Group(); sc.add(nhom3, nhom2);
const LO = D.lo; const tt = ma => quy[ma] && quy[ma].tt;
const cat = (p, n, d) => { const r = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], x = a[0] * n[0] + a[1] * n[1] - d, y = b[0] * n[0] + b[1] * n[1] - d; if (x <= 0) r.push(a); if (x * y < 0) { const t = x / (x - y); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } } return r };
const san = new Khoi, HB = [.3, 3.9, 7.5, 11.1, 14.7]; // cao độ sàn từng tầng (minh họa, 3,6 m mỗi tầng)
const raLo = (l, p) => p.map(q => [l.o[0] + l.x[0] * q[0] + l.y[0] * q[1], l.o[1] + l.x[1] * q[0] + l.y[1] * q[1]]); // mét trên bản vẽ mẫu -> sa bàn
const baoTang = (l, k) => raLo(l, D.mau[l.m].b[k === 1 ? 0 : k < 4 ? 1 : 2]);
LO.forEach((l, i) => { l.tam = tam(l.p); l.s = tt(l.ma); san.mat(l.p, .12, mauc(MAU[l.l]), i) });
function khoiNha(l, i, nha, mai, den) { // dựng nhà tới hết tầng 'den' (5 = đủ mái)
  const m = mauc(l.s ? ST[l.s][1] : '#6f7c8b'), be = mauc('#ddd6c6');
  if (!l.m) { const f = l.f, n = [-f[1], f[0]], A = l.p.map(q => q[0] * n[0] + q[1] * n[1]), B = l.p.map(q => q[0] * f[0] + q[1] * f[1]); let p = l.p; p = cat(p, f, Math.max(...B) - 4); p = cat(p, [-f[0], -f[1]], -(Math.min(...B) + 1.6)); p = cat(p, n, Math.max(...A) - 2); p = cat(p, [-n[0], -n[1]], -(Math.min(...A) + 2)); const co = lon(p, .7); nha.tuong(p, .2, HB[4], TR, i, 3.2, 3.6); mai.tuong(p, HB[4], HB[4] + 2, m, i, 9, 9, co); mai.mat(co, HB[4] + 2, m, i); return }
  for (let k = 1; k <= Math.min(den, 4); k++) { const p = baoTang(l, k); nha.tuong(p, HB[k - 1], HB[k], TR, i, 3, 3.6); if (k < den) { const r = lon(p, 1.035); mai.tuong(r, HB[k] - .22, HB[k] + .08, be, i); mai.mat(r, HB[k] + .08, be, i) } }
  if (den > 4) { const p = lon(baoTang(l, 4), 1.06), co = lon(p, .55); mai.tuong(p, HB[4], HB[4] + 2.1, m, i, 9, 9, co); mai.mat(co, HB[4] + 2.1, m, i) } }
const mVC = new THREE.MeshLambertMaterial({ vertexColors: true }), mSan = san.luoi(mVC), vNha = new THREE.MeshLambertMaterial({ map: matNha }), vMai = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
mSan.castShadow = false; sc.add(mSan);
let mNha, mMai; function dungNha(bo = -1) { for (const m of [mNha, mMai]) if (m) { nhom3.remove(m); m.geometry.dispose() } const nha = new Khoi, mai = new Khoi; LO.forEach((l, i) => i !== bo && khoiNha(l, i, nha, mai, 5)); mNha = nha.luoi(vNha); mMai = mai.luoi(vMai); nhom3.add(mNha, mMai) }
dungNha();
// bản vẽ chủ đầu tư ốp lên lô: tầng 1 (sân vườn, hồ bơi, chỗ đỗ xe) cho mọi lô, các tầng khác khi mở từng căn
const KA = {}, aniso = ren.capabilities.getMaxAnisotropy(), anh = u => KA[u] ||= (() => { const t = new THREE.TextureLoader().load(u, () => ve()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t })();
const anhMau = (m, k) => `bt/${m}-${k}.webp?v=1`;
function opLo(ds, mau, k, y, p = null, to = '#ffffff') { const V = [], U = [], w = D.mau[mau].w, h = D.mau[mau].h; for (const l of ds) { const P = p || l.p, G = P.map(q => new THREE.Vector2(q[0], q[1])), uv = q => { const a = q[0] - l.o[0], b = q[1] - l.o[1]; return [(a * l.x[0] + b * l.x[1]) / w, 1 - (a * l.y[0] + b * l.y[1]) / h] };
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(G, [])) for (const i of [a, b, c]) { V.push(P[i][0], y, P[i][1]); U.push(...uv(P[i])) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: anh(anhMau(mau, k)), color: to, side: THREE.DoubleSide, transparent: k !== 1 })); return m }
const nhat = (c, k) => '#' + mauc(c).lerp(mauc('#ffffff'), k).getHexString();
for (const mau in D.mau) { const ds = LO.filter(l => l.m === mau); if (ds.length) sc.add(opLo(ds, mau, 1, .2, null, nhat(MAU[ds[0].l], .62))) }
{ const v = []; for (const l of LO) l.p.forEach((a, i) => { const b = l.p[(i + 1) % l.p.length]; v.push(a[0], .3, a[1], b[0], .3, b[1]) }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); sc.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#4d545c' }))) }
// mã căn in trên mái (3D) hoặc trên lô (2D)
function chuLo(dt2, to = 1) { const C = 8, R = Math.ceil(LO.length / C), cw = 256, ch = 128, c = document.createElement('canvas'); c.width = C * cw; c.height = R * ch; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const P = [], U = [], F = '"Be Vietnam Pro",sans-serif';
  LO.forEach((l, i) => { const x = i % C * cw, y = (i / C | 0) * ch, cx = x + cw / 2, t = l.ma.slice(3);
    if (dt2) { g.fillStyle = 'rgba(255,255,255,.93)'; g.strokeStyle = '#1f2329'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 20, y + 5, cw - 40, ch - 10, 16); g.fill(); g.stroke(); g.fillStyle = '#c8141c'; g.font = `800 62px ${F}`; g.fillText(t, cx, y + 42, cw - 56); g.fillStyle = '#1f2329'; g.font = `700 36px ${F}`; g.fillText(so(l.dt) + ' m²', cx, y + 94, cw - 56) }
    else { g.strokeStyle = 'rgba(0,0,0,.65)'; g.fillStyle = '#fff'; g.lineWidth = 9; g.font = `800 66px ${F}`; g.strokeText(t, cx, y + 40, cw - 16); g.fillText(t, cx, y + 40, cw - 16); g.lineWidth = 7; g.font = `700 36px ${F}`; g.strokeText(so(l.dt) + ' m²', cx, y + 96, cw - 16); g.fillText(so(l.dt) + ' m²', cx, y + 96, cw - 16) }
    const T = l.m && !dt2 ? tam(baoTang(l, 4)) : l.tam, a = Math.atan2(V3[1], V3[0]), h = dt2 ? 3.4 * to : 4.6, W = h * 2, co = Math.cos(a), si = Math.sin(a), Y = dt2 ? .5 : HB[4] + 2.3;
    const q = (dx, dy) => [T[0] + dx * co - dy * si, Y, T[1] + dx * si + dy * co], A = q(-W / 2, -h / 2), B = q(W / 2, -h / 2), CC = q(W / 2, h / 2), DD = q(-W / 2, h / 2), u0 = x / c.width, u1 = (x + cw) / c.width, v1 = 1 - y / c.height, v0 = 1 - (y + ch) / c.height;
    P.push(...A, ...DD, ...B, ...B, ...DD, ...CC); U.push(u0, v1, u0, v0, u1, v1, u1, v1, u0, v0, u1, v0) });
  const g3 = new THREE.BufferGeometry(); g3.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g3.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return new THREE.Mesh(g3, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })) }
let chu3, chu2, chuX; document.fonts.load('700 30px "Be Vietnam Pro"').catch(() => {}).then(() => { chu3 = chuLo(false); chu2 = chuLo(true); chuX = chuLo(true, 2.1); nhom2.add(chuX); nhom3.add(chu3); nhom2.add(chu2); ve() });
if (coQuy) { const k = new Khoi; LO.forEach((l, i) => l.s && k.mat(l.p, .4, mauc(ST[l.s][1]), i)); const m = k.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .5, depthWrite: false })); m.castShadow = false; nhom2.add(m) }
nhom2.visible = false;
const nhomBT = new THREE.Group(); sc.add(nhomBT); let btI = -1;
function moBT(i, k) { // k: 0 hầm, 1–4 tầng, -1 đóng
  nhomBT.children.slice().forEach(m => { nhomBT.remove(m); m.geometry.dispose(); m.material !== vNha && m.material !== vMai && m.material.dispose() });
  const l = LO[i], mo = k >= 0 && l && l.m; if ((mo ? i : -1) !== btI) { btI = mo ? i : -1; dungNha(btI) } if (chu3) chu3.visible = true; if (!mo) return ve();
  const h2 = kieu === '2d', y = h2 ? .42 : k ? HB[k - 1] + .12 : .42;
  if (k > 1 && !h2) { const a = new Khoi, b = new Khoi; khoiNha(l, i, a, b, k - 1); nhomBT.add(a.luoi(vNha)); if (b.id.length) nhomBT.add(b.luoi(vMai)) }
  if (k !== 1) { if (k === 0 || h2) { const n = new Khoi; n.mat(l.p, y - .04, mauc(k ? '#eef0ea' : '#d9dce0'), 0); const m = n.luoi(new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = false; nhomBT.add(m) } const W = D.mau[l.m].w, H = D.mau[l.m].h; const m = opLo([l], l.m, k, y, raLo(l, [[0, 0], [W, 0], [W, H], [0, H]])); m.renderOrder = 2; nhomBT.add(m) }
  if (k && !h2) { const w = new Khoi, p = baoTang(l, k); w.tuong(p, y, y + 1.25, mauc('#ffffff'), 0); const m = w.luoi(new THREE.MeshLambertMaterial({ color: '#f4efe4', side: THREE.DoubleSide, transparent: true, opacity: .75 })); m.renderOrder = 3; nhomBT.add(m) }
  ve() }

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
  TOA[t.id] = { t, g, kep, cao, luoi: [M, N, P], san: null, f: 0, cat: null };
}
const boTang = (t, f) => t.bo.find(b => b.fl.includes(f)), yTang = f => H0 + (f - 2) * HT, dsTang = t => t.bo.flatMap(b => b.fl).sort((a, b) => a - b), ganTang = (t, f) => dsTang(t).reduce((a, b) => Math.abs(b - f) < Math.abs(a - f) ? b : a);
const maCan = (t, f, u) => `${t.id}-${tang2(f)}.${u.ma}`;
const raM = (b, q) => [b.a[0] * q[0] + b.a[1] * q[1] + b.a[2], b.a[3] * q[0] + b.a[4] * q[1] + b.a[5]]; // điểm trên bản vẽ -> sa bàn
const KHO = {}, napAnh = u => KHO[u] ||= new Promise((ok, no) => { const i = new Image; i.onload = () => ok(i); i.onerror = no; i.src = u });
// vẽ mặt bằng một tầng: nền màu theo số phòng ngủ, bản vẽ nội thất, ranh căn, nhãn mã căn + diện tích
function veTang(c, t, f, b, im, k) { c.width = b.w * k; c.height = b.h * k; const g = c.getContext('2d'), duong = p => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath() }, F = '"Be Vietnam Pro",sans-serif'; g.scale(k, k);
  g.fillStyle = '#e9ebee'; g.fillRect(0, 0, b.w, b.h); for (const u of b.can) { const s = tt(maCan(t, f, u)); duong(u.q); g.fillStyle = s ? nhat(ST[s][1], .35) : nhat(MPN[u.pn], .3); g.fill() }
  if (im) { g.globalCompositeOperation = 'multiply'; g.drawImage(im, 0, 0, b.w, b.h); g.globalCompositeOperation = 'source-over' }
  g.lineJoin = 'round'; for (const u of b.can) { duong(u.q); g.lineWidth = 4.5; g.strokeStyle = '#c8141c'; g.stroke() } }
const tangGan = {}; let lanVe = 0;
function boSan(T) { if (!T.san) return; sc.remove(T.san); T.san.traverse(o => { o.geometry?.dispose(); if (o.material?.map) o.material.map.dispose(); o.material?.dispose?.() }); T.san = null; T.san0 = '' }
function datSan(t, f, y, chinh) { // f: tầng; y: cao độ đặt sàn; chinh: tòa đang xem
  const T = TOA[t.id], b = boTang(t, f), kho = [f, y, chinh, kieu].join(); if (T.san0 === kho) return; boSan(T); T.san0 = kho; const G = new THREE.Group(), h2 = kieu === '2d', c = document.createElement('canvas'), k = chinh ? 2 : nhe ? 1 : 1.5;
  veTang(c, t, f, b, null, k); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = aniso;
  napAnh(anhBo(b)).then(async im => { await document.fonts.load('800 30px "Be Vietnam Pro"').catch(() => {}); if (T.san !== G) return; veTang(c, t, f, b, im, k); tx.needsUpdate = true; ve() }).catch(() => {});
  const bat = new Khoi; b.can.forEach((u, i) => bat.mat(u.p, y + .2, TR, i)); const S = bat.luoi(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); S.castShadow = S.receiveShadow = false; S.userData.toa = t; S.userData.tang = f; G.add(S);
  const V = [], U = [], P = b.v.map(q => raM(b, q)), q2 = b.v.map(q => new THREE.Vector2(q[0], q[1])); for (const tr of THREE.ShapeUtils.triangulateShape(q2, [])) for (const i of tr) { V.push(P[i][0], y + .2, P[i][1]); U.push(b.v[i][0] / b.w, 1 - b.v[i][1] / b.h) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const M = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide, fog: false })); G.add(M);
  if (!h2) { const CT = .95, tuong = new Khoi, den = mauc('#3c434b'), tr = mauc('#59616a'); // tường chịu lực nổi theo bản vẽ, vách ranh căn bằng kính mờ
    for (const s of b.tg) { const r = s.map(p => p.map(q => raM(b, q))); r.forEach(p => tuong.tuong(p, y + .2, y + CT, den, -1)); const sh = r.map(p => p.map(q => new THREE.Vector2(q[0], q[1]))), al = sh.flat(); if (!THREE.ShapeUtils.isClockWise(sh[0])) { } for (const [i, j, l] of THREE.ShapeUtils.triangulateShape(sh[0], sh.slice(1))) { const A = al[i], B = al[j], C = al[l]; tuong.tri([A.x, y + CT, A.y], [B.x, y + CT, B.y], [C.x, y + CT, C.y], tr, -1) } }
    const w = tuong.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); w.receiveShadow = false; G.add(w);
    const v = new Khoi; b.can.forEach(u => v.tuong(u.p, y + .2, y + CT, TR, -1)); const K2 = v.luoi(new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false })); K2.castShadow = false; K2.renderOrder = 4; G.add(K2) }
  T.san = G; sc.add(G); ve() }
// cập nhật 5 tòa: tòa đang xem cắt ở tầng đã chọn, các tòa còn lại hạ xuống khối đế và cũng ốp mặt bằng
function capNhat() { const h2 = kieu === '2d', x = Object.keys(TOA).find(k => TOA[k].f), fx = x ? TOA[x].f : 0;
  for (const k in TOA) { const T = TOA[k], f = T.f || (h2 || x ? ganTang(T.t, fx || T.t.bo[0].fl[0]) : 0); T.cat = f ? h2 ? .5 : T.f ? yTang(f) : H0 + .5 : null; T.g.visible = !h2; T.kep.constant = T.cat === null ? 9999 : T.cat + .02; T.hien = f; if (f) datSan(T.t, f, T.cat, !!T.f); else boSan(T) } ve() }
function chuSan(t, f) { TOA[t.id].f = f }
if (coQuy) for (const t of D.toa) { const k = new Khoi; for (const b of t.bo) for (const f of b.fl) for (const u of b.can) { const s = tt(maCan(t, f, u)); if (s) k.tuong(lon(u.p, 1.015), yTang(f) + .1, yTang(f) + HT - .1, mauc(ST[s][1]), 0) } if (k.id.length) { const m = k.luoi(new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: [TOA[t.id].kep] })); m.castShadow = false; TOA[t.id].g.add(m) } }
function lon(p, k) { const c = tam(p); return p.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]) }

/* công trình, hồ, cây */
{ const k = new Khoi; D.ct.forEach(o => { if (!o.ga) k.tuong(o.p, 0, o.c, TR, -1, 5, 4) }); const m = k.luoi(new THREE.MeshLambertMaterial({ map: matNha })); const r = new Khoi; D.ct.forEach(o => { const m = mauc(o.ga ? '#eef1f3' : '#c9ccd0'); r.mat(o.p, o.c, m, -1); if (o.ga) r.tuong(o.p, o.c - 3, o.c, mauc('#cfd5da'), -1) }); nhom3.add(m, r.luoi(mVC)) }
{ const k = new Khoi; D.nen.be.forEach(p => k.mat(p, .16, mauc('#35b3da'), -1)); const m = k.luoi(new THREE.MeshPhongMaterial({ color: '#3fb3d6', shininess: 90, specular: '#9fd4e6' })); m.castShadow = false; sc.add(m) }
{ const n = D.cay.length / 3, g = new THREE.IcosahedronGeometry(2.6, 1); g.scale(1, 1.15, 1); g.translate(0, 4.2, 0); const th = new THREE.CylinderGeometry(.25, .35, 2.6, 5); th.translate(0, 1.3, 0);
  const L = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), n), K = new THREE.InstancedMesh(th, new THREE.MeshLambertMaterial({ color: '#7a5c42' }), n), o = new THREE.Object3D, xanh = ['#5f9a4b', '#6fa957', '#4f8a45', '#83b565'].map(mauc);
  for (let i = 0; i < n; i++) { const s = D.cay[i * 3 + 2]; o.position.set(D.cay[i * 3], 0, D.cay[i * 3 + 1]); o.rotation.y = i * 1.7; o.scale.setScalar(s); o.updateMatrix(); L.setMatrixAt(i, o.matrix); K.setMatrixAt(i, o.matrix); L.setColorAt(i, xanh[i % 4]) } L.castShadow = true; nhom3.add(L, K); doiNen(false) }
sun.shadow.autoUpdate = true;

/* ---------- nhãn ---------- */
const NH = []; const nhan = (cls, txt, x, y, z, xa, gan, fn) => { const e = document.createElement(fn ? 'button' : 'span'); if (fn) { e.type = 'button'; e.onclick = fn } e.className = cls; e.textContent = txt; $('#nhan').append(e); NH.push({ e, p: new THREE.Vector3(x, y, z), xa, gan }) ; return NH.at(-1) };
for (const t of D.toa) { TOA[t.id].nh = nhan('nt', nhe ? t.id : t.ten, t.tam[0], TOA[t.id].cao + 14, t.tam[1], 9999, 0, () => moToa(t.id)) }
{ const c = [-125, 150]; nhan('nk', 'The Victoria', c[0], 24, c[1], 9999, 260, () => { tab('thap'); bay(c, 300) }) }
for (const [n, x, y, z] of D.nhan) nhan('ni', n, x, z, y, 900, 0);
for (const [n, x, y] of D.duong) nhan('nd', n, x, 1, y, /Nguyễn/.test(n) ? 1100 : 500, 0);
const tmp = new THREE.Vector3;
function datNhan() { const ds = []; const w = view.clientWidth, h = view.clientHeight, d = cam.position.distanceTo(ctl.target) * (w < 600 ? 1.5 : 1); for (const k in TOA) { const T = TOA[k]; T.nh.p.x = T.t.tam[0] + (kieu === '2d' ? U3[0] * 19 : 0); T.nh.p.z = T.t.tam[1] + (kieu === '2d' ? U3[1] * 19 : 0); T.nh.p.y = kieu === '2d' ? 4 : T.cat === null ? T.cao + 14 : T.cat + 5; T.nh.an = T.cat !== null && (T.f || Object.values(TOA).some(o => o.f) && view.clientWidth < 700) ? true : T.cat !== null && cam.position.distanceTo(ctl.target) < (kieu === '2d' ? 190 : 150) } for (const n of NH) { tmp.copy(n.p).project(cam); const ok = !n.an && d < n.xa * (w < 600 ? 1.5 : 1) && d > n.gan && tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1; let hien = ok; if (ok) { const x = (tmp.x + 1) / 2 * w, y = (1 - tmp.y) / 2 * h; n.w ||= n.e.offsetWidth || 60; n.h ||= n.e.offsetHeight || 20; if (n.e.className !== 'nt' && ds.some(b => Math.abs(b[0] - x) < (b[2] + n.w) / 2 + 3 && Math.abs(b[1] - y) < (b[3] + n.h) / 2 + 2)) hien = false; else { ds.push([x, y, n.w, n.h]); n.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)` } } n.e.style.display = hien ? '' : 'none' }
  if (chuX) { const x = cam.position.distanceTo(ctl.target) > 300; chuX.visible = x; chu2.visible = !x } if (chu3) { const v = cam.position.distanceTo(ctl.target) < 520; chu3.visible = v && btI < 0; } }

// mã căn, diện tích nằm ngoài mép tòa, có đường gióng vào căn (assets/nhan-ngoai.js)
const NN = NhanNgoai.tao(view, { boQua: '#nhan', chon: ma => { const k = Object.keys(TOA).find(k => TOA[k].f); if (k) chonCan(k, TOA[k].f, ma) } });
function xepNhanCan() { const k = Object.keys(TOA).find(k => TOA[k].f), T = k && TOA[k]; if (!T || T.cat === null) return NN.dat('', null); const t = T.t, f = T.f, b = boTang(t, f), w = view.clientWidth, h = view.clientHeight, y = T.cat + (kieu === '2d' ? .3 : .95);
  NN.dat([k, f, chon].join('|'), b.can.map(u => { const m = maCan(t, f, u), s = tt(m); return { ma: u.ma, ten: u.ma, phu: so(u.tt || u.tn) + ' m²', tt: s && ST[s] ? s : '', on: m === chon, uu: m === chon ? 9 : s === 'con' ? 5 : s ? 3 : 1, p: u.p } }), (Array.isArray(b.v[0][0]) ? b.v : [b.v]).map(v => v.map(q => raM(b, q))));
  NN.xep(p => { tmp.set(p[0], y, p[1]).project(cam); return [(tmp.x + 1) / 2 * w, (1 - tmp.y) / 2 * h] }) }

/* ---------- vẽ theo nhu cầu ---------- */
var can = 1, bong = 1, di = null, kieu = '3d'; function ve() { can = 1 }
function co() { const w = view.clientWidth, h = view.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; const lech = innerWidth > 820 && $('#card').style.display === 'block' ? 171 : 0; lech ? cam.setViewOffset(w, h, -lech, 0, w, h) : cam.clearViewOffset(); cam.updateProjectionMatrix(); ve() } addEventListener('resize', co);
ctl.addEventListener('change', ve); ctl.addEventListener('start', () => di = null);
function bay(c, xa, y = 0, huong) { const t1 = new THREE.Vector3(c[0], y, c[1]), v = huong ? huong.clone() : cam.position.clone().sub(ctl.target).normalize(); if (kieu === '2d') huong && huong.ban ? v.set((huong.ban[0] ?? -U3[0]) * .0001, 1, (huong.ban[1] ?? -U3[1]) * .0001) : v.set(0, 1, .0001); else if (!huong) { v.y = Math.max(v.y, .62); v.normalize() } di = { a: cam.position.clone(), b: t1.clone().addScaledVector(v, xa), t0: ctl.target.clone(), t1, s: performance.now() }; ve() }
const GOC = new THREE.Vector3(.62, .62, .62).normalize(); const xuoi = (n = .62) => { const v = new THREE.Vector3(-U3[0] * (1 - n), n, -U3[1] * (1 - n)).normalize(); v.ban = 1; return v }; // nhìn xuôi chiều bản vẽ
function toan() { const a = cam.aspect, h2 = kieu === '2d'; bay(h2 ? [-35, 45] : [-30, 35], Math.min(1500, Math.max(h2 ? 620 : 640, (h2 ? 500 : 560) / (.6887 * a))), h2 ? 0 : 35, h2 ? null : GOC.clone()) }
(function vong(t) { requestAnimationFrame(vong); if (di) { const k = Math.min(1, (performance.now() - di.s) / 750), e = 1 - (1 - k) ** 3; cam.position.lerpVectors(di.a, di.b, e); ctl.target.lerpVectors(di.t0, di.t1, e); if (k === 1) di = null; can = 1 }
  ctl.update(); ctl.target.x = Math.min(330, Math.max(-380, ctl.target.x)); ctl.target.z = Math.min(330, Math.max(-300, ctl.target.z));
  if (can) { can = 0;  ren.render(sc, cam); datNhan(); xepNhanCan() } })();
function doi(m) { kieu = m; document.querySelectorAll('#che [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); const h = m === '2d'; nhom3.visible = !h; nhom2.visible = h; for (const k in TOA) TOA[k].nh.p.y = h ? 4 : TOA[k].cao + 14; capNhat(); if (btI >= 0) moBT(btI, tangBT); ctl.enableRotate = !h; ctl.mouseButtons.LEFT = h ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; ctl.touches.ONE = h ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; ctl.screenSpacePanning = h; const x = Object.keys(TOA).find(k => TOA[k].f); const z = btI >= 0 && LO[btI]; x ? moToa(x) : z ? chonLo(btI, true, tangBT) : toan() }
document.querySelectorAll('#che [data-m]').forEach(b => b.onclick = () => doi(b.dataset.m));
$('#zfit').onclick = () => { dong(); toan() }; const thu = k => { const v = cam.position.clone().sub(ctl.target), l = Math.min(1990, Math.max(50, v.length() * k)); di = { a: cam.position.clone(), b: ctl.target.clone().add(v.setLength(l)), t0: ctl.target.clone(), t1: ctl.target.clone(), s: performance.now() - 300 }; ve() }; $('#zin').onclick = () => thu(.62); $('#zout').onclick = () => thu(1.6);

/* ---------- chọn căn ---------- */
let chon = null, vet = null;
function danh(p, y0, y1) { if (vet) { sc.remove(vet); vet.geometry.dispose(); vet = null } if (!p) return ve(); const k = new Khoi, q = lon(p, 1.02); k.tuong(q, y0, y1, mauc('#e31b23'), 0); k.mat(q, y1, mauc('#e31b23'), 0); vet = k.luoi(new THREE.MeshBasicMaterial({ color: '#e31b23', transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide })); vet.castShadow = false; vet.renderOrder = 3; sc.add(vet); ve() }
const anhBo = b => `mb/${b.mb}.webp?v=2`;
// căn u trên bản vẽ tầng b: phóng vào căn, làm mờ các căn khác
const svgCan = (b, u, r) => { const X = u.q.map(p => p[0]), Y = u.q.map(p => p[1]), k = r ? 40 : 14, x = Math.max(0, Math.min(...X) - k), y = Math.max(0, Math.min(...Y) - k), w = Math.min(b.w, Math.max(...X) + k) - x, h = Math.min(b.h, Math.max(...Y) + k) - y, d = 'M' + u.q.map(q => q.join(' ')).join('L') + 'Z';
  return `<svg class="cc" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="Mặt bằng căn ${u.ma}"><image href="${anhBo(b)}" width="${b.w}" height="${b.h}"/><path d="${d}" fill="${MPN[u.pn]}" fill-opacity=".3"/><path fill="#fff" fill-opacity="${r ? .62 : .8}" fill-rule="evenodd" d="M${x} ${y}h${w}v${h}h${-w}Z${d}"/><path d="${d}" fill="none" stroke="#e31b23" stroke-width="3" stroke-linejoin="round"/></svg>` };
function xem(html, ten, src) { const z = $('#phong'); z.querySelector('.hinh').innerHTML = html; z.querySelector('b').textContent = ten; z.querySelector('a').href = src; z.hidden = false; z.querySelector('button').focus() }
function the(ten, phu, ma, hang, anh) { const q = quy[ma], s = q && ST[q.tt]; const c = $('#card'); c.innerHTML = `<div class="hd"><div><h2>${esc(ten)}</h2><div>${esc(phu)}</div></div><button class="x" type="button" aria-label="Đóng">×</button></div><div class="bd">${s ? `<span class="bg ${q.tt}" style="--c:${s[1]}">${s[0]}</span>` : ''}<dl>${hang.filter(h => h[1]).map(h => `<dt>${esc(h[0])}</dt><dd>${esc(h[1])}</dd>`).join('')}${q && q.tt !== 'ban' ? `<dt>Giá</dt><dd>${esc(gia(q.gia) || 'Liên hệ')}</dd>` : ''}</dl>${anh ? `<button type="button" class="mbc" aria-label="Phóng to mặt bằng căn ${esc(ma)}">${svgCan(anh[0], anh[1])}<span>Bấm để phóng to</span></button>` : ''}${q && q.ghi_chu ? `<p class="mo">${esc(q.ghi_chu)}</p>` : ''}<div class="nut"><button class="bt" type="button" id="cp">Sao chép link căn</button></div></div>`; c.style.display = 'block'; c.scrollTop = 0; co(); c.querySelector('.x').onclick = dong; const im = c.querySelector('.mbc'); if (im) im.onclick = () => xem(svgCan(anh[0], anh[1], 1), 'Mặt bằng căn ' + ma, anhBo(anh[0]))
  $('#cp').onclick = async e => { const u = location.origin + location.pathname + '?can=' + encodeURIComponent(ma); try { await navigator.clipboard.writeText(u); e.target.textContent = 'Đã sao chép' } catch (_) { prompt('Link căn', u) } }; history.replaceState(null, '', '?can=' + encodeURIComponent(ma)) }
function dong() { $('#card').style.display = 'none'; co(); chon = null; danh(); moBT(-1, -1); history.replaceState(null, '', location.pathname); document.querySelectorAll('.row.on,#mb .on').forEach(e => e.classList.remove('on')) }
const SD = { DL: '978,76', SLG: '798,28', SL: '546,13' }, PNG = { DL: 7, SLG: 5, SL: 4 };
const KT = { DL: ['19,485 × 13,985 m', '17,5 × 10,3 m', '17,5 × 12,5 m', '17,5 × 10,95 m', '14 × 10,9 m'], SLG: ['11,6 × 15 m', '11,63 × 11,03 m', '11,63 × 15,03 m', '11,63 × 15,03 m', '11,63 × 11,93 m'], SL: ['8,55 × 12,9 m', '8,53 × 14,03 m', '8,53 × 14,03 m', '8,53 × 14,03 m', '8,53 × 12,93 m'] };
const CN = { DL: ['Giải trí, bar, kỹ thuật, WC', 'Phòng khách, phòng ăn, bếp, hút thuốc, 1 phòng ngủ, gia nhân, hồ bơi, 2 chỗ đỗ xe', '3 phòng ngủ, thay đồ, ban công', '3 phòng ngủ, ban công', 'Phòng thờ, phơi và thể thao, kỹ thuật, sân vườn'], SLG: ['Giải trí, karaoke, kho rượu, gia nhân', 'Phòng khách, phòng ăn, bếp, 1 phòng ngủ, hồ bơi, chỗ đỗ xe', 'Sinh hoạt chung, 2 phòng ngủ, thay đồ', 'Sinh hoạt chung, 2 phòng ngủ, thay đồ', 'Phòng thờ, thể thao, kỹ thuật, sân'], SL: ['Giải trí, sauna, WC', 'Phòng khách, phòng ăn, bếp, hút thuốc, gia nhân, chỗ đỗ xe', 'Sinh hoạt chung, 2 phòng ngủ, thay đồ', 'Giải trí, 2 phòng ngủ, thay đồ', 'Phòng thờ, thể thao, kỹ thuật, giặt phơi, 2 sân'] }, TT5 = ['Hầm', 'Tầng 1', 'Tầng 2', 'Tầng 3', 'Tầng 4'];
let tangBT = 1; const tenMau = m => (m.startsWith('DL') ? 'Đơn lập ' : 'Song lập ') + m.slice(-2);
function chonLo(i, b, k = 1) { const l = LO[i], L = l.l; chon = l.ma; tangBT = k; moBT(i, l.m ? k : -1); if (l.m) danh(); else danh(l.p, .3, kieu === '2d' ? .8 : HB[4] + 2.4);
  const hv = l.m ? new THREE.Vector3(l.y[0] * .3, 1, l.y[1] * .3).normalize() : xuoi(.74); hv.ban = [l.m ? l.y[0] : -U3[0], l.m ? l.y[1] : -U3[1]];
  the('Biệt thự ' + l.ma.slice(3), LOAI[L] + (l.m ? ', mẫu ' + tenMau(l.m) : '') + ' · The Victoria', l.ma, [['Diện tích đất', so(l.dt) + ' m²'], ['Tổng DT sử dụng', l.m ? SD[L] + ' m²' : ''], ['Kích thước lô', l.m ? `${so(l.mt)} × 22,5 m` : ''], ['Hướng cửa chính', l.h], ['Số tầng', l.m ? '1 hầm, 4 tầng' : ''], ['Phòng ngủ', l.m ? PNG[L] + ' phòng' : ''], ['Sở hữu', 'Lâu dài']]);
  const bd = $('#card .bd'), dl = bd.querySelector('dl'); dl.insertAdjacentHTML('afterend', l.m ? `<div class="tg5" role="group" aria-label="Chọn tầng">${TT5.map((t, j) => `<button type="button" data-k="${j}" aria-pressed="${j === k}">${t}</button>`).join('')}</div><button type="button" class="mbc" aria-label="Phóng to mặt bằng"><img src="${anhMau(l.m, k)}" alt="Mặt bằng ${TT5[k]}"><span>${TT5[k]}: ${KT[L][k]}. Bấm để phóng to</span></button><p class="mo">${CN[L][k]}</p>` : '<p class="mo">Lô ghép, chưa có bản vẽ nhà.</p>');
  if (l.m) { bd.querySelector('.tg5').onclick = e => { const t = e.target.closest('button'); if (t) { const y = $('#card').scrollTop; chonLo(i, false, +t.dataset.k); $('#card').scrollTop = y } }; bd.querySelector('.mbc').onclick = () => xem(`<img src="${anhMau(l.m, k)}" alt="Mặt bằng ${TT5[k]}">`, `Biệt thự ${l.ma.slice(3)}, ${TT5[k].toLowerCase()}`, anhMau(l.m, k)) }
  if (b) bay(l.tam, kieu === '2d' ? 62 : 58, kieu === '2d' ? 0 : 3, hv); document.querySelectorAll('.row').forEach(r => r.classList.toggle('on', +r.dataset.i === i)) }
function chonCan(id, f, ma, b) { const T = TOA[id], t = T.t, bo = boTang(t, f), u = bo && bo.can.find(x => x.ma === ma); if (!u) return; moToa(id, f, false); chon = maCan(t, f, u); const y = kieu === '2d' ? .5 : yTang(f); danh(u.p, y + .22, y + (kieu === '2d' ? .3 : 1.6));
  const of = /^OFT/.test(u.cu); the(chon, `${of ? 'Officetel ' : ''}${TEN[u.pn]} · ${t.ten} · tầng ${tangChu(f)}`, chon, [['DT tim tường', u.tt ? so(u.tt) + ' m²' : ''], ['DT thông thủy', u.tn ? so(u.tn) + ' m²' : ''], ['Hướng thoáng', u.h], ['Căn số', u.ma], ['Mã cũ', u.pn === 'P' ? '' : u.cu], ['Sở hữu', of ? '50 năm (officetel)' : 'Lâu dài']], [bo, u]); document.querySelectorAll('#mb polygon').forEach(p => p.classList.toggle('on', p.dataset.u === ma)); if (b) bay(tam(u.p), kieu === '2d' ? 62 : 54, y, xuoi(.74)) }
const ray = new THREE.Raycaster, ch = new THREE.Vector2; let xu = null;
cv.addEventListener('pointerdown', e => xu = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null);
cv.addEventListener('pointerup', e => { if (!xu || Math.hypot(e.clientX - xu[0], e.clientY - xu[1]) > 7 || performance.now() - xu[2] > 600) return; const r = cv.getBoundingClientRect(); ch.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(ch, cam);
  const ds = []; for (const k in TOA) { if (kieu === '3d') ds.push(...TOA[k].luoi); if (TOA[k].san) ds.push(TOA[k].san.children[0]) } ds.push(mSan); if (kieu === '3d') ds.push(mNha, mMai);
  for (const h of ray.intersectObjects(ds, false)) { const t = h.object.userData.toa, i = h.object.userData.id[h.faceIndex];
    if (!t) return tab('thap'), chonLo(i);
    const T = TOA[t.id], sn = h.object.userData.tang; if (T.cat !== null && !sn && h.point.y > T.cat + .03) continue;
    if (sn) { const u = boTang(t, sn).can[i]; return u && (tab('cao'), chonCan(t.id, sn, u.ma)) }
    const f = Math.min(t.tang, Math.floor((h.point.y - H0) / HT) + 2); tab('cao'); if (h.point.y < H0 || i < 0 || !boTang(t, f)) return moToa(t.id);
    const g = t.bo[0].can[i], c = tam(g.p), u = boTang(t, f).can.find(u => trong(u.p, c[0], c[1])) ;  return u ? chonCan(t.id, f, u.ma) : moToa(t.id, f) }
  dong() });

/* ---------- bảng bên ---------- */
function tab(n) { document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === n)); $('#pThap').hidden = n !== 'thap'; $('#pCao').hidden = n !== 'cao'; $('#pTin').hidden = n !== 'tin'; if (n === 'thap') { for (const k in TOA) if (TOA[k].f) chuSan(TOA[k].t, 0); haToa() } else moBT(-1, -1); if (n === 'cao' && !toa) veCao('A1', 0) }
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
const haToa = () => capNhat();
function moToa(id, f, b = true) { if ($('#pCao').hidden) tab('cao'); for (const k in TOA) if (k !== id && TOA[k].f) chuSan(TOA[k].t, 0); const t = TOA[id].t; if (f !== undefined && f !== TOA[id].f) chuSan(t, f); haToa(); veCao(id, TOA[id].f); if (b) { const f1 = TOA[id].f, h2 = kieu === '2d', rong = (id === 'A1' ? 112 : 92) / (.6887 * Math.min(cam.aspect, 2.4)); if (f1 || h2) bay(t.tam, Math.max(62, rong), h2 ? 0 : yTang(f1), xuoi(.76)); else bay(t.tam, nhe ? 420 : 330, TOA[id].cao * .48) } }
function veCao(id, f) { toa = id; tangXem = f; const t = TOA[id].t, dsT = dsTang(t), b = boTang(t, f) || t.bo[0], cu = $('#pCao').scrollTop;
  const gonT = fl => { const r = []; fl.forEach(x => { const c = r.at(-1); c && c[1] === x - 1 ? c[1] = x : r.push([x, x]) }); return r.map(([a, b]) => a === b ? tangChu(a) : tangChu(a) + '–' + tangChu(b)).join(', ') };
  $('#pCao').innerHTML = `<div class="toa">${D.toa.map(x => `<button type="button" data-toa="${x.id}" aria-pressed="${x.id === id}">${x.id}<small>${x.tang} tầng</small></button>`).join('')}</div>
  <div class="tang"><button type="button" data-d="-1" aria-label="Xuống một tầng">−</button><select id="sT" aria-label="Chọn tầng"><option value="0">Cả tòa</option>${dsT.map(i => `<option value="${i}" ${i === f ? 'selected' : ''}>Tầng ${tangChu(i)}</option>`).join('')}</select><input type="range" id="rT" min="2" max="${dsT.at(-1)}" value="${f || dsT.at(-1)}" aria-label="Kéo chọn tầng"><button type="button" data-d="1" aria-label="Lên một tầng">+</button></div>
  <svg id="mb" viewBox="0 0 ${b.w} ${b.h}" role="group" aria-label="Mặt bằng ${t.ten}"><image href="${anhBo(b)}" width="${b.w}" height="${b.h}"/>${b.can.map(u => { const s = f && tt(maCan(t, f, u)), c = tam(u.q); return `<polygon data-u="${u.ma}" tabindex="0" role="button" aria-label="Căn ${u.ma}" fill="${s ? ST[s][1] : MPN[u.pn]}" points="${u.q.map(q => q.join()).join(' ')}"/><text x="${c[0]}" y="${c[1]}">${u.ma}</text>` }).join('')}</svg>
  <button type="button" class="bt rong" id="toB">Phóng to bản vẽ mặt bằng</button>
  <table class="bc"><thead><tr><th>Căn</th><th>Loại</th><th>Tim tường</th><th>Thông thủy</th></tr></thead><tbody>${b.can.map(u => `<tr data-u="${u.ma}"><td>${u.ma}</td><td>${u.pn === 'P' ? 'Penthouse' : u.pn + 'PN' + (/^OFT/.test(u.cu) ? ' OFT' : '')}</td><td>${u.tt ? so(u.tt) : '–'}</td><td>${u.tn ? so(u.tn) : '–'}</td></tr>`).join('')}</tbody></table>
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
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
{ const MA_LO = new Map(LO.map(l => [l.ma, l])); window.SangCan?.ba(cv, cam, () => { const l = chon && MA_LO.get(chon); return !l ? null : vet ? [vet] : [l.p.flatMap(([x, z]) => [[x, .3, z], [x, kieu === '2d' ? .3 : HB[4] + 2, z]])] }) }
