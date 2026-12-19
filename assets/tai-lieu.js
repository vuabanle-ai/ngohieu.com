// Ô "Ảnh phối cảnh" + "Chính sách bán hàng" dùng chung cho mọi sa bàn trên choduan.com, có nút tải về.
// Cách dùng: <script src="/assets/tai-lieu.js?v=1" data-src="tai-lieu.json" defer></script>
// tai-lieu.json: { "phoi_canh": [{"ten": "...", "anh": "pc/a-nho.webp", "tai": "pc/a.jpg"}],
// "het_hang": "câu ghi chú" – dự án chủ đầu tư đã bán hết: thay ô Chính sách bán hàng bằng ô Hàng chuyển nhượng (csbh trống mà csbh_note có chữ "chuyển nhượng" cũng vậy)
//                  "csbh": [{"ten": "...", "anh": "csbh.webp", "tai": "csbh.jpg"}], "csbh_note": "...", "drive": "link thư mục tài liệu" }
// Trang có thẻ <section id="taiLieu"></section> thì vẽ vào đó, không thì chèn trước cuối trang.
(() => {
  const me = document.currentScript, src = (me && me.dataset.src) || 'tai-lieu.json';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const css = `.tl-wrap{max-width:1700px;margin:0 auto;padding:0 14px 24px;display:grid;gap:14px;font-family:"Be Vietnam Pro",system-ui,sans-serif}
.tl-box{background:light-dark(#fff,#1d1f22);border-radius:18px;box-shadow:0 6px 24px rgba(0,0,0,.07);padding:14px}
.tl-hd{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 10px}.tl-hd h2{margin:0;font-size:18px;font-weight:800;color:#e31b23;flex:1}
.tl-btn{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:999px;min-height:38px;padding:0 14px;background:#e31b23;color:#fff;font:700 13px/1 inherit;text-decoration:none;cursor:pointer}
.tl-btn.ln{background:none;border:2px solid #e31b23;color:#e31b23}
.tl-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.tl-it{position:relative;border-radius:12px;overflow:hidden;background:#eee;aspect-ratio:4/3}
.tl-it img{width:100%;height:100%;object-fit:cover;display:block;cursor:zoom-in}
.tl-it.doc{aspect-ratio:auto}.tl-it.doc img{height:auto;object-fit:contain;background:#fff}
.tl-cap{position:absolute;left:0;right:0;bottom:0;display:flex;gap:6px;align-items:center;padding:8px;background:linear-gradient(transparent,rgba(0,0,0,.7));color:#fff;font-size:12.5px;font-weight:700}
.tl-cap span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tl-cap a{flex:none;background:#fff;color:#24262a;border-radius:999px;padding:6px 10px;font-size:12px;text-decoration:none}
.tl-note{font-size:12.5px;color:light-dark(#6b7077,#a9aeb5);margin:8px 0 0}
.tl-z{position:fixed;inset:0;z-index:60;background:rgba(12,12,15,.95);display:none;align-items:center;justify-content:center;flex-direction:column;gap:10px;padding:12px}
.tl-z.on{display:flex}.tl-z img{max-width:100%;max-height:calc(100dvh - 90px);object-fit:contain}
.tl-z div{display:flex;gap:8px}`;
  const st = document.createElement('style'); st.textContent = css + '\n#side .tlSide .tl-wrap{padding:0;max-width:none}#side .tlSide .tl-box{box-shadow:none;padding:6px 0;background:none}#side .tlSide .tl-g{grid-template-columns:1fr 1fr}'; document.head.appendChild(st);
  const card = (x, doc) => /\.pdf$/i.test(x.tai || '') && !x.anh ? `<div class="tl-it doc" style="aspect-ratio:auto;background:light-dark(#f6f4f0,#26282b);padding:14px;display:flex;flex-direction:column;gap:10px"><b style="font-size:14px">📄 ${esc(x.ten)}</b><div style="display:flex;gap:6px;flex-wrap:wrap"><a class="tl-btn ln" href="${esc(x.tai)}" target="_blank" rel="noopener">Xem</a><a class="tl-btn" href="${esc(x.tai)}" download>Tải về PDF</a></div></div>` : `<div class="tl-it${doc ? ' doc' : ''}"><img src="${esc(x.anh)}" data-big="${esc(x.tai || x.anh)}" alt="${esc(x.ten)}" loading="lazy"><div class="tl-cap"><span>${esc(x.ten)}</span><a href="${esc(x.tai || x.anh)}" download>Tải về</a></div></div>`;
  const zip = (list, ten) => `<button type="button" class="tl-btn" data-all="${esc(JSON.stringify(list.map(x => x.tai || x.anh)))}">⬇ Tải tất cả ${esc(ten)}</button>`;
  fetch(src, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(d => {
    if (!d) return;
    const pc = d.phoi_canh || [], cs = d.csbh || [];
    let h = '';
    if (pc.length) h += `<section class="tl-box" aria-label="Ảnh phối cảnh dự án"><div class="tl-hd"><h2>Ảnh phối cảnh dự án</h2>${zip(pc, pc.length + ' ảnh')}${d.drive ? `<a class="tl-btn ln" href="${esc(d.drive)}" target="_blank" rel="noopener">Thư mục gốc</a>` : ''}</div><div class="tl-g">${pc.map(x => card(x)).join('')}</div><p class="tl-note">Hình phối cảnh mang tính minh họa theo tài liệu chủ đầu tư. Bấm ảnh để xem lớn, bấm "Tải về" để lưu ảnh chất lượng cao.</p></section>`;
    const het = d.het_hang || (!cs.length && /chuyển nhượng/i.test(d.csbh_note || '') ? d.csbh_note : '');
    if (het) h += `<section class="tl-box" aria-label="Hàng chuyển nhượng"><div class="tl-hd"><h2>Hàng chuyển nhượng</h2></div><p class="tl-note">${esc(het)}</p></section>`;
    else h += `<section class="tl-box" aria-label="Chính sách bán hàng"><div class="tl-hd"><h2>Chính sách bán hàng</h2>${cs.length ? zip(cs, 'CSBH') : ''}</div>${cs.length ? `<div class="tl-g">${cs.map(x => card(x, 1)).join('')}</div>` : '<p class="tl-note">Chính sách bán hàng đang được cập nhật – nhắn Zalo để nhận bản mới nhất.</p>'}${d.csbh_note ? `<p class="tl-note">${esc(d.csbh_note)}</p>` : ''}</section>`;
    let box = document.getElementById('taiLieu');
    // trang sa bàn toàn màn hình (canvas cố định): đặt vào bảng thông tin bên trái, không thì nằm đè lên sa bàn
    const side = !box && document.getElementById('side');
    if (side) { box = document.createElement('section'); box.id = 'taiLieu'; box.className = 'tlSide'; side.appendChild(box) }
    if (!box) { box = document.createElement('section'); box.id = 'taiLieu'; const last = [...document.querySelectorAll('body > section, body > main')].pop(); (last ? last.parentNode.insertBefore(box, last.nextSibling) : document.body.appendChild(box)) }
    box.className = 'tl-wrap'; box.innerHTML = h;
    const z = document.createElement('div'); z.className = 'tl-z'; z.innerHTML = '<img alt=""><div><a class="tl-btn" download>Tải ảnh này</a><button type="button" class="tl-btn ln" style="background:#fff">Đóng</button></div>'; document.body.appendChild(z);
    box.addEventListener('click', e => {
      const im = e.target.closest('.tl-it img'); if (im) { z.querySelector('img').src = im.dataset.big; z.querySelector('a').href = im.dataset.big; z.classList.add('on'); return }
      const all = e.target.closest('[data-all]'); if (all) JSON.parse(all.dataset.all).forEach((u, i) => setTimeout(() => { const a = document.createElement('a'); a.href = u; a.download = ''; document.body.appendChild(a); a.click(); a.remove() }, i * 400));
    });
    z.addEventListener('click', e => { if (e.target === z || e.target.tagName === 'BUTTON') z.classList.remove('on') });
    addEventListener('keydown', e => { if (e.key === 'Escape') z.classList.remove('on') });
  }).catch(() => {});
})();
