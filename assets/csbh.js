// Mục "Chính sách bán hàng" dùng chung cho các sa bàn ngohieu.com
// Cách gắn: <script src="/assets/csbh.js" data-json="csbh/csbh.json" defer></script>
// csbh.json: {ngay, nguon, tom_tat:[[mục, giá trị]], ls:{tieu_de, cot:[...], dong:[[tên, ...giá trị]]}, file:[{ten, mo_ta, url}], ghi_chu}
(function () {
  const me = document.currentScript, url = me.dataset.json || 'csbh/csbh.json';
  const css = `#csbhBox{margin:4px 0 8px}#csbhBox .cq{border:1px solid var(--line,#e5e0da);border-radius:12px;padding:8px 10px;margin:0 0 8px}
#csbhBox .cq b{display:block;font-size:14px;color:var(--mr,#b3121c)}#csbhBox .cq p{margin:3px 0 6px;font-size:13px;color:var(--mut,#6b645c)}
#csbhBox .cq a{display:inline-grid;place-items:center;border:0;background:light-dark(#fdecee,#3a2a2c);color:var(--mr,#b3121c);border-radius:9px;padding:6px 10px;font-weight:700;font-size:13px;min-height:34px;text-decoration:none;margin-right:6px}
#csbhBox table{width:100%;border-collapse:collapse;font-size:13px;margin:4px 0 10px}#csbhBox td,#csbhBox th{border-top:1px solid var(--line,#e5e0da);padding:4px 2px;vertical-align:top;text-align:left}
#csbhBox td:last-child{text-align:right;font-weight:700}#csbhBox .ls td{text-align:center}#csbhBox .ls td:first-child{text-align:left;font-weight:600}#csbhBox .ls th{text-align:center;font-size:12px;color:var(--mut,#6b645c)}
#csbhBox .nt{font-size:12px;color:var(--mut,#6b645c);margin:0 0 6px}`;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function render(d) {
    const side = document.getElementById('side'); if (!side) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const h = document.createElement('div'); h.className = 'sec'; h.id = 'csbhSecT'; h.textContent = 'Chính sách bán hàng' + (d.ngay ? ' · áp dụng từ ' + d.ngay : '');
    const box = document.createElement('div'); box.id = 'csbhBox';
    let html = '';
    if (d.tom_tat?.length) html += '<table>' + d.tom_tat.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('') + '</table>';
    if (d.ls) html += `<p class="nt"><b>${esc(d.ls.tieu_de)}</b></p><table class="ls"><tr><th></th>${d.ls.cot.map(c => `<th>${esc(c)}</th>`).join('')}</tr>` + d.ls.dong.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('') + '</table>';
    (d.file || []).forEach(f => { html += `<div class="cq"><b>${esc(f.ten)}</b>${f.mo_ta ? `<p>${esc(f.mo_ta)}</p>` : ''}<a href="${esc(f.url)}" target="_blank" rel="noopener" data-csbh="${esc(f.ten)}">Xem CSBH gốc</a><a href="${esc(f.url)}" download>⬇ Tải về</a></div>` });
    if (d.ghi_chu) html += `<p class="nt">${esc(d.ghi_chu)}</p>`;
    box.innerHTML = html;
    // đặt ngay sau danh sách quỹ căn (trước phần giới thiệu phân khu)
    const anchor = document.getElementById('nopos') || side.querySelector('.quy:last-of-type');
    const ref = anchor ? anchor.nextSibling : null;
    side.insertBefore(h, ref); side.insertBefore(box, ref);
    box.addEventListener('click', e => { const a = e.target.closest('a[data-csbh]'); if (a && window.__track) window.__track('xem_csbh', { ten: a.dataset.csbh }) });
  }
  fetch(url, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(d => d && render(d)).catch(() => {});
})();
