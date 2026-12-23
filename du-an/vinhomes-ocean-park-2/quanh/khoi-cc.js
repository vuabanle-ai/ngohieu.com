// Mọi tòa chung cư Vinhomes Ocean Park 2 và Ocean Park 3 (toan-khu-3d.json, tools/ocp2_toan_khu_3d.py) cho sa bàn three.js tự viết (The CityOn, Masteri Grand Coast, Lumière Ocean Crest).
// Trang dùng assets/sa-ban-cc.js thì khai `canh`, không cần tệp này. Anh Hiếu yêu cầu 23/12/2026: "hiện hết các dự án chung cư ở Vin 2, Vin 3".
//   const K = await taoKhoi({ THREE, scene, met, can, bo: ['Masteri Grand Coast'] });   met(X, Y): web mercator -> [x, z] của cảnh; bo: dự án trang tự dựng
//   K.da: { tên: { ten, x, z, h, n, url, ghi } };  K.bam(ray) -> { d, da, toa } | null;  K.nhan(cam, cao): nhãn tên dự án cỡ cố định, gọi trước mỗi lần vẽ (bật bằng nhan: true)
const GOC = '/du-an/vinhomes-ocean-park-2/quanh/';
export async function taoKhoi({ THREE, scene, met, can = () => {}, bo = [], bo1 = [], nhan = false, mau = 0xffffff }) {
  const C = await (await fetch(GOC + 'toan-khu-3d.json?v=2')).json(), K = 1 / Math.cos(C.lat * Math.PI / 180), G = new THREE.Group(), tai = new THREE.TextureLoader(), VL = {}, bam = [], DA = {}, THEM = {}; scene.add(G);
  const lam = o => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...o }), mMai = lam({ color: 0xb9b2a5 }), mVien = lam({ color: 0xa88455 });
  const tuong = mt => VL[mt.url] ||= (() => { const t = tai.load(mt.url, () => can()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return lam({ map: t, color: mau }) })();
  for (const [k, t] of Object.entries(C.toa)) { const [da, ten] = k.split('·'); if (bo.includes(da) || (bo1.includes(ten) && da === 'The CityOn')) { if (!bo.includes(da)) THEM[da] = (THEM[da] || 0) + 1; continue }
    let p = t.vien.map(([x, z]) => met(C.tam[0] + x * K, C.tam[1] - z * K)); if (p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) < 0) p.reverse();
    const h = C.tang.h1 + (t.n - 1) * C.tang.h, cao = C.tang.h * (t.mt.tang || 1), P = [], N = [], U = [], V = []; let d = 0;
    const vach = (A, y0, y1) => p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .02) return; const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; for (const [q, y, u] of [[a, y0, d], [b, y1, d + l], [b, y0, d + l], [a, y0, d], [a, y1, d], [b, y1, d + l]]) { A.push(q[0], y, q[1]); if (A === P) { N.push(nx, 0, nz); U.push(u / t.mt.rong, y / cao) } } if (A === P) d += l });
    vach(P, 0, h); vach(V, h - .4, h + 2.6);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    const gv = new THREE.BufferGeometry(); gv.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); gv.computeVertexNormals();
    const gm = new THREE.BufferGeometry(), v = p.map(q => new THREE.Vector2(...q)); gm.setAttribute('position', new THREE.Float32BufferAttribute(THREE.ShapeUtils.triangulateShape(v, []).flatMap(q => [q[0], q[2], q[1]].flatMap(i => [v[i].x, h, v[i].y])), 3)); gm.computeVertexNormals();
    const kt = C.kt[k] || {}; for (const m of [new THREE.Mesh(g, tuong(t.mt)), new THREE.Mesh(gm, mMai)]) { m.userData = { da, ten }; G.add(m); bam.push(m) } G.add(new THREE.Mesh(gv, mVien));
    const o = DA[da] ||= { ten: da, x: 0, z: 0, h, n: 0, url: kt.d3 ? '/du-an/' + kt.d3 : '', ghi: kt.ghi || '' }; o.x += p.reduce((s, q) => s + q[0], 0) / p.length; o.z += p.reduce((s, q) => s + q[1], 0) / p.length; o.n++ }
  for (const o of Object.values(DA)) { o.x /= o.n; o.z /= o.n }
  const NH = nhan ? Object.values(DA).map(o => { const c = document.createElement('canvas'), x = c.getContext('2d'), F = '800 44px "Be Vietnam Pro",system-ui,sans-serif', F2 = '600 30px "Be Vietnam Pro",system-ui,sans-serif'; x.font = F; c.width = Math.ceil(Math.max(x.measureText(o.ten).width, 120) + 44); c.height = 112;
    x.fillStyle = 'rgba(29,32,35,.92)'; x.beginPath(); x.roundRect(0, 0, c.width, 112, 18); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = F; x.fillText(o.ten, c.width / 2, 52); x.font = F2; x.fillText(o.n + (THEM[o.ten] || 0) + ' tòa', c.width / 2, 94);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false, fog: false })); s.position.set(o.x, o.h + 40, o.z); s.renderOrder = 30; s.userData = { r: c.width / 112, da: o.ten }; scene.add(s); return s }) : [];
  can();
  return { G, da: DA, nh: NH, nhan(cam, H) { const c = 30 / H * 2 * Math.tan(cam.fov * Math.PI / 360); for (const s of NH) { const d = cam.position.distanceTo(s.position), k = Math.min(d * c, 90); s.scale.set(k * s.userData.r, k, 1) } },
    bam(ray) { const q = ray.intersectObjects([...bam, ...NH], false)[0]; return q ? { d: q.distance, da: DA[q.object.userData.da], toa: q.object.userData.ten } : null } };
}
// ảnh vệ tinh Esri quanh (mx, my), hồ tô xanh; lop: [[z, bán kính ô, độ cao, thứ tự vẽ]]
export async function veTinh({ THREE, scene, met, tam, can = () => {}, lop = [[15, 3, -1.2, -11], [17, 3, -.8, -10]] }) {
  const { toNuoc } = await import('/assets/mat-nuoc.js?v=18'), RR = 20037508.342789244, tai = new THREE.TextureLoader(); tai.setCrossOrigin('anonymous');
  for (const [z, ban, y, thu] of lop) { const S = 2 * RR / 2 ** z, i0 = Math.floor((tam[0] + RR) / S), j0 = Math.floor((RR - tam[1]) / S);
    for (let i = i0 - ban; i <= i0 + ban; i++) for (let j = j0 - ban; j <= j0 + ban; j++) { if (Math.hypot(i - i0, j - j0) > ban + .75) continue; const x0 = i * S - RR, y1 = RR - j * S;
      tai.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`, t => { toNuoc(t, z, i, j); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([[x0, y1], [x0 + S, y1], [x0 + S, y1 - S], [x0, y1 - S]].flatMap(q => { const [a, b] = met(...q); return [a, 0, b] }), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
        const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, color: 0xf2efe8, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); m.position.y = y; m.renderOrder = thu; scene.add(m); can() }, undefined, () => {}) } }
}
