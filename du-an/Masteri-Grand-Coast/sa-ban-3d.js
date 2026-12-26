// Lớp 3D của sa bàn Masteri Grand Coast: 7 tòa dựng đúng viền nhà trên tổng mặt bằng chủ đầu tư, cắt tầng xem mặt bằng.
// hinh-3d.json dựng bằng tools/build_grand_coast_3d.py. Chiều cao tầng chỉ là minh họa. sa-ban.js gọi dung3D(), máy không có WebGL thì giữ bản 2D.
import * as T from 'three';
import { toNuoc } from '/assets/mat-nuoc.js?v=18';
// đặt phối cảnh tong-the.webp lên ảnh vệ tinh Esri (anh Hiếu yêu cầu 20/12/2026): điểm ảnh (u, v) -> web mercator X = a·u + b·v + c, Y = d·u + e·v + f.
// Khớp 4 ngã tư quanh khu đất (đường ven hồ Wonder Wave Park, đường dãy shophouse, 2 đường ngang đầu bắc, nam), lệch khoảng 3 m. Tính lại: python3 tools/phoi_canh_ve_tinh_grand_coast.py
const VT = [0.0737185, -0.1817855, 11798185.16, -0.1727414, -0.0657494, 2386389.99];
const H3 = 8.6, HT = 3.3, MAI = H3 + 25 * HT, yS = f => H3 + (f - 3) * HT, PI = Math.PI;
const trong = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c } return c };
const xa = (p, x, z) => { let m = 1e9; p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - a[0] - k * dx, z - a[1] - k * dz)) }); return m };
const huong = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
const dt = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0), xuoi = p => dt(p) > 0 ? p : p.slice().reverse();
const no = (p, d) => { const n = p.length; return p.map((a, i) => { const u = huong(p[(i + n - 1) % n], a), v = huong(a, p[(i + 1) % n]), k = Math.max(.35, 1 + u[0] * v[0] + u[1] * v[1]); return [a[0] + d * (u[1] + v[1]) / k, a[1] - d * (u[0] + v[0]) / k] }) };
class Khoi {
  constructor() { this.p = []; this.n = []; this.u = [] }
  tuong(p, y0, y1, su = 1, v0 = 0, v1 = 1) { p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .02) return; const [x, z] = huong(a, b), m = Math.max(1, Math.round(L / su * 4)) / 4; for (const [q, y, t, v] of [[a, y0, 0, v0], [b, y1, m, v1], [b, y0, m, v0], [a, y0, 0, v0], [a, y1, 0, v1], [b, y1, m, v1]]) { this.p.push(q[0], y, q[1]); this.n.push(z, 0, -x); this.u.push(t, v) } }); return this }
  mat(p, y, len = 1, uv) { const v = p.map(a => new T.Vector2(a[0], a[1])); for (const t of T.ShapeUtils.triangulateShape(v, [])) for (const i of len > 0 ? [t[0], t[2], t[1]] : t) { this.p.push(v[i].x, y, v[i].y); this.n.push(0, len, 0); this.u.push(...(uv ? uv(v[i].x, v[i].y) : [0, 0])) } return this }
  hinh() { const g = new T.BufferGeometry; for (const [k, a, n] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(a, n)); return g }
}
export function dung3D({ box, MB, HB, QH = [], DAT, MAU, S, tinh, maCan, nhomT, chonCan, chonToa, sauVe, themNhan }) {
  const R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }), C = R.domElement, cham = matchMedia('(pointer:coarse)').matches; C.id = 'c3'; C.setAttribute('role', 'img'); C.setAttribute('aria-label', 'Sa bàn 3D 7 tòa Masteri Grand Coast'); box.prepend(C);
  let net = Math.min(devicePixelRatio, 2); R.setPixelRatio(net); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.localClippingEnabled = true;
  const K = HB.ty_le, [AW, AH] = HB.anh, g = p => [(p[0] - AW / 2) * K, (p[1] - AH / 2) * K], uvA = (x, z) => [x / K / AW + .5, .5 - z / K / AH], RX = AW * K / 2, RZ = AH * K / 2;
  const sc = new T.Scene, TR = '#cfe0ea'; sc.fog = new T.Fog(TR, 750, 2300); const cam = new T.PerspectiveCamera(32, 1, 3, 6000), AN = R.capabilities.getMaxAnisotropy();
  sc.add(new T.HemisphereLight('#ffffff', '#cfc8b8', 1.9)); const sun = new T.DirectionalLight('#fff0d8', 2.4); sun.position.set(230, 330, 250); sun.castShadow = true; sun.shadow.mapSize.set(cham ? 2048 : 4096, cham ? 2048 : 4096); Object.assign(sun.shadow.camera, QH.length ? { left: -560, right: 560, top: 400, bottom: -400, near: 20, far: 1500 } : { left: -400, right: 400, top: 190, bottom: -190, near: 20, far: 1100 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .5; sc.add(sun);
  const ve2 = (w, h, fn) => { const c = D.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = AN; return t }, D = document;
  { const c = ve2(16, 512, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#7fb2d6'); q.addColorStop(.55, '#b9d6e6'); q.addColorStop(1, '#eaf0ee'); x.fillStyle = q; x.fillRect(0, 0, w, h) }), v = new T.Mesh(new T.SphereGeometry(5200, 24, 12, 0, PI * 2, 0, PI / 2 + .05), new T.MeshBasicMaterial({ map: c, side: T.BackSide, fog: false, depthWrite: false })); v.renderOrder = -20; v.onBeforeRender = (_, __, k) => { v.position.set(k.position.x, -60, k.position.z); v.updateMatrixWorld() }; v.frustumCulled = false; sc.add(v) }
  // nền: ảnh tổng mặt bằng, mép ảnh mờ dần ra màu đất và mặt hồ
  const phang = (x0, z0, x1, z1, m, y, o) => { const q = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), m); q.rotation.x = -PI / 2; q.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); q.renderOrder = o; sc.add(q); return q };
  phang(-5000, -5000, 5000, 5000, new T.MeshBasicMaterial({ color: '#6f7a62', depthWrite: false }), -1, -12);
  // ảnh vệ tinh Esri quanh dự án, đặt theo VT; hồ ao tô xanh (mat-nuoc.js)
  const det = VT[0] * VT[4] - VT[1] * VT[3], vao = (X, Y) => { X -= VT[2]; Y -= VT[5]; return g([(VT[4] * X - VT[1] * Y) / det, (-VT[3] * X + VT[0] * Y) / det]) };
  { const RR = 20037508.342789244;
    const TAM = [VT[0] * AW / 2 + VT[1] * AH / 2 + VT[2], VT[3] * AW / 2 + VT[4] * AH / 2 + VT[5]], tai = new T.TextureLoader(); tai.setCrossOrigin('anonymous');
    const o4 = (z, ban, y, o) => { const S = 2 * RR / 2 ** z, i0 = Math.floor((TAM[0] + RR) / S), j0 = Math.floor((RR - TAM[1]) / S);
      for (let i = i0 - ban; i <= i0 + ban; i++) for (let j = j0 - ban; j <= j0 + ban; j++) { if (Math.hypot(i - i0, j - j0) > ban + .75) continue;
        const x0 = i * S - RR, x1 = x0 + S, y1 = RR - j * S, y0 = y1 - S;
        tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`, t => { toNuoc(t, z, i, j); t.colorSpace = T.SRGBColorSpace; t.anisotropy = AN;
          const b = new T.BufferGeometry, q = [[x0, y1], [x1, y1], [x1, y0], [x0, y0]].map(p => vao(...p)); b.setAttribute('position', new T.Float32BufferAttribute(q.flatMap(p => [p[0], 0, p[1]]), 3)); b.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); b.setIndex([0, 3, 2, 0, 2, 1]);
          const m = new T.Mesh(b, new T.MeshBasicMaterial({ map: t, color: '#f2efe8', side: T.DoubleSide, depthWrite: false })); m.position.y = y; m.renderOrder = o; sc.add(m); ve() }, undefined, () => {}) } };
    o4(16, 3, -.6, -11); o4(18, 3, -.3, -10) }
  const anh = new T.TextureLoader().load('tong-the.webp', () => ve()); anh.colorSpace = T.SRGBColorSpace; anh.anisotropy = AN;
  const mo = ve2(1024, 365, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); for (const [a, b, c, d] of [[0, 0, 70, 0], [w, 0, w - 70, 0], [0, 0, 0, 16], [0, h, 0, h - 110]]) { const q = x.createLinearGradient(a, b, c, d); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, w, h) } }); mo.colorSpace = T.NoColorSpace;
  phang(-RX, -RZ, RX, RZ, new T.MeshBasicMaterial({ map: anh, alphaMap: mo, transparent: true, depthWrite: false }), 0, -7); const bong = phang(-RX, -RZ, RX, RZ, new T.ShadowMaterial({ opacity: .34, depthWrite: false }), .03, -5); bong.receiveShadow = true;
  // mặt đứng 4 nhịp x 4 tầng theo phối cảnh: tường nâu xám, trụ sáng chạy dọc, ban công kính
  const veMD = (tuong, tru, tru2, san) => ve2(1024, 1024, (x, w, h) => { const c = w / 4, r = h / 4; x.fillStyle = tuong; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const X = i * c, Y = j * r, k = x.createLinearGradient(0, Y, 0, Y + r); k.addColorStop(0, '#a9c2cd'); k.addColorStop(.5, '#6d8794'); k.addColorStop(1, '#465a66'); const am = (i * 3 + j * 5) % 7 === 0;
    if (i % 2) { x.fillStyle = '#35322f'; x.fillRect(X + 18, Y + 16, c - 36, r - 26); x.fillStyle = k; x.fillRect(X + 34, Y + 30, c - 68, r - 74); if (am) { x.fillStyle = 'rgba(250,214,140,.6)'; x.fillRect(X + 34, Y + 30, c - 68, r - 74) } x.fillStyle = '#2a2826'; x.fillRect(X + c / 2 - 3, Y + 30, 6, r - 74); x.fillStyle = 'rgba(176,200,210,.72)'; x.fillRect(X + 12, Y + r - 92, c - 24, 68); x.fillStyle = '#c9c2b8'; x.fillRect(X + 10, Y + r - 97, c - 20, 6); x.fillRect(X + 8, Y + r - 24, c - 16, 14) }
    else for (const [a, b] of [[40, 74], [142, 74]]) { x.fillStyle = '#2f2c2a'; x.fillRect(X + a - 5, Y + 29, b + 10, r - 66); x.fillStyle = k; x.fillRect(X + a, Y + 34, b, r - 76); if (am) { x.fillStyle = 'rgba(250,214,140,.5)'; x.fillRect(X + a, Y + 34, b, r - 76) } }
    x.fillStyle = san; x.fillRect(X, Y + r - 8, c, 8) }
    x.fillStyle = tru; for (const i of [0, 2]) x.fillRect(i * c, 0, 15, h); x.fillStyle = tru2; for (const i of [0, 2]) x.fillRect(i * c + 15, 0, 5, h) }), MD = veMD('#4b4641', '#b9aca0', '#8d8177', '#48443f');
  const DE = ve2(256, 256, (x, w, h) => { x.fillStyle = '#4a4038'; x.fillRect(0, 0, w, h); const k = x.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#f7d999'); k.addColorStop(.55, '#b59a73'); k.addColorStop(1, '#5d6a70'); x.fillStyle = k; x.fillRect(12, 22, w - 24, h - 30); x.fillStyle = '#3a322c'; x.fillRect(w / 2 - 4, 22, 8, h - 30); x.fillRect(12, h * .42, w - 24, 7) });
  const TH = ve2(256, 256, (x, w, h) => { x.fillStyle = '#dcd8d1'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = '#6f7f88'; x.fillRect(i * 64 + 16, j * 64 + 14, 32, 34); x.fillStyle = '#b8b2a8'; x.fillRect(i * 64, j * 64 + 58, 64, 4) } });
  const them = (hinh, m, cha, b = true) => { const k = new T.Mesh(hinh, m); k.castShadow = b; k.receiveShadow = true; cha.add(k); return k }, lam = (c, e) => new T.MeshLambertMaterial({ color: c, ...e }), matAnh = new T.MeshLambertMaterial({ map: anh, color: '#e6e6e6' });
  for (const t of HB.thap) { const p = xuoi(t.p.map(g)); them(new Khoi().tuong(p, 0, t.cao, 14, 0, 1).hinh(), lam('#fff', { map: TH }), sc); them(new Khoi().mat(p, t.cao, 1, uvA).hinh(), matAnh, sc) }
  // 7 tòa
  const TOA = {}, mTe = lam('#fff', { map: DE }), mDong = lam('#8a7358', { side: T.DoubleSide }), mGach = lam('#8c5848'), mXam = lam('#85807a', { side: T.DoubleSide });
  for (const k in DAT) {
    const [s, tx, ty] = DAT[k], w = p => g([p[0] * s + tx, p[1] * s + ty]), b = xuoi(HB.toa[k].bao.map(g)), cat = new T.Plane(new T.Vector3(0, -1, 0), 9999), cp = { clippingPlanes: [cat], clipShadows: true }, o = TOA[k] = { k, b, w, cat, mai: new T.Group, nhom: {} };
    them(new Khoi().tuong(no(b, -.5), 0, H3 - .6, 6).hinh(), mTe, sc); them(new Khoi().tuong(no(b, 1), H3 - 1, H3 - .2).mat(no(b, 1), H3 - .2).mat(no(b, 1), H3 - 1, -1).hinh(), mDong, sc);
    o.tuong = them(new Khoi().tuong(b, H3 - .2, MAI, 14.4, 0, 25 / 4).hinh(), lam('#fff', { map: MD, side: T.DoubleSide, ...cp }), sc);
    const san = new Khoi, v = no(b, .3); for (let f = 4; f <= 28; f++) san.tuong(v, yS(f) - .3, yS(f)).mat(v, yS(f)).mat(v, yS(f) - .3, -1); them(san.hinh(), lam('#a99d91', cp), sc);
    sc.add(o.mai); them(new Khoi().mat(b, MAI + .05, 1, uvA).hinh(), matAnh, o.mai, false); them(new Khoi().tuong(no(b, .35), MAI - .2, MAI + 1.7).tuong(no(b, -.05).reverse(), MAI - .2, MAI + 1.7).hinh(), mXam, o.mai);
    for (const n of HB.toa[k].ngoi) { const q = xuoi(n.map(g)); them(new Khoi().tuong(q, MAI, MAI + 5, 4).mat(q, MAI + 5).hinh(), mGach, o.mai); them(new Khoi().tuong(no(q, .35), MAI + 4.6, MAI + 5.2).mat(no(q, .35), MAI + 5.2).hinh(), mDong, o.mai, false) }
    for (const l of MB[k].loi.slice(0, 1)) { const q = xuoi(l.map(w)); them(new Khoi().tuong(q, MAI, MAI + 6.5).mat(q, MAI + 6.5).hinh(), lam('#8f9499'), o.mai) }
    const X = b.map(p => p[0]), Z = b.map(p => p[1]); o.c = [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Z) + Math.max(...Z)) / 2]; o.rong = [Math.max(...X) - Math.min(...X), Math.max(...Z) - Math.min(...Z)];
    o.doan = []; b.forEach((a, i) => { const e = b[(i + 1) % b.length], n = Math.max(1, Math.ceil(Math.hypot(e[0] - a[0], e[1] - a[1]) / .9)), [x, z] = huong(a, e), t = j => [a[0] + (e[0] - a[0]) * j / n, a[1] + (e[1] - a[1]) * j / n]; for (let j = 0; j < n; j++) { const m = t(j + .5); o.doan.push({ p: [t(j), t(j + 1)], n: [z, -x], m: [m[0] - z * .8, m[1] + x * .8] }) } });
  }
  // 8 tòa còn lại quanh hồ Wonder Wave Park: Lumière SpringBay, Lumière Ocean Crest (quanh/quanh.json, tools/quanh_grand_coast.py), chỉ là khối minh họa, không có bảng hàng
  const QUANH = [], nhanQ = [];
  for (const d of QH) {
    const m = d.m, q = p => vao(m[0] * p[0] + m[1] * p[1] + m[2], m[3] * p[0] + m[4] * p[1] + m[5]), tq = new T.TextureLoader().load('quanh/' + d.anh + '?v=1', () => ve()); tq.colorSpace = T.SRGBColorSpace; tq.anisotropy = AN;
    const o = [[0, 0], [d.w, 0], [d.w, d.h], [0, d.h]].map(q), nen = (vl, y, thu) => { const b = new T.BufferGeometry; b.setAttribute('position', new T.Float32BufferAttribute(o.flatMap(p => [p[0], 0, p[1]]), 3)); b.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); b.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); b.setIndex([0, 3, 2, 0, 2, 1]); const k = new T.Mesh(b, vl); k.position.y = y; k.renderOrder = thu; sc.add(k); return k };
    nen(new T.MeshBasicMaterial({ map: tq, transparent: true, side: T.DoubleSide, depthWrite: false }), -.05, -8); nen(new T.ShadowMaterial({ opacity: .34, depthWrite: false }), .02, -6).receiveShadow = true;
    const sang = d.ma === 'sb', md = lam('#fff', { map: sang ? veMD('#d8d0c1', '#4d6847', '#36492f', '#a79f90') : veMD('#3a3836', '#c2a25c', '#8f7440', '#3c3936'), side: T.DoubleSide }), vien = lam(sang ? '#5b7351' : '#b59a62', { side: T.DoubleSide }), mSan = lam(sang ? '#ddd6c8' : '#9c8a68'), tam = [0, 0]; let n = 0;
    // mái: ảnh tổng mặt bằng của chính dự án đó, mỗi đỉnh lấy đúng điểm ảnh
    const mi = d.m, dq = mi[0] * mi[4] - mi[1] * mi[3], veQ = (x, z) => { const u = x / K + AW / 2, v = z / K + AH / 2, X = VT[0] * u + VT[1] * v + VT[2] - mi[2], Y = VT[3] * u + VT[4] * v + VT[5] - mi[5]; return [(mi[4] * X - mi[1] * Y) / dq / d.w, 1 - (-mi[3] * X + mi[0] * Y) / dq / d.h] };
    for (const t of d.toa) {
      const b = xuoi(t.p.map(q)); them(new Khoi().tuong(no(b, -.5), 0, H3 - .6, 6).hinh(), mTe, sc); them(new Khoi().tuong(no(b, 1), H3 - 1, H3 - .2).mat(no(b, 1), H3 - .2).mat(no(b, 1), H3 - 1, -1).hinh(), vien, sc);
      QUANH.push(them(new Khoi().tuong(b, H3 - .2, MAI, 14.4, 0, 25 / 4).hinh(), md, sc)); const s = new Khoi, v = no(b, .3); for (let f = 4; f <= 28; f++) s.tuong(v, yS(f) - .3, yS(f)); them(s.hinh(), mSan, sc);
      QUANH.push(them(new Khoi().mat(b, MAI + .05, 1, veQ).hinh(), lam('#e6e6e6', { map: tq }), sc, false)); them(new Khoi().tuong(no(b, .35), MAI - .2, MAI + 1.7).tuong(no(b, -.05).reverse(), MAI - .2, MAI + 1.7).hinh(), vien, sc);
      const X = b.map(p => p[0]), Z = b.map(p => p[1]), c = [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Z) + Math.max(...Z)) / 2]; tam[0] += c[0]; tam[1] += c[1]; n++; nhanQ.push({ t: t.ten, x: c[0], y: MAI + 11, z: c[1] });
    }
    const g0 = q([d.w / 2, d.h / 2]); nhanQ.push({ t: `${d.ten} · ${n} tòa`, url: d.url, da: 1, x: g0[0], y: 2, z: g0[1] });
  }
  // mặt bằng Vin 2, Vin 3 và mọi tòa chung cư khác trong khu (anh Hiếu yêu cầu 23/12/2026), dùng chung du-an/vinhomes-ocean-park-2/quanh/
  let NEN = null, KH = null; if (QH.length) { const U = '/du-an/vinhomes-ocean-park-2/quanh/', loi = e => console.warn('Vin 2, Vin 3', e);
<<<<<<< HEAD
    import(U + 'nen-cc.js?v=10').then(m => m.nenVin2({ THREE: T, scene: sc, cam, r: R, can: () => ve(), met: vao, H: () => box.clientHeight, y: -.25, thu: -8, nhan: false, bo: ['Masteri Grand Coast', 'Lumière SpringBay', 'Lumière Ocean Crest'] })).then(n => { NEN = n; ve() }).catch(loi);
=======
    import(U + 'nen-cc.js?v=9').then(m => m.nenVin2({ THREE: T, scene: sc, cam, r: R, can: () => ve(), met: vao, H: () => box.clientHeight, y: -.25, thu: -8, nhan: false, bo: ['Masteri Grand Coast', 'Lumière SpringBay', 'Lumière Ocean Crest'] })).then(n => { NEN = n; ve() }).catch(loi);
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
    import(U + 'khoi-cc.js?v=3').then(m => (m.veTinh({ THREE: T, scene: sc, met: vao, can: () => ve(), tam: [11797600, 2386000], lop: [[15, 5, -.8, -11.5]] }).catch(() => {}), m).taoKhoi({ THREE: T, scene: sc, met: vao, can: () => ve(), bo: ['Masteri Grand Coast', 'Lumière SpringBay', 'Lumière Ocean Crest'] })).then(k => { KH = k; themNhan && themNhan(Object.values(k.da).map(d => ({ t: `${d.ten} · ${d.n} tòa`, url: d.url, da: 1, x: d.x, y: d.h + 30, z: d.z }))); ve() }).catch(loi) }
  // căn (toạ độ mét) của một nhóm tầng, và đoạn tường ngoài thuộc căn nào
  const canNhom = (o, n) => { const id = n.t[0]; if (o.nhom[id]) return o.nhom[id]; const ds = n.o.map(u => ({ u, p: u.s.map(o.w) })), r = o.nhom[id] = { ds }; r.cua = o.doan.map(d => tai(ds, ...d.m, 2.4)); return r };
  const tai = (ds, x, z, gan) => { let i = ds.findIndex(c => trong(c.p, x, z)); if (i < 0 && gan) { let m = gan; ds.forEach((c, k) => { const d = xa(c.p, x, z); if (d < m) { m = d; i = k } }) } return i };
  // tô căn trên bảng hàng lên mặt đứng
  const to = new T.Group; sc.add(to); const MS = { con: '#1fc268', check: '#f7bd10', chon: '#e31b23' };
  function toMat() {
    for (const c of to.children) { c.geometry.dispose(); c.material.dispose() } to.clear(); const s = S(), B = {};
    for (const k in TOA) for (const n of MB[k].nhom) { const r = canNhom(TOA[k], n); n.o.forEach((u, i) => { if (!u.c || (s.loc !== 'all' && u.l !== s.loc)) return; for (const f of n.t) { const ma = maCan(k, f, u.c), tt = ma === s.chon ? 'chon' : tinh(ma); if (!MS[tt] || (s.tap && tt !== 'chon' && !s.tap.has(ma)) || (s.cat && s.nhin === k && +f >= +s.tang)) continue; const P = B[tt] ||= []; r.cua.forEach((c, j) => { if (c !== i) return; const d = TOA[k].doan[j], e = .42, [a, b] = d.p.map(q => [q[0] + d.n[0] * e, q[1] + d.n[1] * e]), y0 = yS(+f) + .08, y1 = yS(+f + 1) - .4; for (const [q, y] of [[a, y0], [b, y1], [b, y0], [a, y0], [a, y1], [b, y1]]) P.push(q[0], y, q[1]) }) } }) }
    for (const k in B) { const h = new T.BufferGeometry; h.setAttribute('position', new T.Float32BufferAttribute(B[k], 3)); to.add(new T.Mesh(h, new T.MeshBasicMaterial({ color: MS[k], transparent: true, opacity: .86, side: T.DoubleSide }))) }
  }
  // mặt bằng tầng trên lát cắt: bản vẽ chủ đầu tư, không có bản vẽ thì tô theo loại căn
  const ANH = {}, taiAnh = n => ANH[n] ||= new Promise((ok, loi) => { const i = new Image; i.onload = () => ok(i); i.onerror = loi; i.src = `mb/${n}.webp` }), LE = 14, css = getComputedStyle(D.documentElement), mauL = l => css.getPropertyValue(MAU[l]).trim();
  const cv = D.createElement('canvas'), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = AN; const mp = new T.Mesh(new T.BufferGeometry, new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.DoubleSide })), lot = new T.Mesh(new T.BufferGeometry, new T.MeshBasicMaterial({ color: '#f4f2ec', side: T.DoubleSide })), vach = new T.Mesh(new T.BufferGeometry, lam('#f3f1ec', { side: T.DoubleSide })); mp.renderOrder = 2; mp.visible = lot.visible = vach.visible = false; sc.add(lot, mp, vach); let luot = 0, hinhCu = '';
  async function veMb() {
    const s = S(), id = ++luot, bat = s.cat && TOA[s.nhin]; mp.visible &&= bat; lot.visible = vach.visible = !!bat; if (!bat) return; const o = TOA[s.nhin], n = nhomT(o.k, s.tang), [x, y, w, h] = MB[o.k].khung, yy = yS(+s.tang), q = [[x - LE, y - LE], [x + w + LE, y - LE], [x + w + LE, y + h + LE], [x - LE, y + h + LE]].map(o.w), key = o.k + n.t[0];
    if (hinhCu !== key) { hinhCu = key; const b = new T.BufferGeometry; b.setAttribute('position', new T.Float32BufferAttribute(q.flatMap(p => [p[0], 0, p[1]]), 3)); b.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); b.setIndex([0, 3, 2, 0, 2, 1]); mp.geometry.dispose(); mp.geometry = b; lot.geometry.dispose(); lot.geometry = new Khoi().mat(no(o.b, .3), 0).hinh(); const t = new Khoi; for (const c of canNhom(o, n).ds) t.tuong(xuoi(c.p), 0, .85); vach.geometry.dispose(); vach.geometry = t.hinh(); mp.visible = false }
    lot.position.y = yy + .04; mp.position.y = yy + .1; vach.position.y = yy; const im = n.a ? await taiAnh(n.a).catch(() => null) : null; if (id !== luot) return;
    const k = Math.min(4096 / (w + 2 * LE), 4096 / (h + 2 * LE), 2.62), CW = Math.round((w + 2 * LE) * k), CH = Math.round((h + 2 * LE) * k), c = cv.getContext('2d'); if (cv.width !== CW || cv.height !== CH) { cv.width = CW; cv.height = CH; tx.dispose() } c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, CW, CH); c.imageSmoothingQuality = 'high'; c.lineJoin = 'round'; const duong = p => { c.beginPath(); p.forEach((a, i) => c[i ? 'lineTo' : 'moveTo']((a[0] - x + LE) * k, (a[1] - y + LE) * k)); c.closePath() };
    if (im) c.drawImage(im, 0, 0, CW, CH); else { c.lineWidth = 3 * k; c.strokeStyle = '#54525a'; duong(MB[o.k].nen); c.fillStyle = '#f4f2ed'; c.fill(); c.stroke(); for (const l of MB[o.k].loi) { duong(l); c.fillStyle = '#c9c9c6'; c.fill(); c.stroke() } }
    for (const u of n.o) { const ma = u.c ? maCan(o.k, s.tang, u.c) : '', tt = ma ? tinh(ma) : ''; duong(u.s); if (!im) { c.fillStyle = mauL(u.l); c.fill() } if (s.loc !== 'all' && u.l !== s.loc) { c.fillStyle = 'rgba(255,255,255,.76)'; c.fill() } else if (tt) { const m = { con: [18, 180, 85], check: [242, 183, 5], ban: [109, 115, 120] }[tt]; c.fillStyle = `rgba(${m},${tt === 'ban' ? .5 : .16})`; c.fill(); if (tt !== 'ban') { c.save(); c.clip(); c.lineWidth = 13 * k; c.strokeStyle = `rgb(${m})`; c.stroke(); c.restore() } } if (!im) { c.lineWidth = 3 * k; c.strokeStyle = '#54525a'; c.stroke() } if (ma && ma === s.chon) { c.lineWidth = 8 * k; c.strokeStyle = '#e31b23'; c.stroke() } }
    tx.needsUpdate = true; mp.visible = true; ve();
  }
  function capNhat() { const s = S(); for (const k in TOA) { const c = s.cat && s.nhin === k; TOA[k].cat.constant = c ? yS(+s.tang) + .85 : 9999; TOA[k].mai.visible = !c } toMat(); veMb(); R.shadowMap.needsUpdate = true; ve() }

  /* máy quay */
  const M = { x: 0, y: 0, z: 0, d: 700, a: 0, p: .9 };
  const up = () => { M.p = Math.min(1.5, Math.max(.02, M.p)); M.d = Math.min(QH.length ? 7000 : 1600, Math.max(26, M.d)); { const X = QH.length ? 4200 : RX, Z = QH.length ? 4200 : RZ; M.x = Math.max(-X, Math.min(X, M.x)); M.z = Math.max(-Z, Math.min(Z, M.z)) } const s = Math.sin(M.p) * M.d; cam.position.set(M.x + s * Math.sin(M.a), M.y + Math.cos(M.p) * M.d, M.z + s * Math.cos(M.a)); cam.lookAt(M.x, M.y, M.z); const n = Math.max(1, M.d * .03); if (cam.near !== n) { cam.near = n; cam.far = M.d * 4 + 5000; cam.updateProjectionMatrix() } sc.fog.near = Math.max(750, M.d * 1.25); sc.fog.far = sc.fog.near + 1700 + (QH.length ? M.d * 1.5 : 0); ve() };
  let bay = 0, tr = 0, vt = null; const dung = () => { vt = null; cancelAnimationFrame(bay); cancelAnimationFrame(tr) };
  function den(b, ngay) { dung(); const a = { ...M }; b = { ...a, ...b }; let da = (b.a - a.a) % (2 * PI); if (da > PI) da -= 2 * PI; if (da < -PI) da += 2 * PI; b.a = a.a + da; const t0 = performance.now(), L = ngay || matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 800; const di = () => { const t = Math.min(1, (performance.now() - t0) / L), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; for (const k in a) M[k] = a[k] + (b[k] - a[k]) * e; up(); if (t < 1) bay = requestAnimationFrame(di) }; di() }
  const vua = (w, h) => { const a = Math.tan(cam.fov * PI / 360); return Math.max(h / 2 / a, w / 2 / a / (box.clientWidth / box.clientHeight)) };
  function nhin(ngay) {
    const s = S(), o = TOA[s.nhin], hep = box.clientWidth < 700; if (!o) return den(s.nhin === 'all' ? QH.length ? hep ? { x: 90, y: 20, z: 120, d: vua(700, 1000), a: -1.12, p: .86 } : { x: 62, y: 40, z: 100, d: vua(1180, 500), a: 0, p: .98 } : hep ? { x: -20, y: 30, z: 0, d: vua(330, 540), a: -1.12, p: .96 } : { x: 14, y: 62, z: 20, d: vua(640, 260), a: -.12, p: 1.19 } : { x: s.nhin === 'W' ? -140 : 185, y: hep ? 32 : 52, z: 10, d: vua(hep ? 270 : 370, 205), a: s.nhin === 'W' ? -.3 : .3, p: 1.17 }, ngay);
    const [w, h] = o.rong; if (!s.cat) return den({ x: o.c[0], y: 45, z: o.c[1], d: vua(hep ? 92 : 130, hep ? 165 : 132), a: o.k[0] === 'L' ? .42 : -.55, p: 1.12 }, ngay);
    // điện thoại: tòa Z nằm ngang cho vừa; dời tâm để mặt bằng không nằm dưới nút và thẻ căn
    const ngang = hep && o.k[0] === 'Z', a = ngang ? PI / 2 : 0, [rx, ry] = ngang ? [h, w] : [w, h], d = vua(rx * (hep ? 1.42 : 1.5), ry * (hep ? 1.9 : o.k[0] === 'L' ? 1.75 : 1.42)), px = 2 * d * Math.tan(cam.fov * PI / 360) / box.clientHeight, sx = !hep && s.chon ? 150 * px : 0, sy = (hep ? s.chon ? 66 : -44 : 0) * px;
    den({ x: o.c[0] + Math.cos(a) * sx + Math.sin(a) * sy, y: yS(+s.tang), z: o.c[1] - Math.sin(a) * sx + Math.cos(a) * sy, d, a, p: .24 }, ngay);
  }
  const ng = new Map; let dn = null, keo = false; const bat = () => S().b3;
  const quay = (dx, dy) => { const h = box.clientHeight; M.a -= dx * 4.2 / h; M.p -= dy * 2.8 / h }, doi = (dx, dy) => { const k = 2 * M.d * Math.tan(cam.fov * PI / 360) / box.clientHeight, s = Math.sin(M.a), c = Math.cos(M.a), f = dy * k / Math.max(.35, Math.cos(M.p)); M.x -= c * dx * k + s * f; M.z -= -s * dx * k + c * f };
  const hai = () => { const [a, b] = [...ng.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, l: Math.max(10, Math.hypot(b.x - a.x, b.y - a.y)), g: Math.atan2(b.y - a.y, b.x - a.x) } };
  C.addEventListener('pointerdown', e => { if (!bat()) return; if (e.isPrimary) ng.clear(); dung(); ng.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp }); dn = ng.size === 1 ? [e.clientX, e.clientY] : null; keo = e.pointerType === 'mouse' && (e.button > 0 || e.shiftKey); if (e.pointerType === 'mouse') e.preventDefault(); D.activeElement?.blur?.() });
  addEventListener('pointermove', e => { const p = ng.get(e.pointerId); if (!p) return; if (e.pointerType === 'mouse' && !e.buttons) return ng.clear();
    if (ng.size === 1) { const dx = e.clientX - p.x, dy = e.clientY - p.y; if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 7) return; dn = null; const f = keo ? doi : quay, n = Math.max(.5, (e.timeStamp - p.t) / 16.7); f(dx, dy); vt = [dx / n, dy / n, f]; p.x = e.clientX; p.y = e.clientY; p.t = e.timeStamp }
    else { const a = hai(); p.x = e.clientX; p.y = e.clientY; const b = hai(); let q = b.g - a.g; if (q > PI) q -= 2 * PI; if (q < -PI) q += 2 * PI; M.d *= a.l / b.l; M.a += q; doi(b.x - a.x, b.y - a.y); vt = null } up() });
  const truot = () => { if (!vt) return; vt[0] *= .92; vt[1] *= .92; if (Math.hypot(vt[0], vt[1]) < .25) { vt = null; return } vt[2](vt[0], vt[1]); up(); tr = requestAnimationFrame(truot) };
  const tha = e => { if (!ng.delete(e.pointerId)) return; if (ng.size) { vt = null; return } if (dn && e.type === 'pointerup') bam(e); else if (vt && e.type === 'pointerup') { vt = [...vt.slice(0, 2).map(v => Math.max(-45, Math.min(45, v))), vt[2]]; tr = requestAnimationFrame(truot) } dn = null };
  addEventListener('pointerup', tha); addEventListener('pointercancel', tha); addEventListener('blur', () => ng.clear());
  C.addEventListener('wheel', e => { e.preventDefault(); dung(); M.d *= Math.exp(Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * .0032); up() }, { passive: false }); C.addEventListener('contextmenu', e => e.preventDefault()); C.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault() }, { passive: false });
  function bam(e) {
    const r = C.getBoundingClientRect(), rc = new T.Raycaster, s = S(); rc.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); let h = null;
    if (s.cat && lot.visible) { const q = rc.intersectObject(lot)[0]; if (q) h = { d: q.distance, k: s.nhin, f: +s.tang, x: q.point.x, z: q.point.z, g: .6 } }
    for (const k in TOA) { const cao = s.cat && k === s.nhin ? yS(+s.tang) : 1e9, q = rc.intersectObject(TOA[k].tuong).find(i => i.point.y < cao); if (q && (!h || q.distance < h.d)) { const b = TOA[k].doan.reduce((m, d) => { const l = Math.hypot(d.m[0] - q.point.x, d.m[1] - q.point.z); return l < m.l ? { l, d } : m }, { l: 1e9 }).d; h = { d: q.distance, k, f: Math.floor((q.point.y - H3) / HT) + 3, x: b.m[0], z: b.m[1], g: 2.4 } } if (TOA[k].mai.visible) { const m = rc.intersectObject(TOA[k].mai)[0]; if (m && (!h || m.distance < h.d)) h = { d: m.distance, k, f: 0 } } }
    { const q = rc.intersectObjects(QUANH, false)[0]; if (q && h && q.distance < h.d) return }
    if (!h) return; if (h.k !== s.nhin) return chonToa(h.k); const f = String(h.f).padStart(2, '0'), n = nhomT(h.k, f); if (!n) return; const i = tai(canNhom(TOA[h.k], n).ds, h.x, h.z, h.g), u = n.o[i]; if (u && u.c) chonCan(maCan(h.k, f, u.c));
  }
  /* vẽ */
  let xin = 0, truoc = 0, giat = 0; const v3 = new T.Vector3, chieuM = (x, y, z) => { v3.set(x, y, z).project(cam); return v3.z > 1 ? null : [(v3.x + 1) / 2 * box.clientWidth, (1 - v3.y) / 2 * box.clientHeight] };
  const ve = () => { if (!xin) xin = requestAnimationFrame(t => { xin = 0; if (!bat()) return; const x = t - truoc; truoc = t; if ((ng.size || vt) && x > 1 && x < 250) { giat = x > 34 ? giat + 1 : Math.max(0, giat - 1); if (giat > 14 && net > 1) { giat = 0; net = Math.max(1, net - .5); R.setPixelRatio(net) } } if (NEN) NEN.ve(); R.render(sc, cam); sauVe() }) };
  function co() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, w < 700 ? 0 : -30, w < 700 ? -26 : 0, w, h); cam.updateProjectionMatrix(); ve() }
  co();
  return { nen: () => NEN, xa: () => M.d, toanKhu: () => { const D = KH ? Object.values(KH.da) : [], X = [0, ...D.map(d => d.x)], Z = [0, ...D.map(d => d.z)]; den({ x: (Math.min(...X) + Math.max(...X)) / 2, y: 0, z: (Math.min(...Z) + Math.max(...Z)) / 2, d: vua(3300, 3500), a: PI - 1.12, p: .62 }) }, nhanQ, chieuM, canvas: C, capNhat, nhin, co, ve, M, phong: f => den({ d: M.d / f }), xoay: r => den({ a: M.a + r * PI / 6 }),
    chieu: p => { const q = g(p), s = S(); return chieuM(q[0], yS(+s.tang) + .1, q[1]) }, dinhToa: k => chieuM(TOA[k].c[0], (S().cat && S().nhin === k ? yS(+S().tang) : MAI) + 13, TOA[k].c[1]), diemDat: (x, y, c = 1) => { const q = g([x, y]); return chieuM(q[0], c, q[1]) }, gocBac: () => M.a * 180 / PI };
}
