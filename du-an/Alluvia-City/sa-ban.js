import { NhipVe } from '/assets/nhip-ve.js?v=1';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const MODE = document.documentElement.dataset.mode || '';   // 'alumi': trang riêng căn hộ Alumi (/du-an/Alumi/)
{
// ===== Sa bàn 3D Alluvia City – phân khu Alluvia Onsen 50ha (Văn Giang, Hưng Yên): 719 căn thấp tầng theo bản vẽ đánh dấu lô của CĐT =====
// lots-dao-ngoc.json: {meta:{w,h} (mét), lots:[[mã, loại Y|P|K, [[x,z]…] (mét, gốc góc trên-trái ảnh nền)]]}
// quy-hang.json: {updated, available:{mã:{src,tcbg,loai,dt,dtxd,gia,huong}}, sold:{}}
const $ = id => document.getElementById(id);
const KHU = 'alluvia';
const ZNAME = { TK1: 'Tiểu khu 1', TK2: 'Tiểu khu 2', TK4: 'Tiểu khu 4 · Biệt thự đảo', TK5: 'Tiểu khu 5' };
const duAn = () => 'Alluvia City · Alluvia Onsen';
const small = matchMedia('(max-width:900px)').matches;
const TYPE = {
  S: { name: 'Liền kề thương mại', short: 'LKTM', h: 22, roof: 0xf08c8c },
  Y: { name: 'Liền kề tiêu chuẩn', short: 'LKTC', h: 21, roof: 0xf3cf6a },
  Q: { name: 'Song lập thương mại', short: 'SLTM', h: 18, roof: 0x8fa7b6 },
  P: { name: 'Song lập tiêu chuẩn', short: 'SLTC', h: 18, roof: 0xcf9ff0 },
  T: { name: 'Đơn lập thương mại 4 tầng', short: 'ĐLTM', h: 18.5, roof: 0xb9e05c },
  K: { name: 'Đơn lập 4 tầng', short: 'ĐL4', h: 18.5, roof: 0x8fd6ae },
  D: { name: 'Đơn lập 3 tầng', short: 'ĐL3', h: 15, roof: 0x72d4e8 },
  I: { name: 'Biệt thự đảo (đơn lập 3 tầng)', short: 'BTĐ', h: 16, roof: 0x2fb3a5 }
};
const WALL = new THREE.Color(0xfbf8f2), WHITE = new THREE.Color(0xffffff), AV = new THREE.Color(0x25b768), SD = new THREE.Color(0x8a8c90), CK = new THREE.Color(0xf5a623), DIM = new THREE.Color(0xe4e2dc), SEL = new THREE.Color(0xe31b23);
const VN = n => n.toLocaleString('vi-VN');
const ty = n => (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ';

try { await Promise.race([document.fonts.load('800 25px "Be Vietnam Pro"'), new Promise(r => setTimeout(r, 2500))]) } catch (_) {}
const [data, quy, ALM, MAI, MB0] = await Promise.all([
  fetch(`lots-${KHU}.json?v=14`).then(r => r.json()),
  fetch('quy-hang.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).catch(() => ({})),
  fetch('quy-hang-alumi.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).catch(() => ({})),
  fetch('mb-toa/mai.json?v=2').then(r => r.json()).catch(() => ({})),
  fetch('mb-toa/mb-alumi.json?v=2').then(r => r.json()).catch(() => ({}))
]);
const W = data.meta.w, H = data.meta.h;
const AVL = quy.available || {}, SOLD = quy.sold || {}, CHK = quy.check || {};

// ---------- scene ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf4f0e8);
scene.fog = new THREE.Fog(0xf4f0e8, 7000, 14000);
const camera = new THREE.PerspectiveCamera(42, 1, 2, 60000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = .08;
controls.maxPolarAngle = Math.PI * .46; controls.minDistance = 40; controls.maxDistance = 30000;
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

// nền: mặt bằng từng nguồn (OCP3 tổng, OCP2 từng phân khu) đặt đúng vị trí trên bản đồ chung
const texs = []; let nTex = 0;
const land = new THREE.Mesh(new THREE.PlaneGeometry(W * 3, H * 3), new THREE.MeshBasicMaterial({ color: 0xf4f0e8 }));
land.rotation.x = -Math.PI / 2; land.position.y = -2; land.scale.set(4, 4, 1); scene.add(land);   // nền dưới cùng, ảnh vệ tinh phủ lên trên
for (const [gi, g] of data.meta.grounds.entries()) {
  const t = new THREE.TextureLoader().load(`${g.img}${small ? '-nho' : ''}.webp?v=5`, () => { if (++nTex === data.meta.grounds.length) hideLoad() });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); texs.push(t);
  const c = g.corners, geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(c.flatMap(([x, z]) => [x - W / 2, 0, z - H / 2]), 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); geo.setIndex([0, 2, 1, 0, 3, 2]);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, alphaTest: .02 }));
  m.position.y = gi * .02; m.renderOrder = -10 + gi; scene.add(m);
}
// ---------- ảnh vệ tinh quanh dự án (Esri World Imagery, tải trực tiếp, đặt theo toạ độ bản đồ quy hoạch) ----------
if (data.meta.geo) {
  const G = data.meta.geo, a = G.s2l, det = a[0] * a[4] - a[1] * a[3];
  const L2S = [a[4] / det, -a[1] / det, (a[1] * a[5] - a[4] * a[2]) / det, -a[3] / det, a[0] / det, (a[3] * a[2] - a[0] * a[5]) / det];
  const toScene = (lat, lon) => { const Xl = (lon - G.lon0) * G.kx, Yl = -(lat - G.lat0) * G.ky; return [L2S[0] * Xl + L2S[1] * Yl + L2S[2] - W / 2, L2S[3] * Xl + L2S[4] * Yl + L2S[5] - H / 2] };
  const gc = data.meta.grounds[0].corners, cx0 = (gc[0][0] + gc[2][0]) / 2, cz0 = (gc[0][1] + gc[2][1]) / 2, cl = [a[0] * cx0 + a[1] * cz0 + a[2], a[3] * cx0 + a[4] * cz0 + a[5]], lat = G.lat0 - cl[1] / G.ky, lon = G.lon0 + cl[0] / G.kx;
  const z = 16, n = 2 ** z, tx = Math.floor((lon + 180) / 360 * n), ty = Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * n);
  const tlon = x => x / n * 360 - 180, tlat = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))) * 180 / Math.PI;
  const R = small ? 4 : 5, loader = new THREE.TextureLoader(); loader.setCrossOrigin('anonymous');
  const satMat = [];
  for (let y = ty - R; y <= ty + R; y++) for (let x = tx - R; x <= tx + R; x++) {
    const c = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(([u, v]) => toScene(tlat(v), tlon(u)));
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(c.flatMap(([px, pz]) => [px, -1.2, pz]), 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); geo.setIndex([0, 2, 1, 0, 3, 2]);
    const t = loader.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: t, color: 0xf2f2f2 }); satMat.push(mat);
    const m = new THREE.Mesh(geo, mat); m.renderOrder = -20; scene.add(m) }
  const at = document.createElement('div'); at.textContent = 'Ảnh vệ tinh: Esri, Maxar, Earthstar Geographics';
  at.style.cssText = 'position:fixed;right:8px;bottom:4px;font:500 10px/1.2 "Be Vietnam Pro",Arial,sans-serif;color:#fff;text-shadow:0 0 3px #000;z-index:5;pointer-events:none;opacity:.85'; ($('sanKhau') || document.body).appendChild(at);
}
// ---------- nền sáng kiểu bản đồ: ảnh vệ tinh nhạt dần ra xa ranh dự án ----------
{ const c = data.meta.grounds[0].corners, gx = (c[0][0] + c[2][0]) / 2 - W / 2, gz = (c[0][1] + c[2][1]) / 2 - H / 2, r = Math.max(c[2][0] - c[0][0], c[2][1] - c[0][1]) * .5;
  const cn = document.createElement('canvas'); cn.width = cn.height = 512; const g = cn.getContext('2d'), gr = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  gr.addColorStop(0, 'rgba(244,240,232,.16)'); gr.addColorStop(.24, 'rgba(244,240,232,.3)'); gr.addColorStop(.38, 'rgba(244,240,232,.9)'); gr.addColorStop(.48, 'rgba(244,240,232,1)');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 8, r * 8), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(gx, -.8, gz); m.renderOrder = -15; scene.add(m) }
// ---------- lots: nhà theo kiến trúc tân cổ điển (theo phối cảnh CĐT) ----------
// mặt đứng vẽ bằng canvas: mỗi cột atlas = 1 bước cột (bay); thân nhà + mái mansard xám đá có cửa sổ áp mái
const ARCH = {   // số tầng, chiều cao thân (m), bước cột mặt tiền (m), chiều cao mái dốc (m) — theo phối cảnh & tờ gập CĐT
  S: { fl: 5, hb: 19, bay: 6, man: 3.4 },
  Y: { fl: 5, hb: 18, bay: 5, man: 3.2 },
  Q: { fl: 4, hb: 15, bay: 7, man: 3.2 },
  P: { fl: 4, hb: 15, bay: 7, man: 3.2 },
  T: { fl: 4, hb: 15.5, bay: 7.5, man: 3.4 },
  K: { fl: 4, hb: 15.5, bay: 7.5, man: 3.4 },
  D: { fl: 3, hb: 12, bay: 7.5, man: 2.6 },
  I: { fl: 3, hb: 12.5, bay: 7.5, man: 3.6 }
};
// cột mặt đứng / tường hồi / mái theo loại căn
function arch(zone, t, code) {   // m = mẫu nhà theo tài liệu CĐT
  const g = /\.(01)$/.test(code);
  if (t === 'S') return { f: 1, s: 3, r: 4, m: 'SH' };
  if (t === 'Y') return { f: 0, s: 3, r: 4, m: 'LK' };
  if (t === 'Q') return { f: 2, s: 2, r: 4, m: 'SL4' };
  if (t === 'P') return { f: 2, s: 2, r: 4, m: 'SL1' };
  if (t === 'T') return { f: 2, s: 2, r: 4, m: 'DL4S' };
  if (t === 'K') return { f: 2, s: 2, r: 4, m: 'DL4' };
  if (t === 'I') return { f: 9, s: 9, r: 10, m: 'DAO' };
  return { f: 11, s: 11, r: 4, m: 'DL3' } }
const RI = ax => Math.min(2.8, ax.wid * .27, ax.len * .27);
const ROW = t => t === 'S' || t === 'Y';   // nhà phố / shophouse: mái liền dãy, chỉ dốc ra mặt tiền & mặt hậu
const RF = ax => Math.min(3.2, ax.len * .2);   // mái dốc 4 phía: lùi vào từ mép tường
const MAN = 3.2, MIN = 1.1;   // mái mansard: cao 3,2 m, lùi vào 1,1 m
const NCOL = 15, CW_ = 256, CH_ = 1024;   // atlas: 0 nhà phố LK, 1 shophouse, 2 biệt thự 4 tầng, 3 tường hồi, 4 mái dốc xám, 5–7 trắng (mặt mái), 8 mái xám đậm, 9 biệt thự đảo 3 tầng (đá travertine), 10 mái ngói nâu, 11 đơn lập 3 tầng trắng
// Kiến trúc Alluvia Onsen theo tài liệu CĐT: tân cổ điển trắng ngà, khung cửa xanh đen, bồn cây ban công, mái dốc thấp xám (TK1, 2, 5); biệt thự đảo TK4 ốp đá travertine, cửa vòm, mái ngói nâu có con sơn
const facade = (() => {
  const cn = document.createElement('canvas'); cn.width = CW_ * NCOL; cn.height = CH_ * 3; const g = cn.getContext('2d');
  let STONE = '#f1ece4', STONE_D = '#e7e0d4', JOINT = 'rgba(150,135,110,.12)', TRIM = '#fbf8f3', FR = '#2c3833', GL = '#5b6b78';
  const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h) };
  const stone = (x0, y0, w, h, base = STONE) => { box(x0, y0, w, h, base);   // mạch đá travertine
    for (let y = y0 + 26; y < y0 + h; y += 26) { box(x0, y, w, 2, JOINT); const off = ((y / 26) | 0) % 2 ? 0 : 38; for (let x = x0 + off; x < x0 + w; x += 76) box(x, y - 24, 2, 24, JOINT) } };
  const glass = (x, y, w, h, lit) => { box(x - 4, y - 4, w + 8, h + 8, FR); box(x, y, w, h, lit ? '#d9b277' : GL); box(x + 3, y + 3, w * .32, h - 6, 'rgba(255,255,255,.16)');
    box(x + w / 2 - 2, y, 4, h, FR); for (let k = 1; k < 3; k++) box(x, y + h * k / 3, w, 3, FR) };
  const archWin = (x, y, w, h, lit) => {   // cửa vòm: viền đá + khung đồng
    g.fillStyle = TRIM; g.beginPath(); g.moveTo(x - 12, y + h + 6); g.lineTo(x - 12, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2 + 12, Math.PI, 0); g.lineTo(x + w + 12, y + h + 6); g.fill();
    g.fillStyle = FR; g.beginPath(); g.moveTo(x - 4, y + h); g.lineTo(x - 4, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2 + 4, Math.PI, 0); g.lineTo(x + w + 4, y + h); g.fill();
    g.fillStyle = lit ? '#d9b277' : GL; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.fill();
    box(x + w / 2 - 2, y, 4, h, FR); box(x, y + w / 2, w, 3, FR); box(x + 3, y + w / 2, w * .3, h - w / 2 - 4, 'rgba(255,255,255,.14)');
    box(x + w / 2 - 9, y - 16, 18, 22, '#f4eee2') };   // đá khoá đỉnh vòm
  const rectWin = (x, y, w, h) => { box(x - 12, y - 18, w + 24, 14, TRIM); box(x - 8, y - 6, w + 16, h + 10, TRIM); glass(x, y, w, h); box(x - 14, y + h + 4, w + 28, 10, TRIM) };   // khung đá + mũ cửa
  const iron = (x, y, w, hh = 40) => { box(x - 4, y, w + 8, 5, '#22201e'); for (let k = x; k <= x + w; k += 9) box(k, y, 3, hh, '#22201e'); box(x - 4, y + hh, w + 8, 6, '#22201e');
    g.strokeStyle = '#22201e'; g.lineWidth = 3; for (let k = x + 14; k < x + w - 10; k += 36) { g.beginPath(); g.arc(k + 9, y + hh / 2, 9, 0, Math.PI * 2); g.stroke() } };
  const balus = (x, y, w, hh = 46) => { box(x - 8, y, w + 16, 10, TRIM); for (let k = x + 4; k < x + w; k += 15) { box(k, y + 10, 9, hh - 18, '#ebe2d2'); box(k - 2, y + 18, 13, 8, '#ebe2d2') } box(x - 10, y + hh - 8, w + 20, 12, TRIM) };
  const cornice = (x0, y, t = 16) => { box(x0, y, CW_, t, TRIM); box(x0, y + t, CW_, 4, 'rgba(120,100,70,.35)') };
  let EAVE = '#4f555c'; const corbels = (x0, y) => { box(x0, y, CW_, 30, EAVE); for (let k = x0 + 10; k < x0 + CW_; k += 34) box(k, y + 30, 14, 22, '#e9dfcd'); box(x0, y + 52, CW_, 8, TRIM) };   // diềm mái gỗ tối + con sơn đá
  // 0 · nhà phố liền kề tiêu chuẩn: 5 tầng, tầng 1 cửa vòm cao, tầng 2–4 cửa sổ chữ nhật + ban công sắt, tầng 5 cửa vòm
  { const x0 = 0, fl = 5, top = 60, fh = (CH_ - top) / fl; stone(x0, 0, CW_, CH_); corbels(x0, 0);
    for (let k = 0; k < fl; k++) { const y = top + k * fh;
      if (k === 0) archWin(x0 + 70, y + fh * .2, 116, fh * .7);
      else if (k === fl - 1) { archWin(x0 + 66, y + fh * .1, 124, fh * .86, true); box(x0, y + fh - 26, CW_, 26, STONE_D) }   // tầng 1: vòm lớn, ốp đá đậm
      else { rectWin(x0 + 74, y + fh * .2, 108, fh * .62); if (k % 2) iron(x0 + 60, y + fh * .58, 136); else balus(x0 + 60, y + fh * .66, 136) }
      if (k < fl - 1) cornice(x0, y + fh - 12, 10) }
    box(x0, 0, 8, CH_, STONE_D); box(x0 + CW_ - 8, 0, 8, CH_, STONE_D) }
  // 1 · shophouse (liền kề thương mại): 5 tầng, tầng 1 thương mại kính vòm + mái hiên tối, tầng 2–4 cửa sổ + ban công, tầng 5 vòm đôi
  { const x0 = CW_, fl = 5, top = 60, fh = (CH_ - top) / fl; stone(x0, 0, CW_, CH_); corbels(x0, 0);
    for (let k = 0; k < fl - 1; k++) { const y = top + k * fh;
      if (k === 0) { archWin(x0 + 44, y + fh * .14, 70, fh * .8); archWin(x0 + 142, y + fh * .14, 70, fh * .8); iron(x0 + 30, y + fh * .6, 196, 34) }
      else { rectWin(x0 + 46, y + fh * .2, 64, fh * .62); rectWin(x0 + 146, y + fh * .2, 64, fh * .62); if (k === 2) balus(x0 + 30, y + fh * .66, 196); else iron(x0 + 34, y + fh * .6, 188, 34) }
      cornice(x0, y + fh - 12, 10) }
    { const y1 = top + (fl - 1) * fh; box(x0, y1, CW_, fh, STONE_D); for (const c of [x0 + 6, x0 + CW_ - 34]) box(c, y1, 28, fh, '#e9dfcd');   // trụ đá
      archWin(x0 + 52, y1 + fh * .14, 152, fh * .84, true); box(x0 + 20, y1 + fh * .08, CW_ - 40, 22, '#2a2826'); box(x0 + 80, y1 + fh * .02, 96, 16, '#1d1b19') } }   // mái hiên + biển hiệu
  // 2 · biệt thự 4 tầng (song lập / đơn lập 4 tầng): cửa vòm đôi tầng trên, ban công lan can con tiện, tầng 1 vòm lớn
  const villa = (c, fl) => { const x0 = c * CW_, top = 60, fh = (CH_ - top) / fl; stone(x0, 0, CW_, CH_); corbels(x0, 0);
    for (let k = 0; k < fl; k++) { const y = top + k * fh;
      if (k === 0) { archWin(x0 + 50, y + fh * .16, 62, fh * .72); archWin(x0 + 144, y + fh * .16, 62, fh * .72); iron(x0 + 36, y + fh * .58, 184, 36) }
      else if (k === fl - 1) { archWin(x0 + 58, y + fh * .1, 140, fh * .84, true); box(x0, y + fh - 22, CW_, 22, STONE_D) }
      else { rectWin(x0 + 52, y + fh * .2, 60, fh * .6); rectWin(x0 + 144, y + fh * .2, 60, fh * .6); balus(x0 + 34, y + fh * .66, 188) }
      if (k < fl - 1) cornice(x0, y + fh - 12, 12) }
    box(x0, 0, 14, CH_, '#ebe2d2'); box(x0 + CW_ - 14, 0, 14, CH_, '#ebe2d2') };   // gờ góc đá
  villa(2, 4); villa(11, 3);
  STONE = '#e4d9c6'; STONE_D = '#d6c8b0'; JOINT = 'rgba(150,128,96,.22)'; TRIM = '#efe7d8'; FR = '#2c2824'; EAVE = '#3b2a22'; villa(9, 3);   // biệt thự đảo: đá travertine, diềm gỗ tối
  STONE = '#f1ece4'; STONE_D = '#e7e0d4'; JOINT = 'rgba(150,135,110,.12)'; TRIM = '#fbf8f3'; FR = '#2c3833'; EAVE = '#4f555c';
  // 3 · tường hồi: đá travertine, cửa sổ hẹp có khung đá
  { const x0 = 3 * CW_; stone(x0, 0, CW_, CH_); corbels(x0, 0); for (let k = 0; k < 4; k++) { const y = 60 + k * 241; rectWin(x0 + 104, y + 60, 48, 130); cornice(x0, y + 229, 8) } }
  // 4 · mái ngói đất nung nâu (biệt thự, nhà phố) ; 8 · mái đá phiến xám (shophouse trục 36m)
  const roof = (c, base, line) => { const x0 = c * CW_; box(x0, 0, CW_, CH_, base); for (let y = 0; y < CH_; y += 22) { box(x0, y, CW_, 4, line); const off = ((y / 22) | 0) % 2 ? 0 : 16; for (let x = x0 + off; x < x0 + CW_; x += 32) box(x, y, 3, 22, line) } };
  roof(4, '#5d636a', 'rgba(20,22,26,.25)'); roof(8, '#474d55', 'rgba(15,18,22,.32)'); roof(10, '#7a4e3a', 'rgba(40,20,10,.28)');
  box(5 * CW_, 0, CW_ * 3, CH_, '#ffffff');
  const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true;
  // mặt tiền thật cắt từ ảnh phối cảnh CĐT theo từng mẫu nhà — hàng 2 của atlas
  const im = new Image(); im.onload = () => { g.drawImage(im, 0, CH_); t.needsUpdate = true }; im.src = 'mat-tien.jpg?v=5';
  return t;
})();
const X = x => x - W / 2, Z = z => z - H / 2;
const lots = []; let vtx = 0;
const byCode = new Map();
const P_ = [], N_ = [], U_ = [], C_ = [];
const SLOT = {"LKA": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], "SHC": [10, 11, 12, 13, 14, 15], "LKE": [16, 17, 18, 19, 20, 21, 22, 23, 24], "SL1": [25, 26], "SHB": [27, 28, 29, 30, 31, 32], "LKB": [33, 34, 35, 36], "SHD": [37, 38, 39]};   // mẫu → các ô ảnh mặt tiền từng căn, theo thứ tự trái → phải trên mặt đứng CĐT
const PH = { Y: [0, 480], S: [480, 960], Q: [960, 1440], P: [1440, 1920], T: [1920, 2400], K: [2400, 2880], D: [2880, 3360], I: [3360, 3840] }; let PHC = PH.Y;   // ô ảnh mặt tiền trong hàng 2 atlas
const IU = (sl, a, v) => [(PHC[0] + 2 + a * (PHC[1] - PHC[0] - 4)) / (CW_ * NCOL), 1 / 3 + (.004 + v * .992) / 3, 1];
const IU_OLD = (sl, a, v) => { const r = Math.floor(sl / 30), c = sl % 30; return [(c * 128 + 2 + a * 124) / (CW_ * NCOL), (2 - r) / 3 - 1 / 3 + (.004 + v * .992) / 3, 1] };
// thứ tự căn trong một dãy: cùng tiền tố + cùng chẵn/lẻ là một hàng nhà liền nhau
const ROWN = new Map();
function unitSlot(m, code) { const seq = SLOT[m]; if (!seq) return -1; const [p, ns] = code.split('-'), n = parseInt(ns) || 0, k = Math.floor((n - 1) / 2), last = ROWN.get(p + '|' + (n % 2)) || 0, N = seq.length;
  if (N <= 2) return seq[k % N];
  if (k === 0) return seq[0]; if (k === last) return seq[N - 1]; return seq[1 + (k - 1) % (N - 2)] }
const U = (c, a) => (c * CW_ + 3 + a * (CW_ - 6)) / (CW_ * NCOL);   // u trong một cột atlas (chừa mép chống loang)
const faceDot = (a, b, c, n) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  return (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] };
function tri(A, B, C, n) { if (faceDot(A[0], B[0], C[0], n) < 0) [B, C] = [C, B];   // mặt trước luôn quay theo pháp tuyến
  for (const [p, q] of [A, B, C]) { P_.push(...p); N_.push(...n); U_.push(q[0], q.length > 2 ? q[1] : 2 / 3 + q[1] / 3); C_.push(1, 1, 1) } }
function quad(a, b, c, d, n, uv) { tri([a, uv[0]], [b, uv[1]], [c, uv[2]], n); tri([a, uv[0]], [c, uv[2]], [d, uv[3]], n) }
function inset(poly, D) {   // lùi từng cạnh đa giác lồi vào trong D[i] mét
  const n = poly.length; let cx = 0, cz = 0; poly.forEach(p => { cx += p[0]; cz += p[1] }); cx /= n; cz /= n;
  const lines = poly.map((p, i) => { const q = poly[(i + 1) % n]; let dx = q[0] - p[0], dz = q[1] - p[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    let nx = -dz, nz = dx; if ((cx - p[0]) * nx + (cz - p[1]) * nz < 0) { nx = -nx; nz = -nz } return { x: p[0] + nx * D[i], z: p[1] + nz * D[i], dx, dz, l } });
  const out = lines.map((L1, i) => { const L0 = lines[(i + n - 1) % n]; const den = L0.dx * L1.dz - L0.dz * L1.dx;
    if (Math.abs(den) < 1e-3) return [L1.x, L1.z]; const t = ((L1.x - L0.x) * L1.dz - (L1.z - L0.z) * L1.dx) / den; return [L0.x + L0.dx * t, L0.z + L0.dz * t] });
  const ok = out.every(([x, z]) => Math.hypot(x - cx, z - cz) < 60) && Math.abs(THREE.ShapeUtils.area(out.map(p => new THREE.Vector2(...p)))) > 4;
  return ok ? out : poly.map(([x, z]) => [cx + (x - cx) * .75, cz + (z - cz) * .75]);
}
for (const [code, t, poly, zone, dt] of data.lots) {
  const start = P_.length / 3;
  let cx = 0, cz = 0; poly.forEach(([x, z]) => { cx += X(x); cz += Z(z) }); cx /= poly.length; cz /= poly.length;
  // co nhẹ để tách từng căn
  let base = poly.map(([x, z]) => [cx + (X(x) - cx) * .94, cz + (Z(z) - cz) * .94]);
  if (ROW(t)) { // nhà liền kề: các căn dính liền thành dãy, chỉ chừa khoảng lùi trước/sau; nới chiều ngang để lấp khe giữa các lô
    const a0 = lotAxis(poly.map(([x, z]) => [X(x), Z(z)]));
    base = poly.map(([x, z]) => { const dx = X(x) - cx, dz = Z(z) - cz, pa = dx * a0.ux + dz * a0.uz, pb = -dx * a0.uz + dz * a0.ux, qb = pb + Math.sign(pb) * .3;
      return [cx + a0.ux * pa * .94 - a0.uz * qb, cz + a0.uz * pa * .94 + a0.ux * qb] }) }
  if (THREE.ShapeUtils.area(base.map(p => new THREE.Vector2(p[0], p[1]))) < 0) base = base.reverse();
  const AR = arch(zone, t, code), A = ARCH[t] || ARCH.Y, mk = AR.m === 'SHB/SHD' ? (code.split('-')[0] === 'TD' ? 'SHD' : 'SHB') : AR.m === 'SHA' ? 'LKE' : AR.m === 'ĐL' ? 'SL1' : AR.m, sl = PH[t] ? 1 : -1, ax = lotAxis(base), hb = A.hb, isFront = (p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1; return Math.abs((dx * ax.ux + dz * ax.uz) / l) < .5 },
    top = inset(base, base.map((p, i) => ROW(t) ? (isFront(p, base[(i + 1) % base.length]) ? RF(ax) : 0) : RI(ax))), h = hb + (A.man || MAN), vb = hb / h;
  const n = base.length; PHC = PH[t] || PH.Y;
  // tường thân: chia theo bước cột; cạnh ngang lô (mặt tiền/mặt hậu) dùng mặt đứng, cạnh dọc dùng tường hồi
  for (let i = 0; i < n; i++) { const p = base[i], q = base[(i + 1) % n]; const dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz); if (len < .2) continue;
    let nx = dz / len, nz = -dx / len; if (((p[0] + q[0]) / 2 - cx) * nx + ((p[1] + q[1]) / 2 - cz) * nz < 0) { nx = -nx; nz = -nz }
    const front = Math.abs((dx * ax.ux + dz * ax.uz) / len) < .5, col = front ? AR.f : AR.s, img = front && sl >= 0, nb = img ? 1 : Math.max(1, Math.round(len / ((front || col !== 3) ? A.bay : 4)));
    for (let k = 0; k < nb; k++) { const a0 = k / nb, a1 = (k + 1) / nb, x0 = p[0] + dx * a0, z0 = p[1] + dz * a0, x1 = p[0] + dx * a1, z1 = p[1] + dz * a1;
      quad([x0, 0, z0], [x1, 0, z1], [x1, hb, z1], [x0, hb, z0], [nx, 0, nz], img ? [IU(sl, 0, 0), IU(sl, 1, 0), IU(sl, 1, 1), IU(sl, 0, 1)] : [[U(col, 0), 0], [U(col, 1), 0], [U(col, 1), 1], [U(col, 0), 1]]) } }
  // mái mansard: mặt nghiêng từ mép thân lên đỉnh lùi vào
  for (let i = 0; i < n; i++) { const p = base[i], q = base[(i + 1) % n], r = top[(i + 1) % n], s2 = top[i];
    const dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz); if (len < .2) continue;
    let nx = dz / len, nz = -dx / len; if (((p[0] + q[0]) / 2 - cx) * nx + ((p[1] + q[1]) / 2 - cz) * nz < 0) { nx = -nx; nz = -nz }
    const front = Math.abs((dx * ax.ux + dz * ax.uz) / len) < .5, ny = ROW(t) ? (front ? RF(ax) / (A.man || MAN) : 0) : RI(ax) / (A.man || MAN), nl = Math.hypot(nx, ny, nz), img = false, nb = img ? 1 : front ? Math.max(1, Math.round(len / A.bay)) : 1;
    for (let k = 0; k < nb; k++) { const a0 = k / nb, a1 = (k + 1) / nb, L = (P, Q, a) => [P[0] + (Q[0] - P[0]) * a, P[1] + (Q[1] - P[1]) * a];
      const b0 = L(p, q, a0), b1 = L(p, q, a1), t1 = L(s2, r, a1), t0 = L(s2, r, a0), c = ROW(t) && !front ? AR.s : AR.r;
      quad([b0[0], hb, b0[1]], [b1[0], hb, b1[1]], [t1[0], h, t1[1]], [t0[0], h, t0[1]], [nx / nl, ny / nl, nz / nl], img ? [IU(sl, 0, vb), IU(sl, 1, vb), IU(sl, 1, 1), IU(sl, 0, 1)] : [[U(c, 0), 0], [U(c, 1), 0], [U(c, 1), 1], [U(c, 0), 1]]) } }
  // mặt mái trên cùng (tô màu loại căn / tình trạng)
  { const v2 = top.map(p => new THREE.Vector2(p[0], p[1])), tr = THREE.ShapeUtils.triangulateShape(v2, []);
    const uw = [U(6, .5), .5]; for (const [a, b, c] of tr) tri([[top[a][0], h, top[a][1]], uw], [[top[b][0], h, top[b][1]], uw], [[top[c][0], h, top[c][1]], uw], [0, 1, 0]) }
  const cnt = P_.length / 3 - start;
  const area = Math.abs(THREE.ShapeUtils.area(poly.map(([x, z]) => new THREE.Vector2(x, z))));
  let tx = 0, tz = 0; top.forEach(p => { tx += p[0]; tz += p[1] }); tx /= top.length; tz /= top.length;
  const L = { zone: zone || '?', dt, poly, ax: lotAxis(top), code, t, i: lots.length, start, n: cnt, cx: tx, cz: tz, h, area, pre: code.split('.')[0], av: !!AVL[code], sd: !!SOLD[code], ck: !!CHK[code] };
  lots.push(L); byCode.set(code, L); vtx += cnt;
}
const merged = new THREE.BufferGeometry();
merged.setAttribute('position', new THREE.Float32BufferAttribute(P_, 3)); merged.setAttribute('normal', new THREE.Float32BufferAttribute(N_, 3));
merged.setAttribute('uv', new THREE.Float32BufferAttribute(U_, 2)); merged.setAttribute('color', new THREE.Float32BufferAttribute(C_, 3));
const lotOf = new Int32Array(vtx); lots.forEach(L => lotOf.fill(L.i, L.start, L.start + L.n));
const normals = merged.attributes.normal, colors = merged.attributes.color;
const mesh = new THREE.Mesh(merged, new THREE.MeshLambertMaterial({ vertexColors: true, map: facade }));
scene.add(mesh);
const edges = new THREE.LineSegments(new THREE.EdgesGeometry(merged, 30), new THREE.LineBasicMaterial({ color: 0x5b5146, transparent: true, opacity: .35 }));
scene.add(edges);
$('nLots').textContent = VN(lots.length) + ' căn';
// ---------- phân khu cao tầng Alumi: 7 tòa 39 tầng (4 tòa Premium hình chữ thập A1–A4, 3 tòa Elite chữ T) ----------
const ALM_AV = ALM.available || {}, ALM_SD = ALM.sold || {};
const towers = []; let catTang = () => {};
{ // dựng theo mô hình sa bàn tại nhà mẫu: thân kính sáng có dải đèn LED dọc, khung đứng xám đen ở đầu các cánh, băng đỏ tầng lánh nạn
  const FL = 39, FH = 3.3, HT = 6 + FL * FH;
  const rot = -(data.meta.towerRot || 0) * Math.PI / 180;
  const ftex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#d6dbe6'; g.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 512; y += 16) { g.fillStyle = 'rgba(70,80,100,.35)'; g.fillRect(0, y, 256, 2) }
    for (let x = 0; x < 256; x += 16) { g.fillStyle = 'rgba(70,80,100,.22)'; g.fillRect(x, 0, 2, 512) }
    for (const [x, col] of [[40, '#f3e6ff'], [104, '#ffffff'], [168, '#f6d9f2'], [216, '#e9f0ff']]) {   // dải đèn LED dọc
      const gr = g.createLinearGradient(x - 7, 0, x + 7, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; for (let y = 0; y < 512; y += 16) if (Math.random() > .12) g.fillRect(x - 7, y + 3, 14, 10) }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t })();
  const DARK = new THREE.MeshLambertMaterial({ color: 0x2b2e34 }), RED = new THREE.MeshLambertMaterial({ color: 0xb3262d, emissive: 0x3a0508 }), ROOF = new THREE.MeshLambertMaterial({ color: 0x4a4e56 });
  // thân tòa dựng đúng viền mặt bằng (mb-toa/mai.json: tâm và viền tính bằng mét), mặt bằng tầng áp thẳng lên mái
  const POD = new THREE.MeshLambertMaterial({ color: 0xe8e4dc }), CAP = new THREE.MeshBasicMaterial({ color: 0xeceef1 });
  const GLASS = new THREE.MeshLambertMaterial({ map: ftex, emissiveMap: ftex, emissive: 0xffffff, emissiveIntensity: .42 });
  const walls = (o, y0, y1, uv) => { const P = [], N = [], V = [], I = []; let run = 0; const n = o.length;
    const sgn = THREE.ShapeUtils.area(o.map(([x, z]) => new THREE.Vector2(x, z))) > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) { const p = o[i], q = o[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); if (l < .01) continue;
      const nx = sgn * dz / l, nz = -sgn * dx / l, k = P.length / 3, u0 = run / 16, u1 = (run + l) / 16; run += l;
      P.push(p[0], y0, p[1], q[0], y0, q[1], q[0], y1, q[1], p[0], y1, p[1]); for (let j = 0; j < 4; j++) N.push(nx, 0, nz);
      V.push(u0, 0, u1, 0, u1, uv, u0, uv); sgn > 0 ? I.push(k, k + 2, k + 1, k, k + 3, k + 2) : I.push(k, k + 1, k + 2, k, k + 2, k + 3) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); g.setIndex(I); return g };
  const flat = (o, y, M) => { const g = new THREE.ShapeGeometry(new THREE.Shape(o.map(([x, z]) => new THREE.Vector2(x, -z)))); g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
    if (M) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + M.cx) / M.w, 1 - (p.getZ(i) + M.cy) / M.h) } return g };
  // vẽ mặt bằng tầng: ốp mặt bằng bố trí nội thất từng căn của CĐT (mb-toa/lay-*.webp), căn còn hàng tô xanh, số căn in to để đọc được từ trên cao
  // dùng chung cho mái và cho mặt cắt tầng: B là bộ khung căn (mb-alumi.json), src là ảnh bố trí nội thất ốp lên, av là tập căn còn hàng, lk là tập căn khớp lọc
  const veMB = (M, B, src, av, lk, pre) => { const S = small ? 1500 : 2200, cn = document.createElement('canvas'); cn.width = S; cn.height = Math.round(S * M.h / M.w); const g = cn.getContext('2d'), CW = cn.width, CH = cn.height, pm = CW / M.w;
    const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const draw = im => { g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, CW, CH);
      for (const [n, u] of Object.entries(B.units)) { if (!u.p) continue; g.beginPath(); u.p.forEach(([x, y], i) => i ? g.lineTo(x * CW, y * CH) : g.moveTo(x * CW, y * CH)); g.closePath(); g.fillStyle = av.has(n) ? (lk && lk.has(n) ? '#ffb4a8' : '#8fdcb0') : '#efe9dd'; g.fill() }
      if (im) { g.globalCompositeOperation = 'multiply'; g.drawImage(im, 0, 0, CW, CH); g.globalCompositeOperation = 'source-over' }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${Math.round(pm * 2.6)}px "Be Vietnam Pro",Arial,sans-serif`;
      t.nhan = [];
      for (const [n, u] of Object.entries(B.units)) { const tx = pre ? pre + n : n, cx = u.c[0] * CW, cy = u.c[1] * CH; let fs = pm * 2.6, rot = 0;
        if (pre && u.p) {   // mã đầy đủ tòa-tầng-căn in thẳng lên căn (anh Hiếu yêu cầu 21/12/2026): co chữ cho vừa căn, căn hẹp thì xoay dọc theo chiều dài căn
          const xs = u.p.map(q => q[0] * CW), ys = u.p.map(q => q[1] * CH), bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
          fs = pm * 2.2; g.font = `800 ${fs}px "Be Vietnam Pro",Arial,sans-serif`; const tw = g.measureText(tx).width, a = fs * Math.min(1, bw * .9 / tw), b = fs * Math.min(1, bh * .9 / tw);
          if (b > a * 1.15) { fs = b; rot = -Math.PI / 2 } else fs = a }
        g.font = `800 ${Math.round(fs)}px "Be Vietnam Pro",Arial,sans-serif`; g.save(); g.translate(cx, cy); g.rotate(rot);
        g.lineWidth = fs * .2; g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(tx, 0, 0); g.fillStyle = av.has(n) ? (lk && lk.has(n) ? '#a3140c' : '#0b5a30') : '#3a3d42'; g.fillText(tx, 0, 0); if (av.has(n)) t.nhan.push([tx, cx, cy, fs, rot, g.measureText(tx).width]); g.restore() }
      t.needsUpdate = true };
    draw(); if (src) { const im = new Image(); im.onload = () => draw(im); im.src = src + '?v=2' } return t };
  // mã căn còn hàng nháy xanh trên mặt cắt tầng (anh Hiếu yêu cầu 31/12/2026): tấm trong suốt riêng, bật tắt theo nhịp vẽ 4 lần/giây sẵn có
  const texNhay = t => { const a = t.image, k = .5, c = document.createElement('canvas'); c.width = a.width * k; c.height = a.height * k; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [tx, x, y, fs, rot, w] of t.nhan) { g.setTransform(k, 0, 0, k, x * k, y * k); g.rotate(rot); g.fillStyle = '#12a653'; g.beginPath(); g.roundRect(-w / 2 - fs * .35, -fs * .72, w + fs * .7, fs * 1.44, fs * .3); g.fill(); g.font = `800 ${Math.round(fs)}px "Be Vietnam Pro",Arial,sans-serif`; g.fillStyle = '#fff'; g.fillText(tx, 0, 0) }
    const n = new THREE.CanvasTexture(c); n.colorSpace = THREE.SRGBColorSpace; return n };
  setInterval(() => { if (cat && cat.nh) cat.nh.visible = performance.now() % 1100 > 550 }, 120);
  const planTex = (M, toa) => veMB(M, MB0[M.pk], M.net, new Set(Object.entries(ALM_AV).filter(([c, q]) => c.startsWith(toa + '-') && (toa !== 'A3' || parseInt(q.tang) >= 18)).map(([c]) => c.split('.')[1])));
  for (const T0 of data.meta.towers || []) {
    const M = MAI[T0.toa || T0.name.replace('Alumi ', 'A')]; if (!M) continue;
    const T = { ...T0, x: M.x, z: M.z }, hasPlan = !!(M.net && MB0[M.pk]);
    const grp = new THREE.Group(); grp.position.set(X(T.x), 0, Z(T.z)); grp.rotation.y = rot;
    const n = T.toa ? Object.keys(ALM_AV).filter(c => c.startsWith(T.toa + '-')).length : 0, ti = towers.length;
    const tag = m => { m.userData.tower = ti; grp.add(m); return m };
    tag(new THREE.Mesh(walls(M.o, 0, 8, 1), POD)); const tren = [tag(new THREE.Mesh(walls(M.o, 8, HT, FL / 32), GLASS))];
    const big = M.o.map(([x, z]) => [x * 1.006, z * 1.006]);   // băng đỏ tầng lánh nạn + gờ mái chạy theo viền tòa
    for (const f of [13, 26]) tren.push(tag(new THREE.Mesh(walls(big, 6 + f * FH - 1.2, 6 + f * FH + 1.2, 1), RED)));
    tren.push(tag(new THREE.Mesh(walls(big, HT - 2.4, HT, 1), DARK)));
    const roof = tag(new THREE.Mesh(flat(M.o, HT, hasPlan ? M : null), hasPlan ? new THREE.MeshBasicMaterial({ map: planTex(M, T.toa) }) : CAP)); if (hasPlan) roof.userData.mai = M.pk;
    const rim = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(M.o.map(([x, z]) => new THREE.Vector3(x, HT + .1, z))), new THREE.LineBasicMaterial({ color: 0x2b2e34 })); rim.raycast = () => {}; grp.add(rim); tren.push(roof, rim);
    scene.add(grp); towers.push({ ...T, grp, n, h: HT, M, hasPlan, tren, big });
    setTimeout(() => addLabel('day tw', T.name + (n ? ` · ${n} căn` : ''), X(T.x) + (hasPlan ? -21 : 0), HT + 2, Z(T.z) + (hasPlan ? (M.h > 60 ? 24 : 14) : 0), 0, 1700), 0);   // nhãn đặt ở góc trống, không che số căn
  }
  // cắt tòa đúng tầng đang chọn (anh Hiếu yêu cầu 19/12/2026): ẩn các tầng phía trên (chỉ còn khung mờ), mặt cắt là mặt bằng tầng đó, căn còn hàng ở tầng đó tô xanh, căn khớp lọc tô đỏ nhạt
  const GHOST = new THREE.MeshBasicMaterial({ color: 0x8fa3ba, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide });
  let cat = null; const texCat = {};
  catTang = (toa, f, bay) => { const key = toa && f ? `${toa}|${f}|${LCtap ? [...LCtap].join() : ''}` : '';
    if (cat && cat.key === key) { if (bay) cat.bay(); return }
    if (cat) { cat.T.grp.remove(cat.g); cat.g.traverse(o => { o.geometry && o.geometry.dispose() }); cat.T.tren.forEach(m => m.visible = true); cat = null }
    const T = toa && f && towers.find(t => t.toa === toa); if (!T || !T.hasPlan) return; const M = T.M;
    const nT = tnum(f), yF = 6 + nT * FH, pk = toa === 'A3' ? (nT >= 18 ? 'A3c' : 'A3') : M.pk, B = MB0[pk]; if (!B) return;
    const av = new Set(Object.keys(ALM_AV).filter(c => c.startsWith(`${toa}-${f}.`)).map(c => c.split('.')[1])), lk = LCtap ? new Set([...av].filter(n => LCtap.has(`${toa}-${f}.${n}`))) : null;
    const tk = key; if (!texCat[tk]) texCat[tk] = veMB(M, B, pk === M.pk ? M.net : B.img, av, lk, `${toa}-${f}-`);
    const g = new THREE.Group(), add = m => { m.userData.tower = towers.indexOf(T); g.add(m); return m };
    add(new THREE.Mesh(walls(M.o, 8, yF, (yF - 8) / (HT - 8) * FL / 32), GLASS));
    for (const r of [13, 26]) if (6 + r * FH + 1.2 < yF - 1) add(new THREE.Mesh(walls(T.big, 6 + r * FH - 1.2, 6 + r * FH + 1.2, 1), RED));
    add(new THREE.Mesh(walls(T.big, yF - 1.4, yF, 1), DARK));
    const san = add(new THREE.Mesh(flat(M.o, yF + .05, M), new THREE.MeshBasicMaterial({ map: texCat[tk] }))); san.userData.mai = pk; san.userData.tang = f;
    let nh = null; if (av.size) { nh = new THREE.Mesh(flat(M.o, yF + .3, M), new THREE.MeshBasicMaterial({ map: texCat[tk].nh ||= texNhay(texCat[tk]), transparent: true, depthWrite: false })); nh.raycast = () => {}; nh.renderOrder = 1; g.add(nh) }
    const vien = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(M.o.map(([x, z]) => new THREE.Vector3(x, yF + .15, z))), new THREE.LineBasicMaterial({ color: 0xd0121a })); vien.raycast = () => {}; g.add(vien);
    const ma = new THREE.Mesh(walls(M.o, yF + .2, HT, 1), GHOST); ma.raycast = () => {}; ma.renderOrder = 2; g.add(ma);
    const dinh = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(M.o.map(([x, z]) => new THREE.Vector3(x, HT, z))), new THREE.LineBasicMaterial({ color: 0x8fa3ba, transparent: true, opacity: .5 })); dinh.raycast = () => {}; g.add(dinh);
    T.tren.forEach(m => m.visible = false); T.grp.add(g);
    const bayT = () => { const az = controls.getAzimuthalAngle(), dist = innerWidth < 700 ? 300 : 230, b = $('bh'), C = $('c'), W = (C && C.clientWidth) || innerWidth;
      // bảng hàng che bên phải (màn rộng) thì dịch tâm nhìn để tòa nằm giữa phần sa bàn còn trống
      const pw = b && b.classList.contains('show') && !b.matches('.gon,.mot') && innerWidth >= 700 ? b.getBoundingClientRect().width + 14 : 0, lw = $('ctg') && !$('ctg').hidden ? 84 : 0;
      const vis = 2 * dist * Math.tan(camera.fov * Math.PI / 360) * camera.aspect, d = (pw - lw) / 2 / W * vis;
      flyTo(X(T.x) + Math.cos(az) * d, Z(T.z) - Math.sin(az) * d, dist, .42, az, yF) };
    cat = { key, T, g, nh, bay: bayT }; if (bay !== false) bayT() };
}

// ---------- công trình theo mô hình sa bàn tại nhà mẫu: 3 tòa TMDV cạnh Vành đai 3.5, khách sạn Onsen, các cụm chung cư Sunshine Marina ----------
{ const winTex = (bg, lit, dark, rows = 64, cols = 16) => { const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 128, 512); const cw = 128 / cols, rh = 512 / rows;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { g.fillStyle = Math.random() < .62 ? lit : dark; g.fillRect(k * cw + 1.5, r * rh + 1.5, cw - 3, rh - 3) }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t };
  const lm = (tex, rx, ry, k = .5) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshLambertMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: k }) };
  const P = (x, z) => [X(x), Z(z)], ROOFC = new THREE.MeshLambertMaterial({ color: 0x55585f });
  const lbl = (t, x, y, z) => setTimeout(() => addLabel('day tw lm', t, x, y, z, 0, 2600), 0);
  // tòa thương mại dịch vụ cao cấp: mặt bằng tam giác bo, mái vát, kính vàng ấm
  const TM = winTex('#8f8a76', '#ffe7a3', '#b9b195', 96, 12);
  for (const [x, z, H, a] of [[430, 955, 168, .4], [640, 945, 150, -.3], [735, 958, 176, .9]]) {
    const [sx, sz] = P(x, z), g = new THREE.Group(); g.position.set(sx, 0, sz); g.rotation.y = a;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(20, 23, H, 3, 1), [lm(TM, 3, H / 40), ROOFC, ROOFC]); body.position.y = H / 2; g.add(body);
    for (let i = 0; i < 3; i++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(2.2, H + 6, 2.2), new THREE.MeshLambertMaterial({ color: 0x3a3c40 })); const an = i * Math.PI * 2 / 3; fin.position.set(Math.sin(an) * 21.5, (H + 6) / 2, Math.cos(an) * 21.5); g.add(fin) }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(21, 21, 1.6, 3), new THREE.MeshLambertMaterial({ color: 0x3a3c40 })); cap.position.y = H + 4; cap.rotation.x = .18; g.add(cap);
    const pod = new THREE.Mesh(new THREE.BoxGeometry(60, 12, 46), new THREE.MeshLambertMaterial({ color: 0xe9e4d8 })); pod.position.y = 6; g.add(pod);
    scene.add(g);
  }
  lbl('Tòa thương mại dịch vụ cao cấp', ...P(640, 945).slice(0, 1), 190, P(640, 945)[1]);
  // khách sạn Onsen theo phối cảnh CĐT (brochure Onsen Villas trang 20): đế 3 tầng, 3 khối tháp 12 tầng tách nhau từ tầng 7, mái Nhật thấp; đặt theo cụm mái 3 cánh ôm vườn khoáng trên mặt bằng (vị trí, kích thước minh họa)
  { const Q = (u, v) => [X(-101.5 + (880 + u / 2) * .41674), Z(.7 + (1560 + v / 2) * .41674)], G0 = [600, 430];
    const L = 30, D = 17, F = 3.4, Y0 = 13.5, Y1 = 23.7, YT = Y0 + 12 * F, KH = [[1000, 520, .447, .894], [905, 705, -.64, .768], [735, 815, 1, 0]];
    const ve = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t };
    let sd = 7; const rd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const kinh = (g, x, y, w, h) => { const m = rd(), gr = g.createLinearGradient(0, y, 0, y + h); m < .6 ? (gr.addColorStop(0, '#f3c987'), gr.addColorStop(1, '#b9803f')) : m < .82 ? (gr.addColorStop(0, '#c79a63'), gr.addColorStop(1, '#6f5236')) : (gr.addColorStop(0, '#6b665d'), gr.addColorStop(1, '#3c3a37'));
      g.fillStyle = gr; g.fillRect(x, y, w, h); if (rd() < .6) { g.fillStyle = 'rgba(255,240,210,.34)'; g.fillRect(rd() < .5 ? x : x + w * .76, y, w * .24, h) } };
    const TRUOC = ve(1280, 1536, (g, w, h) => { g.fillStyle = '#5a4433'; g.fillRect(0, 0, w, h); const bw = w / 5, fh = h / 12;
      for (let r = 0; r < 12; r++) for (let k = 0; k < 5; k++) { const x = k * bw, y = r * fh; g.fillStyle = '#3a2c22'; g.fillRect(x + 22, y + 14, bw - 44, fh - 14);
        for (let i = 0; i < 4; i++) kinh(g, x + 28 + i * (bw - 56) / 4, y + 20, (bw - 56) / 4 - 6, fh - 22);
        g.fillStyle = 'rgba(222,230,230,.8)'; g.fillRect(x + 22, y + fh * .62, bw - 44, fh * .3); g.fillStyle = '#e9ecea'; g.fillRect(x + 22, y + fh * .6, bw - 44, 5); g.fillStyle = '#a98a69'; g.fillRect(x, y + fh * .92, bw, fh * .08 + 14) } });
    const HONG = ve(512, 1536, (g, w, h) => { g.fillStyle = '#d9d2c0'; g.fillRect(0, 0, w, h); g.fillStyle = '#a9ab98'; g.fillRect(w * .3, 0, w * .4, h); const fh = h / 12;
      for (let r = 0; r < 12; r++) { g.fillStyle = 'rgba(90,80,65,.28)'; g.fillRect(0, r * fh, w, 4); g.fillStyle = '#4c3d30'; g.fillRect(w * .4, r * fh + 30, w * .2, fh - 56); kinh(g, w * .4 + 8, r * fh + 38, w * .1 - 12, fh - 72); kinh(g, w * .5 + 4, r * fh + 38, w * .1 - 12, fh - 72) } });
    const DE = ve(1024, 512, (g, w, h) => { g.fillStyle = '#4a382b'; g.fillRect(0, 0, w, h); const fh = h / 3;
      for (let r = 0; r < 3; r++) for (let k = 0; k < 16; k++) kinh(g, k * 64 + 7, r * fh + 12, 50, fh - 22);
      g.fillStyle = '#7d5b3e'; for (let k = 0; k < 8; k++) g.fillRect(k * 128 - 9, 0, 18, h); for (let r = 1; r < 3; r++) g.fillRect(0, r * fh - 6, w, 12) });
    const M = (t, rx = 1, ry = 1) => { const m = t.clone(); m.needsUpdate = true; m.repeat.set(rx, ry); return new THREE.MeshLambertMaterial({ map: m, emissiveMap: m, emissive: 0xffffff, emissiveIntensity: .3 }) };
    const NGOI = new THREE.MeshLambertMaterial({ color: 0x74757a, side: THREE.DoubleSide }), GO = new THREE.MeshLambertMaterial({ color: 0xa07c5c }), GOD = new THREE.MeshLambertMaterial({ color: 0x6b5341 }), ROI = new THREE.MeshLambertMaterial({ color: 0x8b8c90 });
    const hop = (g, w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); g.add(o); return o };
    // mái dốc bốn phía: chân mái w × d, thu vào k mét khi lên cao h, mép mái dày .7 m, sống ngói
    const mai = (g, w, d, h, k, x, y, z, song = true) => { hop(g, w, .7, d, x, y - .7, z, GOD);
      const a = w / 2, b = d / 2, p = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [-a + k, h, -b + k], [a - k, h, -b + k], [a - k, h, b - k], [-a + k, h, b - k]], v = [];
      for (const [i, j, m, n] of [[3, 2, 6, 7], [1, 0, 4, 5], [2, 1, 5, 6], [0, 3, 7, 4], [7, 6, 5, 4]]) v.push(...p[i], ...p[j], ...p[m], ...p[i], ...p[m], ...p[n]);
      const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); t.computeVertexNormals(); const o = new THREE.Mesh(t, NGOI); o.position.set(x, y, z); g.add(o);
      if (song) { const n = Math.floor(w / 1.5), I = new THREE.InstancedMesh(new THREE.BoxGeometry(.22, .22, Math.hypot(k, h)), ROI, n * 2), q = new THREE.Object3D(); let c = 0;
        for (let i = 0; i < n; i++) for (const s of [1, -1]) { const u = -a + (i + .5) * w / n; if (Math.abs(u) > a - k) continue; q.position.set(x + u, y + h / 2 + .1, z + s * (b - k / 2)); q.rotation.set(s * Math.atan2(h, k), 0, 0); q.updateMatrix(); I.setMatrixAt(c++, q.matrix) } I.count = c; g.add(I) } };
    const tam = KH.map(([u, v]) => Q(u, v)), nhom = new THREE.Group();
    KH.forEach(([u, v, ax, az], i) => { let nx = -az, nz = ax; if (nx * (G0[0] - u) + nz * (G0[1] - v) < 0) { nx = -nx; nz = -nz }
      const g = new THREE.Group(); g.position.set(tam[i][0], 0, tam[i][1]); g.rotation.y = Math.atan2(nx, nz);
      hop(g, L + 9, Y0, D + 11, 0, 0, 1.5, [M(DE), M(DE), ROI, ROI, M(DE, 1.5), M(DE, 1.5)]); mai(g, L + 16, D + 18, 3, 7.5, 0, Y0 + .7, 1.5);
      hop(g, L, YT - Y0, D, 0, Y0, 0, [M(HONG), M(HONG), ROI, ROI, M(TRUOC), M(TRUOC)]);
      // cột gỗ và sàn ban công nổi khối ở hai mặt dài
      const C = new THREE.InstancedMesh(new THREE.BoxGeometry(.9, YT - Y0, 1.5), GO, 12), S = new THREE.InstancedMesh(new THREE.BoxGeometry(L, .35, 1.3), GO, 26), q = new THREE.Object3D(); let c = 0, e = 0;
      for (const s of [1, -1]) { for (let k = 0; k < 6; k++) { q.position.set(-L / 2 + .45 + k * (L - .9) / 5, (Y0 + YT) / 2, s * (D / 2 + .7)); q.updateMatrix(); C.setMatrixAt(c++, q.matrix) } for (let r = 0; r < 13; r++) { q.position.set(0, Y0 + r * F, s * (D / 2 + .6)); q.updateMatrix(); S.setMatrixAt(e++, q.matrix) } } g.add(C, S);
      hop(g, L - 2, 2.6, D - 1.5, 0, YT, 0, GOD); mai(g, L + 8, D + 8, 2.4, 5, 0, YT + 3.3, 0); hop(g, L - 5, 1.3, D - 5, 0, YT + 5.4, 0, GOD); mai(g, L, D - 1, 2.2, 6, 0, YT + 7.4, 0);
      nhom.add(g) });
    // khối nối giữa các tháp: đế 3 tầng và thân tới hết tầng 6
    for (let i = 0; i < 2; i++) { const [x0, z0] = tam[i], [x1, z1] = tam[i + 1], g = new THREE.Group(), l = Math.hypot(x1 - x0, z1 - z0); g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); g.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
      hop(g, l, Y0 - .2, 21, 0, 0, 0, [M(DE), M(DE), ROI, ROI, M(DE, 1.5), M(DE, 1.5)]); hop(g, l * .8, Y1 - Y0, 11, 0, Y0, 0, [M(DE, .5), M(DE, .5), ROI, ROI, M(DE), M(DE)]); mai(g, l * .8, 16, 2, 5, 0, Y1 + .6, 0, false); nhom.add(g) }
    scene.add(nhom); setTimeout(() => { const el = addLabel('day tw lm', '', tam[1][0], YT + 20, tam[1][1], 0, 2600); el.innerHTML = 'Khách sạn Onsen · <u>Xem ảnh ▸</u>'; el.style.cursor = 'pointer'; el.style.pointerEvents = 'auto'; el.onclick = e => { e.stopPropagation(); openGal('khachsan') } }, 0) }
  // các cụm chung cư Sunshine Marina (phân khu chưa mở bán), màu đèn theo mô hình: hồng đào, xanh lá, trắng
  const CL = [['#f2d2bd', '#ffe1c8', '#d9b9a6', [[-110, 1030], [-60, 1012], [-10, 1030], [35, 1018]]], ['#cfe8c4', '#d9ffc2', '#a9cf9c', [[-150, 1118], [-122, 1092], [-90, 1130]]],
    ['#eef0f2', '#ffffff', '#cfd4da', [[-285, 1320], [-245, 1345], [-210, 1315], [-385, 1410], [-335, 1432]]]];
  for (const [bg, lit, dk, pts] of CL) { const tx = winTex(bg, lit, dk, 64, 14);
    for (const [x, z] of pts) { const [sx, sz] = P(x, z), H = 96 + Math.round(Math.random() * 3) * 6;
      const m = new THREE.Mesh(new THREE.BoxGeometry(34, H, 15), [lm(tx, 1, H / 100, .55), lm(tx, 1, H / 100, .55), ROOFC, ROOFC, lm(tx, 2.2, H / 100, .55), lm(tx, 2.2, H / 100, .55)]);
      m.position.set(sx, H / 2, sz); scene.add(m);
      const k = new THREE.Mesh(new THREE.BoxGeometry(14, H + 4, 20), [lm(tx, .6, H / 100, .55), lm(tx, .6, H / 100, .55), ROOFC, ROOFC, lm(tx, .9, H / 100, .55), lm(tx, .9, H / 100, .55)]); k.position.set(sx, (H + 4) / 2, sz); scene.add(k) } }
  lbl('Chung cư Sunshine Marina', ...P(-60, 1012).slice(0, 1), 130, P(-60, 1012)[1]);
  // bến du thuyền thượng lưu: đã có trong ảnh nền phối cảnh toàn dự án (ra tới bờ sông Hồng)
  window.__marina = P(-150, 2235); lbl('Bến du thuyền thượng lưu', ...P(-150, 2235).slice(0, 1), 30, P(-150, 2235)[1]);
}
// ---------- bảng hàng căn hộ Alumi: lưới tầng × căn + mặt bằng tầng từng tòa (HĐMB) ----------
let MB = MB0, bhToa = null, bhSel = null, bhTang = null, bhRO = null, LCtap = null;
const lk = c => !!(LCtap && LCtap.has(c));   // căn khớp thanh lọc (assets/loc-can.js): chỉ tô sáng, không ẩn căn khác
const tnum = t => { const m = /^(\d+)([A-Z]?)$/.exec(t) || [0, 0, '']; return +m[1] + (m[2] ? (m[2].charCodeAt(0) - 64) / 10 : 0) };
const cnum = c => { const m = /^(\d+)([A-Z]?)$/.exec(c) || [0, 0, '']; return +m[1] + (m[2] ? .5 : 0) };
const dangTang = () => { const b = $('bh'); return !!(b && b.matches('.show.gon,.show.mot') && bhTang) };   // đang xem mặt bằng tầng: bấm tòa khác thì ra luôn tầng đó của tòa kia
const bhMot = () => { const b = $('bh'); b.classList.remove('gon', 'lon'); b.classList.add('mot') };
async function openBH(toa, tang) {
  let el = $('bh'); if (!el) { el = document.createElement('aside'); el.id = 'bh'; ($('sanKhau') || document.body).appendChild(el);
    el.addEventListener('click', bhClick); }
  const T4 = ['A1', 'A2', 'A3', 'A4'], cnt = t => Object.keys(ALM_AV).filter(c => c.startsWith(t + '-')).length;
  bhToa = toa || bhToa || 'A1'; bhSel = null; if (tang !== undefined) bhTang = tang; if (bhTang && !bhFloors().includes(bhTang)) bhTang = null;
  el.innerHTML = `<header><div><i>Đang mở bán</i><b>Bảng hàng căn hộ Alumi</b><small>${Object.keys(ALM_AV).length} căn còn${ALM.updated ? ' · cập nhật ' + ALM.updated : ''} · tự cập nhật theo bảng hàng</small></div><span class="hb"><button class="lon" data-a="lon" aria-label="Phóng to bảng" title="Phóng to">⤢</button><button class="x" data-a="x" aria-label="Đóng">×</button></span></header>
  <nav>${T4.map(t => `<button data-t="${t}" class="${t === bhToa ? 'on' : ''}">Tòa ${t}<em>${cnt(t)}</em></button>`).join('')}<button class="soon" disabled>A5–A7<em>chưa mở</em></button></nav><div id="bhB"></div>`;
  // chọn tầng: ra thẳng mặt bằng trên tòa, KHÔNG mở bảng ('gon'); bấm một căn: chỉ hiện thẻ căn đó ('mot') (anh Hiếu nhắc nhiều lần, 27/12/2026)
  el.classList.remove('gon', 'mot'); if (tang || (toa && innerWidth < 700)) el.classList.add('gon');
  el.classList.add('show'); bhRender();
  window.__track && window.__track('bang_hang_alumi', { toa: bhToa });
}
// ----- chọn tầng: mặt bằng từng tầng, căn nào còn, loại, diện tích, hướng, view -----
const ALM_TANG = [...new Set(Object.values(ALM_AV).map(q => q.tang).filter(Boolean))].sort((a, b) => tnum(a) - tnum(b));
function bhFloors() { return ALM_TANG.filter(t => { const n = tnum(t); return n < 38 && (bhToa !== 'A4' || n >= 15) && (bhToa !== 'A1' && bhToa !== 'A2' || Math.floor(n) !== 20) }) }
const avOf = (t, n) => ALM_AV[`${bhToa}-${t}.${n}`];
function bhStack(pk) {   // thông số từng căn theo cột căn (cùng mặt bằng), lấy từ bảng hàng
  const S = {}; Object.entries(ALM_AV).forEach(([c, q]) => { if (!c.startsWith(bhToa + '-') || bhPlan(q.tang) !== pk) return; const n = c.split('.')[1], s = S[n] || (S[n] = { loai: new Set(), dt: new Set(), huong: new Set(), view: new Set() }); ['loai', 'dt', 'huong', 'view'].forEach(k => q[k] && s[k].add(q[k])) });
  const j = (s, k) => s && s[k].size ? [...s[k]].join(' / ') : ''; return n => { const s = S[n]; return { loai: j(s, 'loai'), dt: j(s, 'dt'), huong: j(s, 'huong'), view: j(s, 'view') } } }
function bhTangBar() {
  const F = bhFloors(), cnt = t => Object.keys(ALM_AV).filter(c => c.startsWith(`${bhToa}-${t}.`) && (!LCtap || lk(c))).length;
  return `<div class="tgb"><b>${LCtap ? 'Tầng có căn khớp lọc' : 'Chọn tầng'}</b><button data-tg="-1" aria-label="Tầng dưới" ${!bhTang ? 'disabled' : ''}>‹</button><div class="tgs"><button data-tf="" class="${!bhTang ? 'on' : ''}">Tất cả</button>${F.slice().reverse().map(t => { const k = cnt(t); return `<button data-tf="${t}" class="${t === bhTang ? 'on' : ''}${k ? (LCtap ? ' lk' : '') : ' het'}">${t}${k ? `<em>${k}</em>` : ''}</button>` }).join('')}</div><button data-tg="1" aria-label="Tầng trên">›</button></div>`
}
function bhRenderTang() {
  const t = bhTang, pk = bhPlan(t), P = pk && MB[pk], st = bhStack(pk), maC = n => `${bhToa}-${t}-${n}`;
  let h = bhTangBar();
  if (!P) { $('bhB').innerHTML = h + `<p class="mbn">Chưa có mặt bằng tầng tòa ${bhToa}.</p>`; return }
  const cans = Object.keys(P.units).sort((a, b) => cnum(a) - cnum(b)), nAv = cans.filter(n => avOf(t, n)).length;
  const mb2 = innerWidth < 700;   // màn rộng: mặt bằng tầng đã cắt thẳng trên sa bàn 3D kèm mã căn, không vẽ lại trong bảng (anh Hiếu yêu cầu 21/12/2026)
  h += `<div class="mbh"><b>Tầng ${t} · tòa ${bhToa}</b><span class="pt"><small>${nAv ? nAv + ' căn còn hàng' : 'Không còn căn trên bảng hàng'} · ${cans.length} căn/tầng</small></span></div>` + (mb2 ? `
  <div class="tgw"><img src="${P.img}" alt="Mặt bằng tầng ${t} tòa ${bhToa} Alumi" width="${P.w}" height="${P.h}"><svg viewBox="0 0 1 1" preserveAspectRatio="none">`
    + cans.map(n => { const u = P.units[n]; return u.p ? `<polygon data-u="${n}" class="${avOf(t, n) ? 'av' : 'kh'}${lk(`${bhToa}-${t}.${n}`) ? ' lk' : ''}${bhSelN === n ? ' on' : ''}" points="${u.p.map(q => q.join(',')).join(' ')}"><title>${maC(n)}</title></polygon>` : '' }).join('') + `</svg></div>
  <p class="mbn">Khung xanh: căn còn trên bảng hàng (giá full). Căn khác: hiện không có trên bảng hàng đang theo dõi. Bấm căn để xem chi tiết.${P.note ? ' ' + P.note : ''}</p>` : `<p class="mbn">Mặt bằng tầng ${t} hiện trên sa bàn, mã căn in trên từng căn. Căn còn hàng tô xanh. Bấm căn trên sa bàn hoặc trong bảng dưới để xem chi tiết.${P.note ? ' ' + P.note : ''}</p>`);
  if (bhSelN) { const q = avOf(t, bhSelN), s = st(bhSelN), u = P.units[bhSelN], hd = u && u.hdmb ? `${bhToa}-${t}-${u.hdmb}` : '';
    h += `<div class="bhd${q ? '' : ' kh'}"><b>${maC(bhSelN)}</b><span>${[q ? q.loai : s.loai, (q && q.dt || s.dt) ? (q && q.dt || s.dt) + ' m²' : '', (q && q.huong || s.huong) ? 'hướng ' + (q && q.huong || s.huong) : '', (q && q.view || s.view) ? 'view ' + (q && q.view || s.view) : ''].filter(Boolean).join(' · ') || 'Bảng hàng chưa ghi thông số căn này'}</span>${q ? `<em>${ty(q.gia)}</em>` : '<em class="kh">Không có trên bảng hàng đang theo dõi</em>'}${hd ? `<small>Mã căn theo HĐMB: ${hd}</small>` : ''}</div>` }
  h += `<div class="grid tgt"><table><thead><tr><th>Căn</th><th>Loại</th><th>DT (m²)</th><th>Hướng</th><th>View</th><th>Giá full</th></tr></thead><tbody>`
    + cans.map(n => { const q = avOf(t, n), s = st(n); return `<tr data-u="${n}" class="${q ? 'av' : 'kh'}${lk(`${bhToa}-${t}.${n}`) ? ' lk' : ''}${bhSelN === n ? ' on' : ''}"><th>${maC(n)}</th><td>${q ? q.loai : s.loai || '–'}</td><td>${q && q.dt || s.dt || '–'}</td><td>${q && q.huong || s.huong || '–'}</td><td>${q && q.view || s.view || '–'}</td><td>${q ? `<b>${ty(q.gia)}</b>` : '<span>không có</span>'}</td></tr>` }).join('')
    + `</tbody></table></div><p class="mbn">Loại, diện tích, hướng, view của căn không còn hàng lấy theo cùng cột căn trên bảng hàng; ô "–" là bảng hàng chưa ghi. Giá full gồm VAT, chưa KPBT, chưa trừ chiết khấu CSBH. Danh sách tầng theo mã tầng trên bảng hàng.</p>`;
  $('bhB').innerHTML = h;
  const wr = $('bhB').querySelector('.tgw'); if (bhRO) { bhRO.disconnect(); bhRO = null } if (!wr || !window.NhanNgoai) return; const img = wr.querySelector('img');
  const N = NhanNgoai.tao(wr, { chon: n => { bhSelN = n; bhRender() }, xa: 18, le: 2, dinh: false });   // ảnh mặt bằng đứng yên trong bảng, không phóng được: nhãn xếp theo khung như cũ
  N.dat(bhToa + t + bhSelN + (LCtap ? [...LCtap].join() : ''), cans.filter(n => P.units[n].p).map(n => { const q = avOf(t, n), s = st(n), dt = q && q.dt || s.dt; return { ma: n, ten: maC(n), phu: [dt ? dt + ' m²' : '', q ? ty(q.gia) : ''].filter(Boolean).join(' · '), tt: q && (!LCtap || lk(`${bhToa}-${t}.${n}`)) ? 'con' : '', on: bhSelN === n, uu: bhSelN === n ? 5 : lk(`${bhToa}-${t}.${n}`) ? 4.5 : q ? 4 : 1, p: P.units[n].p.map(p => [p[0] * P.w, p[1] * P.h]) } }));
  const xep = () => { if (!img.clientWidth) return; const k = img.clientWidth / P.w; N.xep(p => [img.offsetLeft + p[0] * k, img.offsetTop + p[1] * k]) };
  if (img.complete) xep(); else img.addEventListener('load', xep); bhRO = new ResizeObserver(xep); bhRO.observe(wr);
}
function bhPlan(tang) { if (bhToa === 'A3') return tang && tnum(tang) >= 18 ? 'A3c' : 'A3'; return MB[bhToa] ? bhToa : null }
function bhRender(planKey) {
  if (bhTang) return bhRenderTang();
  if (bhRO) { bhRO.disconnect(); bhRO = null }
  const U = Object.entries(ALM_AV).filter(([c]) => c.startsWith(bhToa + '-')).map(([c, q]) => ({ c, q, t: q.tang, n: c.split('.')[1] }));
  const pk = planKey || bhPlan(bhSel && bhSel.t), P = pk && MB[pk];
  const cans = [...new Set([...(P ? Object.keys(P.units) : []), ...U.map(u => u.n)])].sort((a, b) => cnum(a) - cnum(b));
  const floors = [...new Set(U.map(u => u.t))].sort((a, b) => tnum(b) - tnum(a));
  const by = {}; U.forEach(u => by[u.t + '|' + u.n] = u);
  const avN = {}; U.forEach(u => { if (!P || bhToa !== 'A3' || bhPlan(u.t) === pk) avN[u.n] = (avN[u.n] || 0) + 1 });
  let h = bhTangBar();
  if (P) { const tabs = bhToa === 'A3' ? `<span class="pt">${['A3', 'A3c'].map(k => `<button data-p="${k}" class="${k === pk ? 'on' : ''}">${MB[k].tang}</button>`).join('')}</span>` : `<span class="pt"><small>${P.tang}</small></span>`;
    h += `<div class="mbh"><b>Mặt bằng tầng · tòa ${bhToa}</b>${tabs}</div><div class="mbw"><img src="${P.img}" alt="Mặt bằng tầng tòa ${bhToa} Alumi" width="${P.w}" height="${P.h}"><svg viewBox="0 0 1 1" preserveAspectRatio="none">`
      + Object.entries(P.units).map(([n, u]) => u.p ? `<polygon data-n="${n}" class="${avN[n] ? 'av' : ''}${bhSel && bhSel.n === n ? ' on' : ''}" points="${u.p.map(q => q.join(',')).join(' ')}"><title>Căn ${n}${avN[n] ? ' · ' + avN[n] + ' căn còn' : ''}</title></polygon>` : '').join('')
      + `</svg>${Object.entries(P.units).filter(([n]) => avN[n]).map(([n, u]) => `<span class="cn" style="left:${u.c[0] * 100}%;top:${u.c[1] * 100}%">${avN[n]}</span>`).join('')}</div>
      <p class="mbn">Ô xanh: căn còn hàng (số là số tầng còn). Bấm căn trên mặt bằng hoặc ô giá trong bảng để xem chi tiết.${P.note ? ' ' + P.note : ''}</p>` }
  else h += `<p class="mbn">Chưa có mặt bằng tầng tòa ${bhToa}.</p>`;
  if (bhSel) { const q = bhSel.q, hd = P && P.units[bhSel.n] && P.units[bhSel.n].hdmb ? `${bhToa}-xx-${P.units[bhSel.n].hdmb}` : '';
    h += `<div class="bhd"><b>${bhSel.c}</b><span>${q.loai}${q.dt ? ' · ' + q.dt + ' m²' : ''}${q.huong ? ' · ' + q.huong : ''}${q.view ? ' · view ' + q.view : ''}</span><em>${ty(q.gia)}</em>${hd ? `<small>Mã căn theo HĐMB: ${hd} (tầng theo bảng đối chiếu CĐT)</small>` : ''}</div>` }
  else if (bhSelN) { const L = U.filter(u => u.n === bhSelN).sort((a, b) => a.q.gia - b.q.gia); h += `<div class="bhd"><b>Căn số ${bhSelN} · tòa ${bhToa}</b><span>${L.length ? L.length + ' tầng còn hàng: ' + L.map(u => `tầng ${u.t} (${ty(u.q.gia)})`).join(', ') : 'Hiện không còn hàng'}</span></div>` }
  h += U.length ? `<div class="grid"><table><thead><tr><th>Tầng</th>${cans.map(n => `<th class="${bhSel && bhSel.n === n || bhSelN === n ? 'on' : ''}">${n}</th>`).join('')}</tr></thead><tbody>`
    + floors.map(t => `<tr><th>${t}</th>${cans.map(n => { const u = by[t + '|' + n]; return u ? `<td class="av${lk(u.c) ? ' lk' : ''}${bhSel && bhSel.c === u.c ? ' on' : ''}" data-c="${u.c}" title="${u.c} · ${u.q.loai} · ${u.q.dt || '?'} m² · ${ty(u.q.gia)}">${(u.q.gia / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}<small>${u.q.loai}</small></td>` : '<td></td>' }).join('')}</tr>`).join('')
    + `</tbody></table></div><p class="mbn">Giá full (tỷ) niêm yết gồm VAT, chưa KPBT, chưa trừ chiết khấu CSBH. Tầng, mã căn theo bảng hàng (TTKQ).</p>` : `<p class="mbn">Tòa ${bhToa} hiện chưa có căn còn trên bảng hàng đang theo dõi.</p>`;
  $('bhB').innerHTML = h;
}
let bhSelN = null;
function bhTangScroll() { const o = $('bhB').querySelector('.tgs .on'); o && o.scrollIntoView({ block: 'nearest', inline: 'center' }) }
function bhClick(e) {
  const b = e.target.closest('[data-a],[data-t],[data-p],[data-c],[data-tf],[data-tg],[data-u],polygon[data-n]'); if (!b) return;
  if (b.dataset.a === 'x' && $('bh').classList.contains('mot')) { bhSelN = null; $('bh').classList.replace('mot', 'gon'); bhRender(); return }
  if (b.dataset.a === 'x') { $('bh').classList.remove('show', 'lon'); return }
  if (b.dataset.a === 'lon') { $('bh').classList.toggle('lon'); return }
  if (b.dataset.tf !== undefined) { bhTang = b.dataset.tf || null; bhSel = null; bhSelN = null; if (bhTang && innerWidth < 700) $('bh').classList.add('gon'); bhRender(); bhTangScroll(); bhTang && window.__track && window.__track('xem_tang', { toa: bhToa, tang: bhTang }); return }
  if (b.dataset.tg) { const F = bhFloors(), i = F.indexOf(bhTang), j = bhTang ? i + +b.dataset.tg : 0; if (F[j]) { bhTang = F[j]; bhSel = null; bhSelN = null; bhRender(); bhTangScroll() } return }
  if (b.dataset.u) { bhSelN = bhSelN === b.dataset.u ? null : b.dataset.u; bhRender(); return }
  if (b.dataset.t) { bhToa = b.dataset.t; bhSel = null; bhSelN = null; if (bhTang && !bhFloors().includes(bhTang)) bhTang = null; $('bh').querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x === b)); bhRender(); const T = towers.find(t => t.toa === bhToa); T && flyTo(X(T.x), Z(T.z), 420, .9, controls.getAzimuthalAngle()); return }
  if (b.dataset.p) { bhSel = null; bhSelN = null; bhRender(b.dataset.p); return }
  if (b.dataset.c) { const q = ALM_AV[b.dataset.c]; bhSel = { c: b.dataset.c, q, t: q.tang, n: b.dataset.c.split('.')[1] }; bhSelN = null; bhRender(); window.__track && window.__track('xem_can', { ma: b.dataset.c }); return }
  if (b.dataset.n) { bhSel = null; bhSelN = b.dataset.n; const pk = $('bh').querySelector('.pt button.on'); bhRender(pk ? pk.dataset.p : undefined) }
}
function selectTower(T) {
  bhSelN = null; if (T.toa) { select(null); $('card').classList.remove('show'); openBH(T.toa, dangTang() ? bhTang : undefined); flyTo(X(T.x), Z(T.z), 420, .9, controls.getAzimuthalAngle()); return }
  select(null); const L = T.toa ? Object.entries(ALM_AV).filter(([c]) => c.startsWith(T.toa + '-')).sort((a, b) => a[1].gia - b[1].gia) : [];
  window.__track && window.__track('xem_toa', { toa: T.name });
  $('cTag').textContent = 'Căn hộ cao tầng · Alumi'; $('cTitle').textContent = T.name + (T.toa ? ` (tòa ${T.toa})` : '');
  $('card').classList.remove('sold', 'chk'); $('card').classList.toggle('open', L.length > 0);
  $('cText').textContent = T.toa ? (L.length ? `${L.length} căn đang còn trên bảng hàng${ALM.updated ? ', cập nhật ' + ALM.updated : ''}. Giá full niêm yết gồm VAT, chưa KPBT, chưa trừ chiết khấu CSBH.` : 'Chưa thấy căn còn trên bảng hàng đang theo dõi.') : 'Tòa này chưa có trên bảng hàng đang theo dõi.';
  let html = [['Phân khu', 'Alumi · Alluvia City (8,2ha, 7 tòa, 4.853 căn)'], ['Số tầng', '39 tầng'], ['Loại căn', 'Studio, 1PN+1, 2PN, 3PN, duplex, penthouse'], ['Bàn giao', 'Full nội thất liền tường cao cấp · dự kiến Q4/2027'], ['Pháp lý', 'Sở hữu lâu dài'], ['Kết nối', '5–10 phút tới Vành đai 2, SVĐ PVF, Vinhomes Ocean Park 1-2-3 · 15–20 phút tới Vành đai 1, Hồ Hoàn Kiếm · 35–40 phút tới sân bay Nội Bài'], ['Tiện ích', 'Trung tâm khoáng nóng tự nhiên, TTTM, bến du thuyền, trường liên cấp, công viên sinh thái'], ['Tham quan', '<a href="https://byvn.net/xKOA" target="_blank" rel="noopener">Xem dự án 360° ↗</a>']].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  if (L.length) html += `<dt class="h">Căn còn hàng</dt><dd class="h">giá full, tỷ</dd>` + L.map(([c, q]) => `<dt>${c}</dt><dd>${q.loai}${q.dt ? ' · ' + q.dt + ' m²' : ''}${q.huong ? ' · ' + q.huong : ''} · <b>${ty(q.gia)}</b></dd>`).join('');
  $('cRows').innerHTML = html; $('mn').hidden = false; $('mnT').textContent = 'Phối cảnh căn hộ Alumi'; $('mnImg').src = 'pc/alumi-toan-canh.jpg'; $('mnA').href = 'pc/alumi-toan-canh.jpg'; $('mnMd').src = 'pc/alumi-mat-bang.jpg'; $('mnB').href = 'pc/alumi-mat-bang.jpg'; $('mnMd').hidden = false; $('mnB').hidden = false; $('mnNote').textContent = 'Ảnh phối cảnh và tổng mặt bằng của CĐT'; $('ptg').hidden = true; $('cc').hidden = true;
  $('card').classList.add('show'); flyTo(X(T.x), Z(T.z), 420, .9, controls.getAzimuthalAngle());
}
// danh sách căn hộ Alumi còn hàng trong bảng thông tin
{ const all = Object.entries(ALM_AV).sort((a, b) => a[1].gia - b[1].gia);
  const sec = document.createElement('div'); sec.className = 'sec'; sec.textContent = `Căn hộ Alumi còn hàng · ${all.length} căn`;
  const ul = document.createElement('ul'); ul.className = 'quy';
  ul.innerHTML = all.map(([c, q]) => `<li><button data-t="${q.toa}"><b>${c}</b><span>${q.loai} · ${q.dt || '?'} m²</span><em>${ty(q.gia)}</em></button></li>`).join('');
  ul.onclick = e => { const b = e.target.closest('button'); if (b) { const T = towers.find(t => t.toa === b.dataset.t), c = b.querySelector('b').textContent; if (!T) return; select(null); $('card').classList.remove('show'); flyTo(X(T.x), Z(T.z), 420, .9, controls.getAzimuthalAngle()); openBH(T.toa).then(() => { const q = ALM_AV[c]; if (q) { bhSel = { c, q, t: q.tang, n: c.split('.')[1] }; $('bh').classList.remove('gon'); bhRender() } }) } };
  const anchorEl = $('quy').previousElementSibling.previousElementSibling; $('side').insertBefore(sec, anchorEl); $('side').insertBefore(ul, anchorEl); }


let mode = (Object.keys(AVL).length + Object.keys(SOLD).length) ? 'mo-ban' : 'loai', sel = -1, hov = -1;
function roofCol(L) {
  if (L.i === sel) return SEL;
  if (mode === 'mo-ban') return L.av ? AV : L.sd ? SD : L.ck ? CK : DIM;
  if (L.sd) return SD;
  return new THREE.Color(TYPE[L.t].roof);
}
let focus = null; const FOG_ = new THREE.Color(0xf1ece4);
function paint(L) {
  let r = roofCol(L), w = L.i === sel ? SEL : (mode === 'mo-ban' && !L.av && !L.ck ? DIM : WHITE);
  if (focus && L.zone !== focus && L.i !== sel) { r = r.clone().lerp(FOG_, .72); w = w.clone().lerp(FOG_, .6) }
  const hv = L.i === hov ? 1.12 : 1;
  for (let k = L.start; k < L.start + L.n; k++) {
    const c = normals.getY(k) > .99 ? r : w;
    colors.setXYZ(k, Math.min(1, c.r * hv), Math.min(1, c.g * hv), Math.min(1, c.b * hv));
  }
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
        if (color === '#fff') { const w = g.measureText(t).width + 14; g.fillStyle = '#c8102e'; g.beginPath(); g.roundRect(x0 + (CW - w) / 2, y - px * .62, w, px * 1.24, px * .3); g.fill() }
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
function drawRoofs() {
  roofMeshes.forEach(m => { scene.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose() }); roofMeshes.length = 0;
  const priced = mode === 'mo-ban' ? lots.filter(L => L.av && tttd(AVL[L.code])) : [];
  const ps = new Set(priced);
  atlas(lots.filter(L => !ps.has(L)), 128, 40, L => [[L.code, L.sd ? '#3d3f44' : '#1c1d21', .5, .6]]);
  // căn còn hàng: mã căn + ô đỏ giá TTTĐ
  atlas(priced, 256, 84, L => [[L.code, '#1c1d21', .28, .44], [ty(tttd(AVL[L.code])), '#fff', .74, .4]]);
}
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
    sp.center.set(.5, 0); sp.renderOrder = 6; sp.userData.lot = L.i; sp.userData.nh = [t, chk ? 'check' : 'con']; scene.add(sp);
    const st = new THREE.Mesh(stickG, chk ? stickY : stickR); st.renderOrder = 5; scene.add(st);
    badges.push({ sp, st, L });
  }
}
function placeBadges() {
  const d = camera.position.distanceTo(controls.target) / (FLAT ? KF() / .82 : 1);
  const w = Math.max(14, Math.min(170, (d < 700 ? d : Math.sqrt(700 * d)) * .045)), h = w * 200 / 512, lift = FLAT ? 1 : Math.max(8, w * .35);
  const show = d < 6500 && mode === 'mo-ban';
  for (const b of badges) {
    const vis = show && !SOLD[b.L.code]; b.sp.visible = vis; b.st.visible = vis && !FLAT;
    if (!vis) continue;
    b.sp.scale.set(w, h, 1); b.sp.position.set(b.L.cx, b.L.h + lift, b.L.cz);
    b.st.scale.set(Math.max(.4, w / 40), lift, Math.max(.4, w / 40)); b.st.position.set(b.L.cx, b.L.h + lift / 2, b.L.cz);
  }
}


// ---------- đường: thảm nhựa, vỉa hè, dải phân cách, vạch kẻ làn, xe chạy ----------
const ROADS = (data.meta.roads || []).map(r => {
  const pts = r.p.map(([x, z]) => new THREE.Vector2(X(x), Z(z))), w = r.w;
  const div = w >= 32, med = div ? (w >= 40 ? 4 : 3) : 0;
  const sw = w <= 10 ? 1.8 : w * (div ? .16 : .22);
  const cw = div ? (w - 2 * sw - med) / 2 : w - 2 * sw;
  const n = div ? Math.max(2, Math.floor(cw / 3.1)) : (cw >= 12 ? 4 : 2);
  const segs = []; let L = 0;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = a.distanceTo(b); if (l < .1) continue;
    segs.push({ a, l, s0: L, ux: (b.x - a.x) / l, uz: (b.y - a.y) / l }); L += l }
  return { ...r, pts, w, div, med, sw, cw, n, segs, L };
});
const dm = new THREE.Object3D();
function strip(pts, w, y) {   // dải phẳng rộng w dọc polyline, nối góc bằng pháp tuyến trung bình
  const pos = [], idx = [];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b.x - a.x, dz = b.y - a.y; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    pos.push(p.x - dz * w / 2, y, p.y + dx * w / 2, p.x + dz * w / 2, y, p.y - dx * w / 2);
    if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1) } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// điểm trên đường tại quãng s, lệch ngang off (dương = bên phải chiều đi)
function at(r, s) { let g = r.segs[0]; for (const q of r.segs) { if (s >= q.s0) g = q } const t = Math.min(g.l, Math.max(0, s - g.s0)); return { x: g.a.x + g.ux * t, z: g.a.y + g.uz * t, ux: g.ux, uz: g.uz } }
// điểm (x,z) có nằm trong lòng một đường khác không (để cắt vạch kẻ, dải phân cách tại nút giao)
function inOther(r0, x, z, pad) {
  for (const r of ROADS) { if (r === r0) continue;
    for (const g of r.segs) { const dx = x - g.a.x, dz = z - g.a.y, t = dx * g.ux + dz * g.uz; if (t < -pad || t > g.l + pad) continue;
      if (Math.abs(-dx * g.uz + dz * g.ux) < r.w / 2 - r.sw + pad) return true } }
  return false;
}
const roadGrp = new THREE.Group(); scene.add(roadGrp);
{ const walkM = new THREE.MeshLambertMaterial({ color: 0xd8d3c8 }), asphM = new THREE.MeshLambertMaterial({ color: 0x2b2e33 });
  ROADS.forEach(r => { const m = new THREE.Mesh(strip(r.pts, r.w, .12), walkM); m.renderOrder = 1; roadGrp.add(m) });
  ROADS.forEach(r => { const offs = r.div ? [-(r.med + r.cw) / 2, (r.med + r.cw) / 2] : [0];
    offs.forEach(o => { const sh = r.pts.map((p, i) => { const a = r.pts[Math.max(0, i - 1)], b = r.pts[Math.min(r.pts.length - 1, i + 1)]; let dx = b.x - a.x, dz = b.y - a.y; const l = Math.hypot(dx, dz) || 1;
      return new THREE.Vector2(p.x - dz / l * o, p.y + dx / l * o) });
      const m = new THREE.Mesh(strip(sh, r.cw, .2), asphM); m.renderOrder = 1; roadGrp.add(m) }) });
  // vạch sơn: [quãng s, lệch ngang, màu, kiểu]
  const W1 = [], Y1 = [];
  ROADS.forEach(r => { const lw = r.cw / r.n, step = 1.5;
    const lines = [];   // [offset, 'dash'|'solid', 'w'|'y']
    if (r.div) { for (const sd of [-1, 1]) { const base = sd * r.med / 2;
        for (let k = 1; k < r.n; k++) lines.push([base + sd * k * lw, 'dash', 'w']);
        lines.push([base + sd * .4, 'solid', 'w'], [base + sd * (r.cw - .4), 'solid', 'w']) } }
    else { if (r.n >= 4) { lines.push([-.18, 'solid', 'y'], [.18, 'solid', 'y']); for (const sd of [-1, 1]) lines.push([sd * lw, 'dash', 'w']) }
      else lines.push([0, 'dash', 'w']);
      lines.push([-(r.cw / 2 - .35), 'solid', 'w'], [r.cw / 2 - .35, 'solid', 'w']) }
    for (let s = 0, i = 0; s < r.L; s += step, i++) { const p = at(r, s), nx = -p.uz, nz = p.ux;
      for (const [o, kind, c] of lines) { if (kind === 'dash' && (i % 4) > 1) continue;
        const x = p.x + nx * o, z = p.z + nz * o; if (inOther(r, x, z, .5)) continue; (c === 'y' ? Y1 : W1).push([x, z, p]) } } });
  const inst = (list, geo, mat, y) => { if (!list.length) return; const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach(([x, z, p], i) => { dm.position.set(x, y, z); dm.rotation.set(0, Math.atan2(p.ux, p.uz), 0); dm.scale.set(1, 1, 1); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix) });
    im.renderOrder = 2; roadGrp.add(im) };
  inst(W1, new THREE.BoxGeometry(.16, .04, 1.55), new THREE.MeshBasicMaterial({ color: 0xf4f2ea }), .24);
  inst(Y1, new THREE.BoxGeometry(.14, .04, 1.55), new THREE.MeshBasicMaterial({ color: 0xf2c230 }), .24);
  // dải phân cách: bó vỉa + thảm cỏ + cây
  const medG = [], treeL = [];
  ROADS.filter(r => r.div).forEach(r => { for (let s = 1.5; s < r.L; s += 3) { const p = at(r, s); if (inOther(r, p.x, p.z, 1.5)) continue; medG.push([p.x, p.z, p, r.med]); if (Math.round(s / 3) % 4 === 0) treeL.push([p.x, p.z]) } });
  if (medG.length) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .35, 3.05), new THREE.MeshLambertMaterial({ color: 0x6f9e4f }), medG.length);
    medG.forEach(([x, z, p, w], i) => { dm.position.set(x, .3, z); dm.rotation.set(0, Math.atan2(p.ux, p.uz), 0); dm.scale.set(w, 1, 1); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix) }); roadGrp.add(im) }
  // cây hai bên vỉa hè + dải phân cách
  ROADS.forEach(r => { if (r.w < 13) return; for (let s = 6; s < r.L; s += 9) { const p = at(r, s); for (const sd of [-1, 1]) { const o = sd * (r.w / 2 - r.sw * .45), x = p.x - p.uz * o, z = p.z + p.ux * o; if (!inOther(r, x, z, 1)) treeL.push([x, z]) } } });
  if (treeL.length) { const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.6, 0), new THREE.MeshLambertMaterial({ color: 0x4f8a3a, flatShading: true }), treeL.length);
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.18, .22, 2.2, 5), new THREE.MeshLambertMaterial({ color: 0x7a5a3c }), treeL.length);
    treeL.forEach(([x, z], i) => { const k = .85 + ((i * 37) % 10) / 25; dm.rotation.set(0, i, 0); dm.position.set(x, 1.1, z); dm.scale.set(1, 1, 1); dm.updateMatrix(); trunk.setMatrixAt(i, dm.matrix);
      dm.position.set(x, 3.1 * k, z); dm.scale.set(k, k * 1.1, k); dm.updateMatrix(); crown.setMatrixAt(i, dm.matrix) }); roadGrp.add(trunk, crown) }
}
// xe ô tô chạy theo làn (đi bên phải), quay đầu ở cuối đường
const movers = []; let carBody = null, carGlass = null;
{ let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ROADS.forEach(r => { const lw = r.cw / r.n, per = r.div ? r.n : r.n / 2;
    for (const dir of [1, -1]) for (let k = 0; k < per; k++) {
      const off = (r.div ? r.med / 2 : 0) + (k + .5) * lw;
      const cnt = Math.max(1, Math.round(r.L / (r.w >= 22 ? 32 : 55) * (.6 + rnd() * .6)));
      for (let c = 0; c < cnt; c++) movers.push({ r, dir, off, s: rnd() * r.L, v: (r.w >= 22 ? 9 : 5.5) + rnd() * 4 - k * 1.2 }) } });
  const body = new THREE.BoxGeometry(1.9, .9, 4.5); body.translate(0, .75, 0);
  const glass = new THREE.BoxGeometry(1.72, .62, 2.4); glass.translate(0, 1.48, -.2);
  carBody = new THREE.InstancedMesh(body, new THREE.MeshLambertMaterial({ color: 0xffffff }), movers.length);
  carGlass = new THREE.InstancedMesh(glass, new THREE.MeshLambertMaterial({ color: 0x27313b }), movers.length);
  const COL = [0xf4f4f2, 0xc8102e, 0x1f4fa0, 0x8e9499, 0x1d1f22, 0xf4f4f2, 0x2a7fbf, 0xe8e6df, 0xd9a400, 0x5b6770];
  movers.forEach((m, i) => carBody.setColorAt(i, new THREE.Color(COL[i % COL.length])));
  scene.add(carBody, carGlass);
}
function updateCars(dt) {
  if (!carBody || !carBody.visible) return;
  movers.forEach((m, i) => { const r = m.r; m.s += m.dir * m.v * dt;
    if (m.s > r.L) { m.s = r.L; m.dir = -1 } else if (m.s < 0) { m.s = 0; m.dir = 1 }   // tới cuối đường thì quay đầu sang làn bên kia
    const p = at(r, m.s), o = m.off * m.dir, x = p.x - p.uz * o, z = p.z + p.ux * o;
    dm.position.set(x, .22, z); dm.rotation.set(0, Math.atan2(p.ux * m.dir, p.uz * m.dir), 0); dm.scale.set(1, 1, 1); dm.updateMatrix();
    carBody.setMatrixAt(i, dm.matrix); carGlass.setMatrixAt(i, dm.matrix) });
  carBody.instanceMatrix.needsUpdate = true; carGlass.instanceMatrix.needsUpdate = true;
}
updateCars(0);

// ---------- labels ----------
const lbBox = $('labels'); const labels = [];
function addLabel(cls, text, x, y, z, minD = 0, maxD = 1e9) {
  const el = document.createElement('div'); el.className = 'lb ' + cls; el.textContent = text; lbBox.appendChild(el);
  labels.push({ el, p: new THREE.Vector3(x, y, z), minD, maxD }); return el;
}
// nhãn dãy (tiền tố) tại tâm nhóm
const groups = new Map();
lots.forEach(L => { const g = groups.get(L.pre) || { x: 0, z: 0, n: 0 }; g.x += L.cx; g.z += L.cz; g.n++; groups.set(L.pre, g) });
for (const [pre, g] of groups) if (g.n >= 3) addLabel('day', pre, g.x / g.n, 24, g.z / g.n, 0, 900);
const AMEN0 = [['VinWonders Hải Vân', 760, 330], ['Botanica Park', 430, 1138], ['Pearl Park', 642, 980], ['Emerald Boulevard', 1392, 937], ['Vinpearl Legend Lux Làng Vân', 1658, 875], ['Hệ thống trường học', 1755, 790], ['Sunlight Park', 1850, 600]];
// toạ độ tiện ích theo ảnh nền 2048px -> mét
const k2m = W / 2048;
for (const [n, t, x, z] of data.meta.pins || []) { const el = addLabel('pin', n, X(x), 26, Z(z), 0, 9000); el.dataset.t = t; el.title = t;
  el.onclick = () => { document.querySelectorAll('.lb.pin.act').forEach(e => e.classList.remove('act')); el.classList.add('act') } }
// tâm từng phân khu nhỏ: bấm để chuyển 3D và xoay quanh tâm phân khu đó
function orbitAt(x, z, dist) {
  if (FLAT) { FLAT = false; applyMode(); $('bRot').textContent = 'Mặt bằng'; $('bRot').classList.add('on'); $('bRot').setAttribute('aria-pressed', true) }
  flyTo(x, z, dist, .95, controls.getAzimuthalAngle() || .35); clearTimeout(window.__orb); window.__orb = setTimeout(() => { rot = true }, 1200);
  window.__track && window.__track('xoay_3d', { x: Math.round(x), z: Math.round(z) });
}
// viền sáng quanh từng tiểu khu (hiện khi chọn khu)
const OUT = {};
for (const [zk, rings] of Object.entries(data.meta.outline || {})) {
  const grp = new THREE.Group(); grp.visible = false;
  for (const ring of rings) {
    const pts = ring.map(([x, z]) => ({ x: X(x), y: Z(z) }));
    const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p.x, -p.y))), fg = new THREE.ShapeGeometry(sh); fg.rotateX(-Math.PI / 2);
    const fill = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: .07, depthWrite: false, fog: false })); fill.position.y = .5; fill.renderOrder = -4; grp.add(fill);
    const glow = new THREE.Mesh(strip(pts, 8, .6), new THREE.MeshBasicMaterial({ color: 0xffb36b, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide })); glow.renderOrder = -3; grp.add(glow);
    const line = new THREE.Mesh(strip(pts, 3.2, .7), new THREE.MeshBasicMaterial({ color: 0xff6a00, side: THREE.DoubleSide, depthWrite: false })); line.renderOrder = -2; grp.add(line);
  }
  scene.add(grp); OUT[zk] = grp;
}
function setFocus(z) {
  if (focus === z) return; focus = z; for (const [k, g] of Object.entries(OUT)) g.visible = k === z;
  const n = lots.filter(l => l.zone === z), nAv = n.filter(l => l.av).length;
  $('fz').hidden = !z; if (z) $('fzT').innerHTML = `<b>${ZNAME[z]}</b><span>${n.length} lô${nAv ? ' · <em>' + nAv + ' còn hàng</em>' : ''}</span>`;
  paintAll();
}
{ const fz = document.createElement('div'); fz.id = 'fz'; fz.hidden = true; fz.innerHTML = '<i>Đang mở bán</i><div id="fzT"></div><button type="button" id="fzX">‹ Toàn phân khu</button>';
  document.body.appendChild(fz); $('fzX').onclick = () => { setFocus(null); VIEWS.onsen(); document.querySelectorAll('#chips button').forEach(x => x.classList.toggle('on', x.dataset.v === 'onsen')) } }

// chữ vẽ nằm trên mặt đất: tên đường (dải màu đường) và tên hồ — theo mặt bằng CĐT
const PX = ([u, v]) => [X(-101.5 + u * .9), Z(.7 + v * .9)];   // toạ độ trên ảnh mặt bằng (rộng 1400px) → mét
const roadTags = [];
function groundText(txt, A, B, h, road) {
  let [x1, z1] = PX(A), [x2, z2] = PX(B); if (x2 < x1 || (Math.abs(x2 - x1) < .01 && z2 > z1)) [x1, z1, x2, z2] = [x2, z2, x1, z1];
  const fs = 72, cn = document.createElement('canvas'), g = cn.getContext('2d'), F = `${road ? 700 : 'italic 700'} ${fs}px "Be Vietnam Pro",Arial,sans-serif`;
  g.font = F; if ('letterSpacing' in g) g.letterSpacing = road ? '4px' : '2px';
  cn.width = Math.ceil(g.measureText(txt).width) + fs; cn.height = fs * 1.5; g.font = F; if ('letterSpacing' in g) g.letterSpacing = road ? '4px' : '2px';
  g.shadowColor = road ? 'rgba(0,0,0,.55)' : 'rgba(0,40,60,.65)'; g.shadowBlur = road ? 6 : 14; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(txt, fs / 2, cn.height / 2 + 2);
  const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const w = h * cn.width / cn.height, ang = Math.atan2(-(z2 - z1), x2 - x1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, ang, 0); m.position.set((x1 + x2) / 2, .4, (z1 + z2) / 2); m.renderOrder = -6; scene.add(m);
  const L = Math.hypot(x2 - x1, z2 - z1); roadTags.push({ m, ang, dx: (x2 - x1) / L, dz: (z2 - z1) / L, flip: false });
}
const _cr = new THREE.Vector3();
function orientRoadTags() { _cr.setFromMatrixColumn(camera.matrixWorld, 0);   // chữ trên đường luôn xuôi chiều đọc khi xoay sa bàn
  for (const t of roadTags) { const f = t.dx * _cr.x + t.dz * _cr.z < 0; if (f !== t.flip) { t.flip = f; t.m.rotation.y = t.ang + (f ? Math.PI : 0) } } }
for (const [t, a, b, h] of [['Đường Bích Châu 24m', [318, 836], [492, 689], 9], ['Đường Bích Châu 24m', [830, 396], [1025, 268], 10], ['Đường Phù Sa 36m', [632, 700], [692, 858], 13],
  ['Đường Vành đai 3.5', [130, 962], [560, 966], 22], ['Đường Vành đai 3.5', [880, 972], [1310, 978], 22]]) groundText(t, a, b, h, true);
for (const [t, a, b, h] of [['Hồ Hoa Tiên', [512, 727], [635, 727], 15]]) groundText(t, a, b, h, false);

// ---------- thiên nga bơi trên hồ Hoa Tiên: 8 trắng + 2 đen ----------
const swans = [];
{ const LAKE = [[[585.4,651.6],[582.1,652.1],[578.4,656.7],[579.8,658.6],[578.4,665.5],[563.6,672.4],[556.7,679.9],[553.0,680.3],[536.3,689.6],[534.4,692.4],[529.8,693.3],[528.0,709.0],[521.9,716.9],[522.9,726.6],[520.1,729.4],[512.2,730.8],[507.6,728.5],[492.8,727.6],[487.2,734.5],[475.2,743.3],[468.2,753.5],[463.6,754.0],[462.2,758.6],[454.3,764.1],[453.9,766.5],[442.7,775.7],[421.0,798.9],[403.4,809.5],[403.4,812.8],[412.6,811.8],[415.0,814.2],[415.0,820.2],[417.3,824.3],[422.8,829.0],[426.1,835.5],[434.4,835.9],[438.6,841.0],[438.1,848.9],[432.6,852.6],[426.5,852.6],[422.4,865.6],[417.7,869.7],[421.4,873.4],[421.0,882.7],[417.3,885.9],[411.2,886.4],[414.5,895.2],[418.2,899.4],[423.8,899.8],[439.5,894.3],[436.7,888.3],[436.7,877.6],[433.5,875.3],[433.5,868.8],[438.1,864.6],[441.8,854.0],[443.2,820.6],[447.8,806.3],[459.9,792.9],[482.1,780.8],[485.8,775.7],[490.4,775.7],[523.3,761.4],[559.0,757.7],[578.4,759.5],[581.7,762.8],[590.0,764.6],[589.1,756.3],[593.7,751.6],[601.6,751.6],[605.8,755.3],[606.7,760.9],[608.1,760.9],[609.0,750.7],[612.7,747.9],[613.2,745.2],[605.8,737.7],[605.8,731.7],[603.0,729.4],[602.5,724.3],[597.0,719.2],[591.9,710.0],[590.5,691.0],[592.8,672.4]],[[493.2,749.3],[497.4,754.4],[497.4,761.4],[493.7,765.5],[482.1,769.2],[472.8,761.4],[473.8,754.0],[480.7,754.0],[484.0,749.3]],[[558.5,701.2],[567.3,700.7],[571.9,703.9],[572.4,713.7],[570.1,716.0],[560.8,716.9],[556.2,713.7],[555.3,704.9]]].map(r => r.map(PX));   // mặt nước xanh của hồ (kể cả nhánh dài phía Gallery), có lỗ là đảo
  let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9; for (const [x, z] of LAKE[0]) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); bz0 = Math.min(bz0, z); bz1 = Math.max(bz1, z) }
  const inLake = (x, z) => { let c = false; for (const R of LAKE) for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [xi, zi] = R[i], [xj, zj] = R[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c } return c };
  const mk = black => {
    const g = new THREE.Group(), M = c => new THREE.MeshLambertMaterial({ color: c }), body = M(black ? 0x17181b : 0xfbfaf6), beakC = M(black ? 0xc81e2a : 0xf08a24), dark = M(0x111111);
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), body); b.scale.set(2.1, .85, 1.05); b.position.y = .55; g.add(b);
    for (const sd of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), body); w.scale.set(1.6, .55, .55); w.position.set(-.35, 1.05, .55 * sd); w.rotation.set(-.25 * sd, 0, .22); g.add(w) }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.1, 10), body); tail.rotation.z = Math.PI / 2 + .6; tail.position.set(-2.15, 1.05, 0); g.add(tail);
    const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(1.5, .8, 0), new THREE.Vector3(2.05, 1.7, 0), new THREE.Vector3(1.75, 2.8, 0), new THREE.Vector3(2.15, 3.35, 0)]), 16, .22, 8), body); g.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.36, 12, 10), body); head.scale.set(1.35, 1, 1); head.position.set(2.35, 3.38, 0); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(.13, .7, 8), beakC); beak.rotation.z = -Math.PI / 2 - .25; beak.position.set(2.95, 3.25, 0); g.add(beak);
    if (!black) { const k = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), dark); k.position.set(2.62, 3.36, 0); g.add(k) }
    const rip = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.1, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .22, depthWrite: false }));
    rip.rotation.x = -Math.PI / 2; rip.scale.set(1.25, .8, 1); rip.position.y = .05; g.add(rip);
    g.scale.setScalar(1.15); return g };
  for (let i = 0; i < 10; i++) {
    let x, z, n = 0; do { x = bx0 + Math.random() * (bx1 - bx0); z = bz0 + Math.random() * (bz1 - bz0) } while (!inLake(x, z) && ++n < 2000);
    const m = mk(i >= 8); m.position.set(x, .3, z); scene.add(m);
    swans.push({ m, x, z, h: Math.random() * 6.28, v: 1.6 + Math.random() * 1.2, w: 0, ph: Math.random() * 6.28 });
  }
  let last = performance.now();
  window.__swim = () => { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
    for (const S of swans) {
      S.w += (Math.random() - .5) * 1.6 * dt; S.w *= .985; let turn = S.w;
      const ahead = a => inLake(S.x + Math.cos(S.h + a) * 7, S.z + Math.sin(S.h + a) * 7);
      if (!ahead(0)) { S.side = S.side || (ahead(.6) ? 1 : ahead(-.6) ? -1 : (Math.random() < .5 ? 1 : -1)); turn += S.side * 1.6 } else S.side = 0;
      for (const O of swans) if (O !== S) { const dx = S.x - O.x, dz = S.z - O.z, dd = Math.hypot(dx, dz); if (dd < 7) { let d = Math.atan2(dz, dx) - S.h; d = Math.atan2(Math.sin(d), Math.cos(d)); turn += Math.sign(d) * .6 } }
      S.h += turn * dt; const nx = S.x + Math.cos(S.h) * S.v * dt, nz = S.z + Math.sin(S.h) * S.v * dt;
      if (inLake(nx, nz)) { S.x = nx; S.z = nz } else S.h += 2.2 * dt;
      S.m.position.set(S.x, .3 + Math.sin(t * 1.6 + S.ph) * .07, S.z); S.m.rotation.set(Math.sin(t * 1.3 + S.ph) * .04, -S.h, 0);
    } };
}
// tiện ích đánh số theo mặt bằng CĐT
const TI = [[23, 'Alluvia Gallery', 'Nhà trưng bày sản phẩm, sảnh đón, cà phê, khu trẻ em', [325, 870]], [35, 'Alluvia Onsen Center', 'Quần thể tắm khoáng nóng: khu tắm nam/nữ/gia đình, vườn Zen, nhà trà', [566, 820]],
  [33, 'Clubhouse', 'Bể bơi, gym, sinh hoạt cộng đồng cư dân', [695, 276]], [34, 'Trường học liên cấp', 'Trường liên cấp nội khu', [158, 822]], [34, 'Trường học liên cấp', 'Trường liên cấp nội khu', [997, 843]],
  [36, 'Tổ hợp thể thao', 'Sân thể thao ngoài trời', [790, 884]]];
for (const [n, t, d, p] of TI) { const [x, z] = PX(p), el = addLabel('ti', '', x, 14, z, 300, 1500); el.innerHTML = `<b>${n}</b><span>${t}</span>`; el.title = t + ' — ' + d; if (/Clubhouse/.test(t)) { el.style.cursor = 'pointer'; el.querySelector('span').innerHTML += ' · ảnh ▸'; el.onclick = e => { e.stopPropagation(); openGal('club') } } }


// ---------- album tiện ích / mẫu nhà: bến du thuyền, clubhouse, biệt thự đảo BT300 ----------
let GAL = null;
async function openGal(k) {
  if (!GAL) GAL = await fetch('gal/gal.json?v=6').then(r => r.json()).catch(() => ({})); const g = GAL[k]; if (!g) return;
  let el = $('gal'); if (!el) { el = document.createElement('div'); el.id = 'gal'; document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target === el || e.target.closest('.x')) el.classList.remove('show'); const t = e.target.closest('[data-i]'); if (t) show(+t.dataset.i); const r = e.target.closest('[data-g]'); if (r) openGal(r.dataset.g) });
    addEventListener('keydown', e => { if (!el.classList.contains('show')) return; if (e.key === 'Escape') el.classList.remove('show'); if (e.key === 'ArrowRight') show(el._i + 1); if (e.key === 'ArrowLeft') show(el._i - 1) }) }
  const show = i => { const n = el._g.img.length; i = (i + n) % n; el._i = i; el.querySelector('.big img').src = 'gal/' + el._g.img[i]; el.querySelector('.big span').textContent = (i + 1) + ' / ' + n;
    el.querySelectorAll('.th img').forEach((t, j) => t.classList.toggle('on', j === i)) };
  el._g = g;
  el.innerHTML = `<div class="box"><button class="x" aria-label="Đóng">×</button><div class="big"><img alt="${g.t}"><button class="pv" data-i="-1">‹</button><button class="nx" data-i="1">›</button><span></span></div>
   <div class="side"><b>${g.t}</b><dl>${g.info.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><small>${g.note || ''}</small>${(g.rel || []).map(([k, t]) => `<button class="rel" data-g="${k}">${t}</button>`).join('')}
   <div class="th">${g.img.map((u, j) => `<img loading="lazy" src="gal/${u.replace('.jpg', '-s.jpg')}" data-i="${j}" alt="">`).join('')}</div></div></div>`;
  el.querySelector('.pv').dataset.i = ''; el.querySelector('.nx').dataset.i = '';
  el.querySelector('.pv').onclick = e => { e.stopPropagation(); show(el._i - 1) }; el.querySelector('.nx').onclick = e => { e.stopPropagation(); show(el._i + 1) };
  el.classList.add('show'); show(0); window.__track && window.__track('album', { k });
}
window.openGal = openGal;
function centerMark(name, x, z, dist, cls = '', sub = '', st = 'Đang mở bán', zk = null, minD = 0, maxD = 1700) {
  const el = addLabel('zone ctr' + cls, '', x, 30, z, minD, maxD); el.title = 'Bấm để xem 3D xoay quanh ' + name;
  el.innerHTML = `<i>${st}</i><b>${name}</b><span>${sub ? sub + ' · ' : ''}<u>Xem 3D ⟳</u></span>`;
  const gk = /Bến du thuyền/.test(name) ? 'ben' : zk === 'TK4' ? 'onsen' : null;
  if (gk) el.querySelector('span').insertAdjacentHTML('beforeend', ' · <u class="al">Xem ảnh ▸</u>');
  el.onclick = e => { e.stopPropagation(); if (gk && e.target.closest('.al')) { openGal(gk); return } if (cls.includes('alm') && MODE !== 'alumi') { location.href = '/du-an/Alumi/'; return } setFocus(zk); orbitAt(x, z, dist); if (cls.includes('alm')) openBH(); if (gk) openGal(gk) };
}
for (const [i, [t, x, z]] of (data.meta.zones || []).entries()) {
  const zk = ['TK1', 'TK2', 'TK4', 'TK5'][i], zl = lots.filter(l => l.zone === zk); let d = 420;
  if (zl.length) { const [x0, x1, z0, z1] = bbox(zl); d = Math.max(260, Math.hypot(x1 - x0, z1 - z0) * .95) }
  const nAv = zl.filter(l => l.av).length;
  centerMark(t, X(x), Z(z), d, '', zl.length + ' lô' + (nAv ? ' · ' + nAv + ' còn hàng' : ''), 'Đang mở bán', zk);
}
if (towers.length) { let ax = 0, az = 0; towers.forEach(t => { ax += X(t.x); az += Z(t.z) }); const nA = towers.reduce((s, t) => s + (t.n || 0), 0);
  centerMark('Căn hộ Alumi', ax / towers.length, az / towers.length, 560, ' alm', '7 tòa · 39 tầng' + (nA ? ' · ' + nA + ' căn còn' : '')) }
for (const r of ROADS) if (!r.dup && !/nối dài|cổng chào|khu dân cư|nhánh|phía nam/.test(r.name)) addLabel('road', r.name, X(r.at[0]), 4, Z(r.at[1]), 0, r.w >= 30 ? 1600 : 650);
for (const [t, x, z] of data.meta.rzones || []) { const [a, b] = t.split(' · '); centerMark(a, X(x), Z(z), 1100, ' tv', b || '', 'Chưa mở bán', null, 0, 9000) }
window.__marina && centerMark('Bến du thuyền', window.__marina[0], window.__marina[1], 520, ' tv', 'Bến du thuyền thượng lưu bên sông Hồng', 'Tiện ích ven sông', null, 0, 9000);
centerMark('Alluvia Onsen', 0, 0, 1000, '', '50ha · 719 căn thấp tầng + 7 tòa Alumi', 'Đang mở bán', null, 1700, 9000);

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
function flyTo(tx, tz, dist, pol = .9, az = .35, ty = 0) {
  if (FLAT) { pol = FP; az = 0; dist *= KF() }
  const t0 = performance.now(), fromT = controls.target.clone(), fromP = camera.position.clone();
  const to = new THREE.Vector3(tx, ty, tz);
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
const zoneView = z => boxView(lots.filter(l => (Array.isArray(z) ? z : [z]).includes(l.zone)), 1.05, 0);
const exactView = p => () => boxView(lots.filter(l => l.pre === p), 1.2, 240);
const ZORD = ['TK1', 'TK2', 'TK4', 'TK5'];
const VIEWS = {
  'toan-canh': () => { const c = data.meta.grounds[0].corners, gx = (c[0][0] + c[2][0]) / 2 - W / 2, gz = (c[0][1] + c[2][1]) / 2 - H / 2, gw = (c[2][0] - c[0][0]) * .95, gh = (c[2][1] - c[0][1]) * .95; if (FLAT) { const t = Math.tan(camera.fov * Math.PI / 360); flyTo(gx, gz, Math.max(gh * 1.02, gw * 1.02 / camera.aspect) / (2 * t) / KF()) } else flyTo(gx, gz, Math.hypot(gw, gh) * .75, .85) },
  'onsen': () => { if (FLAT) { const t = Math.tan(camera.fov * Math.PI / 360); flyTo(0, 0, Math.max(H * 1.02, W * 1.02 / camera.aspect) / (2 * t) / KF()) } else flyTo(0, 0, Math.hypot(W, H) * .75, .85) },
  'mo-ban': () => zoneView(ZORD)
};
for (const z of ZORD) VIEWS['z-' + z] = () => zoneView(z);
VIEWS.thucte = () => openGal('thucte');
// thanh lọc căn Alumi: Mã căn, Khoảng tầng, Loại căn, Tài chính, Hướng ban công (assets/loc-can.js)
if (MODE === 'alumi' && window.LocCan) {
  const HG = { 'tây-bắc': 'Tây Bắc', 'bắc-tây': 'Tây Bắc', 'bắc-đông': 'Đông Bắc', 'đông-bắc': 'Đông Bắc', 'đông-nam': 'Đông Nam', 'nam-đông': 'Đông Nam', 'nam-tây': 'Tây Nam', 'tây-nam': 'Tây Nam' };
  // màn rộng: thanh lọc dời lên hàng nút "Tổng quan dự án · Tìm căn · Mặt bằng", nằm sát bên trái cụm nút đó cho gọn (anh Hiếu yêu cầu 19/12/2026);
  // hàng đó không đủ chỗ thì nằm ngay dưới cụm nút trên cùng, né nút Toàn màn hình; màn hẹp: nút "Lọc căn" như các sa bàn khác
  const san = $('sanKhau'), hd = document.querySelector('header.top'); let kh = san;
  if (san && hd && san.clientWidth >= 800) { kh = document.createElement('div'); kh.id = 'lcDai'; san.appendChild(kh);
    const datDai = () => { const K = san.getBoundingClientRect(), cb = $('chips').getBoundingClientRect().bottom;
      const tl = [...hd.querySelectorAll('.tools > *')].map(e => e.getBoundingClientRect()).filter(q => q.width && q.top > cb - 4);
      if (tl.length) { const x0 = Math.min(...tl.map(q => q.left)), y0 = Math.min(...tl.map(q => q.top)), y1 = Math.max(...tl.map(q => q.bottom)), r = Math.round(K.right - x0 + 8);
        if (K.width - r - 10 >= 600) { const top = Math.round((y0 + y1) / 2 - 22 - K.top); kh.style.cssText = `position:absolute;left:10px;right:${r}px;top:${top - 10}px;height:64px;z-index:8;pointer-events:none`; return } }
      const top = Math.round(hd.getBoundingClientRect().bottom - K.top + 6), tm = $('tmh'); let r = 10;
      if (tm) { const q = tm.getBoundingClientRect(); if (q.width && q.top - K.top < top + 54 && q.bottom - K.top > top) r = Math.round(K.right - q.left + 8) }
      kh.style.cssText = `position:absolute;left:10px;right:${r}px;top:${top - 10}px;height:64px;z-index:8;pointer-events:none` };
    window.__datDai = datDai; datDai(); addEventListener('resize', () => setTimeout(datDai, 60)); setTimeout(datDai, 800); setTimeout(datDai, 2500) }
  window.__lcAlumi = LocCan.tao({ khung: kh, can: () => LocCan.tuQuy(ALM, (ma, q) => ({ ten: ma.replace('.', '-'), tang: q.tang, loai: q.loai, dt: q.dt ? parseFloat(String(q.dt).replace(',', '.')) : null, huong: q.huong ? HG[q.huong.toLowerCase()] || q.huong : '' })),
    chon: ma => { const q = ALM_AV[ma]; if (!q) return; const T = towers.find(t => t.toa === q.toa); select(null); $('card').classList.remove('show'); T && flyTo(X(T.x), Z(T.z), 420, .9, controls.getAzimuthalAngle()); bhSelN = ma.split('.')[1]; openBH(q.toa, q.tang).then(() => { bhSelN = ma.split('.')[1]; bhMot(); bhRender() }); window.__track && window.__track('xem_can', { ma }) },
    loc: t => { LCtap = t; if ($('bh') && $('bh').classList.contains('show')) bhRender(); window.__veTang && window.__veTang(); window.__dongBoCat && window.__dongBoCat() } });
}
// thanh chọn tầng dọc bên trái sa bàn (anh Hiếu yêu cầu 19/12/2026): chọn tòa, bấm tầng là bay tới tòa và mở mặt bằng tầng đó; số nhỏ là căn còn hàng (hoặc căn khớp lọc)
if (MODE === 'alumi') {
  const san = $('sanKhau'), TT = ['A1', 'A2', 'A3', 'A4'].filter(t => towers.some(x => x.toa === t));
  const st = document.createElement('style'); st.textContent = `#ctg{position:absolute;left:10px;z-index:7;width:70px;display:flex;flex-direction:column;background:rgba(255,255,255,.96);border-radius:12px;box-shadow:0 4px 16px rgba(0,0,0,.22);font:600 13px/1.2 "Be Vietnam Pro",system-ui,sans-serif;color:#1d2023;overflow:hidden;touch-action:pan-y}
#ctg[hidden]{display:none}#ctg>b{display:block;text-align:center;font-size:12px;font-weight:700;padding:7px 2px 5px;color:#5c6166}
#ctg .tt{display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:0 5px 6px;border-bottom:1px solid #e2e4e6}#ctg .tt button{min-height:30px;border:1px solid #c9ccd0;border-radius:7px;background:#fff;font:700 12.5px/1 inherit;padding:0;cursor:pointer}#ctg .tt button.on{background:#d0121a;border-color:#d0121a;color:#fff}
#ctg .ds{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:4px 5px 6px;display:flex;flex-direction:column;gap:3px;scrollbar-width:thin}
#ctg .ds button{position:relative;min-height:34px;border:0;border-radius:7px;background:#f1f2f3;font:700 14.5px/1 inherit;cursor:pointer;padding:0 0 0 8px;text-align:left;display:flex;align-items:center;justify-content:space-between;flex:none}
#ctg .ds button em{font-style:normal;font-size:11px;font-weight:700;min-width:18px;height:18px;line-height:18px;border-radius:9px;background:#18a058;color:#fff;text-align:center;padding:0 4px;margin-right:5px}
#ctg .ds button.het{color:#9a9fa4;background:#f7f7f8}#ctg .ds button.het em{display:none}#ctg .ds button.lk em{background:#d0121a}
#ctg .ds button.on{background:#2f3439;color:#fff}#ctg .ds button.on em{background:#fff;color:#18a058}#ctg .ds button:focus-visible,#ctg .tt button:focus-visible{outline:3px solid #1d2023;outline-offset:1px}
#ctg .ds .ca{background:#1d2023;color:#fff;font-size:12px;justify-content:center;padding:0}
#bh.gon{display:none!important}
#bh.mot{top:auto;bottom:70px;right:12px;width:min(340px,calc(100vw - 24px));height:auto;max-height:46%}#bh.mot header{position:absolute;right:0;top:0;padding:8px;z-index:4}#bh.mot header>div,#bh.mot .hb .lon,#bh.mot nav,#bh.mot #bhB>*:not(.bhd){display:none!important}#bh.mot #bhB{padding:8px 10px}#bh.mot .hb .x{background:#e2e4e6!important;color:#1d2023!important}#bh.mot .bhd{margin:0;padding-right:44px}
@media(max-width:700px){#ctg{left:6px!important;width:46px!important;border-radius:9px!important}#ctg>b{font-size:9.5px!important;padding:4px 1px!important}#ctg .tt{grid-template-columns:1fr 1fr;gap:2px;padding:0 2px 3px}#ctg .tt button{min-height:26px;font-size:10.5px;border-radius:5px}#ctg .ds{padding:2px;gap:2px}#ctg .ds button{min-height:30px;font-size:12px;padding:0 1px 0 3px}#ctg .ds button em{min-width:14px;height:14px;line-height:14px;font-size:9px;padding:0 2px;margin:0}#ctg .ds .ca{font-size:10.5px;padding:0}#bh.mot{left:auto;right:6px;bottom:52px;border-radius:14px;width:min(290px,calc(100vw - 66px))}}`;
  document.head.appendChild(st);
  const C = document.createElement('div'); C.id = 'ctg'; C.setAttribute('role', 'navigation'); C.setAttribute('aria-label', 'Chọn tầng'); san.appendChild(C);
  let toa = TT[0] || 'A1';
  const dsTang = () => { const g = bhToa; bhToa = toa; const F = bhFloors(); bhToa = g; return F };
  const dem = f => Object.keys(ALM_AV).filter(c => c.startsWith(`${toa}-${f}.`) && (!LCtap || LCtap.has(c))).length;
  const ve = () => { const on = $('bh') && $('bh').classList.contains('show') && bhToa === toa ? bhTang : null, F = dsTang().slice().reverse();
    C.innerHTML = `<b>Chọn tầng</b><div class="tt">${TT.map(t => `<button type="button" data-ct="${t}" class="${t === toa ? 'on' : ''}" aria-pressed="${t === toa}" title="Alumi ${t.slice(1)}">${t}</button>`).join('')}</div><div class="ds">${on ? '<button type="button" class="ca" data-ca="1">Cả tòa</button>' : ''}${F.map(f => { const k = dem(f); return `<button type="button" data-cf="${f}" class="${f === on ? 'on' : ''}${k ? (LCtap ? ' lk' : '') : ' het'}" aria-label="Tầng ${f}, ${k} căn ${LCtap ? 'khớp lọc' : 'còn hàng'}">${f}${k ? `<em>${k}</em>` : ''}</button>` }).join('')}</div>`;
    const o = C.querySelector('.ds .on'); o && o.scrollIntoView({ block: 'nearest' }) };
  const dat = () => { const K = san.getBoundingClientRect(); C.hidden = false; if (K.width < 700) { const g = document.querySelector('.gd-t'), q = g && g.getBoundingClientRect(), t = (q && q.height ? q.bottom : K.top + 80) - K.top + 6; C.style.top = Math.round(t) + 'px'; C.style.maxHeight = Math.max(180, Math.min(440, Math.round(K.height - t - 44))) + 'px'; return }
    const d = $('lcDai'), hd = document.querySelector('header.top'), lc = d && d.querySelector('.lc'); let top = (lc && lc.getBoundingClientRect().height ? lc.getBoundingClientRect().bottom : hd ? hd.getBoundingClientRect().bottom : K.top + 60) - K.top + 10;
    const bt = $('bcThanh'), q = bt && bt.getBoundingClientRect(); let bot = q && q.height && q.top > K.top + top && q.top < K.bottom ? K.bottom - q.top + 10 : 14;
    C.style.top = Math.round(top) + 'px'; C.style.maxHeight = Math.max(200, Math.round(K.height - top - bot)) + 'px' };
  C.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ct) { toa = b.dataset.ct; ve(); const T = towers.find(t => t.toa === toa); T && flyTo(X(T.x), Z(T.z), 420, .9, controls.getAzimuthalAngle()); if ($('bh') && $('bh').classList.contains('show')) { bhToa = toa; if (bhTang && !bhFloors().includes(bhTang)) bhTang = null; bhSel = null; bhSelN = null; $('bh').querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x.dataset.t === toa)); bhRender() } return }
    if (b.dataset.ca) { bhTang = null; bhSel = null; bhSelN = null; $('bh').classList.remove('mot'); $('bh').classList.add('gon'); bhRender(); const T = towers.find(t => t.toa === toa); T && flyTo(X(T.x), Z(T.z), 420, .9, controls.getAzimuthalAngle()); return }
    const f = b.dataset.cf; if (!f) return; const T = towers.find(t => t.toa === toa); select(null); $('card').classList.remove('show');
    T && flyTo(X(T.x), Z(T.z), 420, .9, controls.getAzimuthalAngle()); bhSelN = null;
    openBH(toa, f).then(() => { theoBh(); $('bh').querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x.dataset.t === toa)); bhTangScroll(); ve() });
    window.__track && window.__track('xem_tang', { toa, tang: f, tu: 'thanh-trai' }) });
  ['pointerdown', 'mousedown', 'touchstart', 'touchmove', 'wheel', 'dblclick'].forEach(t => C.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  const r0 = bhRender; bhRender = (...a) => { const x = r0(...a); if (bhToa && TT.includes(bhToa) && bhToa !== toa) toa = bhToa; ve(); return x };
  let moBh = null; const theoBh = () => { const b = $('bh'); if (!b || moBh) return; moBh = new MutationObserver(() => ve()); moBh.observe(b, { attributes: true, attributeFilter: ['class'] }) };
  window.__veTang = ve; ve(); dat(); new ResizeObserver(() => setTimeout(dat, 60)).observe(san); [400, 1200, 3000].forEach(t => setTimeout(() => { theoBh(); ve(); dat() }, t));
}
// tòa trên sa bàn luôn cắt đúng tầng đang xem trong bảng hàng (thanh chọn tầng trái, dãy tầng trong bảng, bấm căn trên mặt cắt); đóng bảng hay chọn "Tất cả" thì tòa trở lại nguyên
{ const r1 = bhRender; let k0 = '', mo0 = false;
  const dongBo = () => { const b = $('bh'), on = !!(b && b.classList.contains('show') && bhToa && bhTang), k = on ? bhToa + '|' + bhTang : ''; catTang(on ? bhToa : null, on ? bhTang : null, k !== k0); k0 = k };
  bhRender = (...a) => { const x = r1(...a); dongBo(); return x };
  window.__dongBoCat = dongBo; setInterval(() => { const b = $('bh'), m = !!(b && b.classList.contains('show')); if (m !== mo0) { mo0 = m; dongBo() } }, 400) }
VIEWS.tang = () => { VIEWS.alumi(false); bhSelN = null; openBH(null, bhTang || bhFloors().slice().sort((a, b) => Object.keys(ALM_AV).filter(c => c.startsWith(`${bhToa || 'A1'}-${b}.`)).length - Object.keys(ALM_AV).filter(c => c.startsWith(`${bhToa || 'A1'}-${a}.`)).length)[0]).then(bhTangScroll) };
VIEWS.alumi = (mo = true) => { let ax = 0, az = 0; towers.forEach(t => { ax += X(t.x); az += Z(t.z) }); orbitAt(ax / towers.length, az / towers.length, innerWidth < 700 ? 1000 : 560); if (mo) openBH() };
if (MODE !== 'alumi') VIEWS.alumi = VIEWS.tang = () => { location.href = '/du-an/Alumi/' };   // trang Alluvia: bấm Alumi mở thẳng trang riêng
{ const ps = [...new Set(lots.map(l => l.pre))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  ps.forEach(p => VIEWS['d-' + p] = exactView(p));
  const RZ = data.meta.rzones || [];
  RZ.forEach(([n, x, z], i) => { VIEWS['r-' + i] = () => flyTo(X(x), Z(z), 900, .85) });
  $('chips').innerHTML = (MODE === 'alumi' ? '<button data-v="alumi" class="on">📋 Bảng hàng Alumi</button><button data-v="tang">🏢 Chọn tầng</button><button data-v="toan-canh">Toàn dự án Alluvia</button><button data-v="onsen">Phân khu Onsen</button>'
      : `<button data-v="toan-canh">Toàn dự án</button><button data-v="onsen" class="on">Phân khu Onsen</button><button data-v="mo-ban">Đang mở bán</button>` + (towers.length ? '<button data-v="alumi">Căn hộ Alumi</button><button data-v="tang">🏢 Alumi · chọn tầng</button>' : '') + '<button data-v="thucte">📷 Ảnh thực tế</button>')
    + ZORD.map(z => `<button data-v="z-${z}">${ZNAME[z]}</button>`).join('')
    + RZ.map(([n], i) => `<button class="soon" data-v="r-${i}" title="Phân khu ${n}">${n.split(" · ")[0]}<small>chưa mở bán</small></button>`).join('')
    + `<select id="daySel" aria-label="Chọn dãy"><option value="">Chọn dãy…</option>${ps.map(p => `<option>${p}</option>`).join('')}</select>`;
  $('daySel').onchange = e => { const p = e.target.value; if (p) { setFocus((lots.find(l => l.pre === p) || {}).zone || null); VIEWS['d-' + p]() } };
}
$('chips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#chips button').forEach(x => x.classList.toggle('on', x === b));
  window.__track && window.__track('xem_khu', { view: b.dataset.v });
  const v = b.dataset.v; setFocus(v.startsWith('z-') ? v.slice(2) : v.startsWith('d-') ? (lots.find(l => l.pre === v.slice(2)) || {}).zone || null : null);
  VIEWS[v]?.();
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
  const tn = TYPE[L.t].name, lo = q?.loai && q.loai.toLowerCase() !== tn.toLowerCase() ? q.loai + ' · ' + tn : tn;
  const rows = [['Dự án', duAn(L.zone)], ['Phân khu', ZNAME[L.zone] || L.zone], ['Dãy', L.pre], ['Loại hình', lo]];
  { const A = ARCH[L.t] || ARCH.Y, m = arch(L.zone, L.t, L.code).m; rows.push(['Kiến trúc', `Tân cổ điển · mẫu ${m === 'DAO' ? 'biệt thự đảo' : m === 'DL3' ? 'DL4 (3 tầng)' : m === 'SH' ? 'SH-A / SHG-A' : m === 'LK' ? 'LK / LKG' : m} · ${A.fl} tầng <small style="color:var(--mut);font-weight:400">(theo tài liệu CĐT)</small>`]) }
  if (q?.quy) rows.push(['Quỹ', q.quy]);
  if (q?.dt || L.dt) rows.push(['DT đất', (q?.dt || L.dt) + ' m²']); else rows.push(['DT đất (ước tính)', '≈ ' + fmtArea(L.area)]);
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
  $('cc').hidden = false;
  mauNha(L);
  extras(L, q);
  $('card').classList.add('show');
  if (fly) flyTo(L.cx, L.cz, 260, .9, controls.getAzimuthalAngle());
}
$('cardX').onclick = () => select(null);

// ---------- ảnh kiến trúc mặt tiền theo mẫu nhà CĐT ----------
const MAU = {   // m → [ảnh phối cảnh, ảnh thứ 2, ghi chú] — ảnh từ tài liệu dự án của CĐT
  'SH': ['SH-A', 'SHG-A', 'Liền kề thương mại mẫu SH-A · căn góc mẫu SHG-A · 5 tầng'],
  'LK': ['LK-A', 'LKG', 'Nhà ở liền kề mẫu LK · căn góc mẫu LKG · 5 tầng'],
  'SL4': ['SL4', 'PCKT1', 'Song lập thương mại mẫu SL4'],
  'SL1': ['SL1', 'PCKT1', 'Biệt thự song lập mẫu SL1'],
  'DL4S': ['DL4S', 'PCKT2', 'Đơn lập thương mại mẫu DL4S*'],
  'DL4': ['DL4', 'PCKT2', 'Biệt thự đơn lập mẫu DL4'],
  'DL3': ['DL4', 'PCKT2', 'Đơn lập 3 tầng · cùng ngôn ngữ kiến trúc mẫu DL4'],
  'DAO': ['OV', 'OV-2', 'Biệt thự đảo tiểu khu 4 (Onsen Villas) · 99 căn ven hồ']
};
function mauNha(L) {
  const m = arch(L.zone, L.t, L.code).m, M = MAU[m], el = $('mn');
  if (!M) { el.hidden = true; return }
  el.hidden = false;
  $('mnT').textContent = 'Kiến trúc mặt ngoài · ' + TYPE[L.t].name;
  $('mnImg').src = 'mau-nha/' + M[0] + '.jpg'; $('mnImg').alt = 'Phối cảnh ' + TYPE[L.t].name;
  $('mnA').href = 'mau-nha/' + M[0] + '.jpg';
  $('mnMd').hidden = !M[1]; if (M[1]) { $('mnMd').src = 'mau-nha/' + M[1] + '.jpg'; $('mnB').href = 'mau-nha/' + M[1] + '.jpg'; $('mnMd').classList.remove('md') } $('mnB').hidden = !M[1];
  $('mnNote').textContent = M[2] + ' · ảnh phối cảnh của CĐT';
}

// ---------- phiếu tính giá + ảnh chỉ căn ----------
let curL = null, curQ = null, ptgKey = 'tttd';
function extras(L, q) {
  curL = L; curQ = q;
  $('ptg').hidden = true;
  const img = chiCan(L); $('ccImg').src = img.toDataURL('image/jpeg', .9);
  const links = (q?.anh || []).map((u, i) => `<a href="${u}" target="_blank" rel="noopener">Ảnh căn ${q.anh.length > 1 ? i + 1 : ''} ›</a>`).join(' ');
  $('ccLinks').innerHTML = links;
}

async function save(cn, name) {
  const blob = await new Promise(r => cn.toBlob(r, 'image/png'));
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [file], title: name }); return } catch (_) {} }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

$('ccDl').onclick = () => { save(chiCan(curL, 1600), `Chi-can-${curL.code}.png`); window.__track && window.__track('tai_chi_can', { code: curL.code }) };
$('ccImg').onclick = () => $('ccDl').click();
// ảnh chỉ căn: cắt mặt bằng quanh căn, khoanh đỏ căn và ghi mã
function chiCan(L, size = 900) {
  const R = 80, Hh = Math.round(size * .75), cn = document.createElement('canvas'); cn.width = size; cn.height = Hh; const g = cn.getContext('2d');
  let mx = 0, mz = 0; L.poly.forEach(([x, z]) => { mx += x; mz += z }); mx /= L.poly.length; mz /= L.poly.length;
  const s = size / (R * 2), P = ([x, z]) => [(x - mx) * s + size / 2, (z - mz) * s + Hh / 2];
  g.fillStyle = '#eef2ea'; g.fillRect(0, 0, size, Hh);
  const near = lots.filter(o => Math.abs(o.poly[0][0] - mx) < R * 1.6 && Math.abs(o.poly[0][1] - mz) < R * 1.3);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const o of near) {
    g.beginPath(); o.poly.forEach((p, i) => { const [x, y] = P(p); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.closePath();
    g.fillStyle = o === L ? 'rgba(227,27,35,.85)' : '#' + new THREE.Color(TYPE[o.t].roof).getHexString(); g.fill();
    g.lineWidth = 1.2; g.strokeStyle = 'rgba(60,50,40,.55)'; g.stroke();
    if (o !== L) { let cx = 0, cy = 0; o.poly.forEach(p => { const [x, y] = P(p); cx += x; cy += y }); cx /= o.poly.length; cy /= o.poly.length;
      const fz = Math.max(8, Math.min(13, Math.sqrt(o.area) * s * .22)); g.font = `600 ${fz}px "Be Vietnam Pro",Arial,sans-serif`; g.fillStyle = 'rgba(30,30,34,.75)'; g.fillText(o.code.split('-')[1] || o.code, cx, cy) }
  }
  g.lineWidth = size / 160; g.strokeStyle = '#e31b23'; g.beginPath(); L.poly.forEach((p, i) => { const [x, y] = P(p); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.closePath(); g.stroke();
  const [cx, cy] = P([mx, mz]), fs = Math.round(size / 22);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = `800 ${fs}px "Be Vietnam Pro",Arial,sans-serif`; const tw = g.measureText(L.code).width;
  const bx = Math.min(size - tw - 40, Math.max(10, cx - tw / 2 - 14)), by = Math.max(10, cy - fs * 2.8);
  g.fillStyle = '#e31b23'; g.beginPath(); g.roundRect(bx, by, tw + 28, fs * 1.5, 10); g.fill();
  g.beginPath(); g.moveTo(cx - 10, by + fs * 1.5); g.lineTo(cx + 10, by + fs * 1.5); g.lineTo(cx, cy - 4); g.fill();
  g.fillStyle = '#fff'; g.fillText(L.code, bx + 14, by + fs * 1.1);
  g.fillStyle = 'rgba(28,29,33,.78)'; g.fillRect(0, Hh - fs * 1.3, size, fs * 1.3);
  g.fillStyle = '#fff'; g.font = `600 ${Math.round(fs * .55)}px "Be Vietnam Pro",Arial,sans-serif`;
  g.fillText(`Alluvia City · Phân khu Onsen · ${ZNAME[L.zone] || L.zone} · Dãy ${L.pre} · ${TYPE[L.t].name}${L.dt ? ' · ' + L.dt + ' m²' : ''}`, 16, Hh - fs * .45);
  return cn;
}

// ---------- picking ----------
const ray = new THREE.Raycaster(), mp = new THREE.Vector2(); let down = null;
function canMai(h) {   // căn đang chỉ trên mặt bằng áp mái
  const pk = h.object.userData.mai, P = pk && MB0[pk]; if (!P || !h.uv) return null; const x = h.uv.x, y = 1 - h.uv.y;
  for (const [n, u] of Object.entries(P.units)) { let c = false; const p = u.p || []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; if (c) return { n, pk, tang: h.object.userData.tang } }
  return null }
function pick(e) {
  const r = canvas.getBoundingClientRect(); mp.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(mp, camera);
  const bh = ray.intersectObjects(badges.filter(b => b.sp.visible).map(b => b.sp))[0]; if (bh) return lots[bh.object.userData.lot];
  const th = ray.intersectObjects(towers.map(t => t.grp), true).find(h => h.object.visible), hit = ray.intersectObject(mesh)[0];
  if (th && (!hit || th.distance < hit.distance)) return { tower: towers[th.object.userData.tower], can: canMai(th) };
  return hit ? lots[lotOf[hit.face.a]] : null;
}
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; stopRot() });
canvas.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const p = pick(e); if (p && p.tower && MODE !== 'alumi') { location.href = '/du-an/Alumi/'; return } if (p && p.tower) { if (p.can) { select(null); $('card').classList.remove('show'); if (p.can.tang) { const n = p.can.n; openBH(p.tower.toa, p.can.tang).then(() => { bhSelN = n; bhMot(); bhRender() }) } else if (dangTang()) openBH(p.tower.toa, bhTang); else { openBH(p.tower.toa); $('bh').classList.remove('gon'); bhSelN = p.can.n; bhRender(p.can.pk) } } else selectTower(p.tower) } else select(p, false) } down = null });
const tip = $('tip');
canvas.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  let L = pick(e); if (L && L.tower) { const T = L.tower; tip.innerHTML = `<b>${T.name}${L.can ? ' · căn ' + L.can.n : ''}</b><span class="s">39 tầng${T.n ? ' · ' + T.n + ' căn còn hàng' : T.toa ? '' : ' · chưa có bảng hàng'}</span>`; tip.style.display = 'block'; tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; canvas.style.cursor = 'pointer'; return }
  const old = lots[hov]; hov = L ? L.i : -1;
  if (old !== L) { if (old) paint(old); if (L) paint(L); colors.needsUpdate = true }
  if (!L) { tip.style.display = 'none'; canvas.style.cursor = 'grab'; return }
  canvas.style.cursor = 'pointer'; const q = AVL[L.code] || SOLD[L.code] || CHK[L.code];
  tip.innerHTML = `<b>${L.code}</b>${AVL[L.code] ? '<i>Còn hàng</i>' : SOLD[L.code] ? '<i class="sold">Đã bán</i>' : CHK[L.code] ? '<i class="chk">Check hàng</i>' : ''}<span class="s">${TYPE[L.t].name}${AVL[L.code] && tttd(q) ? ' · TTTĐ ' + ty(tttd(q)) : ''}</span>`;
  tip.style.display = 'block'; tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 14) + 'px';
});
canvas.addEventListener('pointerleave', () => tip.style.display = 'none');

// ---------- search & quỹ ----------
const norm = s => { s = s.toUpperCase().replace(/\s+/g, '').replace(/^(A\d)-?([A-Z]{2})(\d+)[.\-]?(\d+)$/, (_, a, b, c, d) => `${a}-${b}${c.padStart(2, '0')}.${d.padStart(2, '0')}`); return s };
$('srch').onsubmit = e => {
  e.preventDefault(); const q = norm($('q').value); if (!q) return;
  const L = byCode.get(q) || lots.find(l => l.code.replace(/[-.]/g, '') === q.replace(/[-.]/g, ''));
  if (!L) { const m = q.match(/^(A\d)-?(\d{1,2}[AB]?)[.-]?(\d{2}A?)$/); const T = m && towers.find(t => t.toa === m[1]); if (T) { $('qm').textContent = ALM_AV[`${m[1]}-${m[2].padStart(2, '0')}.${m[3]}`] ? '' : 'Căn này chưa thấy trên bảng hàng Alumi.'; selectTower(T); return } }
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
    ? [[AV.getStyle(), 'Còn hàng', lots.filter(l => l.av).length], [CK.getStyle(), 'Check hàng', lots.filter(l => l.ck).length], [SD.getStyle(), 'Đã bán', lots.filter(l => l.sd).length], [DIM.getStyle(), 'Chưa có trên bảng hàng', lots.filter(l => !l.av && !l.sd && !l.ck).length]]
    : Object.entries(TYPE).map(([k, t]) => ['#' + new THREE.Color(t.roof).getHexString(), t.name, lots.filter(l => l.t === k).length]);
  $('lgItems').innerHTML = items.map(([c, t, n]) => `<li><i style="background:${c}"></i>${t}<b>${VN(n)}</b></li>`).join('');
}
$('lgModes').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m;
  $('lgModes').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); paintAll() };

// ---------- tools ----------
let rot = false;
function stopRot() { rot = false }
$('bRot').textContent = 'Xem 3D'; $('bRot').title = 'Chuyển giữa mặt bằng nhìn thẳng và góc nghiêng 3D';
$('bRot').onclick = () => { FLAT = !FLAT; applyMode(); $('bRot').textContent = FLAT ? 'Xem 3D' : 'Mặt bằng'; $('bRot').classList.toggle('on', !FLAT); $('bRot').setAttribute('aria-pressed', !FLAT);
  const d = camera.position.distanceTo(controls.target); flyTo(controls.target.x, controls.target.z, FLAT ? d * 1.25 : d * .5, .85, .35) };
function openSide() { $('side').classList.add('open') }
$('bInfo').onclick = () => $('side').classList.toggle('open');

// ---------- loop ----------
function size() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
addEventListener('resize', size); size();
camera.position.set(200, 1400, 1300); controls.target.set(0, 0, 0);
document.querySelectorAll('#lgModes button').forEach(x => x.classList.toggle('on', x.dataset.m === mode));
paintAll(); if (MODE === 'alumi') { VIEWS.alumi(false); document.querySelectorAll('#chips button').forEach(x => x.classList.toggle('on', x.dataset.v === 'alumi')) } else VIEWS['onsen']();
let loaded = false;
function hideLoad() { if (loaded) return; loaded = true; const l = $('load'); l.style.opacity = 0; setTimeout(() => l.remove(), 700) }
setTimeout(hideLoad, 6000);
const nhip = NhipVe(renderer, camera);
renderer.setAnimationLoop(t => {
  if (!nhip(t, anim || rot, carBody.visible)) return;
  if (anim) anim(t);
  if (rot && !anim) { const a = .0012, o = camera.position.clone().sub(controls.target); o.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); camera.position.copy(controls.target).add(o) }
  controls.update();
  { const d = camera.position.distanceTo(controls.target) / (FLAT ? KF() / .82 : 1); edges.material.opacity = .35 * Math.max(0, Math.min(1, (3500 - d) / 2500)); edges.visible = edges.material.opacity > .01 }
  { const d = camera.position.distanceTo(controls.target) / (FLAT ? KF() / .82 : 1), on = d < 3200; carBody.visible = carGlass.visible = on;
    const dt = Math.min(.1, (t - (window.__lt || t)) / 1000); window.__lt = t; if (on) updateCars(dt) }
  placeBadges(); orientRoadTags(); window.__swim && window.__swim(); renderer.render(scene, camera); window.Nhay?.ba(renderer.domElement, camera, badges.map(b => b.sp)); placeLabels();
});
// mở theo #mã-căn
const hc = decodeURIComponent(location.hash.slice(1)); if (hc && byCode.has(norm(hc))) setTimeout(() => select(byCode.get(norm(hc)), true), 1300);
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.ba(canvas, camera, () => { const L = lots[sel]; if (!L?.poly) return null; const h = FLAT ? 0 : L.h || TYPE[L.t]?.h || 12; return [L.poly.flatMap(([x, z]) => h ? [[X(x), .3, Z(z)], [X(x), h, Z(z)]] : [[X(x), .3, Z(z)]])] });
}
