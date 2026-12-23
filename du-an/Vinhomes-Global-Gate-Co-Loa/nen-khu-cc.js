// Bản đồ toàn khu Vinhomes Global Gate Cổ Loa ốp lên ảnh vệ tinh cho sa bàn chung cư assets/sa-ban-cc.js (tuỳ chọn `them`).
// Dùng chung tệp với sa bàn Cổ Loa: nen-co-loa-nho.jpg (cả khu), mask-co-loa.png (ranh khu), chi-tiet/ (ô nét 4 và 8 px/m, nạp theo vùng đang xem).
// Bản đồ khu (mét, gốc giữa) -> ảnh vệ tinh: GEO của sa bàn Cổ Loa (như Lumière Prime Hills khu.js).
// Cách gọi: moTrang({ ..., them: c => import('/du-an/Vinhomes-Global-Gate-Co-Loa/nen-khu-cc.js?v=1').then(m => m.nenKhu(c)) })
const THU = '/du-an/Vinhomes-Global-Gate-Co-Loa/', WK = 3975.4, HK = 3180.3, RR = 20037508.342789244, N15 = 256 * 2 ** 15;
const GEO = { A: [[.169670588, .14496093], [-.14496093, .169670588]], b: [132.871, 114.0515], X0: 26017, Y0: 14419 };
const raMer = (x, z) => { x += WK / 2; z += HK / 2; const [[a, b], [c, d]] = GEO.A, px = a * x + b * z + GEO.b[0] + GEO.X0 * 256, py = c * x + d * z + GEO.b[1] + GEO.Y0 * 256; return [px / N15 * 2 * RR - RR, RR - py / N15 * 2 * RR] };

// bản đồ khu (mét) -> cảnh, cho các tòa quanh dự án (quanh/quanh.js)
export const phepVe = met => (x, z) => met(...raMer(x, z));

export function nenKhu({ THREE, scene, cam, r, can, met, H }) {
  // bản đồ khu -> cảnh: phép affine qua 3 điểm (vùng 4 km, sai số chiếu mercator dưới 1 cm)
  const P = [[0, 0], [1000, 0], [0, 1000]].map(([x, z]) => met(...raMer(x, z))), [o, ux, uz] = [P[0], [(P[1][0] - P[0][0]) / 1000, (P[1][1] - P[0][1]) / 1000], [(P[2][0] - P[0][0]) / 1000, (P[2][1] - P[0][1]) / 1000]];
  const G = new THREE.Group(); G.matrixAutoUpdate = false; G.matrix.set(ux[0], 0, uz[0], o[0], 0, 1, 0, 0, ux[1], 0, uz[1], o[1], 0, 0, 0, 1); G.matrixWorldNeedsUpdate = true; scene.add(G);
  const ve = (x, z) => [o[0] + ux[0] * x + uz[0] * z, o[1] + ux[1] * x + uz[1] * z];
  const nho = Math.min(innerWidth, innerHeight) < 700, tai = new THREE.TextureLoader(), aniso = Math.min(8, r.capabilities.getMaxAnisotropy()), tep = u => new Promise((ok, hong) => tai.load(THU + u, ok, undefined, hong));
  const vatLieu = (map, alphaMap) => new THREE.MeshBasicMaterial({ map, alphaMap, color: 0xf4f4f2, toneMapped: false, transparent: true, depthWrite: false });
  // ---- cả khu: ảnh nhẹ, cắt theo ranh khu ----
  let ca = null; Promise.all([tep('mask-co-loa.png?v=1'), tep('nen-co-loa-nho.jpg?v=2')]).then(([am, t]) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    const g = new THREE.PlaneGeometry(WK, HK); g.rotateX(-Math.PI / 2); ca = new THREE.Mesh(g, vatLieu(t, am)); ca.position.y = -.2; ca.renderOrder = -1.6; G.add(ca); can() }).catch(e => console.warn('bản đồ khu Cổ Loa', e));
  // ---- ô nét theo vùng đang xem (chi-tiet/<4|8>/i_k) ----
  const CT = { o: null, n: 0, dem: 0 }, FR = new THREE.Frustum(), PM = new THREE.Matrix4(), S = new THREE.Sphere();
  fetch(THU + 'chi-tiet/index.json?v=1').then(x => x.json()).then(j => { CT.o = []; for (const lv in j) for (const [i, k, w] of j[lv]) { const c = 512 / lv; CT.o.push({ lv: +lv, i, k, w, c, tam: ve(-WK / 2 + (i + .5) * c, -HK / 2 + (k + .5) * c), st: 0, m: null, dung: 0 }) } can() }).catch(() => {});
  const nap = t => { t.st = 1; CT.n++; tai.load(`${THU}chi-tiet/${t.lv}/${t.i}_${t.k}.${t.w ? 'webp' : 'jpg'}`, x => { CT.n--; t.st = 2; x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = aniso; const g = new THREE.PlaneGeometry(t.c, t.c); g.rotateX(-Math.PI / 2);
    t.m = new THREE.Mesh(g, vatLieu(x)); t.m.position.set(-WK / 2 + (t.i + .5) * t.c, -.15, -HK / 2 + (t.k + .5) * t.c); t.m.renderOrder = -1.5 + t.lv * .01; t.m.visible = bat; G.add(t.m); can() }, undefined, () => { CT.n--; t.st = 3 }) };
  let bat = true, luc = 0, hen = 0;
  function chiTiet() { if (!CT.o || !bat) return; const bay = performance.now(); if (bay - luc < 200) { if (!hen) hen = setTimeout(() => { hen = 0; can() }, 220); return } luc = bay; CT.dem++;
    cam.updateMatrixWorld(); FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const px = H() * r.getPixelRatio() / (2 * Math.tan(cam.fov * Math.PI / 360)), xem = [];
    for (const t of CT.o) { const kc = Math.hypot(cam.position.x - t.tam[0], cam.position.y, cam.position.z - t.tam[1]) - t.c * .5, d = px / Math.max(kc, cam.position.y, 1); if (d < (t.lv === 4 ? 1.1 : 4.4)) continue; S.center.set(t.tam[0], 0, t.tam[1]); S.radius = t.c * .72; if (FR.intersectsSphere(S)) xem.push([kc, t]) }
    xem.sort((u, v) => u[0] - v[0]).slice(0, nho ? 70 : 130).forEach(([, t]) => { t.dung = CT.dem; if (!t.st && CT.n < 8) nap(t) });
    const cu = []; for (const t of CT.o) if (t.m) { t.m.visible = t.dung === CT.dem; if (!t.m.visible) cu.push(t) }
    if (cu.length > 60) cu.sort((u, v) => u.dung - v.dung).slice(0, cu.length - 60).forEach(t => { G.remove(t.m); t.m.geometry.dispose(); t.m.material.map.dispose(); t.m.material.dispose(); t.m = null; t.st = 0 }) }
  return { ve: chiTiet, bat: () => bat, doi(on) { bat = !!on; G.visible = bat; can() } };
}
