// Mặt bằng Vinhomes Ocean Park 2 và Ocean Park 3 ốp lên ảnh vệ tinh cho sa bàn chung cư assets/sa-ban-cc.js (tuỳ chọn `them`).
// Dùng chung nen-ocp2(-nho).webp và ô nét tiles/nen-ocp2/ của sa bàn Ocean Park 2; góc ảnh ở nen-cc.json (tools/ocp2_toan_khu_3d.py).
// Cách gọi: moTrang({ ..., them: c => import('/du-an/vinhomes-ocean-park-2/quanh/nen-cc.js?v=1').then(m => m.nenVin2(c)) })
<<<<<<< HEAD
import { HANG, VB, GOC_MET, veCau } from './nhanh-bac.js?v=3';
=======
import { HANG, VB, GOC_MET } from './nhanh-bac.js?v=2';
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
const THU = '/du-an/vinhomes-ocean-park-2/';
// thu: cộng vào thứ tự vẽ, y: độ cao nền (sa bàn tự viết có lớp nền riêng); nhan: false khi trang tự ghi tên dự án; chinh: dự án của trang (nhãn đỏ)
// bo: tên dự án KHÔNG ốp phối cảnh (trang đã tự vẽ nền dự án đó), mặc định là dự án của trang
export async function nenVin2({ THREE, scene, cam, r, can, met, H, thu = 0, y: Y = -.2, nhan = true, chinh = 'The Parkland', bo = [chinh] }) {
  const D = await (await fetch(THU + 'quanh/nen-cc.json?v=4')).json(), G = new THREE.Group(), tai = new THREE.TextureLoader(), an = Math.min(8, r.capabilities.getMaxAnisotropy()), nho = Math.min(innerWidth, innerHeight) < 700;
  const LOP = [{ T: D.t, g: D.g, dir: THU, anh: 'nen-ocp2', o: 0 }, { T: D.t3, g: D.g3, dir: '/du-an/vinhomes-ocean-park-3/', anh: 'nen-ocp3', o: -.2 }].map(l => ({ ...l, goc: l.g.map(p => met(...p)) })), BAC = GOC_MET.map(p => met(...p));   // Vin 3 vẽ trước, Vin 2 đè lên chỗ giáp ranh
  const P = (goc, u, v) => [0, 1].map(k => goc[0][k] * (1 - u) * (1 - v) + goc[1][k] * u * (1 - v) + goc[2][k] * u * v + goc[3][k] * (1 - u) * v);
  const tam = (cs, map, y, o, v0 = 0, v1 = 1) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(cs.flatMap(([x, z]) => [x, 0, z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1 - v0, 1, 1 - v0, 1, 1 - v1, 0, 1 - v1], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = an; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, color: 0xf4f4f2, toneMapped: false, transparent: true, depthWrite: false, alphaTest: .02, side: THREE.DoubleSide })); m.position.y = y; m.renderOrder = o + thu; G.add(m); return m };
  // phối cảnh tổng mặt bằng của từng dự án chung cư ốp đúng khu đất (quanh/phoi-canh-cc.json, tools/phoi_canh_cc.py), cắt theo ranh dự án
  fetch(THU + 'quanh/phoi-canh-cc.json?v=5').then(x => x.json()).then(PC => { for (const l of PC.lop) { if (bo.includes(l.ten)) continue;
    const [a, b, c, d, e, f] = l.A, det = a * e - b * d, uv = ([X, Y]) => { const u = (e * (X - c) - b * (Y - f)) / det, v = (-d * (X - c) + a * (Y - f)) / det; return [u / l.w, 1 - v / l.h] };
    const xz = l.cat.map(q => met(...q)), tg = THREE.ShapeUtils.triangulateShape(xz.map(([x, z]) => new THREE.Vector2(x, z)), []), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(xz.flatMap(([x, z]) => [x, 0, z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(l.cat.flatMap(uv), 2)); g.setIndex(tg.flat());
    tai.load(l.url + '?v=2', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true, depthWrite: false, alphaTest: .02, side: THREE.DoubleSide }));
      m.position.y = Y + .12; m.renderOrder = -1.3 + (l.o || 0) + thu; m.userData.pc = l.ten; G.add(m); can() }) } }).catch(e => console.warn('phối cảnh dự án', e));
<<<<<<< HEAD
  veCau({ THREE, scene: G, met, y: Y + .06, o: -1.4 + thu, xong: can });
  scene.add(G); for (const l of LOP) tai.load(l.dir + l.anh + (nho ? '-nho.webp' : '.webp') + '?v=12', t => { if (l.anh !== 'nen-ocp3') tam(l.goc, t, Y, -1.6 + l.o); else {   // Vin 3: nhánh Hải Đăng bên kia sông đặt riêng (nhanh-bac.js)
=======
  scene.add(G); for (const l of LOP) tai.load(l.dir + l.anh + (nho ? '-nho.webp' : '.webp') + '?v=11', t => { if (l.anh !== 'nen-ocp3') tam(l.goc, t, Y, -1.6 + l.o); else {   // Vin 3: nhánh Hải Đăng bên kia sông đặt riêng (nhanh-bac.js)
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
    const o = (g, a, b) => tam([P(g, 0, a), P(g, 1, a), P(g, 1, b), P(g, 0, b)], t, Y, -1.6 + l.o, a, b); o(BAC, 0, VB); o(l.goc, VB, 1) } can() });
  const O = []; for (const l of LOP) { const T = l.T; for (let i = 0; i < T.ny; i++) for (let k = 0; k < T.nx; k++) { if (T.b[i * T.nx + k] !== '1') continue; const goc = l.anh === 'nen-ocp3' && i < HANG ? BAC : l.goc;
    const u0 = k * T.ts / T.w, v0 = i * T.ts / T.h, u1 = Math.min(1, (k + 1) * T.ts / T.w), v1 = Math.min(1, (i + 1) * T.ts / T.h), cs = [P(goc, u0, v0), P(goc, u1, v0), P(goc, u1, v1), P(goc, u0, v1)];
    O.push({ l, i, k, cs, x: (cs[0][0] + cs[2][0]) / 2, z: (cs[0][1] + cs[2][1]) / 2, R: Math.hypot(cs[2][0] - cs[0][0], cs[2][1] - cs[0][1]) / 2, st: 0, m: null, dung: 0 }) } }
  // ô nét theo vùng đang xem: chỉ nạp khi nhìn gần hơn độ nét của ảnh cả khu
  const FR = new THREE.Frustum(), PM = new THREE.Matrix4(), S = new THREE.Sphere(); let bat = true, luc = 0, hen = 0, dem = 0, n = 0;
<<<<<<< HEAD
  const nap = t => { t.st = 1; n++; tai.load(`${t.l.dir}tiles/${t.l.anh}/${t.i}_${t.k}.webp?v=11`, x => { n--; t.st = 2; t.m = tam(t.cs, x, Y + .05, -1.5 + t.l.o * .5); can() }, undefined, () => { n--; t.st = 3 }) };
=======
  const nap = t => { t.st = 1; n++; tai.load(`${t.l.dir}tiles/${t.l.anh}/${t.i}_${t.k}.webp?v=10`, x => { n--; t.st = 2; t.m = tam(t.cs, x, Y + .05, -1.5 + t.l.o * .5); can() }, undefined, () => { n--; t.st = 3 }) };
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
  function ve() { if (!bat) return; const bay = performance.now(); if (bay - luc < 200) { if (!hen) hen = setTimeout(() => { hen = 0; can() }, 220); return } luc = bay; dem++;
    cam.updateMatrixWorld(); FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const px = H() * r.getPixelRatio() / (2 * Math.tan(cam.fov * Math.PI / 360)), xem = [];
    for (const t of O) { const kc = Math.max(Math.hypot(cam.position.x - t.x, cam.position.y, cam.position.z - t.z) - t.R * .7, cam.position.y, 1); if (px / kc < 1.5) continue; S.center.set(t.x, 0, t.z); S.radius = t.R; if (FR.intersectsSphere(S)) xem.push([kc, t]) }
    xem.sort((a, b) => a[0] - b[0]).slice(0, nho ? 40 : 90).forEach(([, t]) => { t.dung = dem; if (!t.st && n < 6) nap(t) });
    const cu = []; for (const t of O) if (t.m) { t.m.visible = t.dung === dem; if (!t.m.visible) cu.push(t) }
    if (cu.length > 40) cu.sort((a, b) => a.dung - b.dung).slice(0, cu.length - 40).forEach(t => { G.remove(t.m); t.m.geometry.dispose(); t.m.material.map.dispose(); t.m.material.dispose(); t.m = null; t.st = 0 }) }
  // tên từng dự án, chỉ hiện khi nhìn xa (nút xem cả khu), cỡ chữ giữ nguyên trên màn hình
  const NH = (nhan ? D.nhan : []).map(([ten, soToa, mx, my]) => { const c = document.createElement('canvas'), x = c.getContext('2d'), F = '800 44px "Be Vietnam Pro",system-ui,sans-serif', F2 = '600 30px "Be Vietnam Pro",system-ui,sans-serif'; x.font = F; const w = Math.max(x.measureText(ten).width, 120) + 44; c.width = Math.ceil(w); c.height = 112;
    x.fillStyle = ten === chinh ? '#e31b23' : 'rgba(29,32,35,.92)'; x.beginPath(); x.roundRect(0, 0, c.width, 112, 18); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = F; x.fillText(ten, c.width / 2, 52); x.font = F2; x.fillText(soToa + ' tòa', c.width / 2, 94);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })), [gx, gz] = met(mx, my); s.position.set(gx, 190, gz); s.renderOrder = 30; s.visible = false; s.userData.r = c.width / 112; scene.add(s); return s });
  const veNhan = () => { const xa = cam.position.length() > 2100; const cao = 38 / H() * 2 * Math.tan(cam.fov * Math.PI / 360); for (const s of NH) { const d = cam.position.distanceTo(s.position); s.visible = xa; s.scale.set(d * cao * s.userData.r, d * cao, 1) }
    for (const s of scene.children) if (s.isSprite && !NH.includes(s)) s.visible = cam.position.distanceTo(s.position) > 240 };   // nhãn tòa bên cạnh ẩn khi nhìn sát, khỏi che mặt bằng
  // cả khu phải sáng, rõ: bỏ sương mù phủ xám khi nhìn xa, nâng sáng ảnh vệ tinh ngoài ranh
  const sang = () => { if (scene.fog) { scene.fog.near = 9000; scene.fog.far = 24000 } for (const m of scene.children) if (m.isMesh && !m.userData.sang && m.material.map && m.material.color && m.material.color.getHex() === 0xf2efe8) { m.userData.sang = 1; m.material.color.setScalar(1.4) } };
  const veHet = () => { if (nhan) { sang(); veNhan() } ve() };
  return { ve: veHet, bat: () => bat, doi(on) { bat = !!on; G.visible = bat; can() } };
}
