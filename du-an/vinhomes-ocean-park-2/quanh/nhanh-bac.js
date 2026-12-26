// Nhánh phía bắc Ocean Park 3 (phân khu Hải Đăng, bên kia sông) và The Fullton Regal trên bản đồ Vin 2, Vin 3 (23/12/2026).
// Mặt bằng chủ đầu tư vẽ nhánh này rút gần lại (chỗ cầu có dấu ngắt), nên phải đặt riêng mới khớp vệ tinh: đại lộ Hưng Đông trùng cầu và đường thật, ranh trùng tường rào.
// VB: phần ảnh nen-ocp3 phía trên (tỉ lệ chiều cao, trùng mép ô nét hàng 16) thuộc nhánh bắc. Khung đơn vị = mét bản đồ Ocean City (gốc góc trên trái).
export const HANG = 16, VB = 16 * 1024 / 39555;
const [a, b, c, d, e, f] = [0.9862191, 0.0347788, -61.8127868, -0.0347679, 0.9863711, 72.8716226], ZB = 1700;
export const doiBac = ([x, z]) => [a * x + b * z + c, d * x + e * z + f];
export const GOC_MET = [[11795601.89, 2389557.71], [11798355.73, 2389557.71], [11798355.83, 2386028.06], [11795602.0, 2386027.95]];   // 4 góc ảnh nen-ocp3 của nhánh bắc, web mercator
// ranh The Fullton Regal (web mercator) và phép đặt ảnh tổng mặt bằng 4096 px: X = a·u + b·v + c, Y = d·u + e·v + f (tính từ GEO trong The-Fullton-Regal/sa-ban.js)
export const FULLTON = { w: 4096, h: 2371, url: '/du-an/The-Fullton-Regal/nen-fullton-nho.jpg?v=1', A: [0.0610293, 0.1687478, 11797571.7927369, 0.1687559, -0.0610322, 2388769.1496893],
  ranh: [[11797670.45, 2389005.02], [11797774.17, 2389274.93], [11797820.34, 2389260.14], [11797821.78, 2389263.05], [11797843.28, 2389256.04], [11797866.99, 2389315.78], [11797869.3, 2389315.33], [11797874.61, 2389325.24], [11797961.65, 2389274.67], [11797969.98, 2389273.95], [11797977.48, 2389278.87], [11797988.66, 2389303.45], [11798006.04, 2389297.17], [11797996.51, 2389268.17], [11797997.42, 2389254.87], [11798006.08, 2389247.16], [11798110.56, 2389187.8], [11798104.3, 2389175.76], [11798106.2, 2389174.69], [11798011.3, 2388795.67], [11798009.27, 2388793.74], [11798005.12, 2388773.3], [11797831.25, 2388782.18], [11797822.06, 2388777.87], [11797814.71, 2388768.12], [11797797.33, 2388774.4], [11797799.0, 2388784.3], [11797794.89, 2388792.46], [11797787.91, 2388796.89], [11797670.53, 2388835.34], [11797666.57, 2388840.21], [11797660.17, 2388887.94]] };
// The Fullton Edition (giai đoạn 1): cắt từ "TMB FULLTION GĐ1+GĐ2.jpg" (Drive SSM), đã xoá đường chỉ và chữ chìm, ngoài ranh trong suốt.
// Phép đặt: khớp phần giai đoạn 2 trên cùng tấm ảnh với tổng mặt bằng Fullton Regal. b: ô nét nào có hình (4 cột × 3 hàng)
export const EDITION = { w: 5728, h: 4843, dir: '/du-an/The-Fullton-Regal/edition/', nx: 4, ny: 3, b: '111011111111', A: [0.05018664, 0.12830783, 11797112.00885351, 0.1282989, -0.05021901, 2388303.75163749],
  ranh: [[11797192.86, 2388437.16], [11797329.25, 2388542.35], [11797447.67, 2388634.69], [11797585.47, 2388743.49], [11797598.06, 2388749.66], [11797612.63, 2388757.37], [11797635.05, 2388763.85], [11797658.06, 2388765.94], [11797676.78, 2388764.16], [11797688.08, 2388771.76], [11797677.54, 2388832.29], [11797677.89, 2388849.72], [11797824.64, 2388792.28], [11797759.75, 2388611.02], [11797848.36, 2388576.34], [11797853.28, 2388549.91], [11797865.63, 2388492.84], [11797789.57, 2388463.89], [11797800.65, 2388427.19], [11797819.7, 2388330.51], [11797806.37, 2388317.7], [11797790.16, 2388304.62], [11797667.46, 2388352.65], [11797625.03, 2388234.72], [11797617.31, 2388219.71], [11797601.82, 2388196.65], [11797584.17, 2388203.55], [11797592.38, 2388228.08], [11797571.85, 2388226.41], [11797551.14, 2388226.65], [11797519.58, 2388222.82], [11797487.68, 2388212.19], [11797463.14, 2388201.46], [11797445.38, 2388192.69], [11797432.85, 2388190.2], [11797421.44, 2388196.51], [11797384.99, 2388227.42], [11797347.35, 2388267.12], [11797290.51, 2388328.66], [11797233.67, 2388390.2], [11797196.19, 2388430.3]] };
// vẽ Edition: ảnh nhẹ hiện ngay, ô nét chỉ nạp khi phóng gần. met: web mercator -> [x, z] của cảnh. Trả ve(điểm ảnh/đơn vị, tâm x, tâm z, nửa rộng, nửa cao)
export function veEdition({ THREE, scene, met, y = .05, o = .4, dv = 1 }) {
  const E = EDITION, [a, b, c, d, e, f] = E.A, P = (u, v) => met(a * u + b * v + c, d * u + e * v + f), G = new THREE.Group(), tai = new THREE.TextureLoader(); scene.add(G);
  const tam = (u0, v0, u1, v1, map, dy, oo) => { const g = new THREE.BufferGeometry(), cs = [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
    g.setAttribute('position', new THREE.Float32BufferAttribute(cs.flatMap(([x, z]) => [x, 0, z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 2, 1, 0, 3, 2]);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.position.y = y + dy; m.renderOrder = o + oo; G.add(m); return m };
  tai.load(E.dir + 'nen-edition.webp?v=1', t => tam(0, 0, E.w, E.h, t, 0, 0));
  const O = []; for (let r = 0; r < E.ny; r++) for (let q = 0; q < E.nx; q++) if (E.b[r * E.nx + q] === '1') { const u = [Math.floor(E.w * q / E.nx), Math.floor(E.h * r / E.ny), Math.floor(E.w * (q + 1) / E.nx), Math.floor(E.h * (r + 1) / E.ny)], k = [P(u[0], u[1]), P(u[2], u[1]), P(u[2], u[3]), P(u[0], u[3])];
    O.push({ r, q, u, x0: Math.min(...k.map(p => p[0])), x1: Math.max(...k.map(p => p[0])), z0: Math.min(...k.map(p => p[1])), z1: Math.max(...k.map(p => p[1])), st: 0, m: null }) }
  const nen = 2048 / Math.hypot(P(E.w, 0)[0] - P(0, 0)[0], P(E.w, 0)[1] - P(0, 0)[1]);   // điểm ảnh/đơn vị của ảnh nhẹ
  return { G, ve(ppm, x, z, hw, hh) { const gan = ppm > nen * 1.1; for (const t of O) { const xem = gan && t.x1 > x - hw && t.x0 < x + hw && t.z1 > z - hh && t.z0 < z + hh; if (t.m) t.m.visible = xem;
    if (xem && !t.st) { t.st = 1; tai.load(`${E.dir}${t.r}_${t.q}.webp?v=1`, m => { t.m = tam(...t.u, m, .004, .02); t.st = 2 }, undefined, () => { t.st = 0 }) } } } };
}
<<<<<<< HEAD
// đoạn đường nối cầu đại lộ Hưng Đông giữa hai phần đặt riêng (tools/noi_cau_fullton.py), minh hoạ. goc: 4 góc ảnh, web mercator
export const CAU = { url: '/du-an/vinhomes-ocean-park-2/quanh/cau-hung-dong.webp?v=1', goc: [[11797498.08, 2388134.2], [11797585.04, 2388134.2], [11797585.04, 2387956.14], [11797498.08, 2387956.14]] };
export function veCau({ THREE, scene, met, y = .05, o = .3, mau = 0xf4f4f2, xong = () => {} }) {
  new THREE.TextureLoader().load(CAU.url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(CAU.goc.map(p => met(...p)).flatMap(([x, z]) => [x, 0, z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 2, 1, 0, 3, 2]);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, color: mau, toneMapped: false, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.position.y = y; m.renderOrder = o; scene.add(m); xong() });
}
=======
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
// dữ liệu lots-ocean-city.json: bỏ các lô Hải Đăng cũ ở nhánh bắc (1.582 lô), nay là The Fullton Edition và The Fullton Regal
export function sapNhanhBac(data) {
  data.lots = data.lots.filter(L => L[3] !== 'HĐ' || L[2][0][1] > ZB);
  if (data.meta.zones) data.meta.zones = data.meta.zones.filter(r => r[0] !== 'Hải Đăng');
}
