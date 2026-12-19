// Sa bàn Masteri Grand Avenue – Vinhomes Global Gate Cổ Loa: tòa The Sunset (S2, mã A2) và The Sunrise (S1, mã B2), 23 căn một tầng.
// mat-bang.json: viền trục căn vẽ lại theo mặt bằng tầng điển hình của chủ đầu tư (tools/build_grand_avenue.py), loại căn,
//   diện tích thông thủy, tim tường, hướng, view theo từng khối tầng của bảng tầng.
// quy-hang.json: quỹ căn, do tools/auto_sync_grand_avenue.py ghi mỗi 5 phút.
const $ = id => document.getElementById(id), D = document;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const track = (e, d) => { try { window.__track && window.__track(e, d) } catch (_) { } };
const TOA = ['A2', 'B2'], TEN_T = { A2: 'The Sunset', B2: 'The Sunrise' }, SO_T = { A2: 'S2', B2: 'S1' };
const TEN = { con: 'Còn hàng', check: 'Check admin', ban: 'Đã bán', ngoai: 'Chưa có trong quỹ' };
const so1 = (x, n) => x.toLocaleString('vi-VN', { minimumFractionDigits: n, maximumFractionDigits: n });
const ty = d => so1(d / 1e9, 2), tyF = d => (d / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 3 }) + ' tỷ', dong = d => d.toLocaleString('vi-VN') + ' đ', m2 = v => v == null ? '' : v.toLocaleString('vi-VN') + ' m²';
const HUONG = { 'ĐN': 'Đông Nam', 'ĐB': 'Đông Bắc', 'TN': 'Tây Nam', 'TB': 'Tây Bắc' };
const tenHuong = h => String(h || '').split('-').map(x => HUONG[x.trim()] || x).filter((x, i, a) => a.indexOf(x) === i).join(' – ');

let tap = null, lan = 0;   // tap: căn khớp thanh lọc (assets/loc-can.js), null là không lọc
const stL = c => tap && !tap.has(c.ma) && (c.st === 'con' || c.st === 'check') ? 'ngoai' : c.st;
let MB, Q, TANG, vw = '3', toa = '', chiCon = false, tang = '20', chon = null, gToa = 'A2', moHet = false;
const so = f => +f;
// mã căn A2-19-14 -> tòa, tầng, căn, trục (A2.14). Tầng 27 đánh số lại 01-14, quy về trục của tầng điển hình.
function tach(ma) {
  const m = /^(A2|B2)-(\d{2})-(\d{2})$/.exec(ma); if (!m) return null;
  const truc = m[2] === '27' ? (MB.t27[m[1]][m[3]] && m[1] + '.' + MB.t27[m[1]][m[3]]) : m[1] + '.' + m[3];
  return truc && { toa: m[1], tang: m[2], can: m[3], truc };
}
let NGUOC27 = {};
const maCua = (truc, f) => { const [t, u] = truc.split('.'); if (f !== '27') return `${t}-${f}-${u}`; const k = NGUOC27[t][u]; return k ? `${t}-27-${k}` : null };
const ts = ma => { const t = tach(ma); return t ? ((MB.thong_so[t.toa] || {})[t.tang] || {})[t.can] || {} : {} };
function can(ma) {                                                   // trạng thái + thông số 1 căn
  for (const [k, t] of [['available', 'con'], ['check', 'check'], ['sold', 'ban']]) if (Q[k][ma]) return { ma, st: t, ...Q[k][ma] };
  return { ma, st: 'ngoai' };
}
const loaiCua = (ma, c) => c.loai || ts(ma).l || '', dtCua = (ma, c) => c.dt || ts(ma).tt;
const trucTang = f => Object.keys(MB.can).filter(t => maCua(t, f));      // trục có căn ở tầng f

/* ───────── Mặt bằng 2D: vẽ vector, chữ luôn nét ───────── */
const CO = { con: ['#15803d', .42], check: ['#f5b301', .5], ban: ['#5d6166', .5], ngoai: ['#fff', 1] };
const dg = p => p.map(q => q.join(',')).join(' ');
function lopCan(f, hl, gon) {
  return trucTang(f).map(t => {
    const ma = maCua(t, f), c = can(ma), [mau, mo] = CO[stL(c)], mo2 = !gon && ((toa && !t.startsWith(toa)) || (chiCon && c.st !== 'con' && c.st !== 'check'));
    return `<g class="u" data-ma="${ma}"${mo2 ? ' opacity=".35"' : ''}><polygon points="${dg(MB.can[t].p)}" fill="${mau}" fill-opacity="${mo}" stroke="${ma === hl ? '#e31b23' : '#3a3f44'}" stroke-width="${ma === hl ? 9 : 3}" stroke-linejoin="round"/></g>`;
  }).join('');
}
const nenLoi = () => MB.loi.map(p => `<polygon points="${dg(p)}" fill="#d9dcdf" stroke="#9ea3a8" stroke-width="2"/>`).join('');
const tenToa2 = () => TOA.map(k => { const ys = Object.entries(MB.can).filter(([t]) => t.startsWith(k)).flatMap(([, u]) => u.p.map(q => q[1])), y = k === 'A2' ? Math.min(...ys) - 40 : Math.max(...ys) + 90; return `<text x="600" y="${y}" font-size="64" font-weight="800" fill="#1d2023" text-anchor="middle">${TEN_T[k]} · tòa ${SO_T[k]}</text>` }).join('');
const laBan = () => { const a = MB.bac * Math.PI / 180, x = 330, y = 1365, r = 70; return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#fff" stroke="#9ea3a8" stroke-width="3"/><path d="M0 ${-r + 12} L14 10 L0 0 L-14 10Z" fill="#e31b23" transform="rotate(${MB.bac})"/><text x="${Math.sin(a) * (r + 26)}" y="${-Math.cos(a) * (r + 26) + 12}" font-size="34" font-weight="800" fill="#e31b23">B</text></g>` };
let NN2 = null;
function nhan2() { const v = $('v2'); NN2 ||= NhanNgoai.tao(v, { chon: ma => mo(ma) }); const ds = trucTang(tang).filter(t => !toa || t.startsWith(toa));
  NN2.dat([tang, chon, toa, chiCon, lan, Q.updated].join('|'), ds.map(t => { const ma = maCua(t, tang), c = can(ma), ban = c.st === 'con' || c.st === 'check'; return { ma, ten: ma, phu: m2(dtCua(ma, c)) + (c.gia && c.st !== 'ban' ? `</i><i>${ty(c.gia)} tỷ` : c.st === 'ban' ? '</i><i>Đã bán' : ''), tt: stL(c) === 'ngoai' ? '' : c.st, mo: chiCon && !ban, on: ma === chon, uu: ma === chon ? 9 : c.st === 'con' ? 5 : c.st === 'check' ? 4 : c.st === 'ban' ? 2 : 1, p: MB.can[t].p } }), MB.loi);
  const r = khung2(); NN2.xep(p => [(p[0] - VB.x) / VB.w * r.width, (p[1] - VB.y) / VB.h * r.height]) }
const VB = { x: 0, y: 0, w: 1200, h: 2730 }; let henN = 0;
const khung2 = () => $('v2').getBoundingClientRect();
function datVB() { const s = $('v2').firstElementChild; if (!s) return; s.setAttribute('viewBox', `${VB.x} ${VB.y} ${VB.w} ${VB.h}`); if (!henN) henN = requestAnimationFrame(() => { henN = 0; nhan2() }) }
function vua2(t) {                                                   // đưa 2 tòa hoặc 1 tòa vào vừa khung nhìn
  const r = khung2(); if (!r.width) return;
  const ds = Object.entries(MB.can).filter(([k]) => !t || k.startsWith(t)).flatMap(([, u]) => u.p), x0 = Math.min(...ds.map(p => p[0])) - 160, x1 = Math.max(...ds.map(p => p[0])) + 160, y0 = Math.min(...ds.map(p => p[1])) - 90, y1 = Math.max(...ds.map(p => p[1])) + 90;
  const tren = r.width < 700 ? 150 : 170, duoi = 100, a = r.width / Math.max(120, r.height - tren - duoi), k = Math.max(x1 - x0, (y1 - y0) * a) / r.width;
  VB.w = r.width * k; VB.h = r.height * k; VB.x = (x0 + x1 - VB.w) / 2; VB.y = (y0 + y1) / 2 - (tren + (r.height - tren - duoi) / 2) * k; datVB();
}
function ve2() {
  const v = $('v2'); if (!v.firstElementChild) v.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mặt bằng tầng"><g class="nen">${nenLoi()}${tenToa2()}${laBan()}</g><g class="lop"></g></svg>`;
  v.querySelector('.lop').innerHTML = lopCan(tang, chon); datVB();
  $('tangs').innerHTML = TANG.map(f => { const n = Object.keys(Q.available).filter(m => m.slice(3, 5) === f && (!toa || m.startsWith(toa))).length; return `<button type="button" data-f="${f}" class="${f === tang ? 'on' : ''}${n ? '' : ' k'}" aria-label="Tầng ${f}, còn ${n} căn">${f}<small>${n || '–'}</small></button>` }).join('');
}
function phong(f, cx, cy) { const r = khung2(), w = Math.min(4000, Math.max(160, VB.w * f)); f = w / VB.w; const px = VB.x + (cx - r.left) / r.width * VB.w, py = VB.y + (cy - r.top) / r.height * VB.h; VB.x = px - (px - VB.x) * f; VB.y = py - (py - VB.y) * f; VB.w = w; VB.h *= f; datVB() }
{
  const v = $('v2'), P = new Map(); let di = 0, kc = 0;
  v.addEventListener('wheel', e => { e.preventDefault(); phong(Math.exp(e.deltaY * .0015), e.clientX, e.clientY) }, { passive: false });
  v.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); di = P.size > 1 ? 99 : 0; kc = 0 });
  addEventListener('pointermove', e => { const a = P.get(e.pointerId); if (!a) return; const b = [e.clientX, e.clientY], r = khung2(); P.set(e.pointerId, b);
    if (P.size === 1) { di += Math.hypot(b[0] - a[0], b[1] - a[1]); if (di > 5) { VB.x -= (b[0] - a[0]) / r.width * VB.w; VB.y -= (b[1] - a[1]) / r.height * VB.h; datVB() } }
    else { const [p, q] = [...P.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (kc) phong(kc / d, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); kc = d } });
  const het = e => { if (!P.delete(e.pointerId)) return; kc = 0 }; addEventListener('pointerup', het); addEventListener('pointercancel', het);
  v.addEventListener('click', e => { const g = e.target.closest('.u'); if (g && di <= 5) mo(g.dataset.ma) });
}

/* ───────── 3D: mỗi trục căn là một khối theo viền mặt bằng, xếp theo tầng thật ───────── */
const S = .0435, CX = 600, CZ = 1365, FH = 3.3, Y3 = 9.2, MAU = { con: 0x16934a, check: 0xf5b301, ban: 0x85888d, ngoai: 0xcfd8de };
const yT = n => Y3 + (n - 3) * FH;
let T = null, cho3 = null;
const init3 = () => cho3 || (cho3 = dung3());
async function dung3() {
  const THREE = await import('three'), { OrbitControls } = await import('three/addons/controls/OrbitControls.js'), { mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js');
  const box = $('v3'), r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); box.append(r.domElement);
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0xdde8ee); sc.fog = new THREE.Fog(0xdde8ee, 700, 2200);
  const cam = new THREE.PerspectiveCamera(36, 1, 2, 5000), ctl = new OrbitControls(cam, r.domElement);
  ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.maxPolarAngle = Math.PI * .485; ctl.minDistance = 30; ctl.maxDistance = 900;
  sc.add(new THREE.HemisphereLight(0xffffff, 0x9fb08a, 1.9)); const sun = new THREE.DirectionalLight(0xfff3df, 2.1); sun.position.set(-120, 190, 160); sc.add(sun);
  const lam = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const day = (pts, h, co = 1) => { const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((mx + (x - mx) * co - CX) * S, -(my + (y - my) * co - CZ) * S))), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g };
  const M = new THREE.Matrix4();
  // nền, sân vườn nội khu, bể bơi giữa hai tòa
  const g0 = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), lam(0xb7c4ad)); g0.rotation.x = -Math.PI / 2; g0.position.y = -.2; sc.add(g0);
  const hop = (x0, x1, z0, z1, y0, y1, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), lam(c)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); sc.add(m); return m };
  hop(-30, 30, -60, 60, -.15, .05, 0xd8d2c4); hop(-18, 12, -9, 9, 0, .25, 0x3fb4d0);
  const tatCa = Object.keys(MB.can), trucs = tatCa, N = TANG.length;
  // khối đế tầng 1-2 và mái: mặt sàn cả tòa
  const viTo = TOA.map(k => tatCa.filter(t => t.startsWith(k)).map(t => MB.can[t].p).concat(MB.loi.filter((p, i) => (i < MB.loi.length / 2) === (k === 'A2'))));
  const deG = mergeGeometries(viTo.flat().map(p => day(p, Y3 - .1, 1.02))), de = new THREE.Mesh(deG, lam(0xc9bfae)); sc.add(de);
  const kinh = lam(0xffffff), khoi = [];
  for (const t of trucs) { const im = new THREE.InstancedMesh(day(MB.can[t].p, FH - .42, .985), kinh, N); im.userData.t = t; im.frustumCulled = false; sc.add(im); khoi.push(im) }
  const tatTang = [...TANG.map(so), 13, 44, 45, 46], sanG = mergeGeometries(viTo.flat().map(p => day(p, .42, 1.012))), san = new THREE.InstancedMesh(sanG, lam(0xfbf6ea), tatTang.length); san.frustumCulled = false; sc.add(san);
  const loi = new THREE.Mesh(mergeGeometries(MB.loi.map(p => day(p, 1))), lam(0xb8b2a6)); sc.add(loi);
  const gTren = mergeGeometries(trucs.map(t => day(MB.can[t].p, FH - .42, .9))), t13 = new THREE.Mesh(gTren, lam(0x8a5c3c)); t13.position.y = yT(13) + .42; sc.add(t13);   // tầng 13 tiện ích
  const tren = [44, 45].map(n => { const m = new THREE.Mesh(mergeGeometries(trucs.map(t => day(MB.can[t].p, FH - .42, .985))), lam(0xcfd6da)); m.position.y = yT(n) + .42; m.userData.n = n; sc.add(m); return m });
  // nhãn
  const nhan = (txt, nen, chu, w = 18, dt = false) => { const c = D.createElement('canvas'); const x = c.getContext('2d'), ft = '800 60px "Be Vietnam Pro",sans-serif'; x.font = ft; c.width = Math.ceil(x.measureText(txt).width) + 44; c.height = 88; x.font = ft; x.fillStyle = nen; x.beginPath(); x.roundRect ? x.roundRect(0, 0, c.width, 88, 18) : x.rect(0, 0, c.width, 88); x.fill(); x.fillStyle = chu; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, c.width / 2, 47);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: dt, transparent: true, fog: false })); s.scale.set(w, w * 88 / c.width, 1); s.renderOrder = 5; return s };
  const ten = TOA.map(k => { const ds = trucs.filter(t => t.startsWith(k)).map(t => MB.can[t].o), s = nhan(TEN_T[k] + ' · ' + SO_T[k], '#1d2023', '#fff', 26); s.position.set((ds.reduce((a, o) => a + o[0], 0) / ds.length - CX) * S, 0, (ds.reduce((a, o) => a + o[1], 0) / ds.length - CZ) * S); s.userData.k = k; sc.add(s); return s });
  const giaN = new THREE.Group(); sc.add(giaN);
  const vien = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xe31b23, depthTest: false })); vien.renderOrder = 6; vien.visible = false; sc.add(vien);
  T = { THREE, r, sc, cam, ctl, khoi, san, loi, t13, tren, ten, giaN, nhan, vien, M, tatTang, day, can: true };
  const co = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); T.can = true };
  new ResizeObserver(co).observe(box); co(); ctl.addEventListener('change', () => T.can = true);
  const ray = new THREE.Raycaster(), p = new THREE.Vector2(); let xuong = null;
  const tim = e => { const b = r.domElement.getBoundingClientRect(); p.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(p, cam); const h = ray.intersectObjects(khoi, false)[0]; return h ? maCua(h.object.userData.t, TANG[h.instanceId]) : null };
  r.domElement.addEventListener('pointerdown', e => xuong = [e.clientX, e.clientY]);
  r.domElement.addEventListener('pointerup', e => { if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 6) return; const ma = tim(e); if (ma) mo(ma) });
  let hx = 0; r.domElement.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || hx) return; hx = requestAnimationFrame(() => { hx = 0; const ma = tim(e), t = $('tip'); r.domElement.style.cursor = ma ? 'pointer' : 'grab'; if (!ma) { t.style.display = 'none'; return }
    const c = can(ma), b = $('g3').getBoundingClientRect(); t.innerHTML = `<b>${ma}</b> ${esc(loaiCua(ma, c))}, ${m2(dtCua(ma, c))}<br>${TEN[c.st]}${c.gia && c.st !== 'ban' ? ': ' + tyF(c.gia) : ''}`; t.style.display = 'block'; t.style.left = Math.min(b.width - 110, Math.max(110, e.clientX - b.left)) + 'px'; t.style.top = Math.max(70, e.clientY - b.top) + 'px' }) });
  r.domElement.addEventListener('pointerleave', () => $('tip').style.display = 'none');
  let thay = true; new IntersectionObserver(d => thay = d[0].isIntersecting).observe(box);
  (function v() { requestAnimationFrame(v); if (vw !== '3' || !thay) return; ctl.update(); if (T.can) { T.can = false; r.render(sc, cam) } })();
  to3(); vua3(); return T;
}
function vua3() {                                                   // góc nhìn chéo từ phía Đông Nam
  if (!T) return; const { cam, ctl } = T, a = cam.aspect, t = Math.tan(cam.fov * Math.PI / 360), n = +$('cut').value, cao = yT(n) + 4;
  const ds = Object.entries(MB.can).filter(([k]) => !toa || k.startsWith(toa)).flatMap(([, u]) => u.p), xs = ds.map(p => (p[0] - CX) * S), zs = ds.map(p => (p[1] - CZ) * S);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2, rong = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) + 12;
  const thap = n < 43, d = Math.max((rong / 2 * 1.15) / (t * Math.min(a, 1.4)), (cao * .58 + 14) / t) * 1.08 + 30, g = thap ? .8 : .3, l = .95;
  ctl.target.set(cx, thap ? cao * .8 : cao * .5, cz); cam.position.set(cx + Math.sin(l) * Math.cos(g) * d, ctl.target.y + Math.sin(g) * d, cz + Math.cos(l) * Math.cos(g) * d); ctl.update(); T.can = true;
}
function to3() {
  if (!T || !Q) return; const { THREE, khoi, san, loi, t13, tren, ten, giaN, nhan, vien, M, tatTang, day } = T, n = +$('cut').value, mau = new THREE.Color(), an = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const im of khoi) { const t = im.userData.t; TANG.forEach((f, i) => { const ma = maCua(t, f), c = ma ? can(ma) : null, k = so(f), hien = c && k <= n && (!toa || t.startsWith(toa)) && (!chiCon || c.st === 'con' || c.st === 'check'); im.setMatrixAt(i, hien ? M.makeTranslation(0, yT(k) + .42, 0) : an); im.setColorAt(i, mau.setHex(MAU[c ? stL(c) : 'ngoai'])) }); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere() }
  tatTang.forEach((k, i) => san.setMatrixAt(i, k <= n + 1 ? M.makeTranslation(0, yT(k), 0) : an)); san.instanceMatrix.needsUpdate = true; san.computeBoundingSphere();
  const mo = chiCon || toa; san.material.transparent = !!mo; san.material.opacity = mo ? .05 : 1; san.material.depthWrite = !mo; san.material.needsUpdate = true;
  loi.scale.y = yT(Math.min(n, 45)) + FH - .5 - Y3; loi.position.y = Y3; loi.material.transparent = !!mo; loi.material.opacity = mo ? .06 : 1; loi.material.depthWrite = !mo; loi.material.needsUpdate = true;
  t13.visible = n >= 13 && !mo; tren.forEach(m => m.visible = n >= 43 && !mo);
  ten.forEach(s => { s.position.y = yT(n) + FH + 10; s.visible = !toa && n >= 43 });
  giaN.children.slice().forEach(s => { s.material.map.dispose(); s.material.dispose(); giaN.remove(s) });
  const f = TANG.find(x => so(x) === n); if (f && n < 43) for (const t of trucTang(f)) { if (toa && !t.startsWith(toa)) continue; const c = can(maCua(t, f)); if ((c.st !== 'con' && c.st !== 'check') || !c.gia) continue; const s = nhan(ty(c.gia), c.st === 'con' ? '#15803d' : '#f5b301', c.st === 'con' ? '#fff' : '#1d2023', 5.4, false); const o = MB.can[t].o; s.position.set((o[0] - CX) * S, yT(n) + FH + 1.6, (o[1] - CZ) * S); giaN.add(s) }
  const c = chon && tach(chon); vien.visible = !!c && so(c.tang) <= n; if (c) { vien.geometry.dispose(); vien.geometry = new THREE.EdgesGeometry(day(MB.can[c.truc].p, FH, 1.02), 30); vien.position.y = yT(so(c.tang)) }
  T.can = true;
}

/* ───────── Thẻ căn ───────── */
function mo(ma, tu) {                                             // tu: chọn từ danh sách / ô tìm → đưa sa bàn tới đúng tầng, đúng tòa
  const t = tach(ma); if (!t || !MB.can[t.truc] || !TANG.includes(t.tang)) return false;
  const u = MB.can[t.truc], c = can(ma), s = ts(ma), dt = dtCua(ma, c), hien = c.gia && c.st !== 'ban'; chon = ma;
  $('cTag').textContent = TEN[c.st]; $('cTag').className = 'tag ' + c.st; $('cMa').textContent = ma;
  $('cGia').innerHTML = hien ? `${tyF(c.gia)}<small>Giá tạm tính phương án vay, gồm VAT và KPBT. Khoảng ${Math.round(c.gia / dt / 1e6).toLocaleString('vi-VN')} triệu/m² thông thủy</small>` : '';
  const dl = [['Tòa', `${TEN_T[t.toa]} (${SO_T[t.toa]}), tầng ${t.tang}`], ['Loại căn', loaiCua(ma, c)], ['Diện tích thông thủy', m2(dt)], ...(s.tim ? [['Diện tích tim tường', m2(s.tim)]] : []),
    ...(u.h ? [['Hướng ban công', tenHuong(u.h)]] : []), ...(u.v ? [['View', u.v]] : []),
    ...(hien && c.gia_cv ? [['Giá chưa VAT và KPBT', dong(c.gia_cv)]] : []), ...(hien && c.tttd ? [['Thanh toán tiến độ (tạm tính)', dong(c.tttd)]] : []), ...(hien && c.tts ? [['Thanh toán sớm (tạm tính)', dong(c.tts)]] : [])];
  $('cDl').innerHTML = dl.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('cNote').textContent = { con: 'Giá tạm tính theo bảng hàng, chưa trừ ưu đãi theo chính sách bán hàng hiện hành.', check: 'Căn này có trong danh sách giá nhưng chưa thấy trên bảng tầng. Giá là giá ghi nhận gần nhất, cần hỏi lại trước khi tư vấn.', ban: 'Căn này đã bán. Nhắn Zalo để tìm căn cùng trục hoặc cùng tầm giá.', ngoai: 'Căn chưa có trong quỹ hàng hiện tại. Loại căn và diện tích theo bảng tầng của chủ đầu tư.' }[c.st] + (t.tang === '27' ? ' Tầng 27 có 14 căn, số căn đánh lại từ 01 đến 14.' : '');
  const ps = MB.can, xs = u.p.map(p => p[0]), ys = u.p.map(p => p[1]), ben = Object.entries(ps).filter(([k]) => k.startsWith(t.toa)).flatMap(([, v]) => v.p), bx0 = Math.min(...ben.map(p => p[0])) - 30, bx1 = Math.max(...ben.map(p => p[0])) + 30, by0 = Math.min(...ben.map(p => p[1])) - 30, by1 = Math.max(...ben.map(p => p[1])) + 30;
  $('cVt').innerHTML = `<svg viewBox="${bx0} ${by0} ${bx1 - bx0} ${by1 - by0}" role="img" aria-label="Vị trí căn ${ma} trên mặt bằng tầng">${nenLoi()}${Object.entries(ps).filter(([k]) => k.startsWith(t.toa)).map(([k, v]) => `<polygon points="${dg(v.p)}" fill="${k === t.truc ? '#e31b23' : '#fff'}" fill-opacity="${k === t.truc ? .3 : 1}" stroke="#3a3f44" stroke-width="3"/>`).join('')}<polygon points="${dg(u.p)}" fill="none" stroke="#e31b23" stroke-width="10" stroke-linejoin="round"/></svg>`;
  $('card').hidden = false;
  if (tang !== t.tang) tang = t.tang; if (toa && toa !== t.toa) datToa('', true); if (tu || +$('cut').value < so(t.tang)) { $('cut').value = so(t.tang); doCut(); cao = false; if (tu) datToa(t.toa, true); vua3() }
  ve2(); if (tu && vw === '2') vua2(t.toa); to3(); if (vw === '2') giuaTang(); track('xem_can', { code: ma }); return true;
}
$('card').querySelector('.x').onclick = () => { $('card').hidden = true; chon = null; ve2(); to3() };

/* ───────── Danh sách, bảng tầng ───────── */
function veDs() {
  const L = $('lL').value, H = $('lH').value, t = $('lT').value, s = $('lS').value;
  let ds = [...Object.keys(Q.available), ...Object.keys(Q.check)].map(can).filter(c => tach(c.ma) && (!t || c.ma.startsWith(t)) && (!L || loaiCua(c.ma, c) === L) && (!H || (MB.can[tach(c.ma).truc].h || '').split('-').includes(H)));
  const g = c => c.gia || 9e12; ds.sort((a, b) => (a.st === 'check') - (b.st === 'check') || (s === 'gia2' ? g(b) - g(a) : s === 'dg' ? g(a) / dtCua(a.ma, a) - g(b) / dtCua(b.ma, b) : s === 'tang' ? so(b.tang) - so(a.tang) || g(a) - g(b) : g(a) - g(b)));
  const n = moHet ? ds.length : 24;
  $('ds').innerHTML = ds.length ? ds.slice(0, n).map(c => { const u = MB.can[tach(c.ma).truc], dt = dtCua(c.ma, c); return `<button type="button" data-ma="${c.ma}"><b>${c.ma}</b><span>${esc(loaiCua(c.ma, c))}, ${m2(dt)}<small>${u.h ? 'Hướng ' + esc(u.h) : ''} ${c.st === 'check' ? '<em>Check admin</em>' : ''}</small></span><span class="g">${c.gia ? ty(c.gia) + ' tỷ<small>' + Math.round(c.gia / dt / 1e6) + ' tr/m²</small>' : 'Liên hệ'}</span></button>` }).join('') : '<div class="load">Không có căn nào khớp bộ lọc. Thử bỏ bớt điều kiện.</div>';
  $('them').hidden = ds.length <= n; $('them').textContent = `Xem tất cả ${ds.length} căn`;
}
function veBang() {
  $('gT').innerHTML = TOA.map(k => `<button type="button" data-g="${k}" class="${k === gToa ? 'on' : ''}">${TEN_T[k]} (${SO_T[k]})</button>`).join('');
  const cs = Object.keys(MB.can).filter(t => t.startsWith(gToa)).sort(), tp = MB.thong_so[gToa]['03'];
  $('gw').innerHTML = `<table class="g"><thead><tr><th class="t">Tầng</th>${cs.map(t => { const x = tp[t.slice(3)] || {}; return `<th>${t.slice(3)}<small>${esc(x.l || '')}</small><small>${x.tt ? x.tt.toLocaleString('vi-VN') : ''}</small></th>` }).join('')}</tr></thead><tbody>${TANG.slice().reverse().map(f => `<tr><td class="t">${f}</td>${cs.map(t => { const ma = maCua(t, f); if (!ma) return '<td class="trong"></td>'; const c = can(ma); return c.st === 'ngoai' ? '<td></td>' : `<td><button type="button" class="${c.st}" data-ma="${c.ma}" aria-label="${c.ma} ${TEN[c.st]}">${c.st === 'ban' ? 'Bán' : c.gia ? ty(c.gia) : 'Còn'}</button></td>` }).join('')}</tr>`).join('')}</tbody></table>`;
}
['lT', 'lL', 'lH', 'lS'].forEach(i => $(i).onchange = () => { moHet = false; veDs() });
$('them').onclick = () => { moHet = true; veDs() };
D.addEventListener('click', e => { const b = e.target.closest('#ds [data-ma],#gw [data-ma]'); if (b) return mo(b.dataset.ma, 1); const g = e.target.closest('[data-g]'); if (g) { gToa = g.dataset.g; veBang() } });
$('srch').onsubmit = e => { e.preventDefault(); if (!Q) return; const s = $('q').value.toUpperCase().replace(/\s+/g, ''), m = /^(A2|B2|S2|S1)[-._]?(\d{1,2})[-._]?(\d{2})$/.exec(s), ma = m && `${{ S2: 'A2', S1: 'B2' }[m[1]] || m[1]}-${m[2].padStart(2, '0')}-${m[3]}`; $('qm').textContent = ma && mo(ma, 1) ? '' : 'Không thấy mã căn này. Gõ tòa, tầng, số căn, ví dụ A2-19-14 hoặc B2-27-05.' };

/* ───────── Nút trên sa bàn ───────── */
let cao = true; const giuaTang = () => { const x = $('tangs'), on = x.querySelector('.on'); if (on) x.scrollLeft = on.offsetLeft - x.offsetLeft - x.clientWidth / 2 + 23 };
const datToa = (t, im) => { toa = t; D.querySelectorAll('#sT button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); if (im) return; ve2(); vua2(t); to3(); vua3() };
$('sT').onclick = e => { const b = e.target.closest('button'); if (b && Q) { datToa(b.dataset.t); track('xem_toa', { toa: b.dataset.t || 'tat-ca' }) } };
$('sC').onclick = () => { if (!Q) return; chiCon = !chiCon; const b = $('sC').firstElementChild; b.classList.toggle('on', chiCon); b.setAttribute('aria-pressed', chiCon); ve2(); to3() };
function datVw(v) { vw = v; D.querySelectorAll('#sV button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); $('v3').hidden = $('b3').hidden = v !== '3'; $('v2').hidden = $('b2').hidden = v !== '2'; $('b3').style.display = v === '3' ? '' : 'none'; $('b2').style.display = v === '2' ? '' : 'none'; $('tip').style.display = 'none';
  if (v === '2') { ve2(); vua2(toa || (innerWidth < 700 ? 'A2' : '')); giuaTang() } else if (T) T.can = true }
$('sV').onclick = e => { const b = e.target.closest('button'); if (b && Q) { datVw(b.dataset.v); track('xem_3d', { v: b.dataset.v }) } };
$('tangs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = $('tangs').scrollLeft; tang = b.dataset.f; ve2(); $('tangs').scrollLeft = x };
const doCut = () => { const n = +$('cut').value; $('cutv').textContent = n === 13 ? '13 (tiện ích)' : n };
$('cut').oninput = () => { doCut(); to3(); const c = +$('cut').value >= 43; if (c !== cao) { cao = c; vua3() } };
let rw = innerWidth; addEventListener('resize', () => { if (!Q) return; if (vw === '2') vua2(toa || (innerWidth < 700 ? 'A2' : '')); else if (Math.abs(innerWidth - rw) > 80) vua3(); rw = innerWidth });

LocCan.tao({ khung: '#g3', can: () => Q && MB ? LocCan.tuQuy(Q, ma => { const t = tach(ma); return t ? { huong: MB.can[t.truc].h || '', loai: ts(ma).l, dt: ts(ma).tt } : {} }) : [], chon: ma => mo(ma, 1), loc: t => { tap = t; lan++; ve2(); to3() } });

/* ───────── Nạp dữ liệu, tự đọc lại mỗi 5 phút ───────── */
const doc = () => fetch('quy-hang.json', { cache: 'no-cache' }).then(r => r.json());
function nhan(q) {
  Q = q; const n = Object.keys(q.available).length; $('upd').innerHTML = `Còn <b>${n}</b> căn, cập nhật ${esc(q.updated)}`;
  ve2(); veDs(); veBang(); to3();
}
Promise.all([fetch('mat-bang.json?v=1').then(r => r.json()), doc()]).then(([mb, q]) => {
  MB = mb; TANG = mb.tang; for (const k of TOA) { NGUOC27[k] = {}; for (const [a, b] of Object.entries(mb.t27[k])) NGUOC27[k][b] = a }
  const dem = {}; Object.keys(q.available).forEach(m => { const f = m.slice(3, 5); dem[f] = (dem[f] || 0) + 1 }); tang = Object.entries(dem).sort((a, b) => b[1] - a[1])[0]?.[0] || '20';
  nhan(q); datVw('3');
  init3().catch(e => { console.warn('Không mở được 3D, chuyển sang mặt bằng', e); $('sV').hidden = true; $('sV').style.display = 'none'; datVw('2') });
  const h = (new URLSearchParams(location.search).get('can') || decodeURIComponent(location.hash.slice(1))).toUpperCase(); if (tach(h)) mo(h, 1);
  setInterval(() => { if (!D.hidden) doc().then(x => { if (x.updated !== Q.updated) nhan(x) }).catch(() => { }) }, 3e5);
}).catch(e => { console.warn(e); $('ds').innerHTML = '<div class="load">Chưa tải được quỹ căn. Anh chị tải lại trang giúp em.</div>' });
