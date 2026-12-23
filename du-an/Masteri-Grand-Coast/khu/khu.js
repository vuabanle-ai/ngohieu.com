/* Masteri Grand Coast: nút "Vin 2 & Vin 3", xem dự án nằm ở đâu trong toàn khu Ocean Park 2 và Ocean Park 3.
   Nền: khu/nen-khu.webp (tools/nen_khu_grand_coast.py). Phóng to thì tự lấy mặt bằng gốc và ô nét của sa bàn OCP2, OCP3
   (cùng toạ độ mét trong /du-an/Ocean-City/lots-ocean-city.json), nên đọc được tên đường, mã lô. */
(() => {
  const D = document, box = D.getElementById('khung'), nut = D.querySelector('[data-khu]'); if (!box || !nut) return;
  // khu đất Masteri Grand Coast, dải cây xanh có 7 tòa phía đông Công viên Wonder Wave Park (Royal Wave Park) trên mặt bằng OCP2, toạ độ mét
  const MGC = [[2449, 3297], [2550, 3252], [2794, 3796], [2688, 3840]];
  // phối cảnh dự án (khu/phoi-canh.webp, cắt từ tong-the.webp) đặt đúng chỗ trên mặt bằng, tools/phoi_canh_khu_grand_coast.py
  const PC = { w: 3520, h: 1010, m: [0.069169, 0.16479, -0.149912, 0.049798, 2596.221, 3222.453] };
  // 8 tòa còn lại quanh hồ: Lumière SpringBay, Lumière Ocean Crest (tools/quanh_grand_coast.py)
  const QH = [
    { src: 'quanh/springbay.webp?v=1', alt: 'Tổng mặt bằng Lumière SpringBay', w: 2880, h: 1280, m: [0.106515, -0.045061, 0.045061, 0.106515, 2088.778586, 3289.194163] },
    { src: 'quanh/ocean-crest.webp?v=1', alt: 'Tổng mặt bằng Lumière Ocean Crest', w: 2400, h: 1346, m: [0.136205, -0.056833, 0.056848, 0.136175, 2368.198586, 3985.63367] }
  ];
  const NHAN = [
    { t: 'Lumière SpringBay · 4 tòa', x: 2150, y: 3330, gan: 1 },
    { t: 'Lumière Ocean Crest · 4 tòa', x: 2574, y: 4007, gan: 1 },
    { t: 'Masteri Grand Coast', x: 2621, y: 3546, mgc: 1 },
    { t: 'Vinhomes Ocean Park 3 · The Crown', x: 2330, y: 1760, kd: 1 },
    { t: 'Vinhomes Ocean Park 2 · The Empire', x: 1240, y: 3380, kd: 1 }
  ];
  let W = 3327.3, H = 5384.2, G = [], V = { k: 1, x: 0, y: 0 }, bat = false, dung = false, raf = 0;
  const pr = () => Math.min(devicePixelRatio || 1, 2);
  const el = (t, c, p) => { const e = D.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e };
  const goc = el('div', 'khu-v', box); goc.hidden = true; goc.setAttribute('aria-label', 'Vị trí Masteri Grand Coast trong toàn khu Ocean Park 2 và Ocean Park 3');
  const lop = el('div', 'khu-l', goc), nhanL = el('div', 'khu-n', goc);
  const chu = el('p', 'khu-g', goc); chu.textContent = 'Phối cảnh 15 tòa quanh hồ Wonder Wave Park, đặt đúng vị trí trong Ocean Park 2. Bấm khung đỏ để vào sa bàn Masteri Grand Coast. Chụm tay hoặc bấm + để phóng to, đọc tên đường và phân khu.';

  function dungLop() {
    if (dung) return; dung = true;
    lop.style.width = W + 'px'; lop.style.height = H + 'px';
    const n = el('img', 'khu-nen', lop); n.src = 'khu/nen-khu.webp?v=2'; n.alt = 'Tổng mặt bằng Vinhomes Ocean Park 2 và Ocean Park 3'; n.draggable = false; n.style.width = W + 'px'; n.style.height = H + 'px';
    for (const g of G) { // mặt bằng gốc từng dự án, đặt theo 3 góc
      const c = g.corners, T = g.tiles, w = T.w, h = T.h, d = el('div', 'khu-g0', lop);
      d.style.width = w + 'px'; d.style.height = h + 'px';
      d.style.transform = `matrix(${(c[1][0] - c[0][0]) / w},${(c[1][1] - c[0][1]) / w},${(c[3][0] - c[0][0]) / h},${(c[3][1] - c[0][1]) / h},${c[0][0]},${c[0][1]})`;
      g.el = d; g.ppm = w / Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]); g.o = new Map();
      g.giua = { src: `${g.dir}${g.img}.webp?v=11`, ppm: (g.img === 'nen-ocp3' ? 3197 : 3585) / w * g.ppm };
      g.A = [(c[1][0] - c[0][0]) / w, (c[1][1] - c[0][1]) / w, (c[3][0] - c[0][0]) / h, (c[3][1] - c[0][1]) / h, c[0][0], c[0][1]];
    }
    const pc = el('img', 'khu-pc', lop); pc.src = 'khu/phoi-canh.webp?v=1'; pc.alt = 'Phối cảnh Masteri Grand Coast đặt trên tổng mặt bằng Ocean Park 2'; pc.draggable = false; pc.decoding = 'async';
    pc.style.width = PC.w + 'px'; pc.style.height = PC.h + 'px'; pc.style.transform = `matrix(${PC.m.join(',')})`;
    for (const q of QH) { const i = el('img', 'khu-pc', lop); i.src = q.src; i.alt = q.alt; i.draggable = false; i.decoding = 'async'; i.style.width = q.w + 'px'; i.style.height = q.h + 'px'; i.style.transform = `matrix(${q.m.join(',')})` }
    const s = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'khu-s'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.style.width = W + 'px'; s.style.height = H + 'px';
    s.innerHTML = `<polygon class="khu-mgc" points="${MGC.join(' ')}" role="button" tabindex="0" aria-label="Vào sa bàn Masteri Grand Coast"><title>Masteri Grand Coast: bấm để vào sa bàn 7 tòa</title></polygon>`;
    lop.appendChild(s);
    for (const n of NHAN) { const e = el('button', 'khu-t' + (n.mgc ? ' mgc' : n.kd ? ' kd' : ' ph'), nhanL); e.type = 'button'; e.textContent = n.t; if (n.mgc) e.dataset.vaoMgc = '1'; else e.tabIndex = -1; n.e = e }
  }
  const kMin = () => Math.min(box.clientWidth / W, box.clientHeight / H) * .96;
  function ve() {
    raf = 0; if (!bat) return;
    lop.style.transform = `translate(${V.x}px,${V.y}px) scale(${V.k})`;
    const bw = box.clientWidth, bh = box.clientHeight, spm = V.k * pr();
    for (const n of NHAN) { const x = n.x * V.k + V.x, y = n.y * V.k + V.y; n.e.style.transform = `translate(${x}px,${y}px) translate(-50%,${n.mgc ? '-260%' : '-50%'})`; n.e.hidden = (n.gan && V.k < .45) || x < -200 || y < -60 || x > bw + 200 || y > bh + 60 }
    // vùng đang nhìn, toạ độ mét
    const x0 = -V.x / V.k, y0 = -V.y / V.k, x1 = (bw - V.x) / V.k, y1 = (bh - V.y) / V.k;
    for (const g of G) {
      if (spm > .75 && !g.g) { const i = el('img', 'khu-o', g.el); i.src = g.giua.src; i.alt = ''; i.draggable = false; i.style.width = g.tiles.w + 'px'; i.style.height = g.tiles.h + 'px'; g.g = i }
      const T = g.tiles, can = spm > g.giua.ppm * 1.4, A = g.A, det = A[0] * A[3] - A[2] * A[1];
      const vao = (x, y) => { x -= A[4]; y -= A[5]; return [(A[3] * x - A[2] * y) / det, (-A[1] * x + A[0] * y) / det] };
      const P = [vao(x0, y0), vao(x1, y0), vao(x1, y1), vao(x0, y1)], u0 = Math.min(...P.map(p => p[0])), u1 = Math.max(...P.map(p => p[0])), v0 = Math.min(...P.map(p => p[1])), v1 = Math.max(...P.map(p => p[1]));
      const q0 = Math.max(0, Math.floor(u0 / T.ts)), q1 = Math.min(T.nx - 1, Math.floor(u1 / T.ts)), r0 = Math.max(0, Math.floor(v0 / T.ts)), r1 = Math.min(T.ny - 1, Math.floor(v1 / T.ts));
      const can0 = new Set();
      if (can && (q1 - q0 + 1) * (r1 - r0 + 1) <= 60) for (let r = r0; r <= r1; r++) for (let q = q0; q <= q1; q++) {
        if (T.b[r * T.nx + q] !== '1') continue; const k = r + '_' + q; can0.add(k); if (g.o.has(k)) continue;
        const i = el('img', 'khu-o', g.el); i.alt = ''; i.draggable = false; i.decoding = 'async';
        Object.assign(i.style, { left: q * T.ts + 'px', top: r * T.ts + 'px', width: Math.min(T.ts, T.w - q * T.ts) + 'px', height: Math.min(T.ts, T.h - r * T.ts) + 'px', opacity: 0 });
        i.onload = () => { i.style.opacity = 1 }; i.src = `${g.dir}tiles/${g.img}/${k}.webp?v=10`; g.o.set(k, i);
      }
      if (g.o.size > 90) for (const [k, i] of g.o) if (!can0.has(k)) { i.remove(); g.o.delete(k) }
      for (const [k, i] of g.o) i.hidden = !can0.has(k);
    }
  }
  const ap = () => { if (!raf) raf = requestAnimationFrame(ve) };
  function gioi() { const bw = box.clientWidth, bh = box.clientHeight, w = W * V.k, h = H * V.k; V.x = w < bw ? (bw - w) / 2 : Math.min(bw * .3, Math.max(bw * .7 - w, V.x)); V.y = h < bh ? (bh - h) / 2 : Math.min(bh * .3, Math.max(bh * .7 - h, V.y)) }
  function phong(f, cx = box.clientWidth / 2, cy = box.clientHeight / 2) { const k = Math.max(kMin(), Math.min(14 / pr(), V.k * f)), r = k / V.k; V.x = cx - (cx - V.x) * r; V.y = cy - (cy - V.y) * r; V.k = k; gioi(); ap() }
  function toanKhu() { V.k = kMin(); V.x = (box.clientWidth - W * V.k) / 2; V.y = (box.clientHeight - H * V.k) / 2; ap() } // thấy trọn cả Vin 2 và Vin 3
  async function mo() {
    if (!G.length) { try { const d = await fetch('/du-an/Ocean-City/lots-ocean-city.json?v=4').then(r => r.json()); W = d.meta.w; H = d.meta.h; G = d.meta.grounds.filter(g => g.tiles) } catch (_) { } }
    dungLop(); bat = true; goc.hidden = false; box.classList.add('khu-on');
    D.querySelectorAll('.dk [data-nhin]').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false') });
    nut.classList.add('on'); nut.setAttribute('aria-pressed', 'true'); toanKhu();
  }
  function tat() { if (!bat) return; bat = false; goc.hidden = true; box.classList.remove('khu-on'); nut.classList.remove('on'); nut.setAttribute('aria-pressed', 'false') }
  const vaoMgc = () => { tat(); const b = D.querySelector('.dk [data-nhin="all"]'); if (b) b.click() };

  // bấm nút; khi đang xem toàn khu thì +/− phóng ảnh này, bấm tòa, căn, phân khu thì về sa bàn
  D.addEventListener('click', e => {
    const b = e.target.closest('button,[data-ma],polygon'); if (!b) return;
    // có 3D thì xem toàn khu ngay trên sa bàn 3D (đủ mọi dự án chung cư), máy không có WebGL mới dùng bản đồ phẳng này
    if (b === nut && !bat && window.KHU3 && window.KHU3()) { e.stopPropagation(); D.querySelectorAll('.dk [data-nhin]').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false') }); nut.classList.add('on'); nut.setAttribute('aria-pressed', 'true'); return }
    if (b.dataset.nhin || b.dataset.toa) { nut.classList.remove('on'); nut.setAttribute('aria-pressed', 'false') }
    if (b === nut) { e.stopPropagation(); return bat ? vaoMgc() : mo() }
    if (!bat) return;
    if (b.dataset.vaoMgc || b.classList.contains('khu-mgc')) { e.stopPropagation(); return vaoMgc() }
    if (box.contains(b) && b.dataset.z) { e.stopPropagation(); return phong(+b.dataset.z) }
    if (b.dataset.nhin || b.dataset.toa || b.dataset.ma || b.dataset.vao) tat();
  }, true);
  goc.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('khu-mgc')) { e.preventDefault(); vaoMgc() } });

  // kéo, chụm tay, cuộn chuột
  const P = new Map(); let truoc = null, keo = 0;
  goc.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target.closest('.khu-t')) return; goc.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); truoc = null; keo = 0 });
  goc.addEventListener('pointermove', e => {
    if (!P.has(e.pointerId)) return; e.stopPropagation(); const [ox, oy] = P.get(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 1) { V.x += e.clientX - ox; V.y += e.clientY - oy; keo += Math.abs(e.clientX - ox) + Math.abs(e.clientY - oy); gioi(); ap() }
    else { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = box.getBoundingClientRect(), cx = (a[0] + b[0]) / 2 - r.left, cy = (a[1] + b[1]) / 2 - r.top; keo = 99;
      if (truoc) { V.x += cx - truoc.cx; V.y += cy - truoc.cy; phong(d / truoc.d, cx, cy) } truoc = { d, cx, cy } }
  });
  const len = e => { if (!P.has(e.pointerId)) return; e.stopPropagation(); P.delete(e.pointerId); truoc = null;
    if (!P.size && keo < 8 && e.type === 'pointerup') { const t = D.elementFromPoint(e.clientX, e.clientY); if (t && t.classList.contains('khu-mgc')) vaoMgc() } };
  goc.addEventListener('pointerup', len); goc.addEventListener('pointercancel', len);
  goc.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); const r = box.getBoundingClientRect(); phong(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0022)), e.clientX - r.left, e.clientY - r.top) }, { passive: false });
  goc.addEventListener('dblclick', e => { e.stopPropagation(); const r = box.getBoundingClientRect(); phong(2, e.clientX - r.left, e.clientY - r.top) });
  new ResizeObserver(() => { if (bat) { gioi(); ap() } }).observe(box);
  if (new URLSearchParams(location.search).get('xem') === 'khu') addEventListener('load', () => setTimeout(mo, 300));
})();
