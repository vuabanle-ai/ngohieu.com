// Phần khối mà bộ dựng chung không có, làm theo ảnh chụp thực tế: diềm mái, bốn mái tam giác, cây sân thượng, hàng cột và diềm sảnh mặt tây (đường Nguyễn Văn Huyên). Kích thước: H.dinh (tools/hanoi_signature.py).
export const taoDinh = H => ({ THREE, scene }) => { const D = H.dinh, T = H.toa.HS;
  const mau = c => new THREE.MeshLambertMaterial({ color: c }), DA = mau(0xe6e1d8), TRANG = mau(0xf0ece5), MAI = mau(0xcfc7bb), CAY = mau(0x5f7f45), CAY2 = mau(0x7a9a55);
  const tim = f => { let m = null; scene.traverse(x => { if (!m && x.isMesh && x.userData.toa === 'HS' && x.userData.f === f && !x.userData.ma) m = x }); return m }, dinh = tim(32), de = tim(4);
  const tren = new THREE.Group(), sanh = new THREE.Group(); scene.add(tren, sanh);
  const hinh = (p, lo) => { const s = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z))); if (lo) s.holes.push(new THREE.Path(lo.map(([x, z]) => new THREE.Vector2(x, -z)))); return s };
  const phien = (p, lo, y, h, m, g) => { const k = new THREE.Mesh(new THREE.ExtrudeGeometry(hinh(p, lo), { depth: h, bevelEnabled: false }), m); k.rotation.x = -Math.PI / 2; k.position.y = y; g.add(k) };
  const hop = (w, h, d, x, y, z, m, g) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y + h / 2, z); g.add(k) };
  phien(D.gon, D.gt, D.y - .15, .75, TRANG, tren);
  // mái tam giác: tim mái chạy từ mặt ngoài vào tới giếng trời
  const cao = 3.3, a = D.arm + 1.3;
  for (const [q, L] of [[0, D.z], [1, D.x], [2, D.z], [3, D.x]]) {
    const g = new THREE.Group(); g.rotation.y = q * Math.PI / 2; g.position.y = D.y + .6; tren.add(g); const dai = L + 1.2 - 9.95;
    const tg = (w, h) => new THREE.Shape([new THREE.Vector2(-w, 0), new THREE.Vector2(w, 0), new THREE.Vector2(0, h)]);
    const than = new THREE.Mesh(new THREE.ExtrudeGeometry(tg(a - .5, cao - .3), { depth: dai - .5, bevelEnabled: false }), DA); than.position.z = 9.95; g.add(than);
    const goc = Math.atan2(cao, a), l = Math.hypot(cao, a);
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(l + .3, .45, dai), [TRANG, TRANG, MAI, TRANG, TRANG, TRANG]); m.position.set(s * a / 2, cao / 2 + .1, 9.95 + dai / 2); m.rotation.z = -s * goc; g.add(m) } }
  // cây quanh sân thượng tầng 31 (bốn góc)
  const cg = new THREE.IcosahedronGeometry(1, 1); let k = 7; const ng = () => (k = k * 16807 % 2147483647) / 2147483647;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 12; i++) { const t = ng(), c = new THREE.Mesh(cg, ng() > .5 ? CAY : CAY2), r = .55 + ng() * .55;
    i % 2 ? c.position.set(sx * (D.arm + 1 + t * (D.x - D.arm - 1.8)), D.ys + r * .7, sz * (D.z - 1)) : c.position.set(sx * (D.x - 1), D.ys + r * .7, sz * (D.arm + 1 + t * (D.z - D.arm - 1.8))); c.scale.set(r, r * 1.15, r); tren.add(c) }
  // sảnh: 4 cột tròn, trụ hai bên, diềm, bậc thềm
  const x = -D.x - 1.3, w = D.arm;
  for (const z of [-w + .9, -w / 3, w / 3, w - .9]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.68, .78, 11.6, 20), TRANG); c.position.set(x, 6.7, z); sanh.add(c); hop(2, .9, 2, x, 0, z, DA, sanh); hop(2, .7, 2, x, 12.4, z, TRANG, sanh) }
  hop(2.8, 2.2, 2 * w + 1.6, -D.x - 1.3, 13.1, 0, DA, sanh); hop(3.4, .5, 2 * w + 2.4, -D.x - 1.5, 15.3, 0, TRANG, sanh); hop(3.6, .35, 2 * w + 2, -D.x - 1.8, 0, 0, DA, sanh);
  // ảnh mặt đứng sáng như ảnh chụp, tòa đang chọn không ngả vàng; tầng đỉnh luôn giữ ảnh vòm cửa
  const goc = dinh.material[1], sua = new Set(), sang = m => { if (sua.has(m) || !m.map) return; sua.add(m); m.color.set(0xffffff); m.emissive.set(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = .42; m.needsUpdate = true };
  // căn trên bảng hàng: phủ màu trong lên ảnh mặt đứng để vẫn thấy cửa sổ, ban công. uv = hình chiếu lên viền tầng (cùng cách tính với uvLien của sa-ban-cc.js)
  const can = [], than = tim(20), anh = than.material[1].map, caoT = D.y; scene.traverse(x => { if (x.isMesh && x.userData.toa === 'HS' && x.userData.ma) can.push(x) });
  const vien = T.vienT.map(v => { const p = v.p, d = [0]; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; d.push(d[i] + Math.hypot(b[0] - a[0], b[1] - a[1])) }); return { t: v.t, p, d } });
  const kc = (x, z, a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .05) return [1e9, 0]; const u = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l, h = Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l; return [h + Math.max(0, -u, u - l), u] };
  for (const m of can) { const V = vien.find(v => v.t.includes(m.userData.f)), g = m.geometry, A = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; if (!V) continue;
    for (let i = 0; i < A.count; i += 3) { if (Math.abs(N.getY(i)) > .5) continue; const q = [0, 1, 2].map(k => [A.getX(i + k), A.getZ(i + k)]), tx = q.reduce((s, v) => s + v[0], 0) / 3, tz = q.reduce((s, v) => s + v[1], 0) / 3; let e = 0, tot = 1e9;
      V.p.forEach((a, k) => { const b = V.p[(k + 1) % V.p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, vg = Math.abs(((b[0] - a[0]) * N.getX(i) + (b[1] - a[1]) * N.getZ(i)) / l); const c = kc(tx, tz, a, b)[0] + vg * 50; if (c < tot) { tot = c; e = k } });
      for (let k = 0; k < 3; k++) U.setXY(i + k, (V.d[e] + kc(...q[k], V.p[e], V.p[(e + 1) % V.p.length])[1]) / H.rongMt, (m.position.y + A.getY(i + k)) / caoT) } U.needsUpdate = true }
  const phu = new Map(), trong = m => { if (!phu.has(m)) { const c = m.color.clone().lerp(new THREE.Color(0xffffff), .12), k = new THREE.MeshLambertMaterial({ map: anh, color: c, emissive: c, emissiveMap: anh, emissiveIntensity: .75 }); phu.set(m, k); phu.set(k, k) } return phu.get(m) };
  return { ve() { tren.visible = dinh.visible; sanh.visible = de.visible; if (dinh.material[1] !== goc) dinh.material = [dinh.material[0], goc]; sang(goc); sang(than.material[1]);
    for (const m of can) { const v = m.material[1]; if (m.visible && v && v.map !== anh) m.material = [m.material[0], trong(v)] } } };
};
