// Masteri Grand Avenue: danh sách căn còn hàng, bảng tầng, ô tìm mã căn (phần dưới trang). Bấm căn: mở căn trên sa bàn 3D (window.MGA từ trang-cc.js).
const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TOA = ['A2', 'B2'], TEN_T = { A2: 'The Sunset (S2)', B2: 'The Sunrise (S1)' }, TEN = { con: 'Còn hàng', check: 'Check admin', ban: 'Đã bán', ngoai: '' };
const ty = d => (d / 1e9).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), m2 = v => v == null ? '' : v.toLocaleString('vi-VN') + ' m²';
let MB, Q, TANG, NGUOC = {}, gToa = 'A2', moHet = false;
const truc = ma => { const m = /^(A2|B2)-(\d{2})-(\d{2})$/.exec(ma); if (!m) return null; return m[2] === '27' ? (MB.t27[m[1]][m[3]] ? m[1] + '.' + MB.t27[m[1]][m[3]] : null) : m[1] + '.' + m[3] };
const ts = ma => (MB.thong_so[ma.slice(0, 2)][ma.slice(3, 5)] || {})[ma.slice(6)] || {};
const maCua = (t, f) => { const [k, u] = t.split('.'); if (f !== '27') return `${k}-${f}-${u}`; const n = NGUOC[k][u]; return n ? `${k}-27-${n}` : null };
const can = ma => { for (const [k, s] of [['available', 'con'], ['check', 'check'], ['sold', 'ban']]) if (Q[k][ma]) return { ma, st: s, ...Q[k][ma] }; return { ma, st: 'ngoai' } };
const loai = c => c.loai || ts(c.ma).l || '', dt = c => c.dt || ts(c.ma).tt;
const mo = ma => { if (!window.MGA || !ts(ma).tt) return false; window.MGA.chonCan(ma); $('stage').scrollIntoView({ behavior: 'smooth', block: 'start' }); return true };
function veDs() {
  const L = $('lL').value, H = $('lH').value, t = $('lT').value, s = $('lS').value;
  let ds = [...Object.keys(Q.available), ...Object.keys(Q.check)].map(can).filter(c => truc(c.ma) && (!t || c.ma.startsWith(t)) && (!L || loai(c) === L) && (!H || (MB.can[truc(c.ma)].h || '').split('-').includes(H)));
  const g = c => c.gia || 9e12; ds.sort((a, b) => (a.st === 'check') - (b.st === 'check') || (s === 'gia2' ? g(b) - g(a) : s === 'dg' ? g(a) / dt(a) - g(b) / dt(b) : s === 'tang' ? +b.tang - +a.tang || g(a) - g(b) : g(a) - g(b)));
  const n = moHet ? ds.length : 24;
  $('ds').innerHTML = ds.length ? ds.slice(0, n).map(c => { const u = MB.can[truc(c.ma)]; return `<button type="button" data-ma="${c.ma}"><b>${c.ma}</b><span>${esc(loai(c))}, ${m2(dt(c))}<small>${u.h ? 'Hướng ' + esc(u.h) : ''} ${c.st === 'check' ? '<em>Check admin</em>' : ''}</small></span><span class="g">${c.gia ? ty(c.gia) + ' tỷ<small>' + Math.round(c.gia / dt(c) / 1e6) + ' tr/m²</small>' : 'Liên hệ'}</span></button>` }).join('') : '<div class="load">' + (Object.keys(Q.available).length ? 'Không có căn nào khớp bộ lọc.' : 'Hiện chưa có bảng hàng mới. Anh chị nhắn Zalo để hỏi căn còn bán.') + '</div>';
  $('them').hidden = ds.length <= n; $('them').textContent = `Xem tất cả ${ds.length} căn`;
}
function veBang() {
  $('gT').innerHTML = TOA.map(k => `<button type="button" data-g="${k}" class="${k === gToa ? 'on' : ''}">${TEN_T[k]}</button>`).join('');
  const cs = Object.keys(MB.can).filter(t => t.startsWith(gToa)).sort(), tp = MB.thong_so[gToa]['03'];
  $('gw').innerHTML = `<table class="g"><thead><tr><th class="t">Tầng</th>${cs.map(t => { const x = tp[t.slice(3)] || {}; return `<th>${t.slice(3)}<small>${esc(x.l || '')}</small><small>${x.tt ? x.tt.toLocaleString('vi-VN') : ''}</small></th>` }).join('')}</tr></thead><tbody>${TANG.slice().reverse().map(f => `<tr><td class="t">${f}</td>${cs.map(t => { const ma = maCua(t, f); if (!ma) return '<td class="trong"></td>'; const c = can(ma); return c.st === 'ngoai' ? '<td></td>' : `<td><button type="button" class="${c.st}" data-ma="${c.ma}" aria-label="${c.ma} ${TEN[c.st]}">${c.st === 'ban' ? 'Bán' : c.gia ? ty(c.gia) : 'Còn'}</button></td>` }).join('')}</tr>`).join('')}</tbody></table>`;
}
['lT', 'lL', 'lH', 'lS'].forEach(i => $(i).onchange = () => { moHet = false; veDs() });
$('them').onclick = () => { moHet = true; veDs() };
document.addEventListener('click', e => { const b = e.target.closest('#ds [data-ma],#gw [data-ma]'); if (b) return mo(b.dataset.ma); const g = e.target.closest('[data-g]'); if (g) { gToa = g.dataset.g; veBang() } });
$('srch').onsubmit = e => { e.preventDefault(); if (!Q) return; const s = $('q').value.toUpperCase().replace(/\s+/g, ''), m = /^(A2|B2|S2|S1)[-._]?(\d{1,2})[-._]?(\d{2})$/.exec(s), ma = m && `${{ S2: 'A2', S1: 'B2' }[m[1]] || m[1]}-${m[2].padStart(2, '0')}-${m[3]}`; $('qm').textContent = ma && mo(ma) ? '' : 'Không thấy mã căn này. Gõ tòa, tầng, số căn, ví dụ A2-19-14 hoặc B2-27-05.' };
const doc = () => fetch('quy-hang.json', { cache: 'no-cache' }).then(r => r.json());
const nhan = q => { Q = q; $('upd').innerHTML = !Object.keys(q.available).length && !q.updated ? 'Chưa có bảng hàng mới, nhắn Zalo để hỏi căn còn bán' : `Còn <b>${Object.keys(q.available).length}</b> căn · cập nhật ${esc(q.updated)}`; veDs(); veBang() };
Promise.all([fetch('mat-bang.json?v=1').then(r => r.json()), doc()]).then(([mb, q]) => {
  MB = mb; TANG = mb.tang; for (const k of TOA) { NGUOC[k] = {}; for (const [a, b] of Object.entries(mb.t27[k])) NGUOC[k][b] = a }
  nhan(q); setInterval(() => { if (!document.hidden) doc().then(x => { if (x.updated !== Q.updated) nhan(x) }).catch(() => { }) }, 3e5);
}).catch(e => { console.warn(e); $('ds').innerHTML = '<div class="load">Chưa tải được quỹ căn. Anh chị tải lại trang giúp em.</div>' });
