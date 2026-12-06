import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const PTG = { ZC: {} };   // MIK: bảng hàng đã có sẵn 4 phương án giá, không dựng phiếu tính giá
{
// ===== Sa bàn 3D Elegant Park – MIK Thạch Bàn (Long Biên) – 52 căn LK1, LK2, LK3 =====
// lots-dao-ngoc.json: {meta:{w,h} (mét), lots:[[mã, loại Y|P|K, [[x,z]…] (mét, gốc góc trên-trái ảnh nền)]]}
// quy-hang.json: {updated, available:{mã:{src,tcbg,loai,dt,dtxd,gia,huong}}, sold:{}}
const $ = id => document.getElementById(id);
const KHU = 'elegant-park';
const ZNAME = { EP: 'Elegant Park' }; let ZN = 'Elegant Park';
const small = matchMedia('(max-width:900px)').matches;
const TYPE = {
  Y: { name: 'Nhà phố', short: 'NP', h: 15, roof: 0xf2d35b },
  S: { name: 'Shophouse', short: 'SH', h: 15, roof: 0x8fc98f }
};
const WALL = new THREE.Color(0xfbf8f2), AV = new THREE.Color(0x12b336), SD = new THREE.Color(0x7d8085), CK = new THREE.Color(0xffd000), DIM = new THREE.Color(0xe4e2dc), SEL = new THREE.Color(0xe31b23);
const SRC = { MV: 'Mai Việt Land', RBS: 'RBS', MH: 'Mayhomes', TP: 'Trường Phát (CEN)', RM: 'Roman', VHS: 'VHS' }; // tên khác hiển thị nguyên văn
const VN = n => n.toLocaleString('vi-VN');
const ty = n => (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ';

try { await Promise.race([document.fonts.load('800 25px "Be Vietnam Pro"'), new Promise(r => setTimeout(r, 2500))]) } catch (_) {}
const [data, quy] = await Promise.all([
<<<<<<< HEAD
  fetch(`lots-${KHU}.json?v=9`).then(r => r.json()),
=======
  fetch(`lots-${KHU}.json?v=8`).then(r => r.json()),
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)
  fetch('quy-hang.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).catch(() => ({}))
]);
const W = data.meta.w, H = data.meta.h;
const AVL = quy.available || {}, SOLD = quy.sold || {}, CHK = quy.check || {};

// ---------- scene ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfe0e6);
<<<<<<< HEAD
const SKY = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#6fa8dc'); gr.addColorStop(.55, '#b9d7ea'); gr.addColorStop(1, '#e8eef0'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t })();
scene.fog = new THREE.Fog(0xe3ebee, 6000, 11000);
=======
scene.fog = new THREE.Fog(0xcfe0e6, 6000, 11000);
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)
const camera = new THREE.PerspectiveCamera(42, 1, 2, 60000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = .08;
controls.maxPolarAngle = Math.PI * .46; controls.minDistance = 12; controls.maxDistance = 2500;
controls.screenSpacePanning = false; controls.zoomToCursor = true;
// chế độ xem: 'flat' = mặt bằng nhìn thẳng từ trên xuống (mặc định), '3d' = góc nghiêng xoay được
let FLAT = false;   // mở trang ở góc 3D, nút "Mặt bằng" để về 2D
 const FP = .0005, FOV_FLAT = 18, FOV_3D = 42;
const KF = () => .82 * Math.tan(21 * Math.PI / 180) / Math.tan(FOV_FLAT * Math.PI / 360);
function applyMode() {
  camera.fov = FLAT ? FOV_FLAT : FOV_3D; camera.updateProjectionMatrix();
<<<<<<< HEAD
  if (scene.fog) { scene.fog.near = FLAT ? 40000 : 900; scene.fog.far = FLAT ? 60000 : 4200 }
  scene.background = FLAT ? new THREE.Color(0xcfe0e6) : SKY;
=======
  if (scene.fog) { scene.fog.near = FLAT ? 40000 : 6000; scene.fog.far = FLAT ? 60000 : 11000 }
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)
  if (FLAT) {
    controls.enableRotate = false; controls.screenSpacePanning = true;
    controls.minPolarAngle = controls.maxPolarAngle = FP; controls.minAzimuthAngle = controls.maxAzimuthAngle = 0;
    controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
    controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN };
  } else {
    controls.enableRotate = true; controls.screenSpacePanning = false;
    controls.minPolarAngle = 0; controls.maxPolarAngle = Math.PI * .46; controls.minAzimuthAngle = -Infinity; controls.maxAzimuthAngle = Infinity;
    controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
    controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  }
}
applyMode();
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9a7a, 1.15));
<<<<<<< HEAD
const sun = new THREE.DirectionalLight(0xfff4e0, 1.6); sun.position.set(-160, 230, 140); scene.add(sun);
renderer.shadowMap.enabled = !small || devicePixelRatio < 3; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .4;
Object.assign(sun.shadow.camera, { left: -190, right: 190, top: 150, bottom: -150, near: 10, far: 700 }); sun.shadow.camera.updateProjectionMatrix();

// ground: mặt bằng làm nền
// nền: bản đồ Khu 1 Vịnh Thiên Đường (2 nửa ảnh trên máy tính, 1 ảnh nhỏ trên điện thoại)
const parts = small ? [[`nen-${KHU}-nho.jpg?v=3`, 0, 1]] : [[`nen-${KHU}-a.jpg?v=3`, 0, 1]];
let nTex = 0; const TEXS = [];
// mặt bằng tiện ích CĐT quanh dự án, mờ dần ở mép để hoà vào ảnh vệ tinh xung quanh
const MASK = new THREE.TextureLoader().load('mask-elegant-park.png?v=1');
for (const [f, u0, uw] of parts) {
  const t = new THREE.TextureLoader().load(f, () => { if (++nTex === parts.length) { hideLoad(); if (curL) extras(curL, curQ) } });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); TEXS.push([t, u0, uw]);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(W * uw, H), new THREE.MeshLambertMaterial({ map: t, alphaMap: MASK, transparent: true, depthWrite: false }));
  g.renderOrder = -1; g.rotation.x = -Math.PI / 2; g.position.x = -W / 2 + W * (u0 + uw / 2); g.receiveShadow = true; scene.add(g);
}
const sea = new THREE.Mesh(new THREE.PlaneGeometry(W * 4, H * 4), new THREE.MeshBasicMaterial({ color: 0xc3d3b8 }));
sea.rotation.x = -Math.PI / 2; sea.position.y = -6; sea.renderOrder = -30; scene.add(sea);   // nền dự phòng khi chưa tải được ảnh vệ tinh

// ---------- ảnh vệ tinh (Esri World Imagery) xung quanh dự án: căn theo dãy liền kề Elegant Park Villa và đường Thạch Bàn ----------
const GEO = {"A": [[0.129039959, -0.150992558], [0.150992559, 0.129039958]], "b": [81.774, 139.2503], "X0": 26024, "Y0": 14425};
const GI = (() => { const [[a, b], [c, d]] = GEO.A, det = a * d - b * c; return [[d / det, -b / det], [-c / det, a / det]] })();
const sat2w = (px, py) => { const u = px - GEO.b[0], v = py - GEO.b[1]; return [GI[0][0] * u + GI[0][1] * v - W / 2, GI[1][0] * u + GI[1][1] * v - H / 2] };
const w2sat = (x, z) => { x += W / 2; z += H / 2; return [GEO.A[0][0] * x + GEO.A[0][1] * z + GEO.b[0], GEO.A[1][0] * x + GEO.A[1][1] * z + GEO.b[1]] };
let SAT_ON = true; const SATT = new Map(), satL = new THREE.TextureLoader(); satL.setCrossOrigin('anonymous'); let satLoading = 0, satLast = 0, satUse = 0;
function satTile(z, x, y) {
  const key = z + '/' + x + '/' + y; let T = SATT.get(key); if (T) return T;
  const f = 2 ** (15 - z), P = (i, j) => sat2w((x + i) * 256 * f - GEO.X0 * 256, (y + j) * 256 * f - GEO.Y0 * 256);
  T = { key, z, cs: [P(0, 0), P(1, 0), P(1, 1), P(0, 1)], m: null, st: 0, used: 0 }; SATT.set(key, T); return T;
}
function loadSat(T) {
  T.st = 1; satLoading++;
  const [z, x, y] = T.key.split('/');
  satL.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`, tex => {
    satLoading--; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); tex.minFilter = THREE.LinearMipmapLinearFilter;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(T.cs.flatMap(([a, b]) => [a, 0, b]), 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); geo.setIndex([0, 2, 1, 0, 3, 2]);
    T.m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, depthWrite: false }));
    T.m.position.y = -3 + T.z * .05; T.m.renderOrder = -20 + T.z * .1; T.m.visible = SAT_ON; scene.add(T.m); T.st = 2;
  }, undefined, () => { satLoading--; T.st = 3 });
}
function tilesIn(z, x0, z0, x1, z1) {
  const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([a, b]) => w2sat(a, b)), f = 256 * 2 ** (15 - z);
  const xs = c.map(p => (p[0] + GEO.X0 * 256) / f), ys = c.map(p => (p[1] + GEO.Y0 * 256) / f), out = [];
  for (let x = Math.floor(Math.min(...xs)); x <= Math.floor(Math.max(...xs)); x++) for (let y = Math.floor(Math.min(...ys)); y <= Math.floor(Math.max(...ys)); y++) out.push(satTile(z, x, y));
  return out;
}
function updateSat(now) {
  if (now - satLast < 150) return; satLast = now;
  for (const T of SATT.values()) if (T.m) T.m.visible = false;
  if (!SAT_ON) return;
  const d = camera.position.distanceTo(controls.target), hh = d * Math.tan(camera.fov * Math.PI / 360) * (FLAT ? 1 : 2.5), hw = hh * camera.aspect;
  const spm = canvas.clientHeight * renderer.getPixelRatio() / (2 * hh), tx = controls.target.x, tz = controls.target.z;
  // ảnh Esri khu này nét nhất ở z18 (z19 chỉ phóng to lại, mờ và nặng): z18 quanh tâm nhìn, z17/z16 vòng ngoài, z14 nền xa
  const zt = Math.max(14, Math.min(18, Math.round(Math.log2(146000 * spm / 0.886)) + 1));
  const want = [];
  const rings = [[14, 6, 60], [Math.min(zt, 16), 3.2, 120], [Math.min(zt, 17), 2, 120], [zt, 1.3, 200]];
  for (const [z, m, cap] of rings) {
    const L = tilesIn(z, tx - hw * m - 600 * (z <= 14), tz - hh * m - 600 * (z <= 14), tx + hw * m + 600 * (z <= 14), tz + hh * m + 600 * (z <= 14));
    // quá nhiều ô thì lấy những ô gần tâm nhìn nhất
    const pick = L.length > cap ? L.map(T => [T, Math.hypot(...T.cs.reduce((a, c) => [a[0] + c[0] / 4, a[1] + c[1] / 4], [0, 0]).map((v, k) => v - (k ? tz : tx)))]).sort((a, b) => a[1] - b[1]).slice(0, cap).map(a => a[0]) : L;
    for (const T of pick) { T.used = ++satUse; if (T.m) T.m.visible = true; else if (!T.st) want.push(T) }
  }
  want.sort((a, b) => a.z - b.z);   // nền thô hiện ngay, rồi nét dần (ô gần tâm trước)
  for (const T of want) { if (satLoading >= 24) break; loadSat(T) }
  const live = [...SATT.values()].filter(T => T.st === 2);
  if (live.length > 480) live.sort((a, b) => a.used - b.used).slice(0, live.length - 260).forEach(T => { if (T.m.visible) return; scene.remove(T.m); T.m.geometry.dispose(); T.m.material.map.dispose(); T.m.material.dispose(); T.m = null; T.st = 0 });
}

=======
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-600, 900, 500); scene.add(sun);

// ground: mặt bằng làm nền
// nền: bản đồ Khu 1 Vịnh Thiên Đường (2 nửa ảnh trên máy tính, 1 ảnh nhỏ trên điện thoại)
const parts = small ? [[`nen-${KHU}-nho.jpg?v=1`, 0, 1]] : [[`nen-${KHU}-a.jpg?v=1`, 0, 1]];
let nTex = 0; const TEXS = [];
for (const [f, u0, uw] of parts) {
  const t = new THREE.TextureLoader().load(f, () => { if (++nTex === parts.length) { hideLoad(); if (curL) extras(curL, curQ) } });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); TEXS.push([t, u0, uw]);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(W * uw, H), new THREE.MeshLambertMaterial({ map: t }));
  g.rotation.x = -Math.PI / 2; g.position.x = -W / 2 + W * (u0 + uw / 2); scene.add(g);
}
const sea = new THREE.Mesh(new THREE.PlaneGeometry(W * 4, H * 4), new THREE.MeshBasicMaterial({ color: 0x8ec3cf }));
sea.rotation.x = -Math.PI / 2; sea.position.y = -0.6; scene.add(sea);
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)

// ---------- lots ----------
const X = x => x - W / 2, Z = z => z - H / 2;
const lots = []; const geos = []; let vtx = 0;
const byCode = new Map();
for (const [code, t, poly, zone, front] of data.lots) {
  const pts = poly.map(([x, z]) => new THREE.Vector2(X(x), -Z(z)));
  // thu nhỏ nhẹ quanh tâm để tách các căn
  let cx = 0, cz = 0; pts.forEach(p => { cx += p.x; cz += p.y }); cx /= pts.length; cz /= pts.length;
  const sh = new THREE.Shape(pts);
  const h = .3; // 2D: lớp phủ mỏng, giữ nguyên màu bản đồ bên dưới
  const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 1 });
  g.rotateX(-Math.PI / 2);
  const n = g.attributes.position.count;
  // màu đỉnh: mái = các đỉnh trên cùng có pháp tuyến hướng lên
  const col = new Float32Array(n * 4);
  g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  geos.push(g);
  const area = Math.abs(THREE.ShapeUtils.area(pts));
  const L = { zone: zone || 'EP', poly, front, ax: lotAxis(poly.map(([x, z]) => [X(x), Z(z)])), code, t, i: lots.length, start: vtx, n, cx, cz: -cz, h, area, pre: code.split('-')[0], av: !!AVL[code], sd: !!SOLD[code], ck: !!CHK[code] };
  lots.push(L); byCode.set(code, L); vtx += n;
}
const merged = mergeGeometries(geos, false); geos.forEach(g => g.dispose());
const lotOf = new Int32Array(vtx); lots.forEach(L => lotOf.fill(L.i, L.start, L.start + L.n));
const normals = merged.attributes.normal, colors = merged.attributes.color;
const mesh = new THREE.Mesh(merged, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
mesh.renderOrder = 1; scene.add(mesh);
const edges = new THREE.LineSegments(new THREE.EdgesGeometry(merged, 30), new THREE.LineBasicMaterial({ color: 0x5b5146, transparent: true, opacity: .35 }));
edges.visible = false;
$('nLots').textContent = VN(lots.length) + ' căn';

// ---------- nhà 3D: mặt tiền lấy từ phối cảnh chủ đầu tư (shophouse / nhà phố), 5 tầng + mái mansard ----------
const HB = 20;                          // chiều cao nhà (m)
const BAY = 5.6;                        // bề ngang 1 module mặt tiền (m)
const ldTex = f => { const t = new THREE.TextureLoader().load(f); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t };
const sideTex = (() => {               // tường hông/sau: sơn kem, ô cửa nhỏ, dải mái mansard xám
  const cn = document.createElement('canvas'); cn.width = 256; cn.height = 512; const g = cn.getContext('2d');
  g.fillStyle = '#e8e0d2'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#3d4249'; g.fillRect(0, 0, 256, 58); g.fillStyle = '#f6f2ea'; g.fillRect(0, 58, 256, 10);
  for (let f = 0; f < 4; f++) { const y = 92 + f * 96; g.fillStyle = '#f6f2ea'; g.fillRect(0, y + 70, 256, 6);
    g.fillStyle = '#4a5461'; g.fillRect(104, y, 48, 58); g.fillStyle = '#7f95a7'; g.fillRect(108, y + 4, 40, 50) }
  g.fillStyle = '#d9d0c1'; g.fillRect(0, 470, 256, 42);
  const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t })();
// ảnh phối cảnh đã có ánh sáng sẵn: dùng vật liệu không tính đèn, chỉ tối nhẹ mặt khuất nắng
const MATS = [new THREE.MeshBasicMaterial({ map: ldTex('tex-nhapho.jpg?v=2'), vertexColors: true }), new THREE.MeshBasicMaterial({ map: ldTex('tex-shophouse.jpg?v=1'), vertexColors: true }),
  new THREE.MeshBasicMaterial({ map: sideTex, vertexColors: true }), new THREE.MeshBasicMaterial({ map: ldTex('tex-mai.jpg?v=1'), vertexColors: true }), new THREE.MeshBasicMaterial({ map: ldTex('tex-goc.jpg?v=1'), vertexColors: true }), new THREE.MeshBasicMaterial({ map: ldTex('tex-goc-np.jpg?v=2'), vertexColors: true })];
// kiến trúc theo dãy (đúng phối cảnh CĐT), mỗi dãy 1 kiểu:
//  - dãy shophouse mặt đường Thạch Bàn + đường 22m (LK1-01 → LK1-18): mặt tiền shophouse cột trụ, lam đen; căn góc = khối góc ENCHANTÉ
//  - dãy nhà phố ban công (LK1-19 → LK1-28, LK2, LK3): mặt tiền ban công cây xanh; căn góc = khối góc cửa kính khung lớn (phối cảnh streetview)
const GOC = new Set(['LK1-01', 'LK1-08', 'LK1-18', 'LK1-19', 'LK1-28', 'LK2-01', 'LK2-03', 'LK2-15A', 'LK3-01', 'LK3-10']);
const shopRow = c => { const m = c.match(/^LK1-(\d+)/); return !!m && +m[1] <= 18 };
const SUN = new THREE.Vector2(-.55, .83);
const bld = { pos: [], uv: [], nor: [], col: [], groups: [[], [], [], [], [], []], triLot: [] };
const bldRoof = [];                     // [lot, start, count] màu mái theo tình trạng
{
  // cạnh dùng chung giữa 2 căn: không dựng tường
  const segs = lots.map(L => L.poly.map(([x, z]) => [X(x), Z(z)]));
  const near = (px, pz, li) => segs.some((P, j) => j !== li && P.some((a, k) => { const b = P[(k + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / l2)); return Math.hypot(a[0] + dx * t - px, a[1] + dz * t - pz) < 1.3 }));
  const tri = { idx: [[], [], [], [], [], []] }; let nv = 0;
  const quad = (m, a, b, h0, h1, u1, li) => {        // tường đứng từ a->b
    const base = nv; const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = dz / l, nz = -dx / l;
    const sh = .8 + .2 * Math.abs(nx * SUN.x + nz * SUN.y);
    for (const [p, h, u, v] of [[a, h0, 0, 0], [b, h0, u1, 0], [b, h1, u1, 1], [a, h1, 0, 1]]) { bld.pos.push(p[0], h, p[1]); bld.uv.push(u, v); bld.nor.push(nx, 0, nz); bld.col.push(sh, sh, sh); nv++ }
    tri.idx[m].push(base, base + 1, base + 2, base, base + 2, base + 3); bld.groups[m].push(li, li);
  };
  lots.forEach((L, li) => {
    const P0 = segs[li], n0 = P0.length, fi = L.front ?? 0, goc = GOC.has(L.code), own = shopRow(L.code) ? 1 : 0, gt = own ? 4 : 5;
    let A = 0; P0.forEach((a, k) => { const b = P0[(k + 1) % n0]; A += a[0] * b[1] - b[0] * a[1] });
    // danh sách cạnh: mặt tiền / lộ ra ngoài / dùng chung với căn bên cạnh
    let E = P0.map((a, k) => { const b = P0[(k + 1) % n0]; return { a: [...a], b: [...b], front: k === fi, open: k === fi || !near((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, li), cham: false } });
    if (goc) {
      // căn góc: vát góc giữa 2 mặt lộ ra đường như khối góc trong phối cảnh (chỉ góc vuông, góc đã vát thì giữ)
      const out = [];
      E.forEach((e, k) => {
        const p = E[(k + n0 - 1) % n0], d1 = [p.b[0] - p.a[0], p.b[1] - p.a[1]], d2 = [e.b[0] - e.a[0], e.b[1] - e.a[1]];
        const l1 = Math.hypot(...d1), l2 = Math.hypot(...d2), cs = (d1[0] * d2[0] + d1[1] * d2[1]) / (l1 * l2);
        if (p.open && e.open && Math.abs(cs) < .35 && l1 > 5 && l2 > 5) {
          const c = Math.min(2.6, l1 * .3, l2 * .3), v = e.a;
          const q1 = [v[0] - d1[0] / l1 * c, v[1] - d1[1] / l1 * c], q2 = [v[0] + d2[0] / l2 * c, v[1] + d2[1] / l2 * c];
          p.b = q1; e.a = q2; out.push({ a: q1, b: q2, front: false, open: true, cham: true });
        }
        out.push(e);
      });
      // cạnh đầu bị vát bởi cạnh cuối: đã cập nhật qua tham chiếu
      E = out;
    }
    const P = []; E.forEach(e => P.push(e.a));
    const F = E.find(e => e.front) || E[0], fdx = F.b[0] - F.a[0], fdz = F.b[1] - F.a[1], fl = Math.hypot(fdx, fdz);
    for (const e of E) {
      if (!e.open) continue;
      let a = e.a, b = e.b; if (A < 0) [a, b] = [b, a];           // pháp tuyến hướng ra ngoài
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .3) continue;
      const par = Math.abs(((b[0] - a[0]) * fdx + (b[1] - a[1]) * fdz) / (l * fl));
      let m;
      if (goc) m = gt;   // căn góc: mặt tiền, góc vát, hông = khối góc cùng kiểu dãy
      else m = e.front ? own : par > .7 ? 2 : l < 3 ? 2 : own;
      if (goc && !e.front && !e.cham && par > .7 && l >= 4) m = own;
      if (!goc && !e.front && par > .7) m = own;   // mặt sau ra đường/bãi xe: cùng kiến trúc mặt tiền của dãy như phối cảnh tổng thể
      if (!goc && !e.front && par <= .7 && l >= 3) m = own;
      const rep = m === 2 ? Math.max(1, Math.round(l / 4)) : m >= 4 ? Math.max(1, Math.round(l / 6.5)) : Math.max(1, Math.round(l / BAY));
      quad(m, a, b, 0, HB, rep, li);
    }
    // mái bằng: màu theo tình trạng
    const sh = new THREE.ShapeGeometry(new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, z))));
    const ps = sh.attributes.position, ix = sh.index.array, base = nv, st = bld.col.length / 3;
    // UV mái: u theo bề ngang mặt tiền (mỗi căn 1 ô), v từ mặt tiền vào sâu
    let cx0 = 0, cz0 = 0; P.forEach(p => { cx0 += p[0]; cz0 += p[1] }); cx0 /= P.length; cz0 /= P.length;
    const ux = fdx / fl, uz = fdz / fl; let nx = -uz, nz = ux; if ((cx0 - F.a[0]) * nx + (cz0 - F.a[1]) * nz < 0) { nx = -nx; nz = -nz }   // n: hướng vào trong căn
    let dep = 1; P.forEach(p => { dep = Math.max(dep, (p[0] - F.a[0]) * nx + (p[1] - F.a[1]) * nz) });
    const nU = Math.max(1, Math.round(fl / BAY));
    for (let i = 0; i < ps.count; i++) { const px = ps.getX(i), pz = ps.getY(i); bld.pos.push(px, HB + .05, pz);
      bld.uv.push(((px - F.a[0]) * ux + (pz - F.a[1]) * uz) / fl * nU, 1 - ((px - F.a[0]) * nx + (pz - F.a[1]) * nz) / dep); bld.nor.push(0, 1, 0); bld.col.push(1, 1, 1); nv++ }
    for (let i = 0; i < ix.length; i += 3) { tri.idx[3].push(base + ix[i], base + ix[i + 2], base + ix[i + 1]); bld.groups[3].push(li) }
    bldRoof.push([li, st, ps.count]); sh.dispose();
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(bld.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(bld.uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(bld.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(bld.col, 3));
  const all = []; let off = 0;
  tri.idx.forEach((I, m) => { g.addGroup(off, I.length, m); all.push(...I); off += I.length; bld.triLot.push(...bld.groups[m]) });
  g.setIndex(all);
  MATS.forEach(m => { m.side = THREE.DoubleSide; if (m.map) m.map.wrapS = THREE.RepeatWrapping });
<<<<<<< HEAD
  var houses = new THREE.Mesh(g, MATS); houses.renderOrder = 0; houses.castShadow = true; scene.add(houses);
=======
  var houses = new THREE.Mesh(g, MATS); houses.renderOrder = 0; scene.add(houses);
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)
}
const ROOF0 = new THREE.Color(0xf4f1ea), RC = new THREE.Color();
function paintRoof(L) {
  const r = bldRoof[L.i]; if (!r) return; const c = houses.geometry.attributes.color;
  const cc = L.i === sel ? SEL : L.av ? AV : L.ck ? CK : L.sd ? SD : ROOF0;
  RC.copy(cc).lerp(new THREE.Color(1, 1, 1), L.i === sel ? .15 : cc === ROOF0 ? 1 : .45);      // mái trắng như phối cảnh, phủ màu tình trạng
  for (let k = r[1]; k < r[1] + r[2]; k++) c.setXYZ(k, RC.r, RC.g, RC.b); c.needsUpdate = true;
}
// cây xanh theo vị trí cây trên mặt bằng
const treeGrp = new THREE.Group(); scene.add(treeGrp);
{ const T = data.meta.trees || [];
<<<<<<< HEAD
  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshLambertMaterial({ color: 0xffffff }), T.length);
=======
  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0x5f9a3c, flatShading: true }), T.length);
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.18, .26, 1, 6), new THREE.MeshLambertMaterial({ color: 0x6b4f35 }), T.length);
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  T.forEach(([x, z, r], i) => {
    const h = 4 + r * 1.6;
    p.set(X(x), h * .5, Z(z)); sc.set(1, h, 1); M4.compose(p, q, sc); trunk.setMatrixAt(i, M4);
    p.set(X(x), h + r * .55, Z(z)); sc.set(r, r * 1.1, r); M4.compose(p, q, sc); crown.setMatrixAt(i, M4);
<<<<<<< HEAD
    crown.setColorAt(i, col.setHSL(.25 + (i % 7) * .008, .42, .30 + (i % 5) * .03));
  });
  crown.castShadow = trunk.castShadow = true; treeGrp.add(crown, trunk);
=======
    crown.setColorAt(i, col.setHSL(.27 + (i % 7) * .006, .45, .33 + (i % 5) * .025));
  });
  treeGrp.add(crown, trunk);
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)
}
// góc nhìn thẳng vào mặt tiền căn
function frontAz(L) {
  const P = L.poly.map(([x, z]) => [X(x), Z(z)]), n = P.length, a = P[L.front], b = P[(L.front + 1) % n];
  const mx = (a[0] + b[0]) / 2 - L.cx, mz = (a[1] + b[1]) / 2 - L.cz;   // hướng từ tâm căn ra mặt tiền
  return Math.atan2(mx, mz);
}
function show3D() { houses.visible = treeGrp.visible = !FLAT; mesh.visible = FLAT }

// viền căn còn hàng (xanh) / check hàng (cam): co đều từng cạnh vào trong
function inset(pts, d) {
  const n = pts.length, A = THREE.ShapeUtils.area(pts) > 0 ? 1 : -1, L = [];
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l * A, ny = dx / l * A;
    L.push([p.x + nx * d, p.y + ny * d, dx, dy]) }
  const out = [];
  for (let i = 0; i < n; i++) { const [x1, y1, a1, b1] = L[(i + n - 1) % n], [x2, y2, a2, b2] = L[i], den = a1 * b2 - b1 * a2;
    if (Math.abs(den) < 1e-6) { out.push(new THREE.Vector2(x2, y2)); continue }
    const t = ((x2 - x1) * b2 - (y2 - y1) * a2) / den; out.push(new THREE.Vector2(x1 + a1 * t, y1 + b1 * t)) }
  return out;
}

let mode = 'mo-ban', sel = -1, hov = -1;
// 2D giữ màu gốc bản đồ: chỉ phủ mờ căn đã bán / căn đang chọn, căn còn hàng & check hàng có viền
function fillOf(L) {
  if (L.i === sel) return [SEL, .55];
  if (L.i === hov) return [SEL, .25];
  if (L.av) return [AV, .62];      // còn hàng: bôi xanh (vẫn đọc được mã căn trên bản đồ)
  if (L.ck) return [CK, .62];     // check admin: bôi vàng
  if (L.sd) return [SD, .68];      // đã bán: bôi xám
  return [SD, 0];                 // còn lại: giữ nguyên màu chủ đầu tư
}
function paint(L) {
  paintRoof(L);
  const [c, a] = fillOf(L);
  for (let k = L.start; k < L.start + L.n; k++) colors.setXYZW(k, c.r, c.g, c.b, a);
}
function paintAll() { lots.forEach(paint); colors.needsUpdate = true; legend(); drawRoofs() }


// ---------- mã căn + giá in trên mái (atlas canvas) ----------
const roofMeshes = [];
function lotAxis(poly) {
  let mx = 0, mz = 0; poly.forEach(([x, z]) => { mx += x; mz += z }); mx /= poly.length; mz /= poly.length;
  let a = 0, b = 0, c = 0; poly.forEach(([x, z]) => { const dx = x - mx, dz = z - mz; a += dx * dx; b += dx * dz; c += dz * dz });
  let th = .5 * Math.atan2(2 * b, a - c); let ux = Math.cos(th), uz = Math.sin(th);
  let lo = 1e9, hi = -1e9, wl = 1e9, wh = -1e9;
  poly.forEach(([x, z]) => { const p = (x - mx) * ux + (z - mz) * uz, q = -(x - mx) * uz + (z - mz) * ux; lo = Math.min(lo, p); hi = Math.max(hi, p); wl = Math.min(wl, q); wh = Math.max(wh, q) });
  if (ux < 0) { ux = -ux; uz = -uz }
  return { ux, uz, len: hi - lo, wid: wh - wl };
}
// giá thanh toán theo tiến độ (TTTĐ): lấy cột TTTĐ của đại lý nếu có, không thì giá niêm yết gồm VAT & KPBT
const tttd = q => q ? (q.bg?.tttd || q.gia) : null;
const F = px => `800 ${px}px "Be Vietnam Pro",Arial,sans-serif`;
function atlas(list, CW, CH, linesOf) {
  const COLS = Math.floor(2048 / CW), ROWS = Math.floor(2048 / CH), PER = COLS * ROWS;
  for (let p0 = 0; p0 < list.length; p0 += PER) {
    const part = list.slice(p0, p0 + PER), rows = Math.ceil(part.length / COLS);
    const cn = document.createElement('canvas'); cn.width = CW * COLS; cn.height = CH * rows; const g = cn.getContext('2d');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const pos = [], uv = [], idx = [];
    part.forEach((L, k) => {
      const x0 = (k % COLS) * CW, y0 = ((k / COLS) | 0) * CH, lines = linesOf(L);
      lines.forEach(([t, color, frac, size], j) => {
        let px = Math.round(CH * size); g.font = F(px);
        while (g.measureText(t).width > CW - 10 && px > 10) { px--; g.font = F(px) }
        const y = y0 + CH * frac;
        if (color === '#chk') { const w = g.measureText(t).width + 14; g.fillStyle = '#f5c518'; g.strokeStyle = '#b58900'; g.lineWidth = 3; g.beginPath(); g.roundRect(x0 + (CW - w) / 2, y - px * .62, w, px * 1.24, px * .3); g.fill(); g.stroke(); color = '#1c1d21' }
        else if (color === '#fff') { const w = g.measureText(t).width + 14; g.fillStyle = '#c8102e'; g.beginPath(); g.roundRect(x0 + (CW - w) / 2, y - px * .62, w, px * 1.24, px * .3); g.fill() }
        else { g.lineWidth = Math.max(3, px * .2); g.strokeStyle = 'rgba(255,255,255,.95)'; g.strokeText(t, x0 + CW / 2, y) }
        g.fillStyle = color; g.fillText(t, x0 + CW / 2, y);
      });
      const A = L.ax, w = Math.min(A.len * .9, A.wid * .92 * CW / CH), h = w * CH / CW;
      const vx = -A.uz, vz = A.ux, y = L.h + .1, cx = L.cx, cz = L.cz, base = pos.length / 3;
      for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pos.push(cx + A.ux * s * w / 2 + vx * t * h / 2, y, cz + A.uz * s * w / 2 + vz * t * h / 2);
      const u0 = x0 / cn.width, u1 = (x0 + CW) / cn.width, v0 = 1 - (y0 + CH) / cn.height, v1 = 1 - y0 / cn.height;
      uv.push(u0, v1, u1, v1, u1, v0, u0, v0); idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.renderOrder = 2; scene.add(m); roofMeshes.push(m);
  }
}
function drawRoofs() {} // mặt bằng gốc của chủ đầu tư đã có mã căn
// ---------- biển giá nổi trên căn (như sa bàn Phố Hiến): nền trắng, viền đỏ, số giá to ----------
const badges = [];
{ const stickR = new THREE.MeshBasicMaterial({ color: 0xd7261e }), stickY = new THREE.MeshBasicMaterial({ color: 0xf2b705 });
  const stickG = new THREE.CylinderGeometry(.35, .35, 1, 6);
  for (const L of lots) {
    const q = AVL[L.code] || CHK[L.code], gia = q && (AVL[L.code] ? tttd(q) : (q.bg?.tttd || q.gia));
    if (!gia || SOLD[L.code]) continue;
    const chk = !AVL[L.code], cn = document.createElement('canvas'); cn.width = 512; cn.height = 200; const g = cn.getContext('2d');
    const t = (gia / 1e9).toFixed(2).replace('.', ',');
    g.fillStyle = chk ? '#fff6cc' : '#fff'; g.strokeStyle = chk ? '#f2b705' : '#d7261e'; g.lineWidth = 22;
    g.beginPath(); g.roundRect(14, 14, 484, 172, 86); g.fill(); g.stroke();
    let px = 118; g.font = `800 ${px}px "Be Vietnam Pro",Arial,sans-serif`;
    while (g.measureText(t).width > 420 && px > 60) { px -= 4; g.font = `800 ${px}px "Be Vietnam Pro",Arial,sans-serif` }
    g.fillStyle = chk ? '#8a6a00' : '#c8102e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 256, 104);
    const tex = new THREE.CanvasTexture(cn); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, depthTest: false }));
    sp.center.set(.5, 0); sp.renderOrder = 6; sp.userData.lot = L.i; scene.add(sp);
    const st = new THREE.Mesh(stickG, chk ? stickY : stickR); st.renderOrder = 5; scene.add(st);
    badges.push({ sp, st, L, gia, chk });
  }
  badges.sort((a, b) => (b.chk - a.chk) || (a.gia - b.gia));
}
function placeBadges() {
  const d = camera.position.distanceTo(controls.target) / (FLAT ? KF() / .82 : 1);
  const w = Math.max(3.2, Math.min(40, d * .045)), h = w * 200 / 512, lift = FLAT ? 1 : Math.max(8, w * .35);
  const show = d < 6500 && mode === 'mo-ban';
  // chống chồng biển: biển nào đè lên biển đã hiện thì ẩn (phóng gần sẽ hiện đủ)
  const cw = canvas.clientWidth, chh = canvas.clientHeight, ppu = chh / (2 * camera.position.distanceTo(controls.target) * Math.tan(camera.fov * Math.PI / 360));
  const bw = w * ppu + 4, bhh = h * ppu + 3, kept = [], pv = new THREE.Vector3();
  for (const b of badges) {
    let vis = show && !SOLD[b.L.code];
    if (vis) {
      pv.set(b.L.cx, (FLAT ? b.L.h : HB) + lift, b.L.cz).project(camera);
      const x = (pv.x + 1) / 2 * cw, y = (1 - pv.y) / 2 * chh;
      if (x < -bw || x > cw + bw || y < -bhh || y > chh + bhh) vis = false;
      else if (kept.some(([kx, ky]) => Math.abs(kx - x) < bw && Math.abs(ky - y) < bhh)) vis = false;
      else kept.push([x, y]);
    }
    b.sp.visible = vis; b.st.visible = vis && !FLAT;
    if (!vis) continue;
    b.sp.scale.set(w, h, 1); b.sp.position.set(b.L.cx, (FLAT ? b.L.h : HB) + lift, b.L.cz);
    b.st.scale.set(Math.max(.4, w / 40), lift, Math.max(.4, w / 40)); b.st.position.set(b.L.cx, (FLAT ? b.L.h : HB) + lift / 2, b.L.cz);
  }
}

// ---------- labels ----------
const lbBox = $('labels'); const labels = [];
function addLabel(cls, text, x, y, z, minD = 0, maxD = 1e9) {
  const el = document.createElement('div'); el.className = 'lb ' + cls; el.textContent = text; lbBox.appendChild(el);
  labels.push({ el, p: new THREE.Vector3(x, y, z), minD, maxD }); return el;
}
// nhãn dãy (tiền tố) tại tâm nhóm
const groups = new Map();
lots.forEach(L => { const g = groups.get(L.pre) || { x: 0, z: 0, n: 0 }; g.x += L.cx; g.z += L.cz; g.n++; groups.set(L.pre, g) });

const AMEN0 = [];
// toạ độ tiện ích theo ảnh nền 2048px -> mét
const k2m = W / 2048;
for (const [t, x, z] of data.meta.amen || []) addLabel('zone tv', t, X(x), 30, Z(z), 0, 3400);
for (const [t, x, z] of data.meta.zones || []) addLabel('zone', 'Khu ' + t, X(x), 40, Z(z), 900, 9000);

const v = new THREE.Vector3();
function placeLabels() {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = camera.position.distanceTo(controls.target) / (FLAT ? KF() / .82 : 1);
  for (const o of labels) {
    v.copy(o.p).project(camera);
    const vis = v.z < 1 && d >= o.minD && d <= o.maxD && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
    o.el.style.display = vis ? '' : 'none';
    if (vis) o.el.style.transform = `translate(-50%,-50%) translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`;
  }

}

// ---------- camera moves ----------
let anim = null;
function flyTo(tx, tz, dist, pol = .9, az = .35) {
  if (FLAT) { pol = FP; az = 0; dist *= KF() }
  const t0 = performance.now(), fromT = controls.target.clone(), fromP = camera.position.clone();
  const to = new THREE.Vector3(tx, 0, tz);
  const p = new THREE.Vector3(Math.sin(az) * Math.sin(pol), Math.cos(pol), Math.cos(az) * Math.sin(pol)).multiplyScalar(dist).add(to);
  anim = s => { const k = Math.min(1, (s - t0) / 1100), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    controls.target.lerpVectors(fromT, to, e); camera.position.lerpVectors(fromP, p, e); if (k >= 1) anim = null };
}
function bbox(L) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; L.forEach(l => { x0 = Math.min(x0, l.cx); x1 = Math.max(x1, l.cx); z0 = Math.min(z0, l.cz); z1 = Math.max(z1, l.cz) }); return [x0, x1, z0, z1] }
function boxView(L, k, minD) {
  if (!L.length) return; const [x0, x1, z0, z1] = bbox(L), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  if (FLAT) {
    const t = Math.tan(camera.fov * Math.PI / 360), w = canvas.clientWidth, sideW = w > 900 ? 360 : 0, aw = Math.max(300, w - sideW) / w;
    const d = Math.max((z1 - z0 + 24) * 1.12, (x1 - x0 + 24) * 1.12 / (camera.aspect * aw)) / (2 * t);
    const off = sideW ? -(sideW / 2) / w * 2 * d * t * camera.aspect : 0;   // dịch sang phải để không bị bảng bên trái che
    flyTo(cx + off, cz, Math.max(minD * .7 * KF(), d) / KF());
  } else flyTo(cx, cz, Math.max(minD, Math.hypot(x1 - x0, z1 - z0) * k), .85);
}
const groupView = prefixes => boxView(lots.filter(l => prefixes.some(p => l.pre.startsWith(p))), 1.15, 70);
const zoneView = z => boxView(lots.filter(l => l.zone === z), 1.05, 0);
const exactView = p => () => boxView(lots.filter(l => l.pre === p), 1.2, 70);
const VIEWS = {
<<<<<<< HEAD
  'toan-canh': () => FLAT ? boxView(lots, 1, 0) : flyTo(-45, 22, 190, .98, -.62)
=======
  'toan-canh': () => FLAT ? boxView(lots, 1, 0) : flyTo(-82, 50, 185, .95, .25)
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)
};
{ const ps = [...new Set(lots.map(l => l.pre))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  ps.forEach(p => VIEWS['d-' + p] = exactView(p));
  $('chips').innerHTML = `<button data-v="toan-canh" class="on">Toàn dự án</button>${ps.map(p => `<button data-v="d-${p}">Dãy ${p}</button>`).join('')}`;
}
$('chips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.v === 'soon') { $('qm').textContent = 'Phân khu ' + b.textContent.replace('sắp có', '').trim() + ' đang được dựng, anh chị quay lại sau nhé.'; openSide(); return }
  document.querySelectorAll('#chips button').forEach(x => x.classList.toggle('on', x === b));
  window.__track && window.__track('xem_khu', { view: b.dataset.v });
  VIEWS[b.dataset.v]?.();
});

// ---------- card / selection ----------
function fmtArea(a) { return a.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' m²' }
function select(L, fly) {
  const prev = lots[sel]; sel = L ? L.i : -1; if (prev) paint(prev); if (L) paint(L); colors.needsUpdate = true;
  if (!L) { $('card').classList.remove('show'); return }
  window.__track && window.__track('xem_can', { code: L.code });
  const sd = SOLD[L.code], ck = CHK[L.code], q = AVL[L.code] || sd || ck;
  $('cTag').textContent = AVL[L.code] ? 'Còn hàng' : sd ? 'Đã bán' : ck ? 'Check hàng' : TYPE[L.t].name;
  $('card').classList.toggle('chk', !!ck);
  $('card').classList.toggle('open', !!AVL[L.code]); $('card').classList.toggle('sold', !!sd);
  $('cTitle').textContent = L.code;
  $('cText').textContent = (AVL[L.code] ? 'Còn trong quỹ lock chung của bảng hàng.' : sd ? 'Đã bán: ' + (sd.why || '') + '.' : ck ? 'Cần check lại với admin: ' + (ck.why || '') + '.' : 'Chưa thấy trên bảng hàng.') + (q?.dac_diem ? ' ' + q.dac_diem + '.' : '');
  const rows = [['Dãy', L.pre], ['Loại hình', q?.loai || TYPE[L.t].name]];
  if (q?.dt) rows.push(['DT đất', q.dt + ' m²']); else rows.push(['DT đất (ước tính)', '≈ ' + fmtArea(L.area / .81)]);
  if (q?.dtxd) rows.push(['DT xây dựng', q.dtxd + ' m²']);
  if (q?.so_tang) rows.push(['Số tầng', q.so_tang]);
  if (q?.mat_tien) rows.push(['Mặt tiền', q.mat_tien + ' m']);
  if (q?.tcbg) rows.push(['Tiêu chuẩn bàn giao', q.tcbg]);
  { const c = window.HLX_CSBH && window.HLX_CSBH(q?.tcbg, L.zone); if (c) rows.push(['CSBH áp dụng', `<button type="button" class="csbhLink" data-i="${c.i}">${c.name} · xem</button>`]) }
  if (q?.huong) rows.push(['Hướng', q.huong]);
  let html = rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  const bg = q?.bg || {}, d = n => n ? VN(n) : '–';
  if (q?.gia || Object.keys(bg).length) {
    html += `<dt class="h">Bảng giá</dt><dd class="h">${sd ? 'giá lúc mở bán' : 'đ, tạm tính'}</dd>`;
    const P = [['Tiến độ (TTTĐ)', AVL[L.code] || ck ? tttd(q) : bg.tttd, 'big'], ['Giá gồm VAT, chưa KPBT', q.gia],
      ['Thanh toán sớm', bg.tts], ['Vay 70%, HTLS 18 th', bg.vay], ['Vay 70%, HTLS 18 th + CĐLS 18 th', bg.vay_cd], ['Đơn giá TTS / m² đất', bg.don_gia]];
    for (const [a, v, c] of P) if (v) html += `<dt>${a}</dt><dd${c ? ' class="big"' : ''}>${d(v)}</dd>`;
    if (q.offers?.length > 1) html += `<dt class="h">Giá theo đại lý</dt><dd class="h"></dd>` + q.offers.map(o => `<dt>${SRC[o.src] || o.src}</dt><dd>${ty(o.gia)}${o.tcbg ? ' · ' + o.tcbg : ''}</dd>`).join('');
  }
  $('cRows').innerHTML = html;
  extras(L, q);
<<<<<<< HEAD
  taiLieuCan(L);
=======
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)
  $('card').classList.add('show');
  if (fly) flyTo(L.cx, L.cz, FLAT ? 70 : 95, FLAT ? .9 : .78, FLAT ? 0 : L.ax && L.front != null ? frontAz(L) : controls.getAzimuthalAngle());
}
$('cardX').onclick = () => select(null);

// ---------- phiếu tính giá + ảnh chỉ căn ----------
let curL = null, curQ = null, ptgKey = 'tttd';
function extras(L, q) {
  if (q) q = { ...q, _z: L.zone };
  curL = L; curQ = q;
  const can = !!PTG.ZC[L.zone] && q?.gia && !SOLD[L.code];
  $('ptg').hidden = !can;
  if (can) {
    const ks = PTG.plans(q); if (!ks.includes(ptgKey)) ptgKey = 'tttd';
    $('ptgTabs').innerHTML = ks.map(k => `<button data-k="${k}" class="${k === ptgKey ? 'on' : ''}">${PTG.NAME[k]}</button>`).join('');
    $('ptgBody').innerHTML = PTG.html(L.code, q, ptgKey);
  }
  const img = chiCan(L); $('ccImg').src = img.toDataURL('image/jpeg', .9);
  const links = (q?.anh || []).map((u, i) => `<a href="${u}" target="_blank" rel="noopener">Ảnh căn ${q.anh.length > 1 ? i + 1 : ''} ›</a>`).join(' ');
  $('ccLinks').innerHTML = links;
}
<<<<<<< HEAD
// ---------- tài liệu căn từ chủ đầu tư / F1: phiếu tính giá, ảnh chỉ căn, bản vẽ thiết kế mẫu nhà ----------
let TLC = null;
fetch('tai-lieu-can.json?v=' + Math.floor(Date.now() / 6e5)).then(r => r.ok ? r.json() : null).then(d => { TLC = d; if (curL) taiLieuCan(curL) }).catch(() => {});
function taiLieuCan(L) {
  if ($('cc')) $('cc').style.display = '';
  const box = $('tlc'); if (!TLC) { box.hidden = true; return }
  const c = TLC.can?.[L.code] || {}, mau = TLC.mau?.[L.code], tk = mau && TLC.tk?.[mau];
  const G = [], sec = [];
  const add = (title, note, list, cls) => {
    if (!list.length) return; const i0 = G.length; list.forEach(x => G.push(x));
    sec.push(`<div class="tlh">${title}${note ? `<small>${note}</small>` : ''}</div><div class="tlg ${cls || ''}">` +
      list.map((x, k) => `<button type="button" data-g="${i0 + k}"><img loading="lazy" src="${x[1]}" alt="${x[0]}"><span>${x[0]}</span></button>`).join('') + '</div>');
  };
  if (!SOLD[L.code]) add('Phiếu tính giá ' + L.code, 'CSBH hiện hành', c.ptg || [], 'ptg');
  if (c.cc) add('Ảnh chỉ căn ' + L.code, '', [['Ảnh chỉ căn ' + L.code, c.cc]], 'ptg');
  if (tk) add('Thiết kế mẫu nhà ' + mau, tk.length + ' bản vẽ', tk);
  box.hidden = !sec.length; box.innerHTML = sec.join('');
  if (c.cc && $('cc')) $('cc').style.display = 'none';   // ảnh chỉ căn đã có trong mục tài liệu
  box.onclick = e => { const b = e.target.closest('button[data-g]'); if (b) window.openGal && window.openGal(G, +b.dataset.g, L.code + (mau ? ' · mẫu ' + mau : '')) };
}
=======
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)
$('ptgTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; ptgKey = b.dataset.k; extras(curL, curQ); window.__track && window.__track('xem_ptg', { code: curL.code, plan: ptgKey }) };
async function save(cn, name) {
  const blob = await new Promise(r => cn.toBlob(r, 'image/png'));
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [file], title: name }); return } catch (_) {} }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
$('ptgDl').onclick = () => { save(PTG.png(curL.code, curQ, ptgKey), `PTG-${curL.code}-${ptgKey}.png`); window.__track && window.__track('tai_ptg', { code: curL.code, plan: ptgKey }) };
$('ccDl').onclick = () => { save(chiCan(curL, 1600), `Chi-can-${curL.code}.png`); window.__track && window.__track('tai_chi_can', { code: curL.code }) };
$('ccImg').onclick = () => $('ccDl').click();
// ảnh chỉ căn: cắt mặt bằng quanh căn, khoanh đỏ căn và ghi mã
function chiCan(L, size = 900) {
  if (!TEXS.length || TEXS.some(([t]) => !t.image || !t.image.width)) { const c = document.createElement('canvas'); c.width = 4; c.height = 3; return c } const R = 32;   // bán kính ~32 m quanh căn
  let mx = 0, mz = 0; L.poly.forEach(([x, z]) => { mx += x; mz += z }); mx /= L.poly.length; mz /= L.poly.length;
  const cn = document.createElement('canvas'), Hh = Math.round(size * .75); cn.width = size; cn.height = Hh; const g = cn.getContext('2d');
  const swm = R * 2, shm = swm * .75, sxm = mx - swm / 2, sym = mz - shm / 2, s = size / swm;
  g.fillStyle = '#cfe0e6'; g.fillRect(0, 0, size, Hh);
  for (const [t, u0, uw] of TEXS) {   // vẽ phần giao của khung với từng nửa ảnh nền
    const im = t.image, k = im.width / (W * uw), a0 = Math.max(sxm, u0 * W), a1 = Math.min(sxm + swm, (u0 + uw) * W);
    if (a1 <= a0) continue;
    const b0 = Math.max(0, sym), b1 = Math.min(H, sym + shm);
    try { g.drawImage(im, (a0 - u0 * W) * k, b0 * k, (a1 - a0) * k, (b1 - b0) * k, (a0 - sxm) * s, (b0 - sym) * s, (a1 - a0) * s, (b1 - b0) * s) } catch (_) {}
  }
  const P = ([x, z]) => [(x - sxm) * s, (z - sym) * s];
  // làm mờ nhẹ phần còn lại
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, size, Hh);
  g.beginPath(); L.poly.forEach((p, i) => { const [x, y] = P(p); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.closePath();
  g.fillStyle = 'rgba(227,27,35,.55)'; g.fill(); g.lineWidth = size / 160; g.strokeStyle = '#e31b23'; g.stroke();
  const [cx, cy] = P([mx, mz]), fs = Math.round(size / 22);
  g.font = `800 ${fs}px "Be Vietnam Pro",Arial,sans-serif`; const tw = g.measureText(L.code).width;
  const bx = Math.min(size - tw - 40, Math.max(10, cx - tw / 2 - 14)), by = Math.max(10, cy - fs * 2.8);
  g.fillStyle = '#e31b23'; g.beginPath(); g.roundRect(bx, by, tw + 28, fs * 1.5, 10); g.fill();
  g.beginPath(); g.moveTo(cx - 10, by + fs * 1.5); g.lineTo(cx + 10, by + fs * 1.5); g.lineTo(cx, cy - 4); g.fill();
  g.fillStyle = '#fff'; g.fillText(L.code, bx + 14, by + fs * 1.1);
  g.fillStyle = 'rgba(28,29,33,.78)'; g.fillRect(0, Hh - fs * 1.3, size, fs * 1.3);
  g.fillStyle = '#fff'; g.font = `600 ${Math.round(fs * .55)}px "Be Vietnam Pro",Arial,sans-serif`;
  g.fillText(`Elegant Park – MIK Thạch Bàn · Dãy ${L.pre} · ${TYPE[L.t].name}${(AVL[L.code] || CHK[L.code] || SOLD[L.code] || {}).dt ? ' · ' + (AVL[L.code] || CHK[L.code] || SOLD[L.code]).dt + ' m²' : ''}`, 16, Hh - fs * .45);
  // la bàn
  g.font = `800 ${Math.round(fs * .6)}px "Be Vietnam Pro",Arial,sans-serif`; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 4;
  g.strokeText('B ↑', size - fs * 2.2, fs * 1.1); g.fillText('B ↑', size - fs * 2.2, fs * 1.1);
  return cn;
}

// ---------- picking ----------
const ray = new THREE.Raycaster(), mp = new THREE.Vector2(); let down = null;
function pick(e) {
  const r = canvas.getBoundingClientRect(); mp.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(mp, camera);
  const bh = ray.intersectObjects(badges.filter(b => b.sp.visible).map(b => b.sp))[0]; if (bh) return lots[bh.object.userData.lot];
  if (!FLAT) { const hh = ray.intersectObject(houses)[0]; if (hh) return lots[bld.triLot[hh.faceIndex]] }
  const hit = ray.intersectObject(mesh)[0];
  return hit ? lots[lotOf[hit.face.a]] : null;
}
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; stopRot() });
canvas.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) select(pick(e), false); down = null });
const tip = $('tip');
canvas.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const L = pick(e); const old = lots[hov]; hov = L ? L.i : -1;
  if (old !== L) { if (old) paint(old); if (L) paint(L); colors.needsUpdate = true }
  if (!L) { tip.style.display = 'none'; canvas.style.cursor = 'grab'; return }
  canvas.style.cursor = 'pointer'; const q = AVL[L.code] || SOLD[L.code] || CHK[L.code];
  tip.innerHTML = `<b>${L.code}</b>${AVL[L.code] ? '<i>Còn hàng</i>' : SOLD[L.code] ? '<i class="sold">Đã bán</i>' : CHK[L.code] ? '<i class="chk">Check hàng</i>' : ''}<span class="s">${TYPE[L.t].name}${AVL[L.code] && tttd(q) ? ' · TTTĐ ' + ty(tttd(q)) : ''}</span>`;
  tip.style.display = 'block'; tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 14) + 'px';
});
canvas.addEventListener('pointerleave', () => tip.style.display = 'none');

// ---------- search & quỹ ----------
const norm = s => { s = s.toUpperCase().replace(/\s+/g, '').replace(/\./g, '-'); const m = s.match(/^(?:LK)?(\d)-?(\d{1,2})([A-Z]?)$/); return m ? `LK${m[1]}-${m[2].padStart(2, '0')}${m[3]}` : s };
$('srch').onsubmit = e => {
  e.preventDefault(); const q = norm($('q').value); if (!q) return;
  const L = byCode.get(q) || lots.find(l => l.code.replace('-', '') === q.replace('-', ''));
  $('qm').textContent = L ? '' : `Chưa tìm thấy căn ${q} trên sa bàn.`;
  if (L) { select(L, true); window.__track && window.__track('tim_can', { code: L.code }) }
};
const avl = Object.entries(AVL).sort((a, b) => (tttd(a[1]) || 9e15) - (tttd(b[1]) || 9e15));
const onMap = avl.filter(([c]) => byCode.has(c)), off = [...Object.keys(AVL), ...Object.keys(CHK), ...Object.keys(SOLD)].filter(c => !byCode.has(c)).map(c => [c]);
$('quyN').textContent = onMap.length; $('quyD').textContent = quy.updated || '';
$('quy').innerHTML = onMap.map(([c, q]) => `<li><button data-c="${c}"><b>${c}</b><span>${q.loai || ''} · ${q.dt || '?'} m²</span><em${tttd(q) ? '' : ' class="g"'}>${tttd(q) ? ty(tttd(q)) : 'liên hệ'}</em></button></li>`).join('');
const ckl = Object.entries(CHK).filter(([c]) => byCode.has(c));
$('ckN').textContent = ckl.length;
$('chk').innerHTML = ckl.map(([c, q]) => `<li><button data-c="${c}"><b>${c}</b><span>${q.loai || ''} · ${q.dt || '?'} m²</span><em class="o">${q.gia ? ty(q.gia) : 'check'}</em></button></li>`).join('');
$('chk').onclick = e => { const b = e.target.closest('button'); if (b) select(byCode.get(b.dataset.c), true) };
const sdl = Object.entries(SOLD).filter(([c]) => byCode.has(c));
$('sdN').textContent = sdl.length;
$('sold').innerHTML = sdl.map(([c, q]) => `<li><button data-c="${c}"><b>${c}</b><span>${q.loai || ''} · ${q.dt || '?'} m²</span><em class="g">Đã bán</em></button></li>`).join('');
$('sold').onclick = e => { const b = e.target.closest('button'); if (b) select(byCode.get(b.dataset.c), true) };
if (off.length) { $('nopos').hidden = false; $('nopos').textContent = 'Chưa định vị trên sa bàn: ' + off.map(x => x[0]).join(', ') + '.' }
$('quy').onclick = e => { const b = e.target.closest('button'); if (b) select(byCode.get(b.dataset.c), true) };

// ---------- legend ----------
function legend() {
  const items = [[AV.getStyle(), 'Còn hàng', lots.filter(l => l.av).length], [CK.getStyle(), 'Check admin', lots.filter(l => l.ck && !l.av).length],
    [SD.getStyle(), 'Đã bán', lots.filter(l => l.sd && !l.av && !l.ck).length]];
  $('lgItems').innerHTML = items.map(([c, t, n]) => `<li><i style="background:${c};opacity:.85"></i>${t}<b>${VN(n)}</b></li>`).join('');
}
// ---------- tools ----------
let rot = false;
function stopRot() { rot = false }
$('bRot').textContent = FLAT ? 'Xem 3D' : 'Mặt bằng'; $('bRot').title = 'Chuyển giữa mặt bằng nhìn thẳng và góc nghiêng 3D';
$('bRot').onclick = () => { FLAT = !FLAT; applyMode(); show3D(); $('bRot').textContent = FLAT ? 'Xem 3D' : 'Mặt bằng'; $('bRot').classList.toggle('on', !FLAT); $('bRot').setAttribute('aria-pressed', !FLAT);
  const d = camera.position.distanceTo(controls.target); flyTo(controls.target.x, controls.target.z, FLAT ? d * 1.25 : d * .5, .85, .35) };
const wide = () => matchMedia('(min-width:1181px)').matches;
function openSide() { $('side').classList.remove('closed'); if (!wide()) $('side').classList.add('open') }
$('bInfo').onclick = () => { const s = $('side'); if (s.classList.contains('closed')) { s.classList.remove('closed'); if (!wide()) s.classList.add('open'); } else if (wide()) { s.classList.add('closed'); } else s.classList.toggle('open') };
if (!wide()) $('side').classList.add('open');   // mở sa bàn: luôn hiện ô thông tin (cả trên điện thoại)
$('sideX').onclick = () => { $('side').classList.add('closed'); $('side').classList.remove('open'); };

// ---------- loop ----------
function size() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
addEventListener('resize', size); size();
camera.position.set(20, 300, 280); controls.target.set(0, 0, 0);
show3D(); paintAll(); VIEWS['toan-canh']();
let loaded = false;
function hideLoad() { if (loaded) return; loaded = true; const l = $('load'); l.style.opacity = 0; setTimeout(() => l.remove(), 700) }
setTimeout(hideLoad, 6000);
renderer.setAnimationLoop(t => {
  if (anim) anim(t);
  if (rot && !anim) { const a = .0012, o = camera.position.clone().sub(controls.target); o.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); camera.position.copy(controls.target).add(o) }
<<<<<<< HEAD
  controls.update(); updateSat(t); placeBadges(); renderer.render(scene, camera); placeLabels();
=======
  controls.update(); placeBadges(); renderer.render(scene, camera); placeLabels();
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)
});
// mở theo #mã-căn
const hc = decodeURIComponent(location.hash.slice(1)); if (hc && byCode.has(norm(hc))) setTimeout(() => select(byCode.get(norm(hc)), true), 1300);
}
