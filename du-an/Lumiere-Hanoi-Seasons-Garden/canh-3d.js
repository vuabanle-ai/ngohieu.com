// Cảnh 3D phân khu The Bloom: nền là tổng mặt bằng của chủ đầu tư, hai tòa L1, L2 dựng theo mặt bằng từng tầng.
// Mỗi vị trí căn là một InstancedMesh, mỗi tầng một bản sao, tô màu theo tình trạng căn.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toNuoc } from '/assets/mat-nuoc.js?v=17';
// Ảnh vệ tinh Esri quanh dự án. Tâm cảnh (gốc toạ độ, giữa tổng mặt bằng) theo web mercator; mặt bằng xoay 35,72° so với hướng bắc
// (trục x chạy dọc đường Nguyễn Trãi về phía đông bắc). Căn theo đường Nguyễn Trãi, tuyến metro 2A và bãi đất dự án trên ảnh Esri 12/2026.
const TAM = [11778750, 2391206], KM = 1 / Math.cos(20.9944 * Math.PI / 180), RR = 20037508.342789244, XOAY = -35.72 * Math.PI / 180;
const FH = 3.4, Y2 = 5.2;                                   // chiều cao minh họa: tầng 1 cao 5,2m, các tầng trên 3,4m
export const caoDo = f => f <= 1 ? 0 : Y2 + (f - 2) * FH;   // mặt sàn tầng f
const MAU = { con: 0x24c871, check: 0xf2b51f, ban: 0x8b9096 };

// lùi đường viền vào trong d met
function lui(p, d) {
  const n = p.length, S = p.reduce((s, a, i) => { const b = p[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1] }, 0) > 0 ? 1 : -1;
  return p.map((b, i) => {
    const a = p[(i - 1 + n) % n], c = p[(i + 1) % n];
    let u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; const lu = Math.hypot(...u), lv = Math.hypot(...v);
    u = [u[0] / lu, u[1] / lu]; v = [v[0] / lv, v[1] / lv];
    const m = [-(u[1] + v[1]) * S, (u[0] + v[0]) * S], k = 1 + u[0] * v[0] + u[1] * v[1];
    return k < .15 ? b : [b[0] + m[0] / k * d, b[1] + m[1] / k * d];
  });
}
const hinh = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
const dung = (p, h) => { const g = new THREE.ExtrudeGeometry(hinh(p), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g };
const giua = p => { let s = 0, x = 0, y = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c }); return [x / s / 3, y / s / 3] };

// mặt thoáng của căn: hướng ra ngoài tòa (4 phương) và điểm giữa mép ngoài, để đặt nhãn cạnh căn chứ không đè lên mặt bằng
const trong = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c } return c };
function mepNgoai(p, vien) {
  let nhat = null;
  for (const [nx, nz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const ds = p.map(([x, z]) => nx ? z : x), a = Math.min(...ds), b = Math.max(...ds), m = [], N = 40;
    for (let i = 0; i < N; i++) { const t = a + (b - a) * (i + .5) / N; let d = -1e9;       // mép xa nhất của căn theo hướng này tại vị trí t
      p.forEach((u, k) => { const v = p[(k + 1) % p.length], [u1, u2, v1, v2] = nx ? [u[1], u[0], v[1], v[0]] : [u[0], u[1], v[0], v[1]]; if (u1 > t !== v1 > t) d = Math.max(d, (u2 + (v2 - u2) * (t - u1) / (v1 - u1)) * (nx + nz)) });
      const q = k => nx ? [(d + k) * nx, t] : [t, (d + k) * nz]; if ([1, 2.5, 4, 6, 8].every(k => !trong(...q(k), vien))) m.push([t, d]) }
    const L = m.length / N * (b - a); if (m.length && (!nhat || L > nhat.L + .01)) { const t = (m[0][0] + m[m.length - 1][0]) / 2, d = Math.max(...m.map(x => x[1])); nhat = { L, n: [nx, nz], p: nx ? [d * nx, t] : [t, d * nz] } }
  }
  return nhat || { n: [0, 1], p: giua(p) };
}

function vanMat(r) {       // mặt đứng một tầng: băng sàn, kính, đố đứng
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#5f7280'; x.fillRect(0, 22, 128, 88); x.fillStyle = '#93a9b5'; x.fillRect(10, 26, 46, 80); x.fillStyle = '#7f95a2'; x.fillRect(68, 26, 50, 80);
  x.fillStyle = '#c9b48c'; x.fillRect(0, 0, 5, 128); x.fillStyle = '#454b52'; x.fillRect(60, 22, 4, 88); x.fillRect(0, 108, 128, 4);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 3.6, 1 / FH); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
function chu(t, o = {}) {   // nhãn chữ -> Sprite
  const h = 64, pad = o.pad ?? 26, c = document.createElement('canvas'), x = c.getContext('2d'), f = `800 ${h * .62}px "Be Vietnam Pro",sans-serif`;
  x.font = f; c.width = Math.ceil(x.measureText(t).width + pad * 2); c.height = h + 8; x.font = f;
  x.fillStyle = o.nen || 'rgba(17,40,34,.92)'; x.beginPath(); x.roundRect(2, 2, c.width - 4, c.height - 4, 18); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, c.width / 2, c.height / 2 + 3);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); const H = o.cao || 7; s.scale.set(H * c.width / c.height, H, 1); s.renderOrder = 9; return s;
}
function chuNam(t, w) {   // chữ nằm trên mặt đất
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = '800 90px "Be Vietnam Pro",sans-serif'; x.font = f; c.width = x.measureText(t).width + 40; c.height = 130; x.font = f;
  x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 14; x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText(t, c.width / 2, 66); x.fillText(t, c.width / 2, 66);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w * c.height / c.width), new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false }));
  p.rotation.x = -Math.PI / 2; p.renderOrder = 2; return p;
}

export function taoCanh(box, HK, Q, { onChon, onRe, gia, nhe }) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 2, 3000);
  scene.fog = new THREE.Fog(0xdfe8ec, 620, 1350);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa48f, 1.9)); const sun = new THREE.DirectionalLight(0xfff2dc, 2.2); sun.position.set(-160, 260, -220); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .492; ctl.minDistance = 35; ctl.maxDistance = 900; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  // mặt đất
  const dat = new THREE.Mesh(new THREE.CircleGeometry(1600, 48), new THREE.MeshBasicMaterial({ color: 0xc3cdc0 })); dat.rotation.x = -Math.PI / 2; dat.position.y = -4; scene.add(dat);
  const vt = new THREE.Group(); vt.rotation.y = XOAY; scene.add(vt);
  const tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous');
  const o4 = (z, ban, y, lech) => { const T = 2 * RR / 2 ** z, i0 = Math.floor((TAM[0] + RR) / T), j0 = Math.floor((RR - TAM[1]) / T), k = T / KM;
    for (let i = i0 - ban; i <= i0 + ban; i++) for (let j = j0 - ban; j <= j0 + ban; j++) {
      const cx = ((i + .5) * T - RR - TAM[0]) / KM, cz = (TAM[1] - (RR - (j + .5) * T)) / KM; if (Math.hypot(cx, cz) > (ban + .75) * k) continue;
      tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`, t => { toNuoc(t, z, i, j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
        const m = new THREE.Mesh(new THREE.PlaneGeometry(k + .2, k + .2), new THREE.MeshBasicMaterial({ map: t, color: 0xf2efe8, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.renderOrder = -lech; vt.add(m); can() }, undefined, () => {}) } };
  o4(15, 2, -3, 6); o4(17, 2, -2, 4); if (!nhe) o4(18, 2, -1, 2);
  const tex = new THREE.TextureLoader(), nenM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), nen = new THREE.Mesh(new THREE.PlaneGeometry(HK.nen.w, HK.nen.h), nenM); nen.rotation.x = -Math.PI / 2; scene.add(nen);
  const nap = (u, f) => tex.load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); f(t); can() });
  nap('nen-tmb-nho.jpg', t => { nenM.map = t; nenM.needsUpdate = true; if (!nhe) nap('nen-tmb.jpg', t2 => { nenM.map = t2; nenM.needsUpdate = true; t.dispose() }) });
  const dn = chuNam('ĐƯỜNG NGUYỄN TRÃI', 120); dn.position.set(0, .4, -HK.nen.h / 2 + 26); scene.add(dn); const nam = [dn];
  [[-109.8, -19.9], [94.4, -22.2]].forEach(([x, z]) => { const t = chuNam('TRƯỜNG HỌC', 46); t.position.set(x, .5, z); scene.add(t); nam.push(t) });   // hai khối mái trắng giữa vườn cây

  // 8 tòa giai đoạn sau, chưa xây: khối kính trong suốt để khách thấy tầm nhìn từ L1, L2. Viền mái dò trên tổng mặt bằng (pixel ảnh 4096 × 3311);
  // chiều cao minh họa 36 tầng (dự án 35 – 46 tầng), chưa có số tầng từng tòa.
  const KINH = [[[520,530],[700,530],[700,980],[1280,980],[1280,1150],[520,1150]], [[1080,525],[1690,525],[1690,1180],[1500,1180],[1500,700],[1080,700]],
    [[510,1810],[1220,1810],[1220,1965],[700,1965],[700,2215],[510,2215]], [[510,2405],[700,2405],[700,2650],[1195,2650],[1195,2810],[510,2810]], [[1410,2190],[1600,2190],[1600,2875],[1410,2875]],
    [[2355,1855],[2885,1855],[2885,2050],[2355,2050]], [[2220,2340],[2420,2340],[2420,2880],[2220,2880]],
    [[3150,1875],[3315,1875],[3315,2715],[3115,2715],[3115,2810],[2640,2810],[2640,2555],[3005,2555],[3005,2470],[3150,2470]]];
  const kinhM = new THREE.MeshLambertMaterial({ color: 0xa9d8ec, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }),
    vienM = new THREE.LineBasicMaterial({ color: 0xeaf7ff, transparent: true, opacity: .75, depthWrite: false }), sanM = new THREE.LineBasicMaterial({ color: 0xd7eef8, transparent: true, opacity: .3, depthWrite: false });
  const kinh = new THREE.Group(); scene.add(kinh); const CK = caoDo(37);
  for (const q of KINH) { const p = q.map(([u, v]) => [u / 4096 * HK.nen.w - HK.nen.w / 2, v / 3311 * HK.nen.h - HK.nen.h / 2]), g = dung(p, CK);
    const m = new THREE.Mesh(g, kinhM); m.renderOrder = 5; kinh.add(m); const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), vienM); e.renderOrder = 6; kinh.add(e);
    const vong = new THREE.BufferGeometry().setFromPoints([...p, p[0]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
    for (let f = 6; f < 37; f += 5) { const l = new THREE.Line(vong, sanM); l.position.y = caoDo(f); l.renderOrder = 6; kinh.add(l) } }

  const mat = vanMat(r), T = {}, tam = [], nhan = []; let day = null;
  const mTop = new THREE.MeshLambertMaterial({ color: 0xffffff }), mSide = new THREE.MeshLambertMaterial({ map: mat });
  const toi = new THREE.MeshLambertMaterial({ map: mat, color: 0x6d747a }), vang = new THREE.MeshStandardMaterial({ color: 0xd8b45f, metalness: .35, roughness: .45 });
  for (const [k, g] of Object.entries(HK.toa)) {
    const m = p => p.map(([x, z]) => [x / g.ppm, z / g.ppm]), G = new THREE.Group(); G.position.set(g.x, 0, g.z); scene.add(G);
    const d = Q.toa[k], vien = m(g.vien), fs = d.tang.map(x => +x[0]), f0 = fs[0], f1 = fs[fs.length - 1], o = T[k] = { k, G, d, f1, o: [], vien, g, roof: new THREE.Group() };
    G.add(new THREE.Mesh(dung(vien, caoDo(f0)), [new THREE.MeshLambertMaterial({ color: 0xd9d2c4 }), new THREE.MeshLambertMaterial({ map: mat, color: 0xffe3b0 })]));   // khối đế
    // lõi: hành lang, thang máy
    const loi = new THREE.InstancedMesh(dung(lui(vien, .7), FH), toi, fs.length); o.loi = loi; G.add(loi);
    const M = new THREE.Matrix4(); fs.forEach((f, i) => loi.setMatrixAt(i, M.makeTranslation(0, caoDo(f), 0)));
    // từng vị trí căn
    d.cot.forEach((c, j) => {
      const gop = i => k === 'L1' && c === '11' && d.nhom[d.tang[i][1]].l[j] === '2BR';      // tòa L1 tầng 40–46: gộp vị trí 11 và 12
      for (const g2 of [false, true]) {
        const ids = d.tang.map((_, i) => i).filter(i => d.nhom[d.tang[i][1]].c[j] && gop(i) === g2); if (!ids.length) continue;
        const a = g.can['12'], b = g.can['11'], p = m(g2 ? [a[0], b[1], b[2], a[3]] : g.can[c]);
        const im = new THREE.InstancedMesh(dung(lui(p, .09), FH - .12), [mTop, mSide], ids.length);
        ids.forEach((i, n) => im.setMatrixAt(n, M.makeTranslation(0, caoDo(fs[i]), 0)));
        const u = { im, j, ids, p, tt: [], mep: mepNgoai(p, vien) }; im.userData = { k, u }; o.o.push(u); G.add(im);
      }
    });
    // mái
    o.roof.add(new THREE.Mesh(dung(vien, 1.2), new THREE.MeshLambertMaterial({ color: 0xa9adb3 }))); o.roof.position.y = caoDo(f1 + 1);
    if (k === 'L1') {        // khung vàng trên mái L1, viền theo tổng mặt bằng
      const q = [[222, 155], [262, 160], [290, 180], [330, 200], [390, 212], [450, 212], [560, 197], [695, 170], [695, 262], [560, 262], [330, 262], [300, 270], [275, 300], [270, 330], [270, 655], [190, 655], [205, 520], [222, 370], [212, 310], [190, 275], [168, 240], [165, 205], [180, 175]]
        .map(([x, y]) => [(x / 2 + 850) * HK.nen.w / 1800 - HK.nen.w / 2 - g.x, (y / 2 + 150) * HK.nen.w / 1800 - HK.nen.h / 2 - g.z]);
      const s = hinh(q); s.holes.push(new THREE.Path(lui(q, 1.5).map(([x, z]) => new THREE.Vector2(x, -z)))); const e = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }); e.rotateX(-Math.PI / 2); const kh = new THREE.Mesh(e, vang); kh.position.y = 10.5; o.roof.add(kh);
      const nan = [], goc = lui(q, .7); goc.forEach((a, i) => { const b = goc[(i + 1) % goc.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3.2)); for (let t = 0; t < n; t++) nan.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]) });
      const cot = new THREE.InstancedMesh(new THREE.BoxGeometry(.45, 9.6, .45), vang, nan.length); nan.forEach(([x, z], i) => cot.setMatrixAt(i, M.makeTranslation(x, 5.8, z))); o.roof.add(cot);
    }
    G.add(o.roof); o.ten = new THREE.Group(); G.add(o.ten); o.giua = giua(vien);
  }
  // khối tô nổi căn đang chọn
  const chonM = new THREE.MeshBasicMaterial({ color: 0xe31b23, transparent: true, opacity: .62, depthWrite: false }); let chonO = null;
  const mb = new THREE.Group(); scene.add(mb); const pool = {};
  let cat = null, loc = 'all';

  let tap = null;   // các căn khớp thanh lọc (assets/loc-can.js), null là không lọc
  function toMau() {
    const C = new THREE.Color();
    for (const o of Object.values(T)) {
      let n = 0; for (const u of o.o) { u.tt = u.ids.map(i => { const v = o.d.tang[i][2][u.j]; return v > 0 ? 'con' : v < 0 ? 'check' : 'ban' });
        u.tt.forEach((t, i) => { if (tap && t !== 'ban') { const g = o.d.tang[u.ids[i]]; if (tap.has(`HH-${o.k === 'L1' ? 'A' : 'B'}-${g[0]}-${o.d.nhom[g[1]].c[u.j]}`)) n++; else t = 'ban' } else if (t === 'con') n++; C.setHex(MAU[t]); if (t === 'ban') C.offsetHSL(0, 0, ((u.ids[i] % 3) - 1) * .012); u.im.setColorAt(i, C) }); u.im.instanceColor.needsUpdate = true }
      o.ten.children.forEach(x => { x.material.map.dispose(); x.material.dispose() }); o.ten.clear();
      const s = chu(`Tòa ${o.k} · ${tap ? n + ' căn khớp' : `còn ${n} căn`}`, { cao: 11, nen: 'rgba(227,27,35,.95)' }); s.position.set(o.giua[0], caoDo(o.f1 + 1) + (o.k === 'L1' ? 26 : 16), o.giua[1]); o.ten.add(s);
    } can();
  }
  const cacToa = () => !cat ? [] : Object.values(T).filter(o => (!cat.k || cat.k === o.k) && o.d.tang.some(x => +x[0] === cat.f));   // các tòa đang bị cắt; cat.k rỗng là cắt cả khu
  function apDung() {
    const M = new THREE.Matrix4(), cs = cacToa();
    for (const o of Object.values(T)) {
      const la = cs.includes(o); o.G.visible = !cat || !cat.k || la; o.roof.visible = !la && (!cat || cat.f > o.f1); o.ten.visible = !cat;
      const gioi = cat ? cat.f : 99; o.loi.count = o.d.tang.filter(x => +x[0] <= gioi).length;
      for (const u of o.o) { u.im.count = u.ids.filter(i => +o.d.tang[i][0] <= gioi).length;
        u.ids.forEach((i, n) => u.im.setMatrixAt(n, loc === 'con' && u.tt[n] === 'ban' && !cat ? M.makeScale(0, 0, 0) : M.makeTranslation(0, caoDo(+o.d.tang[i][0]), 0))); u.im.instanceMatrix.needsUpdate = true; u.im.boundingSphere = null }
    } can();
  }
  // nhãn căn ngoài mép tòa (assets/nhan-ngoai.js): mã đủ tòa-tầng-căn, diện tích, giá. Đang lọc thì chỉ căn khớp được tô màu, căn khác giữ nhãn nền trắng
  const NN = NhanNgoai.tao(box, { xa: 30, le: 1, thuNho: W() < 700 ? 16 : W() < 1000 ? 36 : 50, nhoNhat: .35 }), vN = new THREE.Vector3(); let lanN = 0, maN = null;
  const xepN = () => { if (!cat) return; const y = caoDo(cat.f) + FH + .2; NN.xep(p => { vN.set(p[0], y, p[1]).project(cam); return vN.z > 1 ? null : [(vN.x + 1) / 2 * W(), (1 - vN.y) / 2 * H()] }) };
  const so2 = x => x.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  function matBang() {      // cắt tòa tại một tầng: phủ mặt bằng gốc và giá lên mặt cắt
    mb.traverse(x => { if (x.isSprite) { x.material.map.dispose(); x.material.dispose() } else if (x.isMesh || x.isLine) { x.geometry.dispose(); x.material.dispose() } }); mb.clear(); tam.length = nhan.length = 0; day = null; const cs = cacToa(), nc = [], nen = []; if (!cs.length) { NN.dat('', null); return }
    const hep = W() < 700, ca = !cat.k;
    for (const o of cs) { const nhom = new THREE.Group(); mb.add(nhom); const i = o.d.tang.findIndex(x => +x[0] === cat.f), [, gi, v] = o.d.tang[i], nh = o.d.nhom[gi], g = o.g; nhom.position.set(g.x, caoDo(cat.f) + FH, g.z); const ds = [], the = p => p.map(([x, z]) => [x + g.x, z + g.z]); nc.push(ds); nen.push(the(o.vien));
    const s = new THREE.ShapeGeometry(hinh(o.vien)), p = s.attributes.position, uv = s.attributes.uv; for (let n = 0; n < p.count; n++) uv.setXY(n, p.getX(n) * g.ppm / g.w, 1 + p.getY(n) * g.ppm / g.h); s.rotateX(-Math.PI / 2);
    const mt = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), me = new THREE.Mesh(s, mt); me.position.y = .06; nhom.add(me);
    const u0 = `mb/${g.tang[cat.f]}.webp`, gan = t => { mt.map = t; mt.needsUpdate = true }; if (pool[u0]) gan(pool[u0]); else nap(u0, t => { pool[u0] = t; gan(t) });
    for (const u of o.o) { const n = u.ids.indexOf(i); if (n < 0) continue; const tt = u.tt[n], ma = `${o.k === 'L1' ? 'HH-A' : 'HH-B'}-${o.d.tang[i][0]}-${nh.c[u.j]}`, sang = !tap || tap.has(ma);
      const ge = new THREE.ShapeGeometry(hinh(lui(u.p, .15))); ge.rotateX(-Math.PI / 2);
      const ph = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: tt === 'con' ? 0x18b862 : tt === 'check' ? 0xf2b51f : 0x30353a, transparent: true, opacity: tap ? (sang && tt !== 'ban' ? .42 : 0) : tt === 'ban' ? .3 : .34, depthWrite: false, toneMapped: false })); ph.position.y = .12; ph.renderOrder = 3; ph.userData = { ma }; nhom.add(ph); tam.push(ph);
      const dt = nh.tt[u.j], tim2 = nh.tim[u.j];
      ds.push({ ma, ten: ma, phu: (dt ? so2(dt) + ' m²' : tim2 ? so2(tim2) + ' m² tim tường' : '') + (tt === 'con' ? `</i><i>${gia(v[u.j])} tỷ` : tt === 'check' ? '</i><i>Check giá' : ''), tt: sang ? tt : '', uu: tt === 'ban' ? 1 : !sang ? 2 : tt === 'con' ? 5 : 4, p: the(u.p) }) }
    }
    NN.dat(++lanN, nc, nen); NN.chon(maN);
    if (ca) for (const o of Object.values(T)) {       // cắt cả khu: tòa không có tầng này thì ghi ở đầu hồi
      const la = cs.includes(o); if (la) continue; const f0 = +o.d.tang[0][0], tren = cat.f > o.f1, L = chu(`Tòa ${o.k}${la ? '' : tren ? ` có căn đến tầng ${o.f1}` : ` có căn từ tầng ${f0}`}`, { cao: 1, pad: 18, nen: 'rgba(227,27,35,.95)' });
      const z = o.vien.map(p => p[1]), l1 = o.k === 'L1', m = l1 ? Math.max(...z) : Math.min(...z), x = o.vien.filter(p => Math.abs(p[1] - m) < 6).map(p => p[0]), G = new THREE.Group();
      G.position.set(o.g.x, la ? caoDo(cat.f) + FH : tren ? caoDo(o.f1 + 1) + 1.2 : caoDo(f0), o.g.z); mb.add(G); L.position.set((Math.min(...x) + Math.max(...x)) / 2, .3, m); G.add(L);
      nhan.push({ L, n: [0, l1 ? 1 : -1], con: false, uu: 2, tl: L.scale.x, px: hep ? 18 : 26, met: 30 });
    }
    nhan.sort((a, b) => b.uu - a.uu);
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nhan.length * 6), 3)); const dc = new Float32Array(nhan.length * 6);
    nhan.forEach((x, i) => { const c = new THREE.Color(x.con ? 0x0f7a43 : 0x33383d); for (const k of [0, 3]) c.toArray(dc, i * 6 + k) }); dg.setAttribute('color', new THREE.BufferAttribute(dc, 3));
    day = new THREE.LineSegments(dg, new THREE.LineBasicMaterial({ vertexColors: true, depthTest: false, toneMapped: false })); day.frustumCulled = false; day.renderOrder = 8; mb.add(day);
  }
  // xếp nhãn quanh mép ngoài tòa theo góc nhìn hiện tại: cỡ chữ cố định trên màn hình, chạm nhau thì đẩy ra xa thêm
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();
  function xepNhan() {
    if (!day) return; cam.updateMatrixWorld(); mb.updateMatrixWorld(); const w = W(), h = H(), dat = [], P = day.geometry.attributes.position, vg = Math.tan(cam.fov * Math.PI / 360), an = (x, i) => { x.L.visible = false; for (const e of [0, 1]) P.setXYZ(i * 2 + e, 0, -50, 0) };
    nhan.forEach((x, i) => {
      v1.copy(x.L.position).applyMatrix4(x.L.parent.matrixWorld); const sau = -v2.copy(v1).applyMatrix4(cam.matrixWorldInverse).z, mpp = 2 * sau * vg / h; if (sau < 1 || (!x.uu && x.met / mpp < 9)) { an(x, i); return } x.L.visible = true;   // xa quá, chữ không đọc được thì ẩn mã căn đã hết
      const ch = Math.min(x.px, x.met / mpp), cw = ch * x.tl; x.L.scale.set(cw * mpp, ch * mpp, 1);
      v2.set(v1.x + x.n[0], v1.y, v1.z + x.n[1]).project(cam); v1.project(cam); const ax = v1.x * w / 2, ay = v1.y * h / 2; let dx = v2.x * w / 2 - ax, dy = v2.y * h / 2 - ay; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const toi = Math.max(Math.abs(dx), Math.abs(dy)), kx = dx / toi * cw / 2, ky = dy / toi * ch / 2; let ox, oy, g = ch * .3, kin = true;
      const ngang = Math.abs(dx) > Math.abs(dy) ? [0, 1, -1, 2, -2, 3, 4] : [0];        // nhãn hai bên hông: lách lên, xuống trước rồi mới đẩy ra xa
      for (let n = 0; n < 300 && g < ch * 5; n++) { const t = ngang[n % ngang.length]; if (n && !(n % ngang.length)) g += 3; ox = kx + dx * g; oy = ky + dy * g + t * ch * .62; const X = ax + ox, Y = ay + oy; if (!dat.some(d => Math.abs(d[0] - X) < (d[2] + cw) / 2 + 2 && Math.abs(d[1] - Y) < (d[3] + ch) / 2 + 2)) { kin = false; break } }
      if (kin) { an(x, i); return }        // hết chỗ cạnh căn thì ẩn, phóng to sẽ hiện lại; không đẩy nhãn sang căn khác
      dat.push([ax + ox, ay + oy, cw, ch]); x.L.center.set(.5 - ox / cw, .5 - oy / ch);
      v3.copy(x.L.position).applyMatrix4(x.L.parent.matrixWorld); P.setXYZ(i * 2, v3.x, v3.y, v3.z); v2.set((ax + ox) * 2 / w, (ay + oy) * 2 / h, v1.z).unproject(cam); P.setXYZ(i * 2 + 1, v2.x, v2.y, v2.z);
    }); P.needsUpdate = true;
  }
  function tim(ma) { const m = ma.match(/^HH-([AB])-(\d{2})-(.+)$/); if (!m) return null; const k = m[1] === 'A' ? 'L1' : 'L2', o = T[k], i = o.d.tang.findIndex(x => x[0] === m[2]); if (i < 0) return null;
    const j = o.d.nhom[o.d.tang[i][1]].c.indexOf(m[3]), u = o.o.find(u => u.j === j && u.ids.includes(i)); return u ? { k, u, f: +m[2] } : null }
  function danhDau(ma) { maN = ma; NN.chon(ma);
    if (chonO) { chonO.parent.remove(chonO); chonO.geometry.dispose(); chonO = null }
    const t = ma && tim(ma); if (t) { chonO = new THREE.Mesh(dung(lui(t.u.p, -.18), FH + .1), chonM); chonO.position.y = caoDo(t.f) - .05; chonO.renderOrder = 2; T[t.k].G.add(chonO) } can();
  }

  let bay = 0;
  function bayToi(g, v, ngay) { cancelAnimationFrame(bay); const a = ctl.target.clone(), b = cam.position.clone(), c = new THREE.Vector3(...g), d = new THREE.Vector3(...v), t0 = performance.now();
    if (ngay || matchMedia('(prefers-reduced-motion:reduce)').matches) { ctl.target.copy(c); cam.position.copy(d); can(); return }
    const s = t => { const k = Math.min(1, Math.max(0, (t - t0) / 700)), e = k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2; ctl.target.lerpVectors(a, c, e); cam.position.lerpVectors(b, d, e); can(); if (k < 1) bay = requestAnimationFrame(s) }; bay = requestAnimationFrame(s) }
  function gocNhin(k, ngay) {
    const as = cam.aspect, vg = Math.tan(cam.fov * Math.PI / 360);
    if (cat) { const b = (cat.k ? [T[cat.k]] : Object.values(T)).map(o => [o.g.x, o.g.z, o.g.x + o.g.w / o.g.ppm, o.g.z + o.g.h / o.g.ppm]), x0 = Math.min(...b.map(a => a[0])), z0 = Math.min(...b.map(a => a[1])), x1 = Math.max(...b.map(a => a[2])), z1 = Math.max(...b.map(a => a[3]));
      const y = caoDo(cat.f) + FH, w = x1 - x0, h = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, le = W() < 700 ? (cat.k ? [210, 150, 58] : [178, 150, 33]) : as < .9 ? [330, 150, 34] : cat.k ? [290, 205, 20] : [290, 180, 40], D = Math.max(w / 2 / (vg * as * (1 - le[0] / W())), h / 2 / (vg * (1 - le[1] / H()))) * 1.04;      // le: chừa chỗ ngang, dọc cho nhãn và độ lệch tránh cột tầng
      cam.setViewOffset(W(), H(), le[2], as < .9 ? H() * .06 : 0, W(), H()); return bayToi([cx, y, cz], [cx, y + D * .94, cz + D * .34], ngay) }
    cam.setViewOffset(W(), H(), W() < 700 ? 31 : 0, 0, W(), H()); const L = k && T[k], g = L ? [L.g.x + L.giua[0], 84, L.g.z + L.giua[1]] : [(T.L1.g.x + T.L2.g.x + 80) / 2, 84, T.L1.g.z + 40], dd = Math.max(L ? 365 : 430, (L ? 74 : 110) / (vg * as * (W() < 700 ? 1 - 62 / W() : 1)));
    bayToi(g, [g[0] + (k === 'L1' ? -.5 : k === 'L2' ? .7 : .4) * dd, g[1] + dd * .34, g[2] - dd * (k === 'L2' ? .62 : .84)], ngay);
  }
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let xuong = null;
  const bat = e => { const b = r.domElement.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam);
    if (cat) { const z = NN.tai(e.clientX - b.left, e.clientY - b.top); if (z) return z; const h = ray.intersectObjects(nhan.map(x => x.L).filter(x => x.visible && x.userData.ma), false)[0] || ray.intersectObjects(tam, false)[0]; if (h) return h.object.userData.ma }
    const h = ray.intersectObjects(Object.values(T).filter(o => o.G.visible).flatMap(o => o.o.map(u => u.im)), false)[0]; if (!h) return null;
    const { k, u } = h.object.userData, d = T[k].d, t = d.tang[u.ids[h.instanceId]]; return `${k === 'L1' ? 'HH-A' : 'HH-B'}-${t[0]}-${d.nhom[t[1]].c[u.j]}` };
  const el = r.domElement;
  el.addEventListener('pointerdown', e => { cancelAnimationFrame(bay); xuong = [e.clientX, e.clientY] });
  el.addEventListener('wheel', () => cancelAnimationFrame(bay), { passive: true });
  el.addEventListener('pointerup', e => { if (xuong && Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) < 7) { const m = bat(e); if (m) onChon(m) } xuong = null });
  let treo = 0; el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; clearTimeout(treo); treo = setTimeout(() => onRe(bat(e), e), 16) }); el.addEventListener('pointerleave', () => { clearTimeout(treo); onRe(null) });
  new ResizeObserver(() => { if (!box.clientWidth) return; r.setSize(W(), H()); cam.aspect = W() / H(); if (cat) gocNhin(null, true); cam.updateProjectionMatrix(); can() }).observe(box);
  toMau(); apDung(); gocNhin(null, true);
  let thay = true; new IntersectionObserver(x => { thay = x[0].isIntersecting; can() }).observe(box);
  (function lap() { requestAnimationFrame(lap); if (!thay) return; ctl.update(); if (ve) { ve = false; nam.forEach(t => t.rotation.z = cam.position.z < t.position.z ? Math.PI : 0); xepNhan(); r.render(scene, cam); xepN() } })();
  return {
    T, cam, ctl, r, danhDau,
    capNhat(q) { for (const k in T) T[k].d = q.toa[k]; toMau(); apDung(); matBang() },
    catTang(k, f, ngay) { cat = f ? { k: k || '', f } : null; matBang(); apDung(); gocNhin(f ? null : k, ngay) },
    loc(v) { if (typeof v === 'string') { loc = v; apDung() } else { tap = v; toMau(); if (cat) matBang() } }, get cat() { return cat }
  };
}
