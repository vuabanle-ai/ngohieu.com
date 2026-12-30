import { NhipVe } from '/assets/nhip-ve.js?v=1';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as PTG from './ptg.js?v=1795593816';
{
// ===== Sa bàn 2D Vinhomes Hải Vân Bay – mặt bằng nguyên mẫu chủ đầu tư, chỉ tô căn còn / check / đã bán =====
// lots-dao-ngoc.json: {meta:{w,h} (mét), lots:[[mã, loại Y|P|K, [[x,z]…] (mét, gốc góc trên-trái ảnh nền)]]}
// quy-hang.json: {updated, available:{mã:{src,tcbg,loai,dt,dtxd,gia,huong}}, sold:{}}
const $ = id => document.getElementById(id);
const KHU = 'hai-van-bay';
const ZNAME = { DN: 'Đảo Ngọc', VM: 'Vịnh Mây', BV: 'Bạch Vân' }; let ZN = 'Hải Vân Bay';
const small = matchMedia('(max-width:900px)').matches;
const TYPE = {
  Y: { name: 'Nhà liền kề', short: 'LK', h: 15, roof: 0xf2d35b },
  P: { name: 'Biệt thự song lập', short: 'SL', h: 12.5, roof: 0x8f86d6 },
  K: { name: 'Biệt thự đơn lập', short: 'ĐL', h: 11.5, roof: 0xf07fb5 }
};
const WALL = new THREE.Color(0xfbf8f2), AV = new THREE.Color(0x12b336), SD = new THREE.Color(0x7d8085), CK = new THREE.Color(0xffd000), DIM = new THREE.Color(0xe4e2dc), SEL = new THREE.Color(0xe31b23);
const VN = n => n.toLocaleString('vi-VN');
const ty = n => (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ';

try { await Promise.race([document.fonts.load('800 25px "Be Vietnam Pro"'), new Promise(r => setTimeout(r, 2500))]) } catch (_) {}
const [data, quy] = await Promise.all([
  fetch(`lots-${KHU}.json?v=15`).then(r => r.json()),
  Promise.all(['quy-hang.json', 'quy-hang-vinh-may.json', 'quy-hang-bach-van.json'].map(f => fetch(f + '?v=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).catch(() => ({})))).then(([a, b, c]) => ({ updated: a.updated, available: { ...a.available, ...b.available, ...c.available }, check: { ...a.check, ...b.check, ...c.check }, sold: { ...a.sold, ...b.sold, ...c.sold } }))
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
controls.maxPolarAngle = Math.PI * .46; controls.minDistance = 12; controls.maxDistance = 24000;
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

// ground: mặt bằng làm nền
const tex = new THREE.TextureLoader().load(small ? `nen-${KHU}-nho.jpg` : `nen-${KHU}.jpg`, () => { const xong = () => { try { curL; loaded } catch (_) { return setTimeout(xong, 60) } hideLoad(); if (curL) extras(curL, curQ) }; xong() }); // ảnh có sẵn trong máy có thể tải xong trước khi mã chạy hết: chờ rồi mới bỏ màn chờ
tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
const ground = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex }));
ground.rotation.x = -Math.PI / 2; ground.renderOrder = -3; scene.add(ground);
// phần tổng mặt bằng chủ đầu tư nằm ngoài khung nền (cột tiện ích hai bên, đỉnh Đảo Ngọc, Tinh Vân): ảnh thô hơn, nằm dưới nền chính
// cắt từ "TMB NÉT MÃ CĂN" x 250–44890, y 4440–31560 px (bỏ dải tiêu đề có logo); nền chính = x 9351, y 12999, 0,235 m/px
{ const tn = new THREE.TextureLoader().load(small ? 'nen-ngoai-nho.jpg?v=1' : 'nen-ngoai.jpg?v=1'); tn.colorSpace = THREE.SRGBColorSpace; tn.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const ng = new THREE.Mesh(new THREE.PlaneGeometry(10490.5, 6373.26), new THREE.MeshBasicMaterial({ map: tn }));
  ng.rotation.x = -Math.PI / 2; ng.position.set(3106.49 - W / 2, -0.15, 1175.25 - H / 2); ng.renderOrder = -4; scene.add(ng); }
// ---------- mặt bằng nét (bản gốc chủ đầu tư 23450 px) – tải từng ô 1024 px theo độ phóng ----------
const NET = { W: 23450, H: 18000, T: 1024, L: [[3, 4], [4, 2], [5, 1]] };   // [cấp, hệ số thu nhỏ so với bản gốc]
const BASE_PPM = (small ? 4096 : 8192) / W;   // độ nét ảnh nền hiện có (px / mét)
const NT = new Map(), ntL = new THREE.TextureLoader(); let ntLoading = 0, ntLast = 0, ntUse = 0;
function ntTile(L, k, c, r) {
  const key = L + '/' + c + '_' + r; let T = NT.get(key); if (T) return T;
  const lw = Math.ceil(NET.W / k), lh = Math.ceil(NET.H / k), mpp = W / NET.W * k;
  const x0 = c * NET.T, y0 = r * NET.T, tw = Math.min(NET.T, lw - x0), th = Math.min(NET.T, lh - y0);
  T = { key, L, x: X((x0 + tw / 2) * mpp), z: Z((y0 + th / 2) * mpp), w: tw * mpp, h: th * mpp, m: null, st: 0, used: 0 }; NT.set(key, T); return T;
}
function ntLoad(T) {
  T.st = 1; ntLoading++;
  ntL.load(`net/${T.key}.jpg?v=1`, t => {
    ntLoading--; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    T.m = new THREE.Mesh(new THREE.PlaneGeometry(T.w, T.h), new THREE.MeshBasicMaterial({ map: t, depthWrite: false }));
    T.m.rotation.x = -Math.PI / 2; T.m.position.set(T.x, .02 * T.L, T.z); T.m.renderOrder = -2 + T.L * .1; T.m.visible = false; scene.add(T.m); T.st = 2;
  }, undefined, () => { ntLoading--; T.st = 3 });
}
function updateNet(now) {
  if (now - ntLast < 200) return; ntLast = now;
  const d = camera.position.distanceTo(controls.target), hh = d * Math.tan(camera.fov * Math.PI / 360), hw = hh * camera.aspect;
  const spm = canvas.clientHeight * renderer.getPixelRatio() / (2 * hh);   // điểm ảnh màn hình / mét
  for (const T of NT.values()) if (T.m) T.m.visible = false;
  if (spm <= BASE_PPM * 1.15) return;
  // cấp cần: cấp nhỏ nhất đủ nét; luôn giữ cấp thô hơn đã tải bên dưới để không bị trắng khi chờ
  let need = NET.L.find(([, k]) => NET.W / k / W >= spm * .8) || NET.L[NET.L.length - 1];
  const tx = controls.target.x + W / 2, tz = controls.target.z + H / 2, want = [];
  for (const [L, k] of NET.L) {
    if (k < need[1]) continue; if (NET.W / k / W <= BASE_PPM) continue;
    const mpp = W / NET.W * k, span = NET.T * mpp, lw = Math.ceil(NET.W / k), lh = Math.ceil(NET.H / k);
    const c0 = Math.max(0, Math.floor((tx - hw * 1.15) / span)), c1 = Math.min(Math.ceil(lw / NET.T) - 1, Math.floor((tx + hw * 1.15) / span));
    const r0 = Math.max(0, Math.floor((tz - hh * 1.15) / span)), r1 = Math.min(Math.ceil(lh / NET.T) - 1, Math.floor((tz + hh * 1.15) / span));
    if ((c1 - c0 + 1) * (r1 - r0 + 1) > 60) continue;
    for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) { const T = ntTile(L, k, c, r); T.used = ++ntUse; if (T.m) T.m.visible = true; else if (!T.st) want.push(T) }
  }
  want.sort((a, b) => b.L - a.L).reverse();   // tải cấp thô trước cho nhanh có hình
  for (const T of want) { if (ntLoading >= 6) break; ntLoad(T) }
  const live = [...NT.values()].filter(T => T.st === 2);
  if (live.length > 160) live.sort((a, b) => a.used - b.used).slice(0, live.length - 160).forEach(T => { if (T.m.visible) return; scene.remove(T.m); T.m.geometry.dispose(); T.m.material.map.dispose(); T.m.material.dispose(); T.m = null; T.st = 0 });
}
const sea = new THREE.Mesh(new THREE.PlaneGeometry(W * 6, H * 6), new THREE.MeshBasicMaterial({ color: 0x7db4c9 }));
sea.rotation.x = -Math.PI / 2; sea.position.y = -0.6; scene.add(sea);

// ---------- lots ----------
const X = x => x - W / 2, Z = z => z - H / 2;
const lots = []; const geos = []; let vtx = 0;
const byCode = new Map();
for (const [code, t, poly, zone] of data.lots) {
  const pts = poly.map(([x, z]) => new THREE.Vector2(X(x), -Z(z)));
  // thu nhỏ nhẹ quanh tâm để tách các căn
  let cx = 0, cz = 0; pts.forEach(p => { cx += p.x; cz += p.y }); cx /= pts.length; cz /= pts.length;
  const sh = new THREE.Shape(pts);
  const h = .3; // 2D: lớp phủ mỏng, giữ nguyên màu mặt bằng chủ đầu tư bên dưới
  const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 1 });
  g.rotateX(-Math.PI / 2);
  const n = g.attributes.position.count;
  // màu đỉnh: mái = các đỉnh trên cùng có pháp tuyến hướng lên
  const col = new Float32Array(n * 4);
  g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  geos.push(g);
  const area = Math.abs(THREE.ShapeUtils.area(pts));
  const L = { zone: zone || 'DN', poly, ax: lotAxis(poly.map(([x, z]) => [X(x), Z(z)])), code, t, i: lots.length, start: vtx, n, cx, cz: -cz, h, area, pre: code.split('-')[0], av: !!AVL[code], sd: !!SOLD[code], ck: !!CHK[code] };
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

let mode = 'mo-ban', sel = -1, hov = -1;
// 2D giữ màu gốc chủ đầu tư: chỉ tô căn còn hàng / check hàng / đã bán và căn đang chọn
function fillOf(L) {
  if (L.i === sel) return [SEL, .6];
  if (L.i === hov) return [SEL, .28];
  if (L.av) return [AV, .88];      // còn hàng: xanh
  if (L.ck) return [CK, .9];       // check hàng: vàng
  if (L.sd) return [SD, .85];      // đã bán: xám
  return [SD, 0];                  // còn lại: giữ nguyên màu chủ đầu tư
}
function paint(L) {
  const [c, a] = fillOf(L);
  for (let k = L.start; k < L.start + L.n; k++) colors.setXYZW(k, c.r, c.g, c.b, a);
}
function paintAll() { lots.forEach(paint); colors.needsUpdate = true; legend(); drawRoofs() }


// ---------- mã căn + giá in trên mái (atlas canvas) ----------
const roofMeshes = [];
function lotAxis(poly) {
  // tâm theo diện tích + hướng theo cạnh dài nhất (căn góc có cạnh cong vẫn đúng hướng)
  let A = 0, mx = 0, mz = 0; const n = poly.length;
  for (let i = 0; i < n; i++) { const [x1, z1] = poly[i], [x2, z2] = poly[(i + 1) % n], c = x1 * z2 - x2 * z1; A += c; mx += (x1 + x2) * c; mz += (z1 + z2) * c }
  if (Math.abs(A) > 1e-6) { mx /= 3 * A; mz /= 3 * A } else { mx = poly.reduce((s, p) => s + p[0], 0) / n; mz = poly.reduce((s, p) => s + p[1], 0) / n }
  let best = 0, ux = 1, uz = 0;
  for (let i = 0; i < n; i++) { const [x1, z1] = poly[i], [x2, z2] = poly[(i + 1) % n], l = Math.hypot(x2 - x1, z2 - z1); if (l > best) { best = l; ux = (x2 - x1) / l; uz = (z2 - z1) / l } }
  let lo = 1e9, hi = -1e9, wl = 1e9, wh = -1e9;
  poly.forEach(([x, z]) => { const p = (x - mx) * ux + (z - mz) * uz, q = -(x - mx) * uz + (z - mz) * ux; lo = Math.min(lo, p); hi = Math.max(hi, p); wl = Math.min(wl, q); wh = Math.max(wh, q) });
  if (ux < 0 || (ux === 0 && uz < 0)) { ux = -ux; uz = -uz }
  return { ux, uz, len: hi - lo, wid: wh - wl, cx: mx, cz: mz, poly };
}
function inPoly(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c } return c }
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
        if (color === '#fff') { const w = g.measureText(t).width + 14; g.fillStyle = '#c8102e'; g.beginPath(); g.roundRect(x0 + (CW - w) / 2, y - px * .62, w, px * 1.24, px * .3); g.fill() }
        else { g.lineWidth = Math.max(3, px * .2); g.strokeStyle = 'rgba(255,255,255,.95)'; g.strokeText(t, x0 + CW / 2, y) }
        g.fillStyle = color; g.fillText(t, x0 + CW / 2, y);
      });
      // chữ vừa trong ô căn: thu nhỏ tới khi khung chữ nằm trọn trong vạch đất (căn góc bo cong)
      const A = L.ax, vx = -A.uz, vz = A.ux, cx = A.cx, cz = A.cz;
      let w = Math.min(A.len * .86, A.wid * .88 * CW / CH), h = w * CH / CW;
      for (let it = 0; it < 14; it++) {
        const ok = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]].every(([s, t]) => inPoly(A.poly, cx + A.ux * s * w * .5 + vx * t * h * .4, cz + A.uz * s * w * .5 + vz * t * h * .4));
        if (ok) break; w *= .9; h = w * CH / CW;
      }
      const y = L.h + .1, base = pos.length / 3;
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
// căn đã tô màu (còn / check / bán) che mất chữ CĐT bên dưới: in lại mã căn + diện tích đất (theo bảng hàng)
function drawRoofs() {
  roofMeshes.forEach(m => { scene.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose() }); roofMeshes.length = 0;
  const dtOf = L => { const q = AVL[L.code] || CHK[L.code] || SOLD[L.code]; return q?.dt ? String(q.dt).replace('.', ',') + ' m²' : '' };
  const col = lots.filter(L => L.av || L.ck || L.sd);
  atlas(col.filter(L => dtOf(L)), 192, 96, L => [[L.code, '#1c1d21', .3, .36], [dtOf(L), '#1c1d21', .72, .3]]);
  atlas(col.filter(L => !dtOf(L)), 128, 40, L => [[L.code, '#1c1d21', .5, .6]]);
}
// ---------- giá bán: ô đỏ chữ trắng nổi trên đầu căn còn hàng (mũi nhọn chỉ xuống căn) ----------
const badges = [];
for (const L of lots) {
  const q = AVL[L.code], gia = q && tttd(q); if (!gia) continue;
  const cn = document.createElement('canvas'); cn.width = 360; cn.height = 150; const g = cn.getContext('2d');
  const t = (gia / 1e9).toFixed(2).replace('.', ',') + ' tỷ';
  g.fillStyle = '#d7261e'; g.strokeStyle = '#fff'; g.lineWidth = 8;
  g.beginPath(); g.roundRect(8, 8, 344, 104, 24); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(156, 108); g.lineTo(204, 108); g.lineTo(180, 144); g.closePath(); g.fill();
  let px = 70; g.font = F(px); while (g.measureText(t).width > 310 && px > 30) { px -= 2; g.font = F(px) }
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 180, 62);
  const tex = new THREE.CanvasTexture(cn); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, depthTest: false }));
  sp.center.set(.5, 0); sp.renderOrder = 6; sp.userData.lot = L.i; sp.userData.nh = [t, 'con', [.03, .74]]; sp.visible = false; scene.add(sp);
  // mũi nhọn chỉ đúng vào mép trên CỦA CHÍNH CĂN: giao cạnh lô với đường dọc qua tâm căn (căn xoay chéo không chỉ nhầm sang căn bên cạnh)
  const P = L.ax.poly, ax = L.ax.cx; let tz = Infinity;
  for (let i = 0; i < P.length; i++) { const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % P.length]; if ((x1 - ax) * (x2 - ax) <= 0 && x1 !== x2) tz = Math.min(tz, z1 + (z2 - z1) * (ax - x1) / (x2 - x1)) }
  if (!isFinite(tz)) tz = L.ax.cz;
  tz = Math.min(L.ax.cz, tz + .6);   // lùi vào trong lô một chút
  badges.push({ sp, L, gia, x: ax, top: tz, bw: Math.max(3.2, Math.min(9, Math.min(L.ax.wid, L.ax.len) * .86)) });   // biển rộng bằng mặt tiền căn
}
badges.sort((a, b) => a.gia - b.gia);
function placeBadges() {
  const D = camera.position.distanceTo(controls.target), hh = D * Math.tan(camera.fov * Math.PI / 360);
  const cw = canvas.clientWidth, chh = canvas.clientHeight, ppu = chh / (2 * hh);   // điểm ảnh / mét
  const show = ppu > .35, kept = [], pv = new THREE.Vector3();
  for (const b of badges) {
    // biển rộng theo mặt tiền căn (tối đa 9 m): các căn liền nhau đều hiện đủ giá khi phóng gần
    const wpx = Math.min(170, Math.max(30, b.bw * ppu)), hpx = wpx * 150 / 360, w = wpx / ppu, h = hpx / ppu;
    let vis = show;
    if (vis) {
      pv.set(b.x, .6, b.top).project(camera);
      const x = (pv.x + 1) / 2 * cw, y = (1 - pv.y) / 2 * chh - hpx / 2;
      if (x < -wpx || x > cw + wpx || y < -hpx || y > chh + hpx) vis = false;
      else if (kept.some(([kx, ky, kw, kh]) => Math.abs(kx - x) < (wpx + kw) / 2 - 1 && Math.abs(ky - y) < (hpx + kh) / 2 - 1)) vis = false;
      else kept.push([x, y, wpx, hpx]);
    }
    b.sp.visible = vis; if (!vis) continue;
    b.sp.scale.set(w, h, 1); b.sp.position.set(b.x, .6, b.top);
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
// nhãn dãy + cao độ: vẽ trên mặt bằng, đặt cạnh ô căn (không đè mã căn) – cao-do.json
const CD = await fetch('day.json?v=1').then(r => r.json()).catch(() => ({ day: [] }));
const cdMeshes = [];
function flatText(items, CW, CH, wm, hm, draw) {
  const COLS = Math.floor(2048 / CW), ROWS = Math.floor(2048 / CH), PER = COLS * ROWS;
  for (let p0 = 0; p0 < items.length; p0 += PER) {
    const part = items.slice(p0, p0 + PER), rows = Math.ceil(part.length / COLS);
    const cn = document.createElement('canvas'); cn.width = CW * COLS; cn.height = CH * rows; const g = cn.getContext('2d');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const pos = [], uv = [], idx = [];
    part.forEach((it, k) => {
      const x0 = (k % COLS) * CW, y0 = ((k / COLS) | 0) * CH; draw(g, it, x0, y0);
      const w = wm(it), h = hm, cx = X(it[1]), cz = Z(it[2]), base = pos.length / 3;
      for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) pos.push(cx + a * w / 2, .5, cz - b * h / 2);
      const u0 = x0 / cn.width, u1 = (x0 + CW) / cn.width, v0 = 1 - (y0 + CH) / cn.height, v1 = 1 - y0 / cn.height;
      uv.push(u0, v1, u1, v1, u1, v0, u0, v0); idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.renderOrder = 3; scene.add(m); cdMeshes.push(m);
  }
}
// dãy: ô nền xanh đậm chữ trắng
flatText(CD.day, 256, 80, () => 3.2 * 256 / 80, 3.2, (g, [n], x0, y0) => {
  g.font = F(44); const w = Math.min(248, g.measureText(n).width + 30);
  g.fillStyle = '#123a6b'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.roundRect(x0 + 128 - w / 2, y0 + 10, w, 60, 14); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.fillText(n, x0 + 128, y0 + 42);
});
let cdOn = true;
{ const b = document.createElement('button'); b.textContent = 'Ẩn cao độ & dãy'; b.style.cssText = 'margin-top:8px;border:1px solid #d0021b;color:#d0021b;background:#fff;border-radius:8px;padding:5px 10px;font:600 13px "Be Vietnam Pro",Arial,sans-serif;cursor:pointer';
  b.onclick = () => { cdOn = !cdOn; b.textContent = cdOn ? 'Ẩn cao độ & dãy' : 'Hiện cao độ & dãy' }; $('legend').appendChild(b) }
// cao độ: lớp chữ đỏ cắt nguyên từ 4 bản vẽ cao độ Làng Vân của CĐT, đặt đúng vị trí (không đọc lại, không tính) – cao-do/*.png
const CDL = { T: 1024, mpp: W / NET.W * 2, tiles: await fetch('cao-do/ds.json?v=3').then(r => r.json()).catch(() => []) }, cdTex = new THREE.TextureLoader();
for (const key of CDL.tiles) {
  const [c, r] = key.split('_').map(Number), x0 = c * CDL.T, y0 = r * CDL.T, tw = Math.min(CDL.T, NET.W / 2 - x0), th = Math.min(CDL.T, NET.H / 2 - y0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(tw * CDL.mpp, th * CDL.mpp), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, visible: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(X((x0 + tw / 2) * CDL.mpp), .45, Z((y0 + th / 2) * CDL.mpp)); m.renderOrder = 2.5; m.visible = false; scene.add(m); cdMeshes.push(m);
  m.userData.load = () => { if (m.userData.st) return; m.userData.st = 1; cdTex.load(`cao-do/${key}.png?v=3`, t => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    m.material.map = t; m.material.visible = true; m.material.needsUpdate = true }) };
}
const AMEN0 = [['VinWonders Hải Vân', 760, 330], ['Botanica Park', 430, 1138], ['Pearl Park', 642, 980], ['Emerald Boulevard', 1392, 937], ['Vinpearl Legend Lux Làng Vân', 1658, 875], ['Hệ thống trường học', 1755, 790], ['Sunlight Park', 1850, 600]];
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
    const t = Math.tan(camera.fov * Math.PI / 360), w = canvas.clientWidth, sideW = 0, aw = Math.max(300, w - sideW) / w;
    const d = Math.max((z1 - z0 + 80) * 1.12, (x1 - x0 + 80) * 1.12 / (camera.aspect * aw)) / (2 * t);
    const off = sideW ? -(sideW / 2) / w * 2 * d * t * camera.aspect : 0;   // dịch sang phải để không bị bảng bên trái che
    flyTo(cx + off, cz, Math.max(minD * .7 * KF(), d) / KF());
  } else flyTo(cx, cz, Math.max(minD, Math.hypot(x1 - x0, z1 - z0) * k), .85);
}
const groupView = prefixes => boxView(lots.filter(l => prefixes.some(p => l.pre.startsWith(p))), 1.15, 260);
const zoneView = z => boxView(lots.filter(l => l.zone === z), 1.05, 0);
const exactView = p => () => boxView(lots.filter(l => l.pre === p), 1.2, 240);
const VIEWS = {
  'toan-canh': () => FLAT ? boxView(lots, 1, 0) : flyTo(-500, -150, 4100, .8, 0),
  'z-DN': () => zoneView('DN'), 'z-VM': () => zoneView('VM'), 'z-BV': () => zoneView('BV'),
  ln: () => groupView(['LN']), lp: () => groupView(['LP']), an: () => groupView(['AN']),
  sv: () => groupView(['SV']), hc: () => groupView(['HC']), lv: () => groupView(['LV', 'ĐLĐN'])
};
{ const ps = [...new Set(lots.map(l => l.pre))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  ps.forEach(p => VIEWS['d-' + p] = exactView(p));
  $('chips').innerHTML = `<button data-v="toan-canh" class="on">Toàn dự án</button><button data-v="z-DN">Đảo Ngọc</button><button data-v="z-VM">Vịnh Mây</button><button data-v="z-BV">Bạch Vân</button><i class="zs"></i><select id="daySel" aria-label="Chọn dãy"><option value="">Chọn dãy…</option>${ps.map(p => `<option value="${p}">Dãy ${p}</option>`).join('')}</select>`;
  $('daySel').onchange = e => { if (e.target.value) VIEWS['d-' + e.target.value]() };
  document.querySelector('.brand span').textContent = 'Đảo Ngọc · Vịnh Mây · Bạch Vân · Mặt bằng';
  const kv = $('side').querySelectorAll('.kv strong'); kv[0].textContent = 'Đảo Ngọc · Vịnh Mây'; kv[1].textContent = 'Ý · Mỹ'; kv[0].textContent = '3 khu';
  $('q').placeholder = 'Tìm mã căn, VD: LV4-16, BV9-21' }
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
  $('cText').textContent = AVL[L.code] ? 'Căn đang còn hàng.' : sd ? 'Căn đã bán.' : ck ? 'Cần check lại tình trạng căn với admin.' : 'Chưa thấy trên bảng hàng đại lý đang theo dõi.';
  const rows = [['Phân khu', ZNAME[L.zone]], ['Dãy', L.pre], ['Loại hình', q?.loai ? q.loai + ' · ' + TYPE[L.t].name : TYPE[L.t].name]];
  if (q?.dt) rows.push(['DT đất', q.dt + ' m²']); else rows.push(['DT đất (ước tính)', '≈ ' + fmtArea(L.area / .81)]);
  if (q?.dtxd) rows.push(['DT xây dựng', q.dtxd + ' m²']);
  if (q?.so_tang) rows.push(['Số tầng', q.so_tang]);
  if (q?.mat_tien) rows.push(['Mặt tiền', q.mat_tien + ' m']);
  if (q?.tcbg) rows.push(['Tiêu chuẩn bàn giao', q.tcbg]);
  if (q?.huong) rows.push(['Hướng', q.huong]);
  let html = rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  const bg = q?.bg || {}, d = n => n ? VN(n) : '–';
  if (q?.gia || Object.keys(bg).length) {
    html += `<dt class="h">Bảng giá</dt><dd class="h">${sd ? 'giá lúc mở bán' : 'đ, tạm tính'}</dd>`;
    const P = [['Thanh toán theo tiến độ', AVL[L.code] || ck ? tttd(q) : bg.tttd, 'big'], ['Giá gồm VAT & KPBT (niêm yết)', q.gia], ['Giá chưa VAT', bg.chua_vat], ['VAT', bg.vat], ['Kinh phí bảo trì', bg.kpbt],
      ['Đơn giá / m² đất', bg.don_gia], ['Tổng tiền xây', bg.tong_xay], ['Tổng tiền đất', bg.tong_dat],
      ['Thanh toán sớm', bg.tts], ['Giá vay', bg.vay]];
    for (const [a, v, c] of P) if (v) html += `<dt>${a}</dt><dd${c ? ' class="big"' : ''}>${d(v)}</dd>`;
    if (q.offers?.length > 1) html += `<dt class="h">Giá theo từng nguồn</dt><dd class="h"></dd>` + q.offers.map((o, i) => `<dt>Nguồn ${i + 1}</dt><dd>${ty(o.gia)}${o.tcbg ? ' · ' + o.tcbg : ''}</dd>`).join('');
  }
  $('cRows').innerHTML = html;
  extras(L, q);
  window.anhCan && window.anhCan(L);
  $('card').classList.add('show');
  if (fly) flyTo(L.cx, L.cz, 260, .9, controls.getAzimuthalAngle());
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
  const im = tex.image; if (!im || !im.width) { const c = document.createElement('canvas'); c.width = 4; c.height = 3; return c } const k = im.width / W, R = 70;   // bán kính ~70 m quanh căn
  let mx = 0, mz = 0; L.poly.forEach(([x, z]) => { mx += x; mz += z }); mx /= L.poly.length; mz /= L.poly.length;
  const cn = document.createElement('canvas'), Hh = Math.round(size * .75); cn.width = size; cn.height = Hh; const g = cn.getContext('2d');
  const sw = R * 2 * k, sh = sw * .75, sx = mx * k - sw / 2, sy = mz * k - sh / 2;
  g.fillStyle = '#cfe0e6'; g.fillRect(0, 0, size, Hh);
  try { g.drawImage(im, sx, sy, sw, sh, 0, 0, size, Hh) } catch (_) {}
  const s = size / sw, P = ([x, z]) => [(x * k - sx) * s, (z * k - sy) * s];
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
  g.fillText(`Vinhomes Hải Vân Bay · ${ZNAME[L.zone]} · Dãy ${L.pre} · ${TYPE[L.t].name}`, 16, Hh - fs * .45);
  // la bàn
  g.font = `800 ${Math.round(fs * .6)}px "Be Vietnam Pro",Arial,sans-serif`; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 4;
  g.strokeText('B ↑', size - fs * 2.2, fs * 1.1); g.fillText('B ↑', size - fs * 2.2, fs * 1.1);
  return cn;
}

// ---------- picking ----------
const ray = new THREE.Raycaster(), mp = new THREE.Vector2(); let down = null;
function pick(e) {
  const r = canvas.getBoundingClientRect(); mp.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(mp, camera); const bh = ray.intersectObjects(badges.filter(b => b.sp.visible).map(b => b.sp))[0]; if (bh) return lots[bh.object.userData.lot];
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
const norm = s => s.toUpperCase().replace(/\s+/g, '').replace(/^DL/, 'ĐL').replace(/^ĐLDN/, 'ĐLĐN');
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
  const items = mode === 'mo-ban'
    ? [[AV.getStyle(), 'Còn hàng', lots.filter(l => l.av).length], [CK.getStyle(), 'Check hàng', lots.filter(l => l.ck && !l.av).length], [SD.getStyle(), 'Đã bán', lots.filter(l => l.sd && !l.av && !l.ck).length]]
    : Object.entries(TYPE).map(([k, t]) => ['#' + new THREE.Color(t.roof).getHexString(), t.name, lots.filter(l => l.t === k).length]);
  $('lgItems').innerHTML = items.map(([c, t, n]) => `<li><i style="background:${c}"></i>${t}<b>${VN(n)}</b></li>`).join('');
}
$('lgModes').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m;
  $('lgModes').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); paintAll() };

// ---------- tools ----------
let rot = false;
function stopRot() { rot = false }
$('bRot').hidden = true; $('bRot').style.display = 'none'; if ($('lgModes')) $('lgModes').style.display = 'none';
$('bRot').onclick = () => { FLAT = !FLAT; applyMode(); $('bRot').textContent = FLAT ? 'Xem 3D' : 'Mặt bằng'; $('bRot').classList.toggle('on', !FLAT); $('bRot').setAttribute('aria-pressed', !FLAT);
  const d = camera.position.distanceTo(controls.target); flyTo(controls.target.x, controls.target.z, FLAT ? d * 1.25 : d * .5, .85, .35) };
function openSide() { $('side').classList.add('open') }
$('bInfo').onclick = () => $('side').classList.toggle('open');

// ---------- loop ----------
function size() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
addEventListener('resize', size); size();
camera.position.set(500, 2400, 2300); controls.target.set(0, 0, 0);
paintAll(); VIEWS['toan-canh']();
// ---------- du thuyền lượn trên biển (chỉ để trang trí, đi theo các vòng trên mặt nước, tránh bờ và ô chữ CĐT) ----------
const BOAT_ROUTES = [
  { pts: [[3980, 2160], [4500, 2060], [5200, 2120], [5750, 2330], [5350, 2520], [4600, 2470], [4050, 2380]], n: 2, v: 16 },   // vịnh Đảo Ngọc
  { pts: [[5250, 2930], [5850, 3080], [6080, 3600], [5750, 4020], [5300, 3920], [5150, 3480]], n: 2, v: 14 },                // ngoài khơi Vịnh Mây
  { pts: [[2050, 4250], [2900, 4400], [4000, 4430], [4850, 4280], [4550, 3990], [3850, 4200], [2900, 4250]], n: 2, v: 18 },   // biển phía nam
  { pts: [[5650, 700], [6250, 1100], [6350, 1800], [5900, 2050], [5650, 1500]], n: 1, v: 12 },                               // phía đông Đảo Ngọc
];
const boats = [];
{
  // ---- vỏ tàu: dựng từ các mặt cắt ngang (mũi thon nhọn, đáy chữ V, mạn cong lên ở mũi, vạch sơn xanh sát mặt nước) ----
  const L0 = -13, L1 = 13, NS = 26, BEAM = 3.1;
  const beam = x => x < 1 ? BEAM * (1 - .06 * ((1 - x) / 14) ** 2) : BEAM * Math.sqrt(Math.max(0, 1 - ((x - 1) / (L1 - 1 + .02)) ** 2.2));
  const sheer = x => 2.0 + .9 * ((x - L0) / (L1 - L0)) ** 2.4;
  const keel = x => -.9 + 2.1 * Math.max(0, (x - 4) / 9) ** 2;
  const C_HULL = [1, 1, 1], C_STRIPE = [.05, .13, .27], C_BOT = [.55, .1, .1];
  const pos = [], col = [], idx = [];
  // mỗi mặt cắt: các điểm từ sống đáy lên mép mạn (một bên), z dương; bên kia đối xứng
  const prof = x => { const b = beam(x), k = keel(x), s = sheer(x);
    return [[0, k, C_BOT], [b * .55, k + .35 * (1 - Math.min(1, k + .9)), C_BOT], [b * .92, -.05, C_BOT], [b * .97, .05, C_STRIPE], [b, .55, C_STRIPE], [b, .62, C_HULL], [b * 1.0, s, C_HULL]] };
  const NP = 7;
  for (let i = 0; i <= NS; i++) {
    const x = L0 + (L1 - L0) * i / NS, P = prof(x);
    for (const sgn of [1, -1]) for (const [w, y, c] of P) { pos.push(x, y, sgn * w); col.push(...c) }
  }
  const at = (i, side, j) => i * NP * 2 + side * NP + j;
  for (let i = 0; i < NS; i++) for (let side = 0; side < 2; side++) for (let j = 0; j < NP - 1; j++) {
    const a = at(i, side, j), b = at(i + 1, side, j), c = at(i + 1, side, j + 1), d = at(i, side, j + 1);
    if (side === 0) idx.push(a, d, b, b, d, c); else idx.push(a, b, d, b, c, d);
  }
  // đuôi phẳng (transom)
  { const base = pos.length / 3, P = prof(L0); pos.push(L0, 1, 0); col.push(...C_HULL);
    for (let j = 0; j < NP - 1; j++) { idx.push(base, at(0, 0, j + 1), at(0, 0, j)); idx.push(base, at(0, 1, j), at(0, 1, j + 1)) } }
  const hullG = new THREE.BufferGeometry(); hullG.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hullG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); hullG.setIndex(idx); hullG.computeVertexNormals();
  // sàn: dải tam giác theo mép mạn
  const dp = [], di = [];
  for (let i = 0; i <= NS; i++) { const x = L0 + (L1 - L0) * i / NS, b = beam(x) * .985, s = sheer(x) - .05; dp.push(x, s, b, x, s, -b) }
  for (let i = 0; i < NS; i++) { const a = i * 2; di.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
  const deckG = new THREE.BufferGeometry(); deckG.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); deckG.setIndex(di); deckG.computeVertexNormals();
  // thân cabin: mặt cắt dọc có kính chắn gió nghiêng, đùn theo bề ngang
  const side = (pts, w, x0 = 0) => { const s = new THREE.Shape(); pts.forEach(([x, y], k) => k ? s.lineTo(x + x0, y) : s.moveTo(x + x0, y)); const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: .12, bevelSize: .12, bevelSegments: 2 }); g.translate(0, 0, -w / 2); return g };
  const cabG = side([[-10, 2.1], [-10, 3.9], [.2, 3.9], [4.6, 2.5], [5.4, 2.1]], 4.9);
  const glsG = side([[-9.6, 2.85], [3.0, 2.85], [1.4, 3.55], [-9.6, 3.55]], 4.95, .06);
  const flyG = side([[-8.6, 3.9], [-8.6, 4.8], [-1.6, 4.8], [.4, 3.9]], 4.2);
  const fglG = side([[-8.3, 4.15], [-.4, 4.15], [-1.4, 4.6], [-8.3, 4.6]], 4.25, .05);
  const topG = side([[-7.8, 6.0], [-2.2, 6.0], [-1.6, 6.15], [-7.8, 6.15]], 4.6);
  const arch = side([[-6.2, 4.8], [-5.6, 4.8], [-4.9, 6.0], [-5.5, 6.0]], 4.4);
  const swim = new THREE.BoxGeometry(1.3, .14, 5.6); swim.translate(L0 - .6, .55, 0);
  const pole = new THREE.CylinderGeometry(.05, .05, 1.2, 5); pole.translate(-3.2, 6.7, 0);
  // lan can quanh mũi
  const rail = []; for (let i = 13; i <= NS; i++) { const x = L0 + (L1 - L0) * i / NS; rail.push(new THREE.Vector3(x, sheer(x) + .55, beam(x) * .9)) }
  for (let i = NS; i >= 13; i--) { const x = L0 + (L1 - L0) * i / NS; rail.push(new THREE.Vector3(x, sheer(x) + .55, -beam(x) * .9)) }
  const railG = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail), 40, .045, 4, false);
  const hullM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .05, side: THREE.DoubleSide });
  const white = new THREE.MeshStandardMaterial({ color: 0xf7f7f4, roughness: .3 }), steel = new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: .25, metalness: .8 });
  const teak = new THREE.MeshStandardMaterial({ color: 0xb98450, roughness: .75 }), glass = new THREE.MeshStandardMaterial({ color: 0x15202b, roughness: .08, metalness: .6 });
  const hullDark = hullM.clone(); hullDark.vertexColors = true; hullDark.color = new THREE.Color(0x2a3d5c);
  // vệt sóng nhìn từ trên: bọt trắng giữa đuôi + 2 nhánh sóng chữ V loang dần
  const wakeC = document.createElement('canvas'); wakeC.width = 256; wakeC.height = 512;
  { const g = wakeC.getContext('2d'), cx = 128;
    for (let i = 0; i < 3200; i++) { const t = Math.random() ** 1.4, y = t * 512, sp = 9 + t * 30, x = cx + (Math.random() + Math.random() - 1) * sp, r = .6 + Math.random() * 1.6 * (1 - t * .5);
      g.fillStyle = `rgba(255,255,255,${(.5 * (1 - t) ** 1.5).toFixed(3)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
    for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(255,255,255,${.28 - k * .07})`; g.lineWidth = 3 - k * .7; g.beginPath();
      for (let y = 0; y <= 512; y += 8) { const t = y / 512, x = cx + sg * (12 + t * 112 - k * 9 * t) + Math.sin(y / 9 + k) * 1.5; y ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() }
    g.globalCompositeOperation = 'destination-in'; const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512) }
  const wakeT = new THREE.CanvasTexture(wakeC); wakeT.colorSpace = THREE.SRGBColorSpace;
  const wakeG = new THREE.PlaneGeometry(1, 1); { const P = wakeG.attributes.position, U = wakeG.attributes.uv;   // dựng tay: v=1 ở đuôi tàu, v=0 xa phía sau
    const Lw = 85, Ww = 46; const q = [[L0 + 1, -Ww / 2], [L0 + 1, Ww / 2], [L0 + 1 - Lw, -Ww / 2], [L0 + 1 - Lw, Ww / 2]], uv = [[0, 1], [1, 1], [0, 0], [1, 0]];
    for (let i = 0; i < 4; i++) { P.setXYZ(i, q[i][0], 0, q[i][1]); U.setXY(i, uv[i][0], uv[i][1]) } P.needsUpdate = true; wakeG.computeVertexNormals() }
  // bóng tàu in trên mặt nước
  const shC = document.createElement('canvas'); shC.width = 128; shC.height = 32; { const g = shC.getContext('2d'); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(0,20,30,.45)'; g.beginPath(); g.ellipse(64, 16, 46, 6, 0, 0, 7); g.fill() }
  const shT = new THREE.CanvasTexture(shC), shG = new THREE.PlaneGeometry(34, 9); shG.rotateX(-Math.PI / 2); shG.translate(.5, .06, 1.4);
  const cream = new THREE.MeshStandardMaterial({ color: 0xeee6d4, roughness: .9 }), deckW = new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: .45 });
  const cockpit = new THREE.BoxGeometry(3.2, .06, BEAM * 1.84); cockpit.translate(L0 + 1.7, sheer(L0 + 1.7) + .01, 0);
  const sunpad = new THREE.BoxGeometry(3.6, .3, 3.4); sunpad.translate(6.6, sheer(6.6) + .15, 0);
  const bench = new THREE.BoxGeometry(.9, .35, 4.6); bench.translate(L0 + .7, sheer(L0) + .2, 0);
  const flySeat = new THREE.BoxGeometry(1.1, .35, 3.4); flySeat.translate(-7.6, 5.0, 0);
  const roof = new THREE.BoxGeometry(3.2, .05, 2.6); roof.translate(-5, 6.2, 0);
  function makeBoat(k) {
    const b = new THREE.Group(), add = (g, m) => { const o = new THREE.Mesh(g, m); o.renderOrder = 4; b.add(o); return o };
    add(hullG, k % 3 === 1 ? hullDark : hullM); add(deckG, deckW); add(cockpit, teak); add(swim, teak); add(sunpad, cream); add(bench, cream); add(flySeat, cream); add(roof, glass);
    add(cabG, white); add(glsG, glass); add(flyG, white); add(fglG, glass); add(topG, white); add(arch, white); add(pole, steel); add(railG, steel);
    const wake = new THREE.Mesh(wakeG, new THREE.MeshBasicMaterial({ map: wakeT, transparent: true, depthWrite: false, side: THREE.DoubleSide })); wake.position.y = .1; wake.renderOrder = 1; b.add(wake);
    const sh = new THREE.Mesh(shG, new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false })); sh.renderOrder = 1; b.add(sh);
    scene.add(b); return b;
  }
  let k = 0;
  for (const R of BOAT_ROUTES) {
    const curve = new THREE.CatmullRomCurve3(R.pts.map(([x, z]) => new THREE.Vector3(X(x), 0, Z(z))), true, 'centripetal');
    const len = curve.getLength();
    for (let i = 0; i < R.n; i++) boats.push({ m: makeBoat(k++), curve, len, v: R.v * (.85 + .3 * Math.random()), u0: i / R.n + Math.random() * .1, dir: i % 2 ? -1 : 1, ph: Math.random() * 6 });
  }
}
const _bp = new THREE.Vector3(), _bt = new THREE.Vector3();
function updateBoats(t) {
  const D = camera.position.distanceTo(controls.target), hh = D * Math.tan(camera.fov * Math.PI / 360), ppu = canvas.clientHeight / (2 * hh);
  const sc = Math.min(5, Math.max(1, 16 / (ppu * 27)));   // du thuyền dài ~27 m; xem xa chỉ phóng lên vừa đủ thấy (~16 px)
  for (const B of boats) {
    let u = (B.u0 + B.dir * B.v * t / 1000 / B.len) % 1; if (u < 0) u += 1;
    B.curve.getPointAt(u, _bp); B.curve.getTangentAt(u, _bt); if (B.dir < 0) _bt.negate();
    B.m.position.set(_bp.x, .05 + Math.sin(t / 700 + B.ph) * .12, _bp.z);
    B.m.rotation.set(Math.sin(t / 900 + B.ph) * .03, Math.atan2(-_bt.z, _bt.x), Math.sin(t / 800 + B.ph) * .02, 'YXZ');
    B.m.scale.setScalar(sc);
  }
}
let loaded = false;
function hideLoad() { if (loaded) return; loaded = true; const l = $('load'); l.style.opacity = 0; setTimeout(() => l.remove(), 700) }
setTimeout(hideLoad, 6000);
const nhip = NhipVe(renderer, camera);
renderer.setAnimationLoop(t => {
  if (!nhip(t, anim || rot, false)) return;
  if (anim) anim(t);
  if (rot && !anim) { const a = .0012, o = camera.position.clone().sub(controls.target); o.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); camera.position.copy(controls.target).add(o) }
  controls.update(); updateNet(t); updateBoats(t); placeBadges();
  { const hh = camera.position.distanceTo(controls.target) * Math.tan(camera.fov * Math.PI / 360), spm = canvas.clientHeight / (2 * hh), on = cdOn && spm > .7; cdMeshes.forEach(m => { m.visible = on; if (on && m.userData.load) m.userData.load() }) } renderer.render(scene, camera); window.Nhay?.ba(renderer.domElement, camera, badges.map(b => b.sp)); placeLabels();
});
// mở theo #mã-căn
const hc = decodeURIComponent(location.hash.slice(1)); if (hc && byCode.has(norm(hc))) setTimeout(() => select(byCode.get(norm(hc)), true), 1300);
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.ba(canvas, camera, () => { const L = lots[sel]; if (!L?.poly) return null; const h = FLAT ? 0 : L.h || TYPE[L.t]?.h || 12; return [L.poly.flatMap(([x, z]) => h ? [[X(x), .3, Z(z)], [X(x), h, Z(z)]] : [[X(x), .3, Z(z)]])] });
}
