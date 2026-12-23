// Cảnh 3D Imperia Signature Cổ Loa: 5 tòa (The Continental: A, P; The Cosmopolitan: M1, M2, M3) dựng theo mặt bằng từng tầng của chủ đầu tư.
// Trục cảnh: x sang phải là Đông Nam (hồ trung tâm), z về phía trước là Tây Nam (đường Trường Sa). Hai phân khu đặt theo bản đồ Vinhomes Global Gate.
// Mỗi tòa khai trong toa.json: kh phân khu, de số tầng đế, hd chiều cao tầng đế, goc góc xoay; phia: hướng la bàn trong trục riêng của tòa.
// Mỗi kiểu hình căn của một tòa là một InstancedMesh, mỗi tầng một bản sao. Nhà quanh dự án dựng khối minh họa theo tổng mặt bằng Vinhomes Global Gate.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { taoKhu } from '/du-an/Lumiere-Prime-Hills/khu.js?v=3';
const FH = 3.3, RAD = Math.PI / 180, NOC = 45;          // tầng căn hộ 3,3 m (dựng minh họa)
export const caoDo = (n, k) => n <= k.de + 1 ? (n - 1) * k.hd : k.de * k.hd + (n - k.de - 1) * FH;
// số tầng ghi trong mã căn: tầng 4 là 05A, 7 là 08A, 13 là 12A, 14 là 15A
export const tenTang = n => ({ 4: '05A', 7: '08A', 13: '12A', 14: '15A' })[n] || String(n).padStart(2, '0');
export const MAU = { con: 0x1fc56c, check: 0xf5b21c, ban: 0x7f858c };
export const MAU_LOAI = { 'Studio': 0xb98a5c, '1PN': 0xd9b878, '1PN+1': 0xe6d8bd, '2PN': 0x9cc7a4, '3PN': 0xcf9184 };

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
function vanDe(r) {        // khối đế thương mại: kính lớn, khung đồng
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#b79b6c'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const g = x.createLinearGradient(0, j * 128, 0, j * 128 + 128); g.addColorStop(0, '#55707f'); g.addColorStop(1, '#f0d9a0'); x.fillStyle = g; x.fillRect(i * 128 + 8, j * 128 + 10, 112, 108); x.fillStyle = 'rgba(30,34,38,.55)'; x.fillRect(i * 128 + 62, j * 128 + 10, 4, 108) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 10, 1 / 9); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
function chu(dong, o = {}) {
  dong = [].concat(dong); const h = 64, pad = o.pad ?? 26, c = document.createElement('canvas'), x = c.getContext('2d'), f = i => `800 ${h * (i ? .48 : .62)}px "Be Vietnam Pro",sans-serif`;
  let w = 0; dong.forEach((t, i) => { x.font = f(i); w = Math.max(w, x.measureText(t).width) }); const lh = h * .66;
  c.width = Math.ceil(w + pad * 2); c.height = h + 8 + lh * (dong.length - 1);
  x.fillStyle = o.nen || 'rgba(20,33,61,.92)'; x.beginPath(); x.roundRect(2, 2, c.width - 4, c.height - 4, 18); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; dong.forEach((t, i) => { x.font = f(i); x.fillText(t, c.width / 2, (h + 8) / 2 + 2 + i * lh) });
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, toneMapped: false, fog: false })), H = (o.cao || 7) * c.height / (h + 8); s.scale.set(H * c.width / c.height, H, 1); s.renderOrder = 9; s.userData.hs = [c.width / (h + 8), c.height / (h + 8)]; return s;
}

export function taoCanh(box, K, Q, { onChon, onToa, onRe, onGoc, onQuanh, gia, info }) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, M = new THREE.Matrix4(), O0 = M.clone().makeScale(0, 0, 0), P = K.ppm;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 8, 30000);
  scene.fog = new THREE.Fog(0xdbe4ea, 1900, 4200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa59f90, 1.9)); const sun = new THREE.DirectionalLight(0xffeccb, 2.3); sun.position.set(260, 260, 190); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .49; ctl.minDistance = 30; ctl.maxDistance = 5200; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const lam = o => new THREE.MeshLambertMaterial(o), phang = o => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });

  // ---- nền: tổng mặt bằng khu đô thị và tổng mặt bằng dự án ----
  const dat = new THREE.Mesh(new THREE.CircleGeometry(3600, 48), phang({ color: 0xd6ddce })); dat.rotation.x = -Math.PI / 2; dat.position.y = -4; dat.renderOrder = -60; dat.material.depthWrite = false; scene.add(dat);
  const tai = new THREE.TextureLoader(), tam2 = (u, x, z, w, d, y, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), phang({ color: 0xffffff, visible: false, ...o })); m.rotation.x = -Math.PI / 2; m.position.set(x + w / 2, y, z + d / 2); m.renderOrder = o.transparent ? -1 : -2; scene.add(m);
    tai.load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); m.material.map = t; m.material.visible = true; m.material.needsUpdate = true; can() }); return m };
  // Từ 23/12/2026 nền là bản đồ khu + ảnh vệ tinh dùng chung với Lumière Prime Hills, Essence Peak (anh Hiếu: "cùng 1 khu vực Vin Cổ Loa" thì sa bàn phải giống nhau).
  // MET: cảnh (mét) -> bản đồ khu. Hai phân khu dời về đúng hình tòa in trên bản đồ khu (The Cosmopolitan lệch 23 m, The Continental 2 m).
  if (!K.doi) { K.doi = 1; for (const k of Object.values(K.toa)) { if (k.kh === 'S') { k.x -= 22.8; k.z += 4.9 } else k.x += 2 } K.nenC[0] += 2; K.nenS[4] -= 22.8; K.nenS[5] += 4.9 }
  const KHU = taoKhu({ scene, cam, r, can, H, chu, met: [0, -1.04, 1.04, 0, 335, -531], diem: [['Hồ trung tâm 32 ha', 675, 536], ['Trung tâm Triển lãm Quốc gia', 715, 835], ['Vincom Mega Mall', 960, 893], ['Đi sân bay Nội Bài', 1130, 70], ['Đi cầu Tứ Liên, Hồ Tây', 120, 1040], ['Phân khu Tinh Hoa', 700, 330], ['Phân khu Thịnh Vượng', 985, 300], ['Phân khu Cát Tường', 1180, 890]] });
  tam2('nen-continental.webp', ...K.nenC, 0, { transparent: true });
  { const [x, z, w, d, X, Z] = K.nenS, m = tam2('nen-cosmopolitan.webp', x, z, w, d, .02, { transparent: true }), g = new THREE.Group(); g.position.set(X, 0, Z); g.rotation.y = -90 * RAD; scene.add(g); g.add(m) }
  // nhà thấp tầng theo lô trên tổng mặt bằng
  const Q4 = new THREE.Quaternion(), TR = new THREE.Vector3(0, 1, 0), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), hop = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
  const nhaM = new THREE.InstancedMesh(hop, [0xe9dfcb, 0xe9dfcb, 0xb5705a, 0xb5705a, 0xf1e9d8, 0xf1e9d8].map(c => lam({ color: c })), K.nha.length);
  K.nha.forEach(([x, z, w, d, g], i) => nhaM.setMatrixAt(i, M.compose(V1.set(x, -1, z), Q4.setFromAxisAngle(TR, g * RAD), V2.set(Math.max(2, w - .5), 18, Math.max(2, d - 2))))); nhaM.visible = false; scene.add(nhaM);   // nhà thấp tầng: bản đồ khu đã in lô, khối chỉ hiện khi nhìn ra từ căn
  const dinh = lam({ color: 0xd9dee0 }), nhanKhu = new THREE.Group(), xaHo = []; scene.add(nhanKhu);   // xaHo: tòa bên kia đường Trường Sa, che dự án nên chỉ hiện khi nhìn từ căn
  const ghi = (t, x, y, z) => { const l = chu(t, { cao: 10, nen: 'rgba(40,52,64,.82)' }); l.position.set(x, y, z); nhanKhu.add(l) };
  for (const [x, z, w, d, h, g, ten] of K.cao) { const van = d1 => { const t = vanMat(r); t.repeat.set(Math.round(d1 / 6.6), Math.round(h / FH)); return lam({ map: t, color: 0xc9d6df }) }, A = van(d), B = van(w), m = new THREE.Mesh(hop, [A, A, dinh, dinh, B, B]); m.scale.set(w, h, d); m.rotation.y = g * RAD; m.position.set(x, -1, z); scene.add(m); const chan = z > 150; if (chan) { m.visible = false; xaHo.push(m) } if (ten && !chan) ghi(ten, x, h + 14, z) }
  // các tòa chung cư, khách sạn, văn phòng khác của Vin Cổ Loa (khối 3D dùng chung du-an/Vinhomes-Global-Gate-Co-Loa/quanh/): thay khối giả K.cao.
  // Bản đồ khu -> cảnh: nghịch đảo phép đặt The Continental trong tools/co_loa_quanh.py (khu x = -1,04 z + 335, khu z = 1,04 x - 531)
  let QT = null; import('/du-an/Vinhomes-Global-Gate-Co-Loa/quanh/quanh.js?v=5').then(m => m.taoQuanh({ scene, r, can, ve: KHU.ve, nang: sun.position, vo: ['conti', 'cosmo'] })).then(q => { QT = q;
    for (const m of xaHo) scene.remove(m); xaHo.length = 0; nhanKhu.clear();
    for (const d of Object.values(q.da)) { const l = chu([d.ten, d.toa.map(t => t.ten).filter(Boolean).join(' · ')].filter(Boolean), { cao: 11, nen: 'rgba(40,52,64,.86)' }); l.position.set(d.x, d.h + 24, d.z); l.userData.da = d.ma; nhanKhu.add(l) } apDung() }).catch(e => console.warn('các tòa quanh dự án', e));
  let expo; { const [x, z, a, b] = K.expo, m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), lam({ color: 0xe6dcc3 })); m.scale.set(a, 46, b); m.position.set(x, -1, z); m.visible = false; scene.add(m); expo = m }

  // ---- năm tòa ----
  const mat = vanMat(r), mTop = lam({ color: 0xffffff }), mSide = lam({ map: mat }), dongM = new THREE.MeshStandardMaterial({ color: 0xc99a55, metalness: .4, roughness: .45 }), T = {}, matDe = vanDe(r), mc = new THREE.Color(), go = [], bam = [], vt = {}, CO = {}, TG = {};
  for (const [t, k] of Object.entries(K.toa)) {
    const G = new THREE.Group(), DE = k.de, HD = k.hd, cd = n => caoDo(n, k); G.position.set(k.x, 0, k.z); G.rotation.y = k.goc * RAD; scene.add(G);
    const m = p => p.map(([x, z]) => [x / P + k.x0, z / P + k.y0]), vien = m(k.vien), F = Object.fromEntries(k.tang), NL = NOC - DE;
    const de = new THREE.Mesh(dung(lui(vien, -1.6), DE * HD - .3), [lam({ color: 0xcbb994 }), lam({ map: matDe })]); G.add(de); de.userData = { t }; bam.push(de);
    const loi = new THREE.InstancedMesh(dung(lui(vien, .9), FH), lam({ color: 0xffffff }), NL); for (let n = DE + 1; n <= NOC; n++) { loi.setMatrixAt(n - DE - 1, M.makeTranslation(0, cd(n), 0)); loi.setColorAt(n - DE - 1, mc.setHex(F[n] && !'bd'.includes(F[n]) ? 0x6b625a : 0xa9d3e2)) } loi.userData = { t }; G.add(loi); bam.push(loi);
    // gờ đồng ở các tầng tiện ích 9–10 và 28–29, giống mặt đứng phối cảnh
    for (const n of [9, 11, 28, 30]) { const g = new THREE.Mesh(dung(lui(vien, -.75), .5), dongM); g.position.y = cd(n) - .25; g.userData = { gan: n }; G.add(g); go.push(g) }
    const nhom = {}; for (const [f, mb] of k.tang) for (const c of k.mau[mb]) { const ma = `${t}.${tenTang(f)}${c[0]}`, l = K.loai[c[2]].nhom; TG[ma] = f; CO[ma] = l; vt[ma] = [];
      const bo = (h, n) => { const u = nhom[h] = nhom[h] || { h, ds: [] }; vt[ma].push([u, u.ds.length, n]); u.ds.push({ ma, n, l }) }; bo(c[1], f); if (c[4] != null) bo(c[4], f + 1) }
    const us = Object.values(nhom); for (const u of us) { u.p = m(k.hinh[u.h]); const im = u.im = new THREE.InstancedMesh(dung(lui(u.p, .08), FH - .1), [mTop, mSide], u.ds.length); u.ds.forEach((d, i) => im.setMatrixAt(i, M.makeTranslation(0, cd(d.n), 0))); im.userData = { u, t }; G.add(im); bam.push(im) }
    // vương miện mái: khung kim loại màu đồng
    const ng = new THREE.Group(); G.add(ng); const yM = cd(NOC + 1); ng.position.y = yM;
    const mai = new THREE.Mesh(dung(lui(vien, .4), .5), lam({ color: 0xa79c8e })); ng.add(mai);
    const nan = []; vien.forEach((s, i) => { const e = vien[(i + 1) % vien.length], d = Math.hypot(e[0] - s[0], e[1] - s[1]), n = Math.max(1, Math.round(d / 1.7)); for (let q = 0; q < n; q++) nan.push([s[0] + (e[0] - s[0]) * q / n, s[1] + (e[1] - s[1]) * q / n]) });
    const q = new THREE.InstancedMesh(new THREE.BoxGeometry(.34, 4.4, .34), dongM, nan.length); nan.forEach(([x, z], i) => q.setMatrixAt(i, M.makeTranslation(x, 2.2, z))); ng.add(q);
    const s = hinh(vien); s.holes.push(new THREE.Path(lui(vien, .8).map(([x, z]) => new THREE.Vector2(x, -z)))); const eg = new THREE.ExtrudeGeometry(s, { depth: .55, bevelEnabled: false }); eg.rotateX(-Math.PI / 2); const vg = new THREE.Mesh(eg, dongM); vg.position.y = 4.4; ng.add(vg);
    const ten = new THREE.Group(); ten.position.set(k.x, yM + 17, k.z); scene.add(ten);
    const mb = new THREE.Group(); G.add(mb); T[t] = { t, k, cd, DE, G, m, vien, F, us, loi, ng, ten, mb, de };
  }
  let dung1 = '', khu = '', cat = null, loc = '', tam = [], chonO = null, dangMa = null;
  const chonM = phang({ color: 0xe31b23, transparent: true, opacity: .68, depthWrite: false });
  const tt = ma => Q.available[ma] ? 'con' : Q.check[ma] ? 'check' : Q.sold[ma] ? 'ban' : 'na';

  function toMau() { const X = new THREE.Color(), mo = new THREE.Color(0xdad7d1);
    for (const { us } of Object.values(T)) for (const u of us) { u.ds.forEach((d, i) => { const s = tt(d.ma); X.setHex(MAU[s] ?? MAU_LOAI[d.l]); if (s === 'na') X.offsetHSL(0, 0, ((d.n % 3) - 1) * .013); if (loc && d.l !== loc) X.lerp(mo, .86); u.im.setColorAt(i, X) }); u.im.instanceColor.needsUpdate = true }
    for (const x of Object.values(T)) { x.ten.children.forEach(s => { s.material.map.dispose(); s.material.dispose() }); x.ten.clear(); const ds = Object.keys(CO).filter(a => a.startsWith(x.t + '.')), n = loc ? ds.filter(a => CO[a] === loc).length : ds.length, c = ds.filter(a => Q.available[a]).length;
      x.ten.add(chu([x.k.ten.split(' (')[0], c ? `còn ${c} căn` : loc ? `${n.toLocaleString('vi-VN')} căn ${loc}` : x.k.ten.match(/\((.+)\)/)[1]], { cao: 11, nen: x.k.kh === 'C' ? 'rgba(227,27,35,.95)' : 'rgba(17,85,68,.96)' })) } can() }
  // mặt ngoài ảnh thật như sa bàn Essence Peak (vỏ `vo` của quanh.js): bật khi xem cả tòa, tắt khi cắt tầng, lọc loại căn, nhìn từ căn; căn đang bán vẫn nổi màu trên vỏ
  function voNgoai() { const on = !!QT && !cat && !loc && !nhin; if (QT) QT.vo.visible = on; for (const v of [mSide, mTop]) { v.polygonOffset = on; v.polygonOffsetFactor = 6; v.polygonOffsetUnits = 12 }
    if (on) go.forEach(g => { g.visible = false }); nhaM.visible = expo.visible = !!nhin;
    for (const x of Object.values(T)) { x.de.visible = x.loi.visible = !on; if (on) x.ng.visible = false;
      for (const u of x.us) { const ban = d => Q.available[d.ma] || Q.check[d.ma], co = u.ds.some(ban); u.im.visible = !on || co; if (on && co) { u.ds.forEach((d, i) => u.im.setMatrixAt(i, ban(d) ? M.makeScale(1.02, 1, 1.02).setPosition(0, x.cd(d.n), 0) : M.makeTranslation(0, x.cd(d.n), 0))); u.im.instanceMatrix.needsUpdate = true } } } }
  function apDung() { go.forEach(g => { g.visible = !cat || g.userData.gan <= cat.n }); xaHo.forEach(m => { m.visible = false }); nhanKhu.visible = !cat; nhanKhu.children.forEach(l => { l.visible = true });
    for (const x of Object.values(T)) { const c = cat ? cat.n : 0; x.ng.visible = !c; x.ten.visible = !cat && (!dung1 || dung1 === x.t) && (!khu || khu === x.k.kh); x.ten.scale.setScalar(dung1 || khu ? 1 : W() < 820 ? 2 : 1.5); x.loi.count = Math.max(0, (c || NOC) - x.DE);
      for (const u of x.us) { u.ds.forEach((d, i) => u.im.setMatrixAt(i, c && d.n > c ? O0 : M.makeTranslation(0, x.cd(d.n), 0))); u.im.instanceMatrix.needsUpdate = true; u.im.boundingSphere = null } } voNgoai(); can() }
  // ảnh mặt bằng: bản vừa cho mọi tòa, bản nét nhất cho tòa đang xem
  const tep = new Map();
  function anhMb(u, net) { const ma = u + (net ? '#net' : ''); if (tep.has(ma)) { const v = tep.get(ma); tep.delete(ma); tep.set(ma, v); return v }
    const v = new Promise((ok, hong) => { const i = new Image(); i.onload = () => { let g = i; if (!net) { g = document.createElement('canvas'); g.width = i.naturalWidth >> 1; g.height = i.naturalHeight >> 1; const x = g.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, g.width, g.height) }
      const t = new THREE.Texture(g); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); t.needsUpdate = true; ok(t) }; i.onerror = hong; i.src = u });
    v.catch(() => tep.delete(ma)); tep.set(ma, v); return v }
  function donAnh(dung) { for (const [ma, v] of [...tep]) { const net = ma.endsWith('#net'); if (dung.has(ma) || (!net && tep.size <= 7)) continue; tep.delete(ma); v.then(t => t.dispose()).catch(() => {}) } }
  let lan = 0, lanN = 0, mbN = null;
  // mã căn, diện tích, loại nằm ngoài mép tòa, có đường gióng vào căn
  const NN = NhanNgoai.tao(box, { chon: onChon }), vN = new THREE.Vector3(), xepN = () => { if (cat && cat.t && !nhin && mbN) NN.xep(p => { vN.set(p[0], .2, p[1]); mbN.localToWorld(vN).project(cam); return [(vN.x + 1) / 2 * W(), (1 - vN.y) / 2 * H()] }) };
  function matBang() { const l0 = ++lan, nc = []; let nenN = null; tam = [];
    for (const x of Object.values(T)) { x.mb.traverse(o => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose() } else if (o.isMesh) { o.geometry.dispose(); o.material.dispose() } }); x.mb.clear() } if (!cat) { NN.dat('', null); donAnh(new Set()); return }
    const dungA = new Set();
    for (const x of Object.values(T)) { const { k, mb, t } = x, chinh = cat.t === t, tep1 = x.F[cat.n], ds = dsTang(K, t, cat.n), soCan = (k.mau[tep1] || []).length; mb.position.y = x.cd(cat.n) + FH;
      const g = new THREE.ShapeGeometry(hinh(lui(x.vien, -.45))), gp = g.attributes.position, gu = g.attributes.uv; for (let i = 0; i < gp.count; i++) gu.setXY(i, (gp.getX(i) - k.x0) * P / k.w, 1 + (gp.getY(i) + k.y0) * P / k.h); g.rotateX(-Math.PI / 2);
      const mt = phang({ color: 0xffffff, side: THREE.DoubleSide }), me = new THREE.Mesh(g, mt); me.position.y = .06; mb.add(me);
      if (tep1) { const u = `mat-bang/${t}-${tep1}.webp`, gan = q => { if (l0 === lan) { mt.map = q; mt.needsUpdate = true; can() } }; dungA.add(u); anhMb(u).then(gan).then(() => { if (chinh && l0 === lan) { dungA.add(u + '#net'); return anhMb(u, true).then(gan) } }).catch(() => {}) }
      if (!cat.t) { const L = chu([k.ten.split(' (')[0], tep1 ? `tầng ${tenTang(cat.n)} · ${soCan} căn` : `tầng ${cat.n} · tầng tiện ích`], { cao: 9, nen: k.kh === 'C' ? 'rgba(227,27,35,.95)' : 'rgba(17,85,68,.96)' }); L.scale.multiplyScalar(cat.k ? W() < 820 ? 1 : .7 : W() < 820 ? 2 : 1.5); L.position.set(0, cat.k ? 13 : 20, 0); mb.add(L) }
      for (const [c, h, ma, tren] of ds) { const s = tt(ma), p = x.m(k.hinh[h]), ge = new THREE.ShapeGeometry(hinh(lui(p, .12))); ge.rotateX(-Math.PI / 2); const mo = loc && CO[ma] !== loc;
        const f = new THREE.Mesh(ge, phang({ color: mo ? 0xffffff : { con: 0x18b862, check: 0xf2b51f, ban: 0x30353a, na: 0xffffff }[s], transparent: true, opacity: mo ? .72 : { con: .36, check: .36, ban: .5, na: 0 }[s], depthWrite: false })); f.position.y = .12; f.renderOrder = 3; f.userData = { ma, t }; mb.add(f); tam.push(f);
        if (!chinh) continue; const a = Q.available[ma], i = info(ma, tren);
        nc.push({ ma, ten: c, phu: `${i.dt} m²</i><i>${s === 'con' && a.gia ? gia(a.gia) + ' tỷ' : i.nhom}`, tt: s === 'na' ? '' : s, mo, uu: mo ? 0 : { con: 5, check: 4 }[s] || 1, p }) }
      if (chinh) { mbN = mb; nenN = [x.vien] } }
    NN.dat(nc.length ? ++lanN : '', nc, nenN); NN.chon(dangMa);
    donAnh(dungA) }
  // đứng ở ban công căn, đúng cao độ tầng, nhìn ra theo hướng mặt thoáng
  let nhin = null;
  function xemView(ma, h, huong) { const x = T[ma.split('.')[0]], p = x.m(x.k.hinh[h]), [cx, cz] = giua(p), [ux, uz] = K.phia[x.k.kh][huong], a = x.k.goc * RAD, xoay = (q, w) => [q * Math.cos(a) + w * Math.sin(a), -q * Math.sin(a) + w * Math.cos(a)];
    const xs = p.map(v => v[0]), zs = p.map(v => v[1]), lx = ux ? (ux < 0 ? Math.min(...xs) : Math.max(...xs)) + ux * 2.2 : cx, lz = uz ? (uz < 0 ? Math.min(...zs) : Math.max(...zs)) + uz * 2.2 : cz;
    const [wx, wz] = xoay(lx, lz), [dx, dz] = xoay(ux, uz), y = x.cd(TG[ma]) + 1.6, mat1 = new THREE.Vector3(x.k.x + wx, y, x.k.z + wz); nhin = { ma, huong }; NN.dat('', null); cancelAnimationFrame(bay);
    for (const t of Object.values(T)) { t.mb.visible = false; t.ten.visible = false; t.ng.visible = true; t.loi.count = NOC - t.DE; for (const u of t.us) { u.ds.forEach((d, i) => u.im.setMatrixAt(i, M.makeTranslation(0, t.cd(d.n), 0))); u.im.instanceMatrix.needsUpdate = true; u.im.boundingSphere = null } } if (chonO) chonO.visible = false; voNgoai();
    go.forEach(g => { g.visible = true }); xaHo.forEach(m => { m.visible = true }); nhanKhu.visible = true; nhanKhu.children.forEach(l => { l.visible = l.position.distanceTo(mat1) > 190 }); cam.clearViewOffset(); cam.fov = W() / H() < .85 ? 70 : 52; cam.near = 1.5; cam.far = 8000; cam.updateProjectionMatrix(); scene.fog.near = 1200; scene.fog.far = 5200; dat.scale.setScalar(2.6);
    ctl.minDistance = .5; ctl.maxDistance = 3; ctl.minPolarAngle = Math.PI * .3; ctl.maxPolarAngle = Math.PI * .56; ctl.enableZoom = ctl.enablePan = false; ctl.rotateSpeed = -.35;
    cam.position.copy(mat1); ctl.target.copy(mat1).add(new THREE.Vector3(dx, -.13, dz)); ctl.update(); can() }
  function thoiNhin() { if (!nhin) return; nhin = null; cam.fov = 34; cam.near = 8; cam.far = 30000; cam.updateProjectionMatrix(); scene.fog.near = 1900; scene.fog.far = 4200; dat.scale.setScalar(1); ctl.minDistance = 30; ctl.maxDistance = 5200; ctl.minPolarAngle = 0; ctl.maxPolarAngle = Math.PI * .49; ctl.enableZoom = ctl.enablePan = true; ctl.rotateSpeed = 1; for (const t of Object.values(T)) t.mb.visible = true }
  function danhDau(ma) { dangMa = ma; NN.chon(ma); if (chonO) { chonO.parent.remove(chonO); chonO.children.forEach(c => c.geometry.dispose()); chonO = null } const v = ma && vt[ma];
    if (v) { const x = T[ma.split('.')[0]]; chonO = new THREE.Group(); for (const [u, , n] of v) { if (cat && n !== cat.n) continue; const o = new THREE.Mesh(dung(lui(u.p, cat ? .12 : -.2), cat ? .05 : FH + .1), chonM); o.position.y = cat ? x.cd(n) + FH + .16 : x.cd(n) - .05; o.renderOrder = 4; chonO.add(o) } x.G.add(chonO) } can() }
  let bay = 0;
  function bayToi(a1, v, ngay) { cancelAnimationFrame(bay); const a = ctl.target.clone(), b = cam.position.clone(), c = new THREE.Vector3(...a1), d = new THREE.Vector3(...v), t0 = performance.now();
    if (ngay || matchMedia('(prefers-reduced-motion:reduce)').matches) { ctl.target.copy(c); cam.position.copy(d); can(); return }
    const s = t => { const k = Math.min(1, Math.max(0, (t - t0) / 750)), e = k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2; ctl.target.lerpVectors(a, c, e); cam.position.lerpVectors(b, d, e); can(); if (k < 1) bay = requestAnimationFrame(s) }; bay = requestAnimationFrame(s) }
  // lùi máy vừa đủ để mọi điểm nằm gọn trong khoảng trống giữa các nút; dung là cảnh nhìn ngang cả tòa
  function khit(diem, g, ng, e, y, dung, ngay) { const as = cam.aspect, vg = Math.tan(cam.fov * RAD / 2), ht = new THREE.Vector3(Math.sin(g) * Math.cos(ng), Math.sin(ng), Math.cos(g) * Math.cos(ng));
    const c2 = new THREE.PerspectiveCamera(cam.fov, as, 8, 9000), tam1 = diem.reduce((q, p) => q.add(p), new THREE.Vector3()).divideScalar(diem.length); tam1.y = y; let D = dung ? 900 : 300; const p2 = new THREE.Vector3(), ph = new THREE.Vector3(Math.cos(g), 0, -Math.sin(g)), tr = new THREE.Vector3(-Math.sin(g), 0, -Math.cos(g));
    for (let i = 0; i < 40; i++) { c2.position.copy(tam1).addScaledVector(ht, D); c2.lookAt(tam1); c2.updateMatrixWorld(); let a0 = 9, a1 = -9, b0 = 9, b1 = -9; for (const p of diem) { p2.copy(p).project(c2); a0 = Math.min(a0, p2.x); a1 = Math.max(a1, p2.x); b0 = Math.min(b0, p2.y); b1 = Math.max(b1, p2.y) }
      const k = Math.max((a1 - a0) / (2 * (W() - e.l - e.r) / W()), (b1 - b0) / (2 * (H() - e.t - e.b) / H())), mx = (a0 + a1) / 2 - (e.l - e.r) / W(), my = (b0 + b1) / 2 - (e.b - e.t) / H();
      tam1.addScaledVector(ph, mx * D * vg * as * .8); if (dung) tam1.y += my * D * vg / Math.cos(ng) * .8; else tam1.addScaledVector(tr, my * D * vg / Math.sin(ng) * .9); D *= 1 + (k - 1) * .7 }
    bayToi(tam1.toArray(), tam1.clone().addScaledVector(ht, D).toArray(), ngay) }
  const dinhToa = (x, y) => x.vien.map(([a, b]) => new THREE.Vector3(a, y, b).applyAxisAngle(new THREE.Vector3(0, 1, 0), x.k.goc * RAD).add(new THREE.Vector3(x.k.x, 0, x.k.z)));
  function gocNhin(ngay) { const doc = cam.aspect < .85, hep = W() < 820, ds = dung1 ? [T[dung1]] : Object.values(T).filter(x => !khu || x.k.kh === khu), xoay = dung1 ? ds[0].k.goc * RAD : khu === 'S' ? -90 * RAD : 0;
    if (cat) { const y = ds[0].cd(cat.n) + FH, mot = !!cat.t, e = hep ? { l: 12, r: 68, t: mot ? 148 : 120, b: 62 } : { l: 26, r: 92, t: 124, b: 62 }, diem = ds.flatMap(x => dinhToa(x, y));
      if (!mot) ds.forEach(x => diem.push(new THREE.Vector3(x.k.x, y + (khu ? 22 : 34), x.k.z)));
      return khit(diem, xoay - (doc && mot ? Math.PI / 2 : 0) - (!mot && !khu ? (doc ? 1.05 : .3) : 0), (mot ? (doc ? 52 : 42) : 46) * RAD, e, y, false, ngay) }
    const e = hep ? { l: 10, r: 78, t: 118, b: 66 } : { l: 40, r: 110, t: 122, b: 70 }, diem = ds.flatMap(x => [...dinhToa(x, 0), ...dinhToa(x, x.cd(NOC + 1) + (dung1 || khu ? 24 : 38))]);
    const g = dung1 ? xoay + { A: -.4, P: .4, M1: .62, M2: .3, M3: -.55 }[dung1] : khu === 'C' ? .3 : khu === 'S' ? xoay + .34 : doc ? -1 : -.62;
    khit(diem, g, (dung1 ? 11 : khu ? 16 : doc ? 24 : 17) * RAD, e, 75, true, ngay) }
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let xuong = null;
  const bat = e => { if (nhin) return null; const b = r.domElement.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam);
    if (cat) { const h = ray.intersectObjects(tam, false)[0]; if (h) return { ma: h.object.userData.ma, t: h.object.userData.t } }
    const h = ray.intersectObjects(bam, false)[0]; if (!h) return null; const d = h.object.userData; return d.u ? { ma: d.u.ds[h.instanceId].ma, t: d.t } : { t: d.t } };
  const el = r.domElement;
  el.addEventListener('pointerdown', e => { cancelAnimationFrame(bay); xuong = [e.clientX, e.clientY] });
  el.addEventListener('wheel', () => cancelAnimationFrame(bay), { passive: true });
  el.addEventListener('pointerup', e => { if (xuong && Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) < 7) { const a = bat(e); if (a && a.ma) onChon(a.ma); else if (a) onToa(a.t); else if (QT && onQuanh && !cat && !nhin) { const q = QT.bam(ray); if (q) onQuanh(q.da) } } xuong = null });
  let treo = 0; el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; clearTimeout(treo); treo = setTimeout(() => { const a = bat(e); onRe(a && a.ma, e) }, 16) }); el.addEventListener('pointerleave', () => { clearTimeout(treo); onRe(null) });
  new ResizeObserver(() => { if (!box.clientWidth) return; r.setSize(W(), H()); cam.aspect = W() / H(); if (cat && !nhin) gocNhin(true); cam.updateProjectionMatrix(); can() }).observe(box);
  toMau(); apDung(); gocNhin(true);
  let thay = true; new IntersectionObserver(x => { thay = x[0].isIntersecting; can() }).observe(box);
  // tòa quanh nằm giữa camera và dự án thì ẩn (như khối bên kia Trường Sa trước đây), để không che dự án; nhìn từ căn thì hiện hết
  const V3 = new THREE.Vector3(), V4 = new THREE.Vector3(), cheQ = () => { if (!QT) return; const an = new Set(), c = cam.position, t = ctl.target, L = c.distanceTo(t);
    for (const m of QT.G.children) { if (!m.userData.da || !m.geometry) continue; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere;
      if (nhin) { m.visible = true; continue } V3.copy(b.center).sub(c); const k = V3.dot(V4.copy(t).sub(c).normalize()); const ch = k > 0 && k < L - 40 && V3.addScaledVector(V4, -k).length() < b.radius + 60; m.visible = !ch; if (ch) an.add(m.userData.da) }
    for (const m of QT.G.children) { const d = m.userData.da || m.userData.bong; if (d) m.visible = !!nhin || !an.has(d) }
    for (const l of nhanKhu.children) if (l.userData.da && !nhin) l.visible = !an.has(l.userData.da) };
  (function lap() { requestAnimationFrame(lap); if (!thay) return; ctl.update(); if (ve) { ve = false; cheQ(); { const d = cam.position.distanceTo(ctl.target); if (!nhin) { const n = Math.max(8, d * .03); if (Math.abs(cam.near - n) > n * .05) { cam.near = n; cam.updateProjectionMatrix() } scene.fog.near = Math.max(1900, d * 3); scene.fog.far = Math.max(5000, d * 9) } KHU.cap(nhin ? 0 : d, false) } r.render(scene, cam); xepN(); if (onGoc) onGoc(Math.atan2(cam.position.x - ctl.target.x, cam.position.z - ctl.target.z)) } })();
  return { cam, ctl, r, scene, danhDau, dung(v) { thay = !v; can() }, capNhat(q) { Q = q; toMau(); if (!nhin) { apDung(); matBang() } },
    xemView, goc: () => Math.atan2(cam.position.x - ctl.target.x, cam.position.z - ctl.target.z), toa(t, kh, ngay) { thoiNhin(); dung1 = t || ''; khu = kh || ''; cat = null; matBang(); apDung(); gocNhin(ngay); danhDau(dangMa) },
    catTang(t, kh, n, ngay) { thoiNhin(); dung1 = t || ''; khu = kh || ''; cat = { t: t || '', k: khu, n }; matBang(); apDung(); gocNhin(ngay); danhDau(dangMa) },
    loc(v) { loc = v; toMau(); if (!nhin) { apDung(); matBang() } }, get cat() { return cat } };
}
// căn trên mặt bằng tầng f: [số căn, hình, mã căn]
export function dsTang(K, t, f) { const k = K.toa[t], F = k.F || (k.F = Object.fromEntries(k.tang)); return (k.mau[F[f]] || []).map(c => [c[0], c[1], `${t}.${tenTang(f)}${c[0]}`, 0]) }
