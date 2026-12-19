// Sa bàn 3D Le Grand Jardin Sài Đồng trên ảnh vệ tinh Esri.
// Khối 9 tòa lấy theo dữ liệu nhà OpenStreetMap (toa.json), G1 – G3 vát góc theo dáng elip trên mặt bằng chủ đầu tư, G4 và G5 chia đôi khối nhà chung.
// 15 tầng mỗi tòa: tầng 1 thương mại dịch vụ, tầng 2 – 15 căn hộ (tên tầng 2 … 12, 12A, 14, 15). Chiều cao tầng là minh họa: tầng 1 cao 4,5 m, tầng căn hộ 3,3 m.
// Nạp three qua bản +esm của jsDelivr: không cần importmap (iPhone iOS cũ chưa hỗ trợ importmap).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm';
import { toNuoc } from '/assets/mat-nuoc.js?v=15';
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h) };
const RAD = Math.PI / 180, RR = 20037508.342789244, FH = 3.3, SO = 15;
export const caoDo = n => n <= 1 ? 0 : 4.5 + (n - 2) * FH;   // mặt sàn tầng thứ n (đếm 1 … 15)
export const CAO = caoDo(SO + 1);                            // mái tầng 15
const CAM = [.86, .2];                                       // hướng nhìn mặc định: từ phía đông

const hinh = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
const dung = (p, h) => { const g = new THREE.ExtrudeGeometry(hinh(p), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g };
const giua = p => { let s = 0, x = 0, y = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c }); return [x / s / 3, y / s / 3] };

function vanMat(r, nen, vien) {   // mặt đứng một tầng căn hộ: cửa kính, lô gia, lan can
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = nen; x.fillRect(0, 0, 256, 128); x.fillStyle = vien; x.fillRect(0, 112, 256, 16);
  const cua = (a, w) => { x.fillStyle = '#2c3a44'; x.fillRect(a, 22, w, 86); x.fillStyle = '#86a6b8'; x.fillRect(a + 3, 25, w - 6, 80); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.moveTo(a + 6, 104); x.lineTo(a + w * .45, 25); x.lineTo(a + w * .6, 25); x.lineTo(a + 14, 104); x.fill() };
  cua(14, 70); cua(100, 40); cua(158, 84);
  x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(8, 82, 106, 4); x.fillRect(152, 82, 96, 4); x.fillStyle = vien; x.fillRect(122, 0, 6, 128);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 10, 1 / FH); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
function vanDe(r) {        // tầng 1 thương mại: kính cao, khung tối
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#2b333a'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#9db8c6'; x.fillRect(6, 14, 54, 108); x.fillStyle = '#86a4b4'; x.fillRect(68, 14, 54, 108); x.fillStyle = '#d4c3a3'; x.fillRect(0, 0, 128, 10);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 6, 1 / 4.5); t.colorSpace = THREE.SRGBColorSpace; return t;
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
function chuDat(t, goc, cao = 7) {   // tên đường nằm trên mặt đất
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = '700 56px "Be Vietnam Pro",sans-serif'; x.font = f;
  c.width = Math.ceil(x.measureText(t).width + 30); c.height = 76; x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,.65)'; x.strokeText(t, c.width / 2, 40); x.fillStyle = '#fff'; x.fillText(t, c.width / 2, 40);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8;
  const me = new THREE.Mesh(new THREE.PlaneGeometry(cao * c.width / c.height, cao), new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false }));
  me.rotation.x = -Math.PI / 2; me.renderOrder = 3; let a = -goc * RAD;
  const len = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
  if (len.x * CAM[0] + len.z * CAM[1] > 0) a += Math.PI;   // đầu chữ quay xa camera mặc định để đọc xuôi
  const g = new THREE.Group(); g.rotation.y = a; g.add(me); return g;
}

export function taoCanh(box, K, { onToa, tenTang }) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, TAM = K.tam, KM = 1 / Math.cos(K.lat * RAD);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 5, 5200);
  scene.fog = new THREE.Fog(0xdbe4ea, 1000, 2600);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa59f90, 1.9)); const sun = new THREE.DirectionalLight(0xffeccb, 2.3); sun.position.set(260, 300, 120); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .49; ctl.minDistance = 40; ctl.maxDistance = 1500; ctl.zoomToCursor = true;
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
  o4(16, 3, -3, 4); o4(18, 3, -.5, 2);

  // ---- ranh dự án ----
  const ranh = K.ranh;
  const vien = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ranh.map(([x, z]) => new THREE.Vector3(x, .4, z))), new THREE.LineDashedMaterial({ color: 0xe31b23, dashSize: 5, gapSize: 3.5, toneMapped: false }));
  vien.computeLineDistances(); scene.add(vien);
  for (const d of K.duong) { const m = chuDat(d.ten, d.g); m.position.set(d.p[0], .6, d.p[1]); scene.add(m) }

  // ---- 9 tòa, mỗi tầng một khối để cắt tầng ----
  const matDe = lam({ map: vanDe(r) }), matTop = lam({ color: 0xe4ded2 }), matMai = lam({ color: 0xc9b9a2 });
  const MAT = { 'Garden View': lam({ map: vanMat(r, '#f3eee4', '#c98f5f') }), 'Lake View': lam({ map: vanMat(r, '#eef1f2', '#7e95a6') }) };
  const matSang = lam({ color: 0xffd23f }), matSangMat = {}, matDeSang = lam({ map: matDe.map, color: 0xffe8a3 });
  for (const [k, m] of Object.entries(MAT)) matSangMat[k] = lam({ map: m.map, color: 0xffe08a });
  const T = {}, bam = [];
  for (const [ma, t] of Object.entries(K.toa)) {
    const g = new THREE.Group(); g.userData.ma = ma; scene.add(g); const p = t.vien, tang = [], mt = MAT[t.pk];
    for (let i = 1; i <= SO; i++) {
      const y0 = caoDo(i), h = caoDo(i + 1) - y0 - (i > 1 ? .22 : 0), m = new THREE.Mesh(dung(p, h), [matTop, i === 1 ? matDe : mt]);
      m.position.y = y0; m.userData = { ma, i }; g.add(m); tang.push(m); bam.push(m);
    }
    const mai = new THREE.Mesh(dung(p, 1.2), [matMai, matMai]); mai.position.y = CAO; g.add(mai);
    const [gx, gz] = giua(p), ten = chu([`Tòa ${ma}`, `${t.pk} · 15 tầng`], { cao: 8 }); ten.position.set(gx, CAO + 14, gz); g.add(ten);
    const nhanT = new THREE.Group(); g.add(nhanT);
    T[ma] = { g, tang, mai, ten, nhanT, gx, gz, p, pk: t.pk };
  }
  let chonMa = null, catT = null;
  const ve2 = () => { for (const [ma, t] of Object.entries(T)) {
      const cat = ma === chonMa && catT ? catT : 0, on = ma === chonMa;
      t.tang.forEach((m, k) => { const i = k + 1; m.visible = !cat || i <= cat;
        m.material = cat && i === cat ? [matSang, matSangMat[t.pk]] : on && !cat ? [matTop, i === 1 ? matDeSang : matSangMat[t.pk]] : [matTop, i === 1 ? matDe : MAT[t.pk]] });
      t.mai.visible = t.ten.visible = !cat; t.nhanT.visible = !!cat;
    } can() };
  const chon = ma => { chonMa = ma; catT = null; ve2() };
  const datTang = (ma, i, ten) => { chonMa = ma; catT = i; ve2(); const t = T[ma]; if (!t || !i) return;
    const s = chu(ten, { cao: 7, nen: 'rgba(227,27,35,.95)' }); t.g.remove(t.nhanT); t.nhanT = s; s.position.set(t.gx, caoDo(i + 1) + 8, t.gz); t.g.add(s); can() };
  // ---- camera ----
  const TAMN = [-8, 58];   // giữa khu: giữa Garden View và Lake View
  const nhin = (ma, nhanh, yT) => { const t = ma ? T[ma] : null, cx = t ? t.gx : TAMN[0], cz = t ? t.gz : TAMN[1], d = (t ? 220 : 400) * Math.max(1, 1.45 / (W() / H()));
    const toi = new THREE.Vector3(cx, yT ?? (t ? 26 : 14), cz), tu = new THREE.Vector3(cx + d * CAM[0], d * .62, cz + d * CAM[1]);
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

  let lechOn = false;   // khi mở bảng mặt bằng tầng: dời khung hình để tòa nằm ngoài bảng
  const lech = on => { lechOn = on; if (on) { const w = W(), h = H(); w > 700 ? cam.setViewOffset(w, h, -w * .24, 0, w, h) : cam.setViewOffset(w, h, 0, h * .22, w, h) } else cam.clearViewOffset(); cam.updateProjectionMatrix(); can() };
  const doi = () => { cam.aspect = W() / H(); lech(lechOn); r.setSize(W(), H()); can() };
  new ResizeObserver(doi).observe(box);
  const lap = () => { requestAnimationFrame(lap); if (ctl.update()) ve = true; if (!ve) return; ve = false; r.render(scene, cam) }; lap();
  return { nhin: (...a) => { lech(false); nhin(...a) }, chon: ma => { lech(false); chon(ma); if (ma) nhin(ma) }, tang: (ma, i, ten) => { datTang(ma, i, ten); lech(true); nhin(ma, false, caoDo(i) + 4) }, r };
}
