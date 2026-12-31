// Sa bàn 3D Capital Square Đà Nẵng trên ảnh vệ tinh Esri.
// Khối 14 tòa và TTTM đặt theo tổng mặt bằng chủ đầu tư, ốp lên ảnh vệ tinh bằng phép chiếu 4 góc ranh dự án (canh.json, toạ độ mét quanh `tam` web mercator).
// Chiều cao minh họa: tầng 1 – 4 khối đế 4,5 m, tầng căn hộ 3,3 m. Tầng căn hộ của 6 tòa đang bán lấy đúng dãy tầng trên mặt bằng chủ đầu tư (có 12A, không có 13).
// Mỗi tầng là một khối riêng, tô màu theo tình trạng căn trên tầng đó; chọn tầng thì tòa cắt tại tầng đó.
// Mặt cắt ốp ảnh mặt bằng tầng chủ đầu tư (K.op: ảnh, khung tòa trên ảnh k, tầng áp dụng; r = đỉnh khối ứng với góc trên-trái ảnh).
// Mỗi căn có khung trên ảnh mặt bằng (op…ds[].can: [x0, y0, x1, y1] điểm ảnh, đo theo vách ngăn căn): tô nhẹ theo bảng hàng, bấm mở thẻ căn, nhãn ngoài mép tòa.
// Nền trong ranh: phối cảnh tổng mặt bằng chủ đầu tư (phoi-canh.webp) trải dưới chân các tòa; ngoài ranh là ảnh vệ tinh.
// Khối S4, C4, C6, C7 đã chỉnh dài × rộng theo tỉ lệ mặt bằng tầng (giữ tâm và hướng trên tổng mặt bằng).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm';
import { toNuoc } from '/assets/mat-nuoc.js?v=17';
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h) };
const RR = 20037508.342789244, RAD = Math.PI / 180, HD = 4.5, FH = 3.3, DE = 4;

const hinh = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
const dung = (p, h) => { const g = new THREE.ExtrudeGeometry(hinh(p), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g };
const giua = p => [p.reduce((s, a) => s + a[0], 0) / p.length, p.reduce((s, a) => s + a[1], 0) / p.length];

function van(r, kieu) {      // mặt đứng một tầng: kính, lan can; khối đế kính cao
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
  if (kieu === 'de') { x.fillStyle = '#2b3640'; x.fillRect(0, 0, 256, 64); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#7d9db0' : '#8fb0c2'; x.fillRect(i * 64 + 4, 6, 56, 56) } x.fillStyle = '#d8d2c4'; x.fillRect(0, 0, 256, 5) }
  else { x.fillStyle = '#f3f1ec'; x.fillRect(0, 0, 256, 64); for (let i = 0; i < 4; i++) { x.fillStyle = '#4f6b7c'; x.fillRect(i * 64 + 6, 10, 52, 40); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(i * 64 + 8, 12, 18, 36) } x.fillStyle = '#d7d3c9'; x.fillRect(0, 50, 256, 14) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 14, kieu === 'de' ? 1 / HD : 1 / FH); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
function chu(dong, o = {}) {
  dong = [].concat(dong); const h = 64, pad = 24, c = document.createElement('canvas'), x = c.getContext('2d'), f = i => `800 ${h * (i ? .46 : .6)}px "Be Vietnam Pro",sans-serif`;
  let w = 0; dong.forEach((t, i) => { x.font = f(i); w = Math.max(w, x.measureText(t).width) }); const lh = h * .64;
  c.width = Math.ceil(w + pad * 2); c.height = h + 8 + lh * (dong.length - 1);
  x.fillStyle = o.nen || 'rgba(227,27,35,.95)'; x.beginPath(); x.roundRect(2, 2, c.width - 4, c.height - 4, 18); x.fill();
  x.fillStyle = o.chu || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; dong.forEach((t, i) => { x.font = f(i); x.fillText(t, c.width / 2, (h + 8) / 2 + 2 + i * lh) });
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, toneMapped: false, fog: false })), H = (o.cao || 7) * c.height / (h + 8);
  s.scale.set(H * c.width / c.height, H, 1); s.renderOrder = 9; s.center.set(.5, 0); return s;
}
function chuDat(t, a, cao = 7) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = '700 56px "Be Vietnam Pro",sans-serif'; x.font = f;
  c.width = Math.ceil(x.measureText(t).width + 30); c.height = 76; x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,.65)'; x.strokeText(t, c.width / 2, 40); x.fillStyle = '#fff'; x.fillText(t, c.width / 2, 40);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8;
  const me = new THREE.Mesh(new THREE.PlaneGeometry(cao * c.width / c.height, cao), new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false }));
  me.rotation.x = -Math.PI / 2; me.renderOrder = 3; const g = new THREE.Group(); g.rotation.y = a; g.add(me); return g;
}

// K: canh.json; DS: { id: { ten, tang: [tên tầng căn hộ từ thấp lên cao] } } cho tòa đang bán
export function taoCanh(box, K, DS, { onToa, onTang, onCan, canTang } = {}) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, TAM = K.tam, KM = 1 / Math.cos(K.lat * RAD);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 5, 6000);
  scene.fog = new THREE.Fog(0xdbe4ea, 1100, 2800);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa59f90, 1.9)); const sun = new THREE.DirectionalLight(0xffeccb, 2.2); sun.position.set(-200, 320, 180); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .49; ctl.minDistance = 40; ctl.maxDistance = 1600; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const lam = o => new THREE.MeshLambertMaterial(o), phang = o => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });

  // ---- nền ảnh vệ tinh Esri ----
  const dat = new THREE.Mesh(new THREE.CircleGeometry(3000, 48), phang({ color: 0x6f7a68 })); dat.rotation.x = -Math.PI / 2; dat.position.y = -12; scene.add(dat);
  const tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous');
  const o4 = (z, ban, y, lech) => { const T = 2 * RR / 2 ** z, i0 = Math.floor((TAM[0] + RR) / T), j0 = Math.floor((RR - TAM[1]) / T), k = T / KM;
    for (let i = i0 - ban; i <= i0 + ban; i++) for (let j = j0 - ban; j <= j0 + ban; j++) {
      const cx = ((i + .5) * T - RR - TAM[0]) / KM, cz = (TAM[1] - (RR - (j + .5) * T)) / KM; if (Math.hypot(cx, cz) > (ban + .75) * k) continue;
      tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`, t => { toNuoc(t, z, i, j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
        const m = new THREE.Mesh(new THREE.PlaneGeometry(k + .2, k + .2), phang({ map: t, color: 0xf2efe8 })); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.renderOrder = -lech; scene.add(m); can() }, undefined, () => {}) } };
  o4(16, 3, -3, 4); o4(18, 3, -.5, 2);

  // ---- ranh dự án, sân nội khu, tên đường ----
  const san = new THREE.Mesh(new THREE.ShapeGeometry(hinh(K.ranh)), phang({ color: 0x9fb48a, transparent: true, opacity: .5, depthWrite: false })); san.rotation.x = -Math.PI / 2; san.position.y = .05; scene.add(san);
  // phối cảnh tổng mặt bằng chủ đầu tư trải đúng khu đất, dưới chân các tòa (K.pc: ảnh đã nắn về mét, khung [x0, z0, x1, z1]; tools/capital_square_phoi_canh.py)
  if (K.pc) tai.load(K.pc.anh + '?v=1', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); t.generateMipmaps = true;
    const [x0, z0, x1, z1] = K.pc.k, m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), phang({ map: t, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, .08, (z0 + z1) / 2); m.renderOrder = -1; scene.add(m); san.visible = false; can() }, undefined, () => {});
  const vien = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(K.ranh.map(([x, z]) => new THREE.Vector3(x, .4, z))), new THREE.LineDashedMaterial({ color: 0xe31b23, dashSize: 5, gapSize: 3.5, toneMapped: false }));
  vien.computeLineDistances(); scene.add(vien);
  for (const d of K.duong) { const m = chuDat(d.ten, d.a, d.c || 7); m.position.set(d.p[0], .6, d.p[1]); scene.add(m) }

  // ---- vật liệu ----
  const vM = van(r, 'mat'), vD = van(r, 'de');
  const M = { mai: lam({ color: 0xe6e1d6 }), de: lam({ map: vD }), mat: lam({ map: vM }), xam: lam({ color: 0xc9cbcd, transparent: true, opacity: .82 }),
    con: lam({ map: vM, color: 0x38c172 }), check: lam({ map: vM, color: 0xffcf3f }), ban: lam({ map: vM, color: 0x9a9da1 }), loc: lam({ map: vM, color: 0x18e06a, emissive: 0x0b5a2a }),
    mo: lam({ map: vM, color: 0xd4d6d8, transparent: true, opacity: .5 }), ma: lam({ color: 0xe8e9ea, transparent: true, opacity: .16, depthWrite: false }), chon: lam({ color: 0xe31b23 }), sang: lam({ map: vM, color: 0xffe08a }), vuon: lam({ color: 0x6f9a55 }) };

  // ---- khối tòa ----
  const T = {}, bam = [];
  const yT = (n) => n <= DE ? (n - 1) * HD : DE * HD + (n - DE - 1) * FH;          // mặt sàn tầng thứ n (đếm từ 1)
  for (const [id, p] of Object.entries(K.vien)) {
    const d = DS[id], g = new THREE.Group(); scene.add(g);
    const ds = d ? d.tang : Array.from({ length: 21 }, (_, i) => String(i + 5)), n = DE + ds.length, tang = [];
    for (let i = 1; i <= n; i++) {
      const y0 = yT(i), h = (i <= DE ? HD : FH) - (i > DE ? .18 : 0), ten = i > DE ? ds[i - DE - 1] : null;
      const m = new THREE.Mesh(dung(p, h), [M.mai, d ? (i <= DE ? M.de : M.mat) : M.xam]); m.position.y = y0; m.userData = { id, ten, de: i <= DE }; g.add(m); tang.push(m); if (d || true) bam.push(m);
    }
    const top = yT(n + 1), mai = new THREE.Mesh(new THREE.ShapeGeometry(hinh(p)), d ? M.vuon : M.xam); mai.rotation.x = -Math.PI / 2; mai.position.y = top + .05; g.add(mai);
    const [gx, gz] = giua(p), nh = d ? chu([`${id} · ${d.ten.toUpperCase()}`, `${n} tầng`], { cao: 9 }) : chu(id, { cao: 6, nen: 'rgba(40,44,48,.85)' });
    nh.position.set(gx, top + 4, gz); g.add(nh);
    T[id] = { g, tang, mai, nh, gx, gz, top, d, nhanT: null };
  }
  const tm = new THREE.Mesh(dung(K.tttm, 7 * 4.2), [M.mai, M.de]); tm.userData = {}; scene.add(tm);
  const tmTen = chu('TTTM 7 tầng', { cao: 5, nen: 'rgba(40,44,48,.85)' }); { const [x, z] = giua(K.tttm); tmTen.position.set(x, 7 * 4.2 + 3, z); scene.add(tmTen) }

  // ---- mặt bằng tầng ốp lên mặt cắt ----
  const anhOp = {}, matCat = new THREE.Mesh(new THREE.BufferGeometry(), phang({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); matCat.visible = false; matCat.renderOrder = 2; scene.add(matCat);
  const opCua = (id, ten) => { const o = K.op && K.op[id]; if (!o) return null; const d = o.ds.find(x => !x.tang || x.tang.includes(ten)); return d ? { ...d, r: o.r } : null };
  const huongOp = id => { const o = K.op && K.op[id], p = K.vien[id]; if (!o) return null; const tl = p[o.r % 4], bl = p[(o.r + 3) % 4]; return [tl[0] - bl[0], tl[1] - bl[1]] };   // hướng "lên" của ảnh mặt bằng
  let opNay = null;
  function opCat(id, ten, y) {
    opNay = [id, ten, y]; const d = opCua(id, ten); if (!d) { matCat.visible = false; return }
    const T = anhOp[d.anh] ||= tai.load(d.anh, t => { t.userData.ok = 1; if (opNay) opCat(...opNay) });
    T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = r.capabilities.getMaxAnisotropy();
    if (!T.userData.ok) { matCat.visible = false; return }
    const p = K.vien[id], g = [0, 1, 2, 3].map(i => p[(d.r + i) % 4]), N = 6, pos = [], uv = [], ix = [];   // trên-trái, trên-phải, dưới-phải, dưới-trái của ảnh
    const W0 = T.image.width, H0 = T.image.height, [x0, y0, x1, y1] = d.k;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N, v = j / N, q = k => g[0][k] * (1 - u) * (1 - v) + g[1][k] * u * (1 - v) + g[2][k] * u * v + g[3][k] * (1 - u) * v;
      pos.push(q(0), y, q(1)); uv.push((x0 + (x1 - x0) * u) / W0, 1 - (y0 + (y1 - y0) * v) / H0) }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, e = c + 1; ix.push(a, c, b, b, c, e) }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ix);
    matCat.geometry.dispose(); matCat.geometry = geo; matCat.material.map = T; matCat.material.needsUpdate = true; matCat.visible = !!(catTen && chonId === id);
    const diem = (px, py) => { const u = (px - x0) / (x1 - x0), v = (py - y0) / (y1 - y0), q = k => g[0][k] * (1 - u) * (1 - v) + g[1][k] * u * (1 - v) + g[2][k] * u * v + g[3][k] * (1 - u) * v; return [q(0), q(1)] };
    CAN = Object.entries(d.can || {}).map(([so, [a, b, c, e]]) => ({ so, p: [diem(a, b), diem(c, b), diem(c, e), diem(a, e)] })); yCan = y; veCan(); can();
  }
  // ---- căn trên mặt cắt: khung bấm được, tô nhẹ theo bảng hàng, nhãn mã căn ngoài mép tòa (nhan-ngoai.js) ----
  let CAN = [], yCan = 0, khoaCan = '';
  const nhomCan = new THREE.Group(); nhomCan.renderOrder = 3; scene.add(nhomCan);
  const MC = { con: 0x16b45a, check: 0xffc21a, ban: 0x7d8186, on: 0xe31b23 };
  const NN = window.NhanNgoai ? NhanNgoai.tao(box, { chon: ma => onCan && onCan(ma), xa: 16 }) : null;
  function veCan() {
    nhomCan.children.forEach(m => m.geometry.dispose()); nhomCan.clear();
    const id = opNay && opNay[0], ten = opNay && opNay[1], ds = id && catTen && chonId === id && canTang ? canTang(id, ten) : [];
    const theo = Object.fromEntries(ds.map(u => [u.so, u])), nc = [];
    for (const c of CAN) { const u = theo[c.so]; if (!u) continue;
      const tt = u.on ? 'on' : u.mo ? '' : u.tt, me = new THREE.Mesh(new THREE.ShapeGeometry(hinh(c.p)), phang({ color: MC[tt] || 0xffffff, transparent: true, opacity: tt === 'on' ? .4 : MC[tt] ? .3 : 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
      me.rotation.x = -Math.PI / 2; me.position.y = yCan + .06; me.userData = { ma: u.ma, can: 1 }; nhomCan.add(me);
      const vi = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(c.p.map(([x, z]) => new THREE.Vector3(x, yCan + .1, z))), new THREE.LineBasicMaterial({ color: u.on ? 0xe31b23 : 0x2a2f33, transparent: true, opacity: u.on ? 1 : .55, depthTest: false, toneMapped: false })); vi.renderOrder = 4; nhomCan.add(vi);
      nc.push({ ma: u.ma, ten: u.ma, phu: u.phu, tt: u.tt, on: u.on, mo: u.mo, uu: u.on ? 5 : u.tt === 'con' ? 4 : u.tt === 'check' ? 3 : 1, p: c.p }) }
    if (NN) { const k = nc.length ? id + ten + JSON.stringify(nc.map(u => [u.ma, u.phu, u.tt, u.on, u.mo])) : ''; if (k !== khoaCan) { khoaCan = k; NN.dat(k, nc.length ? nc : null, nc.length ? [K.vien[id]] : null) } }
    can();
  }
  const xepCan = () => { if (!NN || !khoaCan) return; const w = W(), h = H(), v = new THREE.Vector3(); NN.xep(p => { v.set(p[0], yCan, p[1]).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h] }) };
  const canhTren = id => { const o = K.op && K.op[id]; if (!o) return null; const p = K.vien[id], a = p[o.r % 4], b = p[(o.r + 1) % 4], h = huongOp(id), l = Math.hypot(h[0], h[1]);
    return [(a[0] + b[0]) / 2 + h[0] / l * 17, (a[1] + b[1]) / 2 + h[1] / l * 17] };   // giữa cạnh trên của mặt bằng, lùi ra ngoài 5 m: đặt nhãn tầng không che mặt bằng

  // ---- màu theo tình trạng ----
  let MAU = {}, chonId = null, catTen = null;
  const veLai = () => { const cat = !!(catTen && chonId); if (!cat) { matCat.visible = false; opNay = null; CAN = []; veCan() } tm.material = cat ? M.ma : [M.mai, M.de]; tmTen.visible = !cat;
    for (const [id, t] of Object.entries(T)) {
      if (cat && id !== chonId) { t.tang.forEach(m => { m.visible = true; m.material = M.ma }); t.mai.visible = false; t.nh.visible = false; if (t.nhanT) t.nhanT.visible = false; continue }
      if (!t.d) { t.tang.forEach(m => { m.material = [M.mai, M.xam] }); t.mai.visible = t.nh.visible = true; continue } const mau = MAU[id] || {}, ci = catTen && id === chonId ? t.tang.findIndex(m => m.userData.ten === catTen) : -1;
      t.tang.forEach((m, k) => { const u = m.userData; m.visible = ci < 0 || k <= ci;
        m.material = [M.mai, u.de ? M.de : k === ci ? M.chon : M[mau[u.ten]] || (id === chonId && ci < 0 ? M.sang : M.mat)] });
      t.mai.visible = ci < 0; t.nh.visible = ci < 0; if (t.nhanT) t.nhanT.visible = ci >= 0;
    } can() };

  // ---- camera ----
  const nhin = (id, nhanh, yNhin) => { const t = id ? T[id] : null, cx = t ? t.gx : -10, cz = t ? t.gz : -10, d = (t ? (yNhin != null ? 125 : 230) : 520) * Math.max(1, (yNhin != null ? 1.15 : 1.6) / (W() / H()));
    const k = yNhin != null ? 1.25 : 1, toi = new THREE.Vector3(cx, yNhin ?? (t ? 35 : 25), cz), hu = yNhin != null && huongOp(id);
    const tu = hu ? (() => { const l = Math.hypot(hu[0], hu[1]); return new THREE.Vector3(cx - hu[0] / l * d * .42, yNhin + d * .8, cz - hu[1] / l * d * .42) })()   // nhìn từ cạnh dưới ảnh mặt bằng, chữ trên mặt bằng đứng chiều
      : new THREE.Vector3(cx - d * .72 * k, (yNhin || 0) + d * .62 * k * (yNhin != null ? 1.3 : 1), cz + d * .55 * k);
    if (nhanh) { ctl.target.copy(toi); cam.position.copy(tu); ctl.update(); can(); return }
    const a0 = ctl.target.clone(), b0 = cam.position.clone(), t0 = performance.now();
    const buoc = () => { const k = Math.min(1, (performance.now() - t0) / 700), e = k * k * (3 - 2 * k); ctl.target.lerpVectors(a0, toi, e); cam.position.lerpVectors(b0, tu, e); ctl.update(); can(); if (k < 1) requestAnimationFrame(buoc) }; buoc() };
  nhin(null, true);

  // ---- bấm, rê ----
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const trung = e => { const b = r.domElement.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(v2, cam);
    const c = nhomCan.children.length && ray.intersectObjects(nhomCan.children.filter(m => m.isMesh), false)[0]; if (c) return c.object.userData;
    const h = ray.intersectObjects(bam.filter(m => m.visible && m.material !== M.ma), false)[0]; return h ? h.object.userData : null };
  let xuong = null;
  r.domElement.addEventListener('pointerdown', e => { xuong = [e.clientX, e.clientY] });
  r.domElement.addEventListener('pointerup', e => { if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 6) return; const h = trung(e);
    if (!h) return onToa && onToa(null); if (h.can) return onCan && onCan(h.ma); if (DS[h.id] && h.ten && h.id === chonId) return onTang && onTang(h.id, h.ten); onToa && onToa(h.id) });
  r.domElement.addEventListener('pointermove', e => { if (e.buttons) return; r.domElement.style.cursor = trung(e) ? 'pointer' : '' });

  let lechOn = false;   // khi mở bảng tầng: dời khung hình để tòa nằm ngoài bảng (bên phải trên máy tính, phía trên trên điện thoại)
  const lech = on => { lechOn = on; if (on) { const w = W(), h = H(); w > 760 ? cam.setViewOffset(w, h, -w * .2, 0, w, h) : cam.setViewOffset(w, h, 0, h * .22, w, h) } else cam.clearViewOffset(); cam.updateProjectionMatrix(); can() };
  const doi = () => { cam.aspect = W() / H(); lech(lechOn); r.setSize(W(), H()); can() };
  new ResizeObserver(doi).observe(box);
  let chay = true; const lap = () => { requestAnimationFrame(lap); if (!chay) return; if (ctl.update()) ve = true; if (!ve) return; ve = false; r.render(scene, cam); xepCan() }; lap();

  return {
    nhin: () => { lech(false); chonId = null; catTen = null; veLai(); nhin(null) },
    chon: id => { lech(false); chonId = id; catTen = null; veLai(); nhin(id) },
    // tầng có mặt bằng ốp: không treo nhãn tên tầng (nhãn căn quanh tòa, tầng đã sáng ở cột tầng)
    tang: (id, ten) => { chonId = id; catTen = ten; const t = T[id];
      if (t) { if (t.nhanT) t.g.remove(t.nhanT); const i = t.tang.findIndex(m => m.userData.ten === ten), s = chu(`${id} · Tầng ${ten.replace(/^0/, '')}`, { cao: 6 });
        const ct = canhTren(id); if (ct) s.position.set(ct[0], yT(i + 1) + 3, ct[1]); else s.position.set(t.gx, yT(i + 2) + 6, t.gz); t.nhanT = s; if (!opCua(id, ten)) t.g.add(s); veLai(); opCat(id, ten, yT(i + 1) + FH - .18 + .03); lech(!opCua(id, ten)); nhin(id, false, yT(i + 1)) } },
    mau: m => { MAU = m || {}; veLai(); veCan() },
    capNhat: () => veCan(),
    coOp: (id, ten) => !!opCua(id, ten),
    chay: on => { chay = on; if (on) { doi(); can() } },
  };
}
