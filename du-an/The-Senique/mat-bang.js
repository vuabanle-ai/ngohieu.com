// Mặt bằng tầng The Senique Hanoi: bản vẽ nét của chủ đầu tư kèm nội thất từng căn, vẽ trên canvas.
// Toàn tầng: thẻ thông tin từng căn xếp quanh mặt bằng. Phóng to: tên phòng trong từng căn. Màn hình dọc thì xoay mặt bằng.
const FONT = '"Be Vietnam Pro",system-ui,sans-serif', PPM = 24;
const tam = p => { let s = 0, x = 0, y = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c }); return [x / s / 3, y / s / 3] };
const trong = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r } return r };

export function taoMatBang(hop, K, { ds, tin, mau, onChon }) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'), cho = document.createElement('div'), nut = document.createElement('div');
  cv.setAttribute('role', 'img'); cho.className = 'cho'; cho.textContent = 'Đang tải mặt bằng…'; nut.className = 'nutZ';
  nut.innerHTML = '<span>Số đậm: m² thông thủy · XD: m² xây dựng</span><button type="button" data-z="1.5" aria-label="Phóng to">+</button><button type="button" data-z=".667" aria-label="Thu nhỏ">−</button><button type="button" data-z="0">Vừa màn hình</button>'; hop.append(cv, cho, nut);
  let W = 1, H = 1, D = 1, k = null, t = '', f = 0, U = [], anh = null, nho = null, phong = [], chon = '', loc = null, s = 1, s0 = 1, px = 0, py = 0, xoay = false, the = [], lan = 0, cho1 = 0, bay = 0;
  const kho = new Map();
  const ra = (a, b) => xoay ? [px - (b - k.h / 2) * s, py + (a - k.w / 2) * s] : [px + (a - k.w / 2) * s, py + (b - k.h / 2) * s];
  const vao = (a, b) => xoay ? [(b - py) / s + k.w / 2, k.h / 2 - (a - px) / s] : [(a - px) / s + k.w / 2, (b - py) / s + k.h / 2];
  const le = () => hop.classList.contains('hep') ? { l: 70, r: 8, t: 168, b: 52 } : { l: 84, r: 12, t: W < 1000 ? 174 : 122, b: 54 };
  const coThe = () => s <= s0 * 1.12;

  function tai(u) { if (kho.has(u)) { const v = kho.get(u); kho.delete(u); kho.set(u, v); return v }
    const v = Promise.all([new Promise((ok, hong) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = hong; i.src = u + '.webp' }), fetch(u + '.json').then(r => r.json()).catch(() => [])]).then(([i, p]) => {
      const c = document.createElement('canvas'); c.width = i.naturalWidth >> 1; c.height = i.naturalHeight >> 1; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); return { i, c, p } });
    v.catch(() => kho.delete(u)); kho.set(u, v); while (kho.size > 3) kho.delete(kho.keys().next().value); return v }

  function vua() {     // đặt mặt bằng vừa khung, chừa chỗ cho thẻ thông tin hai bên
    if (!k) return; const e = le(); xoay = W / H < .85; hop.classList.toggle('doc', xoay); const tb = xoay ? 78 : 96, w = W - e.l - e.r, h = H - e.t - e.b;
    s = s0 = Math.max(.08, xoay ? Math.min((h - 4) / k.w, (w - 2 * tb) / k.h) : Math.min(w / k.w, (h - 2 * tb) / k.h));
    px = e.l + w / 2; py = e.t + h / 2; xepThe() }

  // ---- thẻ thông tin quanh mặt bằng ----
  const dong = u => { const a = tin(u.m), r = [[u.m, 800, xoay ? 12 : 12.5, '#14213d']];
    if (xoay) { r.push(a.gia ? [a.gia, 800, 12, '#0f7a43'] : [`${u.dt} m²`, 600, 12, '#33393f']) }
    else { r.push([a.nhom, 700, 12.5, '#1d2023'], [`${u.dt} m²`, 700, 12.5, '#1d2023']); if (u.phan) r.push([u.phan, 500, 11, '#5c6166']); else r.push([`XD ${a.gfa}`, 500, 11, '#5c6166']); if (a.gia) r.push([a.gia, 800, 12.5, '#0f7a43']); else r.push([u.huong, 500, 11, '#5c6166']) }
    return r };
  function xepThe() { the = []; if (!k) return; const e = le(), dau = xoay ? e.t - 4 : 4, cuoi = xoay ? H - e.b + 6 : W - e.r + 4;
    for (const tren of [true, false]) { const b = U.filter(u => u.tr === tren).map(u => { const d = dong(u); let w = 0; d.forEach(([c, dam, co]) => { x.font = `${dam} ${co}px ${FONT}`; w = Math.max(w, x.measureText(c).width) }); const [a, c] = ra(...u.c); return { u, d, w: w + 8, dai: xoay ? 33 : w + 10, p: xoay ? c : a } }).sort((a, b) => a.p - b.p);
      const tong = b.reduce((q, v) => q + v.dai, 0), nen = Math.min(1, (cuoi - dau) / tong); b.forEach(v => { v.dai *= nen });
      // thẻ chồng nhau thì gộp thành cụm, đặt cụm vào giữa các căn của nó
      const cum = []; b.forEach(v => { let c = { ds: [v], dai: v.dai, p: v.p }; for (;;) { c.q = Math.max(dau, Math.min(cuoi - c.dai, c.p - c.dai / 2)); const tr = cum[cum.length - 1]; if (!tr || tr.q + tr.dai <= c.q + .01) break; cum.pop(); const n1 = tr.ds.length, n2 = c.ds.length; c = { ds: [...tr.ds, ...c.ds], dai: tr.dai + c.dai, p: (tr.p * n1 + c.p * n2) / (n1 + n2) } } cum.push(c) });
      cum.forEach(c => { let q = c.q; c.ds.forEach(v => { v.q = q; q += v.dai }) });
      const bien = (k.h / 2 + 4) * s; b.forEach(v => { const m = v.q + v.dai / 2; let cao = 0; v.d.forEach(r => { cao += r[2] * 1.32 }); v.cao = cao;
        if (xoay) { v.x = tren ? px + bien + 6 : px - bien - 6 - v.w; v.y = m - cao / 2; v.n = [tren ? v.x - 1 : v.x + v.w + 1, m] } else { v.x = m - v.w / 2; v.y = tren ? py - bien - 12 - cao : py + bien + 10; v.n = [m, tren ? v.y + cao + 1 : v.y - 2] } the.push(v) }) } }

  // ---- vẽ ----
  const can = () => { if (!cho1) cho1 = requestAnimationFrame(ve) };
  const hinh = p => { x.beginPath(); p.forEach((a, i) => { const [c, d] = ra(...a); i ? x.lineTo(c, d) : x.moveTo(c, d) }); x.closePath() };
  const oNen = (a, b, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h) };
  function ve() { cho1 = 0; if (!k) return; hop.classList.toggle('to', !coThe()); x.setTransform(D, 0, 0, D, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); const khop = u => loc && loc.has(u.m);
    if (anh) { x.save(); x.translate(px, py); if (xoay) x.rotate(Math.PI / 2); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(s * D * k.w < nho.width * 1.1 ? nho : anh, -k.w / 2 * s, -k.h / 2 * s, k.w * s, k.h * s); x.restore() }
    else U.forEach(u => { hinh(u.p); x.fillStyle = mau[tin(u.m).nhom]; x.globalAlpha = .5; x.fill(); x.globalAlpha = 1 });
    U.forEach(u => { const a = tin(u.m), c = u.m === chon; if (!c && a.tt === 'na' && !khop(u)) return; hinh(u.p);
      if (khop(u)) { x.fillStyle = 'rgba(37,110,235,.26)'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#1d5fd1'; x.stroke() } else if (a.tt !== 'na') { x.fillStyle = { con: 'rgba(24,184,98,.3)', check: 'rgba(242,181,31,.35)', ban: 'rgba(45,50,55,.4)' }[a.tt]; x.fill() }
      if (c) { x.fillStyle = 'rgba(227,27,35,.2)'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#e31b23'; x.stroke() } });
    x.textAlign = 'center'; x.textBaseline = 'middle'; coThe() ? veThe(khop) : veTrong() }
  function veThe(khop) {
    the.forEach(v => { const c = v.u.m === chon, a = tin(v.u.m); const kh = khop(v.u), nhat = loc && !kh && !c; const [gx, gy] = ra(...v.u.mep);
      x.strokeStyle = c ? '#e31b23' : '#9aa19d'; x.lineWidth = c ? 1.6 : 1; x.setLineDash(c ? [] : [2, 3]); x.beginPath(); x.moveTo(...v.n); x.lineTo(gx, gy); x.stroke(); x.setLineDash([]);
      const hd = xoay ? 1 : 2, hc = v.d.slice(0, hd).reduce((q, l) => q + l[2] * 1.32, 0) + 2; oNen(v.x - 2, v.y - 3, v.w + 4, v.cao + 6, 5); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 1; x.strokeStyle = '#c9cecb'; x.stroke(); oNen(v.x - .5, v.y - 1.5, v.w + 1, hc + 1, 4); x.fillStyle = c ? '#e31b23' : kh ? '#1d5fd1' : nhat ? '#eef0ee' : a.tt === 'con' ? '#0f9d4f' : '#1f7a63'; x.fill(); let y = v.y; v.d.forEach(([tx, dam, co, m], i) => { y += co * .66; x.font = `${dam} ${co}px ${FONT}`; x.fillStyle = i < hd && !nhat ? '#fff' : i < hd ? '#1d2023' : m; x.fillText(tx, v.x + v.w / 2, y); y += co * .66 }) });
    x.globalAlpha = 1;
    if (W >= 820) phong.forEach(([a, b, tx]) => { if (tx !== 'Gian lánh nạn') return; x.font = `600 12px ${FONT}`; x.fillStyle = '#5c6166'; x.fillText(tx, ...ra(a, b)) }) }
  function veTrong() { const m1 = s * PPM, o = [], cham = (a, b, w, h) => o.some(r => a < r[2] && a + w > r[0] && b < r[3] && b + h > r[1]), lay = (a, b, w, h) => o.push([a, b, a + w, b + h]);
    const ds2 = [...U].sort((a, b) => (b.m === chon) - (a.m === chon));
    ds2.forEach(u => { const a = tin(u.m), c = u.m === chon, [gx, gy] = ra(...u.c), rong = (xoay ? u.b[3] - u.b[1] : u.b[2] - u.b[0]) * s; if (gx < -120 || gx > W + 120 || gy < -60 || gy > H + 60) return;
      const co = Math.min(14, Math.max(10.5, m1 * .95)), L = [[u.m, 800, co - .5], [`${u.dt} m²${u.phan ? ' ' + u.phan.toLowerCase() : ''}`, 600, co - 1.5]]; if (a.gia) L.push([a.gia, 800, co]);
      let w = 0, h = 5; L.forEach(([tx, d, z]) => { x.font = `${d} ${z}px ${FONT}`; w = Math.max(w, x.measureText(tx).width); h += z * 1.3 }); w += 10; const ax = gx - w / 2, ay = gy - h / 2; if (cham(ax, ay, w, h)) return; lay(ax - 2, ay - 2, w + 4, h + 4);
      const dac = c || a.tt === 'con'; if (dac) { oNen(ax, ay, w, h, 7); x.fillStyle = c ? '#e31b23' : 'rgba(15,122,67,.95)'; x.fill() } x.fillStyle = dac ? '#fff' : '#b3131a'; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; x.lineJoin = 'round'; let y = ay + 2.5; L.forEach(([tx, d, z]) => { y += z * .65; x.font = `${d} ${z}px ${FONT}`; if (!dac) x.strokeText(tx, gx, y); x.fillText(tx, gx, y); y += z * .65 }) });
    if (m1 < 15) return; const z = Math.min(15, Math.max(9.5, m1 * .36)); x.font = `600 ${z}px ${FONT}`; x.lineJoin = 'round'; x.lineWidth = 3;
    phong.forEach(([a, b, tx]) => { const [gx, gy] = ra(a, b); if (gx < -40 || gx > W + 40 || gy < -10 || gy > H + 10) return; const w = x.measureText(tx).width, ax = gx - w / 2, ay = gy - z / 2; if (cham(ax, ay, w, z)) return; lay(ax - 2, ay - 1, w + 4, z + 2); x.strokeStyle = 'rgba(255,255,255,.75)'; x.strokeText(tx, gx, gy); x.fillStyle = '#1d2023'; x.fillText(tx, gx, gy) }) }

  // ---- kéo, chụm, bấm ----
  function gioi() { const a = (xoay ? k.h : k.w) * s / 2, b = (xoay ? k.w : k.h) * s / 2, e = le(), cx = e.l + (W - e.l - e.r) / 2, cy = e.t + (H - e.t - e.b) / 2, nx = Math.max(0, a - 60), ny = Math.max(0, b - 60); px = Math.min(cx + nx, Math.max(cx - nx, px)); py = Math.min(cy + ny, Math.max(cy - ny, py)) }
  function phong1(z, a, b) { const m = Math.max(s0, Math.min(Math.max(s0 * 3, 2), s * z)), q = m / s; px = a + (px - a) * q; py = b + (py - b) * q; s = m; if (s <= s0 * 1.001) { vua() } else gioi(); can() }
  function toi(z, a, b) { cancelAnimationFrame(bay); if (!z) { vua(); return can() } const s1 = s, t0 = performance.now(), buoc = n => { const q = Math.min(1, (n - t0) / 220), dich = s1 * Math.pow(z, q); phong1(dich / s, a, b); if (q < 1) bay = requestAnimationFrame(buoc) }; bay = requestAnimationFrame(buoc) }
  const tay = new Map(); let keo = 0, cu = null, cham2 = 0;
  const cho2 = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] };
  cv.addEventListener('pointerdown', e => { cancelAnimationFrame(bay); cv.setPointerCapture(e.pointerId); tay.set(e.pointerId, cho2(e)); if (tay.size === 1) keo = 0; cu = null });
  cv.addEventListener('pointermove', e => { if (!tay.has(e.pointerId)) { cv.style.cursor = tim(...cho2(e)) ? 'pointer' : 'grab'; return } const p = cho2(e), c = tay.get(e.pointerId); tay.set(e.pointerId, p); const v = [...tay.values()];
    if (v.length === 1) { const dx = p[0] - c[0], dy = p[1] - c[1]; keo += Math.hypot(dx, dy); if (keo > 6 && s > s0 * 1.001) { px += dx; py += dy; gioi(); can() } }
    else { keo = 99; const m = [(v[0][0] + v[1][0]) / 2, (v[0][1] + v[1][1]) / 2], d = Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]) || 1; if (cu) { px += m[0] - cu.m[0]; py += m[1] - cu.m[1]; phong1(d / cu.d, ...m) } cu = { m, d } } });
  const tha = e => { if (!tay.delete(e.pointerId)) return; cu = null; if (e.type !== 'pointerup' || keo > 6 || tay.size) return; const p = cho2(e), n = performance.now(); if (n - cham2 < 300) { cham2 = 0; return toi(s > s0 * 2.5 ? 0 : 2.6, ...p) } cham2 = n; const u = tim(...p); if (u) onChon(u.m) };
  cv.addEventListener('pointerup', tha); cv.addEventListener('pointercancel', tha);
  cv.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(bay); phong1(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), ...cho2(e)) }, { passive: false });
  nut.onclick = e => { const b = e.target.closest('button'); if (b) toi(+b.dataset.z, W / 2, H / 2) };
  function tim(a, b) { if (!k) return null; if (coThe()) { const v = the.find(v => a > v.x - 4 && a < v.x + v.w + 4 && b > v.y - 4 && b < v.y + v.cao + 4); if (v) return v.u } const [c, d] = vao(a, b); return U.find(u => trong(u.p, c, d)) }
  function co() { if (!hop.clientWidth) return; W = hop.clientWidth; H = hop.clientHeight; D = Math.min(devicePixelRatio || 1, 3); cv.width = Math.round(W * D); cv.height = Math.round(H * D); hop.classList.toggle('hep', W < 820); vua(); can() }
  new ResizeObserver(co).observe(hop); if (document.fonts) document.fonts.ready.then(() => { xepThe(); can() });

  function dsCan() { U = ds(t, f).map(([so, h, m, tren]) => { const p = k.hinh[h], xs = p.map(a => a[0]), ys = p.map(a => a[1]), b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], c = tam(p), a = tin(m), giua = Math.abs((b[0] + b[2]) / 2 - k.w / 2) / PPM < 28.6, tr = (b[1] + b[3]) / 2 < k.hl[giua ? 1 : 0];
    // điểm mép căn nơi đường chỉ dẫn chạm vào
    let mep = tr ? b[1] : b[3]; const cat = []; p.forEach((v, i) => { const w = p[(i + 1) % p.length]; if ((v[0] > c[0]) !== (w[0] > c[0])) cat.push(v[1] + (w[1] - v[1]) * (c[0] - v[0]) / (w[0] - v[0])) }); if (cat.length) mep = tr ? Math.min(...cat) : Math.max(...cat);
    return { m, p, b, c, tr, mep: [c[0], mep], tren: tren ? 1 : null, dt: a.l2 ? (tren ? a.l2 : a.l1) : a.nfa, phan: a.l2 ? (tren ? 'Tầng trên' : 'Tầng dưới') : '', huong: a.huong } }) }
  return {
    async mo(t1, f1) { t = t1; f = f1; k = K.toa[t]; const n = ++lan, mb = q => (k.tang.find(v => v[0] === q) || [])[1], u = q => `mat-bang/${t}-${mb(q)}`; hop.hidden = false; anh = null; phong = []; cho.hidden = false; dsCan(); co(); cv.setAttribute('aria-label', `Mặt bằng tầng ${f} tòa ${k.ten}`);
      try { const v = await tai(u(f)); if (n !== lan) return; anh = v.i; nho = v.c; phong = v.p; cho.hidden = true; can(); const ke = [f + 1, f - 1].find(q => mb(q) && mb(q) !== mb(f)); if (ke) tai(u(ke)).catch(() => {}) } catch (_) { if (n === lan) cho.textContent = 'Chưa tải được mặt bằng. Kiểm tra mạng rồi chọn lại tầng.' } },
    dong() { lan++; hop.hidden = true; k = null }, chon(m) { chon = m || ''; can() }, loc(v) { loc = v; can() }, capNhat() { if (k) { dsCan(); xepThe(); can() } },
    get dangMo() { return !!k }, kt: () => ({ W, H, s, s0, the: the.map(v => ({ m: v.u.m, tr: v.u.tr, x: v.x, y: v.y, w: v.w, cao: v.cao, dai: v.dai })), anh: !!anh }), phongTo: (z, a, b) => phong1(z, a, b) };
}
