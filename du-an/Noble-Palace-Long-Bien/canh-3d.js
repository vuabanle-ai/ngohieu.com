// Sa bàn 3D Noble Palace Long Biên trên ảnh vệ tinh Esri.
// vt.json dựng bằng tools/build_noble_palace_3d.py: 172 lô Venus, Artemis chép từ mặt bằng phân khu của chủ đầu tư, đặt khớp móng, khung nhà đang xây trên ảnh vệ tinh.
// Khối nhà 4 tầng + mái mansard theo mẫu song lập điển hình của chủ đầu tư (tầng hầm, tầng 1 – 4, tầng mái), đặt giữa lô, chừa sân trước, sân sau.
// Mặt tiền, mái mansard ốp ảnh mat-tien.webp cắt thẳng từ phối cảnh biệt thự của chủ đầu tư (ảnh "Biệt thự Noble Palace Long Biên"), ốp lên 2 mặt ngắn (trước, sau) của mỗi căn;
// 2 mặt dài (tường chung song lập, tường hông) ốp đá kem có cửa sổ. Nóc mái tô theo tình trạng bảng hàng: xanh còn hàng, xám đã bán, vàng check admin.
// Nhãn mã lô + giá (chưa có giá thì diện tích đất) vẽ trên lớp canvas 2D, luôn nằm ngang, tự ẩn khi chồng nhau.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm';
import { toNuoc } from '/assets/mat-nuoc.js?v=17';
const RAD = Math.PI / 180, RR = 20037508.342789244, TANG = 3.5, CAO = TANG * 4, TUM = 5, VMT = .734;  // VMT: phần mặt tiền trong ảnh (dưới gờ mái), phần trên là mái mansard

const hinh = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
const dung = (p, h) => { const g = new THREE.ExtrudeGeometry(hinh(p), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g };
const phang = (p, y) => { const g = new THREE.ShapeGeometry(hinh(p)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g };
const coLai = (p, c, k) => p.map(([x, z]) => [c[0] + (x - c[0]) * k, c[1] + (z - c[1]) * k]);

function matDung(r) {        // mặt đứng biệt thự: tường kem, cửa kính sàn – trần, viền đồng
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#e7dfd0'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#d3c8b4'; x.fillRect(0, 0, 128, 9); x.fillRect(0, 0, 10, 128);
  x.fillStyle = '#3b444c'; x.beginPath(); x.moveTo(36, 118); x.lineTo(36, 44); x.arc(64, 44, 28, Math.PI, 0); x.lineTo(92, 118); x.fill();
  x.fillStyle = '#6f8797'; x.fillRect(40, 46, 20, 70); x.fillRect(68, 46, 20, 70); x.fillStyle = '#cfc4ae'; x.fillRect(32, 112, 64, 6);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 3.6, 1 / TANG); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}

function chuDat(t, goc, cao, mau) {   // tên đường nằm trên mặt đất
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = '700 56px "Be Vietnam Pro",sans-serif'; x.font = f;
  c.width = Math.ceil(x.measureText(t).width + 30); c.height = 76; x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,.6)'; x.strokeText(t, c.width / 2, 40); x.fillStyle = mau || '#fff'; x.fillText(t, c.width / 2, 40);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8;
  const me = new THREE.Mesh(new THREE.PlaneGeometry(cao * c.width / c.height, cao), new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, toneMapped: false }));
  me.rotation.x = -Math.PI / 2; me.renderOrder = 3;
  let a = -goc * RAD; if (Math.cos(goc * RAD) < 0) a += Math.PI;   // chữ đọc xuôi khi nhìn từ phía nam
  const g = new THREE.Group(); g.rotation.y = a; g.add(me); return g;
}

// K: vt.json; o: { mau(ma) -> {mai: '#hex' | null, mo: bool}, nhan(ma) -> [dòng 1, dòng 2], onLo(ma) }
export function taoCanh(box, K, o) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, TAM = K.tam, KM = 1 / Math.cos(K.lat * RAD);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const nhanC = document.createElement('canvas'); nhanC.className = 'nhan3d'; nhanC.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2'; box.appendChild(nhanC);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 2, 5200);
  scene.fog = new THREE.Fog(0xdbe4ea, 1000, 2600);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa59f90, 1.9)); const sun = new THREE.DirectionalLight(0xffeccb, 2.2); sun.position.set(-160, 300, 220); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .47; ctl.minDistance = 25; ctl.maxDistance = 1500; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const lam = o2 => new THREE.MeshLambertMaterial(o2), bas = o2 => new THREE.MeshBasicMaterial({ toneMapped: false, ...o2 });

  // ---- nền: ảnh vệ tinh Esri ----
  const dat = new THREE.Mesh(new THREE.CircleGeometry(2600, 48), bas({ color: 0x77806a })); dat.rotation.x = -Math.PI / 2; dat.position.y = -12; scene.add(dat);
  const tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous');
  const o4 = (z, ban, y, lech) => { const T = 2 * RR / 2 ** z, i0 = Math.floor((TAM[0] + RR) / T), j0 = Math.floor((RR - TAM[1]) / T), k = T / KM;
    for (let i = i0 - ban; i <= i0 + ban; i++) for (let j = j0 - ban; j <= j0 + ban; j++) {
      const cx = ((i + .5) * T - RR - TAM[0]) / KM, cz = (TAM[1] - (RR - (j + .5) * T)) / KM; if (Math.hypot(cx, cz) > (ban + .75) * k) continue;
      tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`, t => { toNuoc(t, z, i, j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
        const m = new THREE.Mesh(new THREE.PlaneGeometry(k + .2, k + .2), bas({ map: t, color: 0xf2efe8 })); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.renderOrder = -lech; scene.add(m); can() }, undefined, () => { }) } };
  o4(16, 3, -3, 4); o4(18, 3, -.5, 2);

  // ---- mặt đất dự án theo mặt bằng chủ đầu tư: vỉa hè quanh khối, vườn Verona, kênh cảnh quan ----
  const lop = (ds, mau, y, op = 1) => { for (const p of ds) { const m = new THREE.Mesh(phang(p, y), bas({ color: mau, transparent: op < 1, opacity: op, depthWrite: false })); m.renderOrder = 1; scene.add(m) } };
  lop(K.khoi, 0xe6e2d8, .08, .95); lop(K.xanh, 0x86b35c, .1); lop(K.nuoc, 0x3f97cf, .1, .95);
  // ---- phối cảnh tổng mặt bằng của chủ đầu tư ốp lên đúng khu đất (tools: /home/claude/nclb/pc_ortho.py), khung [x0,z0,x1,z1] mét ----
  if (K.phoi) { const [x0, z0, x1, z1] = K.phoi.khung, t = new THREE.TextureLoader().load(K.phoi.anh, can); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), bas({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, .12, (z0 + z1) / 2); m.renderOrder = 2; scene.add(m) }
  for (const d of K.duong) { const m = chuDat(d.t.replace(/^Đường /, ''), d.g, d.k ? 4.5 : 5, d.k === 2 ? '#d9f1ff' : '#fff'); m.position.set(d.p[0], .4, d.p[1]); scene.add(m) }

  // ---- 172 lô: sân vườn, nhà 4 tầng + mái mansard ốp phối cảnh chủ đầu tư, nóc tô màu ----
  const anh = new THREE.TextureLoader().load('mat-tien.webp?v=1', can); anh.colorSpace = THREE.SRGBColorSpace; anh.anisotropy = r.capabilities.getMaxAnisotropy();
  const tuongMat = op => lam({ map: anh, side: THREE.DoubleSide, transparent: op < 1, opacity: op });
  const M = op => ({ mt: tuongMat(op), hong: lam({ map: matTuong0, side: THREE.DoubleSide, transparent: op < 1, opacity: op }), da: lam({ color: 0x4b5058, side: THREE.DoubleSide, transparent: op < 1, opacity: op }) });
  const matTuong0 = matDung(r), MT = M(1), MO = M(.35), matSan = K.phoi ? bas({ transparent: true, opacity: 0, depthWrite: false }) : lam({ color: 0xa9c58a }), matSanMo = K.phoi ? bas({ color: 0x23282c, transparent: true, opacity: .45, depthWrite: false }) : lam({ color: 0xa9c58a, transparent: true, opacity: .4 });
  // mỗi cạnh nền nhà: tường (nhóm 0 mặt tiền ảnh, nhóm 1 tường hông) + mái mansard (nhóm 0 ảnh, nhóm 2 ngói đá)
  const khoiNha = (n, cn) => {
    const p = [], uv = [], gr = [[], [], []], top = coLai(n, cn, .7), dai = n.map((a, i) => Math.hypot(n[(i + 1) % n.length][0] - a[0], n[(i + 1) % n.length][1] - a[1])), max = Math.max(...dai);
    let k = 0; const quad = (v, t, nhom) => { p.push(...v[0], ...v[1], ...v[2], ...v[0], ...v[2], ...v[3]); uv.push(...t[0], ...t[1], ...t[2], ...t[0], ...t[2], ...t[3]); gr[nhom].push(k); k += 6 };
    n.forEach((a, i) => {
      let b = n[(i + 1) % n.length], a2 = top[i], b2 = top[(i + 1) % n.length];
      const ex = b[0] - a[0], ez = b[1] - a[1], mx = (a[0] + b[0]) / 2 - cn[0], mz = (a[1] + b[1]) / 2 - cn[1];
      if (ex * mz - ez * mx < 0) { [a, b] = [b, a]; [a2, b2] = [b2, a2] }   // u tăng sang phải khi nhìn từ ngoài vào
      const ngan = dai[i] < max * .75;
      quad([[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], CAO, b[1]], [a[0], CAO, a[1]]], ngan ? [[0, 0], [1, 0], [1, VMT], [0, VMT]] : [[0, 0], [dai[i], 0], [dai[i], CAO], [0, CAO]], ngan ? 0 : 1);
      quad([[a[0], CAO, a[1]], [b[0], CAO, b[1]], [b2[0], CAO + TUM, b2[1]], [a2[0], CAO + TUM, a2[1]]], ngan ? [[0, VMT], [1, VMT], [.89, 1], [.11, 1]] : [[0, 0], [1, 0], [1, 1], [0, 1]], ngan ? 0 : 2);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    // gom tam giác theo nhóm vật liệu
    const idx = []; gr.forEach((ds, m) => { const b0 = idx.length; ds.forEach(v0 => { for (let j = 0; j < 6; j++) idx.push(v0 + j) }); g.addGroup(b0, idx.length - b0, m) });
    g.setIndex(idx); g.computeVertexNormals(); return { g, top };
  };
  const L = new Map(), bam = []; window.SangCan?.ba(r.domElement, cam, () => { const x = chonMa && L.get(chonMa); return x ? [x.l.n.flatMap(([a, b]) => [[a, .2, b], [a, CAO + TUM + .1, b]]).concat(x.l.p.map(([a, b]) => [a, .2, b]))] : null });
  for (const l of K.lo) {
    const g = new THREE.Group(); scene.add(g);
    const san = new THREE.Mesh(phang(l.p, .15), matSan); san.userData.ma = l.m; g.add(san); bam.push(san);
    const cn = l.n.reduce((a, q) => [a[0] + q[0] / l.n.length, a[1] + q[1] / l.n.length], [0, 0]);
    const k = khoiNha(l.n, cn);
    const than = new THREE.Mesh(k.g, [MT.mt, MT.hong, MT.da]); than.userData.ma = l.m; g.add(than); bam.push(than);
    const mai = new THREE.Mesh(phang(k.top, CAO + TUM + .02), bas({ color: 0xcfc6b2 })); mai.userData.ma = l.m; g.add(mai); bam.push(mai);
    const vien = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(l.p.map(([x, z]) => new THREE.Vector3(x, .25, z))), new THREE.LineBasicMaterial({ color: 0x6b6f73, transparent: true, opacity: .7 }));
    g.add(vien);
    L.set(l.m, { l, g, san, than, mai, vien, cn, d: new THREE.Vector3(cn[0], CAO + TUM + 1.5, cn[1]) });
  }
  let chonMa = null;
  const SANG = new THREE.Color(0xe31b23);
  const toMau = () => { for (const [ma, x] of L) {
      const m = o.mau(ma), on = ma === chonMa, mo = !m.mo && !on, V = mo ? MO : MT;
      x.mai.material.color.set(on ? SANG : m.mai || '#5d636b'); x.mai.material.opacity = mo ? .35 : 1; x.mai.material.transparent = mo;
      x.than.material = [V.mt, V.hong, V.da]; x.san.material = mo ? matSanMo : matSan;
      x.vien.material.color.set(on ? SANG : 0x6b6f73); x.vien.material.opacity = on ? 1 : .7;
    } can() };

  // ---- camera ----
  const KH = { v: K.khung.v, a: K.khung.a, t: [Math.min(K.khung.v[0], K.khung.a[0]), Math.min(K.khung.v[1], K.khung.a[1]), Math.max(K.khung.v[2], K.khung.a[2]), Math.max(K.khung.v[3], K.khung.a[3])] };
  const bay = (toi, tu, nhanh) => {
    if (nhanh) { ctl.target.copy(toi); cam.position.copy(tu); ctl.update(); can(); return }
    const a0 = ctl.target.clone(), b0 = cam.position.clone(), t0 = performance.now();
    const buoc = () => { const k = Math.min(1, (performance.now() - t0) / 700), e = k * k * (3 - 2 * k); ctl.target.lerpVectors(a0, toi, e); cam.position.lerpVectors(b0, tu, e); ctl.update(); can(); if (k < 1) requestAnimationFrame(buoc) }; buoc() };
  const nhin = (k, nhanh) => { const b = KH[k || 't'], cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2, asp = W() / H();
    const tv = Math.tan(cam.fov * RAD / 2), D = Math.max((b[2] - b[0]) / 2 / (tv * asp), (b[3] - b[1]) * .75 / tv) * 1.08, d = D / .895; const ox = asp < 1 ? 0 : .18; scene.fog.near = Math.max(1000, D * 1.6); scene.fog.far = scene.fog.near + 1600;
    bay(new THREE.Vector3(cx, 0, cz + 6), new THREE.Vector3(cx + d * ox, d * .64, cz + d * .64), nhanh) };
  const toiLo = ma => { const x = L.get(ma); if (!x) return; const v = new THREE.Vector3(x.cn[0], 4, x.cn[1]), h = cam.position.clone().sub(ctl.target); const d = Math.min(Math.max(h.length(), 90), 150);
    h.setLength(d); bay(v, v.clone().add(h)) };
  nhin(o.dau || 't', true);

  // ---- nhãn mã lô + giá ----
  const ve2d = () => {
    const w = W(), h = H(), dp = Math.min(devicePixelRatio || 1, 2);
    if (nhanC.width !== Math.round(w * dp) || nhanC.height !== Math.round(h * dp)) { nhanC.width = Math.round(w * dp); nhanC.height = Math.round(h * dp); nhanC.style.width = w + 'px'; nhanC.style.height = h + 'px' }
    const g = nhanC.getContext('2d'); g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, w, h); window.Nhay?.moi(nhanC);
    const v = new THREE.Vector3(), ds = [];
    for (const [ma, x] of L) {
      const m = o.mau(ma); if (!m.mo && ma !== chonMa) continue;
      v.copy(x.d).project(cam); if (v.z > 1 || v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1) continue;
      const kc = cam.position.distanceTo(x.d), px = (v.x + 1) / 2 * w, py = (1 - v.y) / 2 * h;
      const co = Math.min(11.5, 1500 / kc); if (co < 8.5 && ma !== chonMa) continue;   // chữ nhỏ dần khi lùi xa, quá nhỏ thì ẩn
      ds.push({ ma, px, py, kc, co: ma === chonMa ? Math.max(co, 12) : co, m });
    }
    ds.sort((a, b) => (b.ma === chonMa) - (a.ma === chonMa) || a.kc - b.kc);
    const da = [];
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const d of ds) {
      const [t1, t2] = o.nhan(d.ma), f1 = `800 ${d.co}px "Be Vietnam Pro",sans-serif`, f2 = `600 ${d.co * .86}px "Be Vietnam Pro",sans-serif`;
      g.font = f1; const w1 = g.measureText(t1).width; g.font = f2; const w2 = g.measureText(t2).width;
      const bw = Math.max(w1, w2) + d.co * .9, bh = d.co * 2.55, x0 = d.px - bw / 2, y0 = d.py - bh;
      if (da.some(q => x0 < q[2] && x0 + bw > q[0] && y0 < q[3] && y0 + bh > q[1])) continue;
      da.push([x0 - 2, y0 - 2, x0 + bw + 2, y0 + bh + 2]);
      const on = d.ma === chonMa;
      g.fillStyle = on ? 'rgba(227,27,35,.96)' : 'rgba(255,255,255,.94)'; g.strokeStyle = on ? '#fff' : d.m.mai || '#b9b2a2'; g.lineWidth = on ? 2 : 1.6;
      g.beginPath(); g.roundRect ? g.roundRect(x0, y0, bw, bh, 5) : g.rect(x0, y0, bw, bh); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(d.px - 4, y0 + bh); g.lineTo(d.px, y0 + bh + 5); g.lineTo(d.px + 4, y0 + bh); g.fill();
      g.fillStyle = on ? '#fff' : '#14181c'; g.font = f1; g.fillText(t1, d.px, y0 + bh * .33);
      g.fillStyle = on ? '#fff' : d.m.gia ? '#c0161d' : '#4a4f55'; g.font = f2; g.fillText(t2, d.px, y0 + bh * .72);
      if (!on && (d.m.tt === 'con' || d.m.tt === 'check')) window.Nhay?.o(nhanC, g, x0, y0, bw, bh * .56, d.m.tt, t1, d.co);
    }
  };

  // ---- bấm, rê ----
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const trung = e => { const b = r.domElement.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(bam, false)[0]; return h ? h.object.userData.ma : null };
  let xuong = null;
  r.domElement.addEventListener('pointerdown', e => { xuong = [e.clientX, e.clientY] });
  r.domElement.addEventListener('pointerup', e => { if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 6) return; const ma = trung(e); if (ma) o.onLo(ma) });
  r.domElement.addEventListener('pointermove', e => { if (e.buttons) return; r.domElement.style.cursor = trung(e) ? 'pointer' : '' });

  const doi = () => { cam.aspect = W() / H(); cam.updateProjectionMatrix(); r.setSize(W(), H()); can() };
  new ResizeObserver(doi).observe(box);
  document.fonts?.ready.then(can);
  let chay = true;
  const lap = () => { requestAnimationFrame(lap); if (!chay) return; if (ctl.update()) ve = true; if (!ve) return; ve = false; r.render(scene, cam); ve2d() }; lap();
  toMau();
  return {
    nhin: k => nhin(k), capNhat: toMau,
    chon: (ma, bayToi) => { chonMa = ma;  toMau(); if (bayToi) toiLo(ma) },
    bat: on => { chay = on; nhanC.style.display = on ? '' : 'none'; if (on) { doi() } }, r, cam, ctl,
  };
}
