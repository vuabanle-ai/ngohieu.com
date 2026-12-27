/* Chọn một căn thì căn đó sáng, mọi căn khác tối (anh Hiếu yêu cầu 27/12/2026, áp dụng MỌI dự án).
   Sa bàn có nhãn căn ngoài mép tòa: assets/nhan-ngoai.js tự làm. Tệp này lo các sa bàn còn lại:
     SangCan.ba(canvas, camera, () => nhóm)   sa bàn three.js. nhóm: null là không chọn; hoặc mảng, mỗi phần tử là mảng điểm [x, y, z] (mét trong cảnh) hoặc một Mesh
     SangCan.phang(map, () => viền)           bản đồ Leaflet. viền: ranh lô đang chọn [[lat, lng], …] hoặc null
     SangCan.tam(ds, ma)                      các tấm phủ căn trên sàn tầng đang cắt (userData.ma; nhãn: Sprite hoặc userData.nhan)
   Chỉ tính lại khi góc nhìn đổi, không vẽ lại sa bàn. Bấm × ở thẻ tóm tắt căn thì sáng lại hết. */
window.SangCan = (() => {
  const NS = 'http://www.w3.org/2000/svg', TOI = 'rgba(10,14,20,.58)';
  const chong = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const bao = P => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const nua = Q => { const r = []; for (const p of Q) { while (r.length > 1 && chong(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p) } r.pop(); return r }; return P.length < 3 ? P : [...nua(P), ...nua(P.reverse())] };
  const nhan = (e, x, y, z, w) => [0, 1, 2, 3].map(i => e[i] * x + e[i + 4] * y + e[i + 8] * z + e[i + 12] * w);
  // bấm × ở thẻ tóm tắt: sáng lại tới khi chọn căn khác
  let tat = 0; document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.bc-tom .d button')) tat++ }, true);
  const nho = () => { let k0 = null, t0 = tat; return k => { if (k !== k0) { k0 = k; t0 = tat } return t0 === tat } };
  const diem = g => { if (!g.isObject3D) return g; g.updateMatrixWorld(); const p = g.geometry.attributes.position, n = p.count, b = Math.max(1, Math.floor(n / 400)), r = []; for (let i = 0; i < n; i += b) r.push(nhan(g.matrixWorld.elements, p.getX(i), p.getY(i), p.getZ(i), 1).slice(0, 3)); return r };

  function ba(cv, cam, lay, { bo } = {}) {   // bo: hàm bỏ chọn; có thì hiện nút "Bỏ chọn căn" ở đáy sa bàn (trang có thẻ căn che kín màn hình)
    const s = document.createElementNS(NS, 'svg'), t = document.createElementNS(NS, 'path'), v = document.createElementNS(NS, 'path'); s.setAttribute('class', 'sang-can'); s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'position:absolute;pointer-events:none;overflow:hidden;display:none'; t.setAttribute('fill', TOI); t.setAttribute('fill-rule', 'evenodd'); v.setAttribute('fill', 'none'); v.setAttribute('stroke', '#ff2a34'); v.setAttribute('stroke-width', '2.5'); v.setAttribute('stroke-linejoin', 'round'); s.append(t, v); cv.after(s);
    let nut = null; if (bo) { nut = document.createElement('button'); nut.type = 'button'; nut.textContent = '× Bỏ chọn căn'; nut.style.cssText = 'position:absolute;left:50%;bottom:64px;transform:translateX(-50%);z-index:5;height:40px;padding:0 16px;border:0;border-radius:20px;background:#fff;color:#1d2023;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 2px 10px #0008;cursor:pointer;display:none'; ['pointerdown', 'pointerup', 'mousedown', 'touchstart'].forEach(k => nut.addEventListener(k, e => e.stopPropagation(), { passive: true })); nut.onclick = e => { e.stopPropagation(); bo() }; cv.parentNode.append(nut) }
    let cu = '', truoc = null, P = null; const con = nho();
    const lam = () => {
      const ds = cv.clientWidth && lay(), kh = ds && ds.length ? JSON.stringify(ds.map(g => g.isObject3D ? g.uuid + g.geometry.uuid + g.position.toArray() : g)) : null;
      if (!con(kh) || !kh) { if (cu) { cu = ''; s.style.display = 'none'; if (nut) nut.style.display = 'none' } return false }
      if (kh !== truoc) { truoc = kh; P = ds.map(diem) }
      cam.updateMatrixWorld(); const w = cv.clientWidth, h = cv.clientHeight, a = cam.matrixWorldInverse.elements, b = cam.projectionMatrix.elements, H = [];
      for (const g of P) { const q = []; for (const p of g) { const c = nhan(b, ...nhan(a, p[0], p[1], p[2], 1)); if (c[3] <= 0) continue; q.push([(c[0] / c[3] + 1) / 2 * w, (1 - c[1] / c[3]) / 2 * h]) } if (q.length > 2) H.push(bao(q)) }
      const d = H.map(q => 'M' + q.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z').join(''), k = d + w + 'x' + h + cv.offsetLeft + ',' + cv.offsetTop; if (k === cu) return true; cu = k;
      s.style.left = cv.offsetLeft + 'px'; s.style.top = cv.offsetTop + 'px'; s.style.width = w + 'px'; s.style.height = h + 'px'; s.style.display = d ? '' : 'none'; if (nut) nut.style.display = ''; t.setAttribute('d', `M0 0H${w}V${h}H0Z` + d); v.setAttribute('d', d); return true };
    const lap = () => { let c = false; try { c = !document.hidden && lam() } catch (e) { console.warn('sang-can', e); return } c ? requestAnimationFrame(lap) : setTimeout(lap, 160) }; lap();
  }

  function phang(map, lay, z = 415) {
    const L = window.L, p = map.createPane('sangCan'); p.style.zIndex = z; p.style.pointerEvents = 'none'; const R = L.svg({ pane: 'sangCan', padding: 1 }), don = map.options.crs === L.CRS.Simple, ngoai = don ? [[-1e5, -1e5], [-1e5, 1e5], [1e5, 1e5], [1e5, -1e5]] : [[-80, -179], [-80, 179], [80, 179], [80, -179]];
    let o = null, cu = null; const con = nho();
    setInterval(() => { const q = lay(), k = q ? JSON.stringify(q) : null, kk = con(k) ? k : null; if (kk === cu) return; cu = kk; if (o) { o.remove(); o = null }
      if (kk) o = L.layerGroup([L.polygon([ngoai, q], { renderer: R, pane: 'sangCan', interactive: false, stroke: false, fillColor: '#0a0e14', fillOpacity: .58, fillRule: 'evenodd' }), L.polygon(q, { renderer: R, pane: 'sangCan', interactive: false, fillColor: '#fff', fillOpacity: .16, color: '#ff2a34', weight: 2.5 })]).addTo(map) }, 120);
  }

  function tam(ds, ma) {
    const co = ma && ds.some(x => x.userData.ma === ma);
    for (const x of ds) { const m = x.material, g = x.userData.gocSC ||= [m.color.getHex(), m.opacity], nh = x.isSprite || x.userData.nhan, la = x.userData.ma === ma;
      if (nh) m.color.setHex(co && !la ? 0x8c8f93 : g[0]); else if (co && la) m.opacity = Math.min(g[1], .1); else { m.color.setHex(co ? 0x0a0e14 : g[0]); m.opacity = co ? .62 : g[1] } }
  }
  return { ba, phang, tam };
})();
