// Sa bàn 3D toàn dự án Eco Retreat trên ảnh vệ tinh Esri: lô Rừng Hồng, Retreat Forest có mã từng căn, các phân khu khác là điểm bấm. vt.json, nền, ảnh mặt tiền dựng bằng tools/eco-retreat/.
// Cả 304 căn gộp thành 3 khối (nền lô, tường, mái) nên nhẹ máy; bấm lô tra theo số thứ tự tam giác. Chỉ vẽ khi góc nhìn hoặc màu đổi.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm';
import { toNuoc } from '/assets/mat-nuoc.js?v=22';
const RAD = Math.PI / 180, RR = 20037508.342789244;
const O = { tt: [0, 1, 2, 3], v: [4, 5, 6, 7], bp: [8, 9], sl: [10, 11], dn: [12], dl: [13, 14], vrs: [16, 17, 18], vds: [17, 22, 16], dls: [19, 20, 21, 23], vrd: [20, 19], vdd: [23, 20], dld: [21, 19], rq: [16, 19], msh: [13, 14, 1, 2], mth: [5, 6, 7, 4], msd: [12, 8], mss: [10, 11, 9], mpd: [20, 19, 23], mps: [16, 17, 18, 22], rix: [16, 19, 17, 20, 22, 21, 23], pdl: [13, 14, 0, 1], pd6: [14, 13, 2, 3], pvu: [4, 5, 6, 7], pbd: [12, 8], pbs: [10, 11, 9], hx: [4, 5, 0, 6, 7, 1], hh: [5, 6, 2, 7, 4, 3], ht: [6, 7, 1, 4, 5, 0] }, HONG = 15, HANG = 3, CAO = { dl: 14.4, pdl: 14.4, pd6: 14.4, msh: 14.4, mpd: 9.6, mps: 9.6, hx: 11.6, hh: 11.6, ht: 11.6 }, MAI = 2.6;
const RF = l => l.k === 'rf' || l.k === 'ri', HR = l => l.l === 'hx' || l.l === 'hh' || l.l === 'ht';   // Home Retreat: khối nhà minh hoạ, mặt tiền mượn mẫu nhà phố
const giua = (a, b, k = .5) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

function vanNgoi(r) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, i * 16, 64, 3); x.fillStyle = 'rgba(0,0,0,.09)'; for (let j = 0; j < 4; j++) x.fillRect(j * 16 + (i % 2) * 8, i * 16, 2, 16) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}

// o: { mau(ma) -> { mai, nen }, nhan(ma) -> [dòng 1, dòng 2], gia(ma) -> bool, onLo(ma) }
export function taoCanh(box, K, o) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, TAM = K.tam, KM = 1 / Math.cos(K.lat * RAD);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const nhanC = document.createElement('canvas'); nhanC.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2'; box.appendChild(nhanC);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, W() / H(), 4, 16000);
  scene.fog = new THREE.Fog(0xcfe0ea, 4200, 11000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa8a08c, 2)); const sun = new THREE.DirectionalLight(0xfff0d6, 2.1); sun.position.set(260, 380, 180); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .47; ctl.minDistance = 30; ctl.maxDistance = 5200; ctl.zoomToCursor = true;
  let ve = true, phang = false; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const bas = x => new THREE.MeshBasicMaterial({ toneMapped: false, ...x }), lam = x => new THREE.MeshLambertMaterial(x), aniso = r.capabilities.getMaxAnisotropy();
  const tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous');
  // Ảnh nền, mặt tiền: giải mã xong, vẽ ra canvas và soi thử rồi mới đưa lên GPU; hỏng thì tải lại, vẫn hỏng thì giữ bản nhỏ.
  // (28/12/2026: iPad Safari có lúc đưa ảnh lớn lên GPU ra trong suốt, lớp mặt bằng tổng thể biến mất.) Ảnh lớn tải lần lượt từng tấm.
  const napAnh = (u, lan = 0) => new Promise(ok => { const im = new Image(), lai = () => lan < 2 ? setTimeout(() => napAnh(u, lan + 1).then(ok), 900 * (lan + 1)) : ok(null);
    im.onload = async () => { try { await im.decode() } catch (e) { } const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); let co = false;
      if (g && w && h) { g.drawImage(im, 0, 0); try { const d = g.getImageData(0, h >> 1, w, 1).data; for (let i = 3; i < d.length && !co; i += 16) co = d[i] > 0 } catch (e) { co = true } }
      co ? ok(c) : lai() };
    im.onerror = lai; im.src = u + (lan ? (u.includes('?') ? '&' : '?') + 'l=' + lan : '') });
  let xep = Promise.resolve();
  const anh = (u, nho) => { const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; const gan = c => { if (!c) return; if (t.image && (t.image.width !== c.width || t.image.height !== c.height)) t.dispose();   // đổi cỡ ảnh phải bỏ vùng nhớ cũ trên GPU (texStorage cố định cỡ)
      t.image = c; t.needsUpdate = true; can() };
    (nho ? napAnh(nho).then(gan) : Promise.resolve()).then(() => xep = xep.then(() => napAnh(u)).then(gan)); return t };

  // ---- ảnh vệ tinh ----
  const dat = new THREE.Mesh(new THREE.CircleGeometry(12000, 48), bas({ color: 0x71805f, depthWrite: false })); dat.rotation.x = -Math.PI / 2; dat.position.y = -14; dat.renderOrder = -20; scene.add(dat);   // vẽ TRƯỚC ô vệ tinh: ô vệ tinh không ghi chiều sâu, nền vẽ sau sẽ đè mất ảnh vệ tinh
  const GIUA = [-1050, 330];   // giữa dự án (mét quanh tâm Rừng Hồng)
  const oVe = (z, ban, y, lop, g = [0, 0]) => { const T = 2 * RR / 2 ** z, i0 = Math.floor((TAM[0] + g[0] * KM + RR) / T), j0 = Math.floor((RR - TAM[1] + g[1] * KM) / T), k = T / KM;
    for (let i = i0 - ban; i <= i0 + ban; i++) for (let j = j0 - ban; j <= j0 + ban; j++) {
      const cx = ((i + .5) * T - RR - TAM[0]) / KM, cz = (TAM[1] - (RR - (j + .5) * T)) / KM; if (Math.hypot(cx - g[0], cz - g[1]) > (ban + .75) * k) continue;
      tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`, t => { toNuoc(t, z, i, j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(k + .3, k + .3), bas({ map: t, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.renderOrder = lop; scene.add(m); can() }, undefined, () => { }) } };
  oVe(14, 3, -7, -10, GIUA); oVe(16, 4, -3, -9, GIUA); if (innerWidth >= 700) oVe(17, 2, -1.5, -8);

  // ---- mặt bằng Rừng Hồng của chủ đầu tư, đặt đúng khu đất ----
  // góc ảnh theo thứ tự [trên trái, trên phải, dưới phải, dưới trái]
  const lop = (u, [a, b, c, d], y, thu, nho) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([d, c, b, a].flatMap(p => [p[0], y, p[1]]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 2, 1, 0, 3, 2]);
    const m = new THREE.Mesh(g, bas({ map: anh(u, nho), transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = thu; scene.add(m); return m };
  lop('nen-tong-nho.webp?v=1', K.nenTong, -.9, -7);   // nền tổng thể vốn mờ, bản 1.500 px là đủ
  lop('nen-rf.webp?v=1', K.nenRF, -.6, -6, 'nen-rf-nho.webp?v=1');
  lop('nen-tmb.webp?v=1', K.nen, 0, -5, 'nen-tmb-nho.webp?v=1');

  // ---- các căn có mã ----
  const nen = { p: [], c: [], lo: [] }, tg = { p: [], uv: [] }, mai = { p: [], uv: [], c: [], lo: [] }, L = new Map(), dem = {};
  K.lo.forEach((l, i) => {
    const x = { l, i, c0: nen.p.length / 3, m0: mai.p.length / 3 }; L.set(l.m, x);
    const P = l.p.map(([a, b]) => new THREE.Vector2(a, b)); for (const t of THREE.ShapeUtils.triangulateShape(P, [])) { for (const k of t) nen.p.push(P[k].x, .15, P[k].y); nen.lo.push(l.m) } x.c1 = nen.p.length / 3;
    const [A, B, C, D] = l.n, MAI = RF(l) ? 2.2 : 2.6, hd = (CAO[l.l] || (RF(l) ? 9.4 : 12.5)) - MAI, nh = O[l.l], tt = nh[(dem[l.l] = (dem[l.l] || 0) + 1) % nh.length], tam = [(A[0] + B[0] + C[0] + D[0]) / 4, (A[1] + B[1] + C[1] + D[1]) / 4];
    const tuong = (a, b, t, bot = 0) => { if ((b[0] - a[0]) * (a[1] - tam[1]) - (b[1] - a[1]) * (a[0] - tam[0]) > 0) [a, b] = [b, a];
      const u0 = (t % 8 + .012) / 8, u1 = (t % 8 + .988) / 8, v1 = 1 - (t >> 3) / HANG - .004, v0 = v1 - 1 / HANG + .008;
      for (const [q, y, u, v] of [[a, 0, u0, v0], [b, 0, u1, v0], [b, hd, u1, v1], [a, 0, u0, v0], [b, hd, u1, v1], [a, hd, u0, v1]]) { tg.p.push(q[0], y, q[1]); tg.uv.push(u, v) } };
    tuong(A, B, tt); tuong(C, D, tt); for (const [a, b] of [[B, C], [D, A]]) { const g = giua(a, b); tuong(a, g, HONG); tuong(g, b, HONG) }
    // mái ngói hai dốc, nóc song song mặt tiền
    const ra = (p, k) => [tam[0] + (p[0] - tam[0]) * k, tam[1] + (p[1] - tam[1]) * k], [a, b, c, d] = [A, B, C, D].map(p => ra(p, 1.045)), e = giua(a, d), f = giua(b, c), y0 = hd - .1, y1 = hd + MAI, w = Math.hypot(a[0] - b[0], a[1] - b[1]) / 3, s = Math.hypot(a[0] - e[0], a[1] - e[1]) / 3;
    const day = (q, y, u, v) => { mai.p.push(q[0], y, q[1]); mai.uv.push(u, v) };
    for (const [g1, g2, n1, n2] of [[a, b, e, f], [c, d, f, e]]) { day(g1, y0, 0, 0); day(g2, y0, w, 0); day(n2, y1, w, s); day(g1, y0, 0, 0); day(n2, y1, w, s); day(n1, y1, 0, s); mai.lo.push(l.m, l.m) }
    x.md = mai.p.length / 3; for (const [g1, g2, n1] of [[b, c, f], [d, a, e]]) { day(g1, y0, 0, 0); day(g2, y0, 0, 0); day(n1, y1, 0, 0); mai.lo.push(l.m) } x.m1 = mai.p.length / 3;
    x.d = new THREE.Vector3(tam[0], hd + MAI + 1, tam[1]); x.mai = MAI; x.dai = [giua(A, B), giua(C, D)]; x.rong = Math.hypot(A[0] - B[0], A[1] - B[1]);
  });
  const khoi = (g, mat) => { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); if (g.uv) G.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2)); if (g.c) G.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.p.length), 3)); G.computeVertexNormals(); const m = new THREE.Mesh(G, mat); scene.add(m); return m };
  const mLo = khoi(nen, bas({ vertexColors: true, transparent: true, opacity: .62, depthWrite: false, side: THREE.DoubleSide })); mLo.renderOrder = -4;
  const atlas = anh('mat-tien.webp?v=2'); const mTg = khoi(tg, lam({ map: atlas, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: atlas, emissiveIntensity: .22 }));
  const mMai = khoi(mai, lam({ map: vanNgoi(r), vertexColors: true, side: THREE.DoubleSide }));
  const vienP = K.lo.flatMap(l => l.p.flatMap((a, i) => { const b = l.p[(i + 1) % l.p.length]; return [a[0], .3, a[1], b[0], .3, b[1]] })), gV = new THREE.BufferGeometry(); gV.setAttribute('position', new THREE.Float32BufferAttribute(vienP, 3)); scene.add(new THREE.LineSegments(gV, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 })));

  // ---- cây hoa trước nhà (minh họa) ----
  const cay = []; let sd = 7; const ng = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  K.lo.forEach((l, i) => { if ((l.l === 'v' || l.l === 'pvu' || l.l === 'mth' || RF(l)) && i % 2 || HR(l) && i % 3) return; const [A, B, C, D] = l.n, a = giua(A, B), b = giua(C, D), n = Math.hypot(a[0] - b[0], a[1] - b[1]), k = l.l === 'v' ? 4 : RF(l) ? 3.2 : 5.2; cay.push([a[0] + (a[0] - b[0]) / n * k, a[1] + (a[1] - b[1]) / n * k, RF(l)]) });
  const gC = new THREE.IcosahedronGeometry(1, 2), pc = gC.attributes.position; for (let i = 0; i < pc.count; i++) { const k = 1 + .16 * Math.sin(pc.getX(i) * 9 + pc.getY(i) * 7 + pc.getZ(i) * 11); pc.setXYZ(i, pc.getX(i) * k, pc.getY(i) * k * .85, pc.getZ(i) * k) } gC.computeVertexNormals();
  const tan = new THREE.InstancedMesh(gC, lam({ flatShading: false }), cay.length), than = new THREE.InstancedMesh(new THREE.CylinderGeometry(.14, .2, 1, 5), lam({ color: 0x7a6248 }), cay.length), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), HOA = ['#e58aa8', '#d96a92', '#f0c445', '#6f9f48', '#86b257', '#eda3b8'], LA = ['#5f9440', '#6fa64a', '#7fb356', '#4f8a3d', '#a78bd0', '#e2b33c', '#86b257'];
  cay.forEach(([x, z, rf], i) => { const s = 1.5 + ng() * .7, h = 3 + ng(); tan.setMatrixAt(i, M4.compose(new THREE.Vector3(x, h + s * .55, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ng() * 6), new THREE.Vector3(s, s, s))); tan.setColorAt(i, new THREE.Color((rf ? LA : HOA)[ng() * (rf ? LA : HOA).length | 0])); than.setMatrixAt(i, M4.compose(new THREE.Vector3(x, h / 2, z), q.identity(), new THREE.Vector3(1, h, 1))) }); scene.add(tan, than);

  // ---- tháp Forest Onsen và tòa căn hộ phía nam: khối kính trong, số tầng minh họa ----
  const thap = new THREE.Group(), tT = anh('mat-tien-thap.webp?v=1'); tT.wrapS = tT.wrapT = THREE.RepeatWrapping; scene.add(thap);
  for (const t of K.thap) { const h = t.n * 3.3, p = [], uv = [], V = []; t.p.forEach((a, i) => { const b = t.p[(i + 1) % 4], c = t.p[(i + 3) % 4], g = 4, la = Math.hypot(a[0] - c[0], a[1] - c[1]), lb = Math.hypot(a[0] - b[0], a[1] - b[1]); V.push(giua(a, c, g / la), giua(a, b, g / lb)) });
    let s = 0; V.forEach((a, i) => { const b = V[(i + 1) % V.length], d = Math.hypot(a[0] - b[0], a[1] - b[1]), u0 = s / 36, u1 = (s + d) / 36, v = h / 23; s += d; p.push(a[0], 0, a[1], b[0], 0, b[1], b[0], h, b[1], a[0], 0, a[1], b[0], h, b[1], a[0], h, a[1]); uv.push(u0, 0, u1, 0, u1, v, u0, 0, u1, v, u0, v) });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, bas({ map: tT, transparent: true, opacity: t.k === 'x' ? .4 : .74, side: THREE.DoubleSide, depthWrite: false })); m.renderOrder = 6;
    const nap = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(V.map(a => new THREE.Vector2(a[0], -a[1])))), bas({ color: 0x9fb8a0, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide })); nap.rotation.x = -Math.PI / 2; nap.position.y = h; nap.renderOrder = 6;
    const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute(V.flatMap((a, i) => { const b = V[(i + 1) % V.length]; return [a[0], 0, a[1], a[0], h, a[1], a[0], h, a[1], b[0], h, b[1]] }), 3));
    const vi = new THREE.LineSegments(vg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .65 })); vi.renderOrder = 7; thap.add(m, nap, vi) }

  // ---- màu ----
  let chonMa = null; const mu = new THREE.Color(), SANG = new THREE.Color(0xe31b23), TRANG = new THREE.Color(0xece9e2);
  const toMau = () => { const cn = mLo.geometry.attributes.color, cm = mMai.geometry.attributes.color;
    for (const [ma, x] of L) { const m = o.mau(ma), on = ma === chonMa; mu.set(on ? SANG : m.nen); for (let i = x.c0; i < x.c1; i++) cn.setXYZ(i, mu.r, mu.g, mu.b); mu.set(on ? SANG : m.mai); for (let i = x.m0; i < x.md; i++) cm.setXYZ(i, mu.r, mu.g, mu.b); for (let i = x.md; i < x.m1; i++) cm.setXYZ(i, TRANG.r, TRANG.g, TRANG.b) }
    cn.needsUpdate = cm.needsUpdate = true; can() };
  window.SangCan?.ba(r.domElement, cam, () => { const x = chonMa && L.get(chonMa); if (!x) return null; const h = phang ? .2 : x.d.y - 1, MAI = x.mai; return [x.l.p.map(([a, b]) => [a, .2, b]).concat(phang ? [] : x.l.n.map(([a, b]) => [a, h - MAI, b]), phang ? [] : x.dai.map(([a, b]) => [a, h - MAI, b]), phang ? [] : [giua(x.l.n[0], x.l.n[3]), giua(x.l.n[1], x.l.n[2])].map(([a, b]) => [a, h, b]))] });

  // ---- góc nhìn ----
  let ban = 0; const bay = (toi, tu, nhanh) => { const so = ++ban; if (nhanh) { ctl.target.copy(toi); cam.position.copy(tu); ctl.update(); return can() }
    const a0 = ctl.target.clone(), b0 = cam.position.clone(), t0 = performance.now(), buoc = () => { if (so !== ban) return; const k = Math.min(1, (performance.now() - t0) / 800), e = k * k * (3 - 2 * k); ctl.target.lerpVectors(a0, toi, e); cam.position.lerpVectors(b0, tu, e); ctl.update(); can(); if (k < 1) requestAnimationFrame(buoc) }; buoc() };
  r.domElement.addEventListener('pointerdown', () => { ban++ });
  // khung nhìn: dải dài nằm ngang màn hình (điện thoại đứng thì nằm dọc). Rừng Hồng nhìn từ phía đông sang hồ, cả dự án nhìn từ phía nam lên sông
  const khung = (x0, z0, x1, z1, nhanh) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, tv = Math.tan(cam.fov * RAD / 2), asp = W() / H(), dung = asp < .85, dongTay = x1 - x0 > (z1 - z0) * 1.15, tuNam = dongTay !== dung;
    const ngang = tuNam ? x1 - x0 : z1 - z0, cao = tuNam ? z1 - z0 : x1 - x0;
    if (phang) { const D = Math.max(ngang / 2 / (tv * asp), cao / 2 / tv) * 1.12 + 6; return bay(new THREE.Vector3(cx, 0, cz), new THREE.Vector3(cx + (tuNam ? 0 : D * .002), D, cz + (tuNam ? D * .002 : 0)), nhanh) }
    const D = Math.max(ngang / 2 / (tv * asp) * (dung ? 1.18 : 1.02), cao * .42 / tv, 90) + (dung ? 0 : cao * .12), g = (tuNam ? 82 : 14) * RAD, e = (dung ? 50 : 36) * RAD;
    bay(new THREE.Vector3(cx, 0, cz), new THREE.Vector3(cx + D * Math.cos(e) * Math.cos(g), D * Math.sin(e), cz + D * Math.cos(e) * Math.sin(g)), nhanh) };
  const nhin = (ds, nhanh) => { if (!ds) { const b = K.khu.reduce((a, k) => [Math.min(a[0], k.c[0] - k.r * .35), Math.min(a[1], k.c[1] - k.r * .35), Math.max(a[2], k.c[0] + k.r * .35), Math.max(a[3], k.c[1] + k.r * .35)], [1e9, 1e9, -1e9, -1e9]); if (W() / H() >= .85) b[0] -= (b[2] - b[0]) * .11; /* màn ngang: chừa chỗ cho cột phân khu bên trái */ return khung(...b, nhanh) }
    const P = ds.map(m => L.get(m)).filter(Boolean).flatMap(x => x.l.p); if (!P.length) return; const xs = P.map(p => p[0]), zs = P.map(p => p[1]); khung(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), nhanh) };
  const nhinKhu = (id, nhanh) => { const k = K.khu.find(q => q.id === id); if (!k) return nhin(null, nhanh); if (k.lo) return nhin(K.lo.filter(l => l.k === id).map(l => l.m), nhanh); khung(k.c[0] - k.r, k.c[1] - k.r * .8, k.c[0] + k.r, k.c[1] + k.r * .8, nhanh) };
  const toiLo = ma => { const x = L.get(ma); if (!x) return; const v = new THREE.Vector3(x.d.x, phang ? 0 : 4, x.d.z); if (phang) { const D = Math.min(cam.position.distanceTo(ctl.target), 130), h = cam.position.clone().sub(ctl.target).setLength(D); if (W() < 700) v.z += D * .15; return bay(v, v.clone().add(h)) }
    // đứng trước mặt tiền căn, nhìn chếch xuống
    const [a, b] = x.dai, n = Math.hypot(a[0] - b[0], a[1] - b[1]), dx = (a[0] - b[0]) / n, dz = (a[1] - b[1]) / n, D = W() < 700 ? 85 : 70; if (W() < 700) { v.x += dx * 20; v.z += dz * 20 } bay(v, new THREE.Vector3(x.d.x + (dx * .86 - dz * .3) * D, D * .62, x.d.z + (dz * .86 + dx * .3) * D)) };

  // ---- nhãn ----
  const v = new THREE.Vector3(), chieu = (x, y, z, w, h) => { v.set(x, y, z).project(cam); return v.z > 1 ? null : [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h] };
  const ghim = [];
  const ve2d = () => { const w = W(), h = H(), dp = Math.min(devicePixelRatio || 1, 2); if (nhanC.width !== Math.round(w * dp) || nhanC.height !== Math.round(h * dp)) { nhanC.width = Math.round(w * dp); nhanC.height = Math.round(h * dp); nhanC.style.width = w + 'px'; nhanC.style.height = h + 'px' }
    const g = nhanC.getContext('2d'); g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, w, h); window.Nhay?.moi(nhanC); g.textAlign = 'center'; g.textBaseline = 'middle'; const da = [];
    if (phang) for (const [ma, x] of L) {      // mặt bằng: chữ nằm trong lô, chạy dọc lô, to nhỏ theo bản đồ
      const a = chieu(x.dai[0][0], .2, x.dai[0][1], w, h), b = chieu(x.dai[1][0], .2, x.dai[1][1], w, h); if (!a || !b) continue; const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2; if (cx < -40 || cy < -40 || cx > w + 40 || cy > h + 40) continue;
      const dai = Math.hypot(a[0] - b[0], a[1] - b[1]), px = dai / Math.hypot(x.dai[0][0] - x.dai[1][0], x.dai[0][1] - x.dai[1][1]), rg = x.rong * px, [t1, t2] = o.nhan(ma), f = Math.min(rg * .36, dai * .98 / (Math.max(t1.length, t2.length) * .62), 20); if (f < 4) continue;
      let gc = Math.atan2(b[1] - a[1], b[0] - a[0]); if (gc > Math.PI / 2 + .02) gc -= Math.PI; if (gc < -Math.PI / 2 - .02) gc += Math.PI; const on = ma === chonMa;
      g.save(); g.translate(cx, cy); g.rotate(gc); g.fillStyle = on ? '#fff' : '#14181c'; g.font = `800 ${f}px "Be Vietnam Pro",sans-serif`; g.fillText(t1, 0, -f * .52); g.font = `600 ${f * .84}px "Be Vietnam Pro",sans-serif`; g.fillStyle = on ? '#fff' : o.gia(ma) ? '#b3121a' : '#2b3036'; g.fillText(t2, 0, f * .55); const tt = o.tt?.(ma); if (!on && (tt === 'con' || tt === 'check')) { const rw = t1.length * f * .66 + f; window.Nhay?.o(nhanC, g, -rw / 2, -f * 1.12, rw, f * 1.2, tt, t1, f) } g.restore() }
    else { const ds = []; for (const [ma, x] of L) { const p = chieu(x.d.x, x.d.y, x.d.z, w, h); if (!p || p[0] < -30 || p[1] < -30 || p[0] > w + 30 || p[1] > h + 30) continue; const kc = cam.position.distanceTo(x.d), co = Math.min(12, 2300 / kc); if (co < 5.4 && ma !== chonMa) continue; ds.push({ ma, p, kc, co: ma === chonMa ? Math.max(co, 12) : co }) }
      ds.sort((a, b) => (b.ma === chonMa) - (a.ma === chonMa) || a.kc - b.kc);
      for (const d of ds) { const [t1, t2] = o.nhan(d.ma), f = d.co, f1 = `800 ${f}px "Be Vietnam Pro",sans-serif`, f2 = `600 ${f * .86}px "Be Vietnam Pro",sans-serif`; g.font = f1; const w1 = g.measureText(t1).width; g.font = f2; const w2 = g.measureText(t2).width, bw = Math.max(w1, w2) + f * .8, bh = f * 2.4, x0 = d.p[0] - bw / 2, y0 = d.p[1] - bh;
        if (da.some(k => x0 < k[2] && x0 + bw > k[0] && y0 < k[3] && y0 + bh > k[1])) continue; da.push([x0 - 1, y0 - 1, x0 + bw + 1, y0 + bh + 1]); const on = d.ma === chonMa;
        g.fillStyle = on ? '#e31b23' : 'rgba(255,255,255,.93)'; g.strokeStyle = on ? '#fff' : o.mau(d.ma).nen; g.lineWidth = Math.max(1, f / 8); g.beginPath(); g.roundRect ? g.roundRect(x0, y0, bw, bh, f * .35) : g.rect(x0, y0, bw, bh); g.fill(); g.stroke();
        g.fillStyle = on ? '#fff' : '#14181c'; g.font = f1; g.fillText(t1, d.p[0], y0 + bh * .32); g.fillStyle = on ? '#fff' : o.gia(d.ma) ? '#c0161d' : '#4a4f55'; g.font = f2; g.fillText(t2, d.p[0], y0 + bh * .72); const tt = o.tt?.(d.ma); if (!on && (tt === 'con' || tt === 'check')) window.Nhay?.o(nhanC, g, x0, y0, bw, bh * .55, tt, t1, f) } }
    const xa = cam.position.distanceTo(ctl.target); ghim.length = 0;
    const cE = document.getElementById('chips'), cB = r.domElement.getBoundingClientRect(), cR = cE && cE.getBoundingClientRect(), che = cR && cR.width > 40 && cR.right > cB.left && cR.left < cB.right ? [cR.left - cB.left, cR.top - cB.top, cR.right - cB.left, cR.bottom - cB.top] : null;      // cột phân khu bên trái: điểm bấm né sang phải, không chui xuống dưới
    if (xa > 620 && chonMa == null) for (const k of K.khu) {      // điểm bấm từng phân khu
      const p = chieu(k.c[0], k.id === 'fo' || k.id === 'sky' ? 140 : 14, k.c[1], w, h); if (!p || p[0] < 0 || p[1] < 0 || p[0] > w || p[1] > h) continue; const f = w < 700 ? 11.5 : 13, t2 = o.khu(k.id); g.font = `800 ${f}px "Be Vietnam Pro",sans-serif`; const w1 = g.measureText(k.t).width; g.font = `600 ${f * .84}px "Be Vietnam Pro",sans-serif`; const bw = Math.max(w1, g.measureText(t2).width) + f * 1.6, bh = f * 2.75, y0 = p[1] - bh - 9, on = o.khuOn() === k.id; let x0 = p[0] - bw / 2; if (che && x0 < che[2] + 6 && y0 < che[3] && y0 + bh > che[1]) x0 = che[2] + 6; const xg = x0 + bw / 2, xm = Math.min(Math.max(p[0], x0 + 10), x0 + bw - 10);
      if (da.some(q => x0 < q[2] && x0 + bw > q[0] && y0 < q[3] && y0 + bh > q[1])) continue; da.push([x0 - 3, y0 - 3, x0 + bw + 3, y0 + bh + 12]); ghim.push([x0, y0, x0 + bw, y0 + bh + 10, k.id]);
      g.fillStyle = on ? '#e31b23' : k.lo ? 'rgba(24,66,48,.94)' : 'rgba(40,52,64,.9)'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(x0, y0, bw, bh, 9) : g.rect(x0, y0, bw, bh); g.fill(); g.stroke(); g.beginPath(); g.moveTo(xm - 6, y0 + bh); g.lineTo(che && p[0] < che[2] && p[1] < che[3] ? xm : p[0], che && p[0] < che[2] && p[1] < che[3] ? y0 + bh + 8 : p[1]); g.lineTo(xm + 6, y0 + bh); g.fill();
      g.fillStyle = '#fff'; g.font = `800 ${f}px "Be Vietnam Pro",sans-serif`; g.fillText(k.t, xg, y0 + bh * .33); g.font = `600 ${f * .84}px "Be Vietnam Pro",sans-serif`; g.fillStyle = '#dfeee6'; g.fillText(t2, xg, y0 + bh * .72) }
    if (xa < 950) for (const d of K.duong) { if (!d.k) continue;      // tên đường Retreat Forest (mặt bằng Rừng Hồng đã in sẵn tên đường)
      const a = chieu(d.p[0], .3, d.p[1], w, h), c2 = Math.cos(d.g * RAD), s2 = Math.sin(d.g * RAD), b = chieu(d.p[0] + c2 * 12, .3, d.p[1] + s2 * 12, w, h); if (!a || !b || a[0] < 0 || a[1] < 0 || a[0] > w || a[1] > h) continue;
      let gc = Math.atan2(b[1] - a[1], b[0] - a[0]); if (gc > Math.PI / 2) gc -= Math.PI; if (gc < -Math.PI / 2) gc += Math.PI; const f = Math.max(8.5, Math.min(12, 5200 / xa));
      g.save(); g.translate(a[0], a[1]); g.rotate(gc); g.font = `700 ${f}px "Be Vietnam Pro",sans-serif`; g.lineWidth = 3; g.strokeStyle = 'rgba(20,40,30,.75)'; g.strokeText(d.t.toUpperCase(), 0, 0); g.fillStyle = '#fff'; g.fillText(d.t.toUpperCase(), 0, 0); g.restore() }
    if (chonMa == null && xa < 1500) for (const t of K.diem) {   // tên tiện ích
      const p = chieu(t.p[0], t.y || 3, t.p[1], w, h); if (!p || p[0] < 0 || p[1] < 0 || p[0] > w || p[1] > h) continue; const f = Math.max(9, Math.min(13, 8200 / xa)); g.font = `700 ${f}px "Be Vietnam Pro",sans-serif`; const bw = g.measureText(t.t).width + f * 1.2, bh = f * 1.8, x0 = p[0] - bw / 2, y0 = p[1] - bh / 2; if (da.some(k => x0 < k[2] && x0 + bw > k[0] && y0 < k[3] && y0 + bh > k[1])) continue; da.push([x0, y0, x0 + bw, y0 + bh]);
      g.fillStyle = 'rgba(24,66,48,.86)'; g.beginPath(); g.roundRect ? g.roundRect(x0, y0, bw, bh, bh / 2) : g.rect(x0, y0, bw, bh); g.fill(); g.fillStyle = '#fff'; g.fillText(t.t, p[0], p[1] + .5) }
  };

  // ---- bấm ----
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const trung = e => { const b = r.domElement.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(phang ? [mLo] : [mMai, mLo, mTg], false)[0]; if (!h) return null; if (h.object === mTg) return K.lo[Math.floor(h.faceIndex / 12)]?.m; return (h.object === mMai ? mai : nen).lo[h.faceIndex] };
  let xuong = null; r.domElement.addEventListener('pointerdown', e => { xuong = [e.clientX, e.clientY] });
  r.domElement.addEventListener('pointerup', e => { if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 6) return; const b = r.domElement.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, gk = ghim.find(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]); if (gk) return o.onKhu(gk[4]); const ma = trung(e); if (ma) o.onLo(ma) });
  r.domElement.addEventListener('pointermove', e => { if (!e.buttons && e.pointerType === 'mouse') r.domElement.style.cursor = trung(e) ? 'pointer' : '' });
  const doi = () => { cam.aspect = W() / H(); cam.updateProjectionMatrix(); r.setSize(W(), H()); can() }; new ResizeObserver(doi).observe(box); document.fonts?.ready.then(can);
  let hien = true; new IntersectionObserver(e => { hien = e[e.length - 1].isIntersecting; can() }).observe(box);
  const lap = () => { requestAnimationFrame(lap); if (!hien || document.hidden) return; if (ctl.update()) ve = true; if (!ve) return; ve = false; r.render(scene, cam); ve2d() }; toMau(); o.khuOn() ? nhinKhu(o.khuOn(), true) : nhin(null, true); lap();
  return { nhin, nhinKhu, capNhat: toMau, thap: on => { thap.visible = on; can() }, chon: (ma, toi) => { chonMa = ma; toMau(); if (toi && ma) toiLo(ma) },
    phang: on => { phang = on; for (const m of [mTg, mMai, tan, than]) m.visible = !on; thap.userData.cu ??= true; if (on) { thap.userData.cu = thap.visible; thap.visible = false } else thap.visible = thap.userData.cu; mLo.material.opacity = on ? .86 : .62; ctl.enableRotate = !on; ctl.mouseButtons.LEFT = on ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; ctl.touches.ONE = on ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; ctl.screenSpacePanning = false; scene.fog.far = on ? 30000 : 11000; scene.fog.near = on ? 25000 : 4200; o.khuOn() ? nhinKhu(o.khuOn(), true) : nhin(null, true); can() }, r, cam, ctl, L };
}
