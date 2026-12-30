// Sa bàn 3D chung cư dùng chung cho mọi dự án: ảnh vệ tinh Esri, tòa dựng TỪNG CĂN TỪNG TẦNG theo mặt bằng chủ đầu tư,
// mặt tòa tô màu theo bảng hàng (còn hàng, check admin, đã bán), cắt tầng xem mặt bằng, nhãn căn đặt ngoài mép tòa (nhan-ngoai.js), lọc căn (loc-can.js).
//
// Dữ liệu hinh-3d.json (mét, x sang đông, z sang nam, gốc ở `tam` web mercator):
//   { tam: [mx, my], lat, ranh: [[x, z]…], duong: [{ ten, p: [x, z], g }],
//     tang: { h1: 5.4, h: 3.3, n: 25 },                                   // cao tầng 1, cao tầng điển hình, số tầng (minh họa nếu chủ đầu tư không công bố)
//     toa: { MA: { ten: ['TÒA T1', '25 tầng'], vien: [[x, z]…], n?: 25,     // vien: khối tòa (tầng trên cùng); vienT?: [{ t: [1, 2, …], p: [[x, z]…] }] khối riêng cho các tầng dưới khi tòa giật cấp
//                  nhom: [{ t: [4, 5, …], mb: 'khoa ảnh mặt bằng', o: [{ c: '01', l: '2PN', p: [[x, z]…] }],
//                           op?: { w, h, m: [a, b, c, d, e, f] } }] } },
//     toa[MA].mt / mtDe / mtDinh: { url, rong (m ngang một ảnh), n? (mtDinh: số tầng trên cùng) }: ảnh mặt đứng thân tòa, khối đế (tầng ≤ tang.de), tầng đỉnh; toa[MA].lanCan: { url, h }: lan can, giàn mái quanh mép mái
//     nen?: ảnh tổng mặt bằng trải nền, khoi?: nhà xe nổi, tòa kính chưa mở bán (xem phần "ảnh tổng mặt bằng" bên dưới) }   // ốp ảnh mặt bằng lên sàn tầng cắt: x = a·u + b·v + c, z = d·u + e·v + f (u, v điểm ảnh gốc w × h)
//   o.anh(toa, tang, nhom) -> url ảnh mặt bằng chủ đầu tư (lấy thẳng từ nguồn, hiện bằng thẻ img nên không cần CORS)
// Gọi:
//   import { taoSaBan } from '/assets/sa-ban-cc.js?v=40';
//   const S3 = taoSaBan(khung, H, { ma: (toa, tang, c) => 'T1-08-03', tt: ma => 'con'|'check'|'ban'|'na', nhan: ma => ({ phu: '92,9 m²' }),
//                                   onToa: (toa, tang) => …, onCan: ma => … });
//   S3.nhin(toa?)  S3.chon(toa)  S3.tang(toa, tang)  S3.can(ma)  S3.loc(Set mã | null)  S3.capNhat()  S3.dsCan() -> [{ ma, toa, tang, c, l }]
// Máy không có WebGL: taoSaBan ném lỗi, trang tự hiện bản mặt bằng 2D.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm';
import { toNuoc } from '/assets/mat-nuoc.js?v=20';
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h) };
const RAD = Math.PI / 180, RR = 20037508.342789244;
export const MAU = { con: '#16874a', check: '#f2b705', ban: '#8f9499', loc: '#22c55e', on: '#e31b23' };
// màu theo loại căn khi căn chưa có trong bảng hàng (như sa bàn Prime Hills, The Senique)
export const MAU_LOAI = { 'Studio': '#9ec5e8', '1PN': '#b9dc8f', '1PN+': '#8fcf9a', '2PN': '#f2d27a', '2PN+': '#f0b36c', '3PN': '#e99a86', '3PN+': '#d97b8f', '4PN': '#b39ddb', '4PN+': '#9b8ad0', 'Duplex': '#c58fd6', 'Penthouse': '#7fb3a6', 'Shophouse': '#c9a27e', 'Sky Villa': '#6fb7a8' };
export const loaiChung = l => { const x = String(l || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '');
  if (/studio|^st/.test(x)) return 'Studio'; if (/penthouse|^ph/.test(x)) return 'Penthouse'; if (/duplex|dup/.test(x)) return 'Duplex'; if (/shop|tmdv/.test(x)) return 'Shophouse';
  const m = x.match(/^(\d)(?:pn|br|n)(\+)?/); return m ? m[1] + 'PN' + (m[2] ? '+' : '') : '' };

const hinh = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
const dung = (p, h) => { const g = new THREE.ExtrudeGeometry(hinh(p), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g };
const giua = p => { let s = 0, x = 0, y = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c }); return Math.abs(s) < 1e-9 ? p[0] : [x / s / 3, y / s / 3] };
const noRa = (p, d) => { const [cx, cz] = giua(p); return p.map(([x, z]) => { const l = Math.hypot(x - cx, z - cz) || 1; return [x + (x - cx) / l * d, z + (z - cz) / l * d] }) };

function vanMat(r, fh) {   // mặt đứng một tầng: kính tối, khung đồng
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#2c3640'; x.fillRect(0, 0, 256, 128);
  for (let a = 0; a < 256; a += 64) { x.fillStyle = '#5f7a8e'; x.fillRect(a + 6, 12, 52, 100); x.fillStyle = '#4c6577'; x.fillRect(a + 32, 12, 26, 100); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(a + 10, 110); x.lineTo(a + 30, 12); x.lineTo(a + 38, 12); x.lineTo(a + 18, 110); x.fill() }
  x.fillStyle = '#b07a45'; for (let a = 0; a < 256; a += 64) x.fillRect(a, 0, 5, 128); x.fillStyle = '#c99a63'; x.fillRect(0, 0, 256, 8); x.fillRect(0, 112, 256, 6);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 8, 1 / fh); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
function vanSang(r, fh) {  // mặt đứng sáng để tô màu theo loại căn: tường sáng, cửa kính, lan can
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#f4f4f2'; x.fillRect(0, 0, 256, 128);
  for (let a = 0; a < 256; a += 64) { x.fillStyle = '#9fb3c2'; x.fillRect(a + 8, 16, 48, 88); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(a + 10, 18, 14, 84); x.fillStyle = '#ffffff'; x.fillRect(a + 6, 92, 52, 5) }
  x.fillStyle = '#d8d8d4'; x.fillRect(0, 0, 256, 7); x.fillRect(0, 118, 256, 10);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 8, 1 / fh); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
function vanDe(h1) {       // tầng 1: sảnh kính cao
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#3a2c22'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#9fb7c4'; x.fillRect(6, 10, 54, 112); x.fillStyle = '#86a2b2'; x.fillRect(68, 10, 54, 112); x.fillStyle = '#c99a63'; x.fillRect(0, 0, 128, 8); x.fillRect(62, 0, 4, 128);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 6, 1 / h1); t.colorSpace = THREE.SRGBColorSpace; return t;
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
function chuDat(t, goc, nhinX, nhinZ, cao = 8) {   // tên đường nằm trên mặt đất, quay để đọc xuôi từ góc nhìn mặc định
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = '700 56px "Be Vietnam Pro",sans-serif'; x.font = f;
  c.width = Math.ceil(x.measureText(t).width + 30); c.height = 76; x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,.65)'; x.strokeText(t, c.width / 2, 40); x.fillStyle = '#fff'; x.fillText(t, c.width / 2, 40);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8;
  const me = new THREE.Mesh(new THREE.PlaneGeometry(cao * c.width / c.height, cao), new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false }));
  me.rotation.x = -Math.PI / 2; me.renderOrder = 3; let a = -goc * RAD;
  const len = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
  if (len.x * nhinX + len.z * nhinZ > 0) a += Math.PI;
  const g = new THREE.Group(); g.rotation.y = a; g.add(me); return g;
}

// mặt đứng liền mạch cả tòa (matTien.lien): u theo chu vi viền tòa, v theo chiều cao cả tòa; p: viền, y0: cao độ chân khối, cao: chiều cao tòa
const uvLien = (g, p, y0, rong, cao) => { const P = g.attributes.position, U = g.attributes.uv, N = g.attributes.normal, d = [0]; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; d.push(d[i] + Math.hypot(b[0] - a[0], b[1] - a[1])) });
  const gan = (x, z, q) => Math.abs(q[0] - x) + Math.abs(q[1] - z) < .01;
  for (let i = 0; i < P.count; i += 3) { if (Math.abs(N.getY(i)) > .5) continue; const v = [0, 1, 2].map(k => [P.getX(i + k), P.getZ(i + k)]); let e = p.findIndex((a, k) => { const b = p[(k + 1) % p.length]; return v.every(q => gan(...q, a) || gan(...q, b)) });
    for (let k = 0; k < 3; k++) U.setXY(i + k, (e < 0 ? v[k][0] + v[k][1] : gan(...v[k], p[e]) ? d[e] : d[e + 1]) / rong, (y0 + P.getY(i + k)) / cao) } return g };

export function taoSaBan(box, H, o = {}) {
  const W = () => box.clientWidth || 1, Hh = () => box.clientHeight || 1, TAM = H.tam, KM = 1 / Math.cos(H.lat * RAD);
  // tang: { h1, h, n } hoặc { cao: [cao tầng 1, tầng 2, …] } (tầng đánh số thứ tự 1…n từ dưới lên; tên tầng như 12A do trang tự đặt); de: số tầng khối đế (mặc định 1)
  const TG = H.tang || {}, H1 = TG.h1 || 5, FH = TG.h || 3.3, NT0 = TG.n || (TG.cao ? TG.cao.length : 25), DE = TG.de || 1;
  const CAOT = f => TG.cao ? (TG.cao[f - 1] ?? FH) : f <= 1 ? H1 : FH, Y0 = [0]; for (let f = 1; f <= 200; f++) Y0[f] = Y0[f - 1] + CAOT(f);
  // toa[ma].cao: [cao tầng 1, 2, …] riêng từng tòa (tầng Penthouse, Sky Villa ở độ cao khác nhau giữa các tòa)
  const YT = {}, CT = {}; for (const [ma, t] of Object.entries(H.toa)) if (t.cao) { const y = [0]; for (let f = 1; f <= 200; f++) y[f] = y[f - 1] + (t.cao[f - 1] ?? FH); YT[ma] = y; CT[ma] = f => t.cao[f - 1] ?? FH }
  const yS = (f, ma) => (YT[ma] || Y0)[Math.max(0, f - 1)], cao = (f, ma) => (CT[ma] || CAOT)(f) - (f <= DE ? 0 : .25);
  const GOC = o.goc || [-.72, .6, -.58];                // hướng camera mặc định so với tâm (x, y, z)
  const maCan = o.ma || ((t, f, c) => `${t}-${String(f).padStart(2, '0')}-${c}`), tt = o.tt || (() => 'na');
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), Hh()); box.prepend(r.domElement);
  r.domElement.setAttribute('role', 'img'); r.domElement.setAttribute('aria-label', o.ten || 'Sa bàn 3D các tòa căn hộ');
  const XA = o.xa || 1;   // xa: hệ số cho sa bàn rộng (toàn khu đô thị): tầm nhìn, sương mù, nền
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / Hh(), 5, 5200 * XA);
  scene.fog = new THREE.Fog(0xdbe4ea, 900 * XA, 2400 * XA);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa59f90, 1.9)); const sun = new THREE.DirectionalLight(0xffeccb, 2.3); sun.position.set(220, 300, 160); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .49; ctl.minDistance = 25; ctl.maxDistance = 1200 * XA; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const lam = p => new THREE.MeshLambertMaterial(p), phang = p => new THREE.MeshBasicMaterial({ toneMapped: false, ...p }); const M0mai = lam({ color: 0xcfc8ba });

  // ---- nền: ảnh vệ tinh Esri, hồ ao tô xanh (mat-nuoc.js) ----
  const dat = new THREE.Mesh(new THREE.CircleGeometry(2600 * XA, 48), phang({ color: 0x77806a })); dat.rotation.x = -Math.PI / 2; dat.position.y = -12; scene.add(dat);
  const tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous');
  const anhMat = mt => { const tx = tai.load(mt.url, () => can()); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1 / mt.rong, 1 / (mt.cao || FH)); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = r.capabilities.getMaxAnisotropy(); return lam({ map: tx }) };
  // xoá hình tòa thật trên ảnh vệ tinh (chụp nghiêng nên mái, mặt đứng lệch khỏi chân tòa) ở chỗ đã dựng tòa 3D: H.xoa = [[[x, z]…]] mét,
  // tô lấp bằng màu trung bình của dải nền quanh vùng xoá (tools/ecopark-3d/xoa_mai.py)
  const XOA = (H.xoa || []).map(p => { const m = p.map(([x, zz]) => [TAM[0] + x * KM, TAM[1] - zz * KM]), cx = m.reduce((a, q) => a + q[0], 0) / m.length, cy = m.reduce((a, q) => a + q[1], 0) / m.length;
    return { m, ra: m.map(([x, y]) => { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1; return [x + dx / l * 5 * KM, y + dy / l * 5 * KM] }), b: [Math.min(...m.map(q => q[0])), Math.max(...m.map(q => q[0])), Math.min(...m.map(q => q[1])), Math.max(...m.map(q => q[1]))] } });
  const xoaMai = (t, z, i, j) => { if (!XOA.length) return; const T = 2 * RR / 2 ** z, x0 = i * T - RR, y1 = RR - j * T, ds = XOA.filter(q => q.b[1] > x0 && q.b[0] < x0 + T && q.b[3] > y1 - T && q.b[2] < y1); if (!ds.length) return;
    const im = t.image, w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const px = ([mx, my]) => [(mx - x0) / T * w, (y1 - my) / T * h];
    let d; try { d = x.getImageData(0, 0, w, h).data } catch (e) { return }
    for (const q of ds) { let r = 0, g = 0, b = 0, n = 0;
      for (let k = 0; k < q.ra.length; k++) { const [a1, b1] = px(q.ra[k]), [a2, b2] = px(q.ra[(k + 1) % q.ra.length]); for (let s = 0; s < 1; s += .1) { const u = Math.round(a1 + (a2 - a1) * s), v = Math.round(b1 + (b2 - b1) * s); if (u < 0 || v < 0 || u >= w || v >= h) continue; const o = (v * w + u) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; n++ } }
      if (!n) { r = 96; g = 104; b = 84; n = 1 }
      x.save(); x.filter = `blur(${Math.max(1, w / 256 * 2)}px)`; x.fillStyle = `rgb(${r / n | 0},${g / n | 0},${b / n | 0})`; x.beginPath(); q.m.forEach((p, k) => { const [u, v] = px(p); k ? x.lineTo(u, v) : x.moveTo(u, v) }); x.closePath(); x.fill(); x.restore() }
    t.image = c; t.needsUpdate = true };
  const o4 = (z, ban, y, lech) => { const T = 2 * RR / 2 ** z, i0 = Math.floor((TAM[0] + RR) / T), j0 = Math.floor((RR - TAM[1]) / T), k = T / KM;
    for (let i = i0 - ban; i <= i0 + ban; i++) for (let j = j0 - ban; j <= j0 + ban; j++) {
      const cx = ((i + .5) * T - RR - TAM[0]) / KM, cz = (TAM[1] - (RR - (j + .5) * T)) / KM; if (Math.hypot(cx, cz) > (ban + .75) * k) continue;
      tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`, t => { toNuoc(t, z, i, j); xoaMai(t, z, i, j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
        const m = new THREE.Mesh(new THREE.PlaneGeometry(k + .2, k + .2), phang({ map: t, color: 0xf2efe8 })); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.renderOrder = -lech; scene.add(m); can() }, undefined, () => {}) } };
  (o.vt || [[16, 3, -3, 4], [18, 2, -.5, 2]]).forEach(a => o4(...a));
  if (H.ranh) { const sanG = new THREE.Mesh(new THREE.ShapeGeometry(hinh(H.ranh)), phang({ color: 0x8aa56c, transparent: true, opacity: .5, depthWrite: false })); sanG.rotation.x = -Math.PI / 2; sanG.position.y = .05; scene.add(sanG);
    const vien = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(H.ranh.map(([x, z]) => new THREE.Vector3(x, .4, z))), new THREE.LineDashedMaterial({ color: 0xe31b23, dashSize: 5, gapSize: 3.5, toneMapped: false })); vien.computeLineDistances(); scene.add(vien) }
  const DUONG = []; for (const d of H.duong || []) { const m = chuDat(d.ten, d.g, GOC[0], GOC[2]); m.position.set(d.p[0], .6, d.p[1]); scene.add(m); DUONG.push(m) }

  // ---- ảnh tổng mặt bằng chủ đầu tư (cảnh quan, tiện ích) trải lên nền trong ranh, và khối phụ ----
  // H.nen = { anh, w, h, m: [a, b, c, d, e, f], cat?: [[x, z]…] }: x = a·u + b·v + c, z = d·u + e·v + f (u, v điểm ảnh); cắt theo `cat` hoặc ranh
  // H.nhin = { tam: [x, z], r }: tâm và bán kính khung nhìn "Cả dự án" khi khối phụ (H.khoi) nằm ngoài các tòa có căn
  // H.khoi = [{ kieu: 'xe' | 'kinh', vien, n, h, ten?, mai?: true }]: 'xe' khối nhà xe nổi từng tầng (mai: true thì ốp H.nen lên mái),
  //          'kinh' tòa chưa mở bán dựng khối kính trong suốt, kẻ vạch từng tầng (n, h minh họa)
  const anhNen = H.nen && (() => { const t = tai.load(H.nen.anh, () => can()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t })();
  const traiAnh = (p, y) => { const N = H.nen, [a, b, c, d, e, f] = N.m, det = a * e - b * d, g = new THREE.ShapeGeometry(hinh(p)), P = g.attributes.position, uv = [];
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = -P.getY(i), u = (e * (x - c) - b * (z - f)) / det, v = (-d * (x - c) + a * (z - f)) / det; uv.push(u / N.w, 1 - v / N.h) }
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const m = new THREE.Mesh(g, phang({ map: anhNen, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.y = y; scene.add(m); return m };
  if (H.nen) traiAnh(H.nen.cat || H.ranh, .12);
  const KHOI = [];
  for (const k of H.khoi || []) { const n = k.n || 1, h = k.h || 3, p = k.vien, [gx, gz] = giua(p);
    if (k.kieu === 'de' && k.mt) { const mt = anhMat(k.mt), top = lam({ color: k.mauMai || 0x8c9a7a });
      for (let f = 0; f < n; f++) { const m = new THREE.Mesh(dung(p, h), [top, mt]); m.position.y = f * h; scene.add(m); KHOI.push(m) }
      if (k.ten) { const nh = chu([].concat(k.ten), { cao: 6 * (o.coChu || 1), nen: 'rgba(60,64,72,.82)' }); nh.position.set(gx, n * h + 12, gz); scene.add(nh) } continue }
    if (k.kieu === 'kinh') {
      const kinh = new THREE.MeshPhysicalMaterial({ color: 0x9cc9ec, transparent: true, opacity: .26, roughness: .08, metalness: .1, depthWrite: false, side: THREE.DoubleSide });
      const m = new THREE.Mesh(dung(p, n * h), kinh); m.renderOrder = 4; scene.add(m);
      const vach = [], q = p.concat([p[0]]);
      for (let f = 0; f <= n; f++) for (let i = 0; i < p.length; i++) vach.push(q[i][0], f * h, q[i][1], q[i + 1][0], f * h, q[i + 1][1]);
      for (const [x, z] of p) vach.push(x, 0, z, x, n * h, z);
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(vach, 3));
      scene.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xdff1ff, transparent: true, opacity: .55, toneMapped: false })));
      const nh = chu([].concat(k.ten || 'TÒA'), { cao: 6 * (o.coChu || 1), nen: 'rgba(52,110,160,.85)' }); nh.position.set(gx, n * h + 12, gz); scene.add(nh); KHOI.push(m);
    } else {
      const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
      x.fillStyle = '#d9d6cf'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#3d4148'; x.fillRect(0, 22, 256, 34);
      for (let i = 0; i < 256; i += 32) { x.fillStyle = '#c9c5bc'; x.fillRect(i, 22, 5, 34); x.fillStyle = 'rgba(120,170,90,.85)'; x.fillRect(i + 6, 14, 26, 8) }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 16, 1 / h);
      const tuong = lam({ map: t }), san = lam({ color: 0xcfcac0 });
      for (let f = 0; f < n; f++) { const m = new THREE.Mesh(dung(p, h), [san, tuong]); m.position.y = f * h; scene.add(m); KHOI.push(m) }
      if (k.mai && H.nen) traiAnh(p, n * h + .05); else { const m = new THREE.Mesh(new THREE.ShapeGeometry(hinh(p)), M0mai); m.rotation.x = -Math.PI / 2; m.position.y = n * h + .05; scene.add(m) }
      if (k.ten) { const nh = chu([].concat(k.ten), { cao: 5 * (o.coChu || 1), nen: 'rgba(60,64,72,.82)' }); nh.position.set(gx, n * h + 8, gz); scene.add(nh) }
    } }

  // ---- vật liệu ----
  const texTang = vanMat(r, FH), texDe = vanDe(TG.cao ? TG.cao[0] : H1);
  const M = { de: lam({ map: texDe }), tang: lam({ map: texTang }), top: lam({ color: 0xe9e4d8 }), mai: lam({ color: 0xcfc8ba }), loi: lam({ color: 0xd9d4ca }) };
  const matMau = (c, tex) => lam({ map: tex === false ? null : texTang, color: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), tex === false ? 0 : .18) });
  const MS = { con: matMau(MAU.con), check: matMau(MAU.check), ban: matMau(MAU.ban), loc: lam({ color: MAU.loc, emissive: 0x0b5d2a, emissiveIntensity: .35 }), on: lam({ color: MAU.on, emissive: 0x5a0b0e, emissiveIntensity: .4 }) };
  // tòa ốp một ảnh mặt đứng liền (matTien.lien): uv chạy theo cả tòa nên kính vẽ sẵn bị lệch màu, căn trong bảng hàng dùng màu phẳng cho đúng màu chú thích
  const MSP = Object.fromEntries(['con', 'check', 'ban'].map(k => [k, lam({ color: MAU[k], emissive: MAU[k], emissiveIntensity: .22 })]));
  const texSang = vanSang(r, FH), ML = {}, matLoai = l => l && MAU_LOAI[l] ? (ML[l] ||= lam({ map: texSang, color: MAU_LOAI[l] })) : null;
  const loaiCua = o.loai || (() => '');   // loại căn chung (Studio, 1PN, 2PN+…) để tô màu khi căn chưa có trong bảng hàng; o.toMauLoai === false thì giữ kính
  const MT = { na: lam({ color: 0xf4efe4 }), con: lam({ color: 0x7fd19f }), check: lam({ color: 0xffe07a }), ban: lam({ color: 0xc3c6c9 }), loc: lam({ color: 0x4ade80 }), on: lam({ color: 0xff6b6b }) };
  const MDuoi = { mat: lam({ map: texTang, color: 0xfff1c4 }), de: lam({ map: texDe, color: 0xfff1c4 }) };   // tòa đang chọn
  // ảnh mặt tiền thật cắt từ phối cảnh chủ đầu tư (o.matTien[ma] hoặc ['*'] = { url, rong: mét ngang một ảnh, tang: số tầng trong ảnh }): ốp lặp lên mặt ngoài tòa thay mặt kính vẽ sẵn
  const MTien = {}; for (const ma of Object.keys(H.toa)) { const mt = (o.matTien || {})[ma] || (o.matTien || {})['*'] || H.toa[ma].mt; if (!mt) continue;
    const tx = tai.load(mt.url, () => can()); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; if (mt.lien) { tx.wrapS = THREE.MirroredRepeatWrapping; tx.wrapT = THREE.ClampToEdgeWrapping } else tx.repeat.set(1 / mt.rong, 1 / (FH * (mt.tang || 1))); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = r.capabilities.getMaxAnisotropy();
    MTien[ma] = { lien: mt.lien && mt.rong, mat: lam({ map: tx }), duoi: lam({ map: tx, color: 0xfff1c4 }) } }
  const mT = ma => MTien[ma] ? MTien[ma].mat : M.tang, mD = ma => MTien[ma] ? MTien[ma].duoi : MDuoi.mat;
  // ảnh mặt đứng khối đế, tầng đỉnh riêng từng tòa (theo phối cảnh, ảnh chụp chủ đầu tư)
  const MDe = {}, MDinh = {}; for (const [ma, t] of Object.entries(H.toa)) { if (t.mtDe) MDe[ma] = anhMat({ cao: TG.cao ? null : FH, ...t.mtDe }); if (t.mtDinh) MDinh[ma] = anhMat(t.mtDinh) }
  const mF = (ma, f) => f <= DE ? (MDe[ma] || M.de) : MDinh[ma] && f > (H.toa[ma].n || NT0) - (H.toa[ma].mtDinh.n || 2) ? MDinh[ma] : mT(ma);

  // ---- tòa: từng tầng một khối, tầng có mặt bằng thì thêm từng căn ----
  const T = {}, CAN = {}, bamT = [], bamC = [];
  for (const [ma, t] of Object.entries(H.toa)) {
    const g = new THREE.Group(); scene.add(g); const n = t.n || NT0, p = t.vien, tang = [], hop = {}, li = MTien[ma] && MTien[ma].lien, uvL = (g, p, f, y) => li && mF(ma, f) === mT(ma) ? uvLien(g, p, y, li, yS(n + 1, ma)) : g;
    for (let f = 1; f <= n; f++) {
      const pf = ((t.vienT || []).find(x => x.t.includes(f)) || {}).p || p;   // vienT: khối tầng khác viền tòa (tòa giật cấp)
      const m = new THREE.Mesh(uvL(dung(pf, cao(f, ma)), pf, f, yS(f, ma)), [M.top, mF(ma, f)]); m.position.y = yS(f, ma); m.userData = { toa: ma, f }; g.add(m); tang.push(m); bamT.push(m);
      const nh = (t.nhom || []).find(x => x.t.includes(f)); if (!nh) continue;
      hop[f] = nh.o.map(u => { const id = maCan(ma, f, u.c), pr = noRa(u.p, .12);
        const me = new THREE.Mesh(uvL(dung(pr, cao(f, ma) + .04), pr, f, yS(f, ma)), [MT.na, mF(ma, f)]); me.position.y = yS(f, ma) - .01; me.userData = { toa: ma, f, ma: id }; me.visible = false; g.add(me); bamC.push(me);
        const c = CAN[id] = { ma: id, toa: ma, f, c: u.c, l: u.l, p: u.p, me, mb: nh.mb }; return c }); hop[f].nh = nh;
    }
    const mai = new THREE.Mesh(new THREE.ShapeGeometry(hinh(p)), M.mai); mai.rotation.x = -Math.PI / 2; mai.position.y = yS(n + 1, ma) + .05; g.add(mai);
    const ven = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(p.map(([x, z]) => new THREE.Vector3(x, yS(n + 1, ma) + .3, z))), new THREE.LineBasicMaterial({ color: 0xb07a45, toneMapped: false })); g.add(ven);
    let lanCanM = null;
    if (t.lanCan) { const tx = tai.load(t.lanCan.url, () => can()); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(1 / (t.lanCan.rong || 4), 1); tx.colorSpace = THREE.SRGBColorSpace;
      const ml = lam({ map: tx, transparent: true, alphaTest: .35, side: THREE.DoubleSide }), y0 = yS(n + 1, ma), hl = t.lanCan.h || 3, q = p.concat([p[0]]), P = [], U = [], I = []; let d = 0;
      for (let i = 0; i < p.length; i++) { const [x1, z1] = q[i], [x2, z2] = q[i + 1], l = Math.hypot(x2 - x1, z2 - z1), b = P.length / 3; P.push(x1, y0, z1, x2, y0, z2, x2, y0 + hl, z2, x1, y0 + hl, z1); U.push(d, 0, d + l, 0, d + l, 1, d, 1); I.push(b, b + 1, b + 2, b, b + 2, b + 3); d += l }
      const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gl.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); gl.setIndex(I); gl.computeVertexNormals(); lanCanM = new THREE.Mesh(gl, ml); g.add(lanCanM) }
    const [gx, gz] = giua(p), ten = chu(t.ten || [`TÒA ${ma}`, `${n} tầng`], { cao: 7 * (o.coChu || 1) }); ten.position.set(gx, yS(n + 1, ma) + 14, gz); g.add(ten);
    T[ma] = { g, n, tang, hop, mai, ven, ten, gx, gz, p, lanCan: lanCanM, r: Math.max(...p.map(([x, z]) => Math.hypot(x - gx, z - gz))), nhanT: new THREE.Group() }; g.add(T[ma].nhanT);
  }
  // ---- cảnh quanh: o.canh = { url: toan-khu-3d.json, bo: khóa khu này, goc: thư mục } dựng tòa các khu khác thành khối tối màu (tòa của khu đang xem sáng hơn),
  //      bấm mở sa bàn 3D khu đó; o.nha = url nha-thap.json: nhà thấp tầng (khung OSM + lô) gộp một khối, cao minh họa ----
  const KHUAN = [], AN = new THREE.MeshBasicMaterial({ visible: false }), KHU = [];   // [x, z, cao] các tòa cảnh quanh: khung nhìn "cả khu"
  const veLocal = (mx, my) => [(mx - TAM[0]) / KM, (TAM[1] - my) / KM];
  // o.canh.dung(ctx): hàm dựng mặt ngoài riêng cho các tòa quanh (VD Cổ Loa: quanh.js); khi đó khối ở đây ẩn, chỉ giữ nhãn và chỗ bấm
  if (o.canh && o.canh.dung) Promise.resolve(o.canh.dung({ scene, r, can, met: veLocal, nang: sun.position })).catch(e => { console.warn('tòa quanh', e); KHUAN.forEach(m => { m.material = m.userData.vl }); can() });
  if (o.canh) fetch(o.canh.url).then(x => x.json()).then(C => { const KC = 1 / Math.cos(C.lat * RAD), cg = C.tang || { h1: 4.5, h: 3.3 }, mtC = {};
    const top = lam({ color: 0xa9a397 }), toi = 0x8b8b8b;
    for (const [k, t] of Object.entries(C.toa)) { if (o.canh.bo && k.startsWith(o.canh.bo + '·')) continue;
      const p = t.vien.map(([x, z]) => veLocal(C.tam[0] + x * KC, C.tam[1] - z * KC)), [gx, gz] = giua(p); if (Math.hypot(gx, gz) > 4000 * (o.xa || 1)) continue;
      const h = t.cao || cg.h1 + ((+t.n || 20) - 1) * cg.h; let mat = lam({ color: 0x9a978f });
      if (t.mt) { const tx = mtC[t.mt.url] ||= (() => { const a = tai.load(t.mt.url, () => can()); a.wrapS = a.wrapT = THREE.RepeatWrapping; a.repeat.set(1 / t.mt.rong, 1 / (FH * (t.mt.tang || 1))); a.colorSpace = THREE.SRGBColorSpace; return a })(); mat = lam({ map: tx, color: toi }) }
      const m = new THREE.Mesh(dung(p, h), [top, mat]); m.userData = { canh: (C.kt || {})[k] || {} }; scene.add(m); bamT.push(m); if (o.canh.dung) { m.userData.vl = m.material; m.material = AN; KHUAN.push(m) }
      let hm = h; for (const [vb, y0, y1] of t.bac || []) {   // khối giật cấp (bậc thang) đặt chồng: [viền, cao chân, cao đỉnh]
        const pb = vb.map(([x, z]) => veLocal(C.tam[0] + x * KC, C.tam[1] - z * KC)), mb = new THREE.Mesh(dung(pb, y1 - y0), [top, mat]); mb.position.y = y0; mb.userData = m.userData; scene.add(mb); bamT.push(mb); hm = Math.max(hm, y1); if (o.canh.dung) { mb.userData = { ...m.userData, vl: mb.material }; mb.material = AN; KHUAN.push(mb) } }
      KHU.push([gx, gz, hm]); const ten = [].concat(t.ten || k); if (!ten.length) continue; const nh = chu(ten, { cao: 5 * (o.coChu || 1), nen: 'rgba(60,64,72,.78)' }); nh.position.set(gx, hm + 10, gz); scene.add(nh) }
    can() }).catch(() => {});
  if (o.nha) fetch(o.nha).then(x => x.json()).then(N => { const R0 = RR / Math.PI, tuong = [], mai = [];
    for (const [h, ...d] of N.nha) { const p = []; let y = 0, x = 0; for (let i = 0; i < d.length; i += 2) { y += d[i]; x += d[i + 1]; const la = N.goc[0] + y * N.s, lo = N.goc[1] + x * N.s; p.push(veLocal(R0 * lo * RAD, R0 * Math.log(Math.tan(Math.PI / 4 + la * RAD / 2)))) }
      if (p.length < 3 || Math.hypot(p[0][0], p[0][1]) > 4000 * (o.xa || 1)) continue;
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; tuong.push(a[0], 0, a[1], b[0], 0, b[1], b[0], h, b[1], a[0], 0, a[1], b[0], h, b[1], a[0], h, a[1]) }
      const v = p.map(q => new THREE.Vector2(q[0], q[1])); for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(v, [])) mai.push(p[i][0], h, p[i][1], p[j][0], h, p[j][1], p[k][0], h, p[k][1]) }
    const gop = (a, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, lam({ color: c, side: THREE.DoubleSide })); scene.add(m) };
    gop(tuong, 0xe6dccb); gop(mai, 0xb5553f); can() }).catch(() => {});
  const pTang = (ma, f) => ((H.toa[ma].vienT || []).find(x => x.t.includes(f)) || {}).p || T[ma].p;   // viền khối tầng f (khối đế rộng hơn tòa)
  // viền căn trên mặt sàn tầng đang cắt
  const venCan = new THREE.Group(); scene.add(venCan); const matVen = new THREE.LineBasicMaterial({ color: 0x1d2023, toneMapped: false, transparent: true, opacity: .75 });

  const S = { toa: null, f: null, ma: null, tap: null };
  const trangThai = id => { const s = tt(id); return s === 'con' || s === 'check' || s === 'ban' ? s : 'na' };
  const veLai = () => {
    venCan.clear();
    for (const [ma, t] of Object.entries(T)) {
      // đang cắt tầng: tòa chọn cắt tại tầng đó, các tòa khác cũng ẩn phần cao hơn mặt sàn để không che mặt bằng
      const catY = S.toa && S.f ? yS(S.f, S.toa) : null, cat = ma === S.toa && S.f ? S.f : catY == null ? 0 : Math.max(0, ...t.tang.map((m, k) => yS(k + 1, ma) <= catY ? k + 1 : 0)), on = ma === S.toa;
      t.tang.forEach((m, k) => { const f = k + 1; m.visible = !cat || f <= cat; m.material = [M.top, on && !cat ? (f <= DE ? MDuoi.de : mD(ma)) : mF(ma, f)] });
      for (const [f0, ds] of Object.entries(t.hop)) { const f = +f0;
        for (const c of ds) { const st = trangThai(c.ma), loc = S.tap && S.tap.has(c.ma), sel = c.ma === S.ma, hien = !cat || f <= cat;
          // mặt tòa: căn có trạng thái bảng hàng thì tô màu; khi lọc, căn khớp sáng xanh
          const mat = sel ? MS.on : loc ? MS.loc : st !== 'na' ? (MTien[ma] && MTien[ma].lien ? MSP : MS)[st] : o.toMauLoai === false || MTien[ma] ? null : matLoai(loaiCua(c.ma));
          c.me.visible = hien && (!!mat || (f === cat && ma === S.toa));
          c.me.material = [f === cat && ma === S.toa ? (sel ? MT.on : loc ? MT.loc : st === 'na' && o.sanLoai ? matLoai(loaiCua(c.ma)) || MT[st] : MT[st]) : M.top, mat || (on && !cat ? mD(ma) : mF(ma, f))];
          if (f === cat && ma === S.toa) venCan.add(Object.assign(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(c.p.map(([x, z]) => new THREE.Vector3(x, yS(f, ma) + cao(f, ma) + .08, z))), matVen), { renderOrder: 4 }));
        } }
      t.mai.visible = t.ven.visible = !cat; if (t.lanCan) t.lanCan.visible = !cat; t.ten.visible = catY == null; t.nhanT.visible = !!cat;
    }
    DUONG.forEach(m => { m.visible = !S.f }); nhKhoa = null; can();
  };

  // ---- nhãn căn ngoài mép tòa (nhan-ngoai.js) ----
  const NN = window.NhanNgoai ? NhanNgoai.tao(box, { chiToi: !!o.nhanCoDinh, chon: m => o.onCan && o.onCan(m), xa: 24, le: 2, boQua: '.op-mb' }) : null; let nhKhoa = null;
  const v3 = new THREE.Vector3();
  // ---- ốp ảnh mặt bằng chủ đầu tư lên sàn tầng đang cắt (thẻ img + CSS matrix3d, hoà màu multiply để nền trắng của bản vẽ trong suốt) ----
  const OP = document.createElement('img'); OP.className = 'op-mb'; OP.alt = '';   // .op-mb: nhãn căn không né khung ảnh (lề trắng bản vẽ rất rộng), chỉ né sàn tòa
  OP.referrerPolicy = 'no-referrer'; OP.decoding = 'async'; OP.draggable = false;
  Object.assign(OP.style, { position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', pointerEvents: 'none', mixBlendMode: 'multiply', opacity: .95, display: 'none', zIndex: 1, maxWidth: 'none' });
  r.domElement.after(OP); OP.onload = () => can(); OP.onerror = () => { OP.dataset.loi = OP.src; OP.style.display = 'none' };
  let opK = null;
  const homo = (s, d) => { // 4 điểm nguồn -> 4 điểm đích: ma trận 3x3 (h33 = 1)
    const A = [], b = []; for (let i = 0; i < 4; i++) { const [x, y] = s[i], [u, v] = d[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v) }
    for (let c = 0; c < 8; c++) { let p = c; for (let r2 = c + 1; r2 < 8; r2++) if (Math.abs(A[r2][c]) > Math.abs(A[p][c])) p = r2; [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
      for (let r2 = 0; r2 < 8; r2++) if (r2 !== c) { const k = A[r2][c] / A[c][c]; for (let j = c; j < 8; j++) A[r2][j] -= k * A[c][j]; b[r2] -= k * b[c] } }
    return b.map((v, i) => v / A[i][i]) };
  const veOp = () => { const t = S.toa && T[S.toa], ds = t && S.f && t.hop[S.f], nh = ds && ds.nh, op = nh && nh.op, u = op && o.anh && o.anh(S.toa, S.f, nh);
    if (!u || OP.dataset.loi === u) { OP.style.display = 'none'; return }
    if (OP.dataset.u !== u) { OP.dataset.u = u; OP.src = u; OP.style.width = op.w + 'px'; OP.style.height = op.h + 'px'; opK = null; OP.style.display = 'none' }
    const [a, b, c, d, e, f] = op.m, y = yS(S.f, S.toa) + cao(S.f, S.toa) + .09, w = W(), h = Hh();
    const goc = [[0, 0], [op.w, 0], [op.w, op.h], [0, op.h]], dich = [];
    for (const [x0, y0] of goc) { v3.set(a * x0 + b * y0 + c, y, d * x0 + e * y0 + f).project(cam); if (v3.z > 1 || v3.z < -1) { OP.style.display = 'none'; return } dich.push([(v3.x + 1) / 2 * w, (1 - v3.y) / 2 * h]) }
    const H8 = homo(goc, dich);
    OP.style.transform = `matrix3d(${H8[0]},${H8[3]},0,${H8[6]},${H8[1]},${H8[4]},0,${H8[7]},0,0,1,0,${H8[2]},${H8[5]},0,1)`;
    const xong = OP.complete && OP.naturalWidth > 0; if (!xong) { OP.style.display = 'none'; return }
    // clip-path gán khi ảnh đã tải và đang hiện (Chrome không vẽ lại clip-path gán lúc phần tử còn ẩn)
    const k = S.toa + '|' + S.f + '|' + u; if (opK !== k || OP.style.display === 'none') { OP.style.display = ''; opK = k; const det = a * e - b * d, px = ([x, z]) => [(e * (x - c) - b * (z - f)) / det, (-d * (x - c) + a * (z - f)) / det];
      // nới viền 2,5 m ra MỌI phía: viền tòa + một dải quanh từng cạnh (gộp bằng path nonzero). Không đẩy đỉnh ra xa tâm: tòa chữ L, chữ V tâm nằm ngoài khối, cạnh phía trong bị đẩy ngược vào, cắt mất mép bản vẽ
      const P = pTang(S.toa, S.f), ds = [P], R = op.le ?? 2.5;   // op.le: viền tòa đã lấy đúng nét bản vẽ thì chỉ nới chừng này (mét)
      P.forEach((A, i) => { const B = P[(i + 1) % P.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < 1e-6) return; const ux = (B[0] - A[0]) / l * R, uz = (B[1] - A[1]) / l * R;
        ds.push([[A[0] - ux + uz, A[1] - uz - ux], [B[0] + ux + uz, B[1] + uz - ux], [B[0] + ux - uz, B[1] + uz + ux], [A[0] - ux - uz, A[1] - uz + ux]]) });
      const duong = ds.map(q => { const v = q.map(px); let s2 = 0; v.forEach((p, i) => { const n = v[(i + 1) % v.length]; s2 += p[0] * n[1] - n[0] * p[1] }); if (s2 < 0) v.reverse(); return 'M' + v.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z' }).join('');
      OP.style.clipPath = 'none'; void OP.offsetWidth; OP.style.clipPath = `path("${duong}")` } };
  // ---- nhãn căn CỐ ĐỊNH trên mặt sàn, kiểu Gamuda Central Park (o.nhanCoDinh: true hoặc { w, h } cỡ ô tính bằng mét): ô nằm phẳng quanh tòa, xoay và phóng theo bản vẽ, không chạy theo màn hình.
  // Chữ quay theo góc nhìn mặc định; xoay quá nửa vòng thì chữ lật 180° tại chỗ cho khỏi ngược
  const ND = new THREE.Group(); scene.add(ND); let ndLat = false; const ndCho = {}, NDC = o.nhanCoDinh ? { w: 8, h: 5.8, ...(o.nhanCoDinh === true ? {} : o.nhanCoDinh) } : null;
  const ndEx = (() => { const l = Math.hypot(GOC[0], GOC[2]) || 1; return [GOC[2] / l, -GOC[0] / l] })(), ndEy = [-ndEx[1], ndEx[0]], ndMau = { con: '#0f8a4a', check: '#f5b800', ban: '#6d7378' };
  const ndGo = () => { ND.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.map && m.material.map.dispose(); m.material.dispose() } }); ND.clear() };
  const ndTam = (q, y) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap(([x, z]) => [x, y, z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g };
  const ndVe = (u, W0, H0, sang) => { const c = document.createElement('canvas'), R = 60; c.width = Math.round(W0 * R); c.height = Math.round(H0 * R); const g = c.getContext('2d'), w = c.width, h = c.height, F = '"Be Vietnam Pro",system-ui,sans-serif', b = 5, dong = String(u.phu).split(/<br\s*\/?>|<\/i>\s*<i>/i).map(t => t.replace(/<[^>]*>/g, '').trim()).filter(Boolean).flatMap(t => { const m = t.match(/^(.+m²) (tầng.+)$/) || t.match(/^(tầng trên) (.+)$/); return m ? [m[1], m[2]] : [t] }), hd = h * .37;
    const chu = (t, co, dam, y, mau) => { g.font = `${dam} ${co}px ${F}`; const r = g.measureText(t).width; if (r > w - 34) g.font = `${dam} ${co * (w - 34) / r}px ${F}`; g.fillStyle = mau; g.fillText(t, w / 2, y) }, nen = u.on ? '#e31b23' : sang ? (u.tt === 'check' ? '#fff59a' : '#7dffa8') : ndMau[u.tt] || '#1f4a3c', chuMa = u.on ? '#fff' : u.tt === 'check' ? '#2b2100' : sang ? '#053d1f' : '#fff';
    g.beginPath(); g.roundRect(b, b, w - 2 * b, h - 2 * b, 26); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip(); g.fillStyle = nen; g.fillRect(0, 0, w, hd); g.restore(); g.lineWidth = b * 1.6; g.strokeStyle = nen; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; chu(u.ma, h * .27, 800, hd * .55, chuMa); const co = Math.min(h * .25, (h - hd) / Math.max(1, dong.length) * .82); dong.forEach((t, i) => chu(t, co, 700, hd + (h - hd - b) * (i + .5) / dong.length, '#1d2023'));
    const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = r.capabilities.getMaxAnisotropy(); return x };
  const ndDung = (ds, nen, y) => { ndGo(); const { w, h } = NDC, kc = [S.toa, ds[0].p[0], ds.length, ds.nh && ds.nh.mb].join('|'), cho = ndCho[kc] ||= NhanNgoai.coDinh(ds.map(u => ({ p: u.p, w, h })), nen, ndEx), co = ds.some(u => u.on); ndLat = false;
    ds.forEach((u, i) => { const q = cho[i]; if (!q) return; const mo = (co && !u.on) || u.mo, dx = q.ax - q.x, dz = q.az - q.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l * .09, nz = dx / l * .09;
      const v = new THREE.Mesh(ndTam([[q.x + nx, q.z + nz], [q.ax + nx, q.az + nz], [q.ax - nx, q.az - nz], [q.x - nx, q.z - nz]], y + .02), new THREE.MeshBasicMaterial({ color: u.on ? 0xe31b23 : ndMau[u.tt] || 0x1d2023, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: mo ? .55 : 1, toneMapped: false })); v.renderOrder = 19; ND.add(v);
      const goc = (a, b) => [q.x + ndEx[0] * a * w / 2 + ndEy[0] * b * h / 2, q.z + ndEx[1] * a * w / 2 + ndEy[1] * b * h / 2];
      const m = new THREE.Mesh(ndTam([goc(-1, -1), goc(1, -1), goc(1, 1), goc(-1, 1)], y + .04), new THREE.MeshBasicMaterial({ map: ndVe(u, w, h), color: mo ? 0xc9c9c9 : 0xffffff, side: THREE.DoubleSide, depthTest: false, transparent: true, toneMapped: false })); m.renderOrder = u.on ? 21 : 20; m.userData = { ma: u.ma, toa: S.toa, f: S.f, nd: 1 }; ND.add(m);
      if (!u.on && !mo && (u.tt === 'con' || u.tt === 'check')) { const s = new THREE.Mesh(m.geometry.clone(), new THREE.MeshBasicMaterial({ map: ndVe(u, w, h, true), side: THREE.DoubleSide, depthTest: false, transparent: true, toneMapped: false })); s.renderOrder = 20.5; s.visible = false; s.raycast = () => {}; s.userData = { nd: 1, nhay: 1 }; ND.add(s) } }) };
  if (NDC && window.Nhay) Nhay.nhip(box, b => { let co = false; for (const m of ND.children) if (m.userData.nhay) { m.visible = b; co = true } if (co) can() });   // căn còn hàng, check nháy (anh Hiếu 31/12/2026)
  const ndXoay = () => { if (!ND.children.length) return; const e = cam.matrixWorld.elements, k = e[0] * ndEx[0] + e[2] * ndEx[1], lat = ndLat ? k < .2 : k < -.2; if (lat === ndLat) return; ndLat = lat; for (const m of ND.children) if (m.userData.nd) { m.geometry.attributes.uv.array.set(lat ? [1, 0, 0, 0, 0, 1, 1, 1] : [0, 1, 1, 1, 1, 0, 0, 0]); m.geometry.attributes.uv.needsUpdate = true } };
  if (NDC && document.fonts) { const F = '"Be Vietnam Pro"'; Promise.all([document.fonts.load(`800 40px ${F}`, 'L1.1501'), document.fonts.load(`700 40px ${F}`, 'tầng m²')]).then(() => { nhKhoa = null; can() }).catch(() => {}) }
  const xepNhan = () => { if (!NN) return; const t = S.toa && T[S.toa], ds = t && S.f && t.hop[S.f];
    if (!ds) { if (nhKhoa !== '') { NN.dat('', null); nhKhoa = ''; if (NDC) { ndGo(); can() } } return }
    const k = [S.toa, S.f, S.ma, S.tap ? [...S.tap].join() : ''].join('|');
    if (k !== nhKhoa) { nhKhoa = k; const nd = ds.map(c => { const st = trangThai(c.ma), loc = !S.tap || S.tap.has(c.ma), x = (o.nhan && o.nhan(c.ma)) || {};
      return { ma: c.ma, ten: c.ma, phu: x.phu || c.l || '', tt: st === 'na' ? '' : st, on: c.ma === S.ma, mo: !!S.tap && !loc, uu: c.ma === S.ma ? 9 : loc && S.tap ? 6 : st === 'con' ? 5 : st === 'check' ? 4 : 2, p: c.p } }), nen = [pTang(S.toa, S.f)]; NN.dat(k, nd, nen); if (NDC) { nd.nh = ds.nh; ndDung(nd, nen, yS(S.f, S.toa) + cao(S.f, S.toa) + .1); can() } }
    const w = W(), h = Hh(), y = yS(S.f, S.toa) + cao(S.f, S.toa) + .1;
    NN.xep(p => { v3.set(p[0], y, p[1]).project(cam); return v3.z > 1 ? null : [(v3.x + 1) / 2 * w, (1 - v3.y) / 2 * h] }) };

  // ---- camera ----
  let lechOn = false;
  const lech = on => { lechOn = on; if (on) { const w = W(), h = Hh(); w > 700 ? cam.setViewOffset(w, h, w * .14, 0, w, h) : cam.setViewOffset(w, h, 0, h * .16, w, h) } else cam.clearViewOffset(); cam.updateProjectionMatrix(); can() };
  const tamAll = H.nhin ? H.nhin.tam : (() => { const v = Object.values(T); return [v.reduce((s, t) => s + t.gx, 0) / v.length, v.reduce((s, t) => s + t.gz, 0) / v.length] })();
  const tamR = H.nhin ? H.nhin.r : Math.max(...Object.values(T).map(t => Math.hypot(t.gx - tamAll[0], t.gz - tamAll[1]) + (t.r || 20)));
  // tòa cao (trên 30 tầng): lùi xa và nhìn cao hơn theo chiều cao tòa để thấy trọn tòa
  const nhin = (ma, nhanh, yT, gan) => { const t = ma ? T[ma] : null, cx = t ? t.gx : tamAll[0], cz = t ? t.gz : tamAll[1], cT = t ? yS(t.n + 1, ma) : Math.max(...Object.entries(T).map(([k, x]) => yS(x.n + 1, k)));
    const d = Math.max((gan && t ? Math.max(150, t.r * 4.6, W() > 700 ? t.r * 9.7 / (W() / Hh()) : 0) : t ? 230 : Math.max(330, tamR * 2.4)) * Math.max(1, 1.25 / (W() / Hh())), gan ? 0 : cT * (t ? 2.7 : 3.5) * Math.max(1, .9 / (W() / Hh()))), toi = new THREE.Vector3(cx, yT ?? Math.max(t ? 38 : 30, gan ? 0 : cT * .45), cz);
    const tu = gan ? new THREE.Vector3(cx + GOC[0] * d * .6, toi.y + d * .78, cz + GOC[2] * d * .6) : new THREE.Vector3(cx + GOC[0] * d, d * GOC[1], cz + GOC[2] * d);
    // nhãn nằm trên mặt sàn: nhìn gần và dốc hơn cho chữ dễ đọc, vừa khít tòa kèm nhãn
    // (từ 31/12/2026 áp dụng cho mọi trang: nhãn của nhan-ngoai.js v15 cũng dính theo mặt sàn, to nhỏ theo mặt bằng)
    if (gan && t) { const vf = Math.tan(cam.fov * Math.PI / 360), hf = vf * W() / Hh(), k = (t.r || 40) + (hf < vf ? 6 : 13), l = Math.max(k / hf, k * .95 / vf) * (hf < vf ? 1.04 : 1.2); if (hf < vf) { toi.x -= ndEx[0] * k * .13; toi.z -= ndEx[1] * k * .13 } /* điện thoại: chừa cột tầng bên trái */ tu.set(GOC[0] * .5, .92, GOC[2] * .5).setLength(l).add(toi) }
    if (nhanh) { ctl.target.copy(toi); cam.position.copy(tu); ctl.update(); can(); return }
    const a0 = ctl.target.clone(), b0 = cam.position.clone(), t0 = performance.now();
    const buoc = () => { const k = Math.min(1, (performance.now() - t0) / 700), e = k * k * (3 - 2 * k); ctl.target.lerpVectors(a0, toi, e); cam.position.lerpVectors(b0, tu, e); ctl.update(); can(); if (k < 1) requestAnimationFrame(buoc) }; buoc() };
  nhin(null, true);

  // ---- bấm, rê ----
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const trung = e => { const b = r.domElement.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(v2, cam);
    const n = NDC && ray.intersectObjects(ND.children.filter(m => m.userData.nd), false)[0]; if (n) return n.object.userData;
    const h = ray.intersectObjects([...bamC.filter(m => m.visible), ...bamT.filter(m => m.visible)], false)[0]; return h ? h.object.userData : null };
  let xuong = null;
  r.domElement.addEventListener('pointerdown', e => { xuong = [e.clientX, e.clientY] });
  r.domElement.addEventListener('pointerup', e => { if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 6) return; const h = trung(e);
    if (h && h.canh) { if (o.onCanh) return o.onCanh(h.canh, (o.canh && o.canh.goc || '/du-an/Ecopark-Hung-Yen/') + (h.canh.d3 || '')); if (h.canh.d3) location.href = (o.canh && o.canh.goc || '/du-an/Ecopark-Hung-Yen/') + h.canh.d3; return }
    if (h && h.ma) return o.onCan && o.onCan(h.ma); o.onToa && o.onToa(h ? h.toa : null, h ? h.f : null) });
  r.domElement.addEventListener('pointermove', e => { if (e.buttons) return; r.domElement.style.cursor = trung(e) ? 'pointer' : '' });
  const doi = () => { cam.aspect = W() / Hh(); lech(lechOn); r.setSize(W(), Hh()); can() };
  new ResizeObserver(doi).observe(box);
  // o.them(ctx): lớp thêm của từng khu (vd nền bản đồ khu Cổ Loa); trả { ve() } được gọi trước mỗi lần vẽ
  let THEM = null; if (o.them) Promise.resolve(o.them({ THREE, scene, cam, r, can, met: veLocal, W, H: Hh })).then(x => { THEM = x; can() }).catch(e => console.warn('lớp thêm', e));
  const lap = () => { requestAnimationFrame(lap); if (ctl.update()) ve = true; if (!ve) return; ve = false; if (THEM && THEM.ve) THEM.ve(); if (NDC) { cam.updateMatrixWorld(); ndXoay() } r.render(scene, cam); xepNhan(); veOp() }; lap();
  veLai();

  // bàn phím điều khiển (phối cảnh): xoay quanh tâm, nghiêng, phóng, rê — tính bằng toạ độ cầu quanh ctl.target
  const dk = (xoay = 0, nghieng = 0, zoom = 1, reNgang = 0, reDoc = 0) => {
    const off = cam.position.clone().sub(ctl.target), sph = new THREE.Spherical().setFromVector3(off);
    sph.theta += xoay; sph.phi = Math.max(.08, Math.min(ctl.maxPolarAngle, sph.phi + nghieng));
    sph.radius = Math.max(ctl.minDistance, Math.min(ctl.maxDistance, sph.radius * zoom));
    if (reNgang || reDoc) { const s = Math.sin(sph.theta), c = Math.cos(sph.theta), b = sph.radius * .0016, dx = (reNgang * c - reDoc * s) * b, dz = (reNgang * s + reDoc * c) * b; ctl.target.x += dx; ctl.target.z += dz; }
    off.setFromSpherical(sph); cam.position.copy(ctl.target).add(off); ctl.update(); can();
  };

  return {
    r, T, dk,
    dsCan: () => Object.values(CAN).map(({ ma, toa, f, c, l, mb }) => ({ ma, toa, tang: f, c, l, mb })),
    them: () => THEM,
    nhin: ma => { lech(false); nhin(ma) },
    // nhìn cả khu: khung trọn các tòa của dự án và cảnh quanh
    khu: () => { if (!KHU.length) return nhin(null); lech(false); S.toa = null; S.f = null; S.ma = null; veLai(); const ds = [...KHU, ...Object.values(T).map(t => [t.gx, t.gz, 150])], x0 = Math.min(...ds.map(q => q[0])), x1 = Math.max(...ds.map(q => q[0])), z0 = Math.min(...ds.map(q => q[1])), z1 = Math.max(...ds.map(q => q[1]));
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, d = Math.min(ctl.maxDistance * .95, Math.max(x1 - x0, z1 - z0) * 1.12 * Math.max(1, 1.25 / (W() / Hh())) + 260), toi = new THREE.Vector3(cx, 20, cz), tu = new THREE.Vector3(cx + GOC[0] * d, d * Math.max(GOC[1], .75), cz + GOC[2] * d);
      const a0 = ctl.target.clone(), b0 = cam.position.clone(), t0 = performance.now(), buoc = () => { const k = Math.min(1, (performance.now() - t0) / 900), e = k * k * (3 - 2 * k); ctl.target.lerpVectors(a0, toi, e); cam.position.lerpVectors(b0, tu, e); ctl.update(); can(); if (k < 1) requestAnimationFrame(buoc) }; buoc() },
    chon: ma => { S.toa = ma; S.f = null; S.ma = null; lech(false); veLai(); nhin(ma) },
    tang: (ma, f) => { S.toa = ma; S.f = f || null; if (!f) { lech(false); veLai(); return nhin(ma) } veLai(); lech(false); nhin(ma, false, yS(f, ma) + 2, true) },
    can: ma => { const c = CAN[ma]; S.ma = ma || null; if (!c) { veLai(); return } S.toa = c.toa; S.f = c.f; veLai(); lech(false); nhin(c.toa, false, yS(c.f, c.toa) + 2, true) },
    loc: tap => { S.tap = tap && tap.size ? tap : null; veLai() },
    capNhat: veLai,
  };
}
