// ===== Nhà 3D có mặt tiền cho sa bàn Ocean Park 2, 3 (nút "Xem 3D") =====
// Làm theo cách sa bàn King Park: mỗi lô dựng thành một căn nhà đúng hình lô chủ đầu tư, mặt tiền (cạnh ngắn ra đường) ốp ảnh mặt đứng,
// cạnh quay lưng vào lô khác không ốp, mái lùi vào ở mặt tiền, mặt mái trên cùng tô màu theo bảng hàng (còn / check / đã bán / đang chọn).
// Bề ngang mặt tiền = bề ngang lô CĐT (4 m, 4,5 m, 5 m … như tờ trình quy hoạch 1/500), số tầng theo loại nhà (liền kề, shophouse 4–5 tầng nổi).
// Kiến trúc từng phân khu theo ARCHZ của sa-ban.js; mặt đứng vẽ minh họa theo phong cách, CHƯA phải mặt đứng CĐT từng mẫu nhà.
// Dùng: const N = taoNha({ THREE, lots, X, Z, W, H, kieu: zone => 'Pháp' }); scene.add(N.mesh); N.to(i, màu THREE.Color | null); N.lo(faceA) -> chỉ số lô
export function taoNha({ THREE, lots, X, Z, W, H, kieu, tang = () => 0 }) {
  const W2 = W / 2, H2 = H / 2;
  // ---------- atlas mặt đứng ----------
  const CW = 160, CH = 640, COLS = 20, ROWS = 2, AW = CW * COLS, AH = CH * ROWS;
  const cn = document.createElement('canvas'); cn.width = AW; cn.height = AH; const g = cn.getContext('2d');
  const ST = {   // tường, gờ/diềm, kính, cửa chớp, mái, kiểu cửa sổ, kiểu mái
    ph: { wall: '#f3ecdf', trim: '#fffdf8', line: '#d9cdb8', glass: '#4f6272', shut: null, roof: 'slate', win: 'vom', rail: '#26292d', maiH: 3.2 },
    tc: { wall: '#efe6d6', trim: '#fbf7ef', line: '#d3c5ae', glass: '#50606d', shut: null, roof: 'slate', win: 'chu', rail: '#2f2f31', maiH: 3 },
    dd: { wall: '#e9c76f', trim: '#fbf3dc', line: '#c9a552', glass: '#3e4a44', shut: '#3f7a57', roof: 'ngoi', win: 'chu', rail: '#2b2b2b', maiH: 2.6 },
    hd: { wall: '#eef0f1', trim: '#ffffff', line: '#c9ced3', glass: '#2d3a45', shut: null, roof: 'bang', win: 'kinh', rail: '#5c646c', maiH: .8 },
    hl: { wall: '#f8f8f6', trim: '#ffffff', line: '#d7dde2', glass: '#2f5f8c', shut: '#2d6ea8', roof: 'ngoi', win: 'vom', rail: '#2d6ea8', maiH: 2.4 },
    hla: { wall: '#a9573f', trim: '#f4efe6', line: '#8a4331', glass: '#3c4852', shut: null, roof: 'slate', win: 'chu', rail: '#2a2a2a', maiH: 4.2 },
    fl: { wall: '#f2cdb4', trim: '#fffaf3', line: '#dcb296', glass: '#4b6b7c', shut: '#e9f1ee', roof: 'ngoi', win: 'chu', rail: '#ffffff', maiH: 2.4 }
  };
  const KEYS = Object.keys(ST);   // mỗi kiểu 5 ô: liền kề A, liền kề B, shophouse, biệt thự, tường hồi
  const cell = (k, j) => { const i = KEYS.indexOf(k) * 5 + j; return [i % COLS, Math.floor(i / COLS)] };
  const MAI = { slate: 35, ngoi: 36, bang: 37 }, TRANG = 38;   // ô mái + ô trắng (mặt mái tô màu)
  const cellOf = i => [i % COLS, Math.floor(i / COLS)];
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h) };
  function cuaSo(x, y, w, h, s, vom) {
    rect(x - 4, y - 4, w + 8, h + 8, s.trim);
    g.fillStyle = s.glass; g.beginPath();
    if (vom) { g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h) } else g.rect(x, y, w, h);
    g.fill(); rect(x + 3, y + 3, w * .3, h - 6, 'rgba(255,255,255,.16)'); rect(x + w / 2 - 1.5, y, 3, h, s.trim);
    if (s.shut) { rect(x - 4 - w * .32, y, w * .3, h, s.shut); rect(x + w + 4, y, w * .3, h, s.shut) }
  }
  const lanCan = (x, y, w, s) => { rect(x - 3, y + 20, w + 6, 5, s.trim); g.fillStyle = s.rail; for (let q = x; q <= x + w; q += 7) g.fillRect(q, y, 2, 20); g.fillRect(x - 2, y, w + 4, 3) };
  // mặt đứng: ô (c, r), số tầng, tầng trệt shop, biến thể
  function matDung(k, j, tang, shop, bien) {
    const s = ST[k], [c, r] = cell(k, j), x0 = c * CW, y0 = r * CH; g.save(); g.translate(x0, y0);
    rect(0, 0, CW, CH, s.wall);
    if (k === 'hla') { g.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < CH; y += 8) g.fillRect(0, y, CW, 1.5) }   // gạch
    rect(0, 0, 7, CH, s.line); rect(CW - 7, 0, 7, CH, s.line);   // gờ trụ hai bên
    rect(0, 0, CW, 16, s.trim); rect(0, 16, CW, 3, s.line);      // diềm mái
    const gh = CH * (shop ? .2 : .16), fh = (CH - gh - 20) / (tang - 1);
    for (let t = 0; t < tang - 1; t++) {
      const y = 20 + t * fh, ww = s.win === 'kinh' ? CW - 44 : bien ? 46 : 34, nw = s.win === 'kinh' || bien ? 1 : 2;
      for (let q = 0; q < nw; q++) { const x = nw === 1 ? (CW - ww) / 2 : 26 + q * (CW - 52 - ww); cuaSo(x, y + fh * .16, ww, fh * .62, s, s.win === 'vom' && (t === 0 || bien)) }
      if (s.win === 'kinh') { rect(18, y + fh * .82, CW - 36, 5, s.trim); if (t % 2 === 0) { rect(CW - 30, y, 14, fh, '#b48756'); for (let q = CW - 29; q < CW - 17; q += 5) rect(q, y, 2, fh, '#7d5733') } }
      else if (t < tang - 2 || bien) lanCan(20, y + fh * .58, CW - 40, s);
      rect(0, y + fh - 4, CW, 4, s.line);
    }
    const y1 = CH - gh; rect(0, y1 - 8, CW, 8, s.trim);
    if (shop) { rect(0, y1, CW, gh, k === 'hd' ? '#3b3e42' : s.line); rect(12, y1 + gh * .14, CW - 24, gh * .8, s.glass); rect(12, y1 + gh * .14, CW - 24, 6, s.trim) }
    else { cuaSo(CW * .14, y1 + gh * .2, CW * .3, gh * .72, s, false); rect(CW * .56, y1 + gh * .16, CW * .3, gh * .84, k === 'hd' ? '#6b4f36' : s.shut || '#7a5a3c') }
    g.restore();
  }
  function tuongHoi(k) { const s = ST[k], [c, r] = cell(k, 4); g.save(); g.translate(c * CW, r * CH); rect(0, 0, CW, CH, s.wall);
    if (k === 'hla') { g.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < CH; y += 8) g.fillRect(0, y, CW, 1.5) }
    rect(0, 0, CW, 14, s.trim); for (let y = 130; y < CH - 60; y += 150) rect(0, y, CW, 4, s.line); g.restore() }
  function mai(i, kieu) { const [c, r] = cellOf(i); g.save(); g.translate(c * CW, r * CH);
    if (kieu === 'slate') { rect(0, 0, CW, CH, '#4b5159'); g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < CH; y += 22) g.fillRect(0, y, CW, 3) }
    else if (kieu === 'ngoi') { rect(0, 0, CW, CH, '#b8553a'); g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < CH; y += 18) g.fillRect(0, y, CW, 3); g.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 0; x < CW; x += 14) g.fillRect(x, 0, 2, CH) }
    else { rect(0, 0, CW, CH, '#d9dcdf'); rect(0, 0, CW, 18, '#f4f5f6') }
    g.restore() }
  for (const k of KEYS) { matDung(k, 0, 5, false, 0); matDung(k, 1, 5, false, 1); matDung(k, 2, 5, true, 0); matDung(k, 3, 3, false, 1); tuongHoi(k) }
  mai(MAI.slate, 'slate'); mai(MAI.ngoi, 'ngoi'); mai(MAI.bang, 'bang'); { const [c, r] = cellOf(TRANG); rect(c * CW, r * CH, CW, CH, '#ffffff') }
  const tex = new THREE.CanvasTexture(cn); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const uvC = ([c, r], a, v) => [(c * CW + 2 + a * (CW - 4)) / AW, 1 - (r * CH + (1 - v) * (CH - 2) + 1) / AH];

  // ---------- hình lô ----------
  const MAP = { 'Pháp': 'ph', 'Pháp cổ điển (Paris)': 'ph', 'Đông Dương': 'dd', 'Hiện đại': 'hd', 'Hy Lạp': 'hl', 'Hy Lạp – Địa Trung Hải': 'hl', 'Hà Lan': 'hla', 'Florida (Mỹ)': 'fl' };
  const truc = P => { let mx = 0, mz = 0; P.forEach(([x, z]) => { mx += x; mz += z }); mx /= P.length; mz /= P.length;
    let a = 0, b = 0, c = 0; P.forEach(([x, z]) => { const dx = x - mx, dz = z - mz; a += dx * dx; b += dx * dz; c += dz * dz });
    const th = .5 * Math.atan2(2 * b, a - c), ux = Math.cos(th), uz = Math.sin(th); let lo = 1e9, hi = -1e9, wl = 1e9, wh = -1e9;
    P.forEach(([x, z]) => { const p = (x - mx) * ux + (z - mz) * uz, q = -(x - mx) * uz + (z - mz) * ux; lo = Math.min(lo, p); hi = Math.max(hi, p); wl = Math.min(wl, q); wh = Math.max(wh, q) });
    return hi - lo >= wh - wl ? { ux, uz, len: hi - lo, wid: wh - wl, mx, mz } : { ux: -uz, uz: ux, len: wh - wl, wid: hi - lo, mx, mz } };
  const dtich = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1] } return s / 2 };
  // cạnh quay lưng vào lô khác: điểm ngay ngoài cạnh nằm trong lô khác → không ốp mặt tiền
  const GS = 40, GRID = new Map();
  lots.forEach((L, i) => { const a = truc(L.poly), k = Math.floor(a.mx / GS) + ',' + Math.floor(a.mz / GS); if (!GRID.has(k)) GRID.set(k, []); GRID.get(k).push(i) });
  const trong = (x, z, p) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) o = !o } return o };
  const lung = (self, x, z) => { const gx = Math.floor(x / GS), gz = Math.floor(z / GS);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const k of GRID.get((gx + i) + ',' + (gz + j)) || []) if (k !== self && trong(x, z, lots[k].poly)) return true; return false };
  function lui(P, D) {   // lùi từng cạnh vào trong D[i] mét (đa giác gần lồi), hỏng thì co quanh tâm
    const n = P.length; let cx = 0, cz = 0; P.forEach(p => { cx += p[0]; cz += p[1] }); cx /= n; cz /= n;
    const Ls = P.map((p, i) => { const q = P[(i + 1) % n]; let dx = q[0] - p[0], dz = q[1] - p[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      let nx = -dz, nz = dx; if ((cx - p[0]) * nx + (cz - p[1]) * nz < 0) { nx = -nx; nz = -nz } return { x: p[0] + nx * D[i], z: p[1] + nz * D[i], dx, dz } });
    const o = Ls.map((B, i) => { const A = Ls[(i + n - 1) % n], den = A.dx * B.dz - A.dz * B.dx; if (Math.abs(den) < 1e-3) return [B.x, B.z];
      const t = ((B.x - A.x) * B.dz - (B.z - A.z) * B.dx) / den; return [A.x + A.dx * t, A.z + A.dz * t] });
    const ok = o.every(([x, z]) => Math.hypot(x - cx, z - cz) < 80) && Math.abs(dtich(o)) > 3 && Math.sign(dtich(o)) === Math.sign(dtich(P));
    return ok ? o : P.map(([x, z]) => [cx + (x - cx) * .8, cz + (z - cz) * .8]) }

  // ---------- dựng ----------
  const pos = [], uv = [], col = [], idx = [], loV = [], top = [];
  const sun = [-.45, .72, .53], sl = Math.hypot(...sun); sun.forEach((v, i) => sun[i] = v / sl);
  const sang = n => .62 + .38 * Math.max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]);
  function tu(a, b, c, d, n, q, i) {   // tứ giác a b c d (đáy trái, đáy phải, đỉnh phải, đỉnh trái)
    const s = sang(n), v0 = pos.length / 3; for (const [p, t] of [[a, q[0]], [b, q[1]], [c, q[2]], [d, q[3]]]) { pos.push(...p); uv.push(...t); col.push(s, s, s); loV.push(i) }
    idx.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3) }
  const TANG = { Y: [4, 3.6], S: [5, 3.5], P: [3, 3.5], K: [3, 3.6], T: [3, 3.5] };
  lots.forEach((L, i) => {
    const k = MAP[kieu(L.zone)] || 'tc', s = ST[k];
    let P = L.poly.map(([x, z]) => [X(x), Z(z)]); if (P.length < 3) { top.push(null); return }
    const A = truc(P), dai = [A.ux, A.uz];
    // co nhẹ theo chiều sâu cho khỏi dính vỉa hè, giữ liền mạch theo dãy
    P = P.map(([x, z]) => { const px = x - A.mx, pz = z - A.mz, d = px * dai[0] + pz * dai[1], w = -px * dai[1] + pz * dai[0]; return [A.mx + dai[0] * d * .94 - dai[1] * w * .995, A.mz + dai[1] * d * .94 + dai[0] * w * .995] });
    const n = P.length, [nt0, ht] = TANG[L.t] || TANG.Y, nt = Math.min(7, Math.max(2, tang(L.code) || nt0)), hb = nt * ht, mh = s.maiH, h = hb + mh, vb = 1;
    const laTruoc = (p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1; return Math.abs((dx * dai[0] + dz * dai[1]) / l) < .5 };
    const j = L.t === 'S' ? 2 : (L.t === 'Y' ? ((parseInt(L.code.split('-')[1]) >> 1) % 3 === 2 ? 1 : 0) : 3);
    const D = P.map((p, e) => laTruoc(p, P[(e + 1) % n]) ? (s.roof === 'bang' ? .5 : Math.min(1.3, A.len * .1)) : (L.t === 'Y' || L.t === 'S' ? 0 : Math.min(1.1, A.wid * .12)));
    const T = lui(P, D), ham = [], maiC = cellOf(MAI[s.roof]);
    let cx = 0, cz = 0; P.forEach(p => { cx += p[0]; cz += p[1] }); cx /= n; cz /= n;
    for (let e = 0; e < n; e++) {
      const p = P[e], q = P[(e + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz); if (len < .2) continue;
      let nx = dz / len, nz = -dx / len; if (((p[0] + q[0]) / 2 - cx) * nx + ((p[1] + q[1]) / 2 - cz) * nz < 0) { nx = -nx; nz = -nz }
      const fl = dx * nz - dz * nx < 0 ? 1 : 0, truoc = laTruoc(p, q), mx = (p[0] + q[0]) / 2 + nx * 1.6 + W2, mz = (p[1] + q[1]) / 2 + nz * 1.6 + H2;
      const anh = truoc && !lung(i, mx, mz), c = anh ? cell(k, j) : cell(k, 4), rep = anh ? 1 : Math.max(1, Math.round(len / 7));
      for (let r = 0; r < rep; r++) { const a0 = r / rep, a1 = (r + 1) / rep, x0 = p[0] + dx * a0, z0 = p[1] + dz * a0, x1 = p[0] + dx * a1, z1 = p[1] + dz * a1, u0 = anh ? fl : 0, u1 = anh ? 1 - fl : 1;
        tu([x0, 0, z0], [x1, 0, z1], [x1, hb, z1], [x0, hb, z0], [nx, 0, nz], [uvC(c, u0, 0), uvC(c, u1, 0), uvC(c, u1, vb), uvC(c, u0, vb)], i) }
      // mái: mặt nghiêng từ mép tường lên viền mái lùi
      const t0 = T[e], t1 = T[(e + 1) % n], lu = Math.hypot((t0[0] + t1[0]) / 2 - (p[0] + q[0]) / 2, (t0[1] + t1[1]) / 2 - (p[1] + q[1]) / 2), ny = lu > .05 ? lu / mh : 0, nl = Math.hypot(nx, ny, nz);
      const ru = Math.max(1, len / 5);
      tu([p[0], hb, p[1]], [q[0], hb, q[1]], [t1[0], h, t1[1]], [t0[0], h, t0[1]], [nx / nl, ny / nl, nz / nl], [uvC(maiC, 0, 0), uvC(maiC, Math.min(1, ru / 4), 0), uvC(maiC, Math.min(1, ru / 4), 1), uvC(maiC, 0, 1)], i);
    }
    // mặt mái trên cùng: tô màu theo bảng hàng
    const tr = THREE.ShapeUtils.triangulateShape(T.map(p => new THREE.Vector2(p[0], p[1])), []), v0 = pos.length / 3, w = uvC(cellOf(TRANG), .5, .5);
    T.forEach(p => { pos.push(p[0], h, p[1]); uv.push(...w); col.push(1, 1, 1); loV.push(i) });
    tr.forEach(([a, b, c]) => idx.push(v0 + a, v0 + c, v0 + b));
    top.push([v0, T.length, s.roof]); L.h3 = h;
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx.length > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : idx);
  const mat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 3; mesh.frustumCulled = false;
  const lotOf = Int32Array.from(loV), cA = geo.attributes.color;
  const GOC = { slate: new THREE.Color(0x5a6068), ngoi: new THREE.Color(0xb8553a), bang: new THREE.Color(0xdfe2e5) };
  function to(i, c) {   // c = THREE.Color hoặc null (màu mái gốc)
    const t = top[i]; if (!t) return; const m = c || GOC[t[2]];
    for (let v = t[0]; v < t[0] + t[1]; v++) cA.setXYZ(v, m.r, m.g, m.b);
    cA.needsUpdate = true }

  // nhãn mã căn + diện tích dán trên mái các căn gần tâm nhìn (ảnh nền 2D có sẵn mã nhưng bị nhà che)
  const NCW = 128, NCH = 44, NC = 16, NR = 46, nc = document.createElement('canvas'); nc.width = NCW * NC; nc.height = NCH * NR;
  const ng = nc.getContext('2d'), ntex = new THREE.CanvasTexture(nc); ntex.colorSpace = THREE.SRGBColorSpace; ntex.anisotropy = 8;
  const nmesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ map: ntex, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  nmesh.renderOrder = 4; nmesh.frustumCulled = false;
  function nhan(ds) {   // ds: [[chỉ số lô, dòng 1, dòng 2]] (tối đa NC*NR)
    ng.clearRect(0, 0, nc.width, nc.height); ng.textAlign = 'center'; ng.textBaseline = 'middle'; ng.lineJoin = 'round';
    const P = [], U = [], I = [];
    ds.slice(0, NC * NR).forEach(([i, a, b], k) => { const L = lots[i], t = top[i]; if (!t) return;
      const x0 = (k % NC) * NCW, y0 = Math.floor(k / NC) * NCH;
      for (const [txt, y, px] of [[a, b ? 15 : 22, b ? 22 : 24], [b, 35, 17]]) { if (!txt) continue; let f = px; ng.font = `800 ${f}px "Be Vietnam Pro",Arial,sans-serif`;
        while (ng.measureText(txt).width > NCW - 6 && f > 9) { f--; ng.font = `800 ${f}px "Be Vietnam Pro",Arial,sans-serif` }
        ng.lineWidth = 4; ng.strokeStyle = 'rgba(255,255,255,.95)'; ng.strokeText(txt, x0 + NCW / 2, y0 + y); ng.fillStyle = y < 30 ? '#1d1d1f' : '#c8102e'; ng.fillText(txt, x0 + NCW / 2, y0 + y) }
      // đặt trên mặt mái, theo trục dài của mái
      const T = []; for (let v = t[0]; v < t[0] + t[1]; v++) T.push([pos[v * 3], pos[v * 3 + 2]]); const A = truc(T), y = pos[t[0] * 3 + 1] + .15;
      const w = Math.max(2.2, Math.min(A.len * .92, A.wid * .95 * NCW / NCH)), h = w * NCH / NCW, vx = -A.uz, vz = A.ux, b0 = P.length / 3;
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.push(A.mx + A.ux * sx * w / 2 + vx * sz * h / 2, y, A.mz + A.uz * sx * w / 2 + vz * sz * h / 2);
      const u0 = x0 / nc.width, u1 = (x0 + NCW) / nc.width, v0 = 1 - (y0 + NCH) / nc.height, v1 = 1 - y0 / nc.height;
      U.push(u0, v1, u1, v1, u1, v0, u0, v0); I.push(b0, b0 + 2, b0 + 1, b0, b0 + 3, b0 + 2) });
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); gg.setIndex(I);
    nmesh.geometry.dispose(); nmesh.geometry = gg; ntex.needsUpdate = true }
  return { mesh, nmesh, to, nhan, MAX: NC * NR, lo: a => lotOf[a] };
}
