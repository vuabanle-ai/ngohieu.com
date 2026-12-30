// Sa bàn Vinhomes Grand Park (Quận 9): 71 tòa căn hộ và 3 phân khu thấp tầng trên tổng mặt bằng CĐT ghép ảnh vệ tinh.
// du-lieu.json: khu[] (phân khu căn hộ), thap[] (phân khu thấp tầng, p = các ranh), toa[] (m = mã, k = phân khu, f = số tầng hoặc 0 nếu chưa rõ, p = đường bao), nen = 4 góc ảnh nen-tmb.webp, moc = nhãn.
// lo.json: từng lô thấp tầng [mã căn, loại S|B|D|L|P, diện tích đất m², mẫu nhà, 8 số khung], dựng bằng tools/grand-park/build.py; lô nào quy-hang.json có mã thì tô màu và hiện giá.
// Đơn vị mét quanh gốc 10,84 B / 106,84 Đ; x hướng Đông, y hướng Nam.
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"OS1-12.05":{"tt":"con|check|ban","gia":5200,"dt":54,"loai":"1PN+"}}} – mã căn = mã tòa + "-" + tầng.số căn; gia tính theo triệu. Không đưa tên đại lý.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toNuoc } from '/assets/mat-nuoc.js?v=17';
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tai = (u, o) => fetch(u, o).then(r => r.json());
const [D, LM, Q] = await Promise.all([tai('du-lieu.json?v=4'), tai('lo.json?v=1'), tai('quy-hang.json', { cache: 'no-cache' }).catch(() => ({}))]);
const quy = Q.can || {}, ST = { con: ['Còn hàng', '#16a34a'], check: ['Check admin', '#eab308'], ban: ['Đã bán', '#9ca3af'] };
const gia = v => !v ? 'Liên hệ' : v >= 1000 ? (v / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ' : v + ' tr';
const KHU = Object.fromEntries([...D.khu, ...D.thap].map(k => [k.id, k])), HT = 3.2, MD = { rainbow: 28, origami: 26, beverly: 28 };
const LOAI = { S: ['Shophouse', '#8cc0ea'], B: ['Boutique villa', '#6fc0b0'], D: ['Biệt thự đơn lập', '#e98787'], L: ['Biệt thự song lập', '#c9dc8c'], P: ['Biệt thự độc bản ven sông', '#f0a469'] };
const CAN = LM.map(([ma, l, dt, mau, p]) => { const q = [0, 2, 4, 6].map(i => [p[i], p[i + 1]]), d = (a, b) => [b[0] - a[0], b[1] - a[1]]; let u = d(q[0], q[1]), v = d(q[0], q[3]); if (l === 'S' || Math.hypot(...u) < Math.hypot(...v)) [u, v] = [v, u];
  return { ma, l, dt, mau, p: q, c: [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], dai: Math.hypot(...u), rong: Math.hypot(...v), u, v, k: /^M1-|^V3-[5-9][13579]$/.test(ma) ? 'manhattan' : 'glorytt', q: quy[ma] } }), MACAN = new Map(CAN.map(c => [c.ma.replace(/[^A-Z0-9]/gi, '').toUpperCase(), c]));
{ // lô cũ chưa có mã nằm trong vùng đã có mã thì bỏ
  const gan = (x, y) => y > 335 || (x > 640 && y > 255) || CAN.some(c => c.k === 'manhattan' && Math.hypot(c.c[0] - x, c.c[1] - y) < 12);
  for (const k in D.lo) D.lo[k] = D.lo[k].filter(p => !gan((p[0] + p[4]) / 2, (p[1] + p[5]) / 2)); D.vach = D.vach.filter(p => !gan((p[0] + p[2]) / 2, (p[1] + p[3]) / 2)) }
const S = { can: null, toa: null, khu: null, d2: false, vt: false };

/* ---------- cảnh ---------- */
const view = $('#view'), cv = $('#cv'), nhe = matchMedia('(max-width:820px)').matches;
let ren; try { ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true }) } catch (e) { $('#tai').textContent = 'Máy không hỗ trợ 3D. Xem tổng mặt bằng ở phần thông tin bên dưới.'; throw e }
ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
const sc = new THREE.Scene(); sc.background = new THREE.Color('#dbe8f0'); sc.fog = new THREE.Fog('#dbe8f0', 7000, 15000);
const cam = new THREE.PerspectiveCamera(36, 1, 8, 12000), ctl = new OrbitControls(cam, cv);
Object.assign(ctl, { enableDamping: true, dampingFactor: .12, minDistance: 150, maxDistance: 5200, maxPolarAngle: 1.42, screenSpacePanning: false, zoomToCursor: true });
sc.add(new THREE.HemisphereLight('#ffffff', '#b9c4a8', 1.8));
const sun = new THREE.DirectionalLight('#fff3dd', 2); sun.position.set(-900, 1500, 900); sun.castShadow = true; sun.shadow.mapSize.set(nhe ? 2048 : 4096, nhe ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -1500, right: 1500, top: 1300, bottom: -1300, near: 200, far: 4000 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = 1.5; sc.add(sun);
const dat = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), new THREE.MeshBasicMaterial({ color: '#8b9a7c', depthWrite: false })); dat.rotation.x = -Math.PI / 2; dat.renderOrder = -60; sc.add(dat);
const aniso = ren.capabilities.getMaxAnisotropy();
const tam4 = (q, map, lop, trong) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap(p => [p[0], 0, p[1]]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: trong, depthWrite: false })); m.renderOrder = lop; return m };
// ảnh vệ tinh Esri: mức xa 15, gần 17, và 18 khi phóng gần
const VT = new THREE.Group(); sc.add(VT); let TMB;
{ const ld = new THREE.TextureLoader(); ld.setCrossOrigin('anonymous'); const r = Math.PI / 180, C = Math.cos(10.84 * r), K = 111319.49;
  const X = (a, z) => (a / 2 ** z * 360 - 180 - 106.84) * K * C, Y = (b, z) => (10.84 - Math.atan(Math.sinh(Math.PI * (1 - 2 * b / 2 ** z))) / r) * K * .9934;
  const A = (lon, z) => Math.floor((lon + 180) / 360 * 2 ** z), B = (lat, z) => Math.floor((1 - Math.asinh(Math.tan(lat * r)) / Math.PI) / 2 * 2 ** z);
  let coNet = false; const co = {}, o = (z, a, b, l) => { const k = z + '/' + b + '/' + a; if (co[k]) return; co[k] = 1; ld.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${k}`, t => { toNuoc(t, z, a, b); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; VT.add(tam4([[X(a, z), Y(b, z)], [X(a + 1, z), Y(b, z)], [X(a + 1, z), Y(b + 1, z)], [X(a, z), Y(b + 1, z)]], t, l, false)); if (z === 18) { coNet = true; ctl.dispatchEvent({ type: 'change' }) } ve() }) };
  const lop = (z, w, n, e, s, l) => { for (let a = A(w, z); a <= A(e, z); a++) for (let b = B(n, z); b <= B(s, z); b++) o(z, a, b, l) };
  lop(14, 106.80, 10.875, 106.885, 10.805, -55); lop(16, 106.826, 10.851, 106.857, 10.829, -54);
  // phóng gần: nạp thêm ô ảnh nét quanh chỗ đang xem; tổng mặt bằng mờ dần vì bản gốc chỉ rộng 2.000 điểm ảnh
  const quanh = (z, r, l) => { const lo = 106.84 + ctl.target.x / K / C, la = 10.84 - ctl.target.z / K / .9934, d = r / K; lop(z, lo - d, la + d, lo + d, la - d, l) };
  let hen = 0; ctl.addEventListener('change', () => { const d = cam.position.distanceTo(ctl.target), px = view.clientHeight * ren.getPixelRatio() * 1.47 / (2 * d * Math.tan(cam.fov * Math.PI / 360)), m = S.vt ? 0 : !coNet ? 1 : Math.max(0, Math.min(1, (2.1 - px) / .6)); nenNet(d); TMB.material.opacity = m; TMB.visible = m > 0; clearTimeout(hen); hen = setTimeout(() => { const d = cam.position.distanceTo(ctl.target); if (d < 2600) quanh(18, Math.min(750, Math.max(350, d * .6)), -53); if (d < 650) quanh(19, 280, -52) }, 180) }) }
const bd = new THREE.TextureLoader().load('nen-tmb.webp?v=2', () => ve()); bd.colorSpace = THREE.SRGBColorSpace; bd.anisotropy = aniso;
TMB = tam4(D.nen, bd, -50, true); sc.add(TMB);
// bản vẽ nét từng khu (net-*.webp) đè lên tổng mặt bằng; lô nhà thấp tầng vẽ vector nên phóng gần vẫn sắc
const NET = new THREE.Group(), LO = new THREE.Group(); sc.add(NET, LO); LO.visible = false;
D.manh.forEach((e, i) => new THREE.TextureLoader().load(e.f + '?v=1', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; NET.add(tam4(e.q, t, -49 + i * .1, true)); ve() }));
{ const net = []; for (const [k, c] of [['xanh', '#8cc0ea'], ['ngoc', '#6fc0b0'], ['do', '#e98787'], ['luc', '#c9dc8c']]) { const v = [], n = []; D.lo[k].forEach(p => { const i = v.length / 3; for (let j = 0; j < 8; j += 2) { v.push(p[j], 0, p[j + 1]); net.push(p[j], 0, p[j + 1], p[(j + 2) % 8], 0, p[(j + 3) % 8]) } n.push(i, i + 1, i + 2, i, i + 2, i + 3) }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(n); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, transparent: true, depthWrite: false })); m.renderOrder = -47; LO.add(m) }
  for (const l in LOAI) for (const tt of ['', 'con', 'check', 'ban']) { const v = [], n = []; CAN.filter(c => c.l === l && (c.q ? ST[c.q.tt] ? c.q.tt : 'check' : '') === tt).forEach(c => { const i = v.length / 3; c.p.forEach((a, j) => { const b = c.p[(j + 1) % 4]; v.push(a[0], 0, a[1]); net.push(a[0], 0, a[1], b[0], 0, b[1]) }); n.push(i, i + 1, i + 2, i, i + 2, i + 3) }); if (!n.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(n); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: tt ? ST[tt][1] : LOAI[l][1], side: THREE.DoubleSide, transparent: true, depthWrite: false })); m.renderOrder = -47; LO.add(m) }
  D.vach.forEach(p => net.push(p[0], 0, p[1], p[2], 0, p[3])); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(net, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#4d6377', transparent: true, opacity: .8, depthWrite: false })); l.renderOrder = -46; LO.add(l) }
function nenNet(d) { NET.visible = !S.vt; LO.visible = !S.vt && d < 1700; ctl.minDistance = S.vt ? 150 : 90 }
const VCH = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#c8101a', depthTest: false })); VCH.visible = false; VCH.renderOrder = 5; const NCH = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffe14d', side: THREE.DoubleSide, transparent: true, depthWrite: false })); NCH.visible = false; NCH.renderOrder = -45; sc.add(NCH, VCH);
const bong = new THREE.Mesh(new THREE.PlaneGeometry(3200, 2600), new THREE.ShadowMaterial({ opacity: .3, depthWrite: false })); bong.rotation.x = -Math.PI / 2; bong.position.set(150, .1, 0); bong.receiveShadow = true; bong.renderOrder = -40; sc.add(bong);

/* ---------- tòa ---------- */
const cua = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#7d97a6'; g.fillRect(12, 20, 62, 82); g.fillRect(88, 36, 28, 60); g.fillStyle = '#a9c0cb'; g.fillRect(12, 20, 62, 22); g.fillStyle = '#fff'; g.fillRect(41, 20, 4, 82); g.fillStyle = '#c9ced1'; g.fillRect(6, 100, 76, 8); g.fillStyle = '#e1e3e2'; g.fillRect(0, 118, 128, 10); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t })();
const tam = p => { let a = 0, x = 0, y = 0; p.forEach((q, i) => { const b = p[(i + 1) % p.length], c = q[0] * b[1] - b[0] * q[1]; a += c; x += (q[0] + b[0]) * c; y += (q[1] + b[1]) * c }); return [x / 3 / a, y / 3 / a] };
const shape = p => new THREE.Shape(p.map(q => new THREE.Vector2(q[0], -q[1])));
function khoi(p, y0, y1, mT, mB) { const s = shape(p), g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, UVGenerator: { generateTopUV: () => [0, 1, 2].map(() => new THREE.Vector2(.02, .02)), generateSideWallUV: (G, v, a, b) => { const l = Math.max(1, Math.round(Math.hypot(v[a * 3] - v[b * 3], v[a * 3 + 1] - v[b * 3 + 1]) / 4.2)), h = Math.round((y1 - y0) / HT); return [[0, 0], [l, 0], [l, h], [0, h]].map(q => new THREE.Vector2(...q)) } } }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); const m = new THREE.Mesh(g, [mT, mB]); m.castShadow = m.receiveShadow = true; return m }
const TOA = [];
for (const t of D.toa) { const c = new THREE.Color(KHU[t.k].mau), f = t.f || MD[t.k] || 28, h = f * HT + 2; t.c = tam(t.p); t.h = h;
  t.mB = new THREE.MeshLambertMaterial({ map: cua, color: c.clone().lerp(new THREE.Color('#ffffff'), .62) }); t.mT = new THREE.MeshLambertMaterial({ color: c });
  t.o = khoi(t.p, 0, h, t.mT, t.mB); t.o.userData.t = t; sc.add(t.o); TOA.push(t.o);
  const n = 5, q = []; for (const [x, y] of [[-n, -n], [n, -n], [n, n], [-n, n]]) q.push([t.c[0] + x, t.c[1] + y]); const um = khoi(q, h, h + 5, new THREE.MeshLambertMaterial({ color: '#f1efe9' }), new THREE.MeshLambertMaterial({ color: '#e4e1d8' })); um.userData.t = t; t.um = um; sc.add(um) }
/* ranh thấp tầng */
const VUNG = [];
for (const k of D.thap) { k.o = []; for (const p of k.p) { const g = new THREE.ShapeGeometry(shape(p)); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: k.mau, transparent: true, opacity: .0, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = -45; m.userData.k = k; sc.add(m); VUNG.push(m); k.o.push(m);
    const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(p.map(q => new THREE.Vector3(q[0], 1.5, q[1]))), new THREE.LineBasicMaterial({ color: k.mau })); l.visible = false; (k.l ||= []).push(l); sc.add(l) } }

/* ---------- nhãn ---------- */
const NH = [], nhan = $('#nhan');
const them = (cls, ten, x, y, z, loai, bam, mau) => { const b = document.createElement(bam ? 'button' : 'span'); if (bam) { b.type = 'button'; b.onclick = bam } b.className = cls; b.textContent = ten; if (mau) b.style.setProperty('--c', mau); nhan.append(b); const o = { b, v: new THREE.Vector3(x, y, z), loai }; NH.push(o); return o };
for (const k of D.khu) { const ds = D.toa.filter(t => t.k === k.id), x = ds.reduce((s, t) => s + t.c[0], 0) / ds.length, z = ds.reduce((s, t) => s + t.c[1], 0) / ds.length; k.c = [x, z]; k.r = Math.max(130, ...ds.map(t => Math.hypot(t.c[0] - x, t.c[1] - z) + 50)); k.h = Math.max(...ds.map(t => t.h)); them('nz', k.ten, x, k.h + 25, z, 'khu', () => chonKhu(k.id), k.mau) }
for (const k of D.thap) { k.r = 420; k.c.forEach(c => them('nz', k.ten, c[0], 6, c[1], 'khu', () => chonKhu(k.id), k.mau)) }
for (const t of D.toa) t.n = them('nt2', t.m, t.c[0], t.h + 9, t.c[1], 'toa', () => chonToa(t));
for (const [n, c] of D.moc) them(/^(Sông|Công viên)/.test(n) ? 'ni' : 'nd', n, c[0], 3, c[1], 'moc');
const v3 = new THREE.Vector3();
function datNhan() { const W = view.clientWidth, H = view.clientHeight, d = cam.position.distanceTo(ctl.target), gan = d < (nhe ? 1300 : 1500), o = [];
  for (const l of [...NH].sort((a, b) => (b.loai === 'khu') - (a.loai === 'khu') || (a.loai === 'moc') - (b.loai === 'moc'))) { const chon = l.b.classList.contains('on');
    v3.copy(l.v).project(cam); const x = (v3.x + 1) * W / 2, y = (1 - v3.y) * H / 2; let hien = v3.z < 1 && x > 0 && x < W && y > 0 && y < H && (l.loai === 'toa' ? gan || chon : true);
    if (hien) { l.w ||= l.b.offsetWidth || 60; const a = [x - l.w / 2 - 3, y - 14, x + l.w / 2 + 3, y + 14]; if (!chon && o.some(q => a[0] < q[2] && a[2] > q[0] && a[1] < q[3] && a[3] > q[1])) hien = false; else o.push(a) }
    l.b.style.visibility = hien ? '' : 'hidden'; if (hien) l.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)` } }

/* mã căn, diện tích in nằm trên từng lô, to nhỏ theo bản đồ */
const chu = document.createElement('canvas'), cg = chu.getContext('2d'); chu.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; nhan.before(chu);
function datChu() { const W = view.clientWidth, H = view.clientHeight, r = ren.getPixelRatio(); if (chu.width !== Math.round(W * r)) chu.width = Math.round(W * r); if (chu.height !== Math.round(H * r)) chu.height = Math.round(H * r); cg.setTransform(1, 0, 0, 1, 0, 0); cg.clearRect(0, 0, chu.width, chu.height); window.Nhay?.moi(chu); if (S.vt || !LO.visible) return;
  const cx = (x, z) => { v3.set(x, .2, z).project(cam); return [(v3.x + 1) * W / 2 * r, (1 - v3.y) * H / 2 * r, v3.z] }; cg.textAlign = 'center'; cg.textBaseline = 'middle';
  for (const c of CAN) { const o = cx(...c.c); if (o[2] > 1 || o[0] < -60 || o[1] < -60 || o[0] > chu.width + 60 || o[1] > chu.height + 60) continue;
    const a = cx(c.c[0] + c.u[0] / c.dai, c.c[1] + c.u[1] / c.dai), b = cx(c.c[0] + c.v[0] / c.rong, c.c[1] + c.v[1] / c.rong); let A = [a[0] - o[0], a[1] - o[1]], B = [b[0] - o[0], b[1] - o[1]];
    const co = Math.min(c.dai * .9 / (c.ma.length * .64), c.rong * (c.q ? .26 : .34), 3.4), cao = co * Math.min(Math.hypot(...A), Math.hypot(...B)); if (cao < 3.8 * r) continue;
    if (A[0] < -Math.abs(A[1]) * .2 || (Math.abs(A[0]) <= Math.abs(A[1]) * .2 && A[1] > 0)) A = [-A[0], -A[1]]; if (A[0] * B[1] - A[1] * B[0] < 0) B = [-B[0], -B[1]];
    const f = co / 20; cg.setTransform(A[0] * f, A[1] * f, B[0] * f, B[1] * f, o[0], o[1]); cg.fillStyle = c.q && c.q.tt !== 'check' && c !== S.can ? '#fff' : '#16202c'; cg.font = '800 20px "Be Vietnam Pro",system-ui,sans-serif'; const g3 = c.q && c.q.tt !== 'ban'; cg.fillText(c.ma, 0, g3 ? -20 : -11); cg.font = '600 17px "Be Vietnam Pro",system-ui,sans-serif'; cg.fillText(c.dt + ' m²', 0, g3 ? 1 : 12); if (g3) { cg.fillText(gia(c.q.gia), 0, 21); if (c !== S.can) { const rw = c.ma.length * 13 + 14; window.Nhay?.o(chu, cg, -rw / 2, -32, rw, 24, c.q.tt, c.ma, 20) } } } }

/* ---------- máy quay ---------- */
let can = true, bay = null; function ve() { can = true }
function co() { const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); ve() }
new ResizeObserver(co).observe(view); co();
const HUONG = new THREE.Vector3(-.25, .85, .95).normalize();
function toi(x, z, r, nhanh) { const a = Math.min(1, cam.aspect), d = Math.min(5000, r / Math.tan(cam.fov * Math.PI / 360) / a * (S.d2 ? 1.02 : .92)); let h = S.d2 ? new THREE.Vector3(0, 1, .0001) : cam.position.clone().sub(ctl.target).normalize(); if (!S.d2 && (h.y > .98 || nhanh === 'dau')) h = HUONG.clone();
  const t1 = new THREE.Vector3(x, 0, z), p1 = t1.clone().addScaledVector(h, d); if (nhanh || matchMedia('(prefers-reduced-motion:reduce)').matches) { ctl.target.copy(t1); cam.position.copy(p1); ctl.update(); ve(); ctl.dispatchEvent({ type: 'change' }); return }
  bay = { t0: ctl.target.clone(), p0: cam.position.clone(), t1, p1, s: performance.now() } }
const toanCanh = n => toi(150, 10, cam.aspect < 1 ? 1080 : 830, n);
ctl.addEventListener('change', ve); ctl.addEventListener('start', () => bay = null);
function lap() { requestAnimationFrame(lap); if (document.hidden) return; if (bay) { const k = Math.min(1, (performance.now() - bay.s) / 700), e = 1 - (1 - k) ** 3; ctl.target.lerpVectors(bay.t0, bay.t1, e); cam.position.lerpVectors(bay.p0, bay.p1, e); if (k === 1) bay = null; can = true } ctl.update(); if (can) { can = false; ren.render(sc, cam); datNhan(); datChu() } }

/* ---------- chọn ---------- */
const card = $('#card'), dong = () => { card.style.display = 'none'; S.can = null; VCH.visible = NCH.visible = false; if (S.toa) { S.toa.mT.color.copy(S.toa.c1); S.toa.mB.color.copy(S.toa.c2); S.toa.n.b.classList.remove('on') } S.toa = null; veToa(); ve() };
const the = (ten, phu, hang, them = '') => { card.innerHTML = `<div class="hd"><div><h2>${esc(ten)}</h2><div>${esc(phu)}</div></div><button class="x" type="button" aria-label="Đóng">×</button></div><div class="bd"><dl>${hang.filter(h => h[1]).map(h => `<dt>${esc(h[0])}</dt><dd>${esc(h[1])}</dd>`).join('')}</dl>${them}<a class="tv" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi quỹ căn qua Zalo</a></div>`; card.style.display = 'block'; card.querySelector('.x').onclick = dong };
function chonCan(c, bayToi) { dong(); S.can = c; S.khu = c.k; const v = c.p.flatMap(p => [p[0], .6, p[1]]); VCH.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); NCH.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); NCH.geometry.setIndex([0, 1, 2, 0, 2, 3]); VCH.geometry.computeBoundingSphere(); NCH.geometry.computeBoundingSphere(); VCH.visible = NCH.visible = true;
  the('Căn ' + c.ma, LOAI[c.l][0] + ' · ' + KHU[c.k].ten, [['Mã căn', c.ma], ['Diện tích đất', c.dt + ' m²'], ['Loại hình', LOAI[c.l][0]], ['Mẫu nhà', c.mau], ['Phân khu', KHU[c.k].ten], ['Tình trạng', c.q ? (ST[c.q.tt] || ST.check)[0] : 'Hàng chuyển nhượng, chưa có trong bảng hàng'], ['Giá', c.q && c.q.tt !== 'ban' ? gia(c.q.gia) : '']]); if (bayToi) toi(c.c[0], c.c[1], 60); ve() }
const dat0 = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), loTai = () => { if (!LO.visible || !ray.ray.intersectPlane(dat0, v3)) return null; const x = v3.x, y = v3.z; return CAN.find(c => Math.hypot(c.c[0] - x, c.c[1] - y) < 26 && c.p.reduce((t, a, i) => { const b = c.p[(i + 3) % 4]; return (a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] ? !t : t }, false)) || null };
const canToa = m => Object.entries(quy).filter(([c]) => c.startsWith(m + '-'));
const bangCan = m => { const r = canToa(m); return r.length ? `<table class="tbl" style="margin-top:12px"><tbody>${r.map(([c, q]) => `<tr><td><b>${esc(c)}</b><br>${esc([q.loai, q.dt && q.dt + ' m²'].filter(Boolean).join(', '))}</td><td>${esc((ST[q.tt] || ST.check)[0])}<br>${q.tt === 'ban' ? '' : esc(gia(q.gia))}</td></tr>`).join('')}</tbody></table>` : '' };
function chonToa(t, dung) { if (S.toa) dong(); const k = KHU[t.k]; S.toa = t; t.c1 = t.mT.color.clone(); t.c2 = t.mB.color.clone(); t.mT.color.set('#e31b23'); t.mB.color.set('#ff9a94'); t.n.b.classList.add('on'); if (S.khu !== t.k) { S.khu = t.k; veCao() } the(t.ten, k.ten, [['Số tầng', t.f ? t.f + ' tầng' : k.tang + ' (cả phân khu)'], ['Diện tích căn', k.dt], ['Giá tham khảo', k.gia], ['Bàn giao', k.bg], ['Tình trạng', k.tt]], bangCan(t.m)); veToa(); if (!dung) toi(t.c[0], t.c[1], 290); ve() }
function chonKhu(id) { const k = KHU[id], thap = !!k.p; dong(); S.khu = id; D.thap.forEach(x => (x.o.forEach(m => m.material.opacity = x.id === id ? .16 : 0), x.l.forEach(l => l.visible = x.id === id))); the_tab(thap ? 'thap' : 'cao'); thap ? veThap() : veCao();
  if (thap) { const q = k.p.flat(), x = q.map(p => p[0]), y = q.map(p => p[1]), m = a => (Math.min(...a) + Math.max(...a)) / 2; toi(m(x), m(y), Math.max(Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)) * .55); the(k.ten, 'Phân khu thấp tầng', [['Loại hình', k.loai], ['Kiến trúc', k.kt], ['Diện tích', k.dt]]) } else toi(k.c[0], k.c[1], k.r); ve() }
const ray = new THREE.Raycaster(); let xuong = null;
cv.addEventListener('pointerdown', e => xuong = [e.clientX, e.clientY]);
cv.addEventListener('pointerup', e => { if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 7) return; const r = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const a = ray.intersectObjects(TOA)[0]; if (a) return chonToa(a.object.userData.t, true); const lo = loTai(); if (lo) return chonCan(lo); if (LO.visible && cam.position.distanceTo(ctl.target) < 900) return dong(); const b = ray.intersectObjects(VUNG)[0]; b ? chonKhu(b.object.userData.k.id) : dong() });

/* ---------- bảng bên ---------- */
const pC = $('#pCao'), pT = $('#pThap');
function the_tab(t) { document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t)); pC.hidden = t !== 'cao'; pT.hidden = t !== 'thap' }
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => the_tab(b.dataset.t));
function veCao() { const k = KHU[S.khu]; if (!k || k.p) { pC.innerHTML = D.khu.map(k => `<button type="button" class="khu" data-k="${k.id}" style="--c:${k.mau}"><b><i></i>${esc(k.ten)}<em>${esc(k.gia)}</em></b><small>${esc(k.toa)}</small></button>`).join('') + '<p class="mo" style="padding:0 12px 12px">Giá rao bán lại tham khảo, tháng 10–12/2026.</p>'; pC.querySelectorAll('[data-k]').forEach(b => b.onclick = () => chonKhu(b.dataset.k)); return }
  pC.innerHTML = `<div id="ct"><button type="button" class="bt" id="lui">← Tất cả phân khu</button><h2>${esc(k.ten)}</h2><p>${esc(k.mo)}</p><dl>${[['Quy mô', k.toa], ['Chiều cao', k.tang], ['Diện tích căn', k.dt], ['Giá tham khảo', k.gia], ['Bàn giao', k.bg], ['Tình trạng', k.tt]].filter(h => h[1]).map(h => `<dt>${h[0]}</dt><dd>${esc(h[1])}</dd>`).join('')}</dl><div class="luoi">${D.toa.filter(t => t.k === k.id).sort((a, b) => a.m.localeCompare(b.m, 'vi', { numeric: true })).map(t => `<button type="button" data-m="${t.m}" aria-pressed="false">${esc(t.m.split(' ').pop())}</button>`).join('')}</div><p class="mo">Chọn tòa để xem vị trí trên sa bàn. Giá rao bán lại tham khảo, tháng 10–12/2026.</p></div>`;
  $('#lui').onclick = () => { S.khu = null; dong(); veCao(); toanCanh() }; pC.querySelectorAll('[data-m]').forEach(b => b.onclick = () => chonToa(D.toa.find(t => t.m === b.dataset.m))); pC.scrollTop = 0; veToa() }
function veToa() { pC.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', !!S.toa && S.toa.m === b.dataset.m)) }
function veThap() { pT.innerHTML = D.thap.map(k => `<button type="button" class="khu" data-k="${k.id}" style="--c:${k.mau}"><b><i></i>${esc(k.ten)}</b><small>${esc([k.loai, k.dt, 'kiến trúc ' + k.kt].filter(Boolean).join(' · '))}</small><small>${esc(k.mo)}</small></button>`).join('') + '<p class="mo" style="padding:0 12px 12px">Các căn thấp tầng đang giao dịch chủ yếu là hàng chuyển nhượng.</p>'; pT.querySelectorAll('[data-k]').forEach(b => b.onclick = () => chonKhu(b.dataset.k)) }
$('#bgia').innerHTML = `<table class="tbl"><thead><tr><th>Phân khu</th><th>Giá rao</th></tr></thead><tbody>${D.khu.map(k => `<tr><td>${esc(k.ten)}</td><td>${esc(k.gia)}</td></tr>`).join('')}</tbody></table>`;
veCao(); veThap();

/* ---------- nút ---------- */
document.querySelectorAll('#che [data-m]').forEach(b => b.onclick = () => { S.d2 = b.dataset.m === '2d'; document.querySelectorAll('#che [data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); ctl.enableRotate = !S.d2; ctl.screenSpacePanning = S.d2; ctl.mouseButtons.LEFT = S.d2 ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; ctl.touches.ONE = S.d2 ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; D.toa.forEach(t => { const k = S.d2 ? .02 : 1; t.o.scale.y = k; t.um.visible = !S.d2; t.n.v.y = S.d2 ? 4 : t.h + 9 }); NH.filter(n => n.loai === 'khu').forEach(n => { n.y0 ??= n.v.y; n.v.y = S.d2 ? 4 : n.y0 }); ren.shadowMap.needsUpdate = true;
  const d = cam.position.distanceTo(ctl.target), h = S.d2 ? new THREE.Vector3(0, 1, .0001) : HUONG; bay = { t0: ctl.target.clone(), p0: cam.position.clone(), t1: ctl.target.clone(), p1: ctl.target.clone().addScaledVector(h, d), s: performance.now() }; ve() });
$('#vt').onclick = () => { S.vt = !S.vt; $('#vt').setAttribute('aria-pressed', S.vt); ctl.dispatchEvent({ type: 'change' }); ve() };
const zoom = k => { const d = cam.position.clone().sub(ctl.target); d.setLength(Math.max(ctl.minDistance, Math.min(ctl.maxDistance, d.length() * k))); bay = { t0: ctl.target.clone(), p0: cam.position.clone(), t1: ctl.target.clone(), p1: ctl.target.clone().add(d), s: performance.now() } };
$('#zin').onclick = () => zoom(.65); $('#zout').onclick = () => zoom(1.5); $('#zfit').onclick = () => { dong(); toanCanh() };
$('#q').addEventListener('input', e => { const s = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^TOA/, ''); if (s.length < 2) return; const ma = t => t.m.toUpperCase().replace(/[^A-Z0-9]/g, ''), r = D.toa.find(t => ma(t) === s); if (r && r !== S.toa) { the_tab('cao'); chonToa(r) } });
// gợi ý mã căn, tòa, phân khu
const toiCan = c => { the_tab('thap'); chonCan(c, true); scrollTo({ top: 0 }) }, maCan = v => MACAN.get(v.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^CAN/, '')) || MACAN.get(v.toUpperCase().replace(/^(.*[^A-Z0-9])(\d)$/, '$10$2').replace(/[^A-Z0-9]/g, ''));
if (window.TTM) { const kho = TTM.tao([...D.khu, ...D.thap].map(k => ({ ten: k.ten, phu: 'Phân khu', go: () => chonKhu(k.id) })).concat(D.toa.map(t => ({ ten: t.ten, phu: KHU[t.k].ten, go: () => { the_tab('cao'); chonToa(t) } }))), x => [[x.ten, 6], [x.phu, 1]]);
  TTM.goiY($('#q'), { chon: x => { $('#q').blur(); x.go() }, lay: v => { const u = v.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^CAN/, ''), dung = maCan(v), ds = u.length < 2 ? [] : CAN.filter(c => c === dung || c.ma.toUpperCase().replace(/[^A-Z0-9]/g, '').startsWith(u)).sort((a, b) => (b === dung) - (a === dung) || a.ma.localeCompare(b.ma, 'vi', { numeric: true })).slice(0, 12).map(c => ({ ten: c.ma, phu: LOAI[c.l][0] + ' · ' + c.dt + ' m² · ' + KHU[c.k].ten, go: () => toiCan(c) })); return ds.length ? { ds, kieu: 'dung' } : (q => ({ ds: q.ds.slice(0, 8), kieu: q.kieu }))(kho.tim(v)) } }) }
$('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { const lo = maCan(e.target.value); if (lo) { e.target.blur(); toiCan(lo); return } const s = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''), k = [...D.khu, ...D.thap].find(k => k.ten.toUpperCase().replace(/[^A-Z0-9]/g, '').includes(s)); if (s.length > 2 && k) chonKhu(k.id); e.target.blur() } });
addEventListener('keydown', e => { if (e.key === 'Escape') { $('#phong').hidden = true; dong() } });
const ph = $('#phong'); $('#tmb').onclick = () => { ph.querySelector('.hinh').innerHTML = '<img src="mat-bang-net.webp?v=1" alt="Tổng mặt bằng Vinhomes Grand Park">'; ph.hidden = false }; ph.querySelector('button').onclick = () => ph.hidden = true;
ren.shadowMap.needsUpdate = true; toanCanh('dau'); lap(); $('#tai').remove();
document.fonts?.ready.then(() => { NH.forEach(n => n.w = 0); ve() });
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.ba(cv, cam, () => S.can ? [S.can.p.map(([x, z]) => [x, .3, z])] : S.toa ? [S.toa.o] : null);
