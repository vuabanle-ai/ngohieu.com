// Cảnh 3D The Senique Hanoi: 3 tòa dựng theo mặt bằng từng tầng của chủ đầu tư, đặt đúng vị trí trên ảnh vệ tinh.
// Mỗi kiểu hình căn của một tòa là một InstancedMesh, mỗi tầng một bản sao. Căn duplex dựng riêng tầng dưới và tầng trên.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toNuoc } from '/assets/mat-nuoc.js?v=5';
const FH = 3.3, Y0 = 5.5, RAD = Math.PI / 180;                    // tầng 1 cao 5,5 m (trần shophouse), các tầng trên dựng minh họa 3,3 m
export const caoDo = n => n <= 1 ? 0 : Y0 + (n - 2) * FH;
export const MAU = { con: 0x1fc56c, check: 0xf5b21c, ban: 0x7f858c };
export const MAU_LOAI = { '1PN': 0x8fc4b1, '2PN': 0xf2e9d8, '3PN': 0xd3d0a0, '4PN': 0x948c66, 'Duplex': 0xbd9a7e, 'Penthouse': 0xd9ad55 };
const TAM = [11794351, 2392034], KM = 1 / Math.cos(21.0013 * RAD), RR = 20037508.342789244;   // tâm cảnh (web mercator)

function lui(p, d) {
  const n = p.length, S = p.reduce((s, a, i) => { const b = p[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1] }, 0) > 0 ? 1 : -1;
  return p.map((b, i) => {
    const a = p[(i - 1 + n) % n], c = p[(i + 1) % n];
    let u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; const lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    u = [u[0] / lu, u[1] / lu]; v = [v[0] / lv, v[1] / lv];
    const m = [-(u[1] + v[1]) * S, (u[0] + v[0]) * S], k = 1 + u[0] * v[0] + u[1] * v[1];
    return k < .15 ? b : [b[0] + m[0] / k * d, b[1] + m[1] / k * d];
  });
}
const hinh = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
const dung = (p, h) => { const g = new THREE.ExtrudeGeometry(hinh(p), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g };
const giua = p => { let s = 0, x = 0, y = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c }); return [x / s / 3, y / s / 3] };

function vanMat(r) {       // mặt đứng một tầng: băng sàn, cửa kính, tấm trang trí
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#e4ded4'; x.fillRect(0, 112, 256, 16);
  const cua = (a, w) => { x.fillStyle = '#39444d'; x.fillRect(a, 20, w, 92); x.fillStyle = '#86a0b0'; x.fillRect(a + 4, 24, w / 2 - 6, 84); x.fillStyle = '#6f8897'; x.fillRect(a + w / 2 + 2, 24, w / 2 - 6, 84); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.moveTo(a + 6, 108); x.lineTo(a + w / 3, 24); x.lineTo(a + w / 2 - 4, 24); x.lineTo(a + 16, 108); x.fill() };
  cua(22, 88); cua(156, 62); x.fillStyle = '#b98852'; x.fillRect(118, 0, 8, 128); x.fillRect(22, 4, 88, 11); x.fillStyle = 'rgba(50,56,62,.75)'; x.fillRect(22, 84, 88, 3);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 6.6, 1 / FH); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
function chu(dong, o = {}) {
  dong = [].concat(dong); const h = 64, pad = o.pad ?? 26, c = document.createElement('canvas'), x = c.getContext('2d'), f = i => `800 ${h * (i ? .48 : .62)}px "Be Vietnam Pro",sans-serif`;
  let w = 0; dong.forEach((t, i) => { x.font = f(i); w = Math.max(w, x.measureText(t).width) }); const lh = h * .66;
  c.width = Math.ceil(w + pad * 2); c.height = h + 8 + lh * (dong.length - 1);
  x.fillStyle = o.nen || 'rgba(20,33,61,.92)'; x.beginPath(); x.roundRect(2, 2, c.width - 4, c.height - 4, 18); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; dong.forEach((t, i) => { x.font = f(i); x.fillText(t, c.width / 2, (h + 8) / 2 + 2 + i * lh) });
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, toneMapped: false, fog: false })), H = (o.cao || 7) * c.height / (h + 8); s.scale.set(H * c.width / c.height, H, 1); s.renderOrder = 9; return s;
}

export function taoCanh(box, K, Q, { onChon, onToa, onRe, gia }) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, M = new THREE.Matrix4(), O0 = M.clone().makeScale(0, 0, 0), P = K.ppm;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 3, 5200);
  scene.fog = new THREE.Fog(0xdbe4ea, 900, 2300);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa59f90, 1.9)); const sun = new THREE.DirectionalLight(0xffeccb, 2.3); sun.position.set(260, 260, 190); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .49; ctl.minDistance = 30; ctl.maxDistance = 1300; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const lam = o => new THREE.MeshLambertMaterial(o), phang = o => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });

  // ---- nền: ảnh vệ tinh Esri quanh dự án ----
  const dat = new THREE.Mesh(new THREE.CircleGeometry(2600, 48), phang({ color: 0x77806a })); dat.rotation.x = -Math.PI / 2; dat.position.y = -1.6; scene.add(dat);
  const tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous');
  const o4 = (z, ban, y, lech) => { const T = 2 * RR / 2 ** z, i0 = Math.floor((TAM[0] + RR) / T), j0 = Math.floor((RR - TAM[1]) / T), k = T / KM;
    for (let i = i0 - ban; i <= i0 + ban; i++) for (let j = j0 - ban; j <= j0 + ban; j++) {
      const cx = ((i + .5) * T - RR - TAM[0]) / KM, cz = (TAM[1] - (RR - (j + .5) * T)) / KM; if (Math.hypot(cx, cz) > (ban + .75) * k) continue;
      tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`, t => { toNuoc(t, z, i, j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
        const m = new THREE.Mesh(new THREE.PlaneGeometry(k + .2, k + .2), phang({ map: t, color: 0xf2efe8, polygonOffset: true, polygonOffsetFactor: lech, polygonOffsetUnits: lech })); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.renderOrder = -lech; scene.add(m); can() }, undefined, () => {}) } };
  o4(16, 3, -1, 4); o4(18, 2, -.5, 2);

  // ---- sân vườn minh họa: hai khoảnh đất quanh S1 – S2 và quanh Premier, hồ bơi 50 m giữa S1 và S2 ----
  const san = new THREE.Group(); scene.add(san);
  const khoanh = (x, z, goc, w, d) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = goc * RAD; san.add(g);
    const o = (w, d, mau, y, x = 0, z = 0, bo = 0) => { const s = new THREE.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + bo, -b); s.lineTo(a - bo, -b); s.quadraticCurveTo(a, -b, a, -b + bo); s.lineTo(a, b - bo); s.quadraticCurveTo(a, b, a - bo, b); s.lineTo(-a + bo, b); s.quadraticCurveTo(-a, b, -a, b - bo); s.lineTo(-a, -b + bo); s.quadraticCurveTo(-a, -b, -a + bo, -b); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 8), phang({ color: mau })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); g.add(m); return m };
    o(w, d, 0x6f8f58, 0, 0, 0, 9); o(w - 5, d - 5, 0xd6d0c2, .15, 0, 0, 7); return { g, o } };
  const A = K.toa.S1, B = K.toa.S2, C = K.toa.SP, ga = (A.goc) * RAD, dx = B.x - A.x, dz = B.z - A.z;
  const doc = dx * Math.cos(ga) - dz * Math.sin(ga), ngang = dx * Math.sin(ga) + dz * Math.cos(ga);       // S2 so với S1 theo trục tòa
  const k1 = khoanh((A.x + B.x) / 2, (A.z + B.z) / 2, A.goc, 126 + Math.abs(doc), ngang + 48), k2 = khoanh(C.x, C.z, C.goc, 124, 46);
  k1.o(96, 19, 0x86a565, .3, 0, 0, 6); k1.o(86, 15.5, 0xb79a76, .45, 2, 0, 3); k1.o(50, 9, 0x3f9fc4, .6, -10, 0, 1.2); k1.o(11, 9, 0x62bfd8, .6, 25, 0, 2); k1.o(13, 13, 0x3f78b8, .6, 39.5, 0, 4);
  const cayVi = []; const r0 = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647 })();
  const trong = (k, x, z) => { const a = k.g.rotation.y; cayVi.push([k.g.position.x + x * Math.cos(a) + z * Math.sin(a), k.g.position.z - x * Math.sin(a) + z * Math.cos(a), .8 + r0() * .6]) };
  const w1 = (126 + Math.abs(doc)) / 2 - 3, d1 = (ngang + 48) / 2 - 3; for (let x = -w1; x <= w1; x += 8.5) { trong(k1, x, -d1); trong(k1, x, d1); if (Math.abs(x) < 47) { trong(k1, x, -8.8); trong(k1, x, 8.8) } } for (let z = -d1 + 8; z < d1; z += 8.5) { trong(k1, -w1, z); trong(k1, w1, z) }
  for (let x = -59; x <= 59; x += 8.5) { trong(k2, x, -20); trong(k2, x, 20) }
  const la = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.5, 1), lam({ color: 0xffffff, flatShading: true }), cayVi.length), than = new THREE.InstancedMesh(new THREE.CylinderGeometry(.22, .3, 3, 5), lam({ color: 0x7a6248 }), cayVi.length), mc = new THREE.Color();
  cayVi.forEach(([x, z, s], i) => { la.setMatrixAt(i, M.makeScale(s, s * 1.15, s).setPosition(x, 3 + 1.9 * s, z)); la.setColorAt(i, mc.setHSL(.25 + r0() * .05, .36, .31 + r0() * .1)); than.setMatrixAt(i, M.makeTranslation(x, 1.6, z)) }); san.add(la, than);
  const nhanBoi = chu('Hồ bơi 50 m', { cao: 4.6, nen: 'rgba(21,94,125,.92)' }); nhanBoi.material.depthTest = true; nhanBoi.position.set(-10, 6, 0); k1.g.add(nhanBoi);

  // ---- ba tòa ----
  const mat = vanMat(r), mTop = lam({ color: 0xffffff }), mSide = lam({ map: mat }), dongM = new THREE.MeshStandardMaterial({ color: 0xc99a55, metalness: .4, roughness: .45 }), T = {}, bam = [], vt = {}, CO = {};
  for (const [t, k] of Object.entries(K.toa)) {
    const G = new THREE.Group(); G.position.set(k.x, 0, k.z); G.rotation.y = k.goc * RAD; scene.add(G);
    const m = p => p.map(([x, z]) => [x / P + k.x0, z / P + k.y0]), vien = m(k.vien), F = Object.fromEntries(k.tang), N2 = 37;
    const de = new THREE.Mesh(dung(lui(vien, -.6), Y0 - .25), [lam({ color: 0xb9ad9b }), lam({ map: mat, color: 0xe8c58f })]); G.add(de); de.userData = { t }; bam.push(de);
    const loi = new THREE.InstancedMesh(dung(lui(vien, .9), FH), lam({ color: 0x6b625a }), N2 - 1); for (let n = 2; n <= N2; n++) loi.setMatrixAt(n - 2, M.makeTranslation(0, caoDo(n), 0)); loi.userData = { t }; G.add(loi); bam.push(loi);
    const nhom = {}; for (const [f, mb] of k.tang) for (const c of k.mau[mb]) { const ma = `${t}.${String(f).padStart(2, '0')}.${c[0]}`, l = K.loai[c[2]].nhom; CO[ma] = l; vt[ma] = [];
      const bo = (h, n) => { const u = nhom[h] = nhom[h] || { h, ds: [] }; vt[ma].push([u, u.ds.length, n]); u.ds.push({ ma, n, l }) }; bo(c[1], f); if (c[4] != null) bo(c[4], f + 1) }
    const us = Object.values(nhom); for (const u of us) { u.p = m(k.hinh[u.h]); const im = u.im = new THREE.InstancedMesh(dung(lui(u.p, .08), FH - .1), [mTop, mSide], u.ds.length); u.ds.forEach((d, i) => im.setMatrixAt(i, M.makeTranslation(0, caoDo(d.n), 0))); im.userData = { u, t }; G.add(im); bam.push(im) }
    // vương miện mái: khung kim loại màu đồng
    const ng = new THREE.Group(); G.add(ng); const yM = caoDo(38); ng.position.y = yM;
    const mai = new THREE.Mesh(dung(lui(vien, .4), .5), lam({ color: 0xa79c8e })); ng.add(mai);
    const nan = []; vien.forEach((s, i) => { const e = vien[(i + 1) % vien.length], d = Math.hypot(e[0] - s[0], e[1] - s[1]), n = Math.max(1, Math.round(d / 1.7)); for (let q = 0; q < n; q++) nan.push([s[0] + (e[0] - s[0]) * q / n, s[1] + (e[1] - s[1]) * q / n]) });
    const q = new THREE.InstancedMesh(new THREE.BoxGeometry(.34, 4.4, .34), dongM, nan.length); nan.forEach(([x, z], i) => q.setMatrixAt(i, M.makeTranslation(x, 2.2, z))); ng.add(q);
    const s = hinh(vien); s.holes.push(new THREE.Path(lui(vien, .8).map(([x, z]) => new THREE.Vector2(x, -z)))); const eg = new THREE.ExtrudeGeometry(s, { depth: .55, bevelEnabled: false }); eg.rotateX(-Math.PI / 2); const vg = new THREE.Mesh(eg, dongM); vg.position.y = 4.4; ng.add(vg);
    const ten = new THREE.Group(); ten.position.set(k.x, yM + 17, k.z); scene.add(ten);
    const mb = new THREE.Group(); G.add(mb); T[t] = { t, k, G, m, vien, F, us, loi, ng, ten, mb, de };
  }
  const pool = {}; let dung1 = '', cat = null, loc = '', tam = [], chonO = null, dangMa = null;
  const chonM = phang({ color: 0xe31b23, transparent: true, opacity: .68, depthWrite: false });
  const tt = ma => Q.available[ma] ? 'con' : Q.check[ma] ? 'check' : Q.sold[ma] ? 'ban' : 'na';

  function toMau() { const X = new THREE.Color(), mo = new THREE.Color(0xdad7d1);
    for (const { us } of Object.values(T)) for (const u of us) { u.ds.forEach((d, i) => { const s = tt(d.ma); X.setHex(MAU[s] ?? MAU_LOAI[d.l]); if (s === 'na') X.offsetHSL(0, 0, ((d.n % 3) - 1) * .013); if (loc && d.l !== loc) X.lerp(mo, .86); u.im.setColorAt(i, X) }); u.im.instanceColor.needsUpdate = true }
    for (const x of Object.values(T)) { x.ten.children.forEach(s => { s.material.map.dispose(); s.material.dispose() }); x.ten.clear(); const ds = Object.keys(CO).filter(a => a.startsWith(x.t + '.')), n = loc ? ds.filter(a => CO[a] === loc).length : ds.length, c = ds.filter(a => Q.available[a]).length;
      x.ten.add(chu([x.k.ten, c ? `còn ${c} căn` : `${n.toLocaleString('vi-VN')} căn${loc ? ' ' + loc : ''}`], { cao: 11, nen: 'rgba(227,27,35,.95)' })) } can() }
  function apDung() {
    for (const x of Object.values(T)) { const c = cat && cat.t === x.t ? cat.n : 0, an = cat && cat.t !== x.t; x.ng.visible = !c; x.ten.visible = !cat && (!dung1 || dung1 === x.t); x.loi.count = c ? c - 1 : 36; x.G.visible = !an;
      for (const u of x.us) { u.ds.forEach((d, i) => u.im.setMatrixAt(i, c && d.n > c ? O0 : M.makeTranslation(0, caoDo(d.n), 0))); u.im.instanceMatrix.needsUpdate = true; u.im.boundingSphere = null } } can() }
  function matBang() {
    for (const x of Object.values(T)) { x.mb.traverse(o => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose() } else if (o.isMesh) { o.geometry.dispose(); o.material.dispose() } }); x.mb.clear() } tam = []; if (!cat) return;
    const x = T[cat.t], { k, mb } = x, hep = W() < 700; mb.position.y = caoDo(cat.n) + FH;
    const g = new THREE.ShapeGeometry(hinh(lui(x.vien, -.45))), gp = g.attributes.position, gu = g.attributes.uv; for (let i = 0; i < gp.count; i++) gu.setXY(i, (gp.getX(i) - k.x0) * P / k.w, 1 + (gp.getY(i) + k.y0) * P / k.h); g.rotateX(-Math.PI / 2);
    const mt = phang({ color: 0xffffff, side: THREE.DoubleSide }), me = new THREE.Mesh(g, mt); me.position.y = .06; mb.add(me);
    const u = `mb/${cat.t}-${x.F[cat.n]}.webp`, gan = t => { mt.map = t; mt.needsUpdate = true; can() }; if (pool[u]) gan(pool[u]); else tai.load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); pool[u] = t; gan(t) });
    for (const [c, h, ma, tren] of dsTang(K, cat.t, cat.n)) { const s = tt(ma), p = x.m(k.hinh[h]), ge = new THREE.ShapeGeometry(hinh(lui(p, .12))); ge.rotateX(-Math.PI / 2); const mo = loc && CO[ma] !== loc;
      const f = new THREE.Mesh(ge, phang({ color: mo ? 0xffffff : { con: 0x18b862, check: 0xf2b51f, ban: 0x30353a, na: 0xffffff }[s], transparent: true, opacity: mo ? .72 : { con: .36, check: .36, ban: .5, na: 0 }[s], depthWrite: false })); f.position.y = .12; f.renderOrder = 3; f.userData = { ma }; mb.add(f); tam.push(f);
      const [cx, cz] = giua(p), a = Q.available[ma], n = s === 'con' && a.gia ? [c, gia(a.gia)] : tren ? [c, 'tầng trên'] : c; if (mo) continue;
      const L = chu(n, { cao: hep ? 3.1 : 2.5, nen: { con: '#0f7a43', check: '#8a6300', ban: 'rgba(40,44,48,.86)', na: 'rgba(20,33,61,.8)' }[s], pad: 14 }); L.position.set(cx, 1.2, cz); mb.add(L) } }
  function danhDau(ma) { dangMa = ma; if (chonO) { chonO.parent.remove(chonO); chonO.children.forEach(c => c.geometry.dispose()); chonO = null } const v = ma && vt[ma];
    if (v) { const x = T[ma.slice(0, 2)]; chonO = new THREE.Group(); for (const [u, , n] of v) { if (cat && n !== cat.n) continue; const o = new THREE.Mesh(dung(lui(u.p, cat ? .12 : -.2), cat ? .05 : FH + .1), chonM); o.position.y = cat ? caoDo(n) + FH + .16 : caoDo(n) - .05; o.renderOrder = 4; chonO.add(o) } x.G.add(chonO) } can() }
  let bay = 0;
  function bayToi(a1, v, ngay) { cancelAnimationFrame(bay); const a = ctl.target.clone(), b = cam.position.clone(), c = new THREE.Vector3(...a1), d = new THREE.Vector3(...v), t0 = performance.now();
    if (ngay || matchMedia('(prefers-reduced-motion:reduce)').matches) { ctl.target.copy(c); cam.position.copy(d); can(); return }
    const s = t => { const k = Math.min(1, Math.max(0, (t - t0) / 750)), e = k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2; ctl.target.lerpVectors(a, c, e); cam.position.lerpVectors(b, d, e); can(); if (k < 1) bay = requestAnimationFrame(s) }; bay = requestAnimationFrame(s) }
  function gocNhin(ngay) { const as = cam.aspect, vg = Math.tan(cam.fov * Math.PI / 360);
    if (cat) { const { k } = T[cat.t], y = caoDo(cat.n) + FH, a = k.goc * RAD, w = k.w / P, h = k.h / P, doc = as < .85;      // màn hình dọc: xoay mặt bằng theo chiều dọc
      const D = (doc ? Math.max(w / 2 / (vg * Math.max(.5, 1 - 190 / H())), h / 2 / (vg * as * .76)) : Math.max(w / 2 / (vg * as * Math.max(.7, 1 - 96 / W())), h / 2 / (vg * .66))) * 1.02, g = doc ? a - Math.PI / 2 : a, l = D * .05;
      cam.setViewOffset(W(), H(), as < 1.2 ? 33 : 0, doc ? -34 : -10, W(), H()); return bayToi([k.x, y, k.z], [k.x + Math.sin(g) * l, y + D, k.z + Math.cos(g) * l], ngay) }
    cam.clearViewOffset();
    if (dung1) { const { k } = T[dung1], D = Math.max(305, 84 / (vg * as)), s = dung1 === 'S1' ? -1 : 1, g = k.goc * RAD + (s < 0 ? Math.PI : 0) + .5; return bayToi([k.x, 68, k.z], [k.x + Math.sin(g) * D, 68 + D * .3, k.z + Math.cos(g) * D], ngay) }
    const D = Math.max(490, 136 / (vg * as)), a = as < .9 ? 40 : 54; bayToi([-16, a, -2], [-16 + D * .8, a + D * .42, -2 + D * .52], ngay) }
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let xuong = null;
  const bat = e => { const b = r.domElement.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam);
    if (cat) { const h = ray.intersectObjects(tam, false)[0]; return h ? { ma: h.object.userData.ma } : null }
    const h = ray.intersectObjects(bam, false)[0]; if (!h) return null; const d = h.object.userData; return d.u ? { ma: d.u.ds[h.instanceId].ma, t: d.t } : { t: d.t } };
  const el = r.domElement;
  el.addEventListener('pointerdown', e => { cancelAnimationFrame(bay); xuong = [e.clientX, e.clientY] });
  el.addEventListener('wheel', () => cancelAnimationFrame(bay), { passive: true });
  el.addEventListener('pointerup', e => { if (xuong && Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) < 7) { const a = bat(e); if (a && a.ma) onChon(a.ma); else if (a) onToa(a.t) } xuong = null });
  let treo = 0; el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; clearTimeout(treo); treo = setTimeout(() => { const a = bat(e); onRe(a && a.ma, e) }, 16) }); el.addEventListener('pointerleave', () => { clearTimeout(treo); onRe(null) });
  new ResizeObserver(() => { if (!box.clientWidth) return; r.setSize(W(), H()); cam.aspect = W() / H(); if (cat) gocNhin(true); cam.updateProjectionMatrix(); can() }).observe(box);
  toMau(); apDung(); gocNhin(true);
  let thay = true; new IntersectionObserver(x => { thay = x[0].isIntersecting; can() }).observe(box);
  (function lap() { requestAnimationFrame(lap); if (!thay) return; ctl.update(); if (ve) { ve = false; r.render(scene, cam) } })();
  return { cam, ctl, r, scene, danhDau, capNhat(q) { Q = q; toMau(); apDung(); matBang() },
    toa(t, ngay) { dung1 = t || ''; cat = null; matBang(); apDung(); gocNhin(ngay); danhDau(dangMa) },
    catTang(t, n, ngay) { dung1 = t; cat = { t, n }; matBang(); apDung(); gocNhin(ngay); danhDau(dangMa) },
    loc(v) { loc = v; toMau(); matBang() }, get cat() { return cat } };
}
// căn hiện trên mặt bằng tầng f: căn của tầng và phần tầng trên của căn duplex, penthouse ở tầng dưới
export function dsTang(K, t, f) { const k = K.toa[t], F = k.F || (k.F = Object.fromEntries(k.tang)), p = n => String(n).padStart(2, '0');
  return [...(k.mau[F[f]] || []).map(c => [c[0], c[1], `${t}.${p(f)}.${c[0]}`, 0]), ...(k.mau[F[f - 1]] || []).filter(c => c[4] != null).map(c => [c[0], c[4], `${t}.${p(f - 1)}.${c[0]}`, 1])] }
