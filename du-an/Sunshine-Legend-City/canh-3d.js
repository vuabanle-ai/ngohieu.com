// Cảnh 3D Sunshine Legend City: nền là tổng mặt bằng của chủ đầu tư, 13 tòa Legend, riêng tòa L1 gồm hai khối L1A và L1B, dựng theo mặt bằng từng tầng.
// Trục x chạy dọc dự án về phía Đông Nam, trục -z hướng về sông Cửu An và cao tốc Hà Nội – Hải Phòng.
// Mỗi kiểu căn là một InstancedMesh dùng chung cho các tòa cùng thiết kế, mỗi căn là một bản sao tô màu theo tình trạng.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toNuoc } from '/assets/mat-nuoc.js?v=13';
const FH = 3.35, Y1 = 4.2;                                  // chiều cao minh họa một tầng
export const caoDo = n => n <= 1 ? 0 : Y1 + (n - 2) * FH;   // mặt sàn tầng thứ n
const MAU = { con: 0x12e36a, check: 0xffc414, ban: 0x9aa0a8, khong: 0xf1dfc3 };

const hinh = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
const dung = (p, h) => { const g = new THREE.ExtrudeGeometry(hinh(p), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g };
const giua = p => { const x = p.map(a => a[0]), z = p.map(a => a[1]); return [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...z) + Math.max(...z)) / 2] };
function lui(p, d) {       // lùi đường viền vào trong d met
  const n = p.length, S = p.reduce((s, a, i) => { const b = p[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1] }, 0) > 0 ? 1 : -1;
  return p.map((b, i) => { const a = p[(i - 1 + n) % n], c = p[(i + 1) % n]; let u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; const lu = Math.hypot(...u), lv = Math.hypot(...v);
    u = [u[0] / lu, u[1] / lu]; v = [v[0] / lv, v[1] / lv]; const m = [-(u[1] + v[1]) * S, (u[0] + v[0]) * S], k = 1 + u[0] * v[0] + u[1] * v[1]; return k < .15 ? b : [b[0] + m[0] / k * d, b[1] + m[1] / k * d] });
}
function vanMat(r) {       // mặt đứng một tầng: khung màu đồng, cửa kính sát sàn, lan can
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#f4ece0'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#7d8a93'; x.fillRect(12, 16, 104, 96); x.fillStyle = '#c4d3db'; x.fillRect(15, 19, 48, 90); x.fillStyle = '#b4c6d0'; x.fillRect(66, 19, 47, 90);
  x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.moveTo(17, 108); x.lineTo(44, 20); x.lineTo(58, 20); x.lineTo(31, 108); x.fill(); x.fillStyle = 'rgba(235,240,242,.5)'; x.fillRect(12, 80, 104, 32); x.fillStyle = '#b9a88e'; x.fillRect(0, 118, 128, 10);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 3.8, 1 / FH); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}

export function taoCanh(box, J, Q, { onChon, onRe, onToa, gia, dt, nhe, gop = {}, ten = m => m }) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, N = J.nen;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, W() / H(), 4, 5000);
  scene.fog = new THREE.Fog(0xdde8ef, 1500, 3100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xbdb8a6, 2.5)); const sun = new THREE.DirectionalLight(0xfff3e0, 1.9); sun.position.set(200, 380, -520); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .49; ctl.minDistance = 40; ctl.maxDistance = 1700; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const tex = new THREE.TextureLoader(), nap = (u, f) => tex.load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); f(t); can() });
  const lam = o => new THREE.MeshLambertMaterial(o), M = new THREE.Matrix4(), dat = new THREE.Mesh(new THREE.CircleGeometry(3200, 48), new THREE.MeshBasicMaterial({ color: 0xcbd5cf })); dat.rotation.x = -Math.PI / 2; dat.position.y = -1; dat.renderOrder = -60; scene.add(dat);
  // nền và mọi mặt mái đều lấy ảnh từ tổng mặt bằng, theo đúng tọa độ
  const mNen = new THREE.MeshBasicMaterial({ color: 0xdfe6dc, toneMapped: false }), mDat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0, depthWrite: false }), uvNen = (g, dx = 0, dz = 0) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + dx - N.x0) / (N.x1 - N.x0), 1 - (dz - p.getY(i) - N.z0) / (N.z1 - N.z0)); g.rotateX(-Math.PI / 2); return g };
  const matNen = (p, y, dx = 0, dz = 0) => { const m = new THREE.Mesh(uvNen(new THREE.ShapeGeometry(hinh(p)), dx, dz), mNen); m.position.set(dx, y, dz); return m };
  const matDat = matNen([[N.x0, N.z0], [N.x1, N.z0], [N.x1, N.z1], [N.x0, N.z1]], 0); matDat.material = mDat; matDat.renderOrder = -5; scene.add(matDat);
  const doiNen = t => { const c = mNen.map; mNen.map = t; mNen.color.set(cat ? 0x8d9498 : 0xffffff); mNen.needsUpdate = true; mDat.map = t; mDat.opacity = 1; mDat.color.copy(mNen.color); mDat.needsUpdate = true; if (c) c.dispose() };
  nap('nen-nho.webp', t => { if (!mNen.map) doiNen(t); if (!nhe) nap('nen.webp', doiNen) });

  const mat = vanMat(r), mTop = lam({ color: 0xffffff }), mSide = lam({ map: mat }), toi = lam({ color: 0x5b5750 }), kinh = lam({ map: mat, color: 0xe9d3ae }), noi = [];
  const khoi = (p, h, y, vl, mai) => { const g = new THREE.Group(), a = new THREE.Mesh(dung(p, h), [toi, vl]); a.position.y = y; g.add(a); if (mai) g.add(matNen(p, y + h + .08)); scene.add(g); noi.push(g); return g };
  const chuNhat = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  // ---- xung quanh dự án: ảnh vệ tinh thật, bên kia cao tốc là Vinhomes Ocean Park 2 với từng căn nhà đúng vị trí
  const SANG = 1.45, mVe = [], RR = 20037508.342789244, ve2 = new THREE.Group(), tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous'); scene.add(ve2);
  fetch('xung-quanh.json').then(q => q.json()).then(X => { ve2.rotation.y = -X.goc; const c = Math.cos(X.goc), s = Math.sin(X.goc);
    // ô ảnh mức z có tâm (x, z) trong khung sa bàn thỏa điều kiện lay; mức cao hơn nằm đè lên
    const lop = (z, lay, y) => { const T = 2 * RR / 2 ** z, k = T / X.km, n = Math.ceil(3200 / k), i0 = Math.floor((X.tam[0] + RR) / T), j0 = Math.floor((RR - X.tam[1]) / T), ds = [];
      for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) { const a = ((i + .5) * T - RR - X.tam[0]) / X.km, b = (X.tam[1] - (RR - (j + .5) * T)) / X.km, x = a * c - b * s, w = a * s + b * c; if (lay(x, w, k * .7)) ds.push({ i, j, a, b, d: Math.hypot(x, w + 250) }) }
      return ds.sort((p, q) => p.d - q.d).map(o => () => new Promise(ok => tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${o.j}/${o.i}`, t => { toNuoc(t, z, o.i, o.j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
        const vl = new THREE.MeshBasicMaterial({ map: t, toneMapped: false, depthWrite: false }); vl.color.setScalar(cat ? .6 : SANG); mVe.push(vl); const m = new THREE.Mesh(new THREE.PlaneGeometry(k + .15, k + .15), vl); m.rotation.x = -Math.PI / 2; m.position.set(o.a, y, o.b); m.renderOrder = z - 40; ve2.add(m); can(); ok() }, undefined, ok))) };
    const viec = [...lop(15, (x, z) => Math.hypot(x, z) < 3000, -.6), ...lop(17, (x, z, k) => x > -1250 - k && x < 1150 + k && z > -1150 - k && z < 480 + k, -.4), ...(nhe ? [] : lop(18, (x, z, k) => x > -950 && x < 900 && z > -760 && z < -190 + k, -.2))];
    const chay = () => { const f = viec.shift(); if (f) f().then(chay) }; for (let i = 0; i < 8; i++) chay();
    // nhà phố, biệt thự Ocean Park 2: thân nhà và tầng tum
    const n = X.nha.length, hop1 = new THREE.BoxGeometry(1, 1, 1); hop1.translate(0, .5, 0); const tuong = vanMat(r); tuong.repeat.set(2, 4);
    const mai = lam({ color: 0xffffff }), th = new THREE.InstancedMesh(hop1, [lam({ map: tuong }), lam({ map: tuong }), mai, mai, lam({ map: tuong }), lam({ map: tuong })], n), tum = new THREE.InstancedMesh(hop1, mai, n), Qn = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
    X.nha.forEach(([x, z, a, b, g], i) => { a /= 10; b /= 10; const h = a * b > 190 ? 12.5 : 16 + (i * 7 % 3) * .5, w = a - .5, d = b - .5; Qn.setFromAxisAngle(Y, -g / 10 * Math.PI / 180); M.compose(new THREE.Vector3(x / 10, 0, z / 10), Qn, new THREE.Vector3(w, h, d)); th.setMatrixAt(i, M);
      M.compose(new THREE.Vector3(x / 10, h, z / 10), Qn, new THREE.Vector3(w * .62, 2.8, d * .62)); tum.setMatrixAt(i, M); const l = .8 + (i * 13 % 7) * .02; th.setColorAt(i, C.setRGB(l, l * .965, l * .9)); tum.setColorAt(i, C.setRGB(l * .78, l * .7, l * .62)) });
    th.frustumCulled = tum.frustumCulled = false; scene.add(th, tum); can() }).catch(e => console.warn('xung quanh', e));
  // công trình khác trong phân khu: chỉ dựng khối theo vị trí và số tầng, không có dữ liệu từng căn
  J.khac.forEach(k => k.p.forEach((p, i) => khoi(p, caoDo((k.t2 && k.t2[i] || k.t) + 1), 0, lam({ map: mat, color: k.m }), true)));

  // ---- các tòa có dữ liệu từng căn
  const px = (m, [x, y]) => [m[0] * x + m[1] * y, m[3] * x + m[4] * y], T = {}, U = [], lo = {}, LV = f => f === '12A' ? 13 : f === '12B' ? 14 : +f;
  for (const [t, o] of Object.entries(J.toa)) { const K = J.kieu[o.k], v = K.vien.map(p => px(o.m, p)), xz = [o.m[2], o.m[5]]; T[t] = { t, o, K, v, xz, c: giua(v).map((a, i) => a + xz[i]), tang: o.tang.map(([f, g]) => ({ f, g, n: LV(f) })) } }
  for (const [k, K] of Object.entries(J.kieu)) {
    const ts = Object.values(T).filter(x => x.o.k === k), m = ts[0].o.m, nhom = {};
    ts.forEach(x => x.tang.forEach(a => Object.keys(x.o.nhom[a.g]).forEach(s => { const h = k === 'L1B' && a.g === '37' && s === '05' ? '05g' : (x.o.hinh || {})[s] || s; (nhom[h] = nhom[h] || []).push({ ma: `${x.t}-${a.f}${s}`, t: x.t, n: a.n, f: a.f, x: x.xz[0], z: x.xz[1] }) })));
    for (const [h, ds] of Object.entries(nhom)) { const p = K.can[h].map(q => px(m, q)), im = new THREE.InstancedMesh(dung(lui(p, .12), FH - .14), [mTop, mSide], ds.length), u = { im, ds, p }; im.userData.u = u; im.frustumCulled = false; U.push(u); scene.add(im) }
    // lõi thang máy, hành lang, tầng lánh nạn
    const dl = ts.flatMap(x => x.tang.map(a => ({ t: x.t, n: a.n, x: x.xz[0], z: x.xz[1] }))), im = new THREE.InstancedMesh(dung(lui(ts[0].v, .8), FH), lam({ color: 0x7d766b }), dl.length); im.frustumCulled = false; lo[k] = { im, ds: dl }; scene.add(im);
  }
  // các khối cùng một tòa (L1A, L1B) được chọn, cắt tầng và ghi nhãn chung
  const tv = k => gop[k] || [k], NT = [...new Set(Object.keys(T).map(t => Object.keys(gop).find(k => gop[k].includes(t)) || t))], G = {};
  for (const k of NT) { const ts = tv(k).map(t => T[t]), p = ts.flatMap(x => x.v.map(a => [a[0] + x.xz[0], a[1] + x.xz[1]])), x = p.map(a => a[0]), z = p.map(a => a[1]); G[k] = { k, ts, c: giua(p), w: Math.max(...x) - Math.min(...x), h: Math.max(...z) - Math.min(...z), L: ts[0].o.k[0] === 'L' } }
  // khối đế 5 tầng, hai tầng penthouse và mái
  const nCuoi = 37;
  for (const o of [['L12B', 'L12A', 'L12', 'L11', 'L10', 'L9'], ['L8', 'L7', 'L6', 'L5', 'L3A', 'L3'], ['L1A', 'L1B']]) {
    const ps = o.flatMap(t => T[t].v.map(([x, z]) => [x + T[t].xz[0], z + T[t].xz[1]])), x = ps.map(a => a[0]), z = ps.map(a => a[1]); khoi(chuNhat(Math.min(...x) - 2, Math.min(...z) - 3, Math.max(...x) + 2, Math.max(...z) + 3), caoDo(6) - .05, 0, lam({ map: mat, color: 0xe2c79c }), true) }
  for (const x of Object.values(T)) { const g = new THREE.Group(), y = caoDo(nCuoi + 1), h = FH * 2, a = new THREE.Mesh(dung(lui(x.v, .35), h), [toi, kinh]); a.position.set(x.xz[0], y, x.xz[1]); g.add(a, matNen(lui(x.v, -.2), y + h + .08, ...x.xz)); scene.add(g); x.mai = g }

  // ---- màu, cắt tầng, lọc
  let cat = null, xem = '', loc = 'all', chonO = null; const tt = ma => Q.available[ma] ? 'con' : Q.check[ma] ? 'check' : Q.sold[ma] ? 'ban' : 'khong';
  let tap = null;   // các căn khớp thanh lọc (assets/loc-can.js), null là không lọc
  function toMau() { const C = new THREE.Color(); for (const u of U) { u.ds.forEach((d, i) => { d.tt = tt(d.ma); const mo = tap && !tap.has(d.ma) ? 'khong' : d.tt; C.setHex(MAU[mo]); if (mo === 'khong') C.offsetHSL(0, 0, ((d.n * 7 + d.ma.length) % 3 - 1) * .012); u.im.setColorAt(i, C) }); u.im.instanceColor.needsUpdate = true } nhanToa(); can() }
  const hien = d => !cat || (cat.ts.includes(d.t) && d.n <= cat.n), O0 = new THREE.Matrix4().makeScale(0, 0, 0);
  function apDung() {
    for (const u of U) { u.ds.forEach((d, i) => { const an = !hien(d) || (loc === 'con' && !cat && d.tt !== 'con'); u.im.setMatrixAt(i, an ? O0 : M.makeTranslation(d.x, caoDo(d.n), d.z)) }); u.im.instanceMatrix.needsUpdate = true; u.im.boundingSphere = null }
    for (const l of Object.values(lo)) { l.ds.forEach((d, i) => l.im.setMatrixAt(i, hien(d) ? M.makeTranslation(d.x, caoDo(d.n), d.z) : O0)); l.im.instanceMatrix.needsUpdate = true; l.im.boundingSphere = null }
    for (const x of Object.values(T)) x.mai.visible = !cat && loc !== 'con'; noi.forEach(g => { g.visible = true }); mNen.color.set(mNen.map ? cat ? 0x8d9498 : 0xffffff : 0xdfe6dc); mDat.color.copy(mNen.color); mVe.forEach(m => m.color.setScalar(cat ? .6 : SANG)); can();
  }
  // mặt bằng gốc phủ lên mặt cắt của tầng đang xem
  const mb = new THREE.Group(), pool = {}; scene.add(mb); let tam = [];
  function matBang() {
    mb.traverse(x => { if (x.isMesh) { x.geometry.dispose(); x.material.dispose() } }); mb.clear(); tam = []; if (cat) cat.ts.forEach(phuMb) }
  function phuMb(ct) {
    const x = T[ct], K = x.K, y = caoDo(cat.n) + FH, g = x.tang.find(a => a.n === cat.n).g, dl = K.vien.map(p => p), inv = lui(dl, -K.ppm * .7), pw = inv.map(p => px(x.o.m, p));
    const s = new THREE.BufferGeometry(), tri = THREE.ShapeUtils.triangulateShape(inv.map(p => new THREE.Vector2(...p)), []), pos = [], uv = []; tri.forEach(f => f.forEach(i => { pos.push(pw[i][0], 0, pw[i][1]); uv.push(inv[i][0] / K.w, 1 - inv[i][1] / K.h) }));
    s.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const mt = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, side: THREE.DoubleSide }), me = new THREE.Mesh(s, mt); me.position.set(x.xz[0], y + .05, x.xz[1]); mb.add(me);
    const u = `mb/${x.o.mb || ct}-${g}.webp`, gan = q => { mt.map = q; mt.needsUpdate = true; can() }; if (pool[u]) gan(pool[u]); else nap(u, q => { pool[u] = q; gan(q) });
    for (const w of U) { const d = w.ds.find(a => a.t === ct && a.n === cat.n); if (!d) continue; const ge = new THREE.ShapeGeometry(hinh(lui(w.p, .12))); ge.rotateX(-Math.PI / 2);
      const p = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: { con: 0x18b862, check: 0xf2b51f, ban: 0x30353a, khong: 0xffffff }[d.tt], transparent: true, opacity: { con: .45, check: .42, ban: .34, khong: .02 }[d.tt], depthWrite: false, toneMapped: false })); p.position.set(d.x, y + .12, d.z); p.renderOrder = 3; p.userData.ma = d.ma; mb.add(p); tam.push(p) }
  }
  const tim = ma => { for (const u of U) { const d = u.ds.find(a => a.ma === ma); if (d) return { u, d } } return null };
  const chonM = new THREE.MeshBasicMaterial({ color: 0xe31b23, transparent: true, opacity: .72, depthWrite: false, depthTest: true });
  function danhDau(ma) { NN.chon(ma); if (chonO) { scene.remove(chonO); chonO.geometry.dispose(); chonO = null } const k = ma && tim(ma); if (k) { chonO = new THREE.Mesh(dung(lui(k.u.p, -.3), FH + .2), chonM); chonO.position.set(k.d.x, caoDo(k.d.n) - .1, k.d.z); chonO.renderOrder = 4; if (cat && cat.n === k.d.n) { chonO.scale.y = .1; chonO.position.y = caoDo(k.d.n) + FH + .1 } scene.add(chonO) } can() }

  // ---- nhãn chữ (HTML): tên tòa, phân khu; khi cắt tầng thì là số căn và giá
  const lop = document.createElement('div'); lop.className = 'nhan3'; box.append(lop); let nhan = []; const v = new THREE.Vector3();
  const them = (html, cls, p, uu, bam) => { const e = document.createElement(bam ? 'button' : 'span'); e.innerHTML = html; e.className = cls; if (bam) { e.type = 'button'; e.onclick = bam } lop.append(e); nhan.push({ e, p, uu }) };
  // khi cắt tầng: mã căn, diện tích, giá nằm ngoài mép tòa, có đường gióng vào căn
  const NN = NhanNgoai.tao(box, { chon: onChon, boQua: '.nhan3' }); let lanN = 0;
  const xepN = () => { if (cat) { const y = caoDo(cat.n) + FH + .2; NN.xep(p => { v.set(p[0], y, p[1]).project(cam); return [(v.x + 1) / 2 * W(), (1 - v.y) / 2 * H()] }) } };
  function nhanToa() { lop.textContent = ''; nhan = [];
    if (cat) { const ds = []; U.forEach(u => u.ds.filter(a => a.n === cat.n && cat.ts.includes(a.t)).forEach(d => { const q = Q.available[d.ma] || Q.check[d.ma], s = cat.ts.length > 1 ? ten(d.ma) : d.ma.slice(d.t.length + 1 + d.f.length);
      ds.push({ ma: d.ma, ten: s, phu: (dt ? dt(d.ma) + ' m²' : '') + (q ? `</i><i>${q.gia ? gia(q.gia) : 'hỏi giá'}` : ''), tt: d.tt === 'khong' ? '' : d.tt, uu: { con: 5, check: 4 }[d.tt] || (d.t === 'L1B' && /-0[67]$/.test(s) ? 3 : 1),   // căn 07 khối B lọt trong góc, xếp nhãn trước
        p: u.p.map(a => [a[0] + d.x, a[1] + d.z]) }) }));
      NN.dat(++lanN, ds, cat.ts.map(t => T[t].v.map(a => [a[0] + T[t].xz[0], a[1] + T[t].xz[1]]))); return }
    NN.dat('', null);
    for (const x of Object.values(G)) { if (xem && xem !== x.k) continue; const n = (tap ? [...tap] : Object.keys(Q.available)).filter(m => x.ts.some(t => m.startsWith(t.t + '-'))).length; them(`${tv(x.k).join(' + ')}${n ? `<i>${n}</i>` : ''}`, 't' + (n ? ' co' : ''), [x.c[0], caoDo(40) + 8, x.c[1]], 5 + n / 100, () => onToa(x.k)) }
    if (!xem) { J.khac.filter(k => k.ten).forEach(k => them(k.ten, 'k', [k.o[0], caoDo((k.t2 ? Math.max(...k.t2) : k.t) + 1) + 8, k.o[1]], 3)); J.khu.forEach(k => them(k.ten, 'kh', [k.o[0], k.o[2] || 14, k.o[1]], 2)) } }
  function xepNhan() { const w = W(), h = H(), dd = []; [...nhan].sort((a, b) => b.uu - a.uu).forEach(x => { v.set(...x.p).project(cam); const X = (v.x + 1) / 2 * w, Y = (1 - v.y) / 2 * h; if (!x.w) { x.w = x.e.offsetWidth; x.h = x.e.offsetHeight }
      const an = v.z > 1 || X < -20 || X > w + 20 || Y < 56 || Y > h - 56 || (x.uu <= 3 && !cat && khuat(x.p)) || dd.some(d => Math.abs(d[0] - X) < (d[2] + x.w) / 2 - 1 && Math.abs(d[1] - Y) < (d[3] + x.h) / 2 - 1); x.e.style.visibility = an ? 'hidden' : 'visible'; if (an) return; dd.push([X, Y, x.w, x.h]); x.e.style.transform = `translate(${(X - x.w / 2).toFixed(1)}px,${(Y - x.h / 2).toFixed(1)}px)` }) }

  // nhãn mặt đất và công trình thấp: ẩn khi bị tòa nhà che
  const hop = [...Object.values(T).map(x => { const b = new THREE.Box3(); x.v.forEach(p => b.expandByPoint(v.set(p[0] + x.xz[0], 0, p[1] + x.xz[1]))); b.max.y = caoDo(40); return b }), ...J.khac.flatMap(k => k.p.map((p, i) => { const b = new THREE.Box3(); p.forEach(q => b.expandByPoint(v.set(q[0], 0, q[1]))); b.max.y = caoDo((k.t2 ? k.t2[i] : k.t) + 1); return b }))], tia = new THREE.Ray(), cham = new THREE.Vector3();
  const khuat = p => { v.set(...p); const d = v.distanceTo(cam.position); tia.origin.copy(cam.position); tia.direction.copy(v).sub(cam.position).normalize(); return hop.some(b => tia.intersectBox(b, cham) && cham.distanceTo(cam.position) < d - 2) };

  // ---- góc nhìn
  let bay = 0; const nhanhCD = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function bayToi(g, p, ngay) { cancelAnimationFrame(bay); const a = ctl.target.clone(), b = cam.position.clone(), c = new THREE.Vector3(...g), d = new THREE.Vector3(...p), t0 = performance.now(); if (ngay || nhanhCD) { ctl.target.copy(c); cam.position.copy(d); ctl.update(); return can() }
    const s = t => { const k = Math.min(1, Math.max(0, (t - t0) / 800)), e = k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2; ctl.target.lerpVectors(a, c, e); cam.position.lerpVectors(b, d, e); can(); if (k < 1) bay = requestAnimationFrame(s) }; bay = requestAnimationFrame(s) }
  function gocNhin(ngay) { const as = cam.aspect, vg = Math.tan(cam.fov * Math.PI / 360);
    if (cat) { const x = G[cat.t], y = caoDo(cat.n) + FH, { w, h } = x, hep = W() < 700, L1 = x.L, rong = L1 ? h : w, cao = L1 ? w : h;
      const D = Math.max(rong / 2 / (vg * as * (1 - (hep ? 96 : 200) / W())), cao / 2 / (vg * (1 - (hep ? (S.the ? 420 : 250) : 150) / H()))) * 1.06, m = 2 * D * vg / H(), dich = hep ? 32 * m : 0, len = hep && S.the ? 130 * m : 0; const tx = x.c[0] + (L1 ? len : dich), tz = x.c[1] + (L1 ? -dich : len);
      return bayToi([tx, y, tz], L1 ? [tx + D * .1, y + D * .99, tz] : [tx, y + D * .99, tz + D * .1], ngay) }
    if (xem) { const x = G[xem], D = Math.max(330, (x.ts.length > 1 ? 78 : 62) / (vg * as)); const h = x.L ? [.62, .72] : [.32, -.9]; return bayToi([x.c[0], 66, x.c[1]], [x.c[0] + h[0] * D, 66 + D * .42, x.c[1] + h[1] * D], ngay) }
    const doc = as < .9, D = doc ? Math.min(1180, 190 / (vg * as)) : Math.max(700, 330 / (vg * as)); bayToi([4, 46, doc ? 6 : -6], doc ? [4 + D * .68, 46 + D * .5, 6 - D * .62] : [4 + D * .2, 46 + D * .46, -6 - D * .84], ngay) }

  // ---- bấm, rê
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let xuong = null; const el = r.domElement;
  const bat = e => { const b = el.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam); if (cat) { const h = ray.intersectObjects(tam, false)[0]; if (h) return h.object.userData.ma }
    const h = ray.intersectObjects([...U.map(u => u.im), ...(cat ? [] : [...noi.map(g => g.children[0]), ...(loc === 'con' ? [] : Object.values(T).map(x => x.mai.children[0]))])], false)[0]; return h && h.object.userData.u ? h.object.userData.u.ds[h.instanceId].ma : null };
  el.addEventListener('pointerdown', e => { cancelAnimationFrame(bay); xuong = [e.clientX, e.clientY] }); el.addEventListener('wheel', () => cancelAnimationFrame(bay), { passive: true });
  el.addEventListener('pointerup', e => { if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 6) return; const m = bat(e); if (m) onChon(m) });
  let re = 0; el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || performance.now() - re < 60) return; re = performance.now(); onRe(bat(e), e) }); el.addEventListener('pointerleave', e => onRe(null, e));
  const co = () => { cam.aspect = W() / H(); cam.updateProjectionMatrix(); r.setSize(W(), H()); can() }; let rong = W(); new ResizeObserver(() => { co(); if (Math.abs(W() - rong) > 60) { rong = W(); gocNhin(true) } }).observe(box);
  let thay = true; new IntersectionObserver(a => { thay = a[0].isIntersecting; can() }).observe(box);
  // kim chỉ Bắc: trên tổng mặt bằng, hướng Bắc lệch về phía Wonder Island
  const kim = document.getElementById('kim');
  (function lap() { requestAnimationFrame(lap); if (!thay || document.hidden) return; ctl.update(); if (!ve) return; ve = false; r.render(scene, cam); xepNhan(); xepN(); if (kim) { const a = Math.atan2(cam.position.x - ctl.target.x, cam.position.z - ctl.target.z); kim.style.transform = `rotate(${(Math.atan2(-.912, .41) + a) * 180 / Math.PI}deg)` } })();

  const S = { the: false, r, cam, ctl, get cat() { return cat }, danhDau, loc(l) { if (typeof l === 'string') { loc = l; apDung() } else { tap = l; toMau() } }, tim: tim,
    xem(t, f, giu) { xem = t || ''; const x = t && G[t]; cat = x && f ? { t, ts: tv(t), f, n: LV(f) } : null; matBang(); apDung(); nhanToa(); if (!giu) gocNhin() },
    capNhat(q) { Q = q; toMau(); apDung(); matBang() }, ve: () => { r.render(scene, cam); xepNhan(); xepN() } };
  toMau(); apDung(); gocNhin(true);
  return S;
}
