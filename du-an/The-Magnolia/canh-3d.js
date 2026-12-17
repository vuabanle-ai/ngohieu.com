// Cảnh 3D The Magnolia: nền là tổng mặt bằng của chủ đầu tư, tòa M dựng theo mặt bằng từng tầng (tầng 6 – 31).
// Mỗi kiểu hình căn là một InstancedMesh, mỗi tầng một bản sao, tô màu theo tình trạng căn. Căn duplex cao 2 tầng.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const FH = 3.5, Y0 = 4.6;                                        // chiều cao minh họa: tầng 1 cao 4,6m, các tầng trên 3,5m
export const caoDo = n => n <= 1 ? 0 : Y0 + (n - 2) * FH;        // mặt sàn của tầng thứ n (12A là 13, 15A là 14)
const MAU = { con: 0x1fc56c, check: 0xf5b21c, ban: 0x7f858c, na: 0xe2c99f };

function lui(p, d) {       // lùi đường viền vào trong d mét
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

function vanMat(r) {       // mặt đứng một tầng: băng sàn, kính, thanh kim loại đồng
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#3f4a53'; x.fillRect(0, 15, 128, 99); x.fillStyle = '#8fa5b3'; x.fillRect(10, 19, 47, 91); x.fillStyle = '#768c9b'; x.fillRect(65, 19, 56, 91); x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.moveTo(14, 110); x.lineTo(40, 19); x.lineTo(52, 19); x.lineTo(26, 110); x.fill();
  x.fillStyle = '#c99f66'; x.fillRect(0, 0, 5, 128); x.fillStyle = '#343a40'; x.fillRect(59, 15, 4, 99); x.fillRect(0, 110, 128, 4);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 3.6, 1 / FH); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
function chu(dong, o = {}) {   // nhãn 1 – 2 dòng -> Sprite
  dong = [].concat(dong); const h = 64, pad = o.pad ?? 26, c = document.createElement('canvas'), x = c.getContext('2d'), f = i => `800 ${h * (i ? .62 : dong.length > 1 ? .5 : .62)}px "Be Vietnam Pro",sans-serif`;
  let w = 0; dong.forEach((t, i) => { x.font = f(i); w = Math.max(w, x.measureText(t).width) }); const lh = h * .72;
  c.width = Math.ceil(w + pad * 2); c.height = h + 8 + lh * (dong.length - 1);
  x.fillStyle = o.nen || 'rgba(20,33,61,.92)'; x.beginPath(); x.roundRect(2, 2, c.width - 4, c.height - 4, 18); x.fill();
  x.fillStyle = o.chu || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; dong.forEach((t, i) => { x.font = f(i); x.fillText(t, c.width / 2, (h + 8) / 2 + 2 + i * lh) });
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); const H = (o.cao || 7) * c.height / (h + 8); s.scale.set(H * c.width / c.height, H, 1); s.renderOrder = 9; return s;
}

export function taoCanh(box, HK, Q, { onChon, onRe, gia, nhe }) {
  const W = () => box.clientWidth || 1, H = () => box.clientHeight || 1, g = HK.mat, M = new THREE.Matrix4();
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W(), H()); box.prepend(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, W() / H(), 2, 2600);
  scene.fog = new THREE.Fog(0xdbe4ea, 480, 1150);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa59f90, 1.9)); const sun = new THREE.DirectionalLight(0xffeccb, 2.3); sun.position.set(-220, 260, -60); scene.add(sun);
  const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .492; ctl.minDistance = 30; ctl.maxDistance = 760; ctl.zoomToCursor = true;
  let ve = true; const can = () => { ve = true }; ctl.addEventListener('change', can);
  const dat = new THREE.Mesh(new THREE.CircleGeometry(1500, 48), new THREE.MeshBasicMaterial({ color: 0xa9b5a6 })); dat.rotation.x = -Math.PI / 2; dat.position.y = -.6; scene.add(dat);
  const tex = new THREE.TextureLoader(), nenM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), nen = new THREE.Mesh(new THREE.PlaneGeometry(HK.nen.w, HK.nen.h), nenM); nen.rotation.x = -Math.PI / 2; scene.add(nen);
  const nap = (u, f) => tex.load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); f(t); can() });
  nap('nen-tmb-nho.jpg', t => { nenM.map = t; nenM.needsUpdate = true; nap('nen-tmb.webp', t2 => { nenM.map = t2; nenM.needsUpdate = true; t.dispose() }) });

  const mat = vanMat(r), tam = [], G = new THREE.Group(), m = p => p.map(([x, z]) => [x / g.ppm, z / g.ppm]); G.position.set(g.x, 0, g.z); scene.add(G);
  const lam = o => new THREE.MeshLambertMaterial(o), dong = new THREE.MeshStandardMaterial({ color: 0xc99a55, metalness: .45, roughness: .42 });
  const vien = m(g.vien), de = m(g.de), N1 = 6, N2 = 31;
  // khối đế tầng 1 – 5 và sân vườn tầng 5
  const khoiDe = new THREE.Mesh(dung(de, caoDo(5)), [lam({ color: 0x9db27f }), lam({ map: mat, color: 0xffdca6 })]); G.add(khoiDe);
  const t5 = new THREE.Mesh(dung(lui(vien, 1), FH), [lam({ color: 0xd9d2c4 }), lam({ map: mat, color: 0xbfae93 })]); t5.position.y = caoDo(5); G.add(t5);
  const loi = new THREE.InstancedMesh(dung(lui(vien, .7), FH), lam({ map: mat, color: 0x8d8577 }), N2 - N1 + 1); for (let i = 0; i <= N2 - N1; i++) loi.setMatrixAt(i, M.makeTranslation(0, caoDo(N1 + i), 0)); G.add(loi);
  // căn hộ: gom theo hình và số tầng của căn
  const o = [], vt = {}, mTop = lam({ color: 0xffffff }), mSide = lam({ map: mat });
  const nhom = {}; HK.tang.forEach(t => t.can.forEach(c => { const dup = /^Duplex/.test(c[2]), k = c[1] + (dup ? '*' : ''); (nhom[k] = nhom[k] || { h: c[1], dup, ds: [] }).ds.push({ ma: `M.${t.f}${c[0]}`, n: t.lv }) }));
  for (const u of Object.values(nhom)) {
    u.p = m(HK.hinh[u.h]); const im = u.im = new THREE.InstancedMesh(dung(lui(u.p, .09), FH * (u.dup ? 2 : 1) - .12), [mTop, mSide], u.ds.length);
    u.ds.forEach((d, i) => { im.setMatrixAt(i, M.makeTranslation(0, caoDo(d.n), 0)); vt[d.ma] = { u, i, n: d.n } }); im.userData = { u }; o.push(u); G.add(im);
  }
  // penthouse tầng 32 – 33 và vương miện đồng trên mái
  const ng = new THREE.Group(); G.add(ng);
  const ph = new THREE.Mesh(dung(lui(vien, .2), FH * 2), [lam({ color: 0xb9b3a6 }), lam({ map: mat, color: 0xe9dcc3 })]); ph.position.y = caoDo(32); ng.add(ph);
  const yM = caoDo(34), nan = (p, L) => { const a = []; p.forEach((s, i) => { const e = p[(i + 1) % p.length], d = Math.hypot(e[0] - s[0], e[1] - s[1]), n = Math.max(1, Math.round(d / L)); for (let t = 0; t < n; t++) a.push([s[0] + (e[0] - s[0]) * t / n, s[1] + (e[1] - s[1]) * t / n]) }); return a };
  const vuong = (nhomG, p, y, cao) => { const ds = nan(p, 1.5), q = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, cao, .5), dong, ds.length); ds.forEach(([x, z], i) => q.setMatrixAt(i, M.makeTranslation(x, y + cao / 2, z))); nhomG.add(q);
    const s = hinh(p); s.holes.push(new THREE.Path(lui(p, .9).map(([x, z]) => new THREE.Vector2(x, -z)))); const e = new THREE.ExtrudeGeometry(s, { depth: .7, bevelEnabled: false }); e.rotateX(-Math.PI / 2); const v = new THREE.Mesh(e, dong); v.position.y = y + cao; nhomG.add(v) };
  vuong(ng, lui(vien, -.15), yM, 6.5);
  // tòa thứ hai: chủ đầu tư chưa công bố bảng kê căn, dựng khối trơn
  const G2 = new THREE.Group(); scene.add(G2); G2.add(new THREE.Mesh(dung(HK.toa2, yM), [lam({ color: 0x8f949a }), lam({ map: mat, color: 0xd9d3c8 })])); vuong(G2, HK.toa2, yM, 6);
  const c2 = giua(HK.toa2), n2 = chu('Tòa thứ hai', { cao: 8, nen: 'rgba(60,66,74,.9)' }); n2.position.set(c2[0], yM + 16, c2[1]); G2.add(n2);
  const tam0 = giua(vien), ten = new THREE.Group(); G.add(ten);
  const chonM = new THREE.MeshBasicMaterial({ color: 0xe31b23, transparent: true, opacity: .62, depthWrite: false }); let chonO = null;
  const mb = new THREE.Group(); G.add(mb); const pool = {}; let cat = null, loc = 'all';
  const tt = ma => Q.available[ma] ? 'con' : Q.check[ma] ? 'check' : Q.sold[ma] ? 'ban' : 'na';

  let tap = null;   // các căn khớp thanh lọc (assets/loc-can.js), null là không lọc
  function toMau() {
    const C = new THREE.Color();
    for (const u of o) { u.ds.forEach((d, i) => { d.t = tt(d.ma); const mo = tap && !tap.has(d.ma) ? 'na' : d.t; C.setHex(MAU[mo]); if (mo === 'na') C.offsetHSL(0, 0, ((d.n % 3) - 1) * .014); u.im.setColorAt(i, C) }); u.im.instanceColor.needsUpdate = true }
    ten.children.forEach(x => { x.material.map.dispose(); x.material.dispose() }); ten.clear();
    const s = chu(`Tòa M · ${tap ? tap.size + ' căn khớp' : `còn ${Object.keys(Q.available).length} căn`}`, { cao: 10, nen: 'rgba(227,27,35,.95)' }); s.position.set(tam0[0], yM + 18, tam0[1]); ten.add(s); can();
  }
  function apDung() {
    ng.visible = ten.visible = !cat; G2.visible = !cat; loi.count = cat ? cat.n - N1 + 1 : N2 - N1 + 1;
    for (const u of o) { u.ds.forEach((d, i) => { const an = cat ? d.n > cat.n : loc === 'con' && d.t !== 'con'; const cut = cat && u.dup && d.n === cat.n;   // cắt ngang căn duplex: chỉ giữ tầng dưới
      u.im.setMatrixAt(i, an ? M.makeScale(0, 0, 0) : (M.makeScale(1, cut ? .49 : 1, 1), M.setPosition(0, caoDo(d.n), 0), M)) }); u.im.instanceMatrix.needsUpdate = true; u.im.boundingSphere = null }
    can();
  }
  // mã căn, diện tích, giá nằm ngoài mép tòa, có đường gióng vào căn
  const NN = NhanNgoai.tao(box, { chon: onChon }), vN = new THREE.Vector3(); let lanN = 0, maN = null;
  const xepN = () => { if (cat) NN.xep(p => { vN.set(p[0], .2, p[1]); mb.localToWorld(vN).project(cam); return [(vN.x + 1) / 2 * W(), (1 - vN.y) / 2 * H()] }) };
  function matBang() {      // cắt tòa tại một tầng: phủ mặt bằng gốc, mã căn và giá lên mặt cắt
    mb.traverse(x => { if (x.isSprite) { x.material.map.dispose(); x.material.dispose() } else if (x.isMesh) { x.geometry.dispose(); x.material.dispose() } }); mb.clear(); tam.length = 0; const nc = []; if (!cat) { NN.dat('', null); return }
    const hep = W() < 700, t = cat.t; mb.position.y = caoDo(cat.n) + FH;
    const s = new THREE.ShapeGeometry(hinh(lui(vien, -.9))), p = s.attributes.position, uv = s.attributes.uv; for (let n = 0; n < p.count; n++) uv.setXY(n, p.getX(n) * g.ppm / g.w, 1 + p.getY(n) * g.ppm / g.h); s.rotateX(-Math.PI / 2);
    const mt = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), me = new THREE.Mesh(s, mt); me.position.y = .06; mb.add(me);
    const u0 = `mb/t${t.mb}.webp`, gan = x => { mt.map = x; mt.needsUpdate = true }; if (pool[u0]) gan(pool[u0]); else nap(u0, x => { pool[u0] = x; gan(x) });
    const ds = [...t.can.map(c => [c[0], c[1], `M.${t.f}${c[0]}`, 0]), ...(t.tren || []).map(c => [c[0], c[1], `M.${c[2]}${c[0]}`, 1])];
    for (const [c, h, ma, tren] of ds) { const k = tt(ma), q = m(HK.hinh[h]), ge = new THREE.ShapeGeometry(hinh(lui(q, .15))); ge.rotateX(-Math.PI / 2);
      const f = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: { con: 0x18b862, check: 0xf2b51f, ban: 0x30353a, na: 0xffffff }[k], transparent: true, opacity: { con: .36, check: .36, ban: .5, na: 0 }[k], depthWrite: false, toneMapped: false })); f.position.y = .12; f.renderOrder = 3; f.userData = { ma }; mb.add(f); tam.push(f);
      const a = Q.available[ma], dt = (HK.tang.find(z => z.f === (tren ? ma.slice(2, -c.length) : t.f)) || t).can.find(z => z[0] === c);
      nc.push({ ma, ten: tren ? c + ' tầng trên' : c, phu: (dt ? dt[3].toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' m²' : '') + (k === 'con' ? `</i><i>${a.gia ? gia(a.gia) + ' tỷ' : 'Còn'}` : k === 'check' ? '</i><i>Check' : ''), tt: k === 'na' ? '' : k, uu: { con: 5, check: 4 }[k] || 1, p: q }) }
    NN.dat(++lanN, nc, [vien]); NN.chon(maN)
  }
  function danhDau(ma) { maN = ma; NN.chon(ma);
    if (chonO) { G.remove(chonO); chonO.geometry.dispose(); chonO = null }
    const t = ma && vt[ma]; if (t) { chonO = new THREE.Mesh(dung(lui(t.u.p, -.18), FH * (t.u.dup && !cat ? 2 : 1) + .1), chonM); chonO.position.y = caoDo(t.n) - .05; chonO.renderOrder = 2; chonO.visible = !cat; G.add(chonO) } can();
  }
  let bay = 0;
  function bayToi(a1, v, ngay) { cancelAnimationFrame(bay); const a = ctl.target.clone(), b = cam.position.clone(), c = new THREE.Vector3(...a1), d = new THREE.Vector3(...v), t0 = performance.now();
    if (ngay || matchMedia('(prefers-reduced-motion:reduce)').matches) { ctl.target.copy(c); cam.position.copy(d); can(); return }
    const s = t => { const k = Math.min(1, Math.max(0, (t - t0) / 700)), e = k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2; ctl.target.lerpVectors(a, c, e); cam.position.lerpVectors(b, d, e); can(); if (k < 1) bay = requestAnimationFrame(s) }; bay = requestAnimationFrame(s) }
  const hepN = () => W() < 700;
  function gocNhin(ngay) {
    const as = cam.aspect, vg = Math.tan(cam.fov * Math.PI / 360);
    if (cat) { const w = g.w / g.ppm, h = g.h / g.ppm, y = caoDo(cat.n) + FH, cx = g.x + tam0[0], cz = g.z + h * .49, hd = Math.max(.6, 1 - 78 / W()), D = Math.max(w / 2 / (vg * as * hd), h / 2 / vg) * (hepN() ? 1.3 : 1.2);
      cam.setViewOffset(W(), H(), as < 1.1 ? 35 : 0, as < .9 ? H() * .015 : 0, W(), H()); return bayToi([cx, y, cz], [cx, y + D * .995, cz + D * .06], ngay) }
    cam.clearViewOffset(); const a = [g.x + tam0[0] + 42, 58, g.z + tam0[1]], D = Math.max(330, 104 / (vg * as));
    if (as < .9) a[0] = g.x + tam0[0] + 10;
    bayToi(a, [a[0] - D * .42, 58 + D * .34, a[2] - D * .84], ngay);
  }
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let xuong = null;
  const bat = e => { const b = r.domElement.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam);
    if (cat) { const h = ray.intersectObjects(tam, false)[0]; if (h) return h.object.userData.ma }
    const h = ray.intersectObjects([...o.map(u => u.im), ...(cat ? [] : [khoiDe, ph])], false)[0]; return h && h.object.userData.u ? h.object.userData.u.ds[h.instanceId].ma : null };
  const el = r.domElement;
  el.addEventListener('pointerdown', e => { cancelAnimationFrame(bay); xuong = [e.clientX, e.clientY] });
  el.addEventListener('wheel', () => cancelAnimationFrame(bay), { passive: true });
  el.addEventListener('pointerup', e => { if (xuong && Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) < 7) { const a = bat(e); if (a) onChon(a) } xuong = null });
  let treo = 0; el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; clearTimeout(treo); treo = setTimeout(() => onRe(bat(e), e), 16) }); el.addEventListener('pointerleave', () => { clearTimeout(treo); onRe(null) });
  new ResizeObserver(() => { if (!box.clientWidth) return; r.setSize(W(), H()); cam.aspect = W() / H(); if (cat) gocNhin(true); cam.updateProjectionMatrix(); can() }).observe(box);
  toMau(); apDung(); gocNhin(true);
  let thay = true; new IntersectionObserver(x => { thay = x[0].isIntersecting; can() }).observe(box);
  (function lap() { requestAnimationFrame(lap); if (!thay) return; ctl.update(); if (ve) { ve = false; r.render(scene, cam); xepN() } })();
  return {
    cam, ctl, r, danhDau,
    capNhat(q) { Q = q; toMau(); apDung(); matBang() },
    catTang(f, ngay) { const t = f && HK.tang.find(x => x.f === f); cat = t ? { f, n: t.lv, t } : null; if (chonO) chonO.visible = !cat; matBang(); apDung(); gocNhin(ngay) },
    loc(v) { if (typeof v === 'string') { loc = v; apDung() } else { tap = v; toMau() } }, get cat() { return cat }
  };
}
