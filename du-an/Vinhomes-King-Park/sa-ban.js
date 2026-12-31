import { NhipVe } from '/assets/nhip-ve.js?v=1';
import { moPhieu } from './phieu.js?v=1';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
{
// ===== Sa bàn 3D Vinhomes King Park – Bắc Ninh: tổng mặt bằng + từng căn phân khu Thời Đại, Hưng Thịnh, Vinh Hoa, Phú Quý, Lam Viên, Cát Tường (mặt bằng CĐT 12/12/2026) =====
// lots-dao-ngoc.json: {meta:{w,h} (mét), lots:[[mã, loại Y|P|K, [[x,z]…] (mét, gốc góc trên-trái ảnh nền)]]}
// quy-hang.json: {updated, available:{mã:{src,tcbg,loai,dt,dtxd,gia,huong}}, sold:{}}
const $ = id => document.getElementById(id);
const KHU = 'king-park';
const ZNAME = { TD: 'Thời Đại', HT: 'Hưng Thịnh', VHO: 'Vinh Hoa', PQ: 'Phú Quý', LV: 'Lam Viên', CT: 'Cát Tường', VH: 'Văn Hiến' };
const ZMOI = new Set(['VHO', 'PQ', 'LV', 'CT', 'VH']);   // phân khu chưa mở bán: mã căn, diện tích theo mặt bằng tổng CĐT 12/12/2026, chưa có mẫu nhà chi tiết
const duAn = () => 'Vinhomes King Park';
const small = matchMedia('(max-width:900px)').matches;
const TYPE = {
  Y: { name: 'Nhà liền kề', short: 'LK', h: 15, roof: 0xf2d35b },
  S: { name: 'Shophouse', short: 'SH', h: 17, roof: 0x6a80cc },
  P: { name: 'Biệt thự song lập', short: 'SL', h: 12.5, roof: 0xa59fd0 },
  K: { name: 'Biệt thự đơn lập', short: 'ĐL', h: 11.5, roof: 0xf07f9f }
};
const WALL = new THREE.Color(0xfbf8f2), WHITE = new THREE.Color(0xffffff), AV = new THREE.Color(0x25b768), SD = new THREE.Color(0x8a8c90), CK = new THREE.Color(0xffe100), DIM = new THREE.Color(0xe4e2dc), SEL = new THREE.Color(0xe31b23);
const VN = n => n.toLocaleString('vi-VN');
const ty = n => (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ';

try { await Promise.race([document.fonts.load('800 25px "Be Vietnam Pro"'), new Promise(r => setTimeout(r, 2500))]) } catch (_) {}
const [data, quy, TSO, KTHUOC] = await Promise.all([
  fetch(`lots-${KHU}.json?v=24`).then(r => r.json()),
  fetch('quy-hang.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).catch(() => ({})),
  // thông số diện tích CĐT 25/12/2026 (HT A, Thời Đại đợt 1): [đợt, hình thức, DT đất, tổng DT sàn, DTXD tầng 1..5, tổng DTXD], chép đúng số in
  fetch('thong-so.json?v=1').then(r => r.ok ? r.json() : {}).catch(() => ({})),
  fetch('kich-thuoc.json?v=3').then(r => r.ok ? r.json() : []).catch(() => [])
]);
const W = data.meta.w, H = data.meta.h;
const AVL = quy.available || {}, SOLD = quy.sold || {}, CHK = quy.check || {};

// ---------- scene ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf2efe9);
scene.fog = new THREE.Fog(0xf2efe9, 9000, 16000);
const camera = new THREE.PerspectiveCamera(42, 1, 2, 60000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = .08;
controls.maxPolarAngle = Math.PI * .46; controls.minDistance = 40; controls.maxDistance = 30000;
controls.screenSpacePanning = false; controls.zoomToCursor = true;
// chế độ xem: 'flat' = mặt bằng nhìn thẳng từ trên xuống (mặc định), '3d' = góc nghiêng xoay được
const ONLY3D = [];   // 3D mới tô màu nhà, đường, cây; mặt bằng 2D giữ nguyên bản vẽ chủ đầu tư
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
const land = new THREE.Mesh(new THREE.PlaneGeometry(W * 3, H * 3), new THREE.MeshBasicMaterial({ color: 0xf2efe9 }));
land.rotation.x = -Math.PI / 2; land.position.y = -0.6; scene.add(land);
data.meta.grounds = data.meta.grounds.filter(g => g.img !== 'nen-phan-khu-moi');   // nền phân khu mới (ảnh mờ) bỏ: nen-king-park nay vẽ từ TMB 12/12 đủ 6 phân khu
for (const [gi, g] of data.meta.grounds.entries()) {
  const t = new THREE.TextureLoader().load(`${g.img}${small ? '-nho' : ''}.webp?v=15`, () => { if (++nTex === data.meta.grounds.length) hideLoad() });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); texs.push(t);
  const c = g.corners, geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(c.flatMap(([x, z]) => [x - W / 2, 0, z - H / 2]), 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); geo.setIndex([0, 2, 1, 0, 3, 2]);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, alphaTest: .02 }));
  m.position.y = gi * .02; m.renderOrder = -10 + gi; scene.add(m);
}
// ô nét cắt từ PDF vector CĐT (tools/king_park_net.py): chỉ nạp ô đang nhìn khi phóng to quá độ nét của ảnh nền
const NET = { lop: [], o: new Map(), dang: 0, t: 0 };
fetch('net/net.json?v=15').then(r => r.json()).then(L => { NET.lop = L.map(l => ({ ...l, bo: new Set(l.bo.map(([i, j]) => i + '_' + j)), gi: l.n === 'mb' ? 1 : 0 })) }).catch(() => { });
const NBASE = { tmb: (small ? 2560 : 6145) / W, mb: (small ? 2048 : 4097) / (data.meta.grounds[1].corners[1][0] - data.meta.grounds[1].corners[0][0]) };
const nFr = new THREE.Frustum(), nM = new THREE.Matrix4(), nB = new THREE.Box3(), nV = new THREE.Vector3();
// bản đồ đường phố quanh dự án (OpenStreetMap), đặt theo tên đường của dự án trên OSM: Lạc Long Quân = Đại lộ Di Sản, Tinh Hoa, Thời Đại 8, Đường Thời Đại (lệch < 4 m; anh Hiếu yêu cầu 28/12/2026)
const BD = { a: .8592099171713761, c: -.16102608925757522, tx: 26660755.771907326, ty: 14751932.347214535, o: new Map(), dang: 0, t: 0 };   // mét mặt bằng -> px web mercator z17
{ const e = document.createElement('a'); e.href = 'https://www.openstreetmap.org/copyright'; e.target = '_blank'; e.rel = 'noopener'; e.id = 'osmGhi'; e.textContent = '© OpenStreetMap'; canvas.parentNode.append(e) }
const bdMet = (px, py) => { const x = px - BD.tx, y = py - BD.ty, q = BD.a ** 2 + BD.c ** 2; return [(BD.a * x + BD.c * y) / q - W / 2, (BD.a * y - BD.c * x) / q - H / 2] };
const bdPx = (X, Z) => { const x = X + W / 2, y = Z + H / 2; return [BD.a * x - BD.c * y + BD.tx, BD.c * x + BD.a * y + BD.ty] };
const bdRay = new THREE.Raycaster(), bdMp = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function bdCapNhat(now) {
  if (now - BD.t < 250) return; BD.t = now;
  const c = controls.target, R = FLAT ? 1e5 : 2600, P = [];
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { bdRay.setFromCamera({ x: u, y: v }, camera); const q = bdRay.ray.intersectPlane(bdMp, new THREE.Vector3()), k = q ? Math.min(1, R / Math.max(1, q.distanceTo(c))) : 0;
    P.push(q ? bdPx(c.x + (q.x - c.x) * k, c.z + (q.z - c.z) * k) : bdPx(c.x + u * R, c.z - R)) }
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]), ppm = canvas.clientHeight / (2 * Math.tan(camera.fov * Math.PI / 360)) / camera.position.distanceTo(c);
  let z = Math.max(13, Math.min(18, Math.round(17 + Math.log2(ppm / Math.hypot(BD.a, BD.c)) + (FLAT ? .25 : -.4)))), ds;
  for (; ; z--) { const s = 256 * 2 ** (17 - z), a = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(v => Math.floor(v / s)); ds = []; if ((a[2] - a[0] + 1) * (a[3] - a[1] + 1) > 48 && z > 13) continue;
    for (let i = a[0]; i <= a[2]; i++) for (let j = a[1]; j <= a[3]; j++) ds.push([i, j, s]); break }
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2; ds.sort((p, q) => Math.hypot((p[0] + .5) * p[2] - mx, (p[1] + .5) * p[2] - my) - Math.hypot((q[0] + .5) * q[2] - mx, (q[1] + .5) * q[2] - my));
  const can = new Set();
  for (const [i, j, s] of ds) { const k = z + '/' + i + '/' + j; can.add(k); let o = BD.o.get(k); if (o) { o.t = now; continue } if (BD.dang >= 6) continue; BD.dang++; o = { t: now, z }; BD.o.set(k, o);
    new THREE.TextureLoader().load(`https://tile.openstreetmap.org/${k}.png`, tx => { BD.dang--; if (!BD.o.has(k)) return tx.dispose(); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
      const g = new THREE.BufferGeometry(), p = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].flatMap(([u, v]) => { const m = bdMet(u * s, v * s); return [m[0], 0, m[1]] });
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 2, 1, 0, 3, 2]);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tx, depthWrite: false, transparent: true })); m.position.y = -.3; m.renderOrder = -30 + z; scene.add(m); o.m = m; nhip.ve && nhip.ve() }, undefined, () => { BD.dang--; o.loi = 1 }) }
  // mức phóng cũ giữ lại làm nền tới khi mức mới nạp đủ
  const du = [...can].every(k => { const o = BD.o.get(k); return o && (o.m || o.loi) });
  for (const [k, o] of BD.o) if (o.m) o.m.visible = can.has(k) || (!du && o.z <= z + 1);
  if (BD.o.size > 160) [...BD.o].filter(([k]) => !can.has(k)).sort((p, q) => p[1].t - q[1].t).slice(0, BD.o.size - 120).forEach(([k, o]) => { if (o.m) { scene.remove(o.m); o.m.geometry.dispose(); o.m.material.map.dispose(); o.m.material.dispose() } BD.o.delete(k) });
}
function netCapNhat(now) {
  if (!NET.lop.length || now - NET.t < 200) return; NET.t = now;
  nM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); nFr.setFromProjectionMatrix(nM);
  const kpx = canvas.clientHeight * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360)), can = new Set();
  for (const l of NET.lop) for (let j = 0; j < l.ny; j++) for (let i = 0; i < l.nx; i++) {
    const k = l.n + '/' + i + '_' + j; if (l.bo.has(i + '_' + j)) continue;
    const x0 = l.x0 + i * l.tm, z0 = l.z0 + j * l.tm, x1 = Math.min(l.x1, x0 + l.tm), z1 = Math.min(l.z1, z0 + l.tm);
    nB.min.set(x0 - W / 2, -1, z0 - H / 2); nB.max.set(x1 - W / 2, 1, z1 - H / 2); if (!nFr.intersectsBox(nB)) continue;
    nB.clampPoint(camera.position, nV); const ppm = kpx / Math.max(1, nV.distanceTo(camera.position));
    if (ppm < NBASE[l.n] * .7) continue; can.add(k);
    let o = NET.o.get(k); if (o) { o.t = now; continue }
    if (NET.dang >= 8) continue; NET.dang++;
    o = { t: now }; NET.o.set(k, o);
    new THREE.TextureLoader().load(`net/${k}.webp?v=15`, tx => {
      NET.dang--; tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = renderer.capabilities.getMaxAnisotropy();
      if (!NET.o.has(k)) { tx.dispose(); return }
      const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
      m.position.set((x0 + x1) / 2 - W / 2, l.gi * .02 + .01, (z0 + z1) / 2 - H / 2); m.renderOrder = -9.5 + l.gi; scene.add(m); o.m = m; nhip.ve && nhip.ve();
    }, undefined, () => { NET.dang--; o.loi = 1 });
  }
  if (NET.o.size > 150) [...NET.o].filter(([k]) => !can.has(k)).sort((a, b) => a[1].t - b[1].t).slice(0, NET.o.size - 120).forEach(([k, o]) => {
    if (o.m) { scene.remove(o.m); o.m.geometry.dispose(); o.m.material.map.dispose(); o.m.material.dispose() } NET.o.delete(k) });
}
// ---------- lots: nhà theo kiến trúc tân cổ điển (theo phối cảnh CĐT) ----------
// mặt đứng vẽ bằng canvas: mỗi cột atlas = 1 bước cột (bay); thân nhà + mái mansard xám đá có cửa sổ áp mái
const ARCH = {   // số tầng thân (chưa tính tầng áp mái), chiều cao thân (m), cột atlas mặt tiền, bước cột (m)
  Y: { fl: 4, hb: 14.3, col: 0, bay: 5.5, man: 3.2 },   // mặt đứng CĐT: tầng 1 4,1m + 3 tầng × 3,4m; tầng 5 áp mái 3,2m → 17,5m
  S: { fl: 4, hb: 14.3, col: 1, bay: 6, man: 3.2 },
  P: { fl: 3, hb: 11.55, col: 2, bay: 7.5, man: 3.7 },   // SL1: 0,45 + 4,1 + 3,5 + 3,5; áp mái 3,5 → 15,25m
  K: { fl: 3, hb: 11.55, col: 2, bay: 7.5, man: 3.7 }
};
const ZARCH = { TD: 'Hiện đại', HT: 'Tân cổ điển', VHO: 'Light Neo-classic', PQ: 'Elegant Tonkin', LV: 'Prestige Classic', CT: 'Future Heritage', VH: 'Refined Contemporary' };   // PK3–PK7 theo Q&A CĐT   // theo tài liệu CĐT: PK1 Thời Đại kiến trúc hiện đại, PK2 Hưng Thịnh kiến trúc tân cổ điển
const MODERN = z => z === 'TD';
const HTB = new Set(['HT', 'HT10', 'HT11', 'HT12', 'HT15', 'HT16', 'HT17']);   // khu 3B (Hưng Thịnh - B): LKE, SHA, SL1, ĐL
// chọn cột mặt đứng / tường hồi / mái theo mẫu nhà từng dãy
function arch(zone, t, code) { const pre = code.split('-')[0], n = parseInt(code.split('-')[1]) || 0;
  if (ZMOI.has(zone)) return (t === 'P' || t === 'K') ? { f: 2, s: 3, r: 5, m: 'SL1' } : t === 'S' ? { f: 1, s: 3, r: n % 4 < 2 ? 4 : 14, m: 'SHC' } : { f: 0, s: 3, r: n % 4 < 2 ? 4 : 14, m: (n >> 1) % 3 === 2 ? 'LKE' : 'LKA' };   // chưa có mẫu nhà: minh họa bằng mặt tiền tân cổ điển xen kẽ theo phối cảnh CĐT
  if (zone === 'TD') return { f: t === 'S' ? 9 : 8, s: 11, r: t === 'S' ? 12 : 10, m: t === 'S' ? 'SHB/SHD' : 'LKB' };
  if (HTB.has(pre)) return (t === 'P' || t === 'K') ? { f: 2, s: 3, r: 5, m: t === 'K' ? 'ĐL' : 'SL1' } : { f: 13, s: 3, r: 7, m: t === 'S' ? 'SHA' : 'LKE' };
  return t === 'S' ? { f: 1, s: 3, r: n % 4 < 2 ? 4 : 14, m: 'SHC' } : { f: 0, s: 3, r: n % 4 < 2 ? 4 : 14, m: 'LKA' } }
const MAN = 3.2, MIN = 1.1;   // mái mansard: cao 3,2 m, lùi vào 1,1 m
const NCOL = 15, CW_ = 256, CH_ = 1024;   // atlas: 0 LK, 1 SH, 2 BT, 3 tường hồi, 4 mái mansard, 5–7 trắng (mặt mái), 8 LK hiện đại, 9 SH hiện đại, 10 mái dốc kim loại hiện đại, 11 tường hồi hiện đại
const facade = (() => {
  const cn = document.createElement('canvas'); cn.width = CW_ * NCOL; cn.height = CH_ * 3; const g = cn.getContext('2d');
  const CREAM = '#f4eee3', LINE = '#ddd2bf', GLASS = '#4f6272', FRAME = '#fbf9f4', IRON = '#26292d';
  const win = (x, y, w, h, arch) => { g.fillStyle = FRAME; g.beginPath(); if (arch) { g.moveTo(x - 6, y + h + 6); g.lineTo(x - 6, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2 + 6, Math.PI, 0); g.lineTo(x + w + 6, y + h + 6) } else g.rect(x - 6, y - 6, w + 12, h + 12); g.fill();
    g.fillStyle = GLASS; g.beginPath(); if (arch) { g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h) } else g.rect(x, y, w, h); g.fill();
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 4, y + 4, w * .35, h - 8); g.fillStyle = FRAME; g.fillRect(x + w / 2 - 2, y, 4, h); g.fillRect(x, y + h * .55, w, 4) };
  const cornice = (y, t = 14) => { g.fillStyle = '#fffdf8'; g.fillRect(0, y, CW_, t); g.fillStyle = LINE; g.fillRect(0, y + t, CW_, 4) };
  const rail = (x, y, w) => { g.fillStyle = '#e9e2d4'; g.fillRect(x - 10, y + 30, w + 20, 10); g.fillStyle = IRON; for (let k = x; k <= x + w; k += 9) g.fillRect(k, y, 3, 30); g.fillRect(x - 4, y, w + 8, 4) };
  const body = (c, floors, ground) => { const x0 = c * CW_; g.save(); g.translate(x0, 0);
    g.fillStyle = CREAM; g.fillRect(0, 0, CW_, CH_);
    // gờ trụ hai bên
    g.fillStyle = '#ece4d4'; g.fillRect(0, 0, 10, CH_); g.fillRect(CW_ - 10, 0, 10, CH_);
    const gh = CH_ * ground, fh = (CH_ - gh - 40) / (floors - 1);
    cornice(0, 26);                       // diềm mái trên cùng
    for (let k = 0; k < floors - 1; k++) { const y = 40 + k * fh; win(70, y + fh * .16, 116, fh * .66, k === 0); if (k < floors - 2) rail(70, y + fh * .56, 116); cornice(y + fh - 10, 10) }
    // tầng 1
    const y1 = CH_ - gh;
    if (c === 1) { g.fillStyle = '#e8dfcd'; g.fillRect(0, y1, CW_, gh); win(26, y1 + gh * .12, 204, gh * .86, true); g.fillStyle = '#3b3f44'; g.fillRect(14, y1 + 6, CW_ - 28, 16) }   // shophouse: cửa kính vòm lớn + mái hiên
    else { g.fillStyle = '#ebe3d2'; g.fillRect(0, y1, CW_, gh); for (let k = y1 + 18; k < CH_; k += 22) { g.fillStyle = '#e1d7c4'; g.fillRect(0, k, CW_, 3) } win(62, y1 + gh * .18, 132, gh * .8, true) }
    g.restore() };
  body(0, 4, .27); body(1, 4, .31); body(2, 3, .34);
  // tường hồi: trơn, có gờ tầng và ô cửa nhỏ
  // tường hồi tân cổ điển (đầu dãy Hưng Thịnh, theo phối cảnh CĐT): tường kem, tầng 1 trát gờ ngang, mỗi tầng một cửa sổ cao có lan can sắt đen
  { const x0 = 3 * CW_, gh = CH_ * .29, fh = (CH_ - gh) / 3; g.fillStyle = CREAM; g.fillRect(x0, 0, CW_, CH_);
    g.fillStyle = '#e6dccb'; g.fillRect(x0, CH_ - gh, CW_, gh); for (let y = CH_ - gh + 22; y < CH_; y += 26) { g.fillStyle = '#d8ccb7'; g.fillRect(x0, y, CW_, 3) }
    g.fillStyle = '#fffdf8'; g.fillRect(x0, 0, CW_, 22);
    for (let k = 0; k < 3; k++) { const y = k * fh; g.fillStyle = LINE; g.fillRect(x0, y + fh - 8, CW_, 8);
      g.fillStyle = FRAME; g.fillRect(x0 + 74, y + fh * .14, 108, fh * .7); g.fillStyle = GLASS; g.fillRect(x0 + 82, y + fh * .17, 92, fh * .64);
      g.fillStyle = FRAME; g.fillRect(x0 + 126, y + fh * .17, 4, fh * .64); g.fillStyle = IRON; for (let xx = x0 + 70; xx < x0 + 186; xx += 9) g.fillRect(xx, y + fh * .58, 3, fh * .22); g.fillRect(x0 + 66, y + fh * .58, 124, 4) }
    g.fillStyle = '#2c3137'; g.fillRect(x0 + 70, CH_ - gh * .82, 116, gh * .72) }
  // mái mansard: ngói đá xám + cửa sổ áp mái
  { const x0 = 4 * CW_; g.fillStyle = '#4d535b'; g.fillRect(x0, 0, CW_, CH_); g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < CH_; k += 26) g.fillRect(x0, k, CW_, 3);
    g.fillStyle = '#f6f2ea'; g.fillRect(x0 + 78, 300, 100, 560); g.beginPath(); g.moveTo(x0 + 66, 310); g.lineTo(x0 + 128, 230); g.lineTo(x0 + 190, 310); g.fill(); g.fillStyle = GLASS; g.fillRect(x0 + 92, 330, 72, 500); g.fillStyle = '#f6f2ea'; g.fillRect(x0 + 126, 330, 4, 500) }
  { const x0 = 5 * CW_; g.fillStyle = '#ffffff'; g.fillRect(x0, 0, CW_ * 3, CH_) }
  // ---- kiến trúc hiện đại (Thời Đại, theo mặt đứng mẫu LKA/LKB/SHB/SHD): khung trắng, kính khổ lớn, gờ sàn ngang, lan can kính, chân đế ốp gỗ/đồng ----
  const modern = (c, floors, ground, shop) => { const x0 = c * CW_; g.save(); g.translate(x0, 0);
    const WHITE2 = '#f7f7f4', GREY = '#d9dcdf', DARKG = '#3a4047', MGLASS = '#5d7080';
    g.fillStyle = WHITE2; g.fillRect(0, 0, CW_, CH_);
    const gh = CH_ * ground, fh = (CH_ - gh - 30) / (floors - 1), y1 = CH_ - gh;
    g.fillStyle = DARKG; g.fillRect(0, 0, CW_, 30);                          // diềm mái mỏng tối màu
    for (let k = 0; k < floors - 1; k++) { const y = 30 + k * fh;
      g.fillStyle = MGLASS; g.fillRect(22, y + fh * .1, CW_ - 44, fh * .78);   // kính khổ lớn gần kín tầng
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(30, y + fh * .12, (CW_ - 60) * .28, fh * .74);
      g.fillStyle = WHITE2; g.fillRect(CW_ / 2 - 3, y + fh * .1, 6, fh * .78);   // đố kính
      g.fillStyle = 'rgba(220,235,240,.55)'; g.fillRect(22, y + fh * .62, CW_ - 44, fh * .26);   // lan can kính
      g.fillStyle = '#fbfbf9'; g.fillRect(0, y + fh - 14, CW_, 14); g.fillStyle = GREY; g.fillRect(0, y + fh, CW_, 4) }   // gờ sàn ngang
    g.fillStyle = GREY; g.fillRect(0, 0, 14, CH_ - gh); g.fillRect(CW_ - 14, 0, 14, CH_ - gh);   // khung đứng hai bên
    // tầng 1: chân đế ốp tông đồng/gỗ ấm, cửa kính sát đất
    g.fillStyle = shop ? '#a8865c' : '#b99a72'; g.fillRect(0, y1, CW_, gh);
    g.fillStyle = MGLASS; g.fillRect(shop ? 16 : 40, y1 + gh * .14, shop ? CW_ - 32 : CW_ - 80, gh * .82);
    g.fillStyle = 'rgba(255,230,180,.25)'; g.fillRect(shop ? 16 : 40, y1 + gh * .5, shop ? CW_ - 32 : CW_ - 80, gh * .46);   // ánh đèn cửa hàng
    g.fillStyle = DARKG; g.fillRect(0, y1, CW_, 12); g.restore() };
  modern(8, 4, .27, false); modern(9, 4, .31, true);

  { const x0 = 10 * CW_; g.fillStyle = '#3f454c'; g.fillRect(x0, 0, CW_, CH_); g.fillStyle = 'rgba(255,255,255,.07)'; for (let k = 8; k < CW_; k += 22) g.fillRect(x0 + k, 0, 3, CH_);   // mái kim loại sóng đứng
    g.fillStyle = '#5d7080'; g.fillRect(x0 + 40, 260, CW_ - 80, 520); g.fillStyle = '#f7f7f4'; g.fillRect(x0 + 34, 254, CW_ - 68, 8); g.fillRect(x0 + 34, 778, CW_ - 68, 8) }   // ô kính lớn tầng tum
  // tường hồi hiện đại (đầu dãy Thời Đại, theo phối cảnh CĐT): tường xám be, cửa kính dài, lam gỗ, tầng 1 đồng sẫm
  { const x0 = 11 * CW_, gh = CH_ * .29, fh = (CH_ - gh) / 3; g.fillStyle = '#e9e5de'; g.fillRect(x0, 0, CW_, CH_);
    g.fillStyle = '#7a6a58'; g.fillRect(x0, CH_ - gh, CW_, gh); g.fillStyle = '#3a3a36'; g.fillRect(x0 + 30, CH_ - gh * .85, CW_ - 60, gh * .8);
    g.fillStyle = '#b08a5a'; for (let xx = x0 + 12; xx < x0 + 58; xx += 9) g.fillRect(xx, 30, 4, CH_ - gh - 40);
    for (let k = 0; k < 3; k++) { const y = k * fh; g.fillStyle = '#d6d0c6'; g.fillRect(x0, y + fh - 6, CW_, 6); g.fillStyle = '#f7f6f2'; g.fillRect(x0 + 80, y + fh * .1, 150, fh * .78); g.fillStyle = '#56636e'; g.fillRect(x0 + 88, y + fh * .14, 134, fh * .7); g.fillStyle = '#f7f6f2'; g.fillRect(x0 + 153, y + fh * .14, 4, fh * .7) }
    g.fillStyle = '#5a5046'; g.fillRect(x0, 0, CW_, 22) }


  // ======== mặt ngoài theo mẫu nhà CĐT (tài liệu đào tạo 09/11/2026) — vẽ đè lên các cột cũ ========
  const clr = (c, col) => { g.fillStyle = col; g.fillRect(c * CW_, 0, CW_, CH_) };
  const box = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h) };
  const glass = (x, y, w, h, fr = '#2b2f33', gl = '#6f8796') => { box(x - 5, y - 5, w + 10, h + 10, fr); box(x, y, w, h, gl); box(x + 4, y + 4, w * .3, h - 8, 'rgba(255,255,255,.18)'); box(x + w / 2 - 2, y, 4, h, fr) };
  const iron = (x, y, w, hh = 34) => { box(x - 4, y, w + 8, 5, '#1f2226'); for (let k = x; k <= x + w; k += 8) box(k, y, 3, hh, '#1f2226'); box(x - 4, y + hh, w + 8, 5, '#1f2226') };
  const archWin = (x, y, w, h, fr, gl) => { g.fillStyle = fr; g.beginPath(); g.moveTo(x - 7, y + h + 7); g.lineTo(x - 7, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2 + 7, Math.PI, 0); g.lineTo(x + w + 7, y + h + 7); g.fill();
    g.fillStyle = gl; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.fill(); box(x + w / 2 - 2, y + w / 2, 4, h - w / 2, fr) };
  const shopGround = (x0, gh, wall, door) => { const y1 = CH_ - gh; box(x0, y1, CW_, gh, wall); box(x0, y1, CW_, 14, 'rgba(0,0,0,.25)'); glass(x0 + 30, y1 + gh * .2, CW_ - 60, gh * .76, door, '#7d97a6') };
  // HT-A · mẫu LKA (liền kề tân cổ điển): thân trắng, cửa sổ ô kính đen, ban công sắt, tầng 1 ốp nâu gỗ
  { const c = 0, x0 = c * CW_, gh = CH_ * .23, fh = (CH_ - gh) / 4; clr(c, '#f6f3ee');
    for (let k = 0; k < 4; k++) { const y = k * fh; box(x0, y + fh - 12, CW_, 12, '#e6e0d6'); glass(x0 + 48, y + fh * .16, 64, fh * .66); glass(x0 + 144, y + fh * .16, 64, fh * .66); if (k < 2) iron(x0 + 36, y + fh * .6, 184) }
    box(x0, 0, 10, CH_ - gh, '#ebe6dd'); box(x0 + CW_ - 10, 0, 10, CH_ - gh, '#ebe6dd'); shopGround(x0, gh, '#8b5e3c', '#3a2a1e') }
  // HT-A · mẫu SHC (shophouse tân cổ điển): như LKA, tầng 1–2 khung nâu (cổng thương mại 2 tầng)
  { const c = 1, x0 = c * CW_, gh = CH_ * .4, fh = (CH_ - gh) / 3; clr(c, '#f6f3ee');
    for (let k = 0; k < 3; k++) { const y = k * fh; box(x0, y + fh - 12, CW_, 12, '#e6e0d6'); glass(x0 + 48, y + fh * .16, 64, fh * .66); glass(x0 + 144, y + fh * .16, 64, fh * .66); if (k === 0) iron(x0 + 36, y + fh * .6, 184) }
    const y1 = CH_ - gh; box(x0, y1, CW_, gh, '#7e5434'); glass(x0 + 34, y1 + 30, CW_ - 68, gh * .36, '#3a2a1e', '#88a3b1'); box(x0, y1 + gh * .46, CW_, 22, '#2c2420'); glass(x0 + 34, y1 + gh * .56, CW_ - 68, gh * .4, '#3a2a1e', '#88a3b1') }
  // HT-B · mẫu SL1 (song lập/đơn lập): biệt thự trắng 3 tầng, tầng 1 kem, ban công sắt
  { const c = 2, x0 = c * CW_, gh = CH_ * .32, fh = (CH_ - gh) / 2; clr(c, '#f8f6f1');
    for (let k = 0; k < 2; k++) { const y = k * fh; box(x0, y + fh - 14, CW_, 14, '#e7e2d8'); glass(x0 + 70, y + fh * .14, 116, fh * .7); iron(x0 + 50, y + fh * .58, 156) }
    const y1 = CH_ - gh; box(x0, y1, CW_, gh, '#efe5cf'); for (let k = y1 + 24; k < CH_; k += 26) box(x0, k, CW_, 3, '#e2d6bc'); glass(x0 + 60, y1 + gh * .22, 136, gh * .7, '#3b3f44') }
  // TĐ · mẫu LKA/LKB (liền kề hiện đại): tường trắng, khung cửa xám đậm, ban công lan can sắt mảnh, lam gỗ dọc
  { const c = 8, x0 = c * CW_, gh = CH_ * .23, fh = (CH_ - gh) / 4; clr(c, '#f7f7f5');
    for (let k = 0; k < 4; k++) { const y = k * fh; box(x0, y + fh - 16, CW_, 16, '#fbfbfa'); box(x0, y + fh, CW_, 4, '#cfd2d5');
      glass(x0 + 26, y + fh * .12, 150, fh * .74, '#3c4248', '#5f7684'); iron(x0 + 22, y + fh * .58, 158, 26);
      box(x0 + 192, y + 6, 46, fh - 16, '#a77b52'); for (let q = x0 + 196; q < x0 + 236; q += 9) box(q, y + 6, 3, fh - 16, '#7a5534') }   // lam gỗ
    shopGround(x0, gh, '#5b5f63', '#2e3236') }
  // TĐ · mẫu SHB/SHD (shophouse hiện đại): thân xám than, khung hộp trắng nhô ra ôm tầng 2–4, lam gỗ, tầng 1 kính thương mại
  { const c = 9, x0 = c * CW_, gh = CH_ * .27, fh = (CH_ - gh) / 4; clr(c, '#4c5662');
    box(x0 + 14, fh * .9, CW_ - 70, fh * 3.05, '#f3f3f1'); box(x0 + 34, fh * 1.0, CW_ - 110, fh * 2.85, '#4c5662');   // khung hộp trắng
    for (let k = 0; k < 4; k++) { const y = k * fh; glass(x0 + 44, y + fh * .14, CW_ - 130, fh * .72, '#2a2f35', '#6d8594'); box(x0 + 40, y + fh * .62, CW_ - 122, fh * .24, 'rgba(210,228,236,.5)') }
    box(x0 + CW_ - 52, 0, 40, CH_ - gh, '#b48756'); for (let q = x0 + CW_ - 50; q < x0 + CW_ - 14; q += 8) box(q, 0, 3, CH_ - gh, '#7d5733');   // lam gỗ dọc
    const y1 = CH_ - gh; box(x0, y1 - 18, CW_, 18, '#8c7a62'); box(x0, y1, CW_, gh, '#3b3e42'); glass(x0 + 18, y1 + gh * .24, CW_ - 36, gh * .72, '#2b2b2b', '#8aa4b2'); box(x0 + 18, y1 + gh * .08, CW_ - 36, gh * .12, '#2d3135') }
  // TĐ · mái: tầng tum lùi, mái dốc kim loại xám đậm (LKB) / tầng kính lùi + mái bằng (SHB)
  { const c = 12, x0 = c * CW_; clr(c, '#3d434a'); glass(x0 + 30, 200, CW_ - 60, 600, '#2a2f35', '#647b89'); box(x0, 0, CW_, 40, '#2b3036'); box(x0, CH_ - 30, CW_, 30, '#8c7a62') }
  // HT-B · mẫu LKE: thân màu be-taupe, vòm trắng cao chạy suốt tầng 2–5, tầng 1 xám đậm
  { const c = 13, x0 = c * CW_, gh = CH_ * .23, top = 30; clr(c, '#cdbfae');
    g.fillStyle = '#faf8f4'; g.beginPath(); g.moveTo(x0 + 40, CH_ - gh); g.lineTo(x0 + 40, top + 88); g.arc(x0 + 128, top + 88, 88, Math.PI, 0); g.lineTo(x0 + 216, CH_ - gh); g.lineTo(x0 + 196, CH_ - gh); g.lineTo(x0 + 196, top + 88); g.arc(x0 + 128, top + 88, 68, 0, Math.PI, true); g.lineTo(x0 + 60, CH_ - gh); g.fill();
    const fh = (CH_ - gh - top - 30) / 4; for (let k = 0; k < 4; k++) { const y = top + 30 + k * fh; box(x0 + 60, y + fh - 10, 136, 10, '#9d9184'); glass(x0 + 76, y + fh * .14, 104, fh * .7, '#2a2d31', '#6c8492'); iron(x0 + 70, y + fh * .58, 116, 24) }
    shopGround(x0, gh, '#4f5357', '#2b2e31') }
  // mái mansard có cửa sổ áp mái vòm (LKA xen kẽ, LKE, SL1)
  { const c = 14, x0 = c * CW_; clr(c, '#4b5159'); g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < CH_; k += 26) g.fillRect(x0, k, CW_, 3);
    archWin(x0 + 78, 260, 100, 600, '#f6f2ea', '#4f6272') }
  const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true;
  // ảnh mặt đứng thật của CĐT, cắt TỪNG CĂN theo đúng thứ tự trên bản vẽ (2 hàng dưới của atlas, ô rộng 128px)
  const im = new Image(); im.onload = () => { g.drawImage(im, 0, CH_); t.needsUpdate = true }; im.src = 'mat-tien.webp?v=8';
  return t;
})();
const X = x => x - W / 2, Z = z => z - H / 2;
const lots = []; let vtx = 0;
const byCode = new Map();
const P_ = [], N_ = [], U_ = [], C_ = [];
const SLOT = {"LKA": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], "SHC": [10, 11, 12, 13, 14, 15], "LKE": [16, 17, 18, 19, 20, 21, 22, 23, 24], "SL1": [25, 26], "SHB": [27, 28, 29, 30], "LKB": [45, 46, 47, 48, 49, 50], "SHD": [39, 40, 41, 42, 43, 44]};   // mẫu → các ô ảnh mặt tiền từng căn, theo thứ tự trái → phải trên mặt đứng CĐT
// mặt đứng trước 13 mẫu nhà điển hình trong booklet CĐT (12/2026): mẫu → [hàng, ô đầu, số ô 128px] trong mat-tien.webp
const MS_BOOKLET = {"LKA.11": [0, 0, 2], "LKB.6": [0, 2, 3], "LKA.10B": [0, 5, 3], "SHA.11": [0, 8, 2], "SHB.6": [0, 10, 3], "SHD.9": [0, 13, 3], "LKA.10": [0, 16, 2], "LKE.9": [0, 18, 2], "LKC.8": [0, 20, 3], "SHB.8": [0, 23, 3], "SHD.8A": [0, 26, 3], "SHC.6": [1, 0, 3], "SL1": [1, 3, 8]};
const MAUINFO = {
  'LKA.11': ['LKA.11 mẫu B', 'Liền kề 5×12 m · đất 60 m² · sàn 236,5 m²'], 'LKB.6': ['LKB.6 mẫu H', 'Liền kề 10×12 m · đất 120 m² · sàn 277,8 m²'],
  'LKA.10B': ['LKA.10B mẫu G', 'Liền kề góc 4×12×8×8×5,7 m · đất 88,1 m² · sàn 315,2 m²'], 'SHA.11': ['SHA.11 mẫu B', 'Shophouse 5×12 m · đất 60 m² · sàn 242,5 m²'],
  'SHB.6': ['SHB.6 mẫu HA', 'Shophouse 10×12 m · đất 120 m² · sàn 302,8 m²'], 'SHD.9': ['SHD.9 mẫu A', 'Shophouse 6×15,25 m · đất 91,5 m² · sàn 430,4 m²'],
  'LKA.10': ['LKA.10 mẫu A', 'Liền kề 5×12 m · đất 60 m² · sàn 243,9 m²'], 'LKE.9': ['LKE.9 mẫu A', 'Liền kề 5×15 m · đất 75 m² · sàn 300,2 m²'],
  'LKC.8': ['LKC.8 mẫu HA', 'Liền kề 9×16 m · đất 144 m² · sàn 387,1 m²'], 'SHB.8': ['SHB.8 mẫu A', 'Shophouse 6×12 m · đất 72 m² · sàn 290,7 m²'],
  'SHD.8A': ['SHD.8A mẫu A', 'Shophouse 6×15,25 m · đất 91,5 m² · sàn 425,8 m²'], 'SHC.6': ['SHC.6 mẫu A', 'Shophouse 6×18 m · đất 108 m² · sàn 417,9 m²'],
  'SL1': ['SL1 - SL1M', 'Biệt thự song lập 9×20,6 m · đất 184,9 m² · sàn 427,3 m²'] };
// mặt tiền 3D: ảnh cắt từ phối cảnh CĐT theo đúng nhịp từng dãy (mỗi dãy xen kẽ các mẫu như phối cảnh), không lặp một mẫu
const IU = (sl, a, v) => { const r = Math.floor(sl / 30), c = sl % 30; return [(c * 128 + 2 + a * 124) / (CW_ * NCOL), (2 - r) / 3 - 1 / 3 + (.004 + v * .992) / 3, 1] };
// chọn mẫu nhà cho từng lô theo phân khu, loại, mặt tiền và chiều sâu lô (theo các mẫu điển hình trong booklet CĐT)
const MAUC = new Map();
function mauOf(zone, t, code, poly) {
  if (zone !== 'TD' && zone !== 'HT') return null;
  if (t === 'P' || t === 'K') return 'SL1';
  const a = lotAxis(poly), w = Math.min(a.wid, a.len), d = Math.max(a.wid, a.len), goc = PRE.has(code) || CORNER.has(code);
  if (zone === 'TD') {
    if (t === 'S') return w >= 7.5 ? 'SHB.6' : w >= 5.5 || goc ? 'SHD.9' : 'SHA.11';
    return goc ? 'LKA.10B' : w >= 7.5 ? 'LKB.6' : 'LKA.11' }
  if (t === 'S') return w >= 7.5 || d >= 16.5 ? 'SHC.6' : d >= 14 ? 'SHD.8A' : 'SHB.8';
  return w >= 7.5 ? 'LKC.8' : d >= 14 ? 'LKE.9' : 'LKA.10' }
// mặt sau: cạnh ngắn quay vào lô khác (hai dãy quay lưng) → không ốp mặt tiền
const GRID = new Map(), GS = 40, gk = (x, z) => Math.floor(x / GS) + ',' + Math.floor(z / GS);
for (const [c, , p] of data.lots) { let x = 0, z = 0; p.forEach(q => { x += q[0]; z += q[1] }); const k = gk(x / p.length, z / p.length); if (!GRID.has(k)) GRID.set(k, []); GRID.get(k).push([c, p]) }
const inPoly = (x, z, p) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) o = !o } return o };
function quayLung(code, mx, mz) { const gx = Math.floor(mx / GS), gz = Math.floor(mz / GS);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [c, p] of GRID.get((gx + i) + ',' + (gz + j)) || []) if (c !== code && inPoly(mx, mz, p)) return true;
  return false }
// thứ tự căn trong một dãy: cùng tiền tố + cùng chẵn/lẻ là một hàng nhà liền nhau
const ROWN = new Map(); for (const [c] of data.lots) { const [p, n] = c.split('-'), k = p + '|' + (parseInt(n) % 2); ROWN.set(k, Math.max(ROWN.get(k) || 0, Math.floor((parseInt(n) - 1) / 2))) }
function unitSlot(m, code) { const seq = SLOT[m]; if (!seq) return -1; const [p, ns] = code.split('-'), n = parseInt(ns) || 0, k = Math.floor((n - 1) / 2), last = ROWN.get(p + '|' + (n % 2)) || 0, N = seq.length;
  if (m === 'SHD' || m === 'LKB') return seq[(RUN.has(code) ? RUN.get(code) : k) % N];   // Thời Đại: mỗi lô giữa hai khe ốp đúng thứ tự 6 căn trong phối cảnh CĐT
  if (N <= 2) return seq[k % N];   // Thời Đại: lặp đúng nhịp khung trắng từng cặp căn như phối cảnh CĐT
  if (k === 0) return seq[0]; if (k === last) return seq[N - 1]; return seq[1 + (k - 1) % (N - 2)] }
// mặt ngoài căn góc Thời Đại: ảnh phối cảnh CĐT (2 ô liền nhau 51–52 của atlas, rộng 256px)
const CUV = (a, v) => [(21 * 128 + 2 + a * 252) / (CW_ * NCOL), IU(51, 0, v)[1], 1];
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
// căn xẻ khe: hai căn rộng đứng cạnh nhau giữa dãy → mỗi căn chỉ xây phần thân chuẩn, phần dôi ra phía khe là sân vườn (theo mặt bằng & phối cảnh CĐT)
const CORNER = new Map(), RUN = new Map(), PRE = new Set();
// căn góc thật: lô có hai cạnh vuông góc cùng giáp đường (tính sẵn từ mặt bằng CĐT, meta.corners = hướng ra ngã tư)
for (const [c, v] of Object.entries(data.meta.corners || {})) { const l = Math.hypot(v[0], v[1]) || 1; CORNER.set(c, { dx: v[0] / l, dz: v[1] / l }) }
const KHE = (() => { const rows = new Map(), out = new Map();
  for (const [c, , p] of data.lots) { const [pre, ns] = c.split('-'), n = parseInt(ns); if (!(n > 0)) continue; const k = pre + '|' + n % 2;
    let x = 0, z = 0; p.forEach(q => { x += q[0]; z += q[1] }); x /= p.length; z /= p.length; const a = lotAxis(p);
    // lô căn góc đã vát sẵn trên mặt bằng CĐT (diện tích < 85% hình chữ nhật bao): không phải căn xẻ khe
    const ar = Math.abs(THREE.ShapeUtils.area(p.map(q => new THREE.Vector2(q[0], q[1])))); if (ar < .85 * a.len * a.wid) PRE.add(c); if (PRE.has(c) || CORNER.has(c)) continue;
    if (!rows.has(k)) rows.set(k, []); rows.get(k).push({ c, n, x, z, ux: a.ux, uz: a.uz, w: Math.min(a.wid, a.len) }) }
  for (const r of rows.values()) { if (r.length < 4) continue; r.sort((a, b) => a.n - b.n); const ws = r.map(u => u.w).sort((a, b) => a - b), med = ws[ws.length >> 1];
    const wide = u => u.w > med + 1.5 && u.w < med * 2.4;
    r.forEach((u, i) => { if (!wide(u)) return; for (const j of [i - 1, i + 1]) { const v = r[j]; if (!v || !wide(v)) continue; const dx = v.x - u.x, dz = v.z - u.z, dl = Math.hypot(dx, dz); if (dl > u.w + v.w) continue;
      out.set(u.c, { gx: dx / dl, gz: dz / dl, hw: med + .3 }); break } }) }
  // thứ tự căn trong từng lô (từ căn xẻ khe / đầu dãy tới căn xẻ khe kế tiếp)
  for (const r of rows.values()) { r.sort((a, b) => a.n - b.n); let j = 0; r.forEach((u, i) => { RUN.set(u.c, j++); const v = r[i + 1]; if (v && out.has(u.c) && out.has(v.c)) j = 0 }) }
  return out })();
function clipHalf(poly, gx, gz, c, keepLess) { const f = p => (p[0] * gx + p[1] * gz - c) * (keepLess ? 1 : -1), out = [];
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a), fb = f(b); if (fa <= 0) out.push(a); if ((fa < 0) !== (fb < 0) && fa !== fb) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } }
  return out }
const GARDENS = [], TOWERS = [];
for (const [code, t, poly, zone, dt] of data.lots) {
  const start = P_.length / 3;
  let cx = 0, cz = 0; poly.forEach(([x, z]) => { cx += X(x); cz += Z(z) }); cx /= poly.length; cz /= poly.length;
  // co nhẹ để tách từng căn
  // dãy nhà liền kề: chỉ co theo chiều sâu, giữ các căn liền mạch như phối cảnh (không hở khe giữa hai căn)
  const ax0 = lotAxis(poly.map(([x, z]) => [X(x), Z(z)])), dx0 = ax0.len >= ax0.wid ? [ax0.ux, ax0.uz] : [-ax0.uz, ax0.ux];
  let base = poly.map(([x, z]) => { const px = X(x) - cx, pz = Z(z) - cz, d = px * dx0[0] + pz * dx0[1], w = -px * dx0[1] + pz * dx0[0];
    return [cx + dx0[0] * d * .95 - dx0[1] * w * .995, cz + dx0[1] * d * .95 + dx0[0] * w * .995] });
  if (THREE.ShapeUtils.area(base.map(p => new THREE.Vector2(p[0], p[1]))) < 0) base = base.reverse();
  if (KHE.has(code)) { const k = KHE.get(code), pr = base.map(p => p[0] * k.gx + p[1] * k.gz), cut = Math.min(...pr) + k.hw * .97;
    if (Math.max(...pr) - cut > .8) { const g0 = poly.map(([x, z]) => [X(x), Z(z)]), gd = clipHalf(g0, k.gx, k.gz, cut - .25, false), hs = clipHalf(base, k.gx, k.gz, cut, true);
      if (hs.length >= 3) { base = hs; cx = 0; cz = 0; base.forEach(p => { cx += p[0]; cz += p[1] }); cx /= base.length; cz /= base.length }
      if (gd.length >= 3) GARDENS.push({ p: gd, gx: k.gx, gz: k.gz, cut: cut - .25 }) } }
  let tower = null; const CC = zone === 'TD' && CORNER.has(code);
  // căn góc lô chữ nhật trên mặt bằng CĐT thì giữ nguyên chữ nhật, không vát thêm (lô CĐT vẽ vát đã có sẵn hình vát)
  if (0 && CORNER.has(code) && !PRE.has(code) && base.length >= 4 && base.length <= 8) { const k = CORNER.get(code), sc = base.map(p => (p[0] - cx) * k.dx + (p[1] - cz) * k.dz);
    const ci = sc.indexOf(Math.max(...sc)), nb2 = [], N = base.length;
    const eMin = Math.min(...base.map((p, i) => Math.hypot(base[(i + 1) % N][0] - p[0], base[(i + 1) % N][1] - p[1])).filter(v => v > 1.5)), c = Math.min(3.2, eMin * .38);
    base.forEach((p, i) => { if (i !== ci) { nb2.push(p); return } const a = base[(i + N - 1) % N], b = base[(i + 1) % N], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      nb2.push([p[0] + (a[0] - p[0]) * c / la, p[1] + (a[1] - p[1]) * c / la], [p[0] + (b[0] - p[0]) * c / lb, p[1] + (b[1] - p[1]) * c / lb]) });
    base = nb2 }
  if (CORNER.has(code)) tower = { k: CORNER.get(code) };
  const AR = arch(zone, t, code), A = ARCH[t] || ARCH.Y, mk = AR.m === 'SHB/SHD' ? (code.split('-')[0] === 'TD' ? 'SHD' : 'SHB') : AR.m === 'SHA' ? 'LKE' : AR.m === 'ĐL' ? 'SL1' : AR.m, sl = unitSlot(mk, code), mau = mauOf(zone, t, code, poly), ax = lotAxis(base), hb = A.hb, isFront = (p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1; return Math.abs((dx * ax.ux + dz * ax.uz) / l) < .5 },
    top = CC ? base.map(p => [...p]) : inset(base, base.map((p, i) => isFront(p, base[(i + 1) % base.length]) ? MIN : 0)), h = hb + (A.man || MAN), vb = hb / h;
  const n = base.length; if (mau) MAUC.set(code, mau);
  const bk = (p, q, nx, nz) => quayLung(code, (p[0] + q[0]) / 2 + nx * 1.6 + W / 2, (p[1] + q[1]) / 2 + nz * 1.6 + H / 2);
  // chóp mái căn góc đã tắt (anh Hiếu 25/12/2026: "mái khuyết"): chóp che mã căn, trên căn hẹp trông như mái bị cắt
  if (0 && tower && (zone !== 'TD' || (!PRE.has(code) && parseInt(code.split('-')[1]) % 2))) {   // căn góc: Hưng Thịnh tháp mái chóp đá xám đen; Thời Đại xen kẽ mái chóp tối / mái bằng như phối cảnh CĐT
    const k = tower.k, pr = top.map(p => p[0] * k.dx + p[1] * k.dz), tp = clipHalf(top, k.dx, k.dz, Math.max(...pr) - ax.wid * .95, false);
    if (tp.length >= 3) TOWERS.push({ p: tp, y: h, hh: Math.min(3, ax.wid * .32) }) }
  // tường thân: chia theo bước cột; cạnh ngang lô (mặt tiền/mặt hậu) dùng mặt đứng, cạnh dọc dùng tường hồi
  for (let i = 0; i < n; i++) { const p = base[i], q = base[(i + 1) % n]; const dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz); if (len < .2) continue;
    let nx = dz / len, nz = -dx / len; if (((p[0] + q[0]) / 2 - cx) * nx + ((p[1] + q[1]) / 2 - cz) * nz < 0) { nx = -nx; nz = -nz }
    const fl = dx * nz - dz * nx < 0 ? 1 : 0;   // ảnh mặt tiền luôn đọc trái → phải khi nhìn từ ngoài phố
    const front = Math.abs((dx * ax.ux + dz * ax.uz) / len) < .5, img = front && sl >= 0 && !bk(p, q, nx, nz), col = front && !(sl >= 0 && !img) ? AR.f : AR.s, nb = CC ? Math.max(1, Math.round(len / 9)) : img ? 1 : Math.max(1, Math.round(len / (front ? A.bay : 4))), ua = len < 5 ? .32 : 0, ub = len < 5 ? .68 : 1, u0 = fl ? ub : ua, u1 = fl ? ua : ub;
    for (let k = 0; k < nb; k++) { const a0 = k / nb, a1 = (k + 1) / nb, x0 = p[0] + dx * a0, z0 = p[1] + dz * a0, x1 = p[0] + dx * a1, z1 = p[1] + dz * a1;
      quad([x0, 0, z0], [x1, 0, z1], [x1, hb, z1], [x0, hb, z0], [nx, 0, nz], CC ? [CUV(u0, 0), CUV(u1, 0), CUV(u1, vb), CUV(u0, vb)] : img ? [IU(sl, fl, 0), IU(sl, 1 - fl, 0), IU(sl, 1 - fl, vb), IU(sl, fl, vb)] : [[U(col, 0), 0], [U(col, 1), 0], [U(col, 1), 1], [U(col, 0), 1]]) } }
  // mái mansard: mặt nghiêng từ mép thân lên đỉnh lùi vào
  for (let i = 0; i < n; i++) { const p = base[i], q = base[(i + 1) % n], r = top[(i + 1) % n], s2 = top[i];
    const dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz); if (len < .2) continue;
    let nx = dz / len, nz = -dx / len; if (((p[0] + q[0]) / 2 - cx) * nx + ((p[1] + q[1]) / 2 - cz) * nz < 0) { nx = -nx; nz = -nz }
    const fl = dx * nz - dz * nx < 0 ? 1 : 0;   // ảnh mặt tiền luôn đọc trái → phải khi nhìn từ ngoài phố
    const front = Math.abs((dx * ax.ux + dz * ax.uz) / len) < .5, ny = front && !CC ? MIN / (A.man || MAN) : 0, nl = Math.hypot(nx, ny, nz), img = front && sl >= 0 && !bk(p, q, nx, nz), nb = CC ? Math.max(1, Math.round(len / 9)) : img ? 1 : front ? Math.max(1, Math.round(len / A.bay)) : 1, ua = len < 5 ? .32 : 0, ub = len < 5 ? .68 : 1, u0 = fl ? ub : ua, u1 = fl ? ua : ub;
    for (let k = 0; k < nb; k++) { const a0 = k / nb, a1 = (k + 1) / nb, L = (P, Q, a) => [P[0] + (Q[0] - P[0]) * a, P[1] + (Q[1] - P[1]) * a];
      const b0 = L(p, q, a0), b1 = L(p, q, a1), t1 = L(s2, r, a1), t0 = L(s2, r, a0), c = front ? AR.r : AR.s;
      quad([b0[0], hb, b0[1]], [b1[0], hb, b1[1]], [t1[0], h, t1[1]], [t0[0], h, t0[1]], [nx / nl, ny / nl, nz / nl], CC ? [CUV(u0, vb), CUV(u1, vb), CUV(u1, 1), CUV(u0, 1)] : img ? [IU(sl, fl, vb), IU(sl, 1 - fl, vb), IU(sl, 1 - fl, 1), IU(sl, fl, 1)] : [[U(c, 0), 0], [U(c, 1), 0], [U(c, 1), 1], [U(c, 0), 1]]) } }
  // mặt mái trên cùng (tô màu loại căn / tình trạng)
  { const v2 = top.map(p => new THREE.Vector2(p[0], p[1])), tr = THREE.ShapeUtils.triangulateShape(v2, []);
    const uw = [U(6, .5), .5]; for (const [a, b, c] of tr) tri([[top[a][0], h, top[a][1]], uw], [[top[b][0], h, top[b][1]], uw], [[top[c][0], h, top[c][1]], uw], [0, 1, 0]) }
  const cnt = P_.length / 3 - start;
  const area = Math.abs(THREE.ShapeUtils.area(poly.map(([x, z]) => new THREE.Vector2(x, z))));
  let tx = 0, tz = 0; top.forEach(p => { tx += p[0]; tz += p[1] }); tx /= top.length; tz /= top.length;
  const L = { zone: zone || '?', dt, poly, ax: lotAxis(top), code, t, i: lots.length, start, n: cnt, cx: tx, cz: tz, h, area, pre: code.split('-')[0], av: !!AVL[code], sd: !!SOLD[code], ck: !!CHK[code] };
  lots.push(L); byCode.set(code, L); vtx += cnt;
}
// sân vườn căn xẻ khe: thảm cỏ + hàng rào cây xanh thấp + cây bóng mát
if (GARDENS.length) { const gp = [], hp = [], tl = [];
  for (const G of GARDENS) { const p = G.p, tr = THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), []);
    for (const [a, b, c] of tr) for (const i of [a, b, c]) gp.push(p[i][0], .14, p[i][1]);
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], onCut = Math.abs(a[0] * G.gx + a[1] * G.gz - G.cut) < .05 && Math.abs(b[0] * G.gx + b[1] * G.gz - G.cut) < .05, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (onCut || l < .3) continue; hp.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, l, Math.atan2(b[1] - a[1], b[0] - a[0])]) }
    let mx = 0, mz = 0; p.forEach(q => { mx += q[0]; mz += q[1] }); mx /= p.length; mz /= p.length;
    const ux = -G.gz, uz = G.gx; let lo = 1e9, hi = -1e9; p.forEach(q => { const t = (q[0] - mx) * ux + (q[1] - mz) * uz; lo = Math.min(lo, t); hi = Math.max(hi, t) });
    const nT = hi - lo > 11 ? 2 : 1; for (let k = 0; k < nT; k++) { const t = nT === 1 ? 0 : (k ? .25 : -.25) * (hi - lo); tl.push([mx + ux * t, mz + uz * t]) } }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.computeVertexNormals();
  { const gm = new THREE.Mesh(gg, new THREE.MeshLambertMaterial({ color: 0x74a94c, side: THREE.DoubleSide })); ONLY3D.push(gm); scene.add(gm) }
  const o = new THREE.Object3D(), hedge = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .9, .35), new THREE.MeshLambertMaterial({ color: 0x3f6f2f }), hp.length);
  hp.forEach(([x, z, l, r], i) => { o.position.set(x, .45, z); o.rotation.set(0, -r, 0); o.scale.set(l, 1, 1); o.updateMatrix(); hedge.setMatrixAt(i, o.matrix) }); ONLY3D.push(hedge); scene.add(hedge);
  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.25, 0), new THREE.MeshLambertMaterial({ color: 0x4f8a3a, flatShading: true }), tl.length),
    trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.14, .18, 2.6, 5), new THREE.MeshLambertMaterial({ color: 0x7a5a3c }), tl.length);
  tl.forEach(([x, z], i) => { o.scale.set(1, 1, 1); o.rotation.set(0, i, 0); o.position.set(x, 1.3, z); o.updateMatrix(); trunk.setMatrixAt(i, o.matrix); o.position.set(x, 3.4, z); o.scale.set(1, 1.15, 1); o.updateMatrix(); crown.setMatrixAt(i, o.matrix) });
  ONLY3D.push(trunk, crown); scene.add(trunk, crown) }
// mái chóp tháp góc (phối cảnh CĐT): chóp bát giác đá xám đen trên căn góc Hưng Thịnh
if (TOWERS.length) { const tp = [];
  for (const T of TOWERS) { let mx = 0, mz = 0; T.p.forEach(q => { mx += q[0]; mz += q[1] }); mx /= T.p.length; mz /= T.p.length;
    const ap = [mx, T.y + T.hh, mz], eav = T.p.map(q => [q[0] + (q[0] - mx) * .08, T.y - .05, q[1] + (q[1] - mz) * .08]);
    for (let i = 0; i < eav.length; i++) tp.push(...eav[i], ...eav[(i + 1) % eav.length], ...ap) }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.computeVertexNormals();
  { const tm = new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ color: 0x3d434a, side: THREE.DoubleSide, flatShading: true })); ONLY3D.push(tm); scene.add(tm) } }
const merged = new THREE.BufferGeometry();
merged.setAttribute('position', new THREE.Float32BufferAttribute(P_, 3)); merged.setAttribute('normal', new THREE.Float32BufferAttribute(N_, 3));
merged.setAttribute('uv', new THREE.Float32BufferAttribute(U_, 2)); merged.setAttribute('color', new THREE.Float32BufferAttribute(C_, 3));
const lotOf = new Int32Array(vtx); lots.forEach(L => lotOf.fill(L.i, L.start, L.start + L.n));
const normals = merged.attributes.normal, colors = merged.attributes.color;
const mesh = new THREE.Mesh(merged, new THREE.MeshLambertMaterial({ vertexColors: true, map: facade }));
ONLY3D.push(mesh); scene.add(mesh);
const edges = new THREE.LineSegments(new THREE.EdgesGeometry(merged, 30), new THREE.LineBasicMaterial({ color: 0x5b5146, transparent: true, opacity: .35 }));
scene.add(edges);
// ---------- phân khu sắp mở bán (Vinh Hoa, Phú Quý, Lâm Viên): khối nhà dựng theo phối cảnh tổng thể CĐT, chưa có mã căn ----------
const QH = [];
let qhGeo = null;
if (data.meta.qh?.length) {
  P_.length = 0; N_.length = 0; U_.length = 0; C_.length = 0;
  for (const [t, z, poly] of data.meta.qh) {
    const b = poly.map(([x, zz]) => [X(x), Z(zz)]), h = t === 'Y' ? 14 : 11.5, s0 = P_.length / 3; let cx = 0, cz = 0; b.forEach(p => { cx += p[0]; cz += p[1] }); cx /= b.length; cz /= b.length;
    const col = t === 'Y' ? 11 : 3;
    for (let i = 0; i < b.length; i++) { const p = b[i], q = b[(i + 1) % b.length], dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz); if (len < .2) continue;
      let nx = dz / len, nz = -dx / len; if (((p[0] + q[0]) / 2 - cx) * nx + ((p[1] + q[1]) / 2 - cz) * nz < 0) { nx = -nx; nz = -nz }
      quad([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], h, q[1]], [p[0], h, p[1]], [nx, 0, nz], [[U(col, 0), 0], [U(col, 1), 0], [U(col, 1), 1], [U(col, 0), 1]]) }
    const uw = [U(6, .5), .5]; quad([b[0][0], h, b[0][1]], [b[1][0], h, b[1][1]], [b[2][0], h, b[2][1]], [b[3][0], h, b[3][1]], [0, 1, 0], [uw, uw, uw, uw]);
    QH.push({ t, z, s: s0, n: P_.length / 3 - s0 }) }
  qhGeo = new THREE.BufferGeometry();
  qhGeo.setAttribute('position', new THREE.Float32BufferAttribute(P_, 3)); qhGeo.setAttribute('normal', new THREE.Float32BufferAttribute(N_, 3));
  qhGeo.setAttribute('uv', new THREE.Float32BufferAttribute(U_, 2)); qhGeo.setAttribute('color', new THREE.Float32BufferAttribute(C_, 3));
  { const qm = new THREE.Mesh(qhGeo, new THREE.MeshLambertMaterial({ vertexColors: true, map: facade })); ONLY3D.push(qm); scene.add(qm) }
  scene.add(ONLY3D[ONLY3D.push(new THREE.LineSegments(new THREE.EdgesGeometry(qhGeo, 30), new THREE.LineBasicMaterial({ color: 0x5b5146, transparent: true, opacity: .3 }))) - 1]);
}
function paintQH() { if (!qhGeo) return; const cA = qhGeo.attributes.color, nA = qhGeo.attributes.normal;
  for (const q of QH) { const r = new THREE.Color(TYPE[q.t].roof);
    for (let k = q.s; k < q.s + q.n; k++) { const c = nA.getY(k) > .99 ? r : WHITE; cA.setXYZ(k, c.r, c.g, c.b) } }
  cA.needsUpdate = true }
$('nLots').textContent = VN(lots.length) + ' căn';

let mode = (Object.keys(AVL).length + Object.keys(SOLD).length) ? 'mo-ban' : 'kt', sel = -1, hov = -1;
// màu mái thật theo phối cảnh CĐT: Thời Đại mái bằng màu be, Hưng Thịnh mái mansard xám đá
const ROOF_TD = new THREE.Color(0xd8cdbb), ROOF_HT = new THREE.Color(0xc9bba6);
function roofCol(L) {
  if (L.i === sel) return SEL;
  if (mode === 'mo-ban') return L.av ? AV : L.sd ? SD : L.ck ? CK : new THREE.Color(TYPE[L.t].roof);   // căn chưa lên bảng hàng giữ màu loại căn của CĐT
  if (mode === 'kt') return new THREE.Color(TYPE[L.t].roof);   // giữ mặt tiền kiến trúc, mái tô màu loại căn theo mặt bằng CĐT (liền kề vàng · shop xanh · song lập tím · đơn lập hồng)
  if (L.sd) return SD;
  return new THREE.Color(TYPE[L.t].roof);
}
function paint(L) {
  const r = roofCol(L), w = L.i === sel ? SEL : WHITE;
  const hv = L.i === hov ? 1.12 : 1;
  for (let k = L.start; k < L.start + L.n; k++) {
    const c = normals.getY(k) > .99 ? r : w;
    colors.setXYZ(k, Math.min(1, c.r * hv), Math.min(1, c.g * hv), Math.min(1, c.b * hv));
  }
}
function paintAll() { lots.forEach(paint); colors.needsUpdate = true; paintQH(); legend(); drawRoofs() }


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
// mặt bằng 2D: trục lô theo cạnh dài nhất (căn góc vát không bị xoay chéo chữ), tâm = trọng tâm hình lô
function truc2(L) { if (L._t2) return L._t2; const P = L.poly.map(([x, z]) => [X(x), Z(z)]); let S = 0, cx = 0, cz = 0, m = 0, ux = L.ax.ux, uz = L.ax.uz;
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], k = a[0] * b[1] - b[0] * a[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); S += k; cx += (a[0] + b[0]) * k; cz += (a[1] + b[1]) * k; if (l > m) { m = l; ux = (b[0] - a[0]) / l; uz = (b[1] - a[1]) / l } });
  cx /= 3 * S; cz /= 3 * S; let c = ux * L.ax.ux + uz * L.ax.uz; if (Math.abs(c) < .707) { [ux, uz] = [-uz, ux]; c = ux * L.ax.ux + uz * L.ax.uz } if (c < 0) { ux = -ux; uz = -uz }
  const d = (a, b) => { const v = P.map(p => p[0] * a + p[1] * b); return Math.max(...v) - Math.min(...v) };
  return L._t2 = { cx, cz, ux, uz, len: d(ux, uz), wid: d(-uz, ux) } }
function atlas(list, CW, CH, linesOf, cdt) {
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
      const m2 = cdt === 'mb2', A = m2 ? truc2(L) : L.ax, tam = m2 ? A : L, vx = -A.uz, vz = A.ux; let w = Math.min(A.len * .9, A.wid * .92 * CW / CH), h = w * CH / CW;
      if (cdt === 'mb2') { const P = L.poly.map(([x, z]) => [X(x), Z(z)]), trong = (x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k };   // căn góc vát: thu chữ cho nằm gọn trong lô
        for (let n = 0; n < 9 && ![[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([s, t]) => trong(tam.cx + (A.ux * s * w * .84 + vx * t * h * .84) / 2, tam.cz + (A.uz * s * w * .84 + vz * t * h * .84) / 2)); n++) { w *= .93; h *= .93 } }
      const y = m2 ? .4 : L.h + .1, cx = tam.cx, cz = tam.cz, base = pos.length / 3;
      for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pos.push(cx + A.ux * s * w / 2 + vx * t * h / 2, y, cz + A.uz * s * w / 2 + vz * t * h / 2);
      const u0 = x0 / cn.width, u1 = (x0 + CW) / cn.width, v0 = 1 - (y0 + CH) / cn.height, v1 = 1 - y0 / cn.height;
      uv.push(u0, v1, u1, v1, u1, v0, u0, v0); idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const t = new THREE.CanvasTexture(cn); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.renderOrder = 2; m.userData.cdt = cdt === true; m.userData.mb2 = cdt === 'mb2'; scene.add(m); roofMeshes.push(m);
  }
}
function drawRoofs() {
  roofMeshes.forEach(m => { scene.remove(m); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose() }); roofMeshes.length = 0;
  const priced = mode === 'mo-ban' ? lots.filter(L => L.av && tttd(AVL[L.code])) : [];
  const ps = new Set(priced);
  // mã căn + diện tích đất ngay bên dưới cho dễ nhìn
  const dtTxt = L => { const v = AVL[L.code]?.dt || L.dt; return v ? (+v).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' m²' : '' };
  const LB = L => { const c = L.sd ? '#3d3f44' : '#1c1d21', d = dtTxt(L); return d ? [[L.code, c, .32, .4], [d, '#5a4a36', .74, .32]] : [[L.code, c, .5, .42]] };
  const CDT = L => true;   // mặt bằng 2D: TMB 12/12 của CĐT in sẵn mã căn, diện tích cả 6 phân khu nên không in đè
  atlas(lots.filter(L => !ps.has(L) && CDT(L)), 128, 64, LB, true);
  atlas(lots.filter(L => !ps.has(L) && !CDT(L)), 128, 64, LB);
  if (0) atlas([], 128, 64, L => { const c = L.sd ? '#3d3f44' : '#1c1d21', d = dtTxt(L); return d ? [[L.code, c, .32, .4], [d, '#5a4a36', .74, .32]] : [[L.code, c, .5, .42]] });
  // mặt bằng 2D: căn trên bảng hàng tô kín xanh (còn) / vàng (check) / xám (đã bán), in lại mã căn + DT đất (anh Hiếu 25/12/2026); căn khác giữ bản vẽ CĐT
  const tt = mode === 'mo-ban' ? lots.filter(L => L.av || L.ck || L.sd) : [];
  if (tt.length) { const pos = [], col = [];
    for (const L of tt) { const c = L.sd ? SD : L.ck ? CK : AV, v2 = L.poly.map(([x, z]) => new THREE.Vector2(X(x), Z(z)));
      for (const f of THREE.ShapeUtils.triangulateShape(v2, [])) for (const k of f) { pos.push(v2[k].x, .3, v2[k].y); col.push(c.r, c.g, c.b) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.renderOrder = 1; m.userData.mb2 = true; scene.add(m); roofMeshes.push(m);
    atlas(tt, 256, 128, L => { const d = dtTxt(L); return d ? [[L.code, '#14161a', .32, .4], [d, '#14161a', .74, .34]] : [[L.code, '#14161a', .5, .42]] }, 'mb2') }
  // căn còn hàng: mã căn + ô đỏ giá TTTĐ
  atlas(priced, 256, 84, L => [[L.code + (dtTxt(L) ? ' · ' + dtTxt(L) : ''), '#1c1d21', .28, .44], [ty(tttd(AVL[L.code])), '#fff', .74, .4]], true);
}
// ---------- căn bảng hàng giấu số (VD LV16-2x): khoanh viền xanh quanh đoạn căn có thể, giá trong ô tròn như căn khác (anh Hiếu 26/12/2026) ----------
const ty3 = n => (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 3 }) + ' tỷ';
const AN = (quy.an || []).map(a => ({ n: 1, ...a, ds: a.lo.map(c => byCode.get(c)).filter(Boolean) })), anVien = [];
{ const ve = L => L.poly.map(([x, z]) => [X(x), Z(z)]);
  const ke = (a, b) => (+a.code.split('-')[1] - +b.code.split('-')[1]) % 2 === 0 && ve(a).filter(p => ve(b).some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.2)).length >= 2;   // chung vách, cùng một dãy
  const bao = P => { P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), nua = Q => { const h = []; for (const p of Q) { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p) } h.pop(); return h }; return [...nua(P), ...nua(P.reverse())] };
  const v2 = [], v3 = [], n2 = [], n3 = [], da = new Map(), so = L => +L.code.split('-')[1];
  for (const a of AN) { if (!a.ds.length) continue;
    // bôi cả đoạn cùng chục cùng diện tích (6x: 61, 63 … 69), chọn phía đường có nhiều căn khớp hơn
    const L0 = a.ds[0], ch = Math.floor(so(L0) / 10), le = a.ds.filter(L => so(L) % 2).length, ph = le * 2 >= a.ds.length ? 1 : 0;
    const kh0 = L0.pre + ch + ph + L0.dt, hep = a.ma_an && !da.has(kh0), s0 = Math.min(...a.ds.map(so)), s1 = Math.max(...a.ds.map(so));   // bảng hàng ghi sẵn khoảng số (1-5): chỉ bôi đúng khoảng đó
    const cum = lots.filter(L => (!hep || (so(L) >= s0 && so(L) <= s1)) && L.pre === L0.pre && Math.floor(so(L) / 10) === ch && so(L) % 2 === ph && +L.dt === +L0.dt && !SOLD[L.code]);
    const con = cum.length ? [...cum] : [...a.ds], doan = [];
    while (con.length) { const d = [con.shift()]; for (let k = 0; k < d.length; k++) for (let i = con.length - 1; i >= 0; i--) if (ke(d[k], con[i])) d.push(con.splice(i, 1)[0]); doan.push(d) }
    doan.sort((x, y) => y.length - x.length); const D = doan[0].sort((x, y) => +x.code.split('-')[1] - +y.code.split('-')[1]);
    const kh = kh0 + (hep ? '|' + a.ma_an : ''), moi = !da.has(kh); if (moi) da.set(kh, []); da.get(kh).push(a); a.D = D; a.ds = [...new Set([...cum, ...a.ds])];
    a.m = D[D.length >> 1]; a.loai ||= TYPE[a.m.t].name;
    if (!moi) continue;
    for (const d of doan) { const p = bao(d.flatMap(ve)), y3 = Math.max(...d.map(L => L.h)) + .5, w = 1.3;
      for (const [v, y] of [[n2, .55], [n3, y3 - .1]]) for (let i = 1; i < p.length - 1; i++) for (const q of [p[0], p[i], p[i + 1]]) v.push(q[0], y, q[1]);
      for (const [v, y] of [[v2, .6], [v3, y3]]) for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / l * w / 2, uz = (B[1] - A[1]) / l * w / 2, nx = -uz, nz = ux;
        const a0 = [A[0] - ux, A[1] - uz], b0 = [B[0] + ux, B[1] + uz];   // kéo dài nửa nét để góc khít
        v.push(a0[0] - nx, y, a0[1] - nz, b0[0] - nx, y, b0[1] - nz, b0[0] + nx, y, b0[1] + nz, a0[0] - nx, y, a0[1] - nz, b0[0] + nx, y, b0[1] + nz, a0[0] + nx, y, a0[1] + nz) } } }
  // nhiều căn cùng một đoạn: chia ô giá đều dọc đoạn cho khỏi đè nhau
  for (const ds of da.values()) ds.forEach((a, i) => { const D = a.D, t = (i + .5) / ds.length * D.length - .5, k = Math.max(0, Math.min(D.length - 1, Math.floor(t))), A = D[k], B = D[Math.min(D.length - 1, k + 1)], f = Math.max(0, t - k);
    a.m = D[Math.max(0, Math.min(D.length - 1, Math.round(t)))]; a.o = { cx: A.cx + (B.cx - A.cx) * f, cz: A.cz + (B.cz - A.cz) * f } });
  for (const [v, phang, mo] of [[n2, true, .38], [n3, false, .5], [v2, true, 1], [v3, false, 1]]) { if (!v.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: mo < 1 ? 0x22c55e : 0x0b9f4a, opacity: mo, side: THREE.DoubleSide, transparent: true, depthWrite: false })); m.renderOrder = mo < 1 ? 2 : 3; m.userData.phang = phang; m.visible = false; scene.add(m); anVien.push(m) } }
// ---------- biển giá nổi trên căn (như sa bàn Phố Hiến): nền trắng, viền đỏ, số giá to ----------
const JH = new Set(['JH', 'JOYHOMES']), laJH = q => !!q && [q, ...(q.offers || [])].some(o => JH.has(o.src));   // quỹ F1 của anh Hiếu: ô giá nền đỏ, chữ trắng (28/12/2026); không ghi tên ra trang
const badges = [], GW = 350, BR = 4.7, BC = BR * 136 / GW;   // ô giá ở mặt bằng 2D: 4,7 m × 1,8 m, vừa căn 5 m
{ const stickR = new THREE.MeshBasicMaterial({ color: 0xd7261e }), stickY = new THREE.MeshBasicMaterial({ color: 0xf2b705 });
  const stickG = new THREE.CylinderGeometry(.35, .35, 1, 6);
  for (const { L, a } of [...lots.map(L => ({ L })), ...AN.filter(a => a.m).map(a => ({ L: a.m, a }))]) {
    const q = a ? null : AVL[L.code] || CHK[L.code], gia = a ? a.gia : q && (AVL[L.code] ? tttd(q) : (q.bg?.tttd || q.gia));
    if (!gia || (!a && SOLD[L.code])) continue;
    const chk = !a && !AVL[L.code], jh = !chk && laJH(a || q), cn = document.createElement('canvas'); const g = cn.getContext('2d');
    const t = (gia / 1e9).toFixed(2).replace('.', ',') + (a?.n > 1 ? ' ×' + a.n : '');
    // mọi ô giá cùng một cỡ khung, cỡ chữ (anh Hiếu yêu cầu 28/12/2026)
    cn.width = GW; cn.height = 136; let px = 112; const F = () => '800 ' + px + 'px "Be Vietnam Pro",Arial,sans-serif'; g.font = F(); while (g.measureText(t).width > GW - 44 && px > 40) { px -= 2; g.font = F() }
    g.fillStyle = chk ? '#fff6cc' : jh ? '#d7261e' : '#fff'; g.strokeStyle = chk ? '#f2b705' : '#d7261e'; g.lineWidth = 12;
    g.beginPath(); g.roundRect(7, 7, cn.width - 14, 122, 44); g.fill(); g.stroke();
    g.fillStyle = chk ? '#8a6a00' : jh ? '#fff' : '#c8102e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, cn.width / 2, 74);
    const tex = new THREE.CanvasTexture(cn); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, depthTest: false }));
    sp.center.set(.5, 0); sp.renderOrder = 6; sp.userData.lot = L.i; sp.userData.nh = [t, chk ? 'check' : 'con']; scene.add(sp);
    const st = new THREE.Mesh(stickG, chk ? stickY : stickR); st.renderOrder = 5; scene.add(st);
    badges.push({ sp, st, L, a, o: a?.o || L, kw: cn.width / 512 });
  }
}
let locTap = null; const locVien = [], maO = b => b.a ? b.a.ma : b.L.code, khopO = b => locTap && locTap.has(maO(b)) ? 1 : 0;
// ô giá dán sát mép trước căn, không chừa khoảng trống; cụm căn giấu số thì sát viền xanh
function viTriGia(b) { if (b.p2) return b.p2; const mt = matTien(b.L), f = mt.f, nua = (Math.abs(f.x) * BR + Math.abs(f.z) * BC) / 2, k = f.sau + (b.a ? .75 : .12) + nua, ng = (Math.abs(f.z) * BR + Math.abs(f.x) * BC) / 2;
  const l = b.a ? -(b.o.cx - mt.cx) * f.z + (b.o.cz - mt.cz) * f.x : mt.t1 - mt.t0 > 2 * ng ? Math.max(mt.t0 + ng, Math.min(mt.t1 - ng, mt.lech)) : mt.lech;
  return b.p2 = { x: mt.cx + f.x * k - f.z * l, z: mt.cz + f.z * k + f.x * l, f } }
// ô xanh kích thước in trong ảnh nền mà bị ô giá đè: che chỗ cũ bằng màu vỉa hè, vẽ lại ngay phía ngoài ô giá
const kichDoi = [];
function doiKichThuoc() {
  const G = badges.filter(b => b.a || !SOLD[b.L.code]).map(viTriGia), kho = new Map();
  const de = (x, z, w, c, s, g) => { const a = w / 2 + .1, h = 1.2, dx = g.x - x, dz = g.z - z, A = BR / 2, B = BC / 2;   // hai hình chữ nhật có chạm nhau không (trục tách)
    return Math.abs(dx) < A + Math.abs(c) * a + Math.abs(s) * h && Math.abs(dz) < B + Math.abs(s) * a + Math.abs(c) * h && Math.abs(dx * c + dz * s) < a + A * Math.abs(c) + B * Math.abs(s) && Math.abs(-dx * s + dz * c) < h + A * Math.abs(s) + B * Math.abs(c) };
  const tam = (w, h, x, y, z, g, m, o) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), m); q.rotation.y = -g; q.position.set(x, y, z); q.renderOrder = o; scene.add(q); kichDoi.push(q) };
  const che = new THREE.MeshBasicMaterial({ color: 0xfcf3ea, depthTest: false, depthWrite: false, transparent: true });
  for (const [t, mx, mz, do_, w] of KTHUOC) { const x = X(mx), z = Z(mz), g = do_ * Math.PI / 180, c = Math.cos(g), s = Math.sin(g), gan = G.filter(p => Math.abs(p.x - x) < 24 && Math.abs(p.z - z) < 24), d = gan.find(p => de(x, z, w, c, s, p)); if (!d) continue;
    let k = 0, mx2 = 0, mz2 = 0;
    if (Math.abs(d.f.x) > .7) {   // dãy quay ngang: dời ra ngoài sẽ đè tên đường, nên trượt dọc dãy sang căn bên cùng diện tích nếu còn chỗ
      const lo = (a, b) => lots.find(L => Math.abs(L.cx - a) < 25 && Math.abs(L.cz - b) < 25 && trongLo(L.poly.map(([u, v]) => [X(u), Z(v)]), a - d.f.x * 5, b - d.f.z * 5)), L0 = lo(x, z);
      for (let i = 2; L0 && i < 40 && !mx2 && !mz2; i++) for (const e of [i * .5, -i * .5]) { const a = x - d.f.z * e, b = z + d.f.x * e, L = lo(a, b); if (L && L.pre === L0.pre && L.dt === L0.dt && !gan.some(p => de(a, b, w, c, s, p)) && !KTHUOC.some(q => q[1] !== mx && Math.hypot(X(q[1]) - a, Z(q[2]) - b) < (q[4] + w) / 2 + .3)) { mx2 = a - x; mz2 = b - z; break } } }
    if (!mx2 && !mz2) while (k < 9 && gan.some(p => de(x + d.f.x * k, z + d.f.z * k, w, c, s, p))) k += .1;
    if (!kho.has(t)) { const cn = document.createElement('canvas'), v = cn.getContext('2d'); cn.width = Math.round(w / 2.2 * 86); cn.height = 86; v.fillStyle = '#006ec8'; v.beginPath(); v.roundRect(0, 0, cn.width, 86, 16); v.fill(); v.fillStyle = '#fff'; v.font = '700 72px Inter,"Be Vietnam Pro",Arial,sans-serif'; v.textAlign = 'center'; v.textBaseline = 'middle'; v.fillText(t.replace('x', '×'), cn.width / 2, 47, cn.width - 24);
      const tx = new THREE.CanvasTexture(cn); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; kho.set(t, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false })) }
    tam(w + .3, 2.5, x, .45, z, g, che, 1); tam(w, 2.2, x + d.f.x * k + mx2, .5, z + d.f.z * k + mz2, g, kho.get(t), 4) }
}
function placeBadges() {
  if (FLAT && !kichDoi.length && badges.length) doiKichThuoc();
  for (const m of kichDoi) m.visible = FLAT;
  const d = camera.position.distanceTo(controls.target) / (FLAT ? KF() / .82 : 1);
  const w = Math.max(14, Math.min(170, (d < 700 ? d : Math.sqrt(700 * d)) * .045)), h = w * 136 / 512, lift = FLAT ? 1 : Math.max(8, w * .35);
  const show = d < 6500;
  for (const m of anVien) m.visible = m.userData.phang === FLAT;
  for (const b of badges) {
    const vis = show && (b.a || !SOLD[b.L.code]); b.sp.visible = vis; b.st.visible = vis && !FLAT;
    if (!vis) continue;
    let to = khopO(b) ? 1.3 : 1, bw = w * b.kw * to, bh = h * to, mt = null;
    if (FLAT) { bw = BR; bh = BC }   // bằng nhau hết, gọn trong mặt tiền căn 5 m, không lấn sang căn bên (anh Hiếu 28/12/2026)
    b.sp.scale.set(bw, bh, 1); b.sp.center.set(.5, FLAT ? .5 : 0);
    if (FLAT) { const p = viTriGia(b); b.sp.position.set(p.x, .8, p.z) } else b.sp.position.set(b.o.cx, b.L.h + lift, b.o.cz);
    b.st.scale.set(Math.max(.4, w / 40), lift, Math.max(.4, w / 40)); b.st.position.set(b.o.cx, b.L.h + lift / 2, b.o.cz);
  }
  if (locTap) badges.sort((a, b) => khopO(b) - khopO(a));   // căn khớp lọc: ô giá to hơn, được giữ chỗ trước
  for (const m of locVien) m.visible = m.userData.phang === FLAT;
  // ô giá không được chồng nhau: chiếu lên màn hình, ô nào đè ô đã đặt thì ẩn (phóng gần sẽ hiện lại)
  const ph = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), v = new THREE.Vector3(), da = [];
  for (const b of badges) { if (!b.sp.visible) continue;
    v.copy(b.sp.position).project(camera); const x = v.x, y = v.y;
    v.copy(b.sp.position).addScaledVector(ph, b.sp.scale.x / 2).addScaledVector(up, b.sp.scale.y / 2).project(camera); const hw = Math.abs(v.x - x) * (FLAT ? 1 : 1.08), hh = Math.abs(v.y - y) * (FLAT ? 1 : 1.1);
    if (da.some(q => Math.abs(q[0] - x) < q[2] + hw && Math.abs(q[1] - y) < q[3] + hh)) { b.sp.visible = false; b.st.visible = false } else da.push([x, y, hw, hh]) }
}


// ---------- đường: thảm nhựa, vỉa hè, dải phân cách, vạch kẻ làn, xe chạy ----------
// ranh dự án (mét mặt bằng, cùng RANH trong tools/king_park_duong.py): cây, dải phân cách, xe chỉ dựng phần đường nằm trong ranh
const RANH = [[293.4,2134.1],[296.8,1967.4],[316.8,1800.7],[350.1,1650.6],[391.8,1500.6],[446.8,1367.2],[516.9,1217.1],[608.6,1100.4],[733.6,1008.7],[817.0,908.7],[883.7,800.3],[908.7,741.9],[950.4,666.9],[1067.1,541.9],[1167.1,441.8],[1258.8,350.1],[1350.5,280.1],[1433.9,253.4],[1500.6,246.8],[1592.3,258.4],[1717.3,308.4],[1817.3,383.5],[1917.4,463.5],[2009.1,511.9],[2100.8,550.2],[2234.2,591.9],[2334.2,641.9],[2467.6,716.9],[2601.0,800.3],[2669.3,847.0],[2530.9,1022.0],[2484.3,1000.4],[2425.9,1043.7],[2294.2,1007.0],[2172.5,1230.5],[2367.6,1358.8],[2551.0,1508.9],[2601.0,1553.9],[2801.0,1483.9],[2947.8,1809.0],[3112.8,1725.6],[3251.2,1859.0],[3369.6,1975.7],[3034.5,2230.8],[2964.4,2120.8],[2842.7,1930.7],[2792.7,1967.4],[2817.7,2067.4],[2826.1,2192.5],[2721.0,2269.2],[2662.7,2150.8],[2671.0,2047.4],[2559.3,2134.1],[2614.3,2209.2],[2517.6,2277.5],[2359.2,2402.6],[2209.2,2199.2],[1425.5,2202.5],[1425.5,1567.3],[1392.2,1417.2],[1408.9,1292.1],[1358.8,1333.8],[1208.8,1133.8],[1162.1,1152.1],[1133.8,1120.4],[958.7,1167.1],[800.3,1250.5],[716.9,1333.8],[675.3,1333.8],[616.9,1433.9],[558.5,1550.6],[508.5,1667.3],[473.5,1742.3],[533.5,1752.3],[628.6,1725.6],[648.6,1777.3],[575.2,1810.7],[591.9,1844.0],[500.2,1909.0],[416.8,1984.1],[375.1,2067.4],[363.5,2135.8]];
const trongRanh = (x, z) => { let v = false; for (let i = 0, j = RANH.length - 1; i < RANH.length; j = i++) { const [a, b] = RANH[i], [c, d] = RANH[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) v = !v } return v };
function catRanh(p) {   // đoạn dài nhất nằm trong ranh
  let nhat = [], nay = []; const day = q => { if (trongRanh(q[0], q[1])) nay.push(q); else { if (nay.length > nhat.length) nhat = nay; nay = [] } };
  for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [c, d] = p[i + 1], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 4)); for (let k = 0; k < n; k++) day([a + (c - a) * k / n, b + (d - b) * k / n]) }
  day(p[p.length - 1]); if (nay.length > nhat.length) nhat = nay;
  return p.every(q => trongRanh(q[0], q[1])) ? p : nhat }
const ROADS = (data.meta.roads || []).map(r => {
  const pts = catRanh(r.p).map(([x, z]) => new THREE.Vector2(X(x), Z(z))), w = r.w;
  const div = w >= 32, med = div ? (w >= 40 ? 4 : 3) : 0;
  const sw = w <= 10 ? 1.8 : w * (div ? .16 : .22);
  const cw = div ? (w - 2 * sw - med) / 2 : w - 2 * sw;
  const n = div ? Math.max(2, Math.floor(cw / 3.1)) : (cw >= 12 ? 4 : 2);
  const segs = []; let L = 0;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = a.distanceTo(b); if (l < .1) continue;
    segs.push({ a, l, s0: L, ux: (b.x - a.x) / l, uz: (b.y - a.y) / l }); L += l }
  return { ...r, pts, w, div, med, sw, cw, n, segs, L };
}).filter(r => r.segs.length);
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
const roadGrp = new THREE.Group(); scene.add(roadGrp); ONLY3D.push(roadGrp);
{ // lòng đường, vỉa hè màu kem và kích thước lô đã vẽ sẵn trong ảnh nền (tools/king_park_duong.py), KHÔNG phủ nhựa đường đen lên nữa (anh Hiếu yêu cầu 27/12/2026)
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

// Giá dự kiến theo dãy đã gỡ hết (anh Hiếu yêu cầu 26/12/2026): chỉ hiện giá căn có trên bảng hàng.
// hướng mặt trước của lô (phía lòng đường): ngược phía dãy lưng; sau = nửa chiều sâu lô
// bề rộng mép trước của lô (căn góc vát chỉ tính đoạn còn lại) và độ lệch tâm đoạn đó so với tâm lô
const trongLo = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k };
function matTien(c) { if (c._tien) return c._tien; const g = matTruoc(c), T = truc2(c), sg = g.x * T.ux + g.z * T.uz >= 0 ? 1 : -1, f = { x: T.ux * sg, z: T.uz * sg }, P = c.poly.map(([x, z]) => [X(x) - T.cx, Z(z) - T.cz]), t = p => -p[0] * f.z + p[1] * f.x, s = p => p[0] * f.x + p[1] * f.z;
  const gan = lots.filter(L => L !== c && Math.abs(L.cx - c.cx) < 40 && Math.abs(L.cz - c.cz) < 40).map(L => L.poly.map(([x, z]) => [X(x), Z(z)]));   // phía đó là lô khác thì quay sang phía có đường
  for (const [a, b] of [[f.x, f.z], [-f.x, -f.z], [-f.z, f.x], [f.z, -f.x]]) { const k = Math.max(...P.map(p => p[0] * a + p[1] * b)) + 4; if (!gan.some(q => trongLo(q, T.cx + a * k, T.cz + b * k))) { f.x = a; f.z = b; break } }
  f.sau = Math.max(...P.map(s)); let e = P.filter(p => s(p) > f.sau - 1).map(t), a = Math.min(...e), b = Math.max(...e); if (b - a < 4) { e = P.map(t); a = Math.min(...e); b = Math.max(...e) }
  const tt = P.map(t); return c._tien = { f, t0: Math.min(...tt), t1: Math.max(...tt), cx: T.cx, cz: T.cz, rong: b - a, lech: (a + b) / 2 } }
function matTruoc(c) { if (c._mt) return c._mt; const ax = c.ax, nb = lots.filter(L => L.pre !== c.pre && Math.abs(L.cx - c.cx) < 25 && Math.abs(L.cz - c.cz) < 25 && Math.hypot(L.cx - c.cx, L.cz - c.cz) < 25);
  let sg = 1; if (nb.length) { const mx = nb.reduce((s, L) => s + L.cx, 0) / nb.length, mz = nb.reduce((s, L) => s + L.cz, 0) / nb.length; sg = (c.cx - mx) * ax.ux + (c.cz - mz) * ax.uz >= 0 ? 1 : -1 }
  if (!nb.length && c.pre === 'LV17') sg = -1;   // dãy một mặt đường: mặt trước quay ra đường Lam Viên 17, không phải phía vườn
  const pr = c.poly.map(([x, z]) => (X(x) - c.cx) * ax.ux + (Z(z) - c.cz) * ax.uz);
  return c._mt = { x: ax.ux * sg, z: ax.uz * sg, sau: sg > 0 ? Math.max(...pr) : -Math.min(...pr) } }
// ---------- 8 tòa chung cư hai bên Đại lộ Di Sản: khối kính 3D (anh Hiếu yêu cầu 25/12/2026) ----------
// Viền dò theo hình tòa in trên tổng mặt bằng CĐT (mét sa bàn). CĐT chưa công bố số tầng: cao 25 tầng × 3,3 m là MINH HỌA.
const CC_TOA = [[[1713.3,1580.0],[1713.3,1608.7],[1713.3,1608.7],[1713.3,1625.7],[1689.3,1625.7],[1689.3,1645.0],[1713.3,1645.0],[1713.3,1662.0],[1713.3,1662.0],[1713.3,1673.0],[1717.0,1673.0],[1717.0,1690.0],[1694.3,1690.0],[1694.3,1673.0],[1693.3,1673.0],[1693.3,1662.0],[1680.0,1662.0],[1680.0,1645.0],[1680.0,1645.0],[1680.0,1625.7],[1680.0,1625.7],[1680.0,1608.7],[1692.0,1608.7],[1692.0,1580.0]],[[1810.3,1580.0],[1810.3,1589.0],[1807.7,1589.0],[1807.7,1608.3],[1821.3,1608.3],[1821.3,1624.3],[1817.7,1624.3],[1817.7,1635.0],[1821.3,1635.0],[1821.3,1647.3],[1821.3,1647.3],[1821.3,1655.7],[1817.7,1655.7],[1817.7,1661.7],[1808.0,1661.7],[1808.0,1681.0],[1811.7,1681.0],[1811.7,1686.0],[1806.7,1686.0],[1806.7,1690.0],[1798.7,1690.0],[1798.7,1686.0],[1784.3,1686.0],[1784.3,1681.0],[1784.3,1681.0],[1784.3,1661.7],[1784.3,1661.7],[1784.3,1655.7],[1784.3,1655.7],[1784.3,1647.3],[1797.3,1647.3],[1797.3,1635.0],[1797.3,1635.0],[1797.3,1624.3],[1784.3,1624.3],[1784.3,1608.3],[1784.3,1608.3],[1784.3,1589.0],[1784.3,1589.0],[1784.3,1580.0]],[[1702.7,1732.7],[1702.7,1738.3],[1717.0,1738.3],[1717.0,1761.3],[1717.0,1761.3],[1717.0,1778.3],[1688.3,1778.3],[1688.3,1790.3],[1706.7,1790.3],[1706.7,1801.3],[1717.0,1801.3],[1717.0,1814.7],[1717.0,1814.7],[1717.0,1842.7],[1692.3,1842.7],[1692.3,1814.7],[1680.0,1814.7],[1680.0,1801.3],[1680.0,1801.3],[1680.0,1790.3],[1680.0,1790.3],[1680.0,1778.3],[1680.0,1778.3],[1680.0,1761.3],[1692.3,1761.3],[1692.3,1738.3],[1689.7,1738.3],[1689.7,1732.7]],[[1810.7,1732.7],[1810.7,1738.0],[1808.3,1738.0],[1808.3,1759.7],[1821.3,1759.7],[1821.3,1767.3],[1821.3,1767.3],[1821.3,1777.0],[1821.3,1777.0],[1821.3,1802.3],[1821.3,1802.3],[1821.3,1814.3],[1809.7,1814.3],[1809.7,1837.3],[1810.7,1837.3],[1810.7,1842.7],[1788.0,1842.7],[1788.0,1837.3],[1784.3,1837.3],[1784.3,1814.3],[1784.3,1814.3],[1784.3,1802.3],[1797.7,1802.3],[1797.7,1777.0],[1788.0,1777.0],[1788.0,1767.3],[1784.3,1767.3],[1784.3,1759.7],[1784.3,1759.7],[1784.3,1738.0],[1791.7,1738.0],[1791.7,1732.7]],[[1702.0,1908.0],[1702.0,1914.0],[1717.0,1914.0],[1717.0,1937.0],[1717.0,1937.0],[1717.0,1952.7],[1688.7,1952.7],[1688.7,1961.3],[1703.3,1961.3],[1703.3,1977.0],[1717.0,1977.0],[1717.0,1990.3],[1717.0,1990.3],[1717.0,2003.7],[1717.0,2003.7],[1717.0,2018.0],[1695.3,2018.0],[1695.3,2003.7],[1692.7,2003.7],[1692.7,1990.3],[1680.0,1990.3],[1680.0,1977.0],[1680.0,1977.0],[1680.0,1961.3],[1680.0,1961.3],[1680.0,1952.7],[1680.0,1952.7],[1680.0,1937.0],[1692.7,1937.0],[1692.7,1914.0],[1690.3,1914.0],[1690.3,1908.0]],[[1809.7,1908.0],[1809.7,1912.7],[1809.7,1912.7],[1809.7,1938.0],[1821.3,1938.0],[1821.3,1944.0],[1821.3,1944.0],[1821.3,1952.3],[1821.3,1952.3],[1821.3,1976.7],[1821.3,1976.7],[1821.3,1990.0],[1808.7,1990.0],[1808.7,1997.3],[1808.7,1997.3],[1808.7,2007.0],[1811.3,2007.0],[1811.3,2018.0],[1784.3,2018.0],[1784.3,2007.0],[1784.3,2007.0],[1784.3,1997.3],[1788.3,1997.3],[1788.3,1990.0],[1788.3,1990.0],[1788.3,1976.7],[1798.0,1976.7],[1798.0,1952.3],[1784.3,1952.3],[1784.3,1944.0],[1788.3,1944.0],[1788.3,1938.0],[1784.3,1938.0],[1784.3,1912.7],[1798.0,1912.7],[1798.0,1908.0]],[[1710.7,2062.0],[1710.7,2069.0],[1717.0,2069.0],[1717.0,2090.7],[1717.0,2090.7],[1717.0,2106.3],[1707.3,2106.3],[1707.3,2111.3],[1689.0,2111.3],[1689.0,2128.3],[1717.0,2128.3],[1717.0,2144.0],[1717.0,2144.0],[1717.0,2158.7],[1713.3,2158.7],[1713.3,2172.0],[1694.3,2172.0],[1694.3,2158.7],[1693.3,2158.7],[1693.3,2144.0],[1680.0,2144.0],[1680.0,2128.3],[1680.0,2128.3],[1680.0,2111.3],[1680.0,2111.3],[1680.0,2106.3],[1680.0,2106.3],[1680.0,2090.7],[1693.0,2090.7],[1693.0,2069.0],[1693.0,2069.0],[1693.0,2062.0]],[[1810.0,2062.0],[1810.0,2067.7],[1810.3,2067.7],[1810.3,2096.7],[1821.3,2096.7],[1821.3,2106.3],[1821.3,2106.3],[1821.3,2130.7],[1821.3,2130.7],[1821.3,2139.0],[1821.3,2139.0],[1821.3,2143.7],[1809.0,2143.7],[1809.0,2172.0],[1789.0,2172.0],[1789.0,2143.7],[1789.0,2143.7],[1789.0,2139.0],[1784.3,2139.0],[1784.3,2130.7],[1797.3,2130.7],[1797.3,2106.3],[1784.3,2106.3],[1784.3,2096.7],[1784.3,2096.7],[1784.3,2067.7],[1791.0,2067.7],[1791.0,2062.0]]];
{ const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
  g.clearRect(0, 0, 256, 128);                                                             // kính trong suốt: chỉ còn đố kính, viền sàn
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(210,235,250,.10)'); gr.addColorStop(1, 'rgba(150,195,225,.18)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 116);
  g.fillStyle = 'rgba(240,246,250,.75)'; g.fillRect(0, 116, 256, 12);                     // viền sàn mỗi tầng
  for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(70,100,125,.45)'; g.fillRect(x, 0, 2, 116) }   // đố kính
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1 / 8, 1 / 3.3); tx.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const kinh = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), mai = new THREE.MeshBasicMaterial({ color: 0xcfe6f5, transparent: true, opacity: .15, depthWrite: false }), vien = new THREE.LineBasicMaterial({ color: 0xf4f6f8 });
  const HT = 25 * 3.3 + 2;
  CC_TOA.forEach(pg => { const P = pg.map(([x, z]) => [X(x), Z(z)]), pos = [], uv = [], idx = [];
    P.forEach((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = pos.length / 3;
      pos.push(a[0], 0, a[1], b[0], 0, b[1], b[0], HT, b[1], a[0], HT, a[1]); uv.push(0, 0, L / 8, 0, L / 8, HT / 3.3, 0, HT / 3.3); idx.push(n, n + 1, n + 2, n, n + 2, n + 3) });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, kinh); kinh.side = THREE.DoubleSide;
    const sh = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z))), rg = new THREE.ShapeGeometry(sh); rg.rotateX(-Math.PI / 2); rg.translate(0, HT, 0);
    const r = new THREE.Mesh(rg, mai); mai.side = THREE.DoubleSide; ONLY3D.push(m, r); scene.add(m, r);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ExtrudeGeometry(sh, { depth: HT, bevelEnabled: false }).rotateX(-Math.PI / 2), 30), vien); ONLY3D.push(e); scene.add(e);
    m.visible = r.visible = e.visible = !FLAT });
}

// ---------- labels ----------
const lbBox = $('labels'); const labels = [];
function addLabel(cls, text, x, y, z, minD = 0, maxD = 1e9) {
  const el = document.createElement('div'); el.className = 'lb ' + cls; el.textContent = text; lbBox.appendChild(el);
  labels.push({ el, p: new THREE.Vector3(x, y, z), minD, maxD, d3: /^(road|day)/.test(cls), d2: cls === 'gia', ti: cls === 'ti' }); return el;
}
// nhãn dãy (tiền tố) tại tâm nhóm
const groups = new Map();
lots.forEach(L => { const g = groups.get(L.pre) || { x: 0, z: 0, n: 0 }; g.x += L.cx; g.z += L.cz; g.n++; groups.set(L.pre, g) });
for (const [pre, g] of groups) if (g.n >= 3) addLabel('day', pre, g.x / g.n, 22, g.z / g.n, 0, 1500);
const AMEN0 = [['VinWonders Hải Vân', 760, 330], ['Botanica Park', 430, 1138], ['Pearl Park', 642, 980], ['Emerald Boulevard', 1392, 937], ['Vinpearl Legend Lux Làng Vân', 1658, 875], ['Hệ thống trường học', 1755, 790], ['Sunlight Park', 1850, 600]];
// toạ độ tiện ích theo ảnh nền 2048px -> mét
const k2m = W / 2048;
// tiện ích: chỉ ghi tên chữ nhỏ, KHÔNG dùng ô số đỏ (anh Hiếu yêu cầu 26/12/2026); tên riêng xếp trước, tên chung (thương mại, vườn nội khu) xếp sau để nhường chỗ
{ const uu = t => /^(Sân Golf|Công viên|Phòng khám|Nhà hát|Đền Cùng)/i.test(t) ? 0 : /^Vườn (?!chủ đề)/.test(t) ? 1 : /^(Trường|Trung tâm)/.test(t) ? 2 : 3;
  for (const [, t, x, z] of (data.meta.pins || []).filter(p => !(p[2] > 1900 && p[2] < 2300 && p[3] > 1980)).sort((a, b) => uu(a[1]) - uu(b[1]))) addLabel('ti', t, X(x), 6, Z(z), 0, uu(t) ? 3200 : 9000) }
// tên phân khu: mặt bằng CĐT đã in sẵn biển cam, KHÔNG đặt thêm nhãn trùng (anh Hiếu yêu cầu 26/12/2026)
for (const r of ROADS) if (!r.dup && !/nối dài|cổng chào|khu dân cư|nhánh|phía nam/.test(r.name)) addLabel('road', r.name, X(r.at[0]), 4, Z(r.at[1]), 0, r.w >= 30 ? 1600 : 650);

const v = new THREE.Vector3();
function placeLabels() {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = camera.position.distanceTo(controls.target) / (FLAT ? KF() / .82 : 1);
  lbBox.style.setProperty('--ti', Math.max(8, Math.min(11.5, 11.5 - (d - 700) / 700)).toFixed(1) + 'px');   // nhìn xa thì chữ nhỏ lại
  for (const o of labels) {
    v.copy(o.p).project(camera);
    const vis = !(FLAT && o.d3) && !(!FLAT && o.d2) && v.z < 1 && d >= o.minD && d <= o.maxD && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
    o.el.style.display = vis ? '' : 'none';
    if (vis) o.el.style.transform = `translate(-50%,-50%) translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`;
    o.sx = (v.x + 1) / 2 * w; o.sy = (1 - v.y) / 2 * h; o.vis = vis;
  }
  // thẻ giá dãy không được đè lên ô giá căn, tên đường hay thẻ giá khác: chồng thì ẩn bớt
  const vat = [];
  for (const b of badges) if (b.sp.visible) { v.copy(b.sp.position).project(camera); const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h;
    v.copy(b.sp.position).add(new THREE.Vector3(b.sp.scale.x / 2, 0, b.sp.scale.y / 2)).project(camera); const hw = Math.abs((v.x + 1) / 2 * w - x) + 4, hh = Math.abs((1 - v.y) / 2 * h - y) + 4;
    vat.push([x - hw, y - hh, x + hw, y + hh]) }
  for (const o of labels) if (o.vis && !o.d2 && /road|sign|zone/.test(o.el.className)) { const r = o.el.getBoundingClientRect(); vat.push([o.sx - r.width / 2, o.sy - r.height / 2, o.sx + r.width / 2, o.sy + r.height / 2]) }
  const cham = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  for (const o of labels) if (o.vis && (o.d2 || o.ti)) { const r = o.el.getBoundingClientRect(), q = [o.sx - r.width / 2 - 3, o.sy - r.height / 2 - 3, o.sx + r.width / 2 + 3, o.sy + r.height / 2 + 3];
    if (vat.some(b => cham(q, b))) o.el.style.display = 'none'; else vat.push(q) }

}

// ---------- camera moves ----------
let anim = null;
window.__sbView = (code, dist = 120, pol = 1.25, az = .35) => { const L = byCode.get(code); if (L) { if (FLAT) $('bRot').click(); setTimeout(() => flyTo(L.cx, L.cz, dist, pol, az), 50) } };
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
const zoneView = z => boxView(lots.filter(l => (Array.isArray(z) ? z : [z]).includes(l.zone)), 1.05, 0);
const exactView = p => () => boxView(lots.filter(l => l.pre === p), 1.2, 240);
const ZORD = ['TD', 'HT'];
const VIEWS = {
  'toan-canh': () => { if (FLAT) { const t = Math.tan(camera.fov * Math.PI / 360);
    if (camera.aspect < 1) { const d = Math.max(2250, 3130 / camera.aspect) / (2 * t), h = canvas.clientHeight; return flyTo(X(1830), Z(1320) - (innerWidth <= 700 ? 45 : 60) / h * 2 * d * t, d / KF()) }   // màn dọc: ôm sát ranh dự án, giữa khoảng trống của các hàng nút
    flyTo(0, 0, Math.max(H * 1.02, W * 1.02 / camera.aspect) / (2 * t) / KF()) } else flyTo(0, 0, Math.hypot(W, H) * .75, .85) },
  'mo-ban': () => zoneView(ZORD)
};
for (const z of ZORD) VIEWS['z-' + z] = () => zoneView(z);
{ const ps = [...new Set(lots.map(l => l.pre))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  ps.forEach(p => VIEWS['d-' + p] = exactView(p));
  const RZ = data.meta.rzones || [];
  const ZK = Object.fromEntries(Object.entries(ZNAME).map(([k, v]) => [v, k]));
  RZ.forEach(([n, x, z], i) => { const k = ZK[n]; VIEWS['r-' + i] = k && lots.some(l => l.zone === k) ? () => zoneView(k) : () => flyTo(X(x), Z(z), 900, .85) });
  $('chips').innerHTML = `<button data-v="toan-canh" class="on">Toàn dự án</button><button data-v="mo-ban">Đang mở bán</button>`
    + ZORD.map(z => `<button data-v="z-${z}">${ZNAME[z]}</button>`).join('')
    + RZ.map(([n], i) => `<button class="soon" data-v="r-${i}" title="Chưa mở bán">${n}<small>sắp mở</small></button>`).join('')
    + `<select id="daySel" aria-label="Chọn dãy"><option value="">Chọn dãy…</option>${ps.map(p => `<option>${p}</option>`).join('')}</select>`;
  $('daySel').onchange = e => { if (e.target.value) VIEWS['d-' + e.target.value]() };
}
$('chips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#chips button').forEach(x => x.classList.toggle('on', x === b));
  window.__track && window.__track('xem_khu', { view: b.dataset.v });
  VIEWS[b.dataset.v]?.();
});

// ---------- card / selection ----------
const DOC_ANH = new Set(data.meta.anh || []);   // căn Văn Hiến, Cát Tường phía bắc, phía đông: mã, DT đọc từ ảnh sơ đồ (28/12/2026)
function fmtArea(a) { return a.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' m²' }
const selLine = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xe31b23, transparent: true, opacity: .9, depthTest: false, side: THREE.DoubleSide })); selLine.renderOrder = 9; selLine.visible = false; scene.add(selLine);
function select(L, fly) {
  if (L) { const p = L.poly.map(([x, z]) => [X(x), Z(z)]), n = p.length, w = 1.1, v = [];   // viền đỏ căn đang chọn trên mặt bằng 2D, không tô đè bản vẽ
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2;
      v.push(a[0] - nx, .5, a[1] - nz, b[0] - nx, .5, b[1] - nz, b[0] + nx, .5, b[1] + nz, a[0] - nx, .5, a[1] - nz, b[0] + nx, .5, b[1] + nz, a[0] + nx, .5, a[1] + nz) }
    selLine.geometry.dispose(); selLine.geometry = new THREE.BufferGeometry(); selLine.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)) }
  const prev = lots[sel]; sel = L ? L.i : -1; if (prev) paint(prev); if (L) paint(L); colors.needsUpdate = true;
  if (!L) { $('card').classList.remove('show'); return }
  window.__track && window.__track('xem_can', { code: L.code });
  const sd = SOLD[L.code], ck = CHK[L.code], q = AVL[L.code] || sd || ck;
  $('cTag').textContent = AVL[L.code] ? 'Còn hàng' : sd ? 'Đã bán' : ck ? 'Check hàng' : TYPE[L.t].name;
  $('card').classList.toggle('chk', !!ck);
  $('card').classList.toggle('open', !!AVL[L.code]); $('card').classList.toggle('sold', !!sd);
  $('cTitle').textContent = L.code;
  $('cText').textContent = AVL[L.code] ? 'Căn đang còn hàng.' : sd ? 'Căn đã bán.' : ck ? 'Cần check lại tình trạng căn với admin.' : 'Chưa thấy trên bảng hàng đại lý đang theo dõi.';
  const tn = TYPE[L.t].name, lo = q?.loai && !tn.toLowerCase().includes(q.loai.toLowerCase()) ? q.loai + ' · ' + tn : tn;
  const rows = [['Dự án', duAn(L.zone)], ['Phân khu', ZNAME[L.zone] || L.zone], ['Dãy', L.pre], ['Loại hình', lo]];
  if (ZMOI.has(L.zone)) rows.push(['Kiến trúc', `${ZARCH[L.zone]} <small style="color:var(--mut);font-weight:400">(theo tài liệu CĐT, chưa có mẫu nhà chi tiết)</small>`]); else { const A = ARCH[L.t] || ARCH.Y, st = ZARCH[L.zone] || 'Tân cổ điển'; rows.push(['Kiến trúc', `${st} · ${MAUC.has(L.code) ? MAUINFO[MAUC.get(L.code)][0] : 'mẫu ' + arch(L.zone, L.t, L.code).m} · ${A.fl} tầng + 1 tầng ${MODERN(L.zone) ? 'tum' : 'áp mái'} <small style="color:var(--mut);font-weight:400">(theo tài liệu CĐT)</small>`]) }
  if (q?.quy) rows.push(['Quỹ', q.quy]);
  for (const a of AN) if (a.lo.includes(L.code)) rows.push([a.ck ? 'Trong cụm này, check admin' : 'Đang có trong cụm này', `<b style="color:var(--mr)">${a.ten} · ${a.gia_tron ? ty3(a.gia) : VN(a.gia)}</b><br><small style="font-weight:400">${a.sau_ud ? 'Giá theo tiến độ, sau ưu đãi, gồm VAT và KPBT · thanh toán sớm ' + ty3(a.tts) + ' · vay 70% 18 tháng ' + ty3(a.vay18) : 'Gồm VAT, chưa KPBT'} · ${a.tcbg} · ${a.dt} m²${a.dtxd ? ' · sàn ' + a.dtxd + ' m²' : ''}. Là ${a.n} trong ${a.ds.length} căn ${a.lo.join(', ')}; hỏi admin để biết đúng số căn</small>`]);
  if (q?.dt || L.dt) rows.push(['DT đất', (q?.dt || L.dt) + ' m²']); else rows.push(['DT đất', 'Chờ bản vẽ CĐT']);
  if (DOC_ANH.has(L.code)) rows.push(['Nguồn số liệu', '<small style="color:var(--mut);font-weight:400">Đọc từ ảnh sơ đồ, đang chờ đối chiếu bản vẽ CĐT</small>']);
  const ts = TSO[L.code];
  if (ts) { rows.push(['Hình thức sản phẩm', ts[1]], ['Tổng DT sàn XD', ts[3] + ' m²']);
    rows.push(['DT xây dựng từng tầng', ts.slice(4, 9).map((v, i) => `T${i + 1}: ${v}`).join(' · ') + ' m²']);
    if (ts[9] !== ts[3]) rows.push(['Tổng DT xây dựng', ts[9] + ' m² <small style="font-weight:400">(bảng CĐT ghi khác cột Tổng DT sàn)</small>']);
    rows.push(['Nguồn thông số', `<small style="font-weight:400">Bảng thông số diện tích CĐT 25/12/2026 (${ts[0] === 'HT-A' ? 'Hưng Thịnh A' : 'Thời Đại đợt 1'})</small>`]) }
  else if (q?.dtxd) rows.push(['DT xây dựng', q.dtxd + ' m²']);
  if (q?.so_tang) rows.push(['Số tầng', q.so_tang]);
  if (q?.mat_tien) rows.push(['Mặt tiền', q.mat_tien + ' m']);
  if (q?.tcbg) rows.push(['Tiêu chuẩn bàn giao', q.tcbg]);
  if (q?.huong) rows.push(['Hướng', q.huong]);
  let html = rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  const bg = q?.bg || {}, d = n => n ? VN(n) : '–';
  if (q?.gia || Object.keys(bg).length) {
    html += `<dt class="h">Bảng giá</dt><dd class="h">${sd ? 'giá lúc mở bán' : 'đ, tạm tính'}</dd>`;
    const P = [[q.sau_ud ? 'Thanh toán theo tiến độ, sau ưu đãi, gồm VAT và KPBT (làm tròn)' : q.gia_tron ? 'Tổng giá gồm VAT, chưa KPBT (làm tròn)' : q.chua_kpbt ? 'Tổng giá gồm VAT, chưa KPBT' : 'Thanh toán theo tiến độ', AVL[L.code] || ck ? tttd(q) : bg.tttd, 'big'], [q.chua_kpbt ? 'Tổng giá gồm VAT, chưa KPBT' : 'Giá gồm VAT & KPBT (niêm yết)', (q.sau_ud || q.chua_kpbt) && tttd(q) === q.gia ? 0 : q.gia], ['Giá chưa VAT', bg.chua_vat], ['VAT', bg.vat], ['Kinh phí bảo trì', bg.kpbt],
      ['Đơn giá / m² đất', bg.don_gia], ['Tổng tiền xây', bg.tong_xay], ['Tổng tiền đất', bg.tong_dat],
      ['Thanh toán sớm', bg.tts], ['Vay 70%, 18 tháng', bg.vay18], ['Giá vay', bg.vay]];
    for (const [a, v, c] of P) if (v) html += `<dt>${a}</dt><dd${c ? ' class="big"' : ''}>${d(v)}</dd>`;
    if (q.offers?.length > 1) html += `<dt class="h">Giá theo từng nguồn</dt><dd class="h"></dd>` + q.offers.map((o, i) => `<dt>Nguồn ${i + 1}</dt><dd>${ty(o.gia)}${o.tcbg ? ' · ' + o.tcbg : ''}</dd>`).join('');
  }
  $('cRows').innerHTML = html;
  mauNha(L);
  extras(L, q);
  $('card').classList.add('show');
  if (fly) flyTo(L.cx, L.cz, 260, .9, controls.getAzimuthalAngle());
}
$('cardX').onclick = () => select(null);

// ---------- ảnh kiến trúc mặt tiền theo mẫu nhà CĐT ----------
const MAU = {   // m → [ảnh phối cảnh, ảnh mặt đứng, ghi chú]
  'LKB': ['TD-lien-ke', 'TD-thoi-dai-4-8', 'Phân khu Thời Đại · mẫu LKB hiện đại · mặt tiền 6m'],
  'SHB/SHD': ['TD-tinh-hoa', 'TD-thoi-dai-4-8', 'Phân khu Thời Đại · shophouse SHB (căn góc 2 mặt tiền: SHD) · mặt tiền 6m'],
  'LKA': ['LKA', 'LKA-md', 'Hưng Thịnh A · mẫu LKA · mặt tiền 5m · cao 17,5m'],
  'SHC': ['SHC', 'SHC-md', 'Hưng Thịnh A · mẫu SHC · mặt tiền 6m · cao 17,5m'],
  'LKE': ['LKE', 'LKE-md', 'Hưng Thịnh B · mẫu LKE · mặt tiền 5m · cao 17,5m'],
  'SHA': ['LKE', 'LKE-md', 'Hưng Thịnh B · mẫu SHA, cùng ngôn ngữ kiến trúc dãy LKE'],
  'SL1': ['SL1', 'SL1-md', 'Hưng Thịnh B · biệt thự song lập mẫu SL1-SL1M · cao 15,25m'],
  'ĐL': ['SL1', 'SL1-md', 'Biệt thự đơn lập · minh họa theo ngôn ngữ kiến trúc mẫu SL1']
};
function mauNha(L) {
  const m = MAUC.get(L.code), el = $('mn');
  if (!m) { el.hidden = true; return }
  el.hidden = false; const [ten, tt] = MAUINFO[m], f = 'mau-nha/bk-' + m + '.jpg';
  $('mnT').textContent = 'Mẫu nhà ' + ten;
  $('mnImg').src = f; $('mnImg').alt = 'Mẫu nhà ' + ten + ': mặt cắt, mặt đứng, mặt bằng các tầng'; $('mnA').href = f;
  $('mnMd').hidden = true; $('mnB').hidden = true;
  $('mnNote').textContent = tt + ' · mẫu điển hình trong booklet CĐT, chọn theo kích thước lô; mẫu chính thức của từng căn theo hợp đồng mua bán';
}

// ---------- phiếu tính giá + ảnh chỉ căn ----------
let curL = null, curQ = null;
function extras(L, q) {
  curL = L; curQ = q;
  { const so = v => +String(v ?? '').replace(',', '.') || null, cum = AVL[L.code] ? null : SOLD[L.code] ? null : AN.find(a => a.m === L) || AN.find(a => a.lo.includes(L.code)), c = AVL[L.code] || cum, G = c && tttd(c);   // căn còn hàng (kể cả cụm chưa rõ mã) hiện sẵn phiếu; giá đã trừ ưu đãi thì không tính chồng
    moPhieu(G && !c.sau_ud ? { ma: L.code, ten: cum ? cum.ten : L.code, gia: G, chuaVat: c.bg?.chua_vat, xay: c.bg?.tong_xay, tcbg: c.tcbg || TSO[L.code]?.[1], khu: L.zone, tenKhu: ZNAME[L.zone], dt: c.dt || L.dt, dtxd: c.dtxd || so(TSO[L.code]?.[3]), bt: L.t === 'P' || L.t === 'K' } : null, save) }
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
  g.fillText(`Vinhomes King Park · Phân khu ${ZNAME[L.zone] || L.zone} · Dãy ${L.pre} · ${TYPE[L.t].name}`, 16, Hh - fs * .45);
  return cn;
}

// ---------- picking ----------
const ray = new THREE.Raycaster(), mp = new THREE.Vector2(); let down = null;
function pick(e) {
  const r = canvas.getBoundingClientRect(); mp.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(mp, camera);
  const bh = ray.intersectObjects(badges.filter(b => b.sp.visible).map(b => b.sp))[0]; if (bh) return lots[bh.object.userData.lot];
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
const norm = s => s.toUpperCase().replace(/\s+/g, '').replace(/^TĐ/, 'TD').replace(/^ĐLTH/, 'DLTH');
$('srch').onsubmit = e => {
  e.preventDefault(); const q = norm($('q').value); if (!q) return;
  const L = byCode.get(q) || lots.find(l => l.code.replace('-', '') === q.replace('-', ''));
  $('qm').textContent = L ? '' : `Chưa tìm thấy căn ${q} trên sa bàn.`;
  if (L) { select(L, true); window.__track && window.__track('tim_can', { code: L.code }) }
};
const avl = Object.entries(AVL).sort((a, b) => (tttd(a[1]) || 9e15) - (tttd(b[1]) || 9e15));
const onMap = avl.filter(([c]) => byCode.has(c)), off = [...Object.keys(AVL), ...Object.keys(CHK), ...Object.keys(SOLD)].filter(c => !byCode.has(c)).map(c => [c]);
$('quyN').textContent = onMap.length + AN.reduce((s, a) => s + a.n, 0); $('quyD').textContent = quy.updated || '';
// sắp xếp, lọc quỹ căn (anh Hiếu yêu cầu 28/12/2026): mã A–Z, Z–A, phân khu, diện tích, giá, khoảng giá
{ const TK = Object.keys(ZNAME), so = v => +String(v ?? '').replace(',', '.') || 0, soSanh = new Intl.Collator('vi', { numeric: true }).compare;
  const ds = [...onMap.map(([c, q]) => { const L = byCode.get(c); return { ma: c, mo: c, khu: L.zone, dt: so(q.dt || L.dt), gia: tttd(q) || 0, chu: `${q.loai || ''} · ${q.dt || '?'} m²` } }),
    ...AN.map(a => ({ ma: a.ten, them: a.n > 1 ? ' ×' + a.n : '', n: a.n, mo: a.m?.code || '', khu: (a.m || byCode.get(a.lo[0]))?.zone, dt: so(a.dt), gia: a.gia || 0, chu: `${a.loai || 'Biệt thự'} · ${a.dt} m²${a.ck ? ' · check admin' : ''}` }))];
  const dem = l => l.reduce((s, x) => s + (x.n || 1), 0), M = [0, 7, 8, 10, 15, 20, 30, 1e3], KG = M.slice(0, -1).map((a, i) => [a, M[i + 1]]);
  const trong = (x, [a, b]) => x.gia >= a * 1e9 && x.gia < b * 1e9 && x.gia > 0, tenK = ([a, b]) => !a ? `Dưới ${b} tỷ` : b === 1e3 ? `Từ ${a} tỷ` : `${a} – ${b} tỷ`;
  const cuoi = (x, y, k) => (!x[k]) - (!y[k]), gia = (x, y) => cuoi(x, y, 'gia') || x.gia - y.gia, ma = (x, y) => soSanh(x.ma, y.ma);
  const SX = { gt: ['Giá thấp đến cao', gia], gc: ['Giá cao đến thấp', (x, y) => cuoi(x, y, 'gia') || y.gia - x.gia], az: ['Mã căn A – Z', ma], za: ['Mã căn Z – A', (x, y) => ma(y, x)], pk: ['Theo phân khu', (x, y) => TK.indexOf(x.khu) - TK.indexOf(y.khu) || ma(x, y)], dt: ['Diện tích nhỏ đến lớn', (x, y) => cuoi(x, y, 'dt') || x.dt - y.dt || gia(x, y)], dl: ['Diện tích lớn đến nhỏ', (x, y) => cuoi(x, y, 'dt') || y.dt - x.dt || gia(x, y)] };
  $('sxS').innerHTML = Object.entries(SX).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
  $('sxK').innerHTML = '<option value="">Tất cả phân khu</option>' + TK.filter(k => ds.some(x => x.khu === k)).map(k => `<option value="${k}">${ZNAME[k]} (${dem(ds.filter(x => x.khu === k))})</option>`).join('');
  $('sxG').innerHTML = '<option value="">Tất cả mức giá</option>' + KG.map((k, i) => [i, tenK(k), dem(ds.filter(x => trong(x, k)))]).filter(x => x[2]).map(([i, t, n]) => `<option value="${i}">${t} (${n})</option>`).join('');
  const ve = () => { const k = $('sxS').value, z = $('sxK').value, g = $('sxG').value, l = ds.filter(x => (!z || x.khu === z) && (g === '' || trong(x, KG[g]))).sort(SX[k][1]); let truoc = '';
    $('quy').innerHTML = l.map(x => { const dau = k === 'pk' && x.khu !== truoc ? `<li class="kh">${ZNAME[truoc = x.khu] || ''} · ${dem(l.filter(y => y.khu === x.khu))} căn</li>` : '';
      return dau + `<li><button data-c="${x.mo}"><b>${x.ma}${x.them || ''}</b><span>${x.chu}</span><em${x.gia ? '' : ' class="g"'}>${x.gia ? ty(x.gia) : 'liên hệ'}</em></button></li>` }).join('') || '<li class="kh">Không có căn nào khớp. Chọn mức giá hoặc phân khu khác.</li>';
    $('quy').dataset.so = dem(l); $('sxN').textContent = z || g !== '' ? `Đang hiện ${dem(l)} căn` : '' };
  $('sx').onchange = ve; ve() }
const ckl = Object.entries(CHK).filter(([c]) => byCode.has(c));
$('ckN').textContent = ckl.length;
$('chk').innerHTML = ckl.map(([c, q]) => `<li><button data-c="${c}"><b>${c}</b><span>${q.loai || ''} · ${q.dt || '?'} m²</span><em class="o">${q.gia ? ty(q.gia) : 'check'}</em></button></li>`).join('');
$('chk').onclick = e => { const b = e.target.closest('button'); if (b) select(byCode.get(b.dataset.c), true) };
const sdl = Object.entries(SOLD).filter(([c]) => byCode.has(c));
$('sdN').textContent = sdl.length;
$('sold').innerHTML = sdl.map(([c, q]) => `<li><button data-c="${c}"><b>${c}</b><span>${q.loai || ''} · ${q.dt || '?'} m²</span><em class="g">Đã bán</em></button></li>`).join('');
$('sold').onclick = e => { const b = e.target.closest('button'); if (b) select(byCode.get(b.dataset.c), true) };
if (off.length) { $('nopos').hidden = false; $('nopos').textContent = 'Chưa định vị trên sa bàn: ' + off.map(x => x[0]).join(', ') + '.' }
$('quy').onclick = e => { const b = e.target.closest('button'); if (b?.dataset.c) select(byCode.get(b.dataset.c), true) };

// ---------- legend ----------
function legend() {
  const items = mode === 'mo-ban'
    ? [[AV.getStyle(), 'Còn hàng', lots.filter(l => l.av).length], [CK.getStyle(), 'Check hàng', lots.filter(l => l.ck).length], [SD.getStyle(), 'Đã bán', lots.filter(l => l.sd).length], ...(AN.length ? [['#fff;box-shadow:inset 0 0 0 3px #0b9f4a', 'Còn hàng, chưa rõ mã (bôi cả đoạn)', AN.reduce((s, a) => s + a.n, 0)]] : []), ['linear-gradient(90deg,' + new THREE.Color(TYPE.Y.roof).getStyle() + ' 50%,' + new THREE.Color(TYPE.S.roof).getStyle() + ' 50%)', 'Chưa có trên bảng hàng (màu loại căn CĐT)', lots.filter(l => !l.av && !l.sd && !l.ck).length]]
    : Object.entries(TYPE).map(([k, t]) => ['#' + new THREE.Color(t.roof).getHexString(), t.name, lots.filter(l => l.t === k).length]);
  // màn hẹp: chữ ngắn, một dòng; mục "phu" chỉ hiện khi mở rộng
  const gon = t => ({ 'Còn hàng': 'Còn', 'Check hàng': 'Check' })[t] || (/^Còn hàng, chưa rõ mã/.test(t) ? 'Chưa rõ mã' : t.replace(/^(Nhà|Biệt thự) /, '').replace(/^./, c => c.toUpperCase()));
  $('lgItems').innerHTML = items.map(([c, t, n]) => `<li${/^Chưa có trên/.test(t) ? ' class="phu"' : ''}><i style="background:${c}"></i><span class="dai">${t}</span><span class="ng">${gon(t)}</span><b>${VN(n)}</b></li>`).join('');
}
$('lgMo').onclick = () => { const m = $('legend').classList.toggle('mo'); $('lgMo').textContent = m ? 'Thu gọn' : 'Đổi màu'; $('lgMo').setAttribute('aria-expanded', m) };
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
camera.position.set(500, 4000, 3800); controls.target.set(0, 0, 0);
document.querySelectorAll('#lgModes button').forEach(x => x.classList.toggle('on', x.dataset.m === mode));
paintAll();
// góc mở đầu anh Hiếu chọn 31/12/2026: phóng sẵn vào khu trung tâm hai bên Đại lộ Di Sản (763 m ngang màn điện thoại), hiện ngay không chạy từ xa; nút "Toàn dự án" vẫn về toàn cảnh
if (FLAT) { const doc = camera.aspect < 1; flyTo(X(doc ? 1762 : 1850), Z(doc ? 1747 : 1735), Math.max(doc ? 1150 : 1240, doc ? 763 / camera.aspect : 0) / (2 * Math.tan(camera.fov * Math.PI / 360)) / KF()); anim(1e15) }
else VIEWS['toan-canh']();
let loaded = false;
function hideLoad() { if (loaded) return; loaded = true; const l = $('load'); l.style.opacity = 0; setTimeout(() => l.remove(), 700) }
setTimeout(hideLoad, 6000);
const nhip = NhipVe(renderer, camera);
renderer.setAnimationLoop(t => {
  if (!nhip(t, anim || rot, carBody.visible)) return;
  if (anim) anim(t);
  if (rot && !anim) { const a = .0012, o = camera.position.clone().sub(controls.target); o.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); camera.position.copy(controls.target).add(o) }
  controls.update();
  { const d = camera.position.distanceTo(controls.target) / (FLAT ? KF() / .82 : 1); edges.material.opacity = .35 * Math.max(0, Math.min(1, (3500 - d) / 2500)); edges.visible = !FLAT && edges.material.opacity > .01 }
  { const d = camera.position.distanceTo(controls.target) / (FLAT ? KF() / .82 : 1), on = d < 3200; carBody.visible = carGlass.visible = on && !FLAT;
    { const showCode = FLAT || mode !== 'kt' || camera.position.distanceTo(controls.target) < 260 || sel >= 0; roofMeshes.forEach(m => m.visible = m.userData.mb2 ? FLAT : showCode && !(FLAT && m.userData.cdt)); ONLY3D.forEach(o => o.visible = !FLAT); selLine.visible = FLAT && sel >= 0 }
    const dt = Math.min(.1, (t - (window.__lt || t)) / 1000); window.__lt = t; if (on) updateCars(dt) }
  bdCapNhat(t); netCapNhat(t); placeBadges(); renderer.render(scene, camera); window.Nhay?.ba(renderer.domElement, camera, badges.map(b => b.sp)); placeLabels();
});
// mở theo #mã-căn
const hc = decodeURIComponent(location.hash.slice(1)); if (hc && byCode.has(norm(hc))) setTimeout(() => select(byCode.get(norm(hc)), true), 1300);
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.ba(canvas, camera, () => { const L = lots[sel]; if (!L?.poly) return null; const h = FLAT ? 0 : L.h || TYPE[L.t]?.h || 12; return [L.poly.flatMap(([x, z]) => h ? [[X(x), .3, Z(z)], [X(x), h, Z(z)]] : [[X(x), .3, Z(z)]])] });
// ---------- thanh chọn căn trên sa bàn (anh Hiếu yêu cầu 26/12/2026): ô đầu "Quỹ hàng cập nhật", rồi tên căn, diện tích, hướng, loại hình, khoảng tài chính ----------
{ const HG = window.LocCan, TH = { P: 'Song lập', K: 'Đơn lập', Y: 'Liền kề', S: 'Shophouse' };
  AN.forEach((a, i) => { a.ma = 'AN' + i });
  // Hướng: lấy đúng bảng hàng. Căn bảng hàng không ghi hướng thì theo căn đã ghi hướng ở CÙNG dãy, CÙNG phía đường; dãy chưa căn nào ghi thì để trống.
  const phia = L => L.pre + '|' + (+L.code.split('-')[1] % 2), hd = {}, tho = L => HG.huongMa(String((AVL[L.code] || CHK[L.code] || {}).huong || '').replace(/2 mặt tiền/i, ''));
  if (HG) for (const L of lots) { if (L.pre === 'DLTH') continue; const h = tho(L); if (h.length === 1) (hd[phia(L)] ||= new Set()).add(h[0]) }   // DLTH là dãy cong, không suy theo dãy
  const V8 = ['B', 'DB', 'D', 'DN', 'N', 'TN', 'T', 'TB'], ke = d => { const a = [...d].map(x => V8.indexOf(x)); return a.every(x => a.every(y => { const k = Math.abs(x - y); return Math.min(k, 8 - k) <= 1 })) };   // hai bảng hàng ghi trái nhau (lệch quá 45°) thì không suy
  const huong = L => { const h = tho(L), d = hd[phia(L)]; return h.length ? h.join(', ') : d && ke(d) ? [...d].join(', ') : '' };
  const can = () => [...lots.filter(L => L.av || L.ck).map(L => { const q = AVL[L.code] || CHK[L.code]; return { ma: L.code, ten: L.code, tt: L.av ? 'con' : 'check', gia: tttd(q) || q.gia || null, dt: q.dt || L.dt, loai: TH[L.t], huong: huong(L) } }),
    ...AN.map(a => ({ ma: a.ma, ten: a.ten + (a.n > 1 ? ' (' + a.n + ' căn)' : ''), tt: a.ck ? 'check' : 'con', gia: a.gia, dt: +String(a.dt).replace(',', '.') || null, loai: a.m ? TH[a.m.t] : '', huong: a.m ? huong(a.m) : '' }))];
  const vien = ds => { for (const m of locVien.splice(0)) { scene.remove(m); m.geometry.dispose(); m.material.dispose() } if (!ds.length) return;
    for (const phang of [true, false]) { const v = [];
      for (const L of ds) { const p = L.poly.map(([x, z]) => [X(x), Z(z)]), y = phang ? .7 : L.h + .7, w = 1.1;
        p.forEach((A, i) => { const B = p[(i + 1) % p.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / l * w / 2, uz = (B[1] - A[1]) / l * w / 2, a = [A[0] - ux, A[1] - uz], b = [B[0] + ux, B[1] + uz];
          v.push(a[0] + uz, y, a[1] - ux, b[0] + uz, y, b[1] - ux, b[0] - uz, y, b[1] + ux, a[0] + uz, y, a[1] - ux, b[0] - uz, y, b[1] + ux, a[0] - uz, y, a[1] + ux) }) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x0a3cff, side: THREE.DoubleSide, transparent: true, depthWrite: false })); m.renderOrder = 4; m.userData.phang = phang; m.visible = phang === FLAT; scene.add(m); locVien.push(m) } };
  if (HG) HG.tao({ khung: '#sanKhau', can, them: ['dt'], thuTu: ['ma', 'dt', 'huong', 'loai', 'gia'], nhan: { ma: 'Tìm căn theo tên', huong: 'Hướng', loai: 'Loại hình', gia: 'Khoảng tài chính' }, loaiDu: ['Đơn lập', 'Song lập', 'Liền kề', 'Shophouse'],
    dau: { nhan: 'Quỹ hàng cập nhật', ngan: 'Quỹ', chu: () => (quy.updated || '').replace(/\/\d{4}$/, '') },
    hang: [10, 74, 126, 184], trong: '.top', ghiHuong: 'Theo bảng hàng. Căn bảng hàng chưa ghi hướng thì lấy theo căn cùng dãy, cùng phía đường.',
    chon: ma => { const a = AN.find(x => x.ma === ma), L = a ? a.m : byCode.get(ma); if (L) select(L, true) },
    loc: tap => { locTap = tap; vien(tap ? [...lots.filter(L => tap.has(L.code)), ...AN.filter(a => a.D && tap.has(a.ma)).flatMap(a => a.D)] : []); nhip.danhThuc?.() } });
 }
}
