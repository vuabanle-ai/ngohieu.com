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
const MEP = new Set(["HĐ4-202", "HĐ5-203", "HĐ5-205", "HĐ4-161", "ĐLHĐ-130", "ĐLHĐ-132"]);   // lô cũ nằm vắt qua ranh Fullton, bỏ luôn
const trong = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c };
// dữ liệu lots-ocean-city.json: dời lô, nhãn Hải Đăng về đúng chỗ, bỏ lô Hải Đăng cũ nay là The Fullton Regal. met2: web mercator -> mét bản đồ
export function sapNhanhBac(data, met2) {
  const F = FULLTON.ranh.map(q => met2(...q));
  data.lots = data.lots.filter(L => { if (L[3] !== 'HĐ' || L[2][0][1] > ZB) return true; L[2] = L[2].map(doiBac);
    const x = L[2].reduce((s, p) => s + p[0], 0) / L[2].length, z = L[2].reduce((s, p) => s + p[1], 0) / L[2].length; return !MEP.has(L[0]) && !trong(x, z, F) });
  const H = data.lots.filter(L => L[3] === 'HĐ' && L[2][0][1] < ZB), n = H.length || 1;
  for (const r of data.meta.zones || []) if (r[0] === 'Hải Đăng') { r[1] = H.reduce((s, L) => s + L[2][0][0], 0) / n; r[2] = H.reduce((s, L) => s + L[2][0][1], 0) / n }
}
