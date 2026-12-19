// Sa bàn 3D Sunshine Green Iconic trên ảnh vệ tinh Esri.
// Ranh dự án và khối 4 tòa A, B, C, D lấy theo OpenStreetMap (tổng diện tích 4 khối ≈ diện tích xây dựng 7.005 m² chủ đầu tư công bố).
// 15 tầng nổi: tầng 1 – 3 khối đế (cao minh họa 4,5 m), tầng 4 – 15 căn hộ (cao minh họa 3,3 m). Chủ đầu tư không công bố chiều cao tầng.
// Nạp three qua bản +esm của jsDelivr: không cần importmap (iPhone iOS cũ chưa hỗ trợ importmap).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm';
import { toNuoc } from '/assets/mat-nuoc.js?v=16';
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h) };
const RAD = Math.PI / 180, RR = 20037508.342789244, FH = 3.3, NT = 15;
const DE = [0, 4.5, 9, 13.5];                                        // mặt sàn tầng 1, 2, 3, 4
export const caoDo = n => n <= 4 ? DE[n - 1] : DE[3] + (n - 4) * FH;  // mặt sàn tầng n
export const CAO = caoDo(NT + 1);                                     // mái tầng 15

const hinh = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
const dung = (p, h) => { const g = new THREE.ExtrudeGeometry(hinh(p), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g };
const giua = p => { let s = 0, x = 0, y = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c }); return [x / s / 3, y / s / 3] };

function vanMat(r) {       // mặt đứng một tầng căn hộ: kính, ban công trồng cây (Vertical Garden)
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#e1dccf'; x.fillRect(0, 108, 256, 20);
  const kinh = a => { x.fillStyle = '#2f3d47'; x.fillRect(a, 14, 108, 94); x.fillStyle = '#7f9db0'; x.fillRect(a + 4, 18, 48, 86); x.fillStyle = '#6a889b'; x.fillRect(a + 56, 18, 48, 86); x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.moveTo(a + 8, 104); x.lineTo(a + 34, 18); x.lineTo(a + 46, 18); x.lineTo(a + 20, 104); x.fill() };
  kinh(8); kinh(136); x.fillStyle = '#4f8a3c'; for (let a = 0; a < 256; a += 9) { x.beginPath(); x.arc(a + 4, 100, 7, 0, 7); x.fill() } x.fillStyle = '#6fae4f'; x.fillRect(0, 96, 256, 8); x.fillStyle = '#ffffff'; x.fillRect(124, 0, 8, 128); x.fillRect(0, 0, 256, 6);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 9, 1 / FH); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
function vanDe(r) {        // khối đế thương mại: kính cao, khung đồng
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#2b3a33'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#8db0c2'; x.fillRect(6, 10, 54, 112); x.fillStyle = '#7499ad'; x.fillRect(68, 10, 54, 112); x.fillStyle = '#e9e6de'; x.fillRect(0, 0, 128, 8); x.fillRect(62, 0, 4, 128);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 6, 1 / 5); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function chu(dong, o = {}) {
  dong = [].concat(dong); const h = 64, pad = o.pad ?? 26, c = document.createElement('canvas'), x = c.getContext('2d'), f = i => `800 ${h * (i ? .48 : .62)}px "Be Vietnam Pro",sans-serif`;
  let w = 0; dong.forEach((t, i) => { x.font = f(i); w = Math.max(w, x.measureText(t).width) }); const lh = h * .66;
  c.width = Math.ceil(w + pad * 2); c.height = h + 8 + lh * (dong.length - 1);
  x.fillStyle = o.nen || 'rgba(20,33,61,.92)'; x.beginPath(); x.roundRect(2, 2, c.width - 4, c.height - 4, 18); x.fill();
  x.fillStyle = o.chu || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; dong.forEach((t, i) => { x.font = f(i); x.fillText(t, c.width / 2, (h + 8) / 2 + 2 + i * lh) });
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, toneMapped: false, fog: false })), H = (o.cao || 7) * c.height / (h + 8); s.scale.set(H * c.width / c.height, H, 1); s.renderOrder = 9; return s;
}
function chuDat(t, goc, cao = 8) {   // tên đường nằm trên mặt đất
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = '700 56px "Be Vietnam Pro",sans-serif'; x.font = f;
  c.width = Math.ceil(x.measureText(t).width + 30); c.height = 76; x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,.65)'; x.strokeText(t, c.width / 2, 40); x.fillStyle = '#fff'; x.fillText(t, c.width / 2, 40);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8;
  const me = new THREE.Mesh(new THREE.PlaneGeometry(cao * c.width / c.height, cao), new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false }));
  me.rotation.x = -Math.PI / 2; me.renderOrder = 3; let a = -goc * RAD;
  const len = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
  if (len.x * .62 + len.z * .66 > 0) a += Math.PI;   // đầu chữ quay xa camera mặc định để đọc xuôi
  const g = new THREE.Group(); g.rotation.y = a; g.add(me); return g;
}

export function taoCanh(box, K, { onToa }) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, TAM = K.tam, KM = 1 / Math.cos(K.lat * RAD);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 5, 5200);
  scene.fog = new THREE.Fog(0xdbe4ea, 900, 2400);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa59f90, 1.9)); const sun = new THREE.DirectionalLight(0xffeccb, 2.3); sun.position.set(220, 300, 160); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .49; ctl.minDistance = 30; ctl.maxDistance = 1200; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const lam = o => new THREE.MeshLambertMaterial(o), phang = o => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });

  // ---- nền: ảnh vệ tinh Esri ----
  const dat = new THREE.Mesh(new THREE.CircleGeometry(2600, 48), phang({ color: 0x77806a })); dat.rotation.x = -Math.PI / 2; dat.position.y = -12; scene.add(dat);
  const tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous');
  const o4 = (z, ban, y, lech) => { const T = 2 * RR / 2 ** z, i0 = Math.floor((TAM[0] + RR) / T), j0 = Math.floor((RR - TAM[1]) / T), k = T / KM;
    for (let i = i0 - ban; i <= i0 + ban; i++) for (let j = j0 - ban; j <= j0 + ban; j++) {
      const cx = ((i + .5) * T - RR - TAM[0]) / KM, cz = (TAM[1] - (RR - (j + .5) * T)) / KM; if (Math.hypot(cx, cz) > (ban + .75) * k) continue;
      tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`, t => { toNuoc(t, z, i, j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
        const m = new THREE.Mesh(new THREE.PlaneGeometry(k + .2, k + .2), phang({ map: t, color: 0xf2efe8 })); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.renderOrder = -lech; scene.add(m); can() }, undefined, () => {}) } };
  o4(16, 3, -3, 4); o4(18, 2, -.5, 2);

  // ---- ranh dự án và sân vườn mặt đất (minh họa) ----
  const ranh = K.ranh, sanG = new THREE.Mesh(new THREE.ShapeGeometry(hinh(ranh)), phang({ color: 0x8aa56c, transparent: true, opacity: .55, depthWrite: false })); sanG.rotation.x = -Math.PI / 2; sanG.position.y = .05; scene.add(sanG);
  const vien = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ranh.map(([x, z]) => new THREE.Vector3(x, .4, z))), new THREE.LineDashedMaterial({ color: 0xe31b23, dashSize: 5, gapSize: 3.5, toneMapped: false }));
  vien.computeLineDistances(); scene.add(vien);
  for (const d of K.duong) { const m = chuDat(d.ten, d.g); m.position.set(d.p[0], .6, d.p[1]); scene.add(m) }

  // ---- 4 tòa ----
  const matDe = lam({ map: vanDe(r) }), matTang = lam({ map: vanMat(r) }), matMai = lam({ color: 0xd9d4c8 }), matVuon = lam({ color: 0x6f9a55 });
  // từng tầng một khối riêng để cắt tầng: tầng 1 – 3 khối đế, tầng 4 – 15 căn hộ
  const matTop = lam({ color: 0xe9e4d8 }), matSang = lam({ color: 0xffd23f }), matSangMat = lam({ map: matTang.map, color: 0xffe08a }), matDeSang = lam({ map: matDe.map, color: 0xffe8a3 });
  const T = {}, bam = [];
  for (const [ma, t] of Object.entries(K.toa)) {
    const g = new THREE.Group(); g.userData.ma = ma; scene.add(g); const p = t.vien, tang = [];
    for (let i = 1; i <= NT; i++) {
      const y0 = caoDo(i), h = caoDo(i + 1) - y0 - (i > 3 ? .25 : 0), m = new THREE.Mesh(dung(p, h), [matTop, i <= 3 ? matDe : matTang]);
      m.position.y = y0; m.userData = { ma, i }; g.add(m); tang.push(m); bam.push(m);
    }
    const vuon = new THREE.Mesh(new THREE.ShapeGeometry(hinh(p)), matVuon); vuon.rotation.x = -Math.PI / 2; vuon.position.y = CAO + .05; g.add(vuon);
    const vien2 = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(p.map(([x, z]) => new THREE.Vector3(x, CAO + .3, z))), new THREE.LineBasicMaterial({ color: 0x6fae4f, toneMapped: false })); g.add(vien2);
    const [gx, gz] = giua(p), ten = chu([`TÒA ${ma}`, '15 tầng'], { cao: 7 }); ten.position.set(gx, CAO + 14, gz); g.add(ten);
    const nhanT = new THREE.Group(); g.add(nhanT);
    T[ma] = { g, tang, vuon, vien2, ten, nhanT, gx, gz, p };
  }
  let chonMa = null, catT = null, locT = null;   // locT: { B: Set(tầng) } tầng có căn khớp bộ lọc
  const matLoc = lam({ map: matTang.map, color: 0x18e06a, emissive: 0x0b5a2a });
  const ve2 = () => { for (const [ma, t] of Object.entries(T)) {
      const cat = ma === chonMa && catT ? catT : 0, on = ma === chonMa;
      t.tang.forEach((m, k) => { const i = k + 1; m.visible = !cat || i <= cat;
        const khop = locT && locT[ma] && locT[ma].has(i);
        m.material = cat && i === cat ? [matSang, matSangMat] : khop ? [matTop, matLoc] : on && !cat ? [matTop, i <= 3 ? matDeSang : matSangMat] : [matTop, i <= 3 ? matDe : matTang] });
      t.vuon.visible = t.vien2.visible = !cat; t.ten.visible = !cat;
      t.nhanT.visible = !!cat;
    } can() };
  const chon = ma => { chonMa = ma; catT = null; ve2() };
  const datTang = (ma, i, ten) => { chonMa = ma; catT = i; ve2(); const t = T[ma]; if (!t || !i) return;
    const s = chu(ten, { cao: 7, nen: 'rgba(227,27,35,.95)' }); t.g.remove(t.nhanT); t.nhanT = s; s.position.set(t.gx, caoDo(i + 1) + 8, t.gz); t.g.add(s); can() };
  // ---- camera ----
  const nhin = (ma, nhanh, yT) => { const t = ma ? T[ma] : null, cx = t ? t.gx : 0, cz = t ? t.gz : 0, d = (t ? 190 : 330) * Math.max(1, 1.7 / (W() / H()));
    const toi = new THREE.Vector3(cx, yT ?? (t ? 24 : 14), cz), tu = new THREE.Vector3(cx + d * .62, d * .6, cz + d * .66);   // nhìn vuông góc dãy 4 tòa, từ phía đông nam
    if (nhanh) { ctl.target.copy(toi); cam.position.copy(tu); ctl.update(); can(); return }
    const a0 = ctl.target.clone(), b0 = cam.position.clone(), t0 = performance.now();
    const buoc = () => { const k = Math.min(1, (performance.now() - t0) / 700), e = k * k * (3 - 2 * k); ctl.target.lerpVectors(a0, toi, e); cam.position.lerpVectors(b0, tu, e); ctl.update(); can(); if (k < 1) requestAnimationFrame(buoc) }; buoc() };
  nhin(null, true);

  // ---- bấm, rê ----
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const trung = e => { const b = r.domElement.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(bam.filter(m => m.visible), false)[0]; return h ? h.object.userData : null };
  let xuong = null;
  r.domElement.addEventListener('pointerdown', e => { xuong = [e.clientX, e.clientY] });
  r.domElement.addEventListener('pointerup', e => { if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 6) return; const h = trung(e); onToa && onToa(h ? h.ma : null, h ? h.i : null) });
  r.domElement.addEventListener('pointermove', e => { if (e.buttons) return; r.domElement.style.cursor = trung(e) ? 'pointer' : '' });

  let lechOn = false;   // khi mở bảng mặt bằng tầng: dời khung hình để tòa nằm ngoài bảng (bên phải trên máy tính, phía trên trên điện thoại)
  const lech = on => { lechOn = on; if (on) { const w = W(), h = H(); w > 700 ? cam.setViewOffset(w, h, -w * .22, 0, w, h) : cam.setViewOffset(w, h, 0, h * .2, w, h) } else cam.clearViewOffset(); cam.updateProjectionMatrix(); can() };
  const doi = () => { cam.aspect = W() / H(); lech(lechOn); r.setSize(W(), H()); can() };
  new ResizeObserver(doi).observe(box);
  const lap = () => { requestAnimationFrame(lap); if (ctl.update()) ve = true; if (!ve) return; ve = false; r.render(scene, cam) }; lap();
  return { loc: m => { locT = m; ve2() }, nhin: (...a) => { lech(false); nhin(...a) }, chon: ma => { lech(false); chon(ma); if (ma) nhin(ma) }, tang: (ma, i, ten) => { datTang(ma, i, ten); lech(true); nhin(ma, false, caoDo(i) + 4) }, r };
}
