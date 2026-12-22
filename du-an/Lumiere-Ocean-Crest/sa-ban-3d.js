// Lớp 3D của sa bàn Lumière Ocean Crest: 4 tòa dựng đúng viền nhà trên phối cảnh chủ đầu tư, đặt trong toàn khu Vinhomes Ocean Park 2 và Ocean Park 3.
// hinh-3d.json, 3d/nen-gan.webp, 3d/phoi-canh.webp dựng bằng tools/build_ocean_crest_3d.py (toạ độ mét chung với du-an/Ocean-City/lots-ocean-city.json).
// Nền xa dùng chung /du-an/Masteri-Grand-Coast/khu/nen-khu.webp. Chiều cao tầng chỉ là minh họa. Máy không có WebGL thì sa-ban.js giữ bản 2D.
import * as T from 'three';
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
export function dung3D({ box, MB, HB, QH = [], DAT, MAU, S, tinh, maCan, nhomT, chonCan, chonToa, sauVe, BV_U, banVe }) {
  const R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }), C = R.domElement, cham = matchMedia('(pointer:coarse)').matches; C.id = 'c3'; C.setAttribute('role', 'img'); C.setAttribute('aria-label', 'Sa bàn 3D Lumière Ocean Crest trong toàn khu Vinhomes Ocean Park 2 và Ocean Park 3'); box.prepend(C);
  let net = Math.min(devicePixelRatio, 2); R.setPixelRatio(net); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.localClippingEnabled = true;
  // phối cảnh px -> mét (khung Ocean City) -> thế giới 3D (mét, gốc ở tâm dự án, trục z hướng Nam)
  const [a, b, e, c, d, f] = HB.A, [cx, cz] = HB.tam, [AW, AH] = HB.anh, det = a * d - b * c;
  const g = p => [a * p[0] + b * p[1] + e - cx, c * p[0] + d * p[1] + f - cz], gm = (x, y) => [x - cx, y - cz];
  const veAnh = (x, z) => { x += cx - e; z += cz - f; return [(d * x - b * z) / det, (-c * x + a * z) / det] }, uvA = (x, z) => { const [u, v] = veAnh(x, z); return [u / AW, 1 - v / AH] };
  const [FW, FH] = HB.khung, BX = [-cx + 150, FW - cx - 150], BZ = [-cz + 150, FH - cz - 150];
  const sc = new T.Scene, TR = '#d6e3ea'; sc.fog = new T.Fog(TR, 900, 2600); const cam = new T.PerspectiveCamera(32, 1, 3, 9000), AN = R.capabilities.getMaxAnisotropy(), D = document;
  sc.add(new T.HemisphereLight('#ffffff', '#cfc8b8', 1.9)); const sun = new T.DirectionalLight('#fff0d8', 2.4); sun.position.set(-160, 330, 260); sun.castShadow = true; sun.shadow.mapSize.set(cham ? 2048 : 4096, cham ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -340, right: 340, top: 260, bottom: -260, near: 20, far: 1100 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .5; sc.add(sun);
  const ve2 = (w, h, fn) => { const c = D.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = AN; return t };
  { const c = ve2(16, 512, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#7fb2d6'); q.addColorStop(.55, '#b9d6e6'); q.addColorStop(1, '#eaf0ee'); x.fillStyle = q; x.fillRect(0, 0, w, h) }), v = new T.Mesh(new T.SphereGeometry(8500, 24, 12, 0, PI * 2, 0, PI / 2 + .05), new T.MeshBasicMaterial({ map: c, side: T.BackSide, fog: false, depthWrite: false })); v.renderOrder = -20; v.onBeforeRender = (_, __, k) => { v.position.set(k.position.x, -60, k.position.z); v.updateMatrixWorld() }; v.frustumCulled = false; sc.add(v) }
  // nền: toàn khu Vin 2, Vin 3 (ảnh nhẹ), mặt bằng nét quanh dự án, phối cảnh chủ đầu tư trên khu đất; mép ảnh mờ dần
  const tai = new T.TextureLoader(), anhT = (src, mo) => { const t = tai.load(src, () => { R.shadowMap.needsUpdate = true; ve() }); t.colorSpace = T.SRGBColorSpace; t.anisotropy = AN; return t };
  const mep = (n, l) => { const t = ve2(n, n, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); for (const [p, q, r, s] of [[0, 0, l, 0], [w, 0, w - l, 0], [0, 0, 0, l], [0, h, 0, h - l]]) { const k = x.createLinearGradient(p, q, r, s); k.addColorStop(0, '#000'); k.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = k; x.fillRect(0, 0, w, h) } }); t.colorSpace = T.NoColorSpace; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t };
  const tu = (P, m, y, o) => { const h = new T.BufferGeometry; h.setAttribute('position', new T.Float32BufferAttribute(P.flatMap(p => [p[0], y, p[1]]), 3)); h.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); h.setIndex([0, 3, 2, 0, 2, 1]); h.computeVertexNormals(); const q = new T.Mesh(h, m); q.renderOrder = o; sc.add(q); return q };
  tu([[-9000, -9000], [9000, -9000], [9000, 9000], [-9000, 9000]], new T.MeshBasicMaterial({ color: '#e9ece6', depthWrite: false }), -.3, -12);
  tu([gm(0, 0), gm(FW, 0), gm(FW, FH), gm(0, FH)], new T.MeshBasicMaterial({ map: anhT('/du-an/Masteri-Grand-Coast/khu/nen-khu.webp?v=1'), depthWrite: false }), -.2, -11);
  { const [x0, y0, x1, y1] = HB.gan; tu([gm(x0, y0), gm(x1, y0), gm(x1, y1), gm(x0, y1)], new T.MeshBasicMaterial({ map: anhT('3d/nen-gan.webp?v=1'), alphaMap: mep(256, 30), transparent: true, depthWrite: false }), -.1, -10) }
  const anh = anhT('3d/phoi-canh.webp?v=1'), pc = [[0, 0], [AW, 0], [AW, AH], [0, AH]].map(g);
  tu(pc, new T.MeshBasicMaterial({ map: anh, alphaMap: mep(512, 26), transparent: true, depthWrite: false }), 0, -9);
  const bong = tu(pc, new T.ShadowMaterial({ opacity: .34, depthWrite: false }), .03, -5); bong.receiveShadow = true;
  // mặt đứng 4 nhịp x 4 tầng theo phối cảnh: tường kem, kính xanh xám, viền sàn đồng
  const MD = ve2(1024, 1024, (x, w, h) => { const c = w / 4, r = h / 4; x.fillStyle = '#e9e2d4'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const X = i * c, Y = j * r, k = x.createLinearGradient(0, Y, 0, Y + r); k.addColorStop(0, '#b4c9d3'); k.addColorStop(.5, '#6f8895'); k.addColorStop(1, '#4a5d69'); const am = (i * 5 + j * 3) % 7 === 0;
    if (i % 2) { x.fillStyle = k; x.fillRect(X + 14, Y + 20, c - 28, r - 52); if (am) { x.fillStyle = 'rgba(250,214,140,.55)'; x.fillRect(X + 14, Y + 20, c - 28, r - 52) } x.fillStyle = '#d9d1c2'; x.fillRect(X + c / 2 - 4, Y + 20, 8, r - 52); x.fillStyle = 'rgba(190,210,218,.7)'; x.fillRect(X + 10, Y + r - 78, c - 20, 46) }
    else for (const [p, q] of [[30, 82], [144, 82]]) { x.fillStyle = k; x.fillRect(X + p, Y + 26, q, r - 62); if (am) { x.fillStyle = 'rgba(250,214,140,.5)'; x.fillRect(X + p, Y + 26, q, r - 62) } }
    x.fillStyle = '#a88c63'; x.fillRect(X, Y + r - 26, c, 8); x.fillStyle = '#cbbfa9'; x.fillRect(X, Y + r - 18, c, 18) }
    x.fillStyle = '#f6f2ea'; for (const i of [0, 2]) x.fillRect(i * c, 0, 14, h); x.fillStyle = '#c9bea9'; for (const i of [0, 2]) x.fillRect(i * c + 14, 0, 4, h) });
  const DE = ve2(256, 256, (x, w, h) => { x.fillStyle = '#5a4b3d'; x.fillRect(0, 0, w, h); const k = x.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#f7d999'); k.addColorStop(.55, '#b59a73'); k.addColorStop(1, '#5d6a70'); x.fillStyle = k; x.fillRect(12, 22, w - 24, h - 30); x.fillStyle = '#3a322c'; x.fillRect(w / 2 - 4, 22, 8, h - 30); x.fillRect(12, h * .42, w - 24, 7) });
  const them = (hinh, m, cha, bb = true) => { const k = new T.Mesh(hinh, m); k.castShadow = bb; k.receiveShadow = true; cha.add(k); return k }, lam = (c, x) => new T.MeshLambertMaterial({ color: c, ...x }), matAnh = new T.MeshLambertMaterial({ map: anh, color: '#e8e8e8' });
  const mTe = lam('#fff', { map: DE }), mDong = lam('#a88c63', { side: T.DoubleSide }), mXam = lam('#d8d2c6', { side: T.DoubleSide }), mLoi = lam('#b9b2a6');
  // 4 tòa: The Rise 1, The Rise 2 bấm được từng căn; hai tòa phía tây chưa mở bán
  const TOA = {}, VO = {};
  for (const k in HB.toa) {
    const bb = xuoi(HB.toa[k].map(g)), co = !!DAT[k], cat = new T.Plane(new T.Vector3(0, -1, 0), 9999), cp = { clippingPlanes: [cat], clipShadows: true }, o = { k, b: bb, cat, mai: new T.Group, nhom: {} };
    them(new Khoi().tuong(no(bb, -.5), 0, H3 - .6, 6).hinh(), mTe, sc); them(new Khoi().tuong(no(bb, 1), H3 - 1, H3 - .2).mat(no(bb, 1), H3 - .2).mat(no(bb, 1), H3 - 1, -1).hinh(), mDong, sc);
    o.tuong = them(new Khoi().tuong(bb, H3 - .2, MAI, 14.4, 0, 25 / 4).hinh(), lam(co ? '#fff' : '#f1efea', { map: MD, side: T.DoubleSide, ...cp }), sc);
    sc.add(o.mai); them(new Khoi().mat(bb, MAI + .05, 1, uvA).hinh(), matAnh, o.mai, false); them(new Khoi().tuong(no(bb, .35), MAI - .2, MAI + 1.6).tuong(no(bb, -.05).reverse(), MAI - .2, MAI + 1.6).hinh(), mXam, o.mai);
    const X = bb.map(p => p[0]), Z = bb.map(p => p[1]); o.c = [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Z) + Math.max(...Z)) / 2]; o.rong = [Math.max(...X) - Math.min(...X), Math.max(...Z) - Math.min(...Z)];
    if (!co) { VO[k] = o; continue }
    TOA[k] = o; const [p, q, tx, ty] = DAT[k]; o.w = s => g([p * s[0] - q * s[1] + tx, q * s[0] + p * s[1] + ty]);
    const san = new Khoi, v = no(bb, .3); for (let fl = 4; fl <= 27; fl++) san.tuong(v, yS(fl) - .3, yS(fl)).mat(v, yS(fl)).mat(v, yS(fl) - .3, -1); them(san.hinh(), lam('#b3a99d', cp), sc);
    for (const l of MB[k].loi.slice(0, 1)) { const z = xuoi(l.map(o.w)); them(new Khoi().tuong(z, MAI, MAI + 6.5).mat(z, MAI + 6.5).hinh(), mLoi, o.mai) }
    o.doan = []; bb.forEach((a0, i) => { const e0 = bb[(i + 1) % bb.length], n = Math.max(1, Math.ceil(Math.hypot(e0[0] - a0[0], e0[1] - a0[1]) / .9)), [x, z] = huong(a0, e0), t = j => [a0[0] + (e0[0] - a0[0]) * j / n, a0[1] + (e0[1] - a0[1]) * j / n]; for (let j = 0; j < n; j++) { const m = t(j + .5); o.doan.push({ p: [t(j), t(j + 1)], n: [z, -x], m: [m[0] - z * .8, m[1] + x * .8] }) } });
  }
  // Masteri Grand Coast, Lumière SpringBay: phối cảnh chủ đầu tư ốp lên đất và mái, tòa dựng theo phối cảnh (quanh.json, tools/quanh_ocean_crest.py)
  const nhanQ = [], phuQ = [];
  // mặt đứng 4 nhịp x 4 tầng, màu theo từng dự án: tường, trụ, viền trụ, viền sàn
  const veMD = (tuong, tru, tru2, san) => ve2(1024, 1024, (x, w, h) => { const c = w / 4, r = h / 4; x.fillStyle = tuong; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const X = i * c, Y = j * r, k = x.createLinearGradient(0, Y, 0, Y + r); k.addColorStop(0, '#a9c2cd'); k.addColorStop(.5, '#6d8794'); k.addColorStop(1, '#465a66'); const am = (i * 3 + j * 5) % 7 === 0;
    if (i % 2) { x.fillStyle = '#35322f'; x.fillRect(X + 18, Y + 16, c - 36, r - 26); x.fillStyle = k; x.fillRect(X + 34, Y + 30, c - 68, r - 74); if (am) { x.fillStyle = 'rgba(250,214,140,.6)'; x.fillRect(X + 34, Y + 30, c - 68, r - 74) } x.fillStyle = 'rgba(176,200,210,.72)'; x.fillRect(X + 12, Y + r - 92, c - 24, 68); x.fillStyle = '#c9c2b8'; x.fillRect(X + 10, Y + r - 97, c - 20, 6); x.fillRect(X + 8, Y + r - 24, c - 16, 14) }
    else for (const [p, q] of [[40, 74], [142, 74]]) { x.fillStyle = '#2f2c2a'; x.fillRect(X + p - 5, Y + 29, q + 10, r - 66); x.fillStyle = k; x.fillRect(X + p, Y + 34, q, r - 76); if (am) { x.fillStyle = 'rgba(250,214,140,.5)'; x.fillRect(X + p, Y + 34, q, r - 76) } }
    x.fillStyle = san; x.fillRect(X, Y + r - 8, c, 8) }
    x.fillStyle = tru; for (const i of [0, 2]) x.fillRect(i * c, 0, 15, h); x.fillStyle = tru2; for (const i of [0, 2]) x.fillRect(i * c + 15, 0, 5, h) });
  for (const d0 of QH) {
    const m = d0.m, dq = m[0] * m[3] - m[1] * m[2], q = p => gm(m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]), uvQ = (x, z) => { x += cx - m[4]; z += cz - m[5]; return [(m[3] * x - m[2] * z) / dq / d0.w, 1 - (-m[1] * x + m[0] * z) / dq / d0.h] };
    const tq = anhT(d0.anh + '?v=1'), o4 = [[0, 0], [d0.w, 0], [d0.w, d0.h], [0, d0.h]].map(q), sang = d0.ma === 'sb'; phuQ.push(o4); tu(o4, new T.MeshBasicMaterial({ map: tq, transparent: true, depthWrite: false }), -.04, sang ? -8 : -8.5);
    const md = lam('#fff', { map: sang ? veMD('#d8d0c1', '#4d6847', '#36492f', '#a79f90') : veMD('#4b4641', '#b9aca0', '#8d8177', '#48443f'), side: T.DoubleSide }), mv = lam(sang ? '#5b7351' : '#8a7358', { side: T.DoubleSide }), mS = lam(sang ? '#ddd6c8' : '#a99d91'), mM = lam('#e6e6e6', { map: tq }), mG = lam('#8c5848');
    const de = new Khoi, vt = new Khoi, vi = new Khoi, sn = new Khoi, mi = new Khoi, ng1 = new Khoi, th = new Khoi, kd = new Khoi;
    for (const t of d0.toa) { const p = xuoi(t.p.map(q)); de.tuong(no(p, -.5), 0, H3 - .6, 6); vi.tuong(no(p, 1), H3 - 1, H3 - .2).mat(no(p, 1), H3 - .2).mat(no(p, 1), H3 - 1, -1); vt.tuong(p, H3 - .2, MAI, 14.4, 0, 25 / 4);
      for (let f = 4; f <= 28; f++) sn.tuong(no(p, .3), yS(f) - .3, yS(f)); mi.mat(p, MAI + .05, 1, uvQ); vi.tuong(no(p, .35), MAI - .2, MAI + 1.7).tuong(no(p, -.05).reverse(), MAI - .2, MAI + 1.7);
      for (const n of t.ngoi || []) { const z = xuoi(n.map(q)); ng1.tuong(z, MAI, MAI + 5, 4).mat(z, MAI + 5) }
      const X = p.map(v => v[0]), Z = p.map(v => v[1]); nhanQ.push({ t: t.ten, q: [(Math.min(...X) + Math.max(...X)) / 2, MAI + 11, (Math.min(...Z) + Math.max(...Z)) / 2] }) }
    for (const t of d0.thap) { const p = xuoi(t.p.map(q)); th.tuong(p, 0, t.cao, 14); kd.mat(p, t.cao, 1, uvQ) }
    for (const [k, v] of [[de, mTe], [vi, mv], [vt, md], [sn, mS], [mi, mM], [ng1, mG], [th, lam('#dcd8d1')], [kd, mM]]) if (k.p.length) them(k.hinh(), v, sc, false);
    const g0 = q([d0.w / 2, d0.h * (sang ? .55 : .42)]); nhanQ.push({ t: `${d0.ten} · ${d0.toa.length} tòa`, url: d0.url, da: 1, q: [g0[0], 4, g0[1]] });
  }
  const trongQ = p => { const v = p.map(q => gm(...q)), x = v.reduce((s, q) => s + q[0], 0) / v.length, z = v.reduce((s, q) => s + q[1], 0) / v.length; return phuQ.some(o => trong(o, x, z)) };
  // các tòa chung cư khác trong Vin 2, Vin 3 (Masteri Grand Coast 27 tầng; các tòa khác dò theo mặt bằng OCP2, chiều cao minh họa)
  if (HB.khac?.length) { const vt = new Khoi, de = new Khoi, mai = new Khoi; for (const o of HB.khac) { if (trongQ(o.p)) continue; const p = xuoi(o.p.map(q => gm(...q))); de.tuong(p, 0, H3 - .2, 6); vt.tuong(p, H3 - .2, MAI, 14.4, 0, 25 / 4); mai.mat(p, MAI).tuong(no(p, .3), MAI, MAI + 1.4).mat(no(p, .3), MAI + 1.4) }
    them(de.hinh(), mTe, sc); them(vt.hinh(), lam('#e4e6e8', { map: MD }), sc); them(mai.hinh(), lam('#cfcac1'), sc) }
  // căn (toạ độ mét) của một nhóm tầng, và đoạn tường ngoài thuộc căn nào
  const canNhom = (o, n) => { const id = n.t[0]; if (o.nhom[id]) return o.nhom[id]; const ds = n.o.map(u => ({ u, p: u.s.map(o.w) })), r = o.nhom[id] = { ds }; r.cua = o.doan.map(q => taiC(ds, ...q.m, 2.4)); return r };
  const taiC = (ds, x, z, gan) => { let i = ds.findIndex(q => trong(q.p, x, z)); if (i < 0 && gan) { let m = gan; ds.forEach((q, k) => { const l = xa(q.p, x, z); if (l < m) { m = l; i = k } }) } return i };
  // tô căn trên bảng hàng lên mặt đứng
  const to = new T.Group; sc.add(to); const MS = { con: '#1fc268', check: '#f7bd10', chon: '#e31b23' };
  function toMat() {
    for (const q of to.children) { q.geometry.dispose(); q.material.dispose() } to.clear(); const s = S(), B = {};
    for (const k in TOA) for (const n of MB[k].nhom) { const r = canNhom(TOA[k], n); n.o.forEach((u, i) => { if (!u.c || (s.loc !== 'all' && u.l !== s.loc)) return; for (const fl of n.t) { const ma = maCan(k, fl, u.c), tt = ma === s.chon ? 'chon' : tinh(ma); if (!MS[tt] || (s.tap && tt !== 'chon' && !s.tap.has(ma)) || (s.cat && s.nhin === k && +fl >= +s.tang)) continue; const P = B[tt] ||= []; r.cua.forEach((q, j) => { if (q !== i) return; const o = TOA[k].doan[j], l = .42, [p0, p1] = o.p.map(z => [z[0] + o.n[0] * l, z[1] + o.n[1] * l]), y0 = yS(+fl) + .08, y1 = yS(+fl + (u.tt2 ? 2 : 1)) - .4; for (const [z, y] of [[p0, y0], [p1, y1], [p1, y0], [p0, y0], [p0, y1], [p1, y1]]) P.push(z[0], y, z[1]) }) } }) }
    for (const k in B) { const h = new T.BufferGeometry; h.setAttribute('position', new T.Float32BufferAttribute(B[k], 3)); to.add(new T.Mesh(h, new T.MeshBasicMaterial({ color: MS[k], transparent: true, opacity: .86, side: T.DoubleSide }))) }
  }
  // mặt bằng tầng trên lát cắt: vẽ lại theo mặt bằng chủ đầu tư, tô theo loại căn; mã căn để nhan-ngoai.js đặt ngoài mép tòa
  const LE = 14, css = getComputedStyle(D.documentElement), mauL = l => css.getPropertyValue(MAU[l][0]).trim();
  const cv = D.createElement('canvas'), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = AN; const mp = new T.Mesh(new T.BufferGeometry, new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.DoubleSide })), lot = new T.Mesh(new T.BufferGeometry, new T.MeshBasicMaterial({ color: '#f4f2ec', side: T.DoubleSide })), vach = new T.Mesh(new T.BufferGeometry, lam('#f3f1ec', { side: T.DoubleSide })); mp.renderOrder = 2; mp.visible = lot.visible = vach.visible = false; sc.add(lot, mp, vach); let hinhCu = '';
  // bản vẽ mặt bằng tầng của chủ đầu tư dán đúng lên sàn tầng đang cắt (anh Hiếu yêu cầu 20/12/2026): thẻ img + CSS matrix3d, hoà màu multiply.
  // Ảnh lấy thẳng từ nguồn (không lưu bản sao, không cần CORS). Mỗi ảnh: [tầng bắt đầu, tệp, s, cx, cy] với điểm ảnh = s·toạ độ mat-bang.json + (cx, cy),
  // khớp viền tòa và vách căn trên bản vẽ (lệch khoảng 1 px ảnh). Tầng 23, 25 và 24, 26 có bản vẽ riêng.
  const OP = D.createElement('img'); OP.alt = ''; OP.referrerPolicy = 'no-referrer'; OP.decoding = 'async'; OP.draggable = false;
  Object.assign(OP.style, { position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', pointerEvents: 'none', mixBlendMode: 'multiply', display: 'none', zIndex: 1, maxWidth: 'none' });
  C.after(OP); OP.onload = () => { veMb(); ve() }; OP.onerror = () => { OP.dataset.loi = OP.src; OP.style.display = 'none'; veMb(); ve() };
  const coBanVe = () => { const s = S(), b = s.cat && TOA[s.nhin] && banVe(s.nhin, +s.tang); return b && OP.dataset.loi !== BV_U + b[1] ? b : null };
  const homo = (a, d) => { const A = [], y = []; for (let i = 0; i < 4; i++) { const [p, q] = a[i], [u, v] = d[i]; A.push([p, q, 1, 0, 0, 0, -u * p, -u * q]); y.push(u); A.push([0, 0, 0, p, q, 1, -v * p, -v * q]); y.push(v) }
    for (let c = 0; c < 8; c++) { let m = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; [y[c], y[m]] = [y[m], y[c]];
      for (let r = 0; r < 8; r++) if (r !== c) { const z = A[r][c] / A[c][c]; for (let j = c; j < 8; j++) A[r][j] -= z * A[c][j]; y[r] -= z * y[c] } } return y.map((v, i) => v / A[i][i]) };
  const v4 = new T.Vector3; let opK = '';
  function veOp() {
    const s = S(), b = coBanVe(); if (!b) { OP.style.display = 'none'; opK = ''; return }
    const u = BV_U + b[1]; if (OP.dataset.u !== u) { OP.dataset.u = u; OP.style.display = 'none'; opK = ''; OP.src = u; return }
    if (!(OP.complete && OP.naturalWidth)) { OP.style.display = 'none'; return }
    const o = TOA[s.nhin], [, , k, cx, cy] = b, IW = OP.naturalWidth, IH = OP.naturalHeight, yy = yS(+s.tang) + .12, w = box.clientWidth, h = box.clientHeight, goc = [[0, 0], [IW, 0], [IW, IH], [0, IH]], dich = [];
    for (const [X, Y] of goc) { const [x, z] = o.w([(X - cx) / k, (Y - cy) / k]); v4.set(x, yy, z).project(cam); if (v4.z > 1 || v4.z < -1) { OP.style.display = 'none'; return } dich.push([(v4.x + 1) / 2 * w, (1 - v4.y) / 2 * h]) }
    const H8 = homo(goc, dich); OP.style.width = IW + 'px'; OP.style.height = IH + 'px';
    OP.style.transform = `matrix3d(${H8[0]},${H8[3]},0,${H8[6]},${H8[1]},${H8[4]},0,${H8[7]},0,0,1,0,${H8[2]},${H8[5]},0,1)`;
    const key = s.nhin + '|' + u; if (opK !== key || OP.style.display === 'none') { OP.style.display = ''; opK = key; OP.style.clipPath = 'none'; void OP.offsetWidth; OP.style.clipPath = `polygon(${no(xuoi(MB[s.nhin].de), -1.5).map(([p, q]) => `${(p * k + cx).toFixed(1)}px ${(q * k + cy).toFixed(1)}px`).join(',')})` }
  }
  function veMb() {
    const s = S(), bat = s.cat && TOA[s.nhin]; lot.visible = vach.visible = mp.visible = !!bat; if (!bat) return; const o = TOA[s.nhin], n = nhomT(o.k, s.tang), [x, y, w, h] = MB[o.k].khung, yy = yS(+s.tang), q = [[x - LE, y - LE], [x + w + LE, y - LE], [x + w + LE, y + h + LE], [x - LE, y + h + LE]].map(o.w), key = o.k + n.t[0];
    if (hinhCu !== key) { hinhCu = key; const z = new T.BufferGeometry; z.setAttribute('position', new T.Float32BufferAttribute(q.flatMap(p => [p[0], 0, p[1]]), 3)); z.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); z.setIndex([0, 3, 2, 0, 2, 1]); mp.geometry.dispose(); mp.geometry = z; lot.geometry.dispose(); lot.geometry = new Khoi().mat(no(o.b, .3), 0).hinh(); const t = new Khoi; for (const u of canNhom(o, n).ds) t.tuong(xuoi(u.p), 0, .85); vach.geometry.dispose(); vach.geometry = t.hinh() }
    lot.position.y = yy + .04; mp.position.y = yy + .1; vach.position.y = yy;
    const k = Math.min(4096 / (w + 2 * LE), 4096 / (h + 2 * LE), 3), CW = Math.round((w + 2 * LE) * k), CH = Math.round((h + 2 * LE) * k), c = cv.getContext('2d'); if (cv.width !== CW || cv.height !== CH) { cv.width = CW; cv.height = CH; tx.dispose() } c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, CW, CH); c.lineJoin = 'round'; const duong = p => { c.beginPath(); p.forEach((z, i) => c[i ? 'lineTo' : 'moveTo']((z[0] - x + LE) * k, (z[1] - y + LE) * k)); c.closePath() };
    const bv = !!coBanVe(); // có bản vẽ chủ đầu tư: không tô màu đặc che bản vẽ, chỉ viền căn theo bảng hàng và căn đang chọn
    if (!bv) { c.lineWidth = 2.4 * k; c.strokeStyle = '#54525a'; duong(MB[o.k].de); c.fillStyle = '#f4f2ed'; c.fill(); c.stroke(); for (const l of MB[o.k].loi) { duong(l); c.fillStyle = '#c9c9c6'; c.fill(); c.stroke() } }
    for (const u of n.o) { const ma = u.c ? maCan(o.k, s.tang, u.c) : '', tt = ma ? tinh(ma) : '', hop = !s.tap || !ma || s.tap.has(ma); duong(u.s); if (!bv) { c.fillStyle = mauL(u.l); c.fill() } if (tt && hop) { const m = { con: [18, 180, 85], check: [242, 183, 5], ban: [109, 115, 120] }[tt]; c.fillStyle = `rgba(${m},${tt === 'ban' ? (bv ? .3 : .45) : .16})`; c.fill(); if (tt !== 'ban') { c.save(); c.clip(); c.lineWidth = 10 * k; c.strokeStyle = `rgb(${m})`; c.stroke(); c.restore() } } if (!bv) { c.lineWidth = 2.4 * k; c.strokeStyle = '#54525a'; c.stroke() } if (ma && ma === s.chon) { c.lineWidth = 7 * k; c.strokeStyle = '#e31b23'; c.stroke() } }
    tx.needsUpdate = true; ve();
  }
  function capNhat() { const s = S(); for (const k in TOA) { const q = s.cat && s.nhin === k; TOA[k].cat.constant = q ? yS(+s.tang) + .85 : 9999; TOA[k].mai.visible = !q } toMat(); veMb(); R.shadowMap.needsUpdate = true; ve() }

  /* máy quay */
  const M = { x: 0, y: 0, z: 0, d: 700, a: 0, p: .9 };
  const up = () => { M.p = Math.min(1.5, Math.max(.02, M.p)); M.d = Math.min(7000, Math.max(26, M.d)); M.x = Math.max(BX[0], Math.min(BX[1], M.x)); M.z = Math.max(BZ[0], Math.min(BZ[1], M.z)); const s = Math.sin(M.p) * M.d; cam.position.set(M.x + s * Math.sin(M.a), M.y + Math.cos(M.p) * M.d, M.z + s * Math.cos(M.a)); cam.lookAt(M.x, M.y, M.z); const n = Math.max(1, M.d * .03); if (cam.near !== n) { cam.near = n; cam.far = M.d * 3 + 7000; cam.updateProjectionMatrix() } sc.fog.near = Math.max(900, M.d * 1.3); sc.fog.far = sc.fog.near + 1800 + M.d; ve() };
  let bay = 0, tr = 0, vt = null; const dung = () => { vt = null; cancelAnimationFrame(bay); cancelAnimationFrame(tr) };
  function den(q, ngay) { dung(); const a0 = { ...M }; q = { ...a0, ...q }; let da = (q.a - a0.a) % (2 * PI); if (da > PI) da -= 2 * PI; if (da < -PI) da += 2 * PI; q.a = a0.a + da; const t0 = performance.now(), L = ngay || matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 900, ld = Math.log(a0.d), lq = Math.log(q.d); const di = () => { const t = Math.min(1, (performance.now() - t0) / L), k = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; for (const z in a0) M[z] = a0[z] + (q[z] - a0[z]) * k; M.d = Math.exp(ld + (lq - ld) * k); up(); if (t < 1) bay = requestAnimationFrame(di) }; di() }
  const vua = (w, h) => { const q = Math.tan(cam.fov * PI / 360); return Math.max(h / 2 / q, w / 2 / q / (box.clientWidth / box.clientHeight)) };
  const A0 = .39; // phối cảnh chủ đầu tư nhìn chếch về Tây Bắc: giữ cùng hướng khi xem toàn cảnh
  function nhin(ngay) {
    const s = S(), o = TOA[s.nhin], hep = box.clientWidth < 700;
    if (s.nhin === 'vin') { const q = gm(2050, 3700); return den({ x: q[0], y: 0, z: q[1] + (hep ? 0 : 150), d: hep ? vua(1500, 3600) : vua(3100, 2300), a: hep ? 0 : .12, p: hep ? .62 : .78 }, ngay) }
    if (!o) return den(hep ? { x: -10, y: 30, z: 10, d: vua(250, 470), a: A0 + PI / 2 - .25, p: .98 } : { x: 0, y: 46, z: 12, d: vua(470, 250), a: A0, p: 1.08 }, ngay);
    const [w, h] = o.rong; if (!s.cat) return den({ x: o.c[0], y: 45, z: o.c[1], d: vua(hep ? 92 : 125, hep ? 160 : 128), a: s.nhin === 'R1' ? A0 + .55 : A0 - .2, p: 1.12 }, ngay);
    // cắt tầng: nhìn gần như thẳng xuống, quay cho tòa nằm ngang trên màn rộng
    const aa = A0, d0 = vua(w * (hep ? 1.55 : 1.6), h * (hep ? 2.1 : 1.6)), px = 2 * d0 * Math.tan(cam.fov * PI / 360) / box.clientHeight, sx = !hep && s.chon ? 150 * px : 0, sy = (hep ? s.chon ? 66 : -44 : 0) * px;
    den({ x: o.c[0] + Math.cos(aa) * sx + Math.sin(aa) * sy, y: yS(+s.tang), z: o.c[1] - Math.sin(aa) * sx + Math.cos(aa) * sy, d: d0, a: aa, p: .24 }, ngay);
  }
  const ng = new Map; let dn = null, keo = false; const bat = () => S().b3;
  const quay = (dx, dy) => { const h = box.clientHeight; M.a -= dx * 4.2 / h; M.p -= dy * 2.8 / h }, doi = (dx, dy) => { const k = 2 * M.d * Math.tan(cam.fov * PI / 360) / box.clientHeight, s = Math.sin(M.a), q = Math.cos(M.a), l = dy * k / Math.max(.35, Math.cos(M.p)); M.x -= q * dx * k + s * l; M.z -= -s * dx * k + q * l };
  const hai = () => { const [p, q] = [...ng.values()]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, l: Math.max(10, Math.hypot(q.x - p.x, q.y - p.y)), g: Math.atan2(q.y - p.y, q.x - p.x) } };
  C.addEventListener('pointerdown', ev => { if (!bat()) return; if (ev.isPrimary) ng.clear(); dung(); ng.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, t: ev.timeStamp }); dn = ng.size === 1 ? [ev.clientX, ev.clientY] : null; keo = ev.pointerType === 'mouse' && (ev.button > 0 || ev.shiftKey); if (ev.pointerType === 'mouse') ev.preventDefault(); D.activeElement?.blur?.() });
  addEventListener('pointermove', ev => { const p = ng.get(ev.pointerId); if (!p) return; if (ev.pointerType === 'mouse' && !ev.buttons) return ng.clear();
    if (ng.size === 1) { const dx = ev.clientX - p.x, dy = ev.clientY - p.y; if (dn && Math.hypot(ev.clientX - dn[0], ev.clientY - dn[1]) < 7) return; dn = null; const fn = keo ? doi : quay, n = Math.max(.5, (ev.timeStamp - p.t) / 16.7); fn(dx, dy); vt = [dx / n, dy / n, fn]; p.x = ev.clientX; p.y = ev.clientY; p.t = ev.timeStamp }
    else { const q0 = hai(); p.x = ev.clientX; p.y = ev.clientY; const q1 = hai(); let q = q1.g - q0.g; if (q > PI) q -= 2 * PI; if (q < -PI) q += 2 * PI; M.d *= q0.l / q1.l; M.a += q; doi(q1.x - q0.x, q1.y - q0.y); vt = null } up() });
  const truot = () => { if (!vt) return; vt[0] *= .92; vt[1] *= .92; if (Math.hypot(vt[0], vt[1]) < .25) { vt = null; return } vt[2](vt[0], vt[1]); up(); tr = requestAnimationFrame(truot) };
  const tha = ev => { if (!ng.delete(ev.pointerId)) return; if (ng.size) { vt = null; return } if (dn && ev.type === 'pointerup') bam(ev); else if (vt && ev.type === 'pointerup') { vt = [...vt.slice(0, 2).map(v => Math.max(-45, Math.min(45, v))), vt[2]]; tr = requestAnimationFrame(truot) } dn = null };
  addEventListener('pointerup', tha); addEventListener('pointercancel', tha); addEventListener('blur', () => ng.clear());
  C.addEventListener('wheel', ev => { ev.preventDefault(); dung(); M.d *= Math.exp(Math.max(-60, Math.min(60, ev.deltaY * (ev.deltaMode ? 20 : 1))) * .0032); up() }, { passive: false }); C.addEventListener('contextmenu', ev => ev.preventDefault()); C.addEventListener('touchmove', ev => { if (ev.cancelable) ev.preventDefault() }, { passive: false });
  function bam(ev) {
    const r = C.getBoundingClientRect(), rc = new T.Raycaster, s = S(); rc.setFromCamera(new T.Vector2((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2), cam); let h = null;
    if (s.cat && lot.visible) { const q = rc.intersectObject(lot)[0]; if (q) h = { d: q.distance, k: s.nhin, f: +s.tang, x: q.point.x, z: q.point.z, g: .6 } }
    for (const k in TOA) { const cao = s.cat && k === s.nhin ? yS(+s.tang) : 1e9, q = rc.intersectObject(TOA[k].tuong).find(i => i.point.y < cao); if (q && (!h || q.distance < h.d)) { const bq = TOA[k].doan.reduce((m, o) => { const l = Math.hypot(o.m[0] - q.point.x, o.m[1] - q.point.z); return l < m.l ? { l, o } : m }, { l: 1e9 }).o; h = { d: q.distance, k, f: Math.floor((q.point.y - H3) / HT) + 3, x: bq.m[0], z: bq.m[1], g: 2.4 } } if (TOA[k].mai.visible) { const m = rc.intersectObject(TOA[k].mai)[0]; if (m && (!h || m.distance < h.d)) h = { d: m.distance, k, f: 0 } } }
    for (const k in VO) { const q = rc.intersectObject(VO[k].tuong)[0] || rc.intersectObject(VO[k].mai)[0]; if (q && (!h || q.distance < h.d)) h = null }
    if (!h) return; if (h.k !== s.nhin || !h.f) return chonToa(h.k); let fl = Math.min(26, Math.max(3, h.f)); const n0 = nhomT(h.k, String(fl).padStart(2, '0')); if (!n0) return chonToa(h.k);
    const f2 = String(fl).padStart(2, '0'), ds = canNhom(TOA[h.k], n0).ds, i = taiC(ds, h.x, h.z, h.g), u = n0.o[i];
    if (u && u.c) chonCan(maCan(h.k, f2, u.c)); else if (u) { const t = String(fl - 1).padStart(2, '0'), n1 = nhomT(h.k, t), v = n1 && n1.o.find(z => z.tt2 && z.c && xa(z.s.map(TOA[h.k].w), h.x, h.z) < 1.2); if (v) chonCan(maCan(h.k, t, v.c)) }
  }
  /* vẽ */
  let xin = 0, truoc = 0, giat = 0; const v3 = new T.Vector3, chieuM = (x, y, z) => { v3.set(x, y, z).project(cam); return v3.z > 1 ? null : [(v3.x + 1) / 2 * box.clientWidth, (1 - v3.y) / 2 * box.clientHeight] };
  const ve = () => { if (!xin) xin = requestAnimationFrame(t => { xin = 0; if (!bat()) return; const x = t - truoc; truoc = t; if ((ng.size || vt) && x > 1 && x < 250) { giat = x > 34 ? giat + 1 : Math.max(0, giat - 1); if (giat > 14 && net > 1) { giat = 0; net = Math.max(1, net - .5); R.setPixelRatio(net) } } R.render(sc, cam); veOp(); sauVe() }) };
  function co() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, 0, w < 700 ? -26 : 0, w, h); cam.updateProjectionMatrix(); ve() }
  co();
  const dinh = o => chieuM(o.c[0], (S().cat && S().nhin === o.k ? yS(+S().tang) : MAI) + 13, o.c[1]);
  return { nhanQ, chieuM, anBanVe: () => { OP.style.display = 'none'; opK = '' }, canvas: C, capNhat, nhin, co, ve, M, phong: k => den({ d: M.d / k }), xoay: r => den({ a: M.a + r * PI / 6 }),
    chieu: p => { const q = g(p), s = S(); return chieuM(q[0], yS(+s.tang) + .1, q[1]) }, dinhToa: k => dinh(TOA[k] || VO[k]), diemDat: (x, y, h = 1) => { const q = g([x, y]); return chieuM(q[0], h, q[1]) },
    diemMet: (x, y, h = 2) => { const q = gm(x, y); return chieuM(q[0], h, q[1]) }, xa: () => M.d, gocBac: () => M.a * 180 / PI };
}
