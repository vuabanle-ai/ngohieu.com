// Cảnh 3D The Senique Hanoi: 3 tòa dựng theo mặt bằng từng tầng của chủ đầu tư, đặt đúng vị trí trên ảnh vệ tinh.
// Mỗi kiểu hình căn của một tòa là một InstancedMesh, mỗi tầng một bản sao. Căn duplex dựng riêng tầng dưới và tầng trên.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toNuoc } from '/assets/mat-nuoc.js?v=17';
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
// ---- mặt tiền thật: ảnh vin1/mt-<kiểu>.webp cắt từ phối cảnh chủ đầu tư, mỗi tầng 40 điểm ảnh (tools/senique_mat_tien.py) ----
// Khối có tường ốp theo chiều dài từng cạnh (không méo theo góc xoay). nhom = [mái, tường dài, tường đầu hồi]
function khoi(p, h, rong, hoi) {
  const S = p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) > 0 ? 1 : -1, W = [[], []], g = new THREE.BufferGeometry(), P = [], N = [], U = [];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < .05) return; const n = [(b[1] - a[1]) / d * S, -(b[0] - a[0]) / d * S]; W[hoi && Math.abs(n[0]) > .7 ? 1 : 0].push([a, b, d, n]) });
  const cat = THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(...q)), []);
  for (const f of cat) { const [a, b, c] = f.map(i => p[i]), s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); for (const q of s > 0 ? [a, c, b] : [a, b, c]) { P.push(q[0], h, q[1]); N.push(0, 1, 0); U.push(0, 0) } }
  g.addGroup(0, P.length / 3, 0);
  W.forEach((ds, j) => { const s = P.length / 3, R = j ? hoi : rong; for (const [a, b, d, n] of ds) { const u = d < R * .6 ? d / R : Math.max(1, Math.round(d / R)), q = [[...a, 0, 0], [...b, u, 0], [...b, u, 1], [...a, 0, 1]];
      for (const i of S > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { const [x, z, uu, v] = q[i]; P.push(x, v * h, z); N.push(n[0], 0, n[1]); U.push(uu, v) } } g.addGroup(s, P.length / 3 - s, j + 1) });
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g }
// ghép ảnh mặt tiền cho đúng số tầng T của tòa: giữ nguyên tầng chân và tầng đỉnh, lặp hoặc bớt các tầng giữa
const O = 40, anhMt = {}; function matTien(r, k, T, [N, , day, dinh]) { const t = new THREE.Texture(); t.wrapS = THREE.MirroredRepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
  (anhMt[k] = anhMt[k] || new Promise((ok, hong) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hong; i.src = `vin1/mt-${k}.webp?v=1` })).then(i => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = i.naturalWidth; c.height = T * O;
    for (let n = 0; n < T; n++) { const s = n >= T - dinh ? N - (T - n) : n < N - dinh ? n : day + (n - day) % (N - dinh - day); x.drawImage(i, 0, i.naturalHeight - (s + 1) * O, c.width, O, 0, c.height - (n + 1) * O, c.width, O) } t.image = c; t.needsUpdate = true; t.dispatchEvent({ type: 'xong' }) }).catch(() => {}); return t }
function chu(dong, o = {}) {
  dong = [].concat(dong); const h = 64, pad = o.pad ?? 26, c = document.createElement('canvas'), x = c.getContext('2d'), f = i => `800 ${h * (i ? .48 : .62)}px "Be Vietnam Pro",sans-serif`;
  let w = 0; dong.forEach((t, i) => { x.font = f(i); w = Math.max(w, x.measureText(t).width) }); const lh = h * .66;
  c.width = Math.ceil(w + pad * 2); c.height = h + 8 + lh * (dong.length - 1);
  x.fillStyle = o.nen || 'rgba(20,33,61,.92)'; x.beginPath(); x.roundRect(2, 2, c.width - 4, c.height - 4, 18); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; dong.forEach((t, i) => { x.font = f(i); x.fillText(t, c.width / 2, (h + 8) / 2 + 2 + i * lh) });
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, toneMapped: false, fog: false })), H = (o.cao || 7) * c.height / (h + 8); s.scale.set(H * c.width / c.height, H, 1); s.renderOrder = 9; s.userData.hs = [c.width / (h + 8), c.height / (h + 8)]; return s;
}

export function taoCanh(box, K, Q, { onChon, onToa, onRe, onKhu, gia, info }) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, M = new THREE.Matrix4(), O0 = M.clone().makeScale(0, 0, 0), P = K.ppm;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 8, 9000);
  scene.fog = new THREE.Fog(0xdbe4ea, 900, 2300);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa59f90, 1.9)); const sun = new THREE.DirectionalLight(0xffeccb, 2.3); sun.position.set(260, 260, 190); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .49; ctl.minDistance = 30; ctl.maxDistance = 1300; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const lam = o => new THREE.MeshLambertMaterial(o), phang = o => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });

  // ---- nền: phối cảnh tổng thể Vinhomes Ocean Park 1 (vin1/, dựng bằng tools/senique_vin1.py) hoặc ảnh vệ tinh Esri ----
  const nenV = new THREE.Group(), nenS = new THREE.Group(); scene.add(nenV, nenS); nenS.visible = false; let coVt = false, kieuNen = 'vin1', V1 = null, khuRong = false; const khuNhan = [];
  const dat = new THREE.Mesh(new THREE.CircleGeometry(2600, 48), phang({ color: 0x77806a })); dat.rotation.x = -Math.PI / 2; dat.position.y = -12; scene.add(dat);
  const tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous');
  const o4 = (z, ban, y, lech) => { const T = 2 * RR / 2 ** z, i0 = Math.floor((TAM[0] + RR) / T), j0 = Math.floor((RR - TAM[1]) / T), k = T / KM;
    for (let i = i0 - ban; i <= i0 + ban; i++) for (let j = j0 - ban; j <= j0 + ban; j++) {
      const cx = ((i + .5) * T - RR - TAM[0]) / KM, cz = (TAM[1] - (RR - (j + .5) * T)) / KM; if (Math.hypot(cx, cz) > (ban + .75) * k) continue;
      tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`, t => { toNuoc(t, z, i, j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
        const m = new THREE.Mesh(new THREE.PlaneGeometry(k + .2, k + .2), phang({ map: t, color: 0xf2efe8 })); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.renderOrder = -lech; nenS.add(m); can() }, undefined, () => {}) } };
  function nen(k) { kieuNen = k; const v = k === 'vin1'; nenV.visible = v; nenS.visible = !v; if (!v && !coVt) { coVt = true; o4(16, 3, -3, 4); o4(18, 2, -.5, 2) } canhNen(); can() }
  // tầm nhìn, sương và màu đất quanh theo từng nền
  function canhNen() { const v = kieuNen === 'vin1'; dat.material.color.setHex(v ? 0xdfe5d6 : 0x77806a); dat.scale.setScalar(v ? 3.2 : nhin ? 2.6 : 1); scene.fog.near = v ? 2000 : nhin ? 1200 : 900; scene.fog.far = v ? 7200 : nhin ? 5200 : 2300; if (!nhin) ctl.maxDistance = v ? 3600 : 1300 }
  // mọi tòa chung cư trong Ocean Park 1, mỗi tòa một khối tối màu hơn để Senique nổi lên
  function dungVin1(D) { V1 = D; D.nen.forEach((n, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(n.g.flatMap(p => [p[0], 0, p[1]]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
      tai.load('vin1/' + n.u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); const m = new THREE.Mesh(g, phang({ map: t, transparent: true, depthWrite: false })); m.position.y = -1.4 + i * .6; m.renderOrder = -4 + i; nenV.add(m); can() }) });
    const mai = lam({ color: 0xaeb3b5 }), nhom = {}, kieu = {}; const tuongCua = u => kieu[u.m + u.t] = kieu[u.m + u.t] || (() => { const m = matTien(r, u.m, u.t, D.mt[u.m]); m.addEventListener('xong', can); const v = lam({ map: m }); v.color.setRGB(1.34, 1.36, 1.38); return v })();
    for (const u of D.toa) { const m = new THREE.Mesh(khoi(u.p, u.h, D.mt[u.m][1]), [mai, tuongCua(u), mai]); m.userData = { kh: u }; nenV.add(m); bam.push(m); const c = giua(u.p); (nhom[u.k] = nhom[u.k] || []).push([...c, u.h]);
      if (u.ma) { const s = chu(`${u.ma} · ${u.t} tầng`, { cao: 6, nen: 'rgba(58,68,76,.92)' }); s.position.set(c[0], u.h + 7, c[1]); s.userData.px = 17; s.userData.gan = 1; nenV.add(s); khuNhan.push(s) } }
    for (const [k, v] of Object.entries(nhom)) { const s = chu(k, { cao: 9, nen: 'rgba(20,52,90,.94)' }), tb = i => v.reduce((a, b) => a + b[i], 0) / v.length; s.position.set(tb(0), Math.max(...v.map(a => a[2])) + 34, tb(1)); s.userData.px = W() < 820 ? 19 : 25; nenV.add(s); khuNhan.push(s) }
    const hop = new THREE.BoxGeometry(1, 1, 1); hop.translate(0, .5, 0); const non = new THREE.ConeGeometry(.7071, 1, 4); non.rotateY(Math.PI / 4); non.translate(0, .5, 0); const a = new THREE.InstancedMesh(hop, lam({ color: 0xefe9dd }), D.nha.length), b = new THREE.InstancedMesh(non, lam({ color: 0xa8705a }), D.nha.length), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -D.goc * RAD), p = new THREE.Vector3(), s = new THREE.Vector3();
    D.nha.forEach(([x, z, w, d, h], i) => { a.setMatrixAt(i, M.compose(p.set(x, -1, z), q, s.set(w, h + 1, d))); b.setMatrixAt(i, M.compose(p.set(x, h, z), q, s.set(w + 1, 2.8, d + 1))) }); nenV.add(a, b); can() }
  // nhãn giữ cỡ chữ trên màn hình: tên khu luôn hiện ở toàn cảnh, mã tòa chỉ hiện khi tới gần
  const vL = new THREE.Vector3(); function coNhan() { const f = 2 * Math.tan(cam.fov * Math.PI / 360) / H(), an = !!nhin || !!(cat && cat.t), xaT = cam.position.distanceTo(ctl.target);
    for (const s of khuNhan) { const d = s.getWorldPosition(vL).distanceTo(cam.position); s.visible = !an && (s.userData.gan ? d < 640 : d > 330); const h = s.userData.px * d * f; s.scale.set(h * s.userData.hs[0], h * s.userData.hs[1], 1) }
    for (const x of Object.values(T)) for (const s of x.ten.children) { const h = Math.max(11 / s.userData.hs[1] * 1.6, 0, (khuRong ? 20 : 0) * xaT * f); s.scale.set(h * s.userData.hs[0], h * s.userData.hs[1], 1) }
    // tên khu chồng nhau trên màn hình thì đẩy tên phía sau lên trên
    cam.updateMatrixWorld(); const o = []; for (const s of [...Object.values(T).flatMap(x => x.ten.visible ? x.ten.children : []), ...khuNhan.filter(s => s.visible && !s.userData.gan)].map(s => [s, s.getWorldPosition(vL).distanceTo(cam.position)]).sort((a, b) => a[1] - b[1]).map(a => a[0])) { const d = s.getWorldPosition(vL).distanceTo(cam.position), k = 1 / (d * f); vL.project(cam); const w = s.scale.x * k + 6, h = s.scale.y * k + 4, x = vL.x * W() / 2; let y = vL.y * H() / 2, n = 0; const y0 = y; for (let i = 0; i < o.length && n < 8; i++) { const [a, b, c, e] = o[i]; if (Math.abs(a - x) < (c + w) / 2 && Math.abs(b - y) < (e + h) / 2) { y = b + (e + h) / 2 + .5; n++; i = -1 } } s.center.set(.5, .5 - (y - y0) / (s.scale.y * k)); o.push([x, y, w, h]) } }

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

  // khối một căn: toạ độ ngang của ảnh mặt tiền tính theo trục tòa để các căn liền nhau thành một mặt đứng
  const khoiCan = (p, h) => { const g = khoi(p, h, 30, 13), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; for (let i = 0; i < U.count; i++) if (N.getY(i) < .5) { const doc = Math.abs(N.getX(i)) > .7; U.setX(i, doc ? P.getZ(i) / 13 : P.getX(i) / 30) } return g };

  // ---- ba tòa ----
  const mat = vanMat(r), mTop = lam({ color: 0xffffff }), mSide = lam({ map: mat }), mtS = [['senique', [37, 30, 4, 1]], ['senique-hoi', [34, 13, 4, 1]]].map(([k, c]) => { const x = matTien(r, k, 37, c); x.addEventListener('xong', can); const m = lam({ map: x }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n#ifdef USE_INSTANCING\nvMapUv.y = (instanceMatrix[3].y - ${(Y0 - FH).toFixed(2)} + position.y) / ${(37 * FH).toFixed(2)};\n#endif`) }; return m }), mCu = [mTop, mSide, mSide], mThat = [mTop, ...mtS], dongM = new THREE.MeshStandardMaterial({ color: 0xc99a55, metalness: .4, roughness: .45 }), T = {}, bam = [], vt = {}, CO = {};
  for (const [t, k] of Object.entries(K.toa)) {
    const G = new THREE.Group(); G.position.set(k.x, 0, k.z); G.rotation.y = k.goc * RAD; scene.add(G);
    const m = p => p.map(([x, z]) => [x / P + k.x0, z / P + k.y0]), vien = m(k.vien), F = Object.fromEntries(k.tang), N2 = 37;
    const de = new THREE.Mesh(dung(lui(vien, -.6), Y0 - .25), [lam({ color: 0xb9ad9b }), lam({ map: mat, color: 0xe8c58f })]); G.add(de); de.userData = { t }; bam.push(de);
    const loi = new THREE.InstancedMesh(dung(lui(vien, .9), FH), lam({ color: 0x6b625a }), N2 - 1); for (let n = 2; n <= N2; n++) loi.setMatrixAt(n - 2, M.makeTranslation(0, caoDo(n), 0)); loi.userData = { t }; G.add(loi); bam.push(loi);
    const nhom = {}; for (const [f, mb] of k.tang) for (const c of k.mau[mb]) { const ma = `${t}.${String(f).padStart(2, '0')}.${c[0]}`, l = K.loai[c[2]].nhom; CO[ma] = l; vt[ma] = [];
      const bo = (h, n) => { const u = nhom[h] = nhom[h] || { h, ds: [] }; vt[ma].push([u, u.ds.length, n]); u.ds.push({ ma, n, l }) }; bo(c[1], f); if (c[4] != null) bo(c[4], f + 1) }
    const us = Object.values(nhom); for (const u of us) { u.p = m(k.hinh[u.h]); const im = u.im = new THREE.InstancedMesh(khoiCan(lui(u.p, .02), FH), mThat, u.ds.length); u.ds.forEach((d, i) => im.setMatrixAt(i, M.makeTranslation(0, caoDo(d.n), 0))); im.userData = { u, t }; G.add(im); bam.push(im) }
    // vương miện mái: khung kim loại màu đồng
    const ng = new THREE.Group(); G.add(ng); const yM = caoDo(38); ng.position.y = yM;
    const mai = new THREE.Mesh(dung(lui(vien, .4), .5), lam({ color: 0xa79c8e })); ng.add(mai);
    const nan = []; vien.forEach((s, i) => { const e = vien[(i + 1) % vien.length], d = Math.hypot(e[0] - s[0], e[1] - s[1]), n = Math.max(1, Math.round(d / 1.7)); for (let q = 0; q < n; q++) nan.push([s[0] + (e[0] - s[0]) * q / n, s[1] + (e[1] - s[1]) * q / n]) });
    const q = new THREE.InstancedMesh(new THREE.BoxGeometry(.34, 4.4, .34), dongM, nan.length); nan.forEach(([x, z], i) => q.setMatrixAt(i, M.makeTranslation(x, 2.2, z))); ng.add(q);
    const s = hinh(vien); s.holes.push(new THREE.Path(lui(vien, .8).map(([x, z]) => new THREE.Vector2(x, -z)))); const eg = new THREE.ExtrudeGeometry(s, { depth: .55, bevelEnabled: false }); eg.rotateX(-Math.PI / 2); const vg = new THREE.Mesh(eg, dongM); vg.position.y = 4.4; ng.add(vg);
    const ten = new THREE.Group(); ten.position.set(k.x, yM + (t === 'S1' ? 28 : 17), k.z); scene.add(ten);
    const mb = new THREE.Group(); G.add(mb); T[t] = { t, k, G, m, vien, F, us, loi, ng, ten, mb, de };
  }
  let dung1 = '', cat = null, loc = null, tam = [], chonO = null, dangMa = null;
  const chonM = phang({ color: 0xe31b23, transparent: true, opacity: .68, depthWrite: false });
  const tt = ma => Q.available[ma] ? 'con' : Q.check[ma] ? 'check' : Q.sold[ma] ? 'ban' : 'na';

  function toMau() { const X = new THREE.Color(), mo = new THREE.Color(0xdad7d1);
    // chưa lọc: mặt tiền thật, căn có trong bảng hàng nhuộm màu; đang lọc: mặt đứng sáng để căn khớp nổi màu
    for (const { us } of Object.values(T)) for (const u of us) { u.im.material = loc ? mCu : mThat; u.ds.forEach((d, i) => { const s = tt(d.ma); X.setHex(MAU[s] ?? MAU_LOAI[d.l]); if (!loc) { if (s === 'na') X.setRGB(1.7, 1.68, 1.66); else X.multiplyScalar(2.4) } else { if (!loc.has(d.ma)) X.lerp(mo, .84); else if (s === 'na') X.setHex(0x2f78ee) } u.im.setColorAt(i, X) }); u.im.instanceColor.needsUpdate = true }
    for (const x of Object.values(T)) { x.ten.children.forEach(s => { s.material.map.dispose(); s.material.dispose() }); x.ten.clear(); const ds = Object.keys(CO).filter(a => a.startsWith(x.t + '.')), n = loc ? ds.filter(a => loc.has(a)).length : ds.length, c = ds.filter(a => Q.available[a]).length;
      x.ten.add(chu([x.k.ten, c && !loc ? `còn ${c} căn` : `${n.toLocaleString('vi-VN')} căn${loc ? ' khớp' : ''}`], { cao: 11, nen: 'rgba(227,27,35,.95)' })) } can() }
  function apDung() { nhanBoi.visible = !(cat && cat.t); chonM.opacity = cat ? .34 : .68;
    for (const x of Object.values(T)) { const c = cat ? cat.n : 0; x.ng.visible = !c; x.ten.visible = !cat && (!dung1 || dung1 === x.t); x.loi.count = c ? c - 1 : 36;
      for (const u of x.us) { u.ds.forEach((d, i) => u.im.setMatrixAt(i, c && d.n > c ? O0 : M.makeTranslation(0, caoDo(d.n), 0))); u.im.instanceMatrix.needsUpdate = true; u.im.boundingSphere = null } } can() }
  // ảnh mặt bằng: bản vừa cho mọi tòa, bản nét nhất cho tòa đang xem
  const tep = new Map();
  function anhMb(u, net) { const ma = u + (net ? '#net' : ''); if (tep.has(ma)) { const v = tep.get(ma); tep.delete(ma); tep.set(ma, v); return v }
    const v = new Promise((ok, hong) => { const i = new Image(); i.onload = () => { let g = i; if (!net) { g = document.createElement('canvas'); g.width = i.naturalWidth >> 1; g.height = i.naturalHeight >> 1; const x = g.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, g.width, g.height) }
      const t = new THREE.Texture(g); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); t.needsUpdate = true; ok(t) }; i.onerror = hong; i.src = u });
    v.catch(() => tep.delete(ma)); tep.set(ma, v); return v }
  function donAnh(dung) { for (const [ma, v] of [...tep]) { const net = ma.endsWith('#net'); if (dung.has(ma) || (!net && tep.size <= 7)) continue; tep.delete(ma); v.then(t => t.dispose()).catch(() => {}) } }
  let lan = 0;
  // thẻ căn kiểu bản vẽ: nằm phẳng trên mặt sàn, xếp thẳng một hàng mỗi bên, đường gióng thẳng vào căn
  const vN = new THREE.Vector3(), chieuN = mb => p => { vN.set(p[0], .2, p[1]); mb.localToWorld(vN).project(cam); return [(vN.x + 1) / 2 * W(), (1 - vN.y) / 2 * H()] };
  const vachM = phang({ color: 0xffffff, side: THREE.DoubleSide, depthWrite: false }), vuong = new THREE.PlaneGeometry(1, 1); vuong.rotateX(-Math.PI / 2);
  const PX = 44, XANH = { na: '#1f7a63', con: '#0f9d4f', check: '#c58a00', ban: '#6d7378' };
  function anhThe(u, doc) { const w = doc ? 14.6 : 7.6, h = doc ? 7 : u.gia ? 8.2 : 6.7, c = document.createElement('canvas'); c.width = w * PX; c.height = h * PX; const x = c.getContext('2d'), f = (t, dam, co, cx, cy, m, rong) => { let z = co * PX; x.font = `${dam} ${z}px "Be Vietnam Pro",sans-serif`; const q = x.measureText(t).width; if (q > rong * PX) { z *= rong * PX / q; x.font = `${dam} ${z}px "Be Vietnam Pro",sans-serif` } x.fillStyle = m; x.fillText(t, cx * PX, cy * PX) };
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); const nen = u.ma === dangMa ? '#e31b23' : u.khop ? '#1d5fd1' : u.nhat ? '#e9ecea' : XANH[u.tt], CM = u.nhat && u.ma !== dangMa ? '#1d2023' : '#fff', G = .16;
    const o = (y, cao, m) => { x.fillStyle = m; x.beginPath(); x.roundRect(G * PX, y * PX, (w - 2 * G) * PX, cao * PX, .35 * PX); x.fill() };
    if (doc) { o(G, 3.5, nen); f(u.ma, 800, 2.9, w / 2, 2, CM, w - 1); if (u.gia) { f(u.gia, 800, 2.4, w * .76, 5.35, '#0f7a43', w * .44); f(u.tt1, 700, 2.4, w * .27, 5.35, '#1d2023', w * .46) } else f(u.tren ? u.tt1 + ' tầng trên' : u.tt1, 700, 2.7, w / 2, 5.35, '#1d2023', w - 1) }
    else { o(G, 3.25, nen); f(u.ma, 800, 1.55, w / 2, 1.2, CM, w - .8); f(u.loai, 500, 1.12, w / 2, 2.6, CM, w - .8); f(u.tt1, 700, 1.35, w / 2, 4.28, '#1d2023', w - .8); x.fillStyle = '#b9beba'; x.fillRect(.5 * PX, 5.06 * PX, (w - 1) * PX, 3); f(u.tt2, 500, 1.25, w / 2, 5.85, '#1d2023', w - .8); if (u.gia) { x.fillStyle = '#dff5e7'; x.fillRect(G * PX, 6.6 * PX, (w - 2 * G) * PX, 1.45 * PX); f(u.gia, 800, 1.4, w / 2, 7.35, '#0f7a43', w - .8) } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return { t, w, h } }
  // mép căn tại hoành độ x, phía hàng thẻ
  const mepCan = (p, x, tr) => { const z = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if ((a[0] > x) !== (b[0] > x)) z.push(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])) }); return z.length ? (tr ? Math.min(...z) : Math.max(...z)) : null };
  function xepThe(x) { const g = x.the; if (!g) return; g.traverse(o => { if (o.userData.rieng) { o.material.map.dispose(); o.material.dispose() } }); g.clear(); const q = x.q, doc = Math.abs(q) === 90, zs = x.vien.map(v => v[1]), z0 = Math.min(...zs), z1 = Math.max(...zs);
    for (const tr of [true, false]) { const ds = x.nhan.filter(u => u.tr === tr).sort((a, b) => a.g[0] - b.g[0]); if (!ds.length) continue; const A = ds.map(u => ({ u, ...anhThe(u, doc && W() < 820 && !!cat.t) })), bc = (doc ? A[0].h : A[0].w) + .28, cum = [];
      // căn sát nhau thì dàn đều thành hàng, tâm hàng vẫn ở giữa các căn của nó
      A.forEach(v => { let c = { ds: [v], p: v.u.g[0] }; for (;;) { c.q = c.p - c.ds.length * bc / 2; const t = cum[cum.length - 1]; if (!t || t.q + t.ds.length * bc <= c.q + .01) break; cum.pop(); c = { ds: [...t.ds, ...c.ds], p: (t.p * t.ds.length + c.p * c.ds.length) / (t.ds.length + c.ds.length) } } cum.push(c) });
      const mepH = tr ? z0 - 3.2 : z1 + 3.2;
      const doan = (a, b, c, d) => { const m = new THREE.Mesh(vuong, vachM), k = .2; m.scale.set(Math.abs(c - a) + k, 1, Math.abs(d - b) + k); m.position.set((a + c) / 2, .2, (b + d) / 2); m.renderOrder = 5; g.add(m) };
      cum.forEach(c => c.ds.forEach((v, i) => { const X = c.q + (i + .5) * bc, u = v.u, xs = u.p.map(a => a[0]), x0 = Math.min(...xs) + .7, x1 = Math.max(...xs) - .7, xg = Math.max(x0, Math.min(x1, X)), zm = mepCan(u.p, xg, tr) ?? (tr ? Math.min(...u.p.map(a => a[1])) : Math.max(...u.p.map(a => a[1])));
        const dz = (doc ? v.w : v.h) / 2, Z = tr ? mepH - dz : mepH + dz, e = tr ? mepH + 1.3 : mepH - 1.3; if (Math.abs(xg - X) < .05) doan(X, zm + (tr ? .5 : -.5), X, mepH); else { doan(xg, zm + (tr ? .5 : -.5), xg, e); doan(xg, e, X, e); doan(X, e, X, mepH) }
        const m = new THREE.Mesh(vuong, new THREE.MeshBasicMaterial({ map: v.t, toneMapped: false, fog: false, side: THREE.DoubleSide })); m.scale.set(v.w, 1, v.h); m.rotation.y = q * RAD; m.position.set(X, .25, Z); m.renderOrder = 6; m.userData = { ma: u.ma, t: x.t, rieng: 1 }; g.add(m) })) }
  }
  const huongD = new THREE.Vector3(), huongU = new THREE.Vector3();
  // thẻ luôn quay chữ về phía người xem; xa quá không đọc được thì ẩn cho gọn
  function xoayThe() { if (!cat || nhin) return; cam.updateMatrixWorld(); const e = cam.matrixWorld.elements; huongD.set(e[8] - e[4], 0, e[10] - e[6]); const f = H() / 2 / Math.tan(cam.fov * Math.PI / 360);
    const gan = cat.t || Object.values(T).map(x => [Math.hypot(x.k.x - ctl.target.x, x.k.z - ctl.target.z), x.t]).sort((a, b) => a[0] - b[0])[0][1];
    for (const x of Object.values(T)) { if (!x.the) continue; x.mb.getWorldPosition(huongU); const hien = gan === x.t && (!!cat.t || f / Math.max(1, huongU.distanceTo(cam.position)) > 4.2); x.the.visible = hien; if (!hien) continue;
      const a = Math.atan2(huongD.x, huongD.z) / RAD - x.k.goc, l = ((a - (x.q ?? 1e3)) % 360 + 540) % 360 - 180; if (x.q == null || Math.abs(l) > 55) { const q = Math.round(a / 90) * 90; x.q = ((q % 360) + 540) % 360 - 180; if (x.q === -180) x.q = 180; xepThe(x); ve = true } } }
  const bangTen = {}; for (const x of Object.values(T)) { const b = document.createElement('button'); b.type = 'button'; b.className = 'bangT'; b.hidden = true; b.onclick = () => onToa(x.t); box.append(b); bangTen[x.t] = b }
  const anTen = v => { for (const b of Object.values(bangTen)) b.hidden = v }, trongP = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c };
  function xepN() { if (!cat || nhin) return; if (cat.t) return; if (Object.values(T).some(x => x.the && x.the.visible)) { anTen(true); truocN = ''; return }
    // đang xoay thì tạm ẩn, dừng lại mới xếp
    const nay = cam.position.toArray().concat(ctl.target.toArray()).map(v => v.toFixed(1)).join(); if (nay !== truocN) { truocN = nay; anTen(true); clearTimeout(henN); henN = setTimeout(can, 160); return }
    // toàn cảnh: bảng tên tòa đứng ngoài mặt bằng của cả ba tòa
    const X = Object.values(T), vi = X.map(x => x.vien.map(chieuN(x.mb))), bb = box.getBoundingClientRect(), chan = [...['toaBar', 'tangTt', 'tang', 'locBar', 'tmh', 'nenBar'].map(i => document.getElementById(i)), box.querySelector('.lc')].filter(e => e && e.offsetWidth).map(e => { const q = e.getBoundingClientRect(); return [q.left - bb.left - 4, q.top - bb.top - 4, q.right - bb.left + 4, q.bottom - bb.top + 4] }), dat = [];
    const cham = q => chan.concat(dat).some(o => q[0] < o[2] && q[2] > o[0] && q[1] < o[3] && q[3] > o[1]), che = q => vi.some(p => { for (let i = 0; i <= 12; i++) for (let j = 0; j <= 4; j++) if (trongP(p, q[0] + (q[2] - q[0]) * i / 12, q[1] + (q[3] - q[1]) * j / 4)) return true; return false });
    X.forEach((x, i) => { const b = bangTen[x.t]; b.hidden = false; const w = b.offsetWidth, h = b.offsetHeight, v = vi[i], tr = v.reduce((a, p) => p[1] < a[1] ? p : a), du = v.reduce((a, p) => p[1] > a[1] ? p : a), cx = v.reduce((s, p) => s + p[0], 0) / v.length, x0 = Math.min(...v.map(p => p[0])), x1 = Math.max(...v.map(p => p[0])); let o = null;
      for (let k = 0; k < 9 && !o; k++) for (const [a, c] of [[tr[0], tr[1] - h / 2 - 30 - k * 10], [cx, tr[1] - h / 2 - 30 - k * 10], [x1 + w / 2 + 8 + k * 10, tr[1]], [x0 - w / 2 - 8 - k * 10, tr[1]], [du[0], du[1] + h / 2 + 34 + k * 10], [cx, du[1] + h / 2 + 34 + k * 10]]) { const q = [a - w / 2 - 3, c - h / 2 - 3, a + w / 2 + 3, c + h / 2 + 3]; if (q[0] < 0 || q[1] < 0 || q[2] > W() || q[3] > H() || cham(q) || che(q)) continue; o = [a, c, q]; break }
      if (!o) { b.hidden = true; return } dat.push(o[2]); b.style.transform = `translate(${Math.round(o[0] - w / 2)}px,${Math.round(o[1] - h / 2)}px)` });
  }
  let henN = 0, truocN = '';

  function matBang() { const l0 = ++lan; tam = []; anTen(true); truocN = '';
    for (const x of Object.values(T)) { x.mb.traverse(o => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose() } else if (o.userData.rieng) { o.material.map.dispose(); o.material.dispose() } else if (o.isMesh && o.geometry !== vuong) { o.geometry.dispose(); o.material.dispose() } }); x.mb.clear(); x.the = null; x.q = null } if (!cat) { donAnh(new Set()); return }
    const dungA = new Set();
    for (const x of Object.values(T)) { const { k, mb, t } = x, chinh = cat.t === t, tep1 = x.F[cat.n], ds = dsTang(K, t, cat.n), soCan = (k.mau[tep1] || []).length; mb.position.y = caoDo(cat.n) + FH;
      const g = new THREE.ShapeGeometry(hinh(lui(x.vien, -.45))), gp = g.attributes.position, gu = g.attributes.uv; for (let i = 0; i < gp.count; i++) gu.setXY(i, (gp.getX(i) - k.x0) * P / k.w, 1 + (gp.getY(i) + k.y0) * P / k.h); g.rotateX(-Math.PI / 2);
      const mt = phang({ color: 0xffffff, side: THREE.DoubleSide }), me = new THREE.Mesh(g, mt); me.position.y = .06; mb.add(me);
      if (tep1) { const u = `mat-bang/${t}-${tep1}.webp`, gan = q => { if (l0 === lan) { mt.map = q; mt.needsUpdate = true; can() } }; dungA.add(u); anhMb(u).then(gan).then(() => { if (chinh && l0 === lan) { dungA.add(u + '#net'); return anhMb(u, true).then(gan) } }).catch(() => {}) }
      x.nhan = []; if (!cat.t) bangTen[t].textContent = W() < 820 ? k.ten : `${k.ten}, tầng ${cat.n}${tep1 ? '' : ' (tiện ích)'}`;
      for (const [c, h, ma, tren] of ds) { const s = tt(ma), p = x.m(k.hinh[h]), ge = new THREE.ShapeGeometry(hinh(lui(p, .12))); ge.rotateX(-Math.PI / 2); const khop = !!loc && loc.has(ma);
        const f = new THREE.Mesh(ge, phang({ color: khop ? 0x2f78ee : { con: 0x18b862, check: 0xf2b51f, ban: 0x30353a, na: 0xffffff }[s], transparent: true, opacity: khop ? .3 : { con: .36, check: .36, ban: .5, na: 0 }[s], depthWrite: false })); f.position.y = .12; f.renderOrder = 3; f.userData = { ma, t }; mb.add(f); tam.push(f);
        if (cat.t && !chinh) continue; const a = Q.available[ma], i = info(ma, tren), g1 = giua(p), xs = p.map(v => v[0]), zs = p.map(v => v[1]), gi = Math.abs((Math.min(...xs) + Math.max(...xs)) / 2) < 28.6;
        x.nhan.push({ ma, p, g: g1, tr: (Math.min(...zs) + Math.max(...zs)) / 2 < k.hl[gi ? 1 : 0] / P + k.y0, tren, loai: tren ? i.nhom + ' tầng trên' : i.nhom, tt1: i.dt + ' m²', tt2: i.gfa ? i.gfa + ' m²' : '', tt: s, gia: s === 'con' && a.gia ? gia(a.gia) + ' tỷ' : '', khop, nhat: !!loc && !khop }) }
      if (x.nhan.length) { x.the = new THREE.Group(); mb.add(x.the) } }
    window.SangCan?.tam(tam, dangMa);
    donAnh(dungA) }
  // đứng ở ban công căn, đúng cao độ tầng, nhìn ra theo hướng mặt thoáng
  let xa = null, nhin = null;
  const PHIA = { 'Tây Bắc': [0, -1], 'Đông Nam': [0, 1], 'Tây Nam': [-1, 0], 'Đông Bắc': [1, 0] };
  function xemView(ma, h, huong) { const x = T[ma.slice(0, 2)], p = x.m(x.k.hinh[h]), [cx, cz] = giua(p), [ux, uz] = PHIA[huong], a = x.k.goc * RAD, xoay = (q, w) => [q * Math.cos(a) + w * Math.sin(a), -q * Math.sin(a) + w * Math.cos(a)];
    const xs = p.map(v => v[0]), zs = p.map(v => v[1]), lx = ux ? (ux < 0 ? Math.min(...xs) : Math.max(...xs)) + ux * 2.2 : cx, lz = uz ? (uz < 0 ? Math.min(...zs) : Math.max(...zs)) + uz * 2.2 : cz;
    const [wx, wz] = xoay(lx, lz), [dx, dz] = xoay(ux, uz), y = caoDo(+ma.slice(3, 5)) + 1.6, mat1 = new THREE.Vector3(x.k.x + wx, y, x.k.z + wz); nhin = { ma, huong }; anTen(true); cancelAnimationFrame(bay);
    if (!xa && kieuNen !== 'vin1') { xa = true; o4(14, 2, -8, 6) }
    for (const t of Object.values(T)) { t.mb.visible = false; t.ten.visible = false; t.ng.visible = true; t.loi.count = 36; for (const u of t.us) { u.ds.forEach((d, i) => u.im.setMatrixAt(i, M.makeTranslation(0, caoDo(d.n), 0))); u.im.instanceMatrix.needsUpdate = true; u.im.boundingSphere = null } } if (chonO) chonO.visible = false;
    nhanBoi.visible = false; cam.clearViewOffset(); cam.fov = W() / H() < .85 ? 70 : 52; cam.near = 1.5; cam.far = 8000; cam.updateProjectionMatrix(); canhNen();
    ctl.minDistance = .5; ctl.maxDistance = 3; ctl.minPolarAngle = Math.PI * .3; ctl.maxPolarAngle = Math.PI * .56; ctl.enableZoom = ctl.enablePan = false; ctl.rotateSpeed = -.35;
    cam.position.copy(mat1); ctl.target.copy(mat1).add(new THREE.Vector3(dx, -.13, dz)); ctl.update(); can() }
  function thoiNhin() { if (!nhin) return; nhin = null; cam.fov = 34; cam.near = 8; cam.far = 9000; cam.updateProjectionMatrix(); nhanBoi.visible = true; ctl.minDistance = 30; canhNen(); ctl.minPolarAngle = 0; ctl.maxPolarAngle = Math.PI * .49; ctl.enableZoom = ctl.enablePan = true; ctl.rotateSpeed = 1; for (const t of Object.values(T)) t.mb.visible = true }
  function danhDau(ma) { dangMa = ma; if (cat) window.SangCan?.tam(tam, ma); if (cat) for (const x of Object.values(T)) if (x.the && x.q != null) xepThe(x); if (chonO) { chonO.parent.remove(chonO); chonO.children.forEach(c => c.geometry.dispose()); chonO = null } const v = ma && vt[ma];
    if (v) { const x = T[ma.slice(0, 2)]; chonO = new THREE.Group(); for (const [u, , n] of v) { if (cat && n !== cat.n) continue; const o = new THREE.Mesh(dung(lui(u.p, cat ? .12 : -.2), cat ? .05 : FH + .1), chonM); o.position.y = cat ? caoDo(n) + FH + .16 : caoDo(n) - .05; o.renderOrder = 4; chonO.add(o) } x.G.add(chonO) } can() }
  let bay = 0;
  function bayToi(a1, v, ngay) { cancelAnimationFrame(bay); const a = ctl.target.clone(), b = cam.position.clone(), c = new THREE.Vector3(...a1), d = new THREE.Vector3(...v), t0 = performance.now();
    if (ngay || matchMedia('(prefers-reduced-motion:reduce)').matches) { ctl.target.copy(c); cam.position.copy(d); can(); return }
    const s = t => { const k = Math.min(1, Math.max(0, (t - t0) / 750)), e = k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2; ctl.target.lerpVectors(a, c, e); cam.position.lerpVectors(b, d, e); can(); if (k < 1) bay = requestAnimationFrame(s) }; bay = requestAnimationFrame(s) }
  function gocNhin(ngay) { const as = cam.aspect, vg = Math.tan(cam.fov * Math.PI / 360);
    if (cat) { const ds = cat.t ? [T[cat.t]] : Object.values(T), y = caoDo(cat.n) + FH, doc = as < .85, e = W() < 820 ? { l: 70, r: 10, t: cat.t ? 168 : 180, b: 108 } : { l: cat.t ? 84 : 100, r: cat.t ? 14 : 40, t: W() < 1000 ? 172 : 122, b: cat.t ? 62 : 70 };
      const g = (cat.t ? T[cat.t].k.goc : -57) * RAD - (doc && cat.t ? Math.PI / 2 : 0), ng = (cat.t ? (doc ? 74 : 70) : 46) * RAD, ht = new THREE.Vector3(Math.sin(g) * Math.cos(ng), Math.sin(ng), Math.cos(g) * Math.cos(ng));
      const khung = x => { if (!cat.t) return x.vien; const X = x.vien.map(v => v[0]), Z = x.vien.map(v => v[1]), n = doc ? 18 : 10.4; return [Math.min(...X), Math.max(...X)].flatMap(a => [Math.min(...Z) - n, Math.max(...Z) + n].map(b => [a, b])) };
      const diem = ds.flatMap(x => khung(x).map(([a, b]) => new THREE.Vector3(a, y, b).applyAxisAngle(new THREE.Vector3(0, 1, 0), x.k.goc * RAD).add(new THREE.Vector3(x.k.x, 0, x.k.z))));
      
      // lùi máy vừa đủ để mọi đỉnh mặt bằng nằm gọn trong khoảng trống giữa các nút
      const c2 = new THREE.PerspectiveCamera(cam.fov, as, 8, 5200), tam1 = diem.reduce((q, p) => q.add(p), new THREE.Vector3()).divideScalar(diem.length); tam1.y = y; let D = 300; const p2 = new THREE.Vector3(), ph = new THREE.Vector3(Math.cos(g), 0, -Math.sin(g)), tr = new THREE.Vector3(-Math.sin(g), 0, -Math.cos(g));
      for (let i = 0; i < 24; i++) { c2.position.copy(tam1).addScaledVector(ht, D); c2.lookAt(tam1); c2.updateMatrixWorld(); let a0 = 9, a1 = -9, b0 = 9, b1 = -9; for (const p of diem) { p2.copy(p).project(c2); a0 = Math.min(a0, p2.x); a1 = Math.max(a1, p2.x); b0 = Math.min(b0, p2.y); b1 = Math.max(b1, p2.y) }
        const k = Math.max((a1 - a0) / (2 * (W() - e.l - e.r) / W()), (b1 - b0) / (2 * (H() - e.t - e.b) / H())); const mx = (a0 + a1) / 2 - (e.l - e.r) / W(), my = (b0 + b1) / 2 - (e.b - e.t) / H(); tam1.addScaledVector(ph, mx * D * vg * as * .9); tam1.addScaledVector(tr, my * D * vg / Math.sin(ng) * .9); D *= 1 + (k - 1) * .8 }
      return bayToi(tam1.toArray(), tam1.clone().addScaledVector(ht, D).toArray(), ngay) }
    if (dung1) { const { k } = T[dung1], D = Math.max(305, 84 / (vg * as)), s = dung1 === 'S1' ? -1 : 1, g = k.goc * RAD + (s < 0 ? Math.PI : 0) + .5; return bayToi([k.x, 68, k.z], [k.x + Math.sin(g) * D, 68 + D * .3, k.z + Math.cos(g) * D], ngay) }
    if (khuRong) { const D = Math.max(1500, (as < .9 ? 820 : 1000) / (vg * as)); return bayToi([-640, 0, 400], [-640 + D * .56, D * .62, 400 + D * .56], ngay) }
    const hep = as < .9, D = Math.max(545, (hep ? 158 : 136) / (vg * as)), a = hep ? 62 : 74, z = hep ? 26 : 6; bayToi([-16, a, z], [-16 + D * .94, a + D * .44, z + D * .1], ngay) }
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let xuong = null;
  const bat = e => { if (nhin) return null; const b = r.domElement.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam);
    if (cat) { const the = Object.values(T).filter(x => x.the && x.the.visible).flatMap(x => x.the.children.filter(o => o.userData.ma)), h = ray.intersectObjects([...the, ...tam], false)[0]; if (h) return { ma: h.object.userData.ma, t: h.object.userData.t } }
    const h = ray.intersectObjects(nenV.visible ? bam : bam.filter(o => !o.userData.kh), false)[0]; if (!h) return null; const d = h.object.userData; if (d.kh) return { kh: d.kh }; return d.u ? { ma: d.u.ds[h.instanceId].ma, t: d.t } : { t: d.t } };
  const el = r.domElement;
  el.addEventListener('pointerdown', e => { cancelAnimationFrame(bay); xuong = [e.clientX, e.clientY] });
  el.addEventListener('wheel', () => cancelAnimationFrame(bay), { passive: true });
  el.addEventListener('pointerup', e => { if (xuong && Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) < 7) { const a = bat(e); if (a && a.kh) onKhu(a.kh); else if (a && a.ma) onChon(a.ma); else if (a) onToa(a.t) } xuong = null });
  let treo = 0; el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; clearTimeout(treo); treo = setTimeout(() => { const a = bat(e); onRe(a && a.ma, e) }, 16) }); el.addEventListener('pointerleave', () => { clearTimeout(treo); onRe(null) });
  new ResizeObserver(() => { if (!box.clientWidth) return; r.setSize(W(), H()); cam.aspect = W() / H(); if (cat && !nhin) gocNhin(true); cam.updateProjectionMatrix(); can() }).observe(box);
  toMau(); apDung(); canhNen(); gocNhin(true); fetch('vin1/vin1.json?v=2').then(q => q.json()).then(dungVin1).catch(() => nen('vt'));
  let thay = true; new IntersectionObserver(x => { thay = x[0].isIntersecting; can() }).observe(box);
  (function lap() { requestAnimationFrame(lap); if (!thay) return; ctl.update(); if (ve) { ve = false; xoayThe(); coNhan(); r.render(scene, cam); xepN() } })();
  return { cam, ctl, r, scene, danhDau, dung(v) { thay = !v; can() }, capNhat(q) { Q = q; toMau(); if (!nhin) { apDung(); matBang() } },
    xemView, nen, get kieuNen() { return kieuNen }, get vin1() { return V1 }, khu() { thoiNhin(); khuRong = true; dung1 = ''; cat = null; matBang(); apDung(); gocNhin(); danhDau(dangMa) }, toa(t, ngay) { khuRong = false; thoiNhin(); dung1 = t || ''; cat = null; matBang(); apDung(); gocNhin(ngay); danhDau(dangMa) },
    catTang(t, n, ngay) { khuRong = false; thoiNhin(); dung1 = t || ''; cat = { t: t || '', n }; matBang(); apDung(); gocNhin(ngay); danhDau(dangMa) },
    loc(v) { loc = v; toMau(); if (!nhin) matBang() }, get cat() { return cat } };
}
// căn hiện trên mặt bằng tầng f: căn của tầng và phần tầng trên của căn duplex, penthouse ở tầng dưới
export function dsTang(K, t, f) { const k = K.toa[t], F = k.F || (k.F = Object.fromEntries(k.tang)), p = n => String(n).padStart(2, '0');
  return [...(k.mau[F[f]] || []).map(c => [c[0], c[1], `${t}.${p(f)}.${c[0]}`, 0]), ...(k.mau[F[f - 1]] || []).filter(c => c[4] != null).map(c => [c[0], c[4], `${t}.${p(f - 1)}.${c[0]}`, 1])] }
