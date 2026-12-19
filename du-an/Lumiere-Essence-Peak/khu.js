// Nền rộng quanh Lumière Essence Peak: bản đồ toàn khu Vinhomes Global Gate Cổ Loa ghép trên ảnh vệ tinh Esri (cách làm như Lumière Prime Hills).
// Bản đồ khu dùng chung tệp với sa bàn Cổ Loa (nen-co-loa, mask-co-loa, chi-tiet). MET: cảnh 3D Essence Peak (mét, gốc giữa lô) -> bản đồ khu (mét, gốc giữa).
// Lô Essence Peak trên bản đồ khu (mặt đường Trường Sa, giữa đường TP4.2 và hồ trung tâm) đo ở ô chi tiết 8 px/m; tỉ lệ 1,04 lấy theo phép khớp 252 điểm của Prime Hills.
// GEO: bản đồ khu -> ảnh vệ tinh, lấy từ sa bàn Cổ Loa.
import * as THREE from 'three';
import { toNuoc } from '/assets/mat-nuoc.js?v=14';
const THU = '/du-an/Vinhomes-Global-Gate-Co-Loa/', WK = 3975.4, HK = 3180.3;
const MET = [0, -1.04, 1.04, 0, 121.9, -530.2];
const GEO = { A: [[.169670588, .14496093], [-.14496093, .169670588]], b: [132.871, 114.0515], X0: 26017, Y0: 14419 };
const [[ga, gb], [gc, gd]] = GEO.A, det = ga * gd - gb * gc;
const veKhu = (px, py) => { const u = px - GEO.b[0], v = py - GEO.b[1]; return [(gd * u - gb * v) / det - WK / 2, (-gc * u + ga * v) / det - HK / 2] };   // điểm ảnh z15 -> bản đồ khu
const raAnh = (x, z) => { x += WK / 2; z += HK / 2; return [ga * x + gb * z + GEO.b[0] + GEO.X0 * 256, gc * x + gd * z + GEO.b[1] + GEO.Y0 * 256] };
const m16 = (x, y) => [x / 1600 * WK - WK / 2, y / 1280 * HK - HK / 2];
const DIEM = [['Lumière Essence Peak', 851, 426, 1], ['Lumière Prime Hills', 850, 143], ['Hồ trung tâm 32 ha', 675, 536], ['Trung tâm Triển lãm Quốc gia', 715, 835], ['Vincom Mega Mall', 960, 893], ['Đi sân bay Nội Bài', 1130, 70], ['Đi cầu Tứ Liên, Hồ Tây', 120, 1040], ['Phân khu Tinh Hoa', 700, 330], ['Phân khu Thịnh Vượng', 985, 300], ['Phân khu Cát Tường', 1180, 890]];

function chuMacDinh(dong, o = {}) {
  dong = [].concat(dong); const h = 64, c = document.createElement('canvas'), x = c.getContext('2d'), f = `800 ${h * .6}px "Be Vietnam Pro",sans-serif`;
  x.font = f; const w = Math.max(...dong.map(t => x.measureText(t).width)); c.width = Math.ceil(w + 52); c.height = h + 8;
  x.fillStyle = o.nen || 'rgba(20,33,61,.86)'; x.beginPath(); x.roundRect ? x.roundRect(0, 0, c.width, c.height, 14) : x.rect(0, 0, c.width, c.height); x.fill();
  x.font = f; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(dong[0], c.width / 2, c.height / 2 + 2);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); const k = o.cao || 9; s.scale.set(k * c.width / c.height, k, 1); s.renderOrder = 9; return s;
}

export function taoKhu({ scene, cam, r, can, H, chu = chuMacDinh }) {
  const [a, b, c, d, e, f] = MET, G = new THREE.Group(), D2 = a * d - b * c; G.matrixAutoUpdate = false;
  // ma trận ngược: bản đồ khu -> cảnh
  const ia = d / D2, ib = -b / D2, ic = -c / D2, id = a / D2, ve = (x, z) => [ia * (x - e) + ib * (z - f), ic * (x - e) + id * (z - f)];
  G.matrix.set(ia, 0, ib, -(ia * e + ib * f), 0, 1, 0, 0, ic, 0, id, -(ic * e + id * f), 0, 0, 0, 1); G.matrixWorldNeedsUpdate = true; scene.add(G);
  const nho = Math.min(innerWidth, innerHeight) < 700, tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous'); const aniso = Math.min(8, r.capabilities.getMaxAnisotropy());

  // ---- bản đồ toàn khu ----
  let mat = null; const MK = new THREE.Texture(), tam = (u0, uw) => { const g = new THREE.PlaneGeometry(WK * uw, HK); g.rotateX(-Math.PI / 2); g.translate(-WK / 2 + WK * (u0 + uw / 2), 0, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xf4f4f2, toneMapped: false, transparent: true, depthWrite: false })); m.position.y = -.3; m.renderOrder = -12; m.visible = false; G.add(m);
    return (t, am) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; const k = am.clone(); k.repeat.set(uw, 1); k.offset.set(u0, 0); k.needsUpdate = true; m.material.map = t; m.material.alphaMap = k; m.material.needsUpdate = true; m.visible = true; can(); return m } };
  const tep = u => new Promise((ok, hong) => tai.load(THU + u, ok, undefined, hong));
  tep('mask-co-loa.png?v=1').then(async am => {
    const k = document.createElement('canvas'); k.width = am.image.width; k.height = am.image.height; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(am.image, 0, 0); mat = { w: k.width, h: k.height, d: x.getImageData(0, 0, k.width, k.height).data };
    tam(0, 1)(await tep('nen-co-loa-nho.jpg?v=2'), am);
  }).catch(x => console.warn('bản đồ khu', x));
  const trongKhu = (x, z) => { if (!mat) return false; const i = Math.round((x / WK + .5) * mat.w), j = Math.round((z / HK + .5) * mat.h); return i >= 0 && j >= 0 && i < mat.w && j < mat.h && mat.d[(j * mat.w + i) * 4] > 250 };

  // ---- bản đồ khu nét theo vùng đang xem: ô 512 px, 4 và 8 px/m, dùng chung thư mục chi-tiet của sa bàn Cổ Loa ----
  const CT = { o: null, n: 0, dem: 0 };
  fetch(THU + 'chi-tiet/index.json?v=1').then(x => x.json()).then(j => { CT.o = []; for (const lv in j) for (const [i, k, w] of j[lv]) { const c = 512 / lv; CT.o.push({ lv: +lv, i, k, w, c, tam: ve(-WK / 2 + (i + .5) * c, -HK / 2 + (k + .5) * c), st: 0, m: null, dung: 0 }) } can() }).catch(() => {});
  function napCT(t) { t.st = 1; CT.n++; tai.load(`${THU}chi-tiet/${t.lv}/${t.i}_${t.k}.${t.w ? 'webp' : 'jpg'}`, x => { CT.n--; t.st = 2; x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = aniso; const g = new THREE.PlaneGeometry(t.c, t.c); g.rotateX(-Math.PI / 2);
    t.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: x, color: 0xf4f4f2, toneMapped: false, transparent: true, depthWrite: false })); t.m.position.set(-WK / 2 + (t.i + .5) * t.c, -.25, -HK / 2 + (t.k + .5) * t.c); t.m.renderOrder = -12 + t.lv * .1; G.add(t.m); luc = 0; can() }, undefined, () => { CT.n--; t.st = 3 }) }
  function chiTiet(px) { if (!CT.o) return; CT.dem++; const xem = []; for (const t of CT.o) { const kc = Math.hypot(cam.position.x - t.tam[0], cam.position.y, cam.position.z - t.tam[1]) - t.c * .5, d = px / Math.max(kc, cam.position.y, 1); if (d < (t.lv === 4 ? 1.1 : 4.4)) continue; S.center.set(t.tam[0], 0, t.tam[1]); S.radius = t.c * .72; if (FR.intersectsSphere(S)) xem.push([kc, t]) }
    xem.sort((u, v) => u[0] - v[0]).slice(0, nho ? 70 : 130).forEach(([, t]) => { t.dung = CT.dem; if (!t.st && CT.n < 8) napCT(t) });
    const cu = []; for (const t of CT.o) if (t.m) { t.m.visible = t.dung === CT.dem; if (!t.m.visible) cu.push(t) } if (cu.length > 60) cu.sort((u, v) => u.dung - v.dung).slice(0, cu.length - 60).forEach(t => { G.remove(t.m); t.m.geometry.dispose(); t.m.material.map.dispose(); t.m.material.dispose(); t.m = null; t.st = 0 }) }

  // ---- ảnh vệ tinh: chia ô theo khoảng cách tới máy quay ----
  const O = new Map(); let dang = 0, dung = 0, luc = 0, hen = 0; const FR = new THREE.Frustum(), PM = new THREE.Matrix4(), S = new THREE.Sphere(), V = new THREE.Vector3();
  function o(z, x, y) { const k = z + '/' + y + '/' + x; let t = O.get(k); if (t) return t; const n = 256 * 2 ** (15 - z), goc = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => veKhu((x + i) * n - GEO.X0 * 256, (y + j) * n - GEO.Y0 * 256)), g3 = goc.map(p => ve(...p));
    t = { k, z, x, y, goc, tam: [(g3[0][0] + g3[2][0]) / 2, (g3[0][1] + g3[2][1]) / 2], cd: Math.hypot(g3[1][0] - g3[0][0], g3[1][1] - g3[0][1]), st: 0, m: null, dung: 0 }; O.set(k, t); return t }
  function nap(t) { t.st = 1; dang++; tai.load('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + t.k, x => { dang--; t.st = 2; toNuoc(x, t.z, t.x, t.y); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = aniso;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(t.goc.flatMap(([i, j]) => [i, 0, j]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 2, 1, 0, 3, 2]);
    t.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: x, depthWrite: false, toneMapped: false })); t.m.position.y = -.9; t.m.renderOrder = -38 + t.z; G.add(t.m); luc = 0; can() }, undefined, () => { dang--; t.st = 3; can() }) }
  function veTinh() {
    const bay = performance.now(); if (bay - luc < 200) { if (!hen) hen = setTimeout(() => { hen = 0; can() }, 220); return } luc = bay; dung++;
    cam.updateMatrixWorld(); FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const px = H() * r.getPixelRatio() / (2 * Math.tan(cam.fov * Math.PI / 360)), can2 = [];
    const di = t => { S.center.set(t.tam[0], 0, t.tam[1]); S.radius = t.cd * .72; if (!FR.intersectsSphere(S)) return; t.dung = dung; can2.push(t); const kc = Math.max(cam.position.y, Math.hypot(cam.position.x - t.tam[0], cam.position.y, cam.position.z - t.tam[1]) - t.cd * .6, 1);
      if (t.z >= 18 || t.cd / kc * px < 420 || (t.z >= 14 && t.goc.every(p => trongKhu(...p)))) return; for (let i = 0; i < 4; i++) di(o(t.z + 1, t.x * 2 + (i & 1), t.y * 2 + (i >> 1))) };
    const [p, q] = raAnh(0, -600), n = 256 * 8, x0 = Math.floor(p / n), y0 = Math.floor(q / n); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) di(o(12, x0 + i, y0 + j));
    for (const t of O.values()) if (t.m) t.m.visible = t.dung === dung;
    chiTiet(px); can2.filter(t => !t.st).sort((u, v) => u.z - v.z).forEach(t => { if (dang < 8) nap(t) });
    const cu = [...O.values()].filter(t => t.m && t.dung !== dung); if (cu.length > 160) cu.sort((u, v) => u.dung - v.dung).slice(0, cu.length - 160).forEach(t => { G.remove(t.m); t.m.geometry.dispose(); t.m.material.map.dispose(); t.m.material.dispose(); O.delete(t.k) });
  }

  // ---- tên địa điểm, chỉ hiện khi nhìn từ xa; cỡ chữ cố định trên màn hình ----
  const TEN = DIEM.map(([t, x, y, chinh]) => { const s = chu([t], { cao: 1, nen: chinh ? 'rgba(227,27,35,.96)' : 'rgba(20,33,61,.86)' }), [i, j] = ve(...m16(x, y)); s.material.sizeAttenuation = false; s.userData = { ti: s.scale.x / s.scale.y, chinh }; s.position.set(i, chinh ? 190 : 4, j); if (chinh) { s.center.set(.5, 0); s.renderOrder = 12 } scene.add(s); s.visible = false; return s });
  const khung = (() => { const p = [m16(140, 80), m16(1380, 1120)].map(q => ve(...q)); return { x: (p[0][0] + p[1][0]) / 2, z: (p[0][1] + p[1][1]) / 2, w: Math.abs(p[0][1] - p[1][1]), h: Math.abs(p[0][0] - p[1][0]) } })();
  return { khung, O, cap(kc, xa) { const h = H(), w = h * cam.aspect, z = 2 * Math.tan(cam.fov * Math.PI / 360) / h; for (const s of TEN) { s.visible = s.userData.chinh ? xa : kc > 1500 && (w >= 700 || kc < 4200); const y = (s.userData.chinh ? 34 : 25) * z; s.scale.set(y * s.userData.ti, y, 1) } veTinh() } };
}
