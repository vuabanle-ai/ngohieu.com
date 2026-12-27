// Cảnh 3D The Matrix One Premium: nền và mái là tổng mặt bằng của chủ đầu tư, hai tòa The Luxe (M1), The Elite (M2) dựng theo mặt bằng từng tầng.
// Mỗi kiểu căn là một InstancedMesh, mỗi tầng một bản sao, tô màu theo tình trạng căn. Duplex cao 2 tầng.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const FH = 3.5, Y2 = 5.2;                                   // chiều cao minh họa: tầng 1 cao 5,2m, các tầng trên 3,5m
export const caoDo = f => f <= 1 ? 0 : Y2 + (f - 2) * FH;   // mặt sàn tầng f
const MAU = { con: 0x24c871, check: 0xf2b51f, ban: 0xb4b8bd };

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

function vanMat(r) {       // mặt đứng một tầng: tường xám than, cửa kính, thanh đứng trắng theo phối cảnh
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#6b7077'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#2b3138'; x.fillRect(18, 24, 92, 80); x.fillStyle = '#b9cbd6'; x.fillRect(22, 28, 40, 72); x.fillStyle = '#9fb4c1'; x.fillRect(66, 28, 40, 72);
  x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.moveTo(24, 98); x.lineTo(46, 30); x.lineTo(58, 30); x.lineTo(36, 98); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 9, 128); x.fillStyle = '#4e535a'; x.fillRect(9, 118, 119, 10);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 3.6, 1 / FH); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
function chu(t, o = {}) {   // nhãn chữ -> Sprite; '\n' xuống dòng (dòng 2 chữ nhỏ hơn)
  const D = String(t).split('\n'), h = 64, pad = o.pad ?? 26, c = document.createElement('canvas'), x = c.getContext('2d'), f = k => `${k ? 600 : 800} ${h * (k ? .5 : .62)}px "Be Vietnam Pro",sans-serif`;
  c.width = Math.ceil(Math.max(...D.map((d, k) => (x.font = f(k), x.measureText(d).width))) + pad * 2); c.height = h * D.length + 8 - (D.length - 1) * 8;
  x.fillStyle = o.nen || 'rgba(17,40,34,.92)'; x.beginPath(); x.roundRect(2, 2, c.width - 4, c.height - 4, 18); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; D.forEach((d, k) => { x.font = f(k); x.fillText(d, c.width / 2, (D.length > 1 ? 8 + k * (h - 8) + (h - 8) / 2 : c.height / 2) + 3) });
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); const H = (o.cao || 7) * c.height / (h + 8); s.scale.set(H * c.width / c.height, H, 1); s.renderOrder = 9; return s;
}
function chuNam(t, w) {   // chữ nằm trên mặt đất
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = '800 90px "Be Vietnam Pro",sans-serif'; x.font = f; c.width = x.measureText(t).width + 40; c.height = 130; x.font = f;
  x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 14; x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText(t, c.width / 2, 66); x.fillText(t, c.width / 2, 66);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w * c.height / c.width), new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false }));
  p.rotation.x = -Math.PI / 2; p.renderOrder = 2; return p;
}

// tấm nền bo góc theo khung ảnh tổng mặt bằng
function boGoc(w, h, b) { const s = new THREE.Shape(), x = w / 2 - .6, y = h / 2 - .6; s.moveTo(-x + b, -y); s.lineTo(x - b, -y); s.quadraticCurveTo(x, -y, x, -y + b); s.lineTo(x, y - b); s.quadraticCurveTo(x, y, x - b, y); s.lineTo(-x + b, y); s.quadraticCurveTo(-x, y, -x, y - b); s.lineTo(-x, -y + b); s.quadraticCurveTo(-x, -y, -x + b, -y);
  const g = new THREE.ShapeGeometry(s, 10), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g }
const m2 = (g, c) => g.can[c].map(([x, z]) => [x / g.ppm, z / g.ppm]);

export function taoCanh(box, HK, Q, { onChon, onRe, gia, nhe }) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 2, 3000);
  scene.fog = new THREE.Fog(0xdfe8ec, 620, 1400);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa48f, 1.9)); const sun = new THREE.DirectionalLight(0xfff2dc, 2.2); sun.position.set(-160, 260, -220); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .492; ctl.minDistance = 35; ctl.maxDistance = 900; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const ngoai = [];
  // mặt đất
  const dat = new THREE.Mesh(new THREE.CircleGeometry(1600, 48), new THREE.MeshBasicMaterial({ color: 0x9aa38f })); dat.rotation.x = -Math.PI / 2; dat.position.y = -.6; scene.add(dat);
  const tex = new THREE.TextureLoader(), nenM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), nen = new THREE.Mesh(boGoc(HK.nen.w, HK.nen.h, 8.5), nenM); nen.rotation.x = -Math.PI / 2; scene.add(nen);
  const nap = (u, f) => tex.load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); f(t); can() });
  nap('nen-tmb-nho.jpg', t => { nenM.map = t; nenM.needsUpdate = true; if (!nhe) nap('nen-tmb.webp', t2 => { nenM.map = t2; nenM.needsUpdate = true; t.dispose() }) });
  // khu vực xung quanh vẽ đơn giản theo bản đồ vị trí của chủ đầu tư: công viên, hồ điều hòa 14 ha, đường chính
  const VT = ([u, v]) => [(553 - u) * .87, (568 - v) * .87], HO = [[960, 190], [1060, 185], [1080, 215], [1060, 260], [1100, 285], [1165, 265], [1160, 300], [1110, 340], [1120, 380], [1160, 440], [1145, 465], [1090, 435], [1055, 450], [1050, 480], [1070, 530], [1030, 550], [930, 552], [885, 535], [890, 490], [835, 480], [835, 420], [850, 345], [905, 330], [905, 270], [920, 220]].map(VT), CV = [[1060, 40], [1200, 170], [1210, 640], [762, 640], [762, 560], [795, 330], [835, 268]].map(VT);
  { const R = 1500, N = nhe ? 2048 : 4096, c = document.createElement('canvas'), x = c.getContext('2d'), k = N / R; c.width = c.height = N; x.scale(k, k); x.translate(R / 2, R / 2); x.fillStyle = '#a3ab97'; x.fillRect(-R, -R, 2 * R, 2 * R); x.lineCap = x.lineJoin = 'round';
    const net = (p, w, m, d) => { x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.lineWidth = w; x.strokeStyle = m; x.setLineDash(d || []); x.stroke() }, kin = (p, m) => { x.beginPath(); const n = p.length; for (let i = 0; i <= n; i++) { const a = p[i % n], b = p[(i + 1) % n], g = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? x.quadraticCurveTo(...a, ...g) : x.moveTo(...g) } x.closePath(); x.fillStyle = m; x.fill() };
    const LQ = [[-128, -750], [-128, 30], [-138, 190], [-190, 300], [-345, 450], [-640, 750]], MT = [[-750, -87], [750, -87]], DP = [[[108, -87], [108, 750]], [[-128, 92], [108, 92]], [[-600, -87], [-600, 750]], [[108, 330], [750, 330]], [[-750, -380], [750, -380]], [[360, -750], [360, 750]], [[-420, -750], [-420, -87]], [[108, -750], [108, -87]]];
    for (const p of DP) { net(p, 26, '#c9cbc6'); net(p, 18, '#5b6167') } for (const [p, w] of [[MT, 46], [LQ, 92]]) { net(p, w + 12, '#c9cbc6'); net(p, w, '#555b61') }
    for (const p of DP) net(p, .6, '#e8e8e4', [5, 6]); net(MT, 1.4, '#e8c65a'); net(LQ, 26, '#7c9c62');
    for (const p of [MT, LQ]) { x.save(); net(p, .5, 'rgba(0,0,0,0)'); x.restore() }
    x.beginPath(); CV.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.fillStyle = '#7fa063'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#d7d2c4'; x.setLineDash([]); x.stroke(); kin(HO.map(([a, b]) => [a + (a + 415) * .06, b + (b - 165) * .06]), '#dcd6c6'); kin(HO, '#3f8fb5');
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); const p = new THREE.Mesh(new THREE.PlaneGeometry(R, R), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); p.rotation.x = -Math.PI / 2; p.position.y = -.35; scene.add(p);
    // nhà xung quanh và cây: khối đơn giản, không phải công trình thật
    let h = 7; const rd = () => (h = (h * 16807) % 2147483647) / 2147483647, M0 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), V = (a, b, c) => new THREE.Vector3(a, b, c), nha = [], cay = [];
    const gan = (x, z, p, d) => p.some((a, i) => { const b = p[i + 1]; if (!b) return false; const vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz))); return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t) < d });
    for (let x = -700; x <= 700; x += 26) for (let z = -700; z <= 700; z += 26) { if (Math.hypot(x, z) > 690 || (Math.abs(x) < 112 && z > -125 && z < 330) || trong(x, z, CV) || gan(x, z, LQ, 68) || gan(x, z, MT, 46) || DP.some(p => gan(x, z, p, 22))) continue; if (rd() < .72) nha.push([x, z, 10 + rd() * 12, 6 + rd() * (rd() > .93 ? 60 : 16), 10 + rd() * 12]); else cay.push([x, z]) }
    for (let i = 0; i < 1500; i++) { const x = -640 + rd() * 560, z = -80 + rd() * 560; if (trong(x, z, CV) && !trong(x, z, HO) && !trong(x - 9, z, HO) && !trong(x + 9, z, HO) && !trong(x, z - 9, HO) && !trong(x, z + 9, HO)) cay.push([x, z]) } for (let z = -700; z < 30; z += 13) cay.push([-128, z]);
    const nm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), nha.length), mc = new THREE.Color(); nha.forEach(([x, z, w, H, d], i) => { nm.setMatrixAt(i, M0.compose(V(x, H / 2, z), Q0, V(w, H, d))); nm.setColorAt(i, mc.setHSL(.09, .08, .74 + rd() * .14)) }); scene.add(nm);
    const cm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), cay.length); cay.forEach(([x, z], i) => { const s = 2.6 + rd() * 2.2; cm.setMatrixAt(i, M0.compose(V(x, s * 1.1, z), Q0, V(s, s * 1.15, s))); cm.setColorAt(i, mc.setHSL(.27, .34, .3 + rd() * .1)) }); scene.add(cm);
    const gd1 = [[-30, 190, 34, 74], [-34, 296, 34, 74]].map(([x, z, w, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 150, d), new THREE.MeshLambertMaterial({ color: 0xd5d3cd })); m.position.set(x, 75, z); scene.add(m); return m });
    const n1 = chu('The Matrix One giai đoạn 1', { cao: 7, nen: 'rgba(60,66,74,.88)' }), n2 = chu('Hồ điều hòa, công viên 14 ha', { cao: 10, nen: 'rgba(22,98,128,.9)' }); n1.position.set(-32, 157, 243); n2.position.set(-400, 22, 165); scene.add(n1, n2); ngoai.push(...gd1, n1, n2, nm) }
  const nam = [];       // tên đường: chữ nằm trên mặt đường, xoay theo góc nhìn
  [['ĐƯỜNG LÊ QUANG ĐẠO', 84, -HK.nen.w / 2 - 15, 0, Math.PI / 2], ['ĐƯỜNG MỄ TRÌ', 60, 10, -HK.nen.h / 2 + 11, 0]].forEach(([t, w, x, z, q]) => { const d = chuNam(t, w); d.position.set(x, .5, z); d.userData.q = q; scene.add(d); nam.push(d) });
  const tt = ma => Q.available[ma] ? 'con' : Q.check[ma] ? 'check' : 'ban';

  const mat = vanMat(r), T = {}, tam = [], nhan = []; let day = null; const M = new THREE.Matrix4(), lam = o => new THREE.MeshLambertMaterial(o);
  const mTop = new THREE.MeshLambertMaterial({ color: 0xffffff }), mSide = new THREE.MeshLambertMaterial({ map: mat });
  const toi = lam({ map: mat, color: 0x8a9097 }), kinh = lam({ color: 0x39454d }), xanh = lam({ color: 0x6f9a55 }), trang = lam({ color: 0xf2f2f0 });
  // nan đứng dọc theo đường viền
  const nan = (nh, p, L, y, cao, day, mt) => { const ds = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / L)); for (let t = 0; t < n; t++) ds.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]) });
    const q = new THREE.InstancedMesh(new THREE.BoxGeometry(day, cao, day), mt, ds.length); ds.forEach(([x, z], i) => q.setMatrixAt(i, M.makeTranslation(x, y + cao / 2, z))); nh.add(q) };
  for (const [k, g] of Object.entries(HK.toa)) {
    const m = p => p.map(([x, z]) => [x / g.ppm, z / g.ppm]), G = new THREE.Group(); G.position.set(g.x, 0, g.z); scene.add(G);
    const vien = m(g.vien), lvs = g.tang.map(x => x.lv), f1 = g.ph[0] - 1, o = T[k] = { k, G, f1, o: [], vien, g, roof: new THREE.Group() };
    // khối đế: 3 tầng thương mại ốp kính, tầng 4 tiện ích lùi vào
    const deW = g.de.map(([x, z]) => [x - g.x, z - g.z]), dm = new THREE.Mesh(dung(deW, caoDo(4)), [lam({ color: 0x8f8a84 }), lam({ map: mat, color: 0xffd9a0 })]); G.add(dm); o.de = dm;
    const sv = (p, y) => { const a = new THREE.ShapeGeometry(hinh(p)), q = a.attributes.position, uv = a.attributes.uv; for (let i = 0; i < q.count; i++) uv.setXY(i, (q.getX(i) + g.x) / HK.nen.w + .5, .5 + (q.getY(i) - g.z) / HK.nen.h); a.rotateX(-Math.PI / 2); const s = new THREE.Mesh(a, nenM); s.position.y = y; G.add(s) };
    const t4 = new THREE.Mesh(dung(k === 'M2' ? lui(deW, 2) : lui(vien, .6), caoDo(5) - caoDo(4)), [xanh, kinh]); t4.position.y = caoDo(4); G.add(t4); sv(deW, caoDo(4) + .05); if (k === 'M2') sv(lui(deW, 2), caoDo(5) + .05);
    // lõi thang máy, hành lang; tầng tiện ích trên cao để thoáng
    const loi = new THREE.InstancedMesh(dung(lui(vien, .7), FH), toi, lvs.length); o.loi = loi; G.add(loi); lvs.forEach((n, i) => loi.setMatrixAt(i, M.makeTranslation(0, caoDo(n), 0)));
    o.tien = g.tien.map(n => { const t = new THREE.Mesh(dung(lui(vien, 1.6), FH), [xanh, kinh]); t.position.y = caoDo(n); t.userData.lv = n; G.add(t); return t });
    // căn hộ
    g.cot.forEach(c => { for (const dup of [false, true]) {
      const ds = g.tang.filter(t => t.can.some(x => x[0] === c && (x[1] === 'Duplex') === dup)).map(t => ({ t, n: t.lv, ma: `${k}.${t.f}${c}` })); if (!ds.length) continue;
      const p = m(g.can[c]), im = new THREE.InstancedMesh(dung(lui(p, .09), FH * (dup ? 2 : 1) - .12), [mTop, mSide], ds.length); ds.forEach((d, i) => im.setMatrixAt(i, M.makeTranslation(0, caoDo(d.n), 0)));
      const u = { im, c, dup, ds, p, mep: mepNgoai(p, vien) }; im.userData = { k, u }; o.o.push(u); G.add(im) } });
    // ban công nhô ra
    g.bc.forEach(q => { const p = m(q), xs = p.map(a => a[0]), zs = p.map(a => a[1]); if (Math.max(...xs) - Math.min(...xs) < .6 || Math.max(...zs) - Math.min(...zs) < .6) return;
      const b = new THREE.InstancedMesh(dung(lui(p, .05), 1.15), trang, lvs.length); lvs.forEach((n, i) => b.setMatrixAt(i, M.makeTranslation(0, caoDo(n), 0))); (o.bc = o.bc || []).push(b); G.add(b) });
    // penthouse và mái (ảnh mái cắt từ tổng mặt bằng)
    const yP = caoDo(g.ph[0]), hP = FH * g.ph.length, ph = new THREE.Mesh(dung(lui(vien, .25), hP), [lam({ color: 0x77726c }), lam({ map: mat, color: 0xd9c6a8 })]); ph.position.y = yP; o.roof.add(ph);
    const mg = new THREE.ShapeGeometry(hinh(vien)), mp = mg.attributes.position, mu = mg.attributes.uv; for (let i = 0; i < mp.count; i++) mu.setXY(i, mp.getX(i) * g.ppm / g.w, 1 + mp.getY(i) * g.ppm / g.h); mg.rotateX(-Math.PI / 2);
    const mm = new THREE.MeshBasicMaterial({ color: 0x9a9a96, toneMapped: false }), mai = new THREE.Mesh(mg, mm); mai.position.y = yP + hP + .05; o.roof.add(mai); nap(`mai-${k}.webp`, t => { mm.map = t; mm.color.set(0xffffff); mm.needsUpdate = true });
    nan(o.roof, vien, 1.8, yP + hP, 3.2, .35, trang); o.yM = yP + hP;
    G.add(o.roof); o.ten = new THREE.Group(); G.add(o.ten); o.giua = giua(vien);
  }
  // khối tô nổi căn đang chọn
  const chonM = new THREE.MeshBasicMaterial({ color: 0xe31b23, transparent: true, opacity: .62, depthWrite: false }); let chonO = null, maCh = null;
  const mb = new THREE.Group(); scene.add(mb); const pool = {};
  let cat = null, loc = 'all', xem = '';

  let tap = null;   // các căn khớp thanh lọc (assets/loc-can.js), null là không lọc
  function toMau() {
    const C = new THREE.Color();
    for (const o of Object.values(T)) {
      for (const u of o.o) { u.ds.forEach((d, i) => { d.tt = tt(d.ma); const mo = tap && !tap.has(d.ma) ? 'ban' : d.tt; C.setHex(MAU[mo]); if (mo === 'ban') C.offsetHSL(0, 0, ((d.n % 3) - 1) * .012); u.im.setColorAt(i, C) }); u.im.instanceColor.needsUpdate = true }
      const n = l => Object.keys(Q[l]).filter(m => m.startsWith(o.k + '.')).length, a = n('available'), b = n('check');
      o.ten.children.forEach(x => { x.material.map.dispose(); x.material.dispose() }); o.ten.clear();
      const s = chu(`${o.g.ten} · ${a ? `còn ${a} căn` : b ? `${b} căn cần hỏi` : 'đã bán hết'}`, { cao: 10, nen: 'rgba(227,27,35,.95)' }); s.position.set(o.giua[0], o.yM + 14, o.giua[1]); o.ten.add(s);
    } can();
  }
  function apDung() {
    for (const o of Object.values(T)) {
      const la = cat && cat.k === o.k, gioi = la ? cat.n : 99; o.G.visible = !cat || la; o.roof.visible = !la; o.ten.visible = !cat && (!xem || xem === o.k); ngoai.forEach(x => { x.visible = !cat });
      const nt = o.g.tang.filter(x => x.lv <= gioi).length; o.loi.count = nt; (o.bc || []).forEach(b => { b.count = nt }); o.tien.forEach(t => { t.visible = t.userData.lv <= gioi });
      for (const u of o.o) { u.ds.forEach((d, i) => { const an = d.n > gioi || (loc === 'con' && d.tt === 'ban' && !la), nua = la && u.dup && d.n === gioi;
        u.im.setMatrixAt(i, an ? M.makeScale(0, 0, 0) : (M.makeScale(1, nua ? .49 : 1, 1), M.setPosition(0, caoDo(d.n), 0), M)) }); u.im.instanceMatrix.needsUpdate = true; u.im.boundingSphere = null }
    } can();
  }
  function matBang() {      // cắt tòa tại một tầng: phủ mặt bằng gốc và giá lên mặt cắt
    mb.traverse(x => { if (x.isSprite) { x.material.map.dispose(); x.material.dispose() } else if (x.isMesh || x.isLine) { x.geometry.dispose(); x.material.dispose() } }); mb.clear(); tam.length = nhan.length = 0; day = null; if (!cat) return;
    const hep = W() < 700, o = T[cat.k], g = o.g, t = cat.t; mb.position.set(g.x, caoDo(cat.n) + FH, g.z);
    const s = new THREE.ShapeGeometry(hinh(lui(o.vien, -.05))), p = s.attributes.position, uv = s.attributes.uv; for (let n = 0; n < p.count; n++) uv.setXY(n, p.getX(n) * g.ppm / g.w, 1 + p.getY(n) * g.ppm / g.h); s.rotateX(-Math.PI / 2);
    const mt = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), me = new THREE.Mesh(s, mt); me.position.y = .06; mb.add(me);
    const u0 = `mb/${t.mb}.webp`, gan = x => { mt.map = x; mt.needsUpdate = true }; if (pool[u0]) gan(pool[u0]); else nap(u0, x => { pool[u0] = x; gan(x) });
    for (const [c, ma] of [...t.can.map(x => [x[0], `${cat.k}.${t.f}${x[0]}`]), ...(t.tren || []).map(x => [x[0], `${cat.k}.${x[1]}${x[0]}`])]) { const tr = tt(ma), q = m2(g, c), a = Q.available[ma] || Q.check[ma], con = tr !== 'ban';
      const ge = new THREE.ShapeGeometry(hinh(lui(q, .15))); ge.rotateX(-Math.PI / 2);
      const ph = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: tr === 'con' ? 0x18b862 : tr === 'check' ? 0xf2b51f : 0x30353a, transparent: true, opacity: tr === 'ban' ? .18 : .42, depthWrite: false, toneMapped: false })); ph.position.y = .12; ph.renderOrder = 3; ph.userData = { ma }; mb.add(ph); tam.push(ph);
      const dtm = String((g.tang.find(x => x.f === (ma.slice(cat.k.length + 1, -c.length))) || t).can.find(x => x[0] === c)?.[2] ?? '').replace('.', ','), dong2 = [dtm && `${dtm} m²`, con && (a.gia ? gia(a.gia) : 'hỏi giá')].filter(Boolean).join(' · ');
      const mep = o.o.find(u => u.c === c).mep, L = chu(dong2 ? `${ma}\n${dong2}` : ma, { cao: 1, pad: con ? 16 : 14, nen: tr === 'con' ? '#0f7a43' : tr === 'check' ? '#8a6300' : 'rgba(40,44,48,.86)' });
      L.position.set(mep.p[0], .3, mep.p[1]); L.userData = { ma }; mb.add(L); tam.push(L); const hs = L.scale.y; nhan.push({ L, n: mep.n, con, tl: L.scale.x / hs, px: hs * (con ? (hep ? 17 : 24) : (hep ? 14 : 19)), met: hs * (con ? (hep ? 5.6 : 4.4) : hep ? 4.6 : 3.6) }) }
    nhan.sort((a, b) => b.con - a.con);
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nhan.length * 6), 3)); const dc = new Float32Array(nhan.length * 6);
    nhan.forEach((x, i) => { const c = new THREE.Color(x.con ? 0x8a6300 : 0x33383d); for (const k of [0, 3]) c.toArray(dc, i * 6 + k) }); dg.setAttribute('color', new THREE.BufferAttribute(dc, 3));
    day = new THREE.LineSegments(dg, new THREE.LineBasicMaterial({ vertexColors: true, depthTest: false, toneMapped: false })); day.frustumCulled = false; day.renderOrder = 8; mb.add(day); window.SangCan?.tam(tam, maCh);
  }
  // xếp nhãn quanh mép ngoài tòa theo góc nhìn hiện tại: cỡ chữ cố định trên màn hình, chạm nhau thì đẩy ra xa thêm
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  function xepNhan() {
    if (!day) return; cam.updateMatrixWorld(); mb.updateMatrixWorld(); const w = W(), h = H(), dat = [], P = day.geometry.attributes.position, vg = Math.tan(cam.fov * Math.PI / 360);
    nhan.forEach((x, i) => {
      v1.copy(x.L.position).applyMatrix4(mb.matrixWorld); const sau = -v2.copy(v1).applyMatrix4(cam.matrixWorldInverse).z, mpp = 2 * sau * vg / h; if (sau < 1) { x.L.visible = false; return } x.L.visible = true;
      const ch = Math.min(x.px, x.met / mpp), cw = ch * x.tl; x.L.scale.set(cw * mpp, ch * mpp, 1);
      v2.set(v1.x + x.n[0], v1.y, v1.z + x.n[1]).project(cam); v1.project(cam); const ax = v1.x * w / 2, ay = v1.y * h / 2; let dx = v2.x * w / 2 - ax, dy = v2.y * h / 2 - ay; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const toi = Math.max(Math.abs(dx), Math.abs(dy)), kx = dx / toi * cw / 2, ky = dy / toi * ch / 2; let ox, oy, g = ch * .3;
      for (let n = 0; n < 90; n++, g += 4) { ox = kx + dx * g; oy = ky + dy * g; const X = ax + ox, Y = ay + oy; if (!dat.some(d => Math.abs(d[0] - X) < (d[2] + cw) / 2 + 2 && Math.abs(d[1] - Y) < (d[3] + ch) / 2 + 2)) break }
      dat.push([ax + ox, ay + oy, cw, ch]); x.L.center.set(.5 - ox / cw, .5 - oy / ch);
      P.setXYZ(i * 2, x.L.position.x, x.L.position.y, x.L.position.z); v2.set((ax + ox) * 2 / w, (ay + oy) * 2 / h, v1.z).unproject(cam); mb.worldToLocal(v2); P.setXYZ(i * 2 + 1, v2.x, v2.y, v2.z);
    }); P.needsUpdate = true;
  }
  function tim(ma) { for (const o of Object.values(T)) for (const u of o.o) { const d = u.ds.find(d => d.ma === ma); if (d) return { k: o.k, u, n: d.n } } return null }
  function danhDau(ma) { maCh = ma; if (cat) window.SangCan?.tam(tam, ma);
    if (chonO) { chonO.parent.remove(chonO); chonO.geometry.dispose(); chonO = null }
    const t = ma && tim(ma); if (t) { chonO = new THREE.Mesh(dung(lui(t.u.p, -.18), FH * (t.u.dup && !cat ? 2 : 1) + .1), chonM); chonO.position.y = caoDo(t.n) - .05; chonO.renderOrder = 2; chonO.visible = !cat; T[t.k].G.add(chonO) } can();
  }

  let bay = 0;
  function bayToi(g, v, ngay) { cancelAnimationFrame(bay); const a = ctl.target.clone(), b = cam.position.clone(), c = new THREE.Vector3(...g), d = new THREE.Vector3(...v), t0 = performance.now();
    if (ngay || matchMedia('(prefers-reduced-motion:reduce)').matches) { ctl.target.copy(c); cam.position.copy(d); can(); return }
    const s = t => { const k = Math.min(1, Math.max(0, (t - t0) / 700)), e = k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2; ctl.target.lerpVectors(a, c, e); cam.position.lerpVectors(b, d, e); can(); if (k < 1) bay = requestAnimationFrame(s) }; bay = requestAnimationFrame(s) }
  function gocNhin(k, ngay) {
    const as = cam.aspect, vg = Math.tan(cam.fov * Math.PI / 360);
    if (cat) { const o = T[cat.k], y = caoDo(cat.n) + FH, xs = o.vien.map(p => p[0]), zs = o.vien.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), d = Math.max(...zs), w = b - a, h = d - c, cx = o.g.x + (a + b) / 2, cz = o.g.z + (c + d) / 2;
      const hep = W() < 700, D = Math.max(w / 2 / (vg * as * (1 - (hep ? 176 : 250) / W())), h / 2 / (vg * (1 - (hep ? 190 : 170) / H()))) * 1.05;
      cam.setViewOffset(W(), H(), hep ? 14 : as < .9 ? 26 : 0, hep ? 0 : as < .9 ? H() * .04 : 0, W(), H()); return bayToi([cx, y, cz], [cx, y + D * .985, cz + D * .17], ngay) }
    cam.clearViewOffset(); const L = k && T[k], g = L ? [L.g.x + L.giua[0], k === 'M1' ? 88 : 72, L.g.z + L.giua[1]] : [-6, 80, 6], D = Math.max(L ? 385 : 395, (L ? 78 : 100) / (vg * as));
    const h = k === 'M2' ? [.6, -.74] : k === 'M1' ? [-.78, .55] : as < .9 ? [-.42, -.85] : [-.3, -.9]; bayToi(g, [g[0] + h[0] * D, g[1] + D * .34, g[2] + h[1] * D], ngay);
  }
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let xuong = null;
  const bat = e => { const b = r.domElement.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam);
    if (cat) { const h = ray.intersectObjects(nhan.map(x => x.L), false)[0] || ray.intersectObjects(tam, false)[0]; if (h) return h.object.userData.ma }
    const h = ray.intersectObjects(Object.values(T).filter(o => o.G.visible).flatMap(o => [...o.o.map(u => u.im), ...(cat ? [] : [o.de, o.roof.children[0]])]), false)[0]; if (!h) return null;
    return h.object.userData.u ? h.object.userData.u.ds[h.instanceId].ma : null };
  const el = r.domElement;
  el.addEventListener('pointerdown', e => { cancelAnimationFrame(bay); xuong = [e.clientX, e.clientY] });
  el.addEventListener('wheel', () => cancelAnimationFrame(bay), { passive: true });
  el.addEventListener('pointerup', e => { if (xuong && Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) < 7) { const m = bat(e); if (m) onChon(m) } xuong = null });
  let treo = 0; el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; clearTimeout(treo); treo = setTimeout(() => onRe(bat(e), e), 16) }); el.addEventListener('pointerleave', () => { clearTimeout(treo); onRe(null) });
  new ResizeObserver(() => { if (!box.clientWidth) return; r.setSize(W(), H()); cam.aspect = W() / H(); if (cat) gocNhin(null, true); cam.updateProjectionMatrix(); can() }).observe(box);
  toMau(); apDung(); gocNhin(null, true);
  let thay = true; new IntersectionObserver(x => { thay = x[0].isIntersecting; can() }).observe(box);
  (function lap() { requestAnimationFrame(lap); if (!thay) return; ctl.update(); if (ve) { ve = false; nam.forEach(t => { const q = t.userData.q; t.rotation.z = q ? (cam.position.x < ctl.target.x ? -Math.PI / 2 : Math.PI / 2) : cam.position.z < t.position.z ? Math.PI : 0 }); xepNhan(); r.render(scene, cam) } })();
  return {
    T, cam, ctl, r, danhDau,
    capNhat(q) { Q = q; toMau(); apDung(); matBang() },
    catTang(k, f, ngay) { const t = f && HK.toa[k].tang.find(x => x.f === f); xem = k || ''; cat = t ? { k, f, n: t.lv, t } : null; if (chonO) chonO.visible = !cat; matBang(); apDung(); gocNhin(f ? null : k, ngay) },
    loc(v) { if (typeof v === 'string') { loc = v; apDung() } else { tap = v; toMau() } }, get cat() { return cat }
  };
}
