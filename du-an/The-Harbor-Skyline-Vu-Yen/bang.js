// The Harbor Skyline tòa L1: danh sách căn còn hàng, bảng tầng, ô tìm mã căn (phần dưới trang). Bấm căn: mở căn trên sa bàn 3D (window.THS từ trang-cc.js).
const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ty = d => (d / 1e9).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), m2 = v => v.toLocaleString('vi-VN', { minimumFractionDigits: 2 }) + ' m²';
const tl = l => l.replace(/^(\d)PN(\+?)$/, (_, n, c) => n + ' ngủ' + (c ? ' +' : '')), CS = Array.from({ length: 21 }, (_, i) => String(i + 1).padStart(2, '0'));
let Q, TS, moHet = false;
const mo = ma => { if (!window.THS || !window.THS.CAN[ma]) return false; window.THS.chonCan(ma); $('stage').scrollIntoView({ behavior: 'smooth', block: 'start' }); return true };
function veDs() {
  const L = $('lL').value, H = $('lH').value, s = $('lS').value, g = c => c.gia || 9e12;
  const ds = [...Object.entries(Q.available).map(([ma, x]) => ({ ma, ...x })), ...Object.entries(Q.check).map(([ma, x]) => ({ ma, ...x, ck: 1 }))].filter(c => (!L || c.loai === L) && (!H || c.huong.split('-').includes(H)));
  ds.sort((a, b) => (a.ck || 0) - (b.ck || 0) || (s === 'gia2' ? g(b) - g(a) : s === 'dg' ? g(a) / a.dt - g(b) / b.dt : s === 'tang' ? +b.tang - +a.tang || g(a) - g(b) : g(a) - g(b)));
  const n = moHet ? ds.length : 24;
  $('ds').innerHTML = ds.length ? ds.slice(0, n).map(c => `<button type="button" data-ma="${c.ma}"><b>${c.ma}</b><span>${esc(tl(c.loai))}, ${m2(c.dt)}<small>Hướng ${esc(c.huong)} ${c.ck ? '<em>Check admin</em>' : ''}</small></span><span class="g">${c.gia ? ty(c.gia) + ' tỷ<small>' + Math.round(c.gia / c.dt / 1e6) + ' tr/m²</small>' : 'Liên hệ'}</span></button>`).join('') : '<div class="load">Không có căn nào khớp bộ lọc.</div>';
  $('them').hidden = ds.length <= n; $('them').textContent = `Xem tất cả ${ds.length} căn`;
}
function veBang() {
  const t = TS.can['4-28'];
  $('gw').innerHTML = `<table class="g"><thead><tr><th class="t">Tầng</th>${CS.map(c => `<th>${c}<small>${esc(tl(t[c][0]))}</small><small>${t[c][1].toLocaleString('vi-VN')}</small></th>`).join('')}</tr></thead><tbody>${Array.from({ length: 28 }, (_, i) => String(30 - i).padStart(2, '0')).map(f => `<tr><td class="t">${f}</td>${CS.map(c => { const ma = `L1-${f}-${c}`, a = Q.available[ma], k = Q.check[ma]; return a ? `<td><button type="button" class="con" data-ma="${ma}" aria-label="${ma} còn hàng">${ty(a.gia)}</button></td>` : k ? `<td><button type="button" class="check" data-ma="${ma}" aria-label="${ma} check admin">Check</button></td>` : '<td></td>' }).join('')}</tr>`).join('')}</tbody></table>`;
}
['lL', 'lH', 'lS'].forEach(i => $(i).onchange = () => { moHet = false; veDs() });
$('them').onclick = () => { moHet = true; veDs() };
document.addEventListener('click', e => { const b = e.target.closest('#ds [data-ma],#gw [data-ma]'); if (b) return mo(b.dataset.ma);
  const i = e.target.closest('.kq img'); if (i && $('xem')) { const x = $('xem'); x.querySelector('img').src = i.src; x.querySelector('p').textContent = i.alt; x.hidden = false } });
$('srch').onsubmit = e => { e.preventDefault(); const m = /^(?:L1)?[-._]?(\d{1,2})[-._]?(\d{2})$/.exec($('q').value.toUpperCase().replace(/\s+/g, '')); $('qm').textContent = m && mo(`L1-${m[1].padStart(2, '0')}-${m[2]}`) ? '' : 'Không thấy mã căn này. Gõ tòa, tầng, số căn, ví dụ L1-12-14.' };
const doc = () => fetch('quy-hang.json', { cache: 'no-cache' }).then(r => r.json());
const nhan = q => { Q = q; $('upd').innerHTML = `Còn <b>${Object.keys(q.available).length}</b> căn · cập nhật ${esc(q.updated)}`; veDs(); veBang() };
Promise.all([fetch('thong-so.json?v=1').then(r => r.json()), doc()]).then(([t, q]) => { TS = t; nhan(q); setInterval(() => { if (!document.hidden) doc().then(x => { if (x.updated !== Q.updated) nhan(x) }).catch(() => { }) }, 3e5) })
  .catch(e => { console.warn(e); $('ds').innerHTML = '<div class="load">Chưa tải được quỹ căn. Anh chị tải lại trang giúp em.</div>' });
