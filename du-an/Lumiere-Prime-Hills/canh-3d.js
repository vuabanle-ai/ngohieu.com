// Cảnh 3D Lumière Prime Hills: nền là tổng mặt bằng của chủ đầu tư, tòa B1 Skyline và A1 Cityline dựng theo mặt bằng từng tầng (3 – 43).
// Mỗi hình căn của mỗi tòa là một InstancedMesh, mỗi tầng một bản sao. Màu theo loại căn (bảng màu của chủ đầu tư), căn có tình trạng thì tô theo tình trạng.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const FH = 3.35, Y0 = 5.4, N1 = 3, N2 = 43, NT = 45;             // chiều cao minh họa
export const caoDo = n => n <= 1 ? 0 : Y0 + (n - 2) * FH;
// căn ở góc trong của tòa khó đặt nhãn: xếp trước
const GOC = { B1: ['16', '05'], A1: ['23', '12'] };
// toàn cảnh hai tòa: các căn quay vào góc trong chỉ hiện mã căn cho đủ chỗ
const TRONG = { B1: ['13', '14', '15', '16', '17', '18'], A1: ['01', '02', '03', '21', '22', '23'] };
const MAU = { con: 0x1fc56c, check: 0xffb000, ban: 0x8b9097 };
export const MAU_LOAI = { 'Studio': 0xfff0d6, '1BR': 0xeadbd0, '1BR+': 0xf4f2cf, '1BR+1MR': 0xcfe3d0, '2BR': 0xdfebba, '2BR+': 0xbfe6de, '2BR+1MR': 0xc9d8b4, '3BR': 0xb0cdaa, 'Duplex': 0xd3d9f7 };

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

function van(r, ve, rx, ry) {
  const c = document.createElement('canvas'); c.width = c.height = 128; ve(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / rx, 1 / ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
const veCan = x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#5b666f'; x.fillRect(16, 24, 96, 84); x.fillStyle = '#a9bfcd'; x.fillRect(20, 28, 42, 76); x.fillStyle = '#93abbb'; x.fillRect(66, 28, 42, 76); x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.moveTo(22, 104); x.lineTo(44, 28); x.lineTo(56, 28); x.lineTo(34, 104); x.fill(); x.fillStyle = '#b98d55'; x.fillRect(0, 0, 4, 128); x.fillStyle = '#6a7076'; x.fillRect(0, 123, 128, 5) };
const veKinh = x => { x.fillStyle = '#9fb9c6'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#86a4b4'; x.fillRect(64, 0, 64, 128); x.fillStyle = '#46545d'; x.fillRect(0, 108, 128, 20); x.fillStyle = '#c9a36a'; x.fillRect(0, 0, 5, 128); x.fillStyle = '#5c6d77'; x.fillRect(63, 0, 3, 108) };
function chu(dong, o = {}) {
  dong = [].concat(dong); const h = 64, pad = 26, c = document.createElement('canvas'), x = c.getContext('2d'), f = i => `800 ${h * (i ? .46 : .6)}px "Be Vietnam Pro",sans-serif`;
  let w = 0; dong.forEach((t, i) => { x.font = f(i); w = Math.max(w, x.measureText(t).width) }); const lh = h * .62;
  c.width = Math.ceil(w + pad * 2); c.height = h + 8 + lh * (dong.length - 1);
  x.fillStyle = o.nen || 'rgba(20,33,61,.92)'; x.beginPath(); x.roundRect(2, 2, c.width - 4, c.height - 4, 18); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; dong.forEach((t, i) => { x.font = f(i); x.fillText(t, c.width / 2, (h + 8) / 2 + i * lh) });
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); const H = (o.cao || 9) * c.height / (h + 8); s.scale.set(H * c.width / c.height, H, 1); s.renderOrder = 9; return s;
}

export function taoCanh(box, K, Q, { onChon, onRe, onToa, gia, tenLoai }) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, M = new THREE.Matrix4(), hep = () => W() < 700;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 3, 3000); scene.fog = new THREE.Fog(0xdbe4ea, 620, 1500);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa59f90, 2)); const sun = new THREE.DirectionalLight(0xfff0d6, 2.2); sun.position.set(-160, 260, 240); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .492; ctl.minDistance = 30; ctl.maxDistance = 1000; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const dat = new THREE.Mesh(new THREE.CircleGeometry(1800, 48), new THREE.MeshBasicMaterial({ color: 0x8f9d86 })); dat.rotation.x = -Math.PI / 2; dat.position.y = -.8; scene.add(dat);
  const tex = new THREE.TextureLoader(), nenM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), nen = new THREE.Mesh(new THREE.PlaneGeometry(K.nen.w, K.nen.h), nenM); nen.rotation.x = -Math.PI / 2; scene.add(nen);
  const nap = (u, f) => tex.load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); f(t); can() });
  nap('nen-tmb-nho.jpg', t => { nenM.map = t; nenM.needsUpdate = true; nap('nen-tmb.webp', t2 => { nenM.map = t2; nenM.needsUpdate = true; t.dispose() }) });

  const tCan = van(r, veCan, 3.8, FH), tKinh = van(r, veKinh, 3.2, 4.1), lam = o => new THREE.MeshLambertMaterial(o), dong = new THREE.MeshStandardMaterial({ color: 0xb98d55, metalness: .45, roughness: .42 });
  const nan = (p, L) => { const a = []; p.forEach((s, i) => { const e = p[(i + 1) % p.length], d = Math.hypot(e[0] - s[0], e[1] - s[1]), n = Math.max(1, Math.round(d / L)); for (let t = 0; t < n; t++) a.push([s[0] + (e[0] - s[0]) * t / n, s[1] + (e[1] - s[1]) * t / n]) }); return a };
  const vuong = (G, p, y, cao, L) => { const ds = nan(p, L), q = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, cao, .5), dong, ds.length); ds.forEach(([x, z], i) => q.setMatrixAt(i, M.makeTranslation(x, y + cao / 2, z))); G.add(q);
    const s = hinh(p); s.holes.push(new THREE.Path(lui(p, .7).map(([x, z]) => new THREE.Vector2(x, -z)))); const e = new THREE.ExtrudeGeometry(s, { depth: .7, bevelEnabled: false }); e.rotateX(-Math.PI / 2); const v = new THREE.Mesh(e, dong); v.position.y = y + cao; G.add(v) };
  const mTop = lam({ color: 0xffffff }), mSide = lam({ map: tCan }), o = [], vt = {}, T = {}, yM = caoDo(NT + 1);
  // tòa văn phòng
  const GV = new THREE.Group(); scene.add(GV); const cV = giua(K.vp), hV = 45 * 4.1; GV.add(new THREE.Mesh(dung(K.vp, hV), [lam({ color: 0x8f979d }), lam({ map: tKinh, color: 0xdfeaf0 })])); vuong(GV, K.vp, hV, 6, 2.6);
  const nV = chu(['Tòa văn phòng', '45 tầng'], { cao: 8, nen: 'rgba(60,66,74,.9)' }); nV.position.set(cV[0], hV + 22, cV[1]); GV.add(nV);

  for (const ma of Object.keys(K.toa)) {
    const k = K.toa[ma], g = k.mat, m = p => p.map(([x, z]) => [x / g.ppm, z / g.ppm]), G = new THREE.Group(); G.position.set(g.x, 0, g.z); scene.add(G);
    const vien = m(g.vien), t = T[ma] = { ma, k, g, m, G, vien, tam: giua(vien) }; t.ng = new THREE.Group(); t.ten = new THREE.Group(); t.mb = new THREE.Group(); G.add(t.ng, t.ten, t.mb);
    t.chan = new THREE.Mesh(dung(vien, caoDo(N1)), [lam({ color: 0xb9b3a6 }), lam({ map: tKinh, color: 0xf3d9a8 })]); t.chan.userData = { toa: ma }; G.add(t.chan);
    t.loi = new THREE.InstancedMesh(dung(lui(vien, .9), FH), lam({ map: tCan, color: 0x8f8a82 }), N2 - N1 + 1); for (let i = 0; i <= N2 - N1; i++) t.loi.setMatrixAt(i, M.makeTranslation(0, caoDo(N1 + i), 0)); t.loi.userData = { toa: ma }; G.add(t.loi);
    t.t13 = new THREE.Mesh(dung(lui(vien, .25), FH), [mTop, lam({ map: tKinh, color: 0xe7f3e2 })]); t.t13.position.y = caoDo(13); t.t13.userData = { toa: ma }; G.add(t.t13);
    const nhom = {}; k.tang.forEach(f => f.can.forEach(c => { const dup = c[2] === 'Duplex', q = c[1] + (dup ? '*' : ''); (nhom[q] = nhom[q] || { h: c[1], dup, ds: [] }).ds.push({ ma: `${ma}-${f.f}-${c[0]}`, n: f.lv, l: c[2] }) }));
    for (const u of Object.values(nhom)) {
      u.toa = t; u.p = m(k.hinh[u.h]); const im = u.im = new THREE.InstancedMesh(dung(lui(u.p, .07), FH * (u.dup ? 2 : 1) - .1), [mTop, mSide], u.ds.length);
      u.ds.forEach((d, i) => { im.setMatrixAt(i, M.makeTranslation(0, caoDo(d.n), 0)); vt[d.ma] = { u, i, n: d.n } }); im.userData = { u }; o.push(u); G.add(im);
    }
    // tầng 44 – 45: chủ đầu tư chưa công bố mặt bằng, dựng khối
    const tr = new THREE.Mesh(dung(lui(vien, .3), FH * 2), [lam({ color: 0x9a958b }), lam({ map: tKinh, color: 0xcfc8ba })]); tr.position.y = caoDo(44); tr.userData = { toa: ma }; t.ng.add(tr); t.tr = tr; vuong(t.ng, lui(vien, .4), yM, 5, 1.9);
  }
  const chonM = new THREE.MeshBasicMaterial({ color: 0xe31b23, transparent: true, opacity: .66, depthWrite: false }); let chonO = null, toa = '', cat = null, loc = 'all', lc = '', tam = [], maN = null, lanN = 0; const pool = {};
  const tt = m => Q.available[m] ? 'con' : Q.check[m] ? 'check' : Q.sold[m] ? 'ban' : 'na';

  function toMau() {
    const C = new THREE.Color();
    for (const u of o) { u.ds.forEach((d, i) => { d.t = tt(d.ma); C.setHex(MAU[d.t] || MAU_LOAI[d.l]); if (lc && d.l !== lc) C.setHex(0xe6e4df); else if (d.t === 'na') C.offsetHSL(0, .04, ((d.n % 2) - .5) * .02); u.im.setColorAt(i, C) }); u.im.instanceColor.needsUpdate = true }
    for (const t of Object.values(T)) { t.ten.children.forEach(x => { x.material.map.dispose(); x.material.dispose() }); t.ten.clear(); const c = Object.keys(Q.available).filter(m => m.startsWith(t.ma)).length, k = Object.keys(Q.check).filter(m => m.startsWith(t.ma)).length;
      const s = chu([`${t.k.ten} – ${t.ma}`, c ? `còn ${c} căn` : k ? `${k} căn cần check` : '45 tầng'], { cao: 10, nen: 'rgba(227,27,35,.95)' }); s.position.set(t.tam[0], yM + 22, t.tam[1]); t.ten.add(s) } can();
  }
  function apDung() {
    GV.visible = !cat; scene.fog.near = cat ? 1600 : 620; scene.fog.far = cat ? 3000 : 1500;
    for (const t of Object.values(T)) { const c = cat && (!cat.toa || cat.toa === t.ma); t.G.visible = !cat || c; t.ng.visible = t.ten.visible = !cat; t.t13.visible = !cat || cat.n >= 13; t.loi.count = c ? cat.n - N1 + 1 : N2 - N1 + 1 }
    for (const u of o) { u.ds.forEach((d, i) => { const an = cat ? d.n > cat.n : loc === 'con' && d.t !== 'con' && d.t !== 'check', cut = cat && u.dup && d.n === cat.n;
      u.im.setMatrixAt(i, an ? M.makeScale(0, 0, 0) : (M.makeScale(1, cut ? .49 : 1, 1), M.setPosition(0, caoDo(d.n), 0), M)) }); u.im.instanceMatrix.needsUpdate = true; u.im.boundingSphere = null }
    can();
  }
  const NN = NhanNgoai.tao(box, { chon: onChon }), vN = new THREE.Vector3();
  const xepN = () => { if (cat) NN.xep(p => { vN.set(p[0], caoDo(cat.n) + FH + .2, p[1]).project(cam); return [(vN.x + 1) / 2 * W(), (1 - vN.y) / 2 * H()] }) };
  // máy quay dừng mà còn nhãn chưa đủ chỗ: cho các nhãn đó xếp trước rồi đặt lại (tối đa 5 lần)
  let uuT = {}, lanBu = 0, henBu = 0;
  const bu = () => { clearTimeout(henBu); henBu = setTimeout(() => { if (!cat || lanBu >= 5) return; const s = NN.thieu; if (!s.length) return; lanBu++; s.forEach(x => { uuT[x] = 3 + lanBu * .1 }); matBang(); can(); bu() }, 160) };
  function matBang() {
    for (const t of Object.values(T)) { t.mb.traverse(x => { if (x.isMesh) { x.geometry.dispose(); x.material.dispose() } }); t.mb.clear() } tam = []; if (!cat) { NN.dat('', null); return }
    // đang ở toàn cảnh thì ốp mặt bằng cùng tầng lên cả hai tòa
    const nhomN = [], nenN = [];
    for (const t of Object.values(T)) { if (cat.toa && cat.toa !== t.ma) continue; const g = t.g, f = t.k.tang.find(x => x.f === cat.f), nc = [], raThe = p => p.map(([x, z]) => [x + g.x, z + g.z]); if (!f) continue; t.mb.position.y = caoDo(cat.n) + FH;
    const s = new THREE.ShapeGeometry(hinh(lui(t.vien, -.6))), sp = s.attributes.position, uv = s.attributes.uv; for (let n = 0; n < sp.count; n++) uv.setXY(n, sp.getX(n) * g.ppm / g.w, 1 + sp.getY(n) * g.ppm / g.h); s.rotateX(-Math.PI / 2);
    const mt = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), me = new THREE.Mesh(s, mt); me.position.y = .06; t.mb.add(me);
    const u0 = `mb/${t.ma.toLowerCase()}-${f.mb}.webp`, gan = x => { mt.map = x; mt.needsUpdate = true }; if (pool[u0]) gan(pool[u0]); else nap(u0, x => { pool[u0] = x; gan(x) });
    const ds = [...f.can.map(c => [c[0], c[1], `${t.ma}-${f.f}-${c[0]}`, c[3], c[2]]), ...(f.tren || []).map(c => [c[0], c[1], `${t.ma}-${c[2]}-${c[0]}`, 0, 'Duplex'])];
    for (const [c, h, ma, dt, l] of ds) { const k = tt(ma), q = t.m(t.k.hinh[h]), ge = new THREE.ShapeGeometry(hinh(lui(q, .12))); ge.rotateX(-Math.PI / 2);
      const x = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: { con: 0x18b862, check: 0xf2b51f, ban: 0x30353a, na: 0xffffff }[k], transparent: true, opacity: { con: .34, check: .36, ban: .3, na: 0 }[k], depthWrite: false, toneMapped: false })); x.position.y = .12; x.renderOrder = 3; x.userData = { ma }; t.mb.add(x); tam.push(x);
      const a = Q.available[ma] || Q.check[ma]; nc.push({ ma, ten: c, phu: !cat.toa && (W() < 1000 || !dt || TRONG[t.ma].includes(h)) ? '' : dt ? `${String(dt).replace('.', ',')} m²` + (k === 'con' ? `</i><i>${a.gia ? gia(a.gia) + ' tỷ' : 'Còn'}` : k === 'check' && cat.toa ? '</i><i>Check' : '') : 'Tầng trên', tt: k === 'na' ? '' : k, uu: { con: 5, check: 4 }[k] || (uuT[c] || (GOC[t.ma].includes(h) ? 2 : 1)), p: raThe(q) }) }
    nhomN.push(nc); nenN.push(raThe(t.vien)) }
    // điện thoại ở toàn cảnh: hai mặt bằng nhỏ, không đủ chỗ cho 46 nhãn; chọn từng tòa mới hiện mã căn
    if (hep() && !cat.toa) NN.dat('', null); else NN.dat(++lanN, nhomN, nenN); NN.chon(maN)
  }
  function danhDau(ma) { maN = ma; NN.chon(ma);
    if (chonO) { chonO.parent.remove(chonO); chonO.geometry.dispose(); chonO = null }
    const t = ma && vt[ma]; if (t) { chonO = new THREE.Mesh(dung(lui(t.u.p, -.3), FH * (t.u.dup && !cat ? 2 : 1) + .1), chonM); chonO.position.y = caoDo(t.n) - .05; chonO.renderOrder = 2; chonO.visible = !cat; t.u.toa.G.add(chonO) } can();
  }
  let bay = 0;
  function bayToi(a1, v, ngay) { cancelAnimationFrame(bay); const a = ctl.target.clone(), b = cam.position.clone(), c = new THREE.Vector3(...a1), d = new THREE.Vector3(...v), t0 = performance.now();
    if (ngay || matchMedia('(prefers-reduced-motion:reduce)').matches) { ctl.target.copy(c); cam.position.copy(d); can(); bu(); return }
    const s = t => { const k = Math.min(1, Math.max(0, (t - t0) / 700)), e = k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2; ctl.target.lerpVectors(a, c, e); cam.position.lerpVectors(b, d, e); can(); if (k < 1) bay = requestAnimationFrame(s); else bu() }; bay = requestAnimationFrame(s) }
  function gocNhin(ngay) {
    const as = cam.aspect, vg = Math.tan(cam.fov * Math.PI / 360);
    if (cat) { const ds = Object.values(T).filter(t => !cat.toa || t.ma === cat.toa).map(t => t.g), x0 = Math.min(...ds.map(g => g.x)), z0 = Math.min(...ds.map(g => g.z)), w = Math.max(...ds.map(g => g.x + g.w / g.ppm)) - x0, h = Math.max(...ds.map(g => g.z + g.h / g.ppm)) - z0, y = caoDo(cat.n) + FH, cx = x0 + w / 2, cz = z0 + h / 2, hd = Math.max(.6, 1 - 78 / W()), D = Math.max(w / 2 / (vg * as * hd), h / 2 / vg) * (!cat.toa ? (hep() ? 1.04 : 1.2) : hep() ? 1.36 : 1.26);
      cam.setViewOffset(W(), H(), as < 1.1 ? 35 : 0, as < .9 ? H() * .01 : 0, W(), H()); return bayToi([cx, y, cz], [cx, y + D * .995, cz + D * .06], ngay) }
    if (toa) { const t = T[toa], D = Math.max(330, 66 / (vg * as)), cx = t.g.x + t.tam[0], cz = t.g.z + t.tam[1], s = toa === 'B1' ? -1 : 1; cam.setViewOffset(W(), H(), as < 1.1 ? 35 : 0, 0, W(), H()); return bayToi([cx, 74, cz], [cx + D * .45 * s, 74 + D * .3, cz + D * .84], ngay) }
    cam.setViewOffset(W(), H(), as < 1.1 ? 33 : 0, 0, W(), H()); const D = Math.max(as < .9 ? 580 : 490, (as < .7 ? 136 : 112) / (vg * as)); bayToi([0, as < .9 ? 78 : 92, 10], [-D * .34, 92 + D * .3, 10 + D * .88], ngay);
  }
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let xuong = null;
  const bat = e => { const b = r.domElement.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam);
    if (cat) { const h = ray.intersectObjects(tam, false)[0]; return h ? { ma: h.object.userData.ma } : {} }
    const h = ray.intersectObjects([...o.map(u => u.im), ...Object.values(T).flatMap(t => [t.chan, t.loi, t.t13, t.tr]), GV.children[0]], false)[0]; if (!h) return {}; const d = h.object.userData; return d.u ? { ma: d.u.ds[h.instanceId].ma, toa: d.u.toa.ma } : { toa: d.toa } };
  const el = r.domElement;
  el.addEventListener('pointerdown', e => { cancelAnimationFrame(bay); xuong = [e.clientX, e.clientY] });
  el.addEventListener('wheel', () => cancelAnimationFrame(bay), { passive: true });
  el.addEventListener('pointerup', e => { if (xuong && Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) < 7) { const a = bat(e); if (a.ma) onChon(a.ma); else if (a.toa) onToa(a.toa) } xuong = null });
  let treo = 0; el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; clearTimeout(treo); treo = setTimeout(() => onRe(bat(e).ma, e), 16) }); el.addEventListener('pointerleave', () => { clearTimeout(treo); onRe(null) });
  new ResizeObserver(() => { if (!box.clientWidth) return; r.setSize(W(), H()); cam.aspect = W() / H(); gocNhin(true); cam.updateProjectionMatrix(); can() }).observe(box);
  toMau(); apDung(); gocNhin(true);
  let thay = true; new IntersectionObserver(x => { thay = x[0].isIntersecting; can() }).observe(box);
  (function lap() { requestAnimationFrame(lap); if (!thay) return; ctl.update(); if (ve) { ve = false; r.render(scene, cam); xepN() } })();
  return {
    cam, ctl, r, danhDau,
    capNhat(q) { Q = q; toMau(); apDung(); matBang() },
    xem(ma, f, ngay) { toa = ma || ''; const t = f && K.toa[toa || 'B1'].tang.find(x => x.f === f); cat = t ? { toa, f, n: t.lv } : null; uuT = {}; lanBu = 0; if (chonO) chonO.visible = !cat; matBang(); apDung(); gocNhin(ngay) },
    loc(v) { loc = v; apDung() }, loaiCan(l) { lc = l; toMau(); apDung() }, get cat() { return cat }, get toa() { return toa }
  };
}
