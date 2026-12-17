// Lớp vẽ sa bàn bằng nét vector: nền mặt bằng, dãy nhà, từng lô có mã căn và diện tích. Vẽ theo đúng mật độ điểm ảnh của màn hình nên phóng to mấy cũng nét.
// Dữ liệu lo.json: toạ độ là bước [vĩ, kinh…] đơn vị 1e-6 độ tính từ g. Diện tích chép đúng số in trên bản vẽ phân khu của chủ đầu tư.
const MAU = { dl: '#f7a3b7', sl: '#b3abdd', tl: '#4fc3bd', lk: '#f8e37c' }, NEN = { dat: '#eef0f1', co: '#c3dca4', nuoc: '#8cc4ec', xanh: '#7cc24a', hoc: '#4a86c5', tm: '#ec6a86', vh: '#c79a72' };
const rad = Math.PI / 180, wx = lo => (lo + 180) / 360 * 256, wy = la => (1 - Math.log(Math.tan(la * rad) + 1 / Math.cos(la * rad)) / Math.PI) / 2 * 256;
export function docLo(d) {
  const [la0, lo0] = d.g, vong = a => { const r = new Float64Array(a.length); let y = 0, x = 0; for (let i = 0; i < a.length; i += 2) { y += a[i]; x += a[i + 1]; r[i] = wx(lo0 + x / 1e6); r[i + 1] = wy(la0 + y / 1e6) } return r };
  const hop = r => { let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (let i = 0; i < r.length; i += 2) { a = Math.min(a, r[i]); c = Math.max(c, r[i]); b = Math.min(b, r[i + 1]); e = Math.max(e, r[i + 1]) } return [a, b, c, e] };
  const lo = d.lo.map(([k, ma, dt, t, v]) => {
    const r = vong(v), b = hop(r); let L = 0, g = 0, cx = 0, cy = 0, S = 0;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const dx = r[i] - r[j], dy = r[i + 1] - r[j + 1], h = Math.hypot(dx, dy); if (h > L) { L = h; g = Math.atan2(dy, dx) } const xi = r[i] - r[0], yi = r[i + 1] - r[1], xj = r[j] - r[0], yj = r[j + 1] - r[1], c = xj * yi - xi * yj; S += c; cx += (xi + xj) * c; cy += (yi + yj) * c }
    cx = cx / 3 / S + r[0]; cy = cy / 3 / S + r[1]; const c = Math.cos(g), s = Math.sin(g); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < r.length; i += 2) { const x = r[i] - cx, y = r[i + 1] - cy, u = x * c + y * s, w = y * c - x * s; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, w); v1 = Math.max(v1, w) }
    if (g > Math.PI / 2) g -= Math.PI; if (g <= -Math.PI / 2) g += Math.PI;
    return { khu: d.khu[k], ma, dt, loai: d.loai[t], mau: d.loai[t] === 'sh' ? 'lk' : d.loai[t].slice(0, 2), r, b, cx, cy, g, dai: u1 - u0, rong: v1 - v0 } });
  const lop = x => ({ rs: x.map(vong) }), bb = o => (o.b = hop(o.rs[0]), o);
  return { lo, nen: d.nen.map(([k, ...v]) => bb({ k, ...lop(v) })), day: d.day.map(([k, t, ...v]) => bb({ khu: k, mau: t, ...lop(v) })), u: vong(d.u), duong: d.duong.map(([t, y, x, g, w, to]) => { g *= rad; while (g > Math.PI / 2) g -= Math.PI; while (g <= -Math.PI / 2) g += Math.PI; return { t, x: wx(lo0 + x / 1e6), y: wy(la0 + y / 1e6), g, w, to } }) };
}
export const trongLo = (r, x, y) => { let t = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) t = !t; return t };
// o: { D dữ liệu, kieu() → { mb, hienLo, do (độ đậm nền), sang(khu, mau) → bool, chon } }
export const LopLo = L.Layer.extend({
  initialize(o) { this.o = o },
  onAdd(m) {
    const c = this._c = L.DomUtil.create('canvas', 'leaflet-zoom-animated'); c.style.pointerEvents = 'none'; m.getPane('day').append(c);
    m.on('moveend zoomend resize viewreset', this.ve, this); m.on('zoomanim', this._za, this); this.ve();
  },
  onRemove(m) { this._c.remove(); m.off('moveend zoomend resize viewreset', this.ve, this); m.off('zoomanim', this._za, this) },
  _za(e) { const m = this._map, s = m.getZoomScale(e.zoom, this._z), p = m._latLngBoundsToNewLayerBounds(this._bd, e.zoom, e.center).min; L.DomUtil.setTransform(this._c, p, s) },
  ve() { cancelAnimationFrame(this._h); this._h = requestAnimationFrame(() => this._ve()) },
  _ve() {
    const m = this._map; if (!m) return; const { D, kieu } = this.o, K = kieu(), sz = m.getSize(), z = this._z = m.getZoom(), pad = sz.multiplyBy(.12).round(), W = sz.x + pad.x * 2, H = sz.y + pad.y * 2;
    const q = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(2.4e7 / (W * H))), c = this._c, tl = m.containerPointToLayerPoint(pad.multiplyBy(-1));
    this._bd = L.latLngBounds(m.layerPointToLatLng(tl), m.layerPointToLatLng(tl.add([W, H]))); L.DomUtil.setTransform(c, tl, 1);
    c.width = Math.round(W * q); c.height = Math.round(H * q); c.style.width = W + 'px'; c.style.height = H + 'px';
    const g = c.getContext('2d'), S = 2 ** z, o = m.getPixelOrigin().add(tl), X = x => x * S - o.x, Y = y => y * S - o.y, x0 = o.x / S, y0 = o.y / S, x1 = (o.x + W) / S, y1 = (o.y + H) / S, met = 256 * S / (40075016.7 * Math.cos(20.83 * rad));   // điểm ảnh trên một mét
    const thay = b => b[2] > x0 && b[0] < x1 && b[3] > y0 && b[1] < y1, ve = r => { g.moveTo(X(r[0]), Y(r[1])); for (let i = 2; i < r.length; i += 2) g.lineTo(X(r[i]), Y(r[i + 1])); g.closePath() };
    g.setTransform(q, 0, 0, q, 0, 0); g.lineJoin = 'round';
    if (K.mb) {
      g.globalAlpha = K.do; g.beginPath(); ve(D.u); g.fillStyle = NEN.dat; g.fill();
      let k0 = null; for (const p of D.nen) { if (!thay(p.b)) continue; if (p.k !== k0) { if (k0) g.fill('evenodd'); g.beginPath(); g.fillStyle = NEN[k0 = p.k] } p.rs.forEach(ve) } if (k0) g.fill('evenodd');
      g.beginPath(); ve(D.u); g.strokeStyle = '#5b8a36'; g.lineWidth = Math.max(1, met * 2); g.stroke(); g.globalAlpha = 1;
    }
    if (K.hienLo) {
      const dam = K.mb ? 1 : z >= 18 ? .8 : .66, net = Math.min(1.4, Math.max(.35, met * .22));
      for (const d of D.day) { if (!thay(d.b)) continue; const on = K.sang(d.khu, d.mau); g.globalAlpha = on ? dam : K.mb ? .18 : .12; g.beginPath(); d.rs.forEach(ve); g.fillStyle = MAU[d.mau]; g.fill('evenodd'); g.globalAlpha *= .8; g.strokeStyle = '#33383d'; g.lineWidth = net; g.stroke() }
      const thay_ = D.lo.filter(l => thay(l.b)), keNet = met > .42;
      for (const mau in MAU) for (const on of [true, false]) { const ds = thay_.filter(l => l.mau === mau && K.sang(l.khu, l.mau) === on); if (!ds.length) continue; g.globalAlpha = on ? dam : .62; g.beginPath(); ds.forEach(l => ve(l.r)); g.fillStyle = on ? MAU[mau] : '#fff'; g.fill(); if (keNet) { g.globalAlpha = on ? .85 : .45; g.strokeStyle = '#33383d'; g.lineWidth = net; g.stroke() } }
      g.globalAlpha = 1;
      if (K.chon) { g.beginPath(); ve(K.chon.r); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#e31b23'; g.lineWidth = Math.min(4, Math.max(2.5, met * .5)); g.stroke() }
      // chữ: mã căn trước, đủ chỗ thì thêm diện tích
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const l of thay_) {
        const a = l.dai * S, b = l.rong * S, n = l.ma.length, hai = Math.min(b * .4, a / (Math.max(n, String(l.dt).length + 3) * .64), 15); let f = hai, t2 = hai >= 7.2;
        if (!t2) { f = Math.min(b * .74, a / (n * .66), 11); if (f < 7.4) continue }
        g.save(); g.translate(X(l.cx), Y(l.cy)); g.rotate(l.g); g.fillStyle = l === K.chon ? '#c8101a' : '#15181b'; g.font = `700 ${f}px "Be Vietnam Pro",Arial,sans-serif`;
        if (t2) { g.fillText(l.ma, 0, -f * .48); g.font = `500 ${f * .95}px "Be Vietnam Pro",Arial,sans-serif`; g.fillText(String(l.dt).replace('.', ',') + ' m²', 0, f * .56) } else g.fillText(l.ma, 0, f * .06);
        g.restore();
      }
    }
    if (K.mb || z >= 17) { g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const d of D.duong) { const f = Math.min(d.to ? 19 : 14, met * Math.min(d.w * .42, d.to ? 11 : 7)); if (f < (d.to ? 8.5 : 8) || d.x < x0 || d.x > x1 || d.y < y0 || d.y > y1) continue; g.save(); g.translate(X(d.x), Y(d.y)); g.rotate(d.g); g.font = `600 ${f}px "Be Vietnam Pro",Arial,sans-serif`; g.lineWidth = f * .28; g.strokeStyle = K.mb ? '#ffffffe6' : '#000000b0'; g.fillStyle = K.mb ? '#3b4045' : '#fff'; g.strokeText(d.t, 0, 0); g.fillText(d.t, 0, 0); g.restore() } }
  }
});
