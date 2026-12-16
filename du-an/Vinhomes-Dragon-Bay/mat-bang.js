// Lớp "Mặt bằng" vẽ bằng nét (canvas) từ mat-bang.json nên phóng cỡ nào cũng nét.
// Toạ độ trong file là toạ độ sơ đồ gốc; T đổi sang mercator: X = a·x + c·y + e, Y = b·x + d·y + f.
const MAU_KHU = { PG: '#a5c3b1', HG: '#86a9d6', MG: '#dcb9ad' }, CHU = '"Be Vietnam Pro",system-ui,sans-serif', R = 20037508.342789244;
const CAY = [['#b5d98a', '#7fae55', '#3f6b35'], ['#6fae5c', '#3f7f3c', '#234f27'], ['#d9b06a', '#a8793a', '#6b4a22'], ['#8ccf6a', '#4f9a3f', '#2c6328'], ['#5fa653', '#2f6f35', '#1b4522'], 0, ['#ffc383', '#f29b4b', '#7a4a1e']];
const duong = p => { const d = new Path2D(); for (let i = 0; i < p.length; i += 2) d[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); return d }, kin = p => { const d = duong(p); d.closePath(); return d };
export default async function (map, opt) {
  const [D] = await Promise.all([fetch('mat-bang.json?v=1').then(r => r.json()), document.fonts ? Promise.all(['700', '800'].map(w => document.fonts.load(w + ' 16px "Be Vietnam Pro"', 'MG01').catch(() => 0))) : 0]);
  const P = { dat: kin(D.dat), he: D.he.map(kin), dai: D.dai.map(kin), ho: D.ho.map(kin), club: kin(D.club), khoi: D.khoi.map(x => [MAU_KHU[x[0].slice(0, 2)], kin(x[1])]), lo: new Path2D(), duong: D.duong.map(duong), ve: D.ve.map(x => [x[0], x[1], x[2], x[4] ? kin(x[3]) : duong(x[3])]) };
  D.lo.forEach(l => P.lo.addPath(kin(l[2])));
  const [a, b, c, d, e, f] = D.T, tl = Math.hypot(a, b); // mét mercator cho một đơn vị sơ đồ
  const anhCay = new Map(), cay = (k, r) => { // mỗi loại cây vẽ sẵn một lần cho mỗi cỡ
    const id = k + '_' + Math.round(r); if (anhCay.has(id)) return anhCay.get(id);
    const n = Math.ceil(r * 2.5), o = document.createElement('canvas'), g = o.getContext('2d'), m = CAY[k]; o.width = o.height = n; g.translate(n / 2, n / 2);
    const dia = (x, y, s, mau) => { g.beginPath(); g.arc(x, y, s, 0, 7); g.fillStyle = mau; g.fill() };
    dia(r * .1, r * .13, r, 'rgba(30,45,25,.35)');
    if (k === 3 || k === 4) { for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.beginPath(); g.ellipse(r * .52, 0, r * .48, r * .24, 0, 0, 7); g.fillStyle = i % 2 ? m[0] : m[1]; g.fill(); g.restore() } dia(0, 0, r * .16, m[2]) }
    else { dia(0, 0, r, m[2]); dia(0, 0, r * .9, m[1]); dia(-r * .17, -r * .19, r * .62, m[0]); if (k === 2 || k === 6) { g.strokeStyle = m[2]; g.lineWidth = Math.max(.6, r * .08); for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3 + .3; g.beginPath(); g.moveTo(Math.cos(t) * r * .7, Math.sin(t) * r * .7); g.lineTo(-Math.cos(t) * r * .7, -Math.sin(t) * r * .7); g.stroke() } } }
    anhCay.set(id, o); return o;
  };
  const Lop = L.GridLayer.extend({
    createTile(q) {
      const n = this.getTileSize().x, hs = Math.max(1.5, Math.min(2.5, (devicePixelRatio || 1) * 1.25)), o = document.createElement('canvas'), g = o.getContext('2d'); o.width = o.height = Math.ceil((n + 1) * hs); // thừa 1px để hai ô gối nhau, không lộ vệt
      const s = 256 * 2 ** q.z / (2 * R) * hs, N = o.width; // điểm ảnh trên một mét mercator
      const M = [a * s, -b * s, c * s, -d * s, (e + R) * s - q.x * n * hs, (R - f) * s - q.y * n * hs], u = tl * s, px = v => v * hs / u, X = (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
      const to = (p, m) => { g.fillStyle = m; g.fill(p) }, net = (p, m, w) => { g.strokeStyle = m; g.lineWidth = Math.max(w, px(.6)); g.stroke(p) };
      g.setTransform(...M); g.lineJoin = g.lineCap = 'round';
      to(P.dat, '#e7e8e6'); net(P.dat, '#a9adab', .6);
      g.setLineDash([3.2, 3.2]); g.lineCap = 'butt'; P.duong.forEach(p => net(p, '#fff', .75)); g.setLineDash([]); g.lineCap = 'round';
      P.he.forEach(p => { to(p, '#f8f1dd'); net(p, '#8d8a7c', .4) }); P.dai.forEach(p => { to(p, '#d3e0ae'); net(p, '#8d8a7c', .4) });
      P.ho.forEach(p => { to(p, '#54a5d8'); net(p, '#6b7480', .7) });
      const tron = t => { g.beginPath(); g.arc(t[3], t[4], t[5], 0, 7); if (t[0]) { g.fillStyle = t[0]; g.fill() } g.strokeStyle = t[1]; g.lineWidth = Math.max(t[2], px(.5)); g.stroke() };
      P.ve.forEach(x => { if (x[0]) to(x[3], x[0]); net(x[3], x[1], x[2]) }); D.tron.forEach(tron);
      P.khoi.forEach(x => to(x[1], x[0])); to(P.club, '#efe6da');
      net(P.lo, 'rgba(35,42,48,.75)', .28); net(P.club, 'rgba(35,42,48,.75)', .28); P.khoi.forEach(x => net(x[1], '#23292e', .8));
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (const t of D.cay) { const [x, y] = X(t[0], t[1]), r = t[3] * u; if (x < -r * 1.3 || y < -r * 1.3 || x > N + r * 1.3 || y > N + r * 1.3) continue; const i = cay(t[2], r); g.drawImage(i, x - i.width / 2, y - i.height / 2) }
      // chữ trong lô: gần thì mã đầy đủ và mẫu nhà, xa thì số căn
      const m1 = u / tl, day = 2.15 * m1, xa = 4.2 * m1, gan = day >= 8.2 * hs; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#14181b';
      if (gan || xa >= 6.5 * hs) for (const l of D.lo) {
        const [x, y] = X(l[3], l[4]), k = 11 * m1; if (x < -k || y < -k || x > N + k || y > N + k) continue;
        const co = Math.cos(l[5]), si = Math.sin(l[5]); let w = Math.atan2(M[1] * co + M[3] * si, M[0] * co + M[2] * si); while (w > 1.58) w -= Math.PI; while (w < -1.56) w += Math.PI;
        g.save(); g.translate(x, y); g.rotate(w);
        if (gan) { const h = Math.min(day, 17 * hs); g.font = `800 ${h}px ${CHU}`; g.fillText(l[0], 0, -h * .56); g.font = `600 ${h * .84}px ${CHU}`; g.fillText(l[1], 0, h * .58) } else { g.font = `700 ${Math.min(xa, 13 * hs)}px ${CHU}`; g.fillText(l[0].slice(5), 0, 0) }
        g.restore();
      }
      if (q.z >= 17) { const h = 13 * hs; g.font = `800 ${h}px ${CHU}`; for (const t of D.nhan) { const [x, y] = X(t[1], t[2]), w = g.measureText(t[0]).width + h * 1.1; if (x < -w || y < -h * 2 || x > N + w || y > N + h * 2) continue; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - h * .85, w, h * 1.7, h * .4) : g.rect(x - w / 2, y - h * .85, w, h * 1.7); g.fillStyle = '#23292e'; g.fill(); g.fillStyle = '#fff'; g.fillText(t[0], x, y + h * .05) } }
      return o;
    }
  });
  return new Lop(opt);
}
