// Sa bàn 3D The Forest Resort – Flamingo Cổ Loa City trên ảnh vệ tinh Esri.
// sa-ban.json dựng từ tờ tổng mặt bằng trong brochure chủ đầu tư (anh Hiếu chụp 26/12/2026), xem tools/flamingo-co-loa/DOC.md. Đơn vị mét quanh `tam`; x đông, z nam.
// lo[]: { t dòng sản phẩm, p 4 góc (2 góc đầu là mặt trước), g căn đầu/cuối dãy }. Brochure KHÔNG in mã căn, diện tích từng lô: không tự đặt mã.
// Mặt tiền, mái nhà ốp ảnh op-nha.webp cắt từ mẫu nhà trong brochure (hàng trên mặt tiền, hàng dưới mặt bằng tầng mái).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm';
import { toNuoc } from '/assets/mat-nuoc.js?v=19';
const $ = s => document.querySelector(s), RR = 20037508.342789244, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const K = await fetch('sa-ban.json?v=4').then(r => r.json());
export const LOAI = {
  FS: { ten: 'Forest Shophouse', mau: '#f2b632', id: 'forest-shophouse', dt: '84 – 168 m²', mt: [0, 1], mai: 0, tt: [['Diện tích điển hình', '84 m²'], ['Mật độ xây dựng', '100%'], ['Diện tích xây dựng (dự kiến)', '84 m²'], ['Tổng diện tích sàn (dự kiến)', '336 m²']] },
  GT: { ten: 'Green Townhouse', mau: '#4f86d6', id: 'green-townhouse', dt: '70 – 112 m²', mt: [6, 7], mai: 3, tt: [['Diện tích điển hình', '70 m²'], ['Mật độ xây dựng', '100%'], ['Diện tích xây dựng (dự kiến)', '70 m²'], ['Tổng diện tích sàn (dự kiến)', '280 m²']] },
  IV: { ten: 'Island Villa', mau: '#2fae74', id: 'island-villa', dt: '144 m²', mt: [8, 9], mai: 4, tt: [['Diện tích điển hình', '144 m²'], ['Mật độ xây dựng', '81%'], ['Diện tích xây dựng (dự kiến)', '116,64 m²'], ['Tổng diện tích sàn (dự kiến)', '466,56 m²']] },
  GV: { ten: 'Grand Island Villa', mau: '#8fd62e', id: 'grand-island-villa', dt: '192 m²', mt: [10], mai: 5, tt: [['Diện tích điển hình', '192 m²'], ['Mật độ xây dựng', '71,5%'], ['Diện tích xây dựng (dự kiến)', '137,28 m²'], ['Tổng diện tích sàn (dự kiến)', '549,12 m²']] },
  FT: { ten: 'Floating Townhouse', mau: '#ee7a2f', id: 'floating-townhouse', dt: '96 – 108 m²', mt: [2, 3], mai: 1, tt: [['Diện tích điển hình', '96 m²'], ['Mật độ xây dựng', '94%'], ['Diện tích xây dựng (dự kiến)', '90,24 m²'], ['Tổng diện tích sàn (dự kiến)', '360,96 m²']] },
  BS: { ten: 'Boulevard Shophouse', mau: '#e0416a', id: 'boulevard-shophouse', dt: '84 – 108 m²', mt: [4, 5], mai: 2, tt: [['Diện tích điển hình', '84 m²'], ['Mật độ xây dựng', '100%'], ['Diện tích xây dựng (dự kiến)', '84 m²'], ['Tổng diện tích sàn (dự kiến)', '336 m²']] },
};
const DEM = {}; for (const l of K.lo) DEM[l.t] = (DEM[l.t] || 0) + 1;
export const TIEN_ICH = [
  { n: 1, ten: 'The Central Rock Park', mo: 'Công viên nghệ thuật Rock Park giữa hồ, công trình vòm trắng, bãi cỏ sự kiện và đường dạo ven nước.', p: [41, 28, -29], anh: 'cong-vien-anh-sang' },
  { n: 2, ten: 'Lifestyle Shopping Complex', mo: 'Trung tâm thương mại điểm đến, mái xanh nhiều tầng.', anh: 'trung-tam-thuong-mai' },
  { n: 3, ten: 'Premium Residences & Suites', mo: 'Forest In The Sky, căn hộ dịch vụ cao cấp cạnh Rock Park.', anh: null },
  { n: 4, ten: 'Forest In The Sky – Flamingo Cổ Loa', mo: 'Căn hộ cao cấp mặt đường Cao Lỗ.', anh: 'can-ho-forest-in-the-sky' },
  { n: 5, ten: 'Trường liên cấp quốc tế K-12', mo: 'Integrated K-12 School.', anh: 'truong-lien-cap' },
  { n: 6, ten: 'Trung tâm Văn hóa Nghệ thuật Lạc Việt Heritage', mo: 'Bảo tàng, không gian văn hóa nghệ thuật.', anh: null },
  { n: 7, ten: 'Bệnh viện Đa khoa Công nghệ cao An Tuệ', mo: 'Bệnh viện đa khoa trong dự án.', anh: 'benh-vien-an-tue' },
  { n: 8, ten: 'Flamingo Social Housing', mo: 'Forest In The Sky, nhà ở xã hội xanh và thông minh.', anh: 'nha-o-xa-hoi' },
];
const trungBinh = p => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);
for (const c of K.kh) { const t = TIEN_ICH[c.n - 1], cs = c.p.map(trungBinh), g = trungBinh(cs); t.p = [g[0], c.tang * c.cao + 10, g[1]]; t.ve = c }

// ---------- khung vẽ
const box = $('#g3'), W = () => box.clientWidth || 1, H = () => box.clientHeight || 1;
const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
r.domElement.id = 'cv'; const nhanC = document.createElement('canvas'); nhanC.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2'; box.appendChild(nhanC);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xd5e4ee); scene.fog = new THREE.Fog(0xd5e4ee, 1600, 4200);
const cam = new THREE.PerspectiveCamera(36, W() / H(), 3, 7000);
scene.add(new THREE.HemisphereLight(0xffffff, 0xb0a890, 2.1)); const sun = new THREE.DirectionalLight(0xfff0d6, 2); sun.position.set(400, 520, 260); scene.add(sun);
const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .47; ctl.minDistance = 30; ctl.maxDistance = 2600; ctl.zoomToCursor = true;
let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
const AN = r.capabilities.getMaxAnisotropy(), bas = o => new THREE.MeshBasicMaterial({ toneMapped: false, ...o }), lam = o => new THREE.MeshLambertMaterial(o);
const tai = u => { const t = new THREE.TextureLoader().load(u, can); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = AN; return t };

// ---------- nền vệ tinh Esri
const dat = new THREE.Mesh(new THREE.CircleGeometry(4200, 48), bas({ color: 0x77806a })); dat.rotation.x = -Math.PI / 2; dat.position.y = -14; scene.add(dat);
const tl = new THREE.TextureLoader(); tl.setCrossOrigin('anonymous');
const oVT = (z, bk, y, tu) => { const T = 2 * RR / 2 ** z, k = T / K.km, i0 = Math.floor((K.tam[0] + RR) / T), j0 = Math.floor((RR - K.tam[1]) / T), n = Math.ceil(bk / k);
  for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) {
    const cx = ((i + .5) * T - RR - K.tam[0]) / K.km, cz = (K.tam[1] - (RR - (j + .5) * T)) / K.km; if (Math.hypot(cx, cz) > bk + k * .5) continue;
    tl.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`, t => { toNuoc(t, z, i, j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = AN;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(k + .3, k + .3), bas({ map: t, color: 0xe9e8e2 })); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.renderOrder = tu; scene.add(m); can() }, undefined, () => { }) } };
oVT(15, 3000, -6, -3); oVT(17, 1050, -.6, -2);

// ---------- tổng mặt bằng chủ đầu tư, cắt sát ranh
const [x0, z0, x1, z1] = K.khung, uvN = (x, z) => [(x - x0) / (x1 - x0), 1 - (z - z0) / (z1 - z0)];
const nenM = bas({ map: tai('nen-tmb-nho.webp?v=3'), transparent: true, depthWrite: false }), nen = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), nenM);
nen.rotation.x = -Math.PI / 2; nen.position.set((x0 + x1) / 2, .1, (z0 + z1) / 2); nen.renderOrder = 1; scene.add(nen);
const maiKhu = bas({ map: nenM.map });
new THREE.TextureLoader().load('nen-tmb.webp?v=3', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = AN; nenM.map = maiKhu.map = t; can() });
const ranh = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(K.ranh.map(([x, z]) => V3(x, .6, z))), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9 })); ranh.renderOrder = 2; scene.add(ranh);

// ---------- nhà thấp tầng: gộp một khối, mỗi căn nhớ khoảng đỉnh để đổi màu
const CAO = 13.6, nha = new THREE.Group(); scene.add(nha);
const G = { op: { p: [], u: [], c: [] }, tr: { p: [], c: [] } };           // op: ảnh atlas; tr: khối trơn
const tq = (g, a, b, c, d, u) => { g.p.push(...a, ...b, ...c, ...a, ...c, ...d); if (g.u) g.u.push(u[0], u[2], u[1], u[2], u[1], u[3], u[0], u[2], u[1], u[3], u[0], u[3]); return 6 };
const oA = (cot, hang) => { const e = .003; return [cot / 11 + e, (cot + 1) / 11 - e, hang ? .004 : .504, hang ? .496 : .996] };
const ban = [], tron = [], C0 = new THREE.Color();
const mau6 = (g, n, h, s = 1) => { C0.set(h); for (let i = 0; i < n; i++) g.c.push(C0.r * s, C0.g * s, C0.b * s) };
const hop3 = (q, y0, y1, h) => { const g = G.tr; q.forEach((a, i) => { const b = q[(i + 1) % 4], s = i % 2 ? .82 : .95; tq(g, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); mau6(g, 6, h, s) }); tq(g, ...q.map(a => [a[0], y1, a[1]])); mau6(g, 6, h) };
K.lo.forEach((l, k) => {
  const L = LOAI[l.t], [a, b, c, d] = l.p, bt = l.t === 'IV' || l.t === 'GV', tr = bt ? .13 : .06, sau = bt ? .12 : .02, hg = bt ? .05 : 0;
  const P = (u, v) => { const x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, X = d[0] + (c[0] - d[0]) * u, Z = d[1] + (c[1] - d[1]) * u; return [x + (X - x) * v, z + (Z - z) * v] };   // u ngang, v từ mặt trước ra sau
  const n = [P(hg, tr), P(1 - hg, tr), P(1 - hg, 1 - sau), P(hg, 1 - sau)], nguoc = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0;   // true: đứng ngoài nhìn vào mặt trước thì a ở bên phải
  const b0 = G.op.p.length / 3, t0 = G.tr.p.length / 3, o = L.mt[k % L.mt.length], mt = (p, q) => { const u = oA(o, 0), [e, f] = nguoc ? [q, p] : [p, q]; tq(G.op, [e[0], 0, e[1]], [f[0], 0, f[1]], [f[0], CAO, f[1]], [e[0], CAO, e[1]], u); mau6(G.op, 6, '#ffffff') };
  mt(n[0], n[1]); mt(n[2], n[3]);
  { const u = oA(L.mai, 1), [e, f, g, h] = nguoc ? [n[1], n[0], n[3], n[2]] : n; tq(G.op, [e[0], CAO, e[1]], [f[0], CAO, f[1]], [g[0], CAO, g[1]], [h[0], CAO, h[1]], u); mau6(G.op, 6, '#ffffff') }
  for (const [p, q] of [[n[1], n[2]], [n[3], n[0]]]) for (let y = 0; y < 4; y++) { const h = CAO / 4; tq(G.tr, [p[0], y * h, p[1]], [q[0], y * h, q[1]], [q[0], y * h + h * .84, q[1]], [p[0], y * h + h * .84, p[1]]); mau6(G.tr, 6, '#cdbfa6', .95); tq(G.tr, [p[0], y * h + h * .84, p[1]], [q[0], y * h + h * .84, q[1]], [q[0], y * h + h, q[1]], [p[0], y * h + h, p[1]]); mau6(G.tr, 6, '#5f7f45') }
  const vi0 = G.tr.p.length / 3; n.forEach((p, i) => { const q = n[(i + 1) % 4], m = trungBinh(n), ra = v => [v[0] + (v[0] - m[0]) * .03, v[1] + (v[1] - m[1]) * .03], [p2, q2] = [ra(p), ra(q)]; tq(G.tr, [p2[0], CAO - .7, p2[1]], [q2[0], CAO - .7, q2[1]], [q2[0], CAO + .8, q2[1]], [p2[0], CAO + .8, p2[1]]); mau6(G.tr, 6, L.mau); tq(G.tr, [p2[0], CAO + .8, p2[1]], [q2[0], CAO + .8, q2[1]], [q[0] + (m[0] - q[0]) * .05, CAO + .8, q[1] + (m[1] - q[1]) * .05], [p[0] + (m[0] - p[0]) * .05, CAO + .8, p[1] + (m[1] - p[1]) * .05]); mau6(G.tr, 6, L.mau) });
  const vi1 = G.tr.p.length / 3;
  if (l.t !== 'IV' && l.t !== 'GV') { const s = (u, v, w) => [P(u, v), P(u + w, v), P(u + w, v + .03), P(u, v + .03)]; hop3([P(.02, tr), P(.98, tr), P(.98, tr + .2), P(.02, tr + .2)], CAO + 3.1, CAO + 3.4, '#6b4a34'); hop3(s(.04, tr + .16, .05), CAO, CAO + 3.1, '#4c3a2d'); hop3(s(.9, tr + .16, .05), CAO, CAO + 3.1, '#4c3a2d') }
  l.r = [b0, G.op.p.length / 3, t0, G.tr.p.length / 3, vi0, vi1]; l.c = trungBinh(l.p); l.k = k;
});
const khoi = (g, m) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3)); if (g.u) b.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); b.userData.goc = new Float32Array(b.attributes.color.array); const o = new THREE.Mesh(b, m); nha.add(o); return o };
const mOp = khoi(G.op, bas({ map: tai('op-nha.webp?v=1'), vertexColors: true, side: THREE.DoubleSide })), mTr = khoi(G.tr, bas({ vertexColors: true, side: THREE.DoubleSide }));
// tấm lô để bấm và tô viền
const tam = (ds, y) => { const p = []; ds.forEach(l => { const [a, b, c, d] = l.p.map(q => [q[0], y, q[1]]); p.push(...a, ...b, ...c, ...a, ...c, ...d) }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g };
const mLo = new THREE.Mesh(tam(K.lo, .3), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); scene.add(mLo);
const sang = new THREE.Mesh(new THREE.BufferGeometry(), bas({ color: 0xe31b23, transparent: true, opacity: .78, depthWrite: false, side: THREE.DoubleSide })); sang.renderOrder = 5; sang.visible = false; scene.add(sang);
const locM = new THREE.Mesh(new THREE.BufferGeometry(), bas({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide })); locM.renderOrder = 4; locM.visible = false; scene.add(locM);

// ---------- công trình lớn: hình khối theo tổng mặt bằng, chiều cao minh họa
const caoTang = new THREE.Group(); scene.add(caoTang); const bamKh = [];
const matKinh = (c1, c2, xanh) => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 3 ? c2 : '#f0cf90'; x.globalAlpha = i % 3 ? .75 : .6; x.fillRect(i * 32 + 4, 22, 24, 74); x.globalAlpha = 1; x.fillStyle = '#26333c'; x.fillRect(i * 32 + 15, 22, 2, 74) }
  x.fillStyle = '#e9e4d8'; x.fillRect(0, 98, 256, 30); x.fillStyle = xanh; for (let i = 0; i < 90; i++) { x.beginPath(); x.arc((i * 47) % 256, 92 + (i * 13) % 17, 5 + i % 6, 0, 7); x.fill() }
  x.fillStyle = '#d9699a'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc((i * 71) % 256, 97 + i % 5, 2.4, 0, 7); x.fill() }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = AN; return t };
const kA = matKinh('#3d4a4c', '#8fb0ba', '#4a7a30'), kB = matKinh('#c9bda6', '#7f9aa8', '#5b8a3f');
for (const c of K.kh) { const h = c.tang * c.cao;
  c.p.forEach((p, j) => { const cao = c.n === 5 ? [16, 12, 16, 12, 9][j] : c.n === 7 ? [18, 30, 18][j] : c.n === 2 ? [15, 12, 20][j] : h, P = [], U = [], t = c.n === 3 || c.n === 4 || c.n === 8 ? kA : kB;
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]) / 14, v = Math.round(cao / c.cao); P.push(a[0], 0, a[1], b[0], 0, b[1], b[0], cao, b[1], a[0], 0, a[1], b[0], cao, b[1], a[0], cao, a[1]); U.push(0, 0, d, 0, d, v, 0, 0, d, v, 0, v) });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, lam({ map: t, side: THREE.DoubleSide })); m.userData.n = c.n; caoTang.add(m); bamKh.push(m);
    const s = new THREE.ShapeGeometry(new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)))), q = s.attributes.position, uv = []; for (let i = 0; i < q.count; i++) uv.push(...uvN(q.getX(i), -q.getY(i))); s.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); s.rotateX(-Math.PI / 2); s.translate(0, cao + .05, 0);
    const mm = new THREE.Mesh(s, maiKhu); mm.userData.n = c.n; caoTang.add(mm); bamKh.push(mm) }) }
{ const d = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI * .5), lam({ color: 0xf6f3ec })); d.scale.set(12.5, 8.5, 11); d.position.set(K.trung[0], 0, K.trung[1]); d.userData.n = 1; caoTang.add(d); bamKh.push(d) }
// ---------- cây theo tán vẽ trên tổng mặt bằng + cây trên mái
const cay = new THREE.Group(); scene.add(cay);
{ const g = new THREE.IcosahedronGeometry(1, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const s = .86 + ((Math.sin(q.getX(i) * 91 + q.getY(i) * 47 + q.getZ(i) * 13) * 43758) % 1) * .12; q.setXYZ(i, q.getX(i) * s, q.getY(i) * s, q.getZ(i) * s) } g.computeVertexNormals();
  const mai = K.lo.flatMap(l => { const [a, b, c, d] = l.p, P = (u, v) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v]; return [[...P(.12, .5), .8, CAO + .6], [...P(.86, .86), .95, CAO + .6], [...P(.5, .02), .8, .5]] });
  const ds = [...K.cay.map(c => [...c, 0]), ...mai], m = new THREE.InstancedMesh(g, lam({ color: 0xffffff }), ds.length), M = new THREE.Matrix4(), c = new THREE.Color();
  ds.forEach(([x, z, k, y], i) => { const f = (i * 37 % 17) / 17, kk = k * (.85 + f * .35); M.makeScale(kk, kk * 1.15, kk); M.setPosition(x, y + kk * (y ? .8 : 1.35), z); m.setMatrixAt(i, M); c.setHSL(.25 + f * .05, .46 + f * .1, .13 + f * .055); if (!y && i % 41 === 0) c.setHSL(.92, .45, .52); m.setColorAt(i, c) }); cay.add(m) }

// ---------- camera
let bayId = 0;
const bay = (toi, tu, nhanh) => { const id = ++bayId; if (nhanh) { ctl.target.copy(toi); cam.position.copy(tu); ctl.update(); return can() }
  const a = ctl.target.clone(), b = cam.position.clone(), t0 = performance.now(); (function f() { if (id !== bayId) return; const k = Math.min(1, (performance.now() - t0) / 850), e = k * k * (3 - 2 * k); ctl.target.lerpVectors(a, toi, e); cam.position.lerpVectors(b, tu, e); ctl.update(); can(); if (k < 1) requestAnimationFrame(f) })() };
r.domElement.addEventListener('pointerdown', () => { bayId++ });
const vua = (pts, huong, nhanh, le = [.93, .8]) => {     // lùi vừa đủ để thấy trọn các điểm
  const c2 = cam.clone(), d = huong.clone().normalize(), m = V3((Math.min(...pts.map(p => p[0])) + Math.max(...pts.map(p => p[0]))) / 2, 0, (Math.min(...pts.map(p => p[1])) + Math.max(...pts.map(p => p[1]))) / 2), v = V3(); let D = 60, xo = 0, yo = 0;
  for (let l = 0; l < 3; l++) { let a = 40, b = 5000; for (let i = 0; i < 22; i++) { D = (a + b) / 2; c2.position.copy(m).addScaledVector(d, D); c2.lookAt(m); c2.updateMatrixWorld(); let X0 = 9, X1 = -9, Y0 = 9, Y1 = -9; for (const p of pts) { v.set(p[0], 0, p[1]).project(c2); X0 = Math.min(X0, v.x); X1 = Math.max(X1, v.x); Y0 = Math.min(Y0, v.y); Y1 = Math.max(Y1, v.y) } xo = (X0 + X1) / 2; yo = (Y0 + Y1) / 2; (X1 - X0) / 2 > le[0] || (Y1 - Y0) / 2 > le[1] ? a = D : b = D }
    const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(xo, yo + .04), c2); const q = V3(); if (rc.ray.intersectPlane(new THREE.Plane(V3(0, 1, 0), 0), q)) m.copy(q) }
  bay(m.clone(), m.clone().addScaledVector(d, D), nhanh) };
let tren = false; const doc = () => W() / H() < .95;
const HG = () => tren ? V3(doc() ? 0 : .002, 1, doc() ? .002 : 0) : doc() ? V3(.12, .95, .78) : V3(.86, .62, .1);   // màn ngang nhìn từ phía đông như phối cảnh chủ đầu tư
const toanCanh = nhanh => vua(K.ranh, HG(), nhanh);
const toiLoai = t => vua(K.lo.filter(l => l.t === t).flatMap(l => l.p), HG(), false, [.86, .72]);
const toiDiem = (x, z, xa = 150) => { const h = cam.position.clone().sub(ctl.target).setLength(xa); if (!tren && h.y / xa < .35) h.y = xa * .4; const m = V3(x, 4, z); bay(m, m.clone().add(h)) };

// ---------- chọn, lọc
let chon = null, loai = null;
const toMau = () => { for (const [o, i0] of [[mOp, 0], [mTr, 2]]) { const c = o.geometry.attributes.color, g = o.geometry.userData.goc; c.array.set(g); for (const l of K.lo) if (loai && l.t !== loai && l !== chon) for (let i = l.r[i0] * 3; i < l.r[i0 + 1] * 3; i++) c.array[i] = .3 + g[i] * .28; if (chon && i0) for (let i = chon.r[4]; i < chon.r[5]; i++) { c.array[i * 3] = .9; c.array[i * 3 + 1] = .06; c.array[i * 3 + 2] = .09 } c.needsUpdate = true }
  sang.visible = !!chon; if (chon) { sang.geometry.dispose(); sang.geometry = tam([chon], tren ? .5 : CAO + 1.2); sang.material.opacity = tren ? .7 : .5 }
  locM.visible = !!loai && tren; if (locM.visible) { locM.geometry.dispose(); locM.geometry = tam(K.lo.filter(l => l.t !== loai), .45) } can() };

// ---------- nhãn (canvas, tự ẩn khi chồng nhau, thu nhỏ khi lùi xa)
const giua = (t, f = () => true) => trungBinh(K.lo.filter(l => l.t === t).filter(f).map(l => l.c));
const NH = [...['IV', 'FT', 'BS'].map(t => [t, giua(t)]), ['FS', giua('FS', l => l.d < 8)], ['GT', giua('GT', l => l.d < 20)], ['GV', K.lo.filter(l => l.t === 'GV').sort((a, b) => b.c[0] - a.c[0])[0].c]].map(([t, c]) => ({ k: 'l', t, x: c[0], y: 24, z: c[1], c1: LOAI[t].ten, c2: LOAI[t].dt }));
const NT = TIEN_ICH.map(t => ({ k: 't', n: t.n, x: t.p[0], y: t.p[1], z: t.p[2], c1: t.ten.replace('Trung tâm Văn hóa Nghệ thuật ', '').replace('Bệnh viện Đa khoa Công nghệ cao', 'Bệnh viện').replace('Forest In The Sky – ', 'Căn hộ '), t }));
const NK = [[-317, -460, 'Hồ và công viên thành phố'], [115, 128, 'Đường Cao Lỗ'], [-190, -40, 'Làng Uy Nỗ'], [150, -224, 'Đường sắt Hà Nội – Lào Cai']].map(([x, z, c]) => ({ k: 'k', x, y: 3, z, c1: c }));
let vung = [];
const ve2d = () => { const w = W(), h = H(), dp = Math.min(devicePixelRatio || 1, 2); if (nhanC.width !== Math.round(w * dp) || nhanC.height !== Math.round(h * dp)) { nhanC.width = Math.round(w * dp); nhanC.height = Math.round(h * dp); nhanC.style.width = w + 'px'; nhanC.style.height = h + 'px' }
  const g = nhanC.getContext('2d'), v = V3(), da = []; g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; vung = [];
  const kc = cam.position.distanceTo(ctl.target), nho = w < 600 ? .84 : 1, tl2 = Math.min(1, Math.max(.45, Math.sqrt(1500 / Math.max(kc, 400)))) * nho, trong = q => da.every(e => q[0] >= e[2] || q[2] <= e[0] || q[1] >= e[3] || q[3] <= e[1]);
  const lay = o => { v.set(o.x, tren ? 1 : o.y, o.z).project(cam); return v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05 ? null : [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h] };
  if (chon) { const q = lay({ x: chon.c[0], y: CAO + 5, z: chon.c[1] }); if (q) { const t = LOAI[chon.t].ten, f = 13 * nho; g.font = `800 ${f}px "Be Vietnam Pro",sans-serif`; const bw = g.measureText(t).width + 18, bh = f * 2; g.fillStyle = '#e31b23'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.roundRect(q[0] - bw / 2, q[1] - bh - 8, bw, bh, 6); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillText(t, q[0], q[1] - bh / 2 - 7); da.push([q[0] - bw / 2, q[1] - bh - 8, q[0] + bw / 2, q[1]]) } }
  if (kc > 170) for (const o of NH) { if (loai && loai !== o.t) continue; const q = lay(o); if (!q) continue; const f = 14.5 * tl2; g.font = `800 ${f}px "Be Vietnam Pro",sans-serif`; const bw = g.measureText(o.c1).width + f * 1.3, bh = f * 2.75, b = [q[0] - bw / 2, q[1] - bh - 9, q[0] + bw / 2, q[1]]; if (!trong(b)) continue; da.push(b); vung.push([b, o]);
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.roundRect(b[0], b[1], bw, bh, 6); g.fill(); g.fillStyle = LOAI[o.t].mau; g.beginPath(); g.roundRect(b[0], b[1], bw, 4.5, [6, 6, 0, 0]); g.fill(); g.beginPath(); g.moveTo(q[0] - 5, b[1] + bh); g.lineTo(q[0], q[1]); g.lineTo(q[0] + 5, b[1] + bh); g.fill();
    g.fillStyle = '#14181c'; g.fillText(o.c1, q[0], b[1] + bh * .38); g.fillStyle = '#4a4f55'; g.font = `600 ${f * .86}px "Be Vietnam Pro",sans-serif`; g.fillText(o.c2, q[0], b[1] + bh * .75) }
  for (const o of [...NT, ...NK]) { const q = lay(o); if (!q) continue; const f = (o.k === 't' ? 12.5 : 12) * tl2; g.font = `700 ${f}px "Be Vietnam Pro",sans-serif`; const bw = g.measureText(o.c1).width, b = [q[0] - bw / 2 - 3, q[1] - f, q[0] + bw / 2 + 3, q[1] + f * .5]; if (!trong(b)) continue; da.push(b); if (o.k === 't') vung.push([b, o]); g.lineWidth = 3.4; g.strokeStyle = 'rgba(12,28,20,.82)'; g.strokeText(o.c1, q[0], q[1] - f * .25); g.fillStyle = o.k === 't' ? '#fff' : '#ffe9a8'; g.fillText(o.c1, q[0], q[1] - f * .25) } };

// ---------- thẻ thông tin
const zalo = '<a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi quỹ căn, chính sách qua Zalo</a>';
const theLo = (t, dau) => { const L = LOAI[t]; $('#card').innerHTML = `<b class="m">${L.ten}</b><span class="tt">Chưa có bảng hàng</span><dl><div><dt>Diện tích đất</dt><dd>${L.dt}</dd></div>${L.tt.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}<div><dt>Tầng cao</dt><dd>4 tầng và tầng mái</dd></div></dl>
<div class="theAnh"><button type="button" data-xem="mau/${L.id}.webp" data-t="${L.ten}"><img src="mau/${L.id}.webp" alt="Phối cảnh ${L.ten} Flamingo Cổ Loa City" loading="lazy"></button><button type="button" data-xem="mau/${L.id}-mat-bang.webp" data-t="Mặt bằng tầng ${L.ten}"><img src="mau/${L.id}-mat-bang.webp" alt="Mặt bằng từng tầng ${L.ten}" loading="lazy"></button>${t === 'GV' ? '<button type="button" data-xem="mau/grand-island-villa-mai.webp" data-t="Tầng mái Grand Island Villa"><img src="mau/grand-island-villa-mai.webp" alt="Mặt bằng tầng mái Grand Island Villa" loading="lazy"></button>' : ''}</div>
<p class="mut">Thông số căn điển hình theo brochure chủ đầu tư.${dau ? ' Đây là căn đầu hoặc cuối dãy, thường rộng hơn căn điển hình.' : ''} Bản vẽ chưa in mã và diện tích từng căn; khi có bảng hàng, sa bàn sẽ hiện mã, giá, tình trạng.</p><p style="margin:0">${zalo}</p>` };
const theTI = t => { $('#card').innerHTML = `<b class="m">${t.ten}</b><p style="margin:8px 0">${t.mo}</p>${t.anh ? `<div class="theAnh mot"><button type="button" data-xem="pc/${t.anh}.webp?v=2" data-t="${t.ten}"><img src="pc/${t.anh}.webp?v=2" alt="Phối cảnh ${t.ten}" loading="lazy"></button></div>` : ''}<p class="mut" style="margin:0">Hình khối trên sa bàn theo tổng mặt bằng; ${t.ve && t.ve.n === 8 ? "nhà ở xã hội dựng 9 tầng theo tài liệu giới thiệu 2026, mặt ngoài là minh họa" : "chiều cao, mặt ngoài là minh họa, chủ đầu tư chưa công bố số tầng"}.</p>` };
const macDinh = () => { $('#card').innerHTML = '<h3>Bấm vào một căn hoặc một công trình trên sa bàn</h3><p class="mut" style="margin:0">Xem dòng sản phẩm, diện tích, mẫu nhà và mặt bằng từng tầng. Bấm tên dòng sản phẩm ở đầu sa bàn để tô nổi cả khu.</p>' };
const chonLo = l => { chon = l; toMau(); theLo(l.t, l.g); window.__track?.('xem_can') };
const chonTI = (n, di) => { const t = TIEN_ICH[n - 1]; chon = null; toMau(); theTI(t); if (di) toiDiem(t.p[0], t.p[2], 260) };
const datLoai = (t, di = true) => { loai = t; chon = null; toMau(); document.querySelectorAll('#dong button').forEach(b => { const on = b.dataset.l === (t || ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) }); if (t) { theLo(t); if (di) toiLoai(t) } else { macDinh(); if (di) toanCanh() } };
$('#dong').innerHTML = '<button type="button" data-l="">Toàn cảnh</button>' + Object.entries(LOAI).map(([k, L]) => `<button type="button" data-l="${k}"><i style="background:${L.mau}"></i>${L.ten}</button>`).join('');
$('#dong').onclick = e => { const b = e.target.closest('button'); if (b) datLoai(b.dataset.l === loai ? null : b.dataset.l || null) };

// ---------- bấm
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
const trung = e => { const b = r.domElement.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, q = vung.find(([a]) => x > a[0] && x < a[2] && y > a[1] && y < a[3]); if (q) return { nh: q[1] };
  v2.set(x / b.width * 2 - 1, 1 - y / b.height * 2); ray.setFromCamera(v2, cam); const ds = ray.intersectObjects(tren ? [mLo] : [mOp, mTr, mLo, ...bamKh], false), h = ds[0]; if (!h) return null; if (h.object.userData.n) return { ti: h.object.userData.n };
  if (h.object === mLo) return { lo: K.lo[Math.floor(h.faceIndex / 2)] }; const i = h.faceIndex * 3, a = h.object === mOp ? 0 : 2; return { lo: K.lo.find(l => i >= l.r[a] && i < l.r[a + 1]) } };
let xuong = null; r.domElement.addEventListener('pointerdown', e => { xuong = [e.clientX, e.clientY] });
r.domElement.addEventListener('pointerup', e => { if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 7) return; const q = trung(e); if (!q) return; if (q.lo) chonLo(q.lo); else if (q.ti) chonTI(q.ti); else if (q.nh.k === 'l') datLoai(q.nh.t); else chonTI(q.nh.n, true) });
let ren = 0; r.domElement.addEventListener('pointermove', e => { if (e.buttons || performance.now() - ren < 60) return; ren = performance.now(); r.domElement.style.cursor = trung(e) ? 'pointer' : '' });

// ---------- nút
const cheDo = t => { tren = t; nha.visible = caoTang.visible = cay.visible = !t; ctl.enableRotate = !t; ctl.minPolarAngle = 0; ctl.mouseButtons.LEFT = t ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; ctl.touches.ONE = t ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; $('#b3').classList.toggle('on', !t); $('#b2').classList.toggle('on', t); $('#b3').setAttribute('aria-pressed', !t); $('#b2').setAttribute('aria-pressed', t); nen.visible = true; $('#bV').classList.remove('on'); toMau(); loai ? toiLoai(loai) : toanCanh() };
$('#b3').onclick = () => cheDo(false); $('#b2').onclick = () => cheDo(true);
$('#bV').onclick = () => { const v = nen.visible; nen.visible = !v; nha.visible = caoTang.visible = cay.visible = !v && !tren; $('#bV').classList.toggle('on', v); $('#bV').setAttribute('aria-pressed', v); can() };
document.addEventListener('click', e => { const a = e.target.closest('[data-loai]'), b = e.target.closest('[data-ti]'); if (!a && !b) return; $('#sa-ban').scrollIntoView(); if (tren && b) cheDo(false); a ? datLoai(a.dataset.loai) : chonTI(+b.dataset.ti, true) });

let kt = [0, 0], daDung = false;
new ResizeObserver(() => { const w = W(), h = H(); if (w === kt[0] && h === kt[1]) return; const doiHuong = (w / h < .95) !== (kt[0] / kt[1] < .95); kt = [w, h]; cam.aspect = w / h; cam.updateProjectionMatrix(); r.setSize(w, h); if (!daDung || doiHuong) { daDung = true; toanCanh(true) } can() }).observe(box);
document.fonts?.ready.then(can); macDinh(); datLoai(null, false);
(function lap() { requestAnimationFrame(lap); if (document.hidden) return; if (ctl.update()) ve = true; if (!ve) return; ve = false; r.render(scene, cam); ve2d() })();
for (const [k, L] of Object.entries(LOAI)) document.querySelectorAll(`[data-dem="${k}"]`).forEach(e => { e.textContent = DEM[k] });
window.__flamingo = { K, DEM, datLoai, chonLo, chonTI, cheDo, toanCanh, toiDiem, cam, ctl, r, scene };
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.ba(r.domElement, cam, () => chon ? [chon.p.flatMap(([x, z]) => tren ? [[x, .5, z]] : [[x, .3, z], [x, CAO + 1.2, z]])] : null);
