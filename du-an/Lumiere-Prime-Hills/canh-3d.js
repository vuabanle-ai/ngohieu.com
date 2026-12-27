// Cảnh 3D Lumière Prime Hills: nền là tổng mặt bằng của chủ đầu tư, tòa B1 Skyline và A1 Cityline dựng theo mặt bằng từng tầng (3 – 43).
// Mỗi hình căn của mỗi tòa là một InstancedMesh, mỗi tầng một bản sao. Màu theo loại căn (bảng màu của chủ đầu tư), căn có tình trạng thì tô theo tình trạng.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { taoKhu } from './khu.js?v=3';
const FH = 3.35, Y0 = 5.4, N1 = 3, N2 = 43, NT = 45;             // chiều cao minh họa
export const caoDo = n => n <= 1 ? 0 : Y0 + (n - 2) * FH;
const MAU = { con: 0x1fc56c, check: 0xffb000, ban: 0x8b9097 };
export const MAU_LOAI = { 'Studio': 0xfff0d6, '1BR': 0xeadbd0, '1BR+': 0xf4f2cf, '1BR+1MR': 0xcfe3d0, '2BR': 0xdfebba, '2BR+': 0xbfe6de, '2BR+1MR': 0xc9d8b4, '3BR': 0xb0cdaa, 'Duplex': 0xd3d9f7 };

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

function van(r, ve, rx, ry) {
  const c = document.createElement('canvas'); c.width = c.height = 128; ve(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / rx, 1 / ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
const veCan = x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#5b666f'; x.fillRect(16, 24, 96, 84); x.fillStyle = '#a9bfcd'; x.fillRect(20, 28, 42, 76); x.fillStyle = '#93abbb'; x.fillRect(66, 28, 42, 76); x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.moveTo(22, 104); x.lineTo(44, 28); x.lineTo(56, 28); x.lineTo(34, 104); x.fill(); x.fillStyle = '#b98d55'; x.fillRect(0, 0, 4, 128); x.fillStyle = '#6a7076'; x.fillRect(0, 123, 128, 5) };
const veKinh = x => { x.fillStyle = '#9fb9c6'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#86a4b4'; x.fillRect(64, 0, 64, 128); x.fillStyle = '#46545d'; x.fillRect(0, 108, 128, 20); x.fillStyle = '#c9a36a'; x.fillRect(0, 0, 5, 128); x.fillStyle = '#5c6d77'; x.fillRect(63, 0, 3, 108) };
function chu(dong, o = {}) {
  dong = [].concat(dong); const h = 64, pad = 26, c = document.createElement('canvas'), x = c.getContext('2d'), f = i => `800 ${h * (i ? .46 : .6)}px "Be Vietnam Pro",sans-serif`;
  let w = 0; dong.forEach((t, i) => { x.font = f(i); w = Math.max(w, x.measureText(t).width) }); const lh = h * .62;
  c.width = Math.ceil(w + pad * 2); c.height = h + 8 + lh * (dong.length - 1);
  x.fillStyle = o.nen || 'rgba(20,33,61,.92)'; x.beginPath(); x.roundRect(2, 2, c.width - 4, c.height - 4, 18); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; dong.forEach((t, i) => { x.font = f(i); x.fillText(t, c.width / 2, (h + 8) / 2 + i * lh) });
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); const H = (o.cao || 9) * c.height / (h + 8); s.scale.set(H * c.width / c.height, H, 1); s.renderOrder = 9; return s;
}

// mép tổng mặt bằng mờ dần để liền vào bản đồ toàn khu
function vienMem() { const c = document.createElement('canvas'); c.width = 512; c.height = 394; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 394); x.filter = 'blur(5px)'; x.fillStyle = '#fff'; x.fillRect(12, 12, 488, 370);
  if (x.filter === undefined) { x.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { x.globalAlpha = .18; x.fillRect(i, i, 512 - 2 * i, 394 - 2 * i) } } return new THREE.CanvasTexture(c) }
// nhãn căn dán xuống mặt bằng, đứng yên cạnh căn: mã căn và diện tích (dong 1: một hàng, 2: hai hàng)
const NHAN = { 1: [16, 3.5], 2: [10, 5.4] };   // nhãn đủ mã tòa-tầng-căn
function veNhan(ten, phu, dong, nen, ti) {
  const [w, h] = NHAN[dong], c = document.createElement('canvas'), x = c.getContext('2d'), k = ti; c.width = w * k; c.height = h * k; const F = (z, n) => `${n} ${z * k}px "Be Vietnam Pro",sans-serif`, vua = (t, z, n, r) => { x.font = F(z, n); const m = x.measureText(t).width; if (m > r * k) x.font = F(z * r * k / m, n) };
  x.beginPath(); x.roundRect(0, 0, c.width, c.height, .55 * k); x.clip(); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = nen; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (dong === 1) { x.fillRect(0, 0, 7.6 * k, c.height); x.fillStyle = '#fff'; vua(ten, 2.3, 800, 7.1); x.fillText(ten, 3.8 * k, h / 2 * k + .12 * k); x.fillStyle = '#15191b'; vua(phu, 2.2, 700, 7.9); x.fillText(phu, 11.8 * k, h / 2 * k + .12 * k) }
  else { x.fillRect(0, 0, c.width, 2.7 * k); x.fillStyle = '#fff'; vua(ten, 2.3, 800, 9.4); x.fillText(ten, w / 2 * k, 1.44 * k); x.fillStyle = '#15191b'; vua(phu, 2.05, 700, 9.4); x.fillText(phu, w / 2 * k, 4.1 * k) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }

export function taoCanh(box, K, Q, { onChon, onRe, onToa, onQuanh, gia, tenLoai }) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, M = new THREE.Matrix4(), hep = () => W() < 700;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 3, 30000); scene.fog = new THREE.Fog(0xdbe4ea, 1600, 5000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa59f90, 2)); const sun = new THREE.DirectionalLight(0xfff0d6, 2.2); sun.position.set(-160, 260, 240); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .492; ctl.minDistance = 30; ctl.maxDistance = 9000; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const dat = new THREE.Mesh(new THREE.CircleGeometry(28000, 64), new THREE.MeshBasicMaterial({ color: 0x7d8a70, depthWrite: false })); dat.rotation.x = -Math.PI / 2; dat.position.y = -1.2; dat.renderOrder = -40; scene.add(dat);
  const tex = new THREE.TextureLoader(), nenM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, depthWrite: false, alphaMap: vienMem() }), nen = new THREE.Mesh(new THREE.PlaneGeometry(K.nen.w, K.nen.h), nenM); nen.rotation.x = -Math.PI / 2; nen.renderOrder = -9; scene.add(nen);
  const nap = (u, f) => tex.load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); f(t); can() });
  nap('nen-tmb-nho.jpg', t => { nenM.map = t; nenM.needsUpdate = true; nap('nen-tmb.webp', t2 => { nenM.map = t2; nenM.needsUpdate = true; t.dispose() }) });

  const KHU = taoKhu({ scene, cam, r, can, H, chu });
  // các tòa chung cư, khách sạn, văn phòng khác trong Vin Cổ Loa: khối 3D dùng chung (du-an/Vinhomes-Global-Gate-Co-Loa/quanh/), có nhãn tên dự án
  let QT = null; import('/du-an/Vinhomes-Global-Gate-Co-Loa/quanh/quanh.js?v=5').then(m => m.taoQuanh({ scene, r, can, ve: KHU.ve, nang: sun.position, vo: ['ph'] })).then(q => { QT = q;
    for (const d of Object.values(q.da)) { const s = chu([d.ten, d.toa.map(t => t.ten).filter(Boolean).join(' · ')].filter(Boolean), { cao: 14, nen: 'rgba(20,33,61,.86)' }); s.position.set(d.x, d.h + 30, d.z); q.G.add(s) } voNgoai(); can() }).catch(e => console.warn('các tòa quanh dự án', e));

  const tCan = van(r, veCan, 3.8, FH), tKinh = van(r, veKinh, 3.2, 4.1), lam = o => new THREE.MeshLambertMaterial(o), dong = new THREE.MeshStandardMaterial({ color: 0xb98d55, metalness: .45, roughness: .42 });
  const nan = (p, L) => { const a = []; p.forEach((s, i) => { const e = p[(i + 1) % p.length], d = Math.hypot(e[0] - s[0], e[1] - s[1]), n = Math.max(1, Math.round(d / L)); for (let t = 0; t < n; t++) a.push([s[0] + (e[0] - s[0]) * t / n, s[1] + (e[1] - s[1]) * t / n]) }); return a };
  const vuong = (G, p, y, cao, L) => { const ds = nan(p, L), q = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, cao, .5), dong, ds.length); ds.forEach(([x, z], i) => q.setMatrixAt(i, M.makeTranslation(x, y + cao / 2, z))); G.add(q);
    const s = hinh(p); s.holes.push(new THREE.Path(lui(p, .7).map(([x, z]) => new THREE.Vector2(x, -z)))); const e = new THREE.ExtrudeGeometry(s, { depth: .7, bevelEnabled: false }); e.rotateX(-Math.PI / 2); const v = new THREE.Mesh(e, dong); v.position.y = y + cao; G.add(v) };
  const mTop = lam({ color: 0xffffff }), mSide = lam({ map: tCan }), o = [], vt = {}, T = {}, yM = caoDo(NT + 1);
  // tòa văn phòng
  const GV = new THREE.Group(); scene.add(GV); const cV = giua(K.vp), hV = 45 * 4.1; GV.add(new THREE.Mesh(dung(K.vp, hV), [lam({ color: 0x8f979d }), lam({ map: tKinh, color: 0xdfeaf0 })])); vuong(GV, K.vp, hV, 6, 2.6);
  const nV = chu(['Tòa văn phòng', '45 tầng'], { cao: 8, nen: 'rgba(60,66,74,.9)' }); nV.position.set(cV[0], hV + 22, cV[1]); GV.add(nV);

  for (const ma of Object.keys(K.toa)) {
    const k = K.toa[ma], g = k.mat, m = p => p.map(([x, z]) => [x / g.ppm, z / g.ppm]), G = new THREE.Group(); G.position.set(g.x, 0, g.z); scene.add(G);
    const vien = m(g.vien), t = T[ma] = { ma, k, g, m, G, vien, tam: giua(vien) }; t.ng = new THREE.Group(); t.ten = new THREE.Group(); t.mb = new THREE.Group(); G.add(t.ng, t.ten, t.mb);
    t.chan = new THREE.Mesh(dung(vien, caoDo(N1)), [lam({ color: 0xb9b3a6 }), lam({ map: tKinh, color: 0xf3d9a8 })]); t.chan.userData = { toa: ma }; G.add(t.chan);
    t.loi = new THREE.InstancedMesh(dung(lui(vien, .9), FH), lam({ map: tCan, color: 0x8f8a82 }), N2 - N1 + 1); for (let i = 0; i <= N2 - N1; i++) t.loi.setMatrixAt(i, M.makeTranslation(0, caoDo(N1 + i), 0)); t.loi.userData = { toa: ma }; G.add(t.loi);
    t.t13 = new THREE.Mesh(dung(lui(vien, .25), FH), [mTop, lam({ map: tKinh, color: 0xe7f3e2 })]); t.t13.position.y = caoDo(13); t.t13.userData = { toa: ma }; G.add(t.t13);
    const nhom = {}; k.tang.forEach(f => f.can.forEach(c => { const dup = c[2] === 'Duplex', q = c[1] + (dup ? '*' : ''); (nhom[q] = nhom[q] || { h: c[1], dup, ds: [] }).ds.push({ ma: `${ma}-${f.f}-${c[0]}`, n: f.lv, l: c[2] }) }));
    for (const u of Object.values(nhom)) {
      u.toa = t; u.p = m(k.hinh[u.h]); const im = u.im = new THREE.InstancedMesh(dung(lui(u.p, .07), FH * (u.dup ? 2 : 1) - .1), [mTop, mSide], u.ds.length);
      u.ds.forEach((d, i) => { im.setMatrixAt(i, M.makeTranslation(0, caoDo(d.n), 0)); vt[d.ma] = { u, i, n: d.n } }); im.userData = { u }; o.push(u); G.add(im);
    }
    // tầng 44 – 45: chủ đầu tư chưa công bố mặt bằng, dựng khối
    const tr = new THREE.Mesh(dung(lui(vien, .3), FH * 2), [lam({ color: 0x9a958b }), lam({ map: tKinh, color: 0xcfc8ba })]); tr.position.y = caoDo(44); tr.userData = { toa: ma }; t.ng.add(tr); t.tr = tr; vuong(t.ng, lui(vien, .4), yM, 5, 1.9);
  }
  const chonM = new THREE.MeshBasicMaterial({ color: 0xe31b23, transparent: true, opacity: .66, depthWrite: false }); let chonO = null, toa = '', cat = null, loc = 'all', lc = '', tam = [], maN = null, lanN = 0; const pool = {};
  const tt = m => Q.available[m] ? 'con' : Q.check[m] ? 'check' : Q.sold[m] ? 'ban' : 'na';

  let tap = null;   // các căn khớp thanh lọc (assets/loc-can.js), null là không lọc
  function toMau() {
    const C = new THREE.Color();
    for (const u of o) { u.ds.forEach((d, i) => { d.t = tt(d.ma); C.setHex(MAU[d.t] || MAU_LOAI[d.l]); if ((lc && d.l !== lc) || (tap && !tap.has(d.ma))) C.setHex(0xe6e4df); else if (d.t === 'na') C.offsetHSL(0, .04, ((d.n % 2) - .5) * .02); u.im.setColorAt(i, C) }); u.im.instanceColor.needsUpdate = true }
    for (const t of Object.values(T)) { t.ten.children.forEach(x => { x.material.map.dispose(); x.material.dispose() }); t.ten.clear(); const c = Object.keys(Q.available).filter(m => m.startsWith(t.ma)).length, k = 0;
      const s = chu([`${t.k.ten} – ${t.ma}`, c ? `${c} căn chuyển nhượng` : '45 tầng'], { cao: 10, nen: 'rgba(227,27,35,.95)' }); s.position.set(t.tam[0], yM + 22, t.tam[1]); t.ten.add(s) } can();
  }
  // mặt ngoài ảnh thật như sa bàn Essence Peak (vỏ `vo` của quanh.js): bật khi xem cả tòa, tắt khi cắt tầng, lọc căn; căn đang bán vẫn nổi màu trên vỏ
  function voNgoai() { const on = !!QT && !cat && !lc && !tap && loc === 'all'; if (QT) QT.vo.visible = on; GV.children.forEach(x => { x.visible = !on || x === nV }); mSide.polygonOffset = mTop.polygonOffset = on; mSide.polygonOffsetFactor = mTop.polygonOffsetFactor = 6; mSide.polygonOffsetUnits = mTop.polygonOffsetUnits = 12;
    for (const t of Object.values(T)) { t.chan.visible = !on; t.loi.visible = !on; t.t13.visible = !on && (!cat || cat.n >= 13); t.ng.visible = !on && !cat }
    for (const u of o) { const co = u.ds.some(d => d.t === 'con' || d.t === 'check'); u.im.visible = !on || co; if (on && co) { u.ds.forEach((d, i) => u.im.setMatrixAt(i, d.t === 'con' || d.t === 'check' ? (M.makeScale(1.02, 1, 1.02), M.setPosition(0, caoDo(d.n), 0), M) : M.makeTranslation(0, caoDo(d.n), 0))); u.im.instanceMatrix.needsUpdate = true } } can() }
  function apDung() {
    GV.visible = !cat; 
    for (const t of Object.values(T)) { const c = cat && (!cat.toa || cat.toa === t.ma); t.G.visible = !cat || c; t.ng.visible = t.ten.visible = !cat; t.t13.visible = !cat || cat.n >= 13; t.loi.count = c ? cat.n - N1 + 1 : N2 - N1 + 1 }
    for (const u of o) { u.ds.forEach((d, i) => { const an = cat ? d.n > cat.n : loc === 'con' && d.t !== 'con' && d.t !== 'check', cut = cat && u.dup && d.n === cat.n;
      u.im.setMatrixAt(i, an ? M.makeScale(0, 0, 0) : (M.makeScale(1, cut ? .49 : 1, 1), M.setPosition(0, caoDo(d.n), 0), M)) }); u.im.instanceMatrix.needsUpdate = true; u.im.boundingSphere = null }
    voNgoai(); can();
  }
  const NEN = { con: '#0c8f47', check: '#b57900', ban: '#6b7178', na: '#1d4a3c' }, TI = () => hep() ? 40 : 56; let NH = {};
  const doiNhan = (ma, chon) => { const n = NH[ma]; if (!n) return; n.m.material.map.dispose(); n.m.material.map = veNhan(n.ten, n.phu, n.dong, chon ? '#e31b23' : NEN[n.k], TI()); n.o.material.color.setHex(chon ? 0xe31b23 : n.mau); n.o.material.opacity = chon ? .26 : n.mo; n.d.material.color.setHex(chon ? 0xe31b23 : 0x1d2a26) };
  function matBang() {
    for (const t of Object.values(T)) { t.mb.traverse(x => { if (x.isMesh) { x.geometry.dispose(); if (x.userData.nhan) x.material.map.dispose(); x.material.dispose() } }); t.mb.clear() } tam = []; NH = {}; if (!cat) return;
    // đang ở toàn cảnh thì ốp mặt bằng cùng tầng lên cả hai tòa
    for (const t of Object.values(T)) { if (cat.toa && cat.toa !== t.ma) continue; const g = t.g, f = t.k.tang.find(x => x.f === cat.f); if (!f) continue; t.mb.position.y = caoDo(cat.n) + FH;
    const s = new THREE.ShapeGeometry(hinh(lui(t.vien, -.6))), sp = s.attributes.position, uv = s.attributes.uv; for (let n = 0; n < sp.count; n++) uv.setXY(n, sp.getX(n) * g.ppm / g.w, 1 + sp.getY(n) * g.ppm / g.h); s.rotateX(-Math.PI / 2);
    const mt = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), me = new THREE.Mesh(s, mt); me.position.y = .06; t.mb.add(me);
    const u0 = `mb/${t.ma.toLowerCase()}-${f.mb}.webp`, gan = x => { mt.map = x; mt.needsUpdate = true }; if (pool[u0]) gan(pool[u0]); else nap(u0, x => { pool[u0] = x; gan(x) });
    const ds = [...f.can.map(c => [c[0], c[1], `${t.ma}-${f.f}-${c[0]}`, c[3], c[2]]), ...(f.tren || []).map(c => [c[0], c[1], `${t.ma}-${c[2]}-${c[0]}`, 0, 'Duplex'])];
    for (const [c, h, ma, dt, l] of ds) { const k = tt(ma), q = t.m(t.k.hinh[h]), ge = new THREE.ShapeGeometry(hinh(lui(q, .12))); ge.rotateX(-Math.PI / 2);
      const x = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: { con: 0x18b862, check: 0xf2b51f, ban: 0x30353a, na: 0xffffff }[k], transparent: true, opacity: { con: .34, check: .36, ban: .3, na: 0 }[k], depthWrite: false, toneMapped: false })); x.position.y = .12; x.renderOrder = 3; x.userData = { ma }; t.mb.add(x); tam.push(x);
      const a = Q.available[ma] || Q.check[ma], v = t.k.nhan[f.mb][h]; if (!v) continue; const [nx, nz, dong, ax, az] = v, [w, hh] = NHAN[dong], phu = dt ? `${dt.toFixed(1).replace('.', ',')} m²${k === 'con' && a.gia ? ` · ${gia(a.gia)} tỷ` : ''}` : 'Tầng trên';
      // đường gióng từ mép nhãn vào căn
      const ex = Math.max(nx - w / 2, Math.min(nx + w / 2, ax)), ez = Math.max(nz - hh / 2, Math.min(nz + hh / 2, az)), L = Math.hypot(ax - ex, az - ez), dg = new THREE.PlaneGeometry(L, .2); dg.rotateX(-Math.PI / 2);
      const d = new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ color: 0x1d2a26, toneMapped: false, fog: false, depthTest: false, transparent: true })); d.position.set((ax + ex) / 2, .2, (az + ez) / 2); d.rotation.y = -Math.atan2(az - ez, ax - ex); d.renderOrder = 7; t.mb.add(d);
      const lg = new THREE.PlaneGeometry(w, hh); lg.rotateX(-Math.PI / 2); const l3 = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ map: veNhan(ma, phu, dong, NEN[k], TI()), toneMapped: false, fog: false, depthTest: false, transparent: true })); l3.position.set(nx, .25, nz); l3.renderOrder = 8; l3.userData = { ma, nhan: 1 }; t.mb.add(l3); tam.push(l3);
      NH[ma] = { m: l3, o: x, d, ten: ma, phu, dong, k, mau: x.material.color.getHex(), mo: x.material.opacity } }
    }
    window.SangCan?.tam(tam, null); if (maN) doiNhan(maN, true); window.SangCan?.tam(tam, maN);
  }
  function danhDau(ma) { if (maN && maN !== ma) doiNhan(maN, false); maN = ma; if (ma) doiNhan(ma, true); if (cat) window.SangCan?.tam(tam, ma);
    if (chonO) { chonO.parent.remove(chonO); chonO.geometry.dispose(); chonO = null }
    const t = ma && vt[ma]; if (t) { chonO = new THREE.Mesh(dung(lui(t.u.p, -.3), FH * (t.u.dup && !cat ? 2 : 1) + .1), chonM); chonO.position.y = caoDo(t.n) - .05; chonO.renderOrder = 2; chonO.visible = !cat; t.u.toa.G.add(chonO) } can();
  }
  let bay = 0, khuOn = false;
  function bayToi(a1, v, ngay) { cancelAnimationFrame(bay); const a = ctl.target.clone(), b = cam.position.clone(), c = new THREE.Vector3(...a1), d = new THREE.Vector3(...v), t0 = performance.now();
    if (ngay || matchMedia('(prefers-reduced-motion:reduce)').matches) { ctl.target.copy(c); cam.position.copy(d); can(); return }
    const s = t => { const k = Math.min(1, Math.max(0, (t - t0) / 700)), e = k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2; ctl.target.lerpVectors(a, c, e); cam.position.lerpVectors(b, d, e); can(); if (k < 1) bay = requestAnimationFrame(s) }; bay = requestAnimationFrame(s) }
  function gocNhin(ngay) {
    const as = cam.aspect, vg = Math.tan(cam.fov * Math.PI / 360);
    if (cat) { let x0 = 1 / 0, z0 = 1 / 0, x1 = -1 / 0, z1 = -1 / 0; for (const t of Object.values(T)) if (!cat.toa || t.ma === cat.toa) for (const [nx, nz, dg] of Object.values(t.k.nhan[t.k.tang.find(f => f.f === cat.f).mb])) { const [a, b] = NHAN[dg]; x0 = Math.min(x0, nx + t.g.x - a / 2); x1 = Math.max(x1, nx + t.g.x + a / 2); z0 = Math.min(z0, nz + t.g.z - b / 2); z1 = Math.max(z1, nz + t.g.z + b / 2) } const w = x1 - x0, h = z1 - z0, duoi = W() < 700 ? 60 : 50, y = caoDo(cat.n) + FH, cx = x0 + w / 2, cz = z0 + h / 2, D = Math.max(w / 2 / (vg * as * (1 - 92 / W())), h / 2 / (vg * (1 - duoi * 2 / H()))) * 1.03;
      cam.setViewOffset(W(), H(), 38, -duoi * .5, W(), H()); return bayToi([cx, y, cz], [cx, y + D * .995, cz + D * .06], ngay) }
    if (toa) { const t = T[toa], D = Math.max(330, 66 / (vg * as)), cx = t.g.x + t.tam[0], cz = t.g.z + t.tam[1], s = toa === 'B1' ? -1 : 1; cam.setViewOffset(W(), H(), as < 1.1 ? 35 : 0, 0, W(), H()); return bayToi([cx, 74, cz], [cx + D * .45 * s, 74 + D * .3, cz + D * .84], ngay) }
    cam.setViewOffset(W(), H(), as < 1.1 ? 33 : 0, 0, W(), H()); const D = Math.max(as < .9 ? 580 : 490, (as < .7 ? 136 : 112) / (vg * as)); bayToi([0, as < .9 ? 78 : 92, 10], [-D * .34, 92 + D * .3, 10 + D * .88], ngay);
  }
  // xa gần theo khoảng cách máy quay; ở xa thì ẩn tên tòa, hiện tên địa điểm toàn khu
  function khungXa() { const d = cam.position.distanceTo(ctl.target), n = Math.max(3, d * .03); if (Math.abs(cam.near - n) > n * .05) { cam.near = n; cam.updateProjectionMatrix() } scene.fog.near = Math.max(1600, d * 3); scene.fog.far = Math.max(5000, d * 9); const xa = d > 1150; for (const t of Object.values(T)) t.ten.visible = !cat && !xa; nV.visible = !xa; KHU.cap(d, xa) }
  function toanKhu(ngay) { const v = KHU.khung, vg = Math.tan(cam.fov * Math.PI / 360), D = Math.max(v.h / 2 / vg, v.w / 2 / vg / cam.aspect) * 1.06; cam.setViewOffset(W(), H(), 0, 0, W(), H()); bayToi([v.x, 0, v.z], [v.x + D * .42, D * .91, v.z], ngay) }
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let xuong = null;
  const bat = e => { const b = r.domElement.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam);
    if (cat) { const h = ray.intersectObjects(tam, false)[0]; return h ? { ma: h.object.userData.ma } : {} }
    const h = ray.intersectObjects([...o.map(u => u.im), ...Object.values(T).flatMap(t => [t.chan, t.loi, t.t13, t.tr]), GV.children[0]], false)[0]; if (!h) return {}; const d = h.object.userData; return d.u ? { ma: d.u.ds[h.instanceId].ma, toa: d.u.toa.ma } : { toa: d.toa } };
  const el = r.domElement;
  el.addEventListener('pointerdown', e => { cancelAnimationFrame(bay); xuong = [e.clientX, e.clientY] });
  el.addEventListener('wheel', () => cancelAnimationFrame(bay), { passive: true });
  el.addEventListener('pointerup', e => { if (xuong && Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) < 7) { const a = bat(e); if (a.ma) onChon(a.ma); else if (a.toa) onToa(a.toa); else if (QT && onQuanh && !cat) { const q = QT.bam(ray); if (q) onQuanh(q.da) } } xuong = null });
  let treo = 0; el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; clearTimeout(treo); treo = setTimeout(() => onRe(bat(e).ma, e), 16) }); el.addEventListener('pointerleave', () => { clearTimeout(treo); onRe(null) });
  new ResizeObserver(() => { if (!box.clientWidth) return; r.setSize(W(), H()); cam.aspect = W() / H(); (khuOn ? toanKhu : gocNhin)(true); cam.updateProjectionMatrix(); can() }).observe(box);
  toMau(); apDung(); gocNhin(true);
  let thay = true; new IntersectionObserver(x => { thay = x[0].isIntersecting; can() }).observe(box);
  (function lap() { requestAnimationFrame(lap); if (!thay) return; ctl.update(); if (ve) { ve = false; khungXa(); r.render(scene, cam) } })();
  return {
    cam, ctl, r, danhDau, toanKhu() { this.xem('', '', true, true); khuOn = true; toanKhu() }, KHU,
    capNhat(q) { Q = q; toMau(); apDung(); matBang() },
    xem(ma, f, ngay, giu) { khuOn = false; toa = ma || ''; const t = f && K.toa[toa || 'B1'].tang.find(x => x.f === f); cat = t ? { toa, f, n: t.lv } : null; if (chonO) chonO.visible = !cat; matBang(); apDung(); if (!giu) gocNhin(ngay) },
    loc(v) { if (typeof v === 'string') { loc = v; apDung() } else { tap = v; toMau(); apDung() } }, loaiCan(l) { lc = l; toMau(); apDung() }, get cat() { return cat }, get toa() { return toa }
  };
}
