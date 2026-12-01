// Khung "Biến động quỹ hàng" trong thanh bên sa bàn: căn MỚI lên quỹ và căn ĐÃ BÁN hôm nay (và 7 ngày gần nhất).
// Dữ liệu: bien-dong*.json do tools/bien_dong.py ghi mỗi lần quỹ hàng cập nhật.
// Cách gắn: <script src="/assets/bien-dong.js" data-src="bien-dong.json,..." data-ma="^(VX|SB)"></script>
(() => {
  const me = document.currentScript; if (!me) return;
  const FILES = (me.dataset.src || 'bien-dong.json').split(',').map(s => s.trim()).filter(Boolean);
  const MA = me.dataset.ma ? new RegExp(me.dataset.ma, 'u') : null;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ty = v => { const t = v / 1e9; return (t >= 10 ? t.toFixed(2) : t.toFixed(3)).replace(/\.?0+$/, '').replace('.', ',') + ' tỷ' };
  const vnNgay = (d = 0) => { const x = new Date(Date.now() + 7 * 36e5 - d * 864e5); return [x.getUTCDate(), x.getUTCMonth() + 1].map(n => String(n).padStart(2, '0')).join('/') + '/' + x.getUTCFullYear() };
  const key = s => s.split('/').reverse().join('');

  const css = document.createElement('style');
  css.textContent = `.bdg{margin:0 0 6px}.bdg .dz{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 0 8px}.bdg .dz::-webkit-scrollbar{display:none}
.bdg .dz button{flex:none;border:1px solid #e3e3e3;background:#fff;border-radius:999px;padding:4px 11px;font-weight:600;font-size:13px;line-height:1.3;font-family:inherit;cursor:pointer;color:#333}
.bdg .dz button.on{background:#d71920;border-color:#d71920;color:#fff}.bdg .dz button i{font-style:normal;opacity:.75;margin-left:4px}
.bdg .cols{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bdg .col{background:#f6f7f8;border-radius:12px;padding:8px 8px 6px;min-width:0}
.bdg .col h5{margin:0 0 6px;font-size:13px;display:flex;align-items:center;gap:6px}.bdg .col h5 b{margin-left:auto;border-radius:999px;padding:0 8px;font-size:12px;color:#fff}
.bdg .moi h5 b{background:#1a9f4b}.bdg .ban h5 b{background:#6b6f76}
.bdg ul{list-style:none;margin:0;padding:0;max-height:230px;overflow:auto}.bdg li{padding:5px 6px;border-radius:8px;cursor:pointer;line-height:1.25}
.bdg li:hover{background:#fff}.bdg li .m{font-weight:800;font-size:13.5px}.bdg .moi li .m{color:#137a39}.bdg .ban li .m{color:#555;text-decoration:line-through;text-decoration-color:#d71920}
.bdg li small{display:block;color:#777;font-size:11.5px}.bdg li small .g{display:block;color:#888}.bdg li small em{font-style:normal;color:#d71920;font-weight:700}
.bdg .em{color:#999;font-size:12.5px;padding:4px 2px}.bdg .nt{color:#888;font-size:11.5px;margin:6px 0 0}`;
  document.head.appendChild(css);

  const box = document.createElement('div'); box.className = 'bdg'; box.id = 'bienDong';
  const sec = document.createElement('div'); sec.className = 'sec'; sec.textContent = 'Biến động quỹ hàng';
  const anchor = document.getElementById('qm') || document.getElementById('srch');
  if (anchor) { anchor.after(sec); sec.after(box) }
  else { const side = document.getElementById('side'); if (!side) return; side.append(sec, box) }

  const DAYS = {};   // 'dd/mm/yyyy' -> {moi:{}, da_ban:{}}
  let capNhat = '', chon = vnNgay();
  const add = (ngay, moi, ban) => { const d = DAYS[ngay] = DAYS[ngay] || { moi: {}, da_ban: {} };
    for (const [m, v] of Object.entries(moi || {})) if (!MA || MA.test(m)) d.moi[m] = v;
    for (const [m, v] of Object.entries(ban || {})) if (!MA || MA.test(m)) d.da_ban[m] = v };

  function go(ma) {
    const Q = document.getElementById('q'); if (!Q) return;
    Q.value = ma; Q.dispatchEvent(new Event('input', { bubbles: true }));
    const f = Q.form; if (f && f.requestSubmit) try { f.requestSubmit() } catch (_) {}
  }
  const item = (m, v) => `<li data-ma="${esc(m)}" title="Bấm để tới căn ${esc(m)}"><span class="m">${esc(m)}</span><small>${[esc(v.loai || ''), v.dt ? esc(String(v.dt).replace('.', ',')) + ' m²' : '', v.gia ? '<em>' + ty(v.gia) + '</em>' : '', ].filter(Boolean).join(' · ')}${v.gio ? `<span class="g">Giờ cập nhật ${esc(v.gio)}</span>` : ''}</small></li>`;
  const list = o => Object.entries(o).sort((a, b) => (b[1].gio || '').localeCompare(a[1].gio || '') || a[0].localeCompare(b[0], 'vi', { numeric: true }));

  function render() {
    const hn = vnNgay(), hq = vnNgay(1);
    const ds = [hn, ...Object.keys(DAYS).filter(d => d !== hn).sort((a, b) => key(b).localeCompare(key(a)))].slice(0, 8);
    const ten = d => d === hn ? 'Hôm nay' : d === hq ? 'Hôm qua' : d.slice(0, 5);
    const n = d => { const x = DAYS[d]; return x ? Object.keys(x.moi).length + Object.keys(x.da_ban).length : 0 };
    const d = DAYS[chon] || { moi: {}, da_ban: {} }, moi = list(d.moi), ban = list(d.da_ban);
    box.innerHTML = `<div class="dz">${ds.map(x => `<button type="button" data-d="${x}" class="${x === chon ? 'on' : ''}">${ten(x)}${n(x) ? `<i>${n(x)}</i>` : ''}</button>`).join('')}</div>
<div class="cols"><div class="col moi"><h5>🆕 Căn mới <b>${moi.length}</b></h5>${moi.length ? `<ul>${moi.map(([m, v]) => item(m, v)).join('')}</ul>` : `<div class="em">Chưa có căn mới</div>`}</div>
<div class="col ban"><h5>✅ Đã bán <b>${ban.length}</b></h5>${ban.length ? `<ul>${ban.map(([m, v]) => item(m, v)).join('')}</ul>` : `<div class="em">Chưa có căn bán</div>`}</div></div>
<p class="nt">So với đầu ngày ${chon === hn ? 'hôm nay' : chon}, theo bảng hàng đại lý${chon === hn && capNhat ? ' · giờ cập nhật ' + esc(capNhat) : ''}. Bấm mã để tới căn.</p>`;
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('.dz button'); if (b) { chon = b.dataset.d; render(); return }
    const li = e.target.closest('li[data-ma]'); if (li) go(li.dataset.ma);
  });

  render();
  Promise.all(FILES.map(f => fetch(f + '?v=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null))).then(arr => {
    const hn = vnNgay();
    for (const j of arr) { if (!j) continue;
      if (j.ngay) { add(j.ngay, j.moi, j.da_ban); if (j.ngay === hn && j.cap_nhat > capNhat) capNhat = j.cap_nhat }
      for (const h of j.lich_su || []) add(h.ngay, h.moi, h.da_ban) }
    render();
  });
})();
