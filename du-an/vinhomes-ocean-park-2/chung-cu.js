// Dùng chung cho sa bàn Ocean Park 2 và Ocean Park 3 (vin3: dự án ở Vin 3 đứng trước). Thêm Masteri Era Landmark, The CityOn (Ocean Park 3).
// Các tòa chung cư trên sa bàn Ocean Park 2: The Parkland (ốp phối cảnh chủ đầu tư đúng khu đất), Masteri Trinity Square, Masteri Grand Coast, Lumière SpringBay, Lumière Ocean Crest.
// Viền tòa: quanh/toan-khu-3d.json (python3 tools/ocp2_toan_khu_3d.py). Bấm tòa hoặc tên dự án hiện thẻ tên, nút mở sa bàn dự án.
import { FULLTON, EDITION, veEdition, veCau } from './quanh/nhanh-bac.js?v=3';
const RR = 20037508.342789244, N15 = 256 * 2 ** 15;
export async function chungCu({ THREE, scene, W, H, GEO, canvas, camera, addLabel, flyTo, track, vin3 }) {
  const [C, P] = await Promise.all(['/du-an/vinhomes-ocean-park-2/quanh/toan-khu-3d.json?v=5', '/du-an/The-Parkland/hinh-3d.json?v=1'].map(u => fetch(u).then(r => r.json())));
  const S = GEO.A[0][0], tu = (mx, my) => [((mx + RR) / 2 / RR * N15 - GEO.X0 * 256 - GEO.b[0]) / S - W / 2, ((RR - my) / 2 / RR * N15 - GEO.Y0 * 256 - GEO.b[1]) / S - H / 2];
  const doi = q => { const K = 1 / Math.cos(q.lat * Math.PI / 180); return ([x, z]) => tu(q.tam[0] + x * K, q.tam[1] - z * K) }, vC = doi(C), vP = doi(P);
  const hinh = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
  // phối cảnh The Parkland
  { const N = P.nen, [a, b, c, d, e, f] = N.m, det = a * e - b * d, cat = N.cat || P.ranh, g = new THREE.ShapeGeometry(new THREE.Shape(cat.map(([x, z]) => new THREE.Vector2(x, z)))), p = g.attributes.position, uv = [], ps = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i); uv.push((e * (x - c) - b * (z - f)) / det / N.w, 1 - (-d * (x - c) + a * (z - f)) / det / N.h); const [X, Z] = vP([x, z]); ps.push(X, 0, Z) }
    g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const t = new THREE.TextureLoader().load('/du-an/The-Parkland/' + N.anh); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: true, depthWrite: false })); m.position.y = .06; m.renderOrder = .5; scene.add(m);
    const v = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(P.ranh.map(q => { const [x, z] = vP(q); return new THREE.Vector3(x, .3, z) })), new THREE.LineBasicMaterial({ color: 0xe31b23 })); v.renderOrder = 3; scene.add(v) }
  // phối cảnh tổng mặt bằng các dự án chung cư khác (quanh/phoi-canh-cc.json, tools/phoi_canh_cc.py), cắt theo ranh dự án; anh Hiếu yêu cầu 02/01/2027
  fetch('/du-an/vinhomes-ocean-park-2/quanh/phoi-canh-cc.json?v=6').then(x => x.json()).then(PC => { for (const l of PC.lop) { if (/Parkland|Fullton/.test(l.ten)) continue;
    const [a, b, c, d, e, f] = l.A, det = a * e - b * d, uv = ([X, Y]) => { const u = (e * (X - c) - b * (Y - f)) / det, v = (-d * (X - c) + a * (Y - f)) / det; return [u / l.w, 1 - v / l.h] };
    const xz = l.cat.map(q => tu(...q)), tg = THREE.ShapeUtils.triangulateShape(xz.map(([x, z]) => new THREE.Vector2(x, z)), []), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(xz.flatMap(([x, z]) => [x, 0, z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(l.cat.flatMap(uv), 2)); g.setIndex(tg.flat());
    const t = new THREE.TextureLoader().load(l.url + '?v=2'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: true, depthWrite: false, alphaTest: .02 })); m.position.y = .07; m.renderOrder = .4; scene.add(m) } }).catch(e => console.warn('phối cảnh chung cư', e));
  // The Fullton Regal (CapitaLand, thấp tầng): tổng mặt bằng chủ đầu tư ốp đúng khu đất
  const FR = FULLTON.ranh.map(q => tu(...q)), FT = { da: 'The Fullton Regal', n: 0, kt: { ghi: '348 căn nhà phố, biệt thự của CapitaLand trong Ocean Park 3.', d3: 'The-Fullton-Regal/' } };
  { const [a, b, c, d, e, f] = FULLTON.A, det = a * e - b * d, g = new THREE.ShapeGeometry(hinh(FULLTON.ranh.map(([x, y]) => [x - c, -(y - f)]))), p = g.attributes.position, uv = [], ps = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); uv.push((e * x - b * y) / det / FULLTON.w, 1 - (-d * x + a * y) / det / FULLTON.h); const [X, Z] = tu(x + c, y + f); ps.push(X, 0, Z) }
    g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const t = new THREE.TextureLoader().load(FULLTON.url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: true, depthWrite: false })); m.position.y = .06; m.renderOrder = .5; scene.add(m) }
  // The Fullton Edition (giai đoạn 1)
  const ER = EDITION.ranh.map(q => tu(...q)), ET = { da: 'The Fullton Edition', n: 0, kt: { ghi: 'Giai đoạn 1 của The Fullton, chủ đầu tư CapitaLand, liền kề The Fullton Regal.', d3: 'The-Fullton-Regal/' } };
  const VE = veEdition({ THREE, scene, met: tu }); veCau({ THREE, scene, met: tu, mau: 0xffffff });
  // tòa: bóng đổ, mái, viền
  const T = Object.entries(C.toa).map(([k, t]) => { const p = t.vien.map(vC), xs = p.map(q => q[0]), zs = p.map(q => q[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2;
    const tam = (dx, dz, mau, op, y, o) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(hinh(p.map(([a, b]) => [a + dx, b + dz]))), new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = o; scene.add(m); return m };
    tam(7, 9, 0x10141a, .35, .1, 2); const mai = tam(0, 0, k.startsWith('The Parkland') ? 0xc9925a : 0x7d6a5c, .96, .2, 2.1);
    const v = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(p.map(([a, b]) => new THREE.Vector3(a, .35, b))), new THREE.LineBasicMaterial({ color: 0xffffff })); v.renderOrder = 2.2; scene.add(v);
    const da = k.split('·')[0], r = { k, da, ten: k.split('·')[1], p, x, z, n: t.n, mai, kt: C.kt[k] || {} };
    const e = addLabel('toa', r.ten.replace(/^Tòa | \d$/g, ''), x, 1, z, 0, 1100); e.onclick = () => the(r); return r });
  const DA = {}; for (const t of T) (DA[t.da] ||= []).push(t);
  const the = r => { let e = document.getElementById('toaThe'); if (!e) { e = document.createElement('div'); e.id = 'toaThe'; e.setAttribute('role', 'dialog'); canvas.parentElement.append(e) } 
    e.innerHTML = `<div><b>${r.da}</b><button type="button" aria-label="Đóng">×</button></div><p>${r.ten ? r.ten.replace(/ \d$/, '') + ', ' + r.n + ' tầng. ' : ''}${r.kt.ghi || ''}</p>${r.kt.d3 ? `<a href="/du-an/${r.kt.d3}">Mở sa bàn dự án này</a>` : ''}`; e.hidden = false; e.querySelector('button').onclick = () => { e.hidden = true }; track && track('xem_chung_cu', { du_an: r.da }) };
  const hop = R => { const x = R.map(q => q[0]), z = R.map(q => q[1]), X = [Math.min(...x), Math.max(...x)], Z = [Math.min(...z), Math.max(...z)]; flyTo((X[0] + X[1]) / 2, (Z[0] + Z[1]) / 2, Math.max(Z[1] - Z[0] + 160, (X[1] - X[0] + 160) / camera.aspect) * 1.25) };
  const fx = FR.map(q => q[0]), fz = FR.map(q => q[1]), F0 = [(Math.min(...fx) + Math.max(...fx)) / 2, (Math.min(...fz) + Math.max(...fz)) / 2];
  const xem = da => { if (da === ET.da) { hop(ER); the(ET); return } if (da === FT.da) { flyTo(...F0, Math.max(Math.max(...fz) - Math.min(...fz) + 160, (Math.max(...fx) - Math.min(...fx) + 160) / camera.aspect) * 1.25); the(FT); return } const L = DA[da], x0 = Math.min(...L.map(t => t.x)), x1 = Math.max(...L.map(t => t.x)), z0 = Math.min(...L.map(t => t.z)), z1 = Math.max(...L.map(t => t.z)); flyTo((x0 + x1) / 2, (z0 + z1) / 2, Math.max(z1 - z0 + 260, (x1 - x0 + 260) / camera.aspect) * 1.25); the({ da, kt: { ...L[0].kt }, n: 0 }) };
  for (const [da, L] of Object.entries(DA)) { const e = addLabel('zone cc' + (da === 'The Parkland' ? ' pk' : ''), da + ' · ' + L.length + ' tòa', L.reduce((s, t) => s + t.x, 0) / L.length, 1, Math.min(...L.map(t => t.z)) - 40, 500, 7500); e.onclick = () => xem(da) }
  { const e = addLabel('zone cc', 'The Fullton Regal · 348 căn', F0[0], 1, F0[1] + 130, 500, 14000); e.onclick = () => xem(FT.da) }
  { const e = addLabel('zone cc', 'The Fullton Edition · giai đoạn 1', ER.reduce((s, q) => s + q[0], 0) / ER.length, 1, ER.reduce((s, q) => s + q[1], 0) / ER.length, 500, 7500); e.onclick = () => xem(ET.da) }
  const trong = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c };
  const O3 = ['The CityOn', 'Masteri Era Landmark'], ds = Object.keys(DA).filter(d => !O3.includes(d)); return { ds: vin3 ? [FT.da, ET.da, ...O3, ...ds] : [...ds, ...O3, FT.da, ET.da], xem, veNet: VE.ve, bam(x, z) { const t = T.find(t => trong(x, z, t.p)); if (t) { the(t); return true } if (trong(x, z, FR)) { the(FT); return true } if (trong(x, z, ER)) { the(ET); return true } return false } };
}
