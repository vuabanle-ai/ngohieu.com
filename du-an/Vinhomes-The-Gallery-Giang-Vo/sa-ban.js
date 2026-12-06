import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const PTG = { ZC: {} };   // The Gallery: chưa có bảng hàng đại lý, không dựng phiếu tính giá
{
// ===== Sa bàn 2D Vinhomes The Gallery – 148 Giảng Võ, Ba Đình: 199 căn thấp tầng thương mại (Gum · Soho · Ginza) =====
// Nền = tổng mặt bằng CĐT (250821-VHG-TMB-v3); toạ độ = (điểm PDF − góc khung) × 0,6
// lots-gallery.json: lots:[[mã, G|S|N, [[x,z]…], dãy, [tổng DTXD, DT sàn T1, DT bổ sung, mẫu kiến trúc]]]
// lots-dao-ngoc.json: {meta:{w,h} (mét), lots:[[mã, loại Y|P|K, [[x,z]…] (mét, gốc góc trên-trái ảnh nền)]]}
// quy-hang.json: {updated, available:{mã:{src,tcbg,loai,dt,dtxd,gia,huong}}, sold:{}}
const $ = id => document.getElementById(id);
const KHU = 'gallery';
const ZNAME = { LGU: 'Little Gum', LGU2: 'Little Gum 2', LGU1: 'Little Gum 1', NK: 'Mặt đường Ngọc Khánh', LSO1: 'Little Soho 1', LSO2: 'Little Soho 2', LGI2: 'Little Ginza 2' }; let ZN = 'Vinhomes The Gallery';
const MAU = { 'ĐN3': 'Cổ điển Pháp', 'ĐN8': 'New York', 'ĐN9': 'Đông Âu', 'ĐN10': 'Gum', CB6: 'Manhattan' };
// kiến trúc mặt tiền từng căn (mã mẫu in trên tổng mặt bằng CĐT) + ảnh phối cảnh CĐT
const KT = {
  'ĐN3': { f: 'dn3', c: 0x1f8a7a, d: 'Ban công sắt rèn hoa văn, phào chỉ mảnh, sơn be sáng, tỷ lệ chuẩn mực kiểu Paris.' },
  'ĐN8': { f: 'dn8', c: 0x8a5a3c, d: 'Tường nâu trầm, viền chỉ ngang sáng màu, gờ cửa thanh mảnh, cửa sổ khung đen.' },
  'ĐN9': { f: 'dn9', c: 0xb8862b, d: 'Gờ phào, hoa văn nổi quanh khung cửa sổ, cửa mái vòm kiểu baroque, gợi cung điện châu Âu.' },
  'ĐN10': { f: 'dn10', c: 0x2b4d8c, d: 'Cảm hứng từ GUM ở Quảng trường Đỏ (Moscow): hệ cửa vòm liên tục, vòm cong barrel vault, hàng cột đối xứng.' },
  CB6: { f: 'cb6', c: 0xa3263a, d: 'Khối nhà thẳng đứng, chi tiết gọn, hệ cửa vòm kính vút cao.' }
};
let ktSel = null;
const small = matchMedia('(max-width:900px)').matches;
const TYPE = {
  G: { name: 'Shophouse dãy GUM', short: 'GUM', h: 15, roof: 0xc9a48f },
  S: { name: 'Shophouse dãy SOHO', short: 'SOH', h: 15, roof: 0x8b937e },
  N: { name: 'Shophouse dãy GINZA', short: 'GIN', h: 15, roof: 0x1f2a6b }
};
const WALL = new THREE.Color(0xfbf8f2), AV = new THREE.Color(0x12b336), SD = new THREE.Color(0x7d8085), CK = new THREE.Color(0xffd000), DIM = new THREE.Color(0xe4e2dc), SEL = new THREE.Color(0xe31b23);
const SRC = { MV: 'Mai Việt Land', RBS: 'RBS', MH: 'Mayhomes', TP: 'Trường Phát (CEN)', RM: 'Roman', VHS: 'VHS' }; // tên khác hiển thị nguyên văn
const VN = n => n.toLocaleString('vi-VN');
const ty = n => (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ';

try { await Promise.race([document.fonts.load('800 25px "Be Vietnam Pro"'), new Promise(r => setTimeout(r, 2500))]) } catch (_) {}
const [data, quy] = await Promise.all([
  fetch(`lots-${KHU}.json?v=1`).then(r => r.json()),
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
scene.fog = new THREE.Fog(0xcfe0e6, 6000, 11000);
const camera = new THREE.PerspectiveCamera(42, 1, 2, 60000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = .08;
controls.maxPolarAngle = Math.PI * .46; controls.minDistance = 12; controls.maxDistance = 2500;
controls.screenSpacePanning = false; controls.zoomToCursor = true;
// chế độ xem: 'flat' = mặt bằng nhìn thẳng từ trên xuống (mặc định), '3d' = góc nghiêng xoay được
let FLAT = true; const FP = .0005, FOV_FLAT = 18, FOV_3D = 42;
const KF = () => .82 * Math.tan(21 * Math.PI / 180) / Math.tan(FOV_FLAT * Math.PI / 360);
function applyMode() {
  camera.fov = FLAT ? FOV_FLAT : FOV_3D; camera.updateProjectionMatrix();
  if (scene.fog) { scene.fog.near = FLAT ? 40000 : 6000; scene.fog.far = FLAT ? 60000 : 11000 }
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
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-600, 900, 500); scene.add(sun);

// nền: mặt bằng 3D tiện ích của CĐT (đã căn khớp từng căn với TMB v3), mờ dần ở mép để hoà vào ảnh vệ tinh xung quanh
const parts = small ? [[`nen-${KHU}-nho.jpg?v=4`, 0, 1]] : [[`nen-${KHU}-a.jpg?v=4`, 0, 1]];
let nTex = 0; const TEXS = [];
const MASK = new THREE.TextureLoader().load('mask-gallery.png?v=1');
for (const [f, u0, uw] of parts) {
  const t = new THREE.TextureLoader().load(f, () => { if (++nTex === parts.length) { hideLoad(); if (curL) extras(curL, curQ) } });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); TEXS.push([t, u0, uw]);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(W * uw, H), new THREE.MeshLambertMaterial({ map: t, alphaMap: MASK, transparent: true, depthWrite: false }));
  g.renderOrder = -1; g.rotation.x = -Math.PI / 2; g.position.x = -W / 2 + W * (u0 + uw / 2); scene.add(g);
}
const sea = new THREE.Mesh(new THREE.PlaneGeometry(W * 4, H * 4), new THREE.MeshBasicMaterial({ color: 0x8ec3cf }));
sea.rotation.x = -Math.PI / 2; sea.position.y = -0.6; scene.add(sea); sea.visible = false;

// ---------- ảnh vệ tinh (Esri World Imagery) xung quanh dự án: căn theo bờ hồ Giảng Võ và đường Giảng Võ ----------
const GEO = {"A": [[0.067851025, -0.086845352], [0.086845352, 0.067851025]], "b": [234.5351, 134.4794], "X0": 26015, "Y0": 14425};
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
  if (now - satLast < 250) return; satLast = now;
  for (const T of SATT.values()) if (T.m) T.m.visible = false;
  if (!SAT_ON) return;
  const d = camera.position.distanceTo(controls.target), hh = d * Math.tan(camera.fov * Math.PI / 360) * (FLAT ? 1 : 2.5), hw = hh * camera.aspect;
  const spm = canvas.clientHeight * renderer.getPixelRatio() / (2 * hh), tx = controls.target.x, tz = controls.target.z;
  const zt = Math.max(13, Math.min(19, Math.round(Math.log2(146000 * spm / 0.49)) + 1));   // nét: 1 px ảnh ≤ 1 px màn hình, tối đa zoom 19
  const want = [];
  // nền thô luôn có (z13-14) + mức chi tiết theo độ phóng
  for (const z of [...new Set([13, 14, Math.min(zt, 15), zt])]) {
    const m = z < zt ? 2.2 : 1.25, L = tilesIn(z, tx - hw * m - 3000 * (z <= 14), tz - hh * m - 3000 * (z <= 14), tx + hw * m + 3000 * (z <= 14), tz + hh * m + 3000 * (z <= 14));
    if (L.length > (z === zt ? 220 : 90)) continue;
    for (const T of L) { T.used = ++satUse; if (T.m) T.m.visible = true; else if (!T.st) want.push(T) }
  }
  want.sort((a, b) => b.z - a.z);
  for (const T of want) { if (satLoading >= 12) break; loadSat(T) }
  const live = [...SATT.values()].filter(T => T.st === 2);
  if (live.length > 480) live.sort((a, b) => a.used - b.used).slice(0, live.length - 260).forEach(T => { if (T.m.visible) return; scene.remove(T.m); T.m.geometry.dispose(); T.m.material.map.dispose(); T.m.material.dispose(); T.m = null; T.st = 0 });
}
scene.background.set(0x6f7a5e); if (scene.fog) scene.fog.color.set(scene.background);


// ---------- lots ----------
const X = x => x - W / 2, Z = z => z - H / 2;
const lots = []; const geos = []; let vtx = 0;
const byCode = new Map();
for (const [code, t, poly, zone, info] of data.lots) {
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
  const L = { zone: zone || 'EP', info: info || [], poly, ax: lotAxis(poly.map(([x, z]) => [X(x), Z(z)])), code, t, i: lots.length, start: vtx, n, cx, cz: -cz, h, area, pre: code.split('-')[0], av: !!AVL[code], sd: !!SOLD[code], ck: !!CHK[code] };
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

// ---------- 3D: khối nhà 5 tầng, mặt tiền dán ảnh phối cảnh CĐT theo đúng kiểu kiến trúc từng căn ----------
// mat-tien.jpg: 5 ô 256×640 (Cổ điển Pháp ĐN3, New York ĐN8, Đông Âu ĐN9, Gum ĐN10, Manhattan CB6); thêm 5 ô màu tường hồi tương ứng
const KT_IDX = { 'ĐN3': 0, 'ĐN8': 1, 'ĐN9': 2, 'ĐN10': 3, CB6: 4 }, KT_WALL = ['#d8c3a8', '#7b6656', '#b88e72', '#cdb089', '#c9b0a6', '#9c8064', '#8f6a4e'];
// mặt nhìn ra hồ Giảng Võ (dãy cong LGU.GUM-07…17; 01–06 là góc Đê La Thành, giữ Cổ điển Pháp ĐN3): mặt tiền theo phối cảnh mặt hồ của CĐT, 4 nhịp xoay vòng (ô 5–8)
const isHo = L => /^LGU\.GUM-(0[7-9]|1\d)$/.test(L.code);
const hoTile = L => 5 + Math.floor((+L.code.slice(-2) - 1) / 2) % 4;
// thân dãy mặt đường Đê La Thành – Ngọc Khánh (NK.GUM-06…19, ĐN9 trên TMB; hai đầu 01–05, 20–24 là góc Cổ điển Pháp ĐN3): mặt tiền theo phối cảnh CĐT, 2 nhịp xen nhau (ô 9–10)
const isNK = L => /^NK\.GUM-(0[6-9]|1\d)$/.test(L.code);
const nkTile = L => 9 + Math.floor((+L.code.slice(-2) - 1) / 2) % 2;
const NT = 19, H3 = 42, BAY = 12, BAYW = H3 * 256 / 640;   // BAYW: bề rộng khoang đúng tỷ lệ ảnh   // 1 đơn vị ≈ 0,5 m: cao ~21 m (5 tầng), mỗi ô mặt tiền ~6 m
const ftex = (() => { const cn = document.createElement('canvas'); cn.width = 256 * NT; cn.height = 640; const g = cn.getContext('2d');
  g.fillStyle = '#ece7de'; g.fillRect(18 * 256, 0, 256, 640);   // mặt mái bằng
  KT_WALL.forEach((c, i) => { g.fillStyle = c; g.fillRect((11 + i) * 256, 0, 256, 640); g.fillStyle = 'rgba(255,255,255,.12)'; for (let y = 128; y < 640; y += 128) g.fillRect((11 + i) * 256, y, 256, 6) });
  const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const im = new Image(); im.onload = () => { g.drawImage(im, 0, 0); t.needsUpdate = true }; im.src = 'mat-tien.jpg?v=4';
  return t })();
const B3 = { P: [], N: [], UV: [], C: [] }; const RF = { P: [], UV: [], C: [] };
const UT = (tile, a) => (tile * 256 + 2 + a * 252) / (256 * NT);
function q3(a, b, c, d, n, uv) { for (const [p, t] of [[a, uv[0]], [b, uv[1]], [c, uv[2]], [a, uv[0]], [c, uv[2]], [d, uv[3]]]) { B3.P.push(...p); B3.N.push(...n); B3.UV.push(...t); B3.C.push(1, 1, 1) } }
const PW = lots.map(L => L.poly.map(([x, z]) => [X(x), Z(z)]));
const inPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c } return c };
const BB = PW.map(P => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; P.forEach(([x, z]) => { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z) }); return [a, b, c, d] });
const shared = (me, x, z) => PW.some((P, j) => j !== me && x > BB[j][0] - 1 && x < BB[j][1] + 1 && z > BB[j][2] - 1 && z < BB[j][3] + 1 && inPoly(x, z, P));
for (const L of lots) {
  L.s3 = B3.P.length / 3;
  const ti = isHo(L) ? hoTile(L) : isNK(L) ? nkTile(L) : KT_IDX[L.info[3]] ?? 0, wi = isHo(L) ? 5 : isNK(L) ? 6 : ti;
  let pts = L.poly.map(([x, z]) => [X(x), Z(z)]); let cx = 0, cz = 0; pts.forEach(p => { cx += p[0]; cz += p[1] }); cx /= pts.length; cz /= pts.length;
  pts = pts.map(([x, z]) => [cx + (x - cx) * .97, cz + (z - cz) * .97]);
  const ax = L.ax, n = pts.length;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz); if (len < .3) continue;
    let nx = dz / len, nz = -dx / len; if (((p[0] + q[0]) / 2 - cx) * nx + ((p[1] + q[1]) / 2 - cz) * nz < 0) { nx = -nx; nz = -nz }
    const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, open = !shared(L.i, mx + nx * 1.2, mz + nz * 1.2);
    // chỉ dán mặt tiền ở mặt quay ra phố (phía ô thông số trên TMB) và mặt hông căn góc; mặt sau (giáp hành lang kỹ thuật) là tường trơn
    const fd = L.info[4] || [0, 0], dotF = nx * fd[0] + nz * fd[1];
    const front = open && len > 4 && dotF > -0.35, nb = front ? Math.max(1, Math.ceil(len / BAYW - .15)) : 1, rr = front ? Math.min(1, len / nb / BAYW) : 1, tile = front ? ti : 11 + wi;
    for (let k = 0; k < nb; k++) { const a0 = k / nb, a1 = (k + 1) / nb, x0 = p[0] + dx * a0, z0 = p[1] + dz * a0, x1 = p[0] + dx * a1, z1 = p[1] + dz * a1;
      // giữ đúng tỷ lệ ảnh mặt tiền (256×640): khoang hẹp thì cắt lấy phần giữa ảnh, không bóp/kéo méo
      const u0 = UT(tile, .5 - rr / 2), u1 = UT(tile, .5 + rr / 2);
      const A = [x0, 0, z0], B = [x1, 0, z1], C = [x1, H3, z1], D = [x0, H3, z0];
      const ok = ((B[2] - A[2]) * H3) * nx + (-(B[0] - A[0]) * H3) * nz;   // pháp tuyến (B−A)×(D−A)
      if (ok < 0) q3(A, B, C, D, [nx, 0, nz], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]); else q3(B, A, D, C, [nx, 0, nz], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]) } }
  // mái bằng + tum
  L.n3 = B3.P.length / 3 - L.s3;
  // mái bằng: lớp riêng, in mã căn + thông số (texture canvas phủ toàn khu, UV theo toạ độ)
  L.pw = pts; L.sR = RF.P.length / 3;
  const v2 = pts.map(p => new THREE.Vector2(p[0], p[1])), tr = THREE.ShapeUtils.triangulateShape(v2, []);
  for (const [a, b, c] of tr) { const A = [pts[a][0], H3, pts[a][1]], B = [pts[b][0], H3, pts[b][1]], C = [pts[c][0], H3, pts[c][1]];
    const up = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]);
    for (const P of up > 0 ? [A, B, C] : [A, C, B]) { RF.P.push(...P); RF.UV.push(.5 + P[0] / W, .5 - P[2] / H); RF.C.push(1, 1, 1) } }
  L.nR = RF.P.length / 3 - L.sR;
}
const g3 = new THREE.BufferGeometry();
g3.setAttribute('position', new THREE.Float32BufferAttribute(B3.P, 3)); g3.setAttribute('normal', new THREE.Float32BufferAttribute(B3.N, 3));
g3.setAttribute('uv', new THREE.Float32BufferAttribute(B3.UV, 2)); g3.setAttribute('color', new THREE.Float32BufferAttribute(B3.C, 3));
const bld = new THREE.Mesh(g3, new THREE.MeshLambertMaterial({ map: ftex, vertexColors: true }));
bld.visible = false; scene.add(bld);
const roofTex = (() => {
  const CWp = small ? 3072 : 6144, CHp = Math.round(CWp * H / W), k = CWp / W, cn = document.createElement('canvas'); cn.width = CWp; cn.height = CHp;
  const g = cn.getContext('2d'); g.lineJoin = 'round'; const P = (x, z) => [(x + W / 2) * k, (z + H / 2) * k];
  const n1 = v => (+v).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  for (const L of lots) {
    g.beginPath(); L.pw.forEach(([x, z], i) => { const [u, v] = P(x, z); i ? g.lineTo(u, v) : g.moveTo(u, v) }); g.closePath();
    g.fillStyle = '#efe9df'; g.fill(); g.strokeStyle = '#a99c88'; g.lineWidth = Math.max(1.5, k * .35); g.stroke();
    let cx = 0, cz = 0; L.pw.forEach(p => { cx += p[0]; cz += p[1] }); cx /= L.pw.length; cz /= L.pw.length;
    const A = L.ax, fd = L.info[4] || [A.ux, A.uz];
<<<<<<< HEAD
    // chữ chạy theo chiều sâu căn, một chiều đọc chung; thử phân giác 2 tường hông và từng tường hông (căn hình thang/khuyết), lấy hướng cho chữ to nhất
    const nm = a => { while (a > Math.PI * .15) a -= Math.PI; while (a <= -Math.PI * .85) a += Math.PI; return a };
    const AN = [nm(Math.atan2(fd[1], fd[0]))]; { const E = [], m = L.pw.length; for (let i = 0; i < m; i++) { const a = L.pw[i], b = L.pw[(i + 1) % m], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
      if (l > 2 && Math.abs(dx * fd[0] + dz * fd[1]) / l > .8) { const sg = dx * fd[0] + dz * fd[1] > 0 ? 1 : -1; E.push([l, dx / l * sg, dz / l * sg]) } }
      E.sort((p, q) => q[0] - p[0]); if (E.length) { const e = E.slice(0, 2); let vx = 0, vz = 0; for (const [, x, z] of e) { vx += x; vz += z } AN[0] = nm(Math.atan2(vz, vx)); for (const [, x, z] of e) AN.push(nm(Math.atan2(z, x))) } }
    const [g1, b1, o1, w1] = L.info;
    const F = (fw, px) => `${fw} ${px}px "Be Vietnam Pro",Arial,sans-serif`;
    const info = [`XD ${n1(g1)} m²`, `T1 ${n1(b1)} · BS ${n1(o1)}`, w1 ? `${MAU[w1] || ''} ${w1}`.trim() : ''].filter(Boolean), n = info.length;
    // bề rộng chữ ở cỡ 100px, các cỡ khác suy tỷ lệ
    g.font = F(800, 100); const wC = g.measureText(L.code).width / 100; g.font = F(600, 100); const wI = Math.max(...info.map(t => g.measureText(t).width)) / 100;
    // A: mã căn trái – thông số phải;  B: mã căn trên – thông số dưới (mái ngắn/khuyết)
    const lay = (Rw, Rh) => { let r = { sc: -1 };
      for (const f of [.3, .34, .38, .42, .46]) { const c = Math.min(Rh * .72, Rw * (f - .03) / wC), i = Math.min(Rh / (n + .15) * .97, Rw * (.99 - f) / wI), sc = Math.min(c, i * 1.45);
        if (sc > r.sc) r = { A: 1, f, c, i, sc } }
      const lh = Rh / (n + 1.45), bC = Math.min(lh * 1.3, Rw * .97 / wC), bI = Math.min(lh * .97, Rw * .97 / wI), sb = Math.min(bC, bI * 1.45);
      return sb > r.sc ? { A: 0, c: bC, i: bI, sc: sb } : r };
    const srch = ang => { const e1 = [Math.cos(ang), Math.sin(ang)], e2 = [-e1[1], e1[0]];
    // khung chữ = hình chữ nhật lớn nhất nằm gọn trong mái thật (tránh phần khuyết/giếng trời), xét trong hệ trục chiều đọc
    const Q = L.pw.map(([x, z]) => { const [u, v] = P(x, z); return [u * e1[0] + v * e1[1], u * e2[0] + v * e2[1]] });
    let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9; for (const [a, b] of Q) { s0 = Math.min(s0, a); s1 = Math.max(s1, a); t0 = Math.min(t0, b); t1 = Math.max(t1, b) }
    const hc = Math.max(1, Math.min(s1 - s0, t1 - t0) / 40), nS = Math.ceil((s1 - s0) / hc), nT = Math.ceil((t1 - t0) / hc), mg = k * .2;
    const inP = (x, y) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [xi, yi] = Q[i], [xj, yj] = Q[j]; if ((yi > y) != (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c } return c };
    const dE = (x, y) => { let m = 1e9; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [ax, ay] = Q[j], [bx, by] = Q[i], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)); m = Math.min(m, Math.hypot(x - ax - t * dx, y - ay - t * dy)) } return m };
    // chọn trong mọi hình chữ nhật cực đại nằm gọn trong mái, khung nào cho chữ to nhất
    const hgt = new Array(nS).fill(0), cand = []; let best = { sc: -1, s: 0, t: 0, w: 1, h: 1, L: null };
    for (let j = 0; j < nT; j++) { const y = t0 + (j + .5) * hc;
      for (let i = 0; i < nS; i++) { const x = s0 + (i + .5) * hc; hgt[i] = inP(x, y) && dE(x, y) > mg ? hgt[i] + 1 : 0 }
      const st = []; for (let i = 0; i <= nS; i++) { const hh = i < nS ? hgt[i] : 0; let st0 = i;
        while (st.length && st[st.length - 1][1] >= hh) { const [si, sh] = st.pop(); st0 = si; const w = (i - si) * hc, h = sh * hc;
          if (w * h > 0) { const Ly = lay(w, h); cand.push({ sc: Ly.sc, s: s0 + si * hc, t: y + hc / 2 - h, w, h, L: Ly }) } }
        st.push([st0, hh]) } }
    // chữ to gần nhất có thể, ưu tiên đặt giữa mái cho các căn đều nhau
    { let mx = 0; for (const c of cand) mx = Math.max(mx, c.sc); let qs = 0, qt = 0; Q.forEach(([a, b]) => { qs += a; qt += b }); qs /= Q.length; qt /= Q.length; let bd = 1e18;
      for (const c of cand) if (c.sc >= mx * .9) { const d = Math.hypot(c.s + c.w / 2 - qs, c.t + c.h / 2 - qt) - c.sc * 2; if (d < bd) { bd = d; best = c } } }
      return { best, e1, e2, ang } };
    let R0 = null; AN.forEach((a, q) => { const r = srch(a); if (!R0 || r.best.sc > R0.best.sc * (q ? 1.04 : 1)) R0 = r });
    const { best, e1, e2, ang } = R0;
    const Rw = best.w, Rh = best.h, cs = best.s + Rw / 2, ct = best.t + Rh / 2, Ly = best.L || lay(Rw, Rh), aC = Ly.c, aI = Ly.i, bC = Ly.c, bI = Ly.i;
    g.save(); g.translate(cs * e1[0] + ct * e2[0], cs * e1[1] + ct * e2[1]); g.rotate(ang); g.textBaseline = 'middle';
    g.fillStyle = '#7a1020';
    if (Ly.A) {
      g.textAlign = 'left'; g.font = F(800, aC); g.fillText(L.code, -Rw / 2, 0);
      const lh = Rh / (n + .15); g.font = F(600, aI); g.fillStyle = '#3d362d';
      info.forEach((t, m) => g.fillText(t, -Rw / 2 + Rw * Ly.f, (m - (n - 1) / 2) * lh));
    } else {
      const lh = Rh / (n + 1.45); g.textAlign = 'center'; g.font = F(800, bC); g.fillText(L.code, 0, -Rh / 2 + lh * .72);
      g.font = F(600, bI); g.fillStyle = '#3d362d'; info.forEach((t, m) => g.fillText(t, 0, -Rh / 2 + lh * (1.95 + m)));
    }
=======
    // một chiều đọc chung: chữ chạy dọc chiều sâu căn, luôn đọc từ dưới lên (căn nằm ngang: trái → phải)
    let ang = Math.atan2(fd[1], fd[0]); while (ang > Math.PI * .15) ang -= Math.PI; while (ang <= -Math.PI * .85) ang += Math.PI;
    const dep = Math.abs(fd[0] * A.ux + fd[1] * A.uz) > .7, len = (dep ? A.len : A.wid) * k * .9, wid = (dep ? A.wid : A.len) * k * .86, [g1, b1, o1, w1] = L.info, [u, v] = P(cx, cz);
    g.save(); g.translate(u, v); g.rotate(ang); g.textBaseline = 'middle';
    const F = (fw, px) => `${fw} ${px}px "Be Vietnam Pro",Arial,sans-serif`, fit = (t, fw, px, maxw) => { g.font = F(fw, px); while (g.measureText(t).width > maxw && px > 3) { px *= .92; g.font = F(fw, px) } return px };
    // trái: mã căn
    const cw = len * .5; g.textAlign = 'left'; fit(L.code, 800, wid * .5, cw * .96); g.fillStyle = '#7a1020'; g.fillText(L.code, -len / 2, 0);
    // phải: thông số 3 dòng
    const info = [`XD ${n1(g1)} m²`, `T1 ${n1(b1)} · BS ${n1(o1)}`, w1 ? `${MAU[w1] || ''} ${w1}`.trim() : ''].filter(Boolean), lh = wid / (info.length + .4);
    let px = lh * .78; for (const t of info) px = Math.min(px, fit(t, 600, px, len * .47));
    g.font = F(600, px); g.fillStyle = '#3d362d';
    info.forEach((t, n) => g.fillText(t, -len / 2 + cw + len * .02, (n - (info.length - 1) / 2) * lh));
>>>>>>> 9d7e61e (Quỹ hàng Ocean City: tự cập nhật từ bảng hàng đại lý 16:38 05/12/2026)
    g.restore();
  }
  const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
})();
const gR = new THREE.BufferGeometry(); gR.setAttribute('position', new THREE.Float32BufferAttribute(RF.P, 3)); gR.setAttribute('uv', new THREE.Float32BufferAttribute(RF.UV, 2)); gR.setAttribute('color', new THREE.Float32BufferAttribute(RF.C, 3)); gR.computeVertexNormals();
const roofM = new THREE.Mesh(gR, new THREE.MeshBasicMaterial({ map: roofTex, vertexColors: true, side: THREE.DoubleSide }));
roofM.visible = false; scene.add(roofM);
const lotOfR = new Int32Array(RF.P.length / 3); lots.forEach(L => lotOfR.fill(L.i, L.sR, L.sR + L.nR));
const colR = gR.attributes.color;
// ---------- 2 tòa tháp văn phòng & dịch vụ 40 và 39 tầng (khối đế 5 tầng) theo phối cảnh CĐT ----------
// chân đế lấy từ mặt bằng 3D CĐT; 1 đơn vị ≈ 0,49 m: tầng ≈ 4 m ≈ 8,2 đv
const TOWERS = [{ t: [255.3, -163.8, 312.2, -19.1], p: [238.4, -182.6, 358.1, -4.1], n: 40 }, { t: [252.3, 32.4, 309.8, 146.5], p: [236.8, 28.7, 356.8, 163.3], n: 39 }];
const FLR = 8.2, POD = 5;
function glassTex(cols, rows, podium) {
  const cn = document.createElement('canvas'); cn.width = 512; cn.height = 512; const g = cn.getContext('2d');
  // theo phối cảnh CĐT: khung trắng bạc, lưới đố dày, kính xám nhạt phản trời, rải rác ô đèn vàng ấm
  g.fillStyle = podium ? '#ece7de' : '#f4f5f4'; g.fillRect(0, 0, 512, 512);
  const cw = 512 / cols, rh = 512 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const lit = Math.random() < (podium ? .45 : .12);
    const grd = g.createLinearGradient(0, j * rh, 0, (j + 1) * rh);
    if (lit) { grd.addColorStop(0, '#f6e2b8'); grd.addColorStop(1, '#dcc08c') } else { grd.addColorStop(0, '#e4eef5'); grd.addColorStop(1, '#a9c3d6') }
    g.fillStyle = grd; g.fillRect(i * cw + cw * .1, j * rh + rh * .1, cw * .8, rh * .8);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(i * cw + cw * .49, j * rh + rh * .1, cw * .04, rh * .8);
  }
  const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const towerGroup = new THREE.Group(); towerGroup.visible = false; scene.add(towerGroup);
for (const T of TOWERS) {
  const add = (r, h, y0, podium) => {
    const w = r[2] - r[0], d = r[3] - r[1], fl = Math.round(h / FLR);
    // tháp: kính trong mờ (nhìn xuyên thấy lờ mờ), đế giữ đặc
    const mk = len => { const t = glassTex(8, 8, podium); t.repeat.set(Math.max(1, Math.round(len / 7)) / 8, fl / 8); return podium ? new THREE.MeshLambertMaterial({ map: t }) : new THREE.MeshPhongMaterial({ map: t, transparent: true, opacity: .58, shininess: 90, specular: 0xffffff, depthWrite: false }) };
    const top = new THREE.MeshLambertMaterial({ color: podium ? 0xb9b2a6 : 0xd4d6d6 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mk(d), mk(d), top, top, mk(w), mk(w)]);
    m.position.set((r[0] + r[2]) / 2, y0 + h / 2, (r[1] + r[3]) / 2); towerGroup.add(m);
  };
  add(T.p, POD * FLR, 0, true);
  add(T.t, (T.n - POD) * FLR, POD * FLR, false);
}

// ---------- trường liên cấp Vinschool: 2 cánh 4 tầng + khối giữa 3 tầng, chân đế theo mặt bằng 3D CĐT; mái lấy từ ảnh nền ----------
const SCHOOL = {"truongT": {"p": [[-101.8, -181.0], [-44.1, -181.1], [-44.5, -122.8], [-27.8, -122.8], [-28.1, -83.9], [-102.6, -83.8]], "h": 36, "t": "truong"}, "truongP": {"p": [[62.7, -181.2], [92.5, -181.2], [92.2, -141.7], [135.3, -104.1], [154.0, -104.2], [153.8, -84.1], [61.9, -84.0]], "h": 36, "t": "truong"}, "truongG": {"p": [[-22.8, -124.7], [40.5, -124.7], [40.2, -85.2], [-23.1, -85.2]], "h": 28, "t": "truong2"}};
function schoolTex(orange) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = orange ? '#d97a45' : '#f2efe9'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#4f6270'; for (let y = 22; y < 256; y += 64) for (let x = 14; x < 256; x += 64) g.fillRect(x, y, 38, 34);
  g.fillStyle = orange ? '#f2efe9' : '#e07b3f'; for (let x = 58; x < 256; x += 64) g.fillRect(x, 0, 8, 256);
  g.fillStyle = '#d9d3c9'; for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 5);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
for (const b of Object.values(SCHOOL)) {
  const P = b.p, n = P.length, h = b.h, orange = b.t === 'truong2', tw = 20, th = orange ? 14 : 18, wp = [], wu = [];
  let cx = 0, cz = 0; P.forEach(p => { cx += p[0]; cz += p[1] }); cx /= n; cz /= n;
  for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], len = Math.hypot(q[0] - p[0], q[1] - p[1]), u1 = len / tw, v1 = h / th;
    const A = [p[0], 0, p[1]], Bq = [q[0], 0, q[1]], C = [q[0], h, q[1]], D = [p[0], h, p[1]];
    for (const [v, uv] of [[A, [0, 0]], [Bq, [u1, 0]], [C, [u1, v1]], [A, [0, 0]], [C, [u1, v1]], [D, [0, v1]]]) { wp.push(...v); wu.push(...uv) } }
  const gw = new THREE.BufferGeometry(); gw.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); gw.setAttribute('uv', new THREE.Float32BufferAttribute(wu, 2)); gw.computeVertexNormals();
  towerGroup.add(new THREE.Mesh(gw, new THREE.MeshLambertMaterial({ map: schoolTex(orange), side: THREE.DoubleSide })));
  const rp = [], ru = []; for (const t of THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), [])) for (const i of t) { rp.push(P[i][0], h, P[i][1]); ru.push(.5 + P[i][0] / W, .5 - P[i][1] / H) }
  const gr = new THREE.BufferGeometry(); gr.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); gr.setAttribute('uv', new THREE.Float32BufferAttribute(ru, 2));
  towerGroup.add(new THREE.Mesh(gr, new THREE.MeshBasicMaterial({ map: TEXS[0][0], side: THREE.DoubleSide })));   // mái = sân vườn mái, mái cam Vinschool trên ảnh nền
}


// ---------- ô tô chạy trên các tuyến đường quanh dự án (chỉ chế độ 3D) ----------
const ROADS = {"ngockhanh": [[-273.6, 206.6], [-0.4, 205.1], [247.9, 204.2], [434.1, 202.8]], "giangvo": [[433.6, 265.4], [436.8, 14.7], [440.7, -267.4]], "delathanh": [[-273.6, 206.6], [-329.3, 178.4], [-372.4, 134.6], [-406.1, 84.5], [-433.7, 34.3], [-464.4, -9.5]], "littlegum": [[-327.8, -19.1], [-280.9, -66.1], [-240.2, -110.0], [-208.8, -160.2], [-171.2, -204.2], [-121.4, -216.7], [64.8, -218.2], [232.4, -217.1], [375.2, -216.0]], "soho1": [[-79.2, -52.5], [63.6, -52.7], [212.5, -52.8]], "ginza2": [[-46.1, 82.2], [81.2, 82.1], [211.5, 82.0]], "soho2": [[213.7, -201.4], [212.2, -10.2], [210.7, 190.4]], "ginza1": [[-37.7, -47.6], [-38.6, 77.8], [-39.5, 193.8]]};
const cars = [], carGroup = new THREE.Group(); carGroup.visible = false; scene.add(carGroup);
{ const COL = [0xffffff, 0x1e2a38, 0xc8102e, 0x9aa3ab, 0x2f5fa8, 0xe8e2d4, 0x3a3a3a], body = new THREE.BoxGeometry(9, 3.4, 4), cab = new THREE.BoxGeometry(5, 2.4, 3.6);
  const glass = new THREE.MeshLambertMaterial({ color: 0x2b3a46 });
  for (const [name, P] of Object.entries(ROADS)) {
    const seg = []; let tot = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(l); tot += l }
    const n = Math.max(2, Math.round(tot / (name.length > 7 ? 70 : 110)));
    for (let k = 0; k < n; k++) { const dir = k % 2 ? 1 : -1, m = new THREE.Group();
      const b = new THREE.Mesh(body, new THREE.MeshLambertMaterial({ color: COL[(k * 3 + name.length) % COL.length] })); b.position.y = 2.2;
      const c = new THREE.Mesh(cab, glass); c.position.set(-.5, 4.9, 0); m.add(b, c); carGroup.add(m);
      cars.push({ m, P, seg, tot, s: Math.random() * tot, v: (14 + Math.random() * 10) * dir, off: dir * 3.2 }) } } }
let carT = 0;
function moveCars(t) {
  const dt = Math.min(.05, (t - carT) / 1000); carT = t; if (!carGroup.visible) return;
  for (const c of cars) { c.s = (c.s + c.v * dt + c.tot) % c.tot; let s = c.s, i = 0; while (i < c.seg.length - 1 && s > c.seg[i]) { s -= c.seg[i]; i++ }
    const a = c.P[i], b = c.P[i + 1], f = Math.min(1, s / c.seg[i]), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l;
    c.m.position.set(a[0] + dx * f + nx * c.off, 0, a[1] + dz * f + nz * c.off); c.m.rotation.y = Math.atan2(-dz, dx) + (c.v < 0 ? Math.PI : 0) }
}
const lotOf3 = new Int32Array(B3.P.length / 3); lots.forEach(L => lotOf3.fill(L.i, L.s3, L.s3 + L.n3));
const col3 = g3.attributes.color, BASE3 = Float32Array.from(B3.C);
function paint3(L) {
  { const [c, a] = fillOf(L), k = a ? Math.min(.6, a) : 0; for (let j = L.sR; j < L.sR + L.nR; j++) colR.setXYZ(j, 1 - k + c.r * k, 1 - k + c.g * k, 1 - k + c.b * k); colR.needsUpdate = true }
  const [c, a] = fillOf(L), k = a ? Math.min(.75, a) : 0;
  for (let j = L.s3; j < L.s3 + L.n3; j++) { const r = BASE3[j * 3], g = BASE3[j * 3 + 1], b = BASE3[j * 3 + 2];
    col3.setXYZ(j, r * (1 - k) + c.r * k * 1.4, g * (1 - k) + c.g * k * 1.4, b * (1 - k) + c.b * k * 1.4) }
}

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
  if (ktSel) return L.info[3] === ktSel ? [new THREE.Color(KT[ktSel].c), .6] : [SD, 0];
  if (L.av) return [AV, .62];      // còn hàng: bôi xanh (vẫn đọc được mã căn trên bản đồ)
  if (L.ck) return [CK, .62];     // check admin: bôi vàng
  if (L.sd) return [SD, .68];      // đã bán: bôi xám
  return [SD, 0];                 // còn lại: giữ nguyên màu chủ đầu tư
}
function paint(L) {
  const [c, a] = fillOf(L);
  for (let k = L.start; k < L.start + L.n; k++) colors.setXYZW(k, c.r, c.g, c.b, a);
  paint3(L); col3.needsUpdate = true;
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
// giá hiển thị trên biển / danh sách: giá niêm yết (gồm tiền đất + CPXD) theo bảng hàng
const tttd = q => q ? q.gia : null;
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
    const q = AVL[L.code] || CHK[L.code], gia = q && q.gia;
    if (!gia || SOLD[L.code]) continue;
    const chk = !AVL[L.code], cn = document.createElement('canvas'); cn.width = 512; cn.height = 200; const g = cn.getContext('2d');
    const t = (gia / 1e9).toFixed(2).replace('.', ',') + ' tỷ';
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
      pv.set(b.L.cx, b.L.h + lift, b.L.cz).project(camera);
      const x = (pv.x + 1) / 2 * cw, y = (1 - pv.y) / 2 * chh;
      if (x < -bw || x > cw + bw || y < -bhh || y > chh + bhh) vis = false;
      else if (kept.some(([kx, ky]) => Math.abs(kx - x) < bw && Math.abs(ky - y) < bhh)) vis = false;
      else kept.push([x, y]);
    }
    b.sp.visible = vis; b.st.visible = vis && !FLAT;
    if (!vis) continue;
    b.sp.scale.set(w, h, 1); b.sp.position.set(b.L.cx, b.L.h + lift, b.L.cz);
    b.st.scale.set(Math.max(.4, w / 40), lift, Math.max(.4, w / 40)); b.st.position.set(b.L.cx, b.L.h + lift / 2, b.L.cz);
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
for (const [t, x, z] of data.meta.zones || []) addLabel('zone', t, X(x), 40, Z(z), 0, 9000);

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
  'toan-canh': () => FLAT ? boxView(lots, 1, 0) : flyTo(-20, 40, 330, .8, 0)
};
{ const ps = [...new Set(lots.map(l => l.pre))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  for (const z of Object.keys(ZNAME)) VIEWS['z-' + z] = () => zoneView(z);
  for (const w of Object.keys(KT)) VIEWS['kt-' + w] = () => boxView(lots.filter(l => l.info[3] === w), 1.05, 0);
  $('chips').innerHTML = `<button data-v="toan-canh" class="on">Toàn dự án</button>${Object.entries(ZNAME).map(([z, n]) => `<button data-v="z-${z}">${n}</button>`).join('')}`;
  $('ktChips').innerHTML = Object.keys(KT).map(w => `<button data-w="${w}"><i style="background:#${KT[w].c.toString(16).padStart(6, '0')}"></i>${MAU[w]} <small>${w} · ${lots.filter(l => l.info[3] === w).length}</small></button>`).join('');
}
$('ktChips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ktSel = ktSel === b.dataset.w ? null : b.dataset.w;
  document.querySelectorAll('#ktChips button').forEach(x => x.classList.toggle('on', x.dataset.w === ktSel));
  paintAll(); if (ktSel) VIEWS['kt-' + ktSel](); else VIEWS['toan-canh']();
  window.__track && window.__track('loc_kien_truc', { kt: ktSel || '' });
});
$('ktImg').onclick = () => window.open($('ktImg').src, '_blank', 'noopener');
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
  $('cText').textContent = (AVL[L.code] ? 'Còn trong quỹ bảng hàng đại lý.' : sd ? 'Đã bán: ' + (sd.why || '') + '.' : ck ? 'Cần check lại với admin: ' + (ck.why || '') + '.' : 'Chưa có bảng hàng đại lý cho căn này. Thông số theo tổng mặt bằng CĐT.') + (q?.dac_diem ? ' ' + q.dac_diem + '.' : '');
  const rows = [['Phân khu', ZNAME[L.zone]], ['Dãy', L.pre], ['Loại hình', TYPE[L.t].name + (q?.loai ? ' · ' + q.loai : '')]];
  if (q?.dt) rows.push(['DT đất', q.dt + ' m²']);
  { const [g, b, o, w] = L.info, m2 = v => VN(v) + ' m²';
    if (b && !q?.dt) rows.push(['DT sàn tầng 1', m2(b)]);
    if (g && !q?.dtxd) rows.push(['Tổng DT xây dựng', m2(g)]);
    if (o) rows.push(['DT sử dụng bổ sung', m2(o)]);
    if (w) rows.push(['Kiến trúc', `<b>${MAU[w] || w}</b> · mẫu ${w}`]); }
  if (q?.dtxd) rows.push(['DT xây dựng', q.dtxd + ' m²']);
  if (q?.so_tang) rows.push(['Số tầng', q.so_tang]);
  if (q?.dac_diem) rows.push(['Đặc điểm', q.dac_diem]);
  if (q?.duong) rows.push(['Đường', q.duong + (q.lo_gioi ? ' · ' + q.lo_gioi + ' m' : '')]);
  if (q?.mat_tien) rows.push(['Mặt tiền', q.mat_tien]);
  if (q?.tcbg) rows.push(['Tiêu chuẩn bàn giao', q.tcbg]);
  { const c = window.HLX_CSBH && window.HLX_CSBH(q?.tcbg, L.zone); if (c) rows.push(['CSBH áp dụng', `<button type="button" class="csbhLink" data-i="${c.i}">${c.name} · xem</button>`]) }
  if (q?.huong) rows.push(['Hướng', q.huong]);
  if (q?.view) rows.push(['View', q.view]);
  let html = rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  const bg = q?.bg || {}, d = n => n ? VN(n) : '–';
  if (q?.gia || Object.keys(bg).length) {
    html += `<dt class="h">Bảng giá</dt><dd class="h">${sd ? 'giá lúc mở bán' : 'đ, tạm tính'}</dd>`;
    const P = [['Giá niêm yết', q.gia, 'big'], ['TT xong trong 30 ngày', bg.p30],
      ['TT xong trong 7 tháng', bg.p7], ['TT xong trong 13 tháng', bg.p13], ['Đơn giá / m² đất', bg.don_gia]];
    for (const [a, v, c] of P) if (v) html += `<dt>${a}</dt><dd${c ? ' class="big"' : ''}>${d(v)}</dd>`;
    if (q.offers?.length > 1) html += `<dt class="h">Giá theo đại lý</dt><dd class="h"></dd>` + q.offers.map(o => `<dt>${SRC[o.src] || o.src}</dt><dd>${ty(o.gia)}${o.tcbg ? ' · ' + o.tcbg : ''}</dd>`).join('');
  }
  $('cRows').innerHTML = html;
  { const w = L.info[3], k = KT[w];
    $('kt').hidden = !k;
    if (k) { $('ktT').textContent = 'Kiến trúc ' + MAU[w] + ' (' + w + ')'; $('ktD').textContent = k.d; $('ktImg').src = 'kien-truc/' + k.f + '.jpg'; $('ktImg').alt = 'Phối cảnh kiến trúc ' + MAU[w]; } }
  if (isNK(L)) { $('kt').hidden = false; $('ktT').textContent = 'Mặt đường Đê La Thành – Ngọc Khánh'; $('ktD').textContent = 'Dãy NK.GUM chạy cong từ Đê La Thành sang Ngọc Khánh: tường nâu đỏ, phào trắng, cửa sổ vòm và cột trang trí, tầng 1 vòm kính quạt làm cửa hàng, mái lan can con tiện (theo phối cảnh CĐT).'; $('ktImg').src = 'kien-truc/nk-de-la-thanh.jpg'; $('ktImg').alt = 'Phối cảnh mặt đường Đê La Thành – Ngọc Khánh' }
  if (isHo(L)) { $('kt').hidden = false; $('ktT').textContent = 'Mặt tiền nhìn ra hồ Giảng Võ'; $('ktD').textContent = 'Dãy Little Gum nhìn ra hồ: tông nâu be ấm, ban công lan can con tiện, cửa vòm và phào chỉ cổ điển, tầng 1 kính khung đen làm cửa hàng (theo phối cảnh mặt hồ của CĐT).'; $('ktImg').src = 'kien-truc/lgu-ho.jpg'; $('ktImg').alt = 'Phối cảnh dãy Little Gum ven hồ' }
  extras(L, q);
  $('card').classList.add('show');
  if (fly) flyTo(L.cx, L.cz, 320, .9, controls.getAzimuthalAngle());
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
  if (!TEXS.length || TEXS.some(([t]) => !t.image || !t.image.width)) { const c = document.createElement('canvas'); c.width = 4; c.height = 3; return c } const R = 40;   // bán kính quanh căn (đơn vị ảnh ghép)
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
  g.fillText(`Vinhomes The Gallery · ${ZNAME[L.zone]} · ${L.code} · ${TYPE[L.t].name}${(AVL[L.code] || CHK[L.code] || SOLD[L.code] || {}).dt ? ' · ' + (AVL[L.code] || CHK[L.code] || SOLD[L.code]).dt + ' m²' : ''}`, 16, Hh - fs * .45);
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
  if (!FLAT) { const h3 = ray.intersectObjects([bld, roofM])[0]; return h3 ? lots[(h3.object === roofM ? lotOfR : lotOf3)[h3.face.a]] : null }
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
  tip.innerHTML = `<b>${L.code}</b>${AVL[L.code] ? '<i>Còn hàng</i>' : SOLD[L.code] ? '<i class="sold">Đã bán</i>' : CHK[L.code] ? '<i class="chk">Check hàng</i>' : ''}<span class="s">${TYPE[L.t].name}${AVL[L.code] && tttd(q) ? ' · ' + ty(tttd(q)) : ''}</span>`;
  tip.style.display = 'block'; tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 14) + 'px';
});
canvas.addEventListener('pointerleave', () => tip.style.display = 'none');

// ---------- search & quỹ ----------
// tìm mã: chấp nhận "LK3-06", "m lk3 06", "Q2.DT-15", "bt3-02"…
const key = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/(\D)0(\d)/g, '$1$2');
const norm = s => { s = (s || '').trim(); if (!s) return ''; if (byCode.has(s.toUpperCase())) return s.toUpperCase();
  const k = key(s), hit = lots.find(l => key(l.code) === k) || lots.find(l => key(l.code).endsWith(k) && /^[A-Z]/.test(k)); return hit ? hit.code : s.toUpperCase() };
$('srch').onsubmit = e => {
  e.preventDefault(); const q = norm($('q').value); if (!q) return;
  const L = byCode.get(q) || lots.find(l => l.code.replace('-', '') === q.replace('-', ''));
  $('qm').textContent = L ? '' : `Chưa tìm thấy căn ${q} trên sa bàn.`;
  if (L) { select(L, true); window.__track && window.__track('tim_can', { code: L.code }) }
};
const avl = Object.entries(AVL).sort((a, b) => (tttd(a[1]) || 9e15) - (tttd(b[1]) || 9e15));
const onMap = avl.filter(([c]) => byCode.has(c)), off = [...Object.keys(AVL), ...Object.keys(CHK), ...Object.keys(SOLD)].filter(c => !byCode.has(c)).map(c => [c]);
$('quyN').textContent = onMap.length; $('quyD').textContent = quy.updated || '';
$('quy').innerHTML = onMap.map(([c, q]) => `<li><button data-c="${c}"><b>${c}</b><span>${q.dt || '?'} m²${q.mat_tien ? ' · MT ' + q.mat_tien : ''}</span><em${tttd(q) ? '' : ' class="g"'}>${tttd(q) ? ty(tttd(q)) : 'liên hệ'}</em></button></li>`).join('');
const ckl = Object.entries(CHK).filter(([c]) => byCode.has(c));
$('ckN').textContent = ckl.length;
$('chk').innerHTML = ckl.map(([c, q]) => `<li><button data-c="${c}"><b>${c}</b><span>${q.dt || '?'} m²${q.mat_tien ? ' · MT ' + q.mat_tien : ''}</span><em class="o">${q.gia ? ty(q.gia) : 'check'}</em></button></li>`).join('');
$('chk').onclick = e => { const b = e.target.closest('button'); if (b) select(byCode.get(b.dataset.c), true) };
const sdl = Object.entries(SOLD).filter(([c]) => byCode.has(c));
$('sdN').textContent = sdl.length;
$('sold').innerHTML = sdl.map(([c, q]) => `<li><button data-c="${c}"><b>${c}</b><span>${q.dt || '?'} m²${q.mat_tien ? ' · MT ' + q.mat_tien : ''}</span><em class="g">Đã bán</em></button></li>`).join('');
$('sold').onclick = e => { const b = e.target.closest('button'); if (b) select(byCode.get(b.dataset.c), true) };
if (off.length) { $('nopos').hidden = false; $('nopos').textContent = 'Chưa định vị trên sa bàn: ' + off.map(x => x[0]).join(', ') + '.' }
$('quy').onclick = e => { const b = e.target.closest('button'); if (b) select(byCode.get(b.dataset.c), true) };

// ---------- legend ----------
function legend() {
  if (ktSel) { $('lgItems').innerHTML = `<li><i style="background:#${KT[ktSel].c.toString(16).padStart(6, '0')};opacity:.85"></i>${MAU[ktSel]} (${ktSel})<b>${VN(lots.filter(l => l.info[3] === ktSel).length)}</b></li><li class="sm">Bấm lại nút kiến trúc để bỏ lọc</li>`; return }
  const items = [[AV.getStyle(), 'Còn hàng', lots.filter(l => l.av).length], [CK.getStyle(), 'Check admin', lots.filter(l => l.ck && !l.av).length],
    [SD.getStyle(), 'Đã bán', lots.filter(l => l.sd && !l.av && !l.ck).length]];
  $('lgItems').innerHTML = items.map(([c, t, n]) => `<li><i style="background:${c};opacity:.85"></i>${t}<b>${VN(n)}</b></li>`).join('');
}
// ---------- tools ----------
let rot = false;
function stopRot() { rot = false }
$('bRot').textContent = 'Xem 3D'; $('bRot').title = 'Chuyển giữa mặt bằng nhìn thẳng và góc nghiêng 3D';
$('bRot').onclick = () => { FLAT = !FLAT; applyMode(); bld.visible = !FLAT; roofM.visible = !FLAT; towerGroup.visible = !FLAT; carGroup.visible = !FLAT; mesh.visible = FLAT; window.__track && window.__track('xem_3d', { on: !FLAT }); $('bRot').textContent = FLAT ? 'Xem 3D' : 'Mặt bằng'; $('bRot').classList.toggle('on', !FLAT); $('bRot').setAttribute('aria-pressed', !FLAT);
  if (FLAT) VIEWS['toan-canh'](); else flyTo(60, -20, 1150 / Math.min(1, camera.aspect * 1.1), 1.12, -2.3) };   // 3D: nhìn từ hồ Giảng Võ vào như phối cảnh CĐT
const wide = () => matchMedia('(min-width:1181px)').matches;
function openSide() { $('side').classList.remove('closed'); if (!wide()) $('side').classList.add('open') }
$('bInfo').onclick = () => { const s = $('side'); if (s.classList.contains('closed')) { s.classList.remove('closed'); if (!wide()) s.classList.add('open'); } else if (wide()) { s.classList.add('closed'); } else s.classList.toggle('open') };
if (!wide()) $('side').classList.add('open');   // mở sa bàn: luôn hiện ô thông tin (cả trên điện thoại)
$('sideX').onclick = () => { $('side').classList.add('closed'); $('side').classList.remove('open'); };

// ---------- loop ----------
function size() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
addEventListener('resize', size); size();
camera.position.set(20, 300, 280); controls.target.set(0, 0, 0);
paintAll(); VIEWS['toan-canh']();
$('bRot').click();   // mở mặc định ở chế độ 3D (mặt tiền theo kiến trúc từng căn)
let loaded = false;
function hideLoad() { if (loaded) return; loaded = true; const l = $('load'); l.style.opacity = 0; setTimeout(() => l.remove(), 700) }
setTimeout(hideLoad, 6000);
renderer.setAnimationLoop(t => {
  if (anim) anim(t);
  if (rot && !anim) { const a = .0012, o = camera.position.clone().sub(controls.target); o.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); camera.position.copy(controls.target).add(o) }
  controls.update(); moveCars(t); updateSat(t); placeBadges(); renderer.render(scene, camera); placeLabels();
});
// mở theo #mã-căn
const hc = decodeURIComponent(location.hash.slice(1)); if (hc && byCode.has(norm(hc))) setTimeout(() => select(byCode.get(norm(hc)), true), 1300);
}
