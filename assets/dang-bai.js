// Mục "Nội dung đăng bài" cho sales (anh Hiếu yêu cầu 30/12/2026). Bài và ảnh dựng sẵn bằng tools/noi_dung_dang_bai.py.
// Tên, số điện thoại do sales tự gõ, chỉ lưu trong máy của họ; tự chèn vào lời đăng và dải chân ảnh.
(() => {
  // Bài có hạn dùng (ưu đãi hết ngày) thì tự ẩn sau ngày đó, không chờ máy chủ dựng lại trang
  const nay = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), het = e => e.dataset.han && e.dataset.han < nay;
  document.querySelectorAll('.nd-t').forEach(e => { if (het(e)) e.hidden = true });
  const ds = document.getElementById('ds'); if (!ds) return;
  const $ = i => document.getElementById(i), B = [...ds.querySelectorAll('.nd-bai')], ten = $('tTen'), sdt = $('tSdt'), tag = $('tTag'), da = $('lDa');
  const lay = k => { try { return localStorage.getItem(k) || '' } catch (e) { return '' } }, luu = (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} };
  let loai = '', hen;
  const bao = t => { const b = $('bao'); b.textContent = t; b.hidden = false; clearTimeout(hen); hen = setTimeout(() => b.hidden = true, 3500) };
  const toi = () => [ten.value.trim(), sdt.value.trim()];
  const lienHe = () => { const [a, b] = toi(); return a || b ? '📞 Liên hệ ' + [a, b && b + ' (Zalo)'].filter(Boolean).join(': ') : '' };

  // Hashtag sales tự gõ: có hay không có dấu # đều được. Có dấu phẩy thì mỗi cụm là một hashtag, không thì mỗi chữ một hashtag. Trùng hashtag của bài thì bỏ.
  const tagRieng = b => {
    const v = tag.value, co = new Set(b.querySelector('.nd-tag').dataset.goc.toLowerCase().split(/\s+/)), o = [];
    for (const c of /[,;]/.test(v) ? v.split(/[,;]+/) : v.replace(/#/g, ' ').split(/\s+/)) {
      const w = c.replace(/[^\p{L}\p{M}\p{N}_\s]/gu, ' ').trim().split(/\s+/).filter(Boolean), t = '#' + (w.length > 1 ? w.map(x => x[0].toUpperCase() + x.slice(1)).join('') : w[0] || '');
      if (t.length > 1 && !co.has(t.toLowerCase())) { co.add(t.toLowerCase()); o.push(t) }
    }
    return o;
  };

  // ---- ảnh: vẽ đè tên, số điện thoại lên dải chân (112px cuối ảnh 1080x1350)
  const ANH = new Map();
  const duong = id => document.getElementById(id).querySelector('.nd-anh img').getAttribute('src').replace('-nho.webp', '.jpg');   // bài đăng và tin tức để ảnh ở hai thư mục
  const tai = id => { if (!ANH.has(id)) ANH.set(id, new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { ANH.delete(id); loi() }; i.src = duong(id) })); return ANH.get(id) };
  async function anhCua(id) {
    const im = await tai(id), c = document.createElement('canvas'), [a, b] = toi(); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    if (a || b) {
      const W = c.width, H = c.height, y = H - 56, ph = '"Be Vietnam Pro",system-ui,sans-serif';
      try { await document.fonts.load('800 44px "Be Vietnam Pro"') } catch (e) {}
      x.fillStyle = '#e31b23'; x.fillRect(0, H - 112, W, 112); x.fillStyle = '#fff'; x.textBaseline = 'middle';
      const vua = (t, w, co, r) => { do x.font = `${w} ${co}px ${ph}`; while (x.measureText(t).width > r && --co > 20) };
      if (b) { vua(b, 800, 48, a ? 440 : W - 112); x.textAlign = a ? 'right' : 'left'; x.fillText(b, a ? W - 56 : 56, y) }
      if (a) { vua(a, 700, 38, b ? 500 : W - 112); x.textAlign = 'left'; x.fillText(a, 56, y) }
    }
    return new Promise((ok, loi) => c.toBlob(o => o ? ok(o) : loi(), 'image/jpeg', .92));
  }

  // ---- copy: trang chặn copy thường nên ghi thẳng vào bộ nhớ tạm
  async function copy(t) {
    try { await navigator.clipboard.writeText(t); return true } catch (e) {}
    const o = document.createElement('textarea'); o.value = t; o.style.cssText = 'position:fixed;top:0;left:-9999px;font-size:16px'; document.body.appendChild(o); o.focus(); o.setSelectionRange(0, t.length);
    let k = false; try { k = document.execCommand('copy') } catch (e) {} o.remove(); return k;
  }
  const loiBai = b => [b.querySelector('.nd-chu').textContent, b.querySelector('.nd-bl')?.textContent, lienHe(), b.querySelector('.nd-tag').textContent].filter(Boolean).join('\n\n');

  function hienLH() {
    const t = lienHe();
    B.forEach(b => { const e = b.querySelector('.nd-lh'); e.textContent = t || '📞 Điền tên, số điện thoại ở đầu trang để thêm liên hệ'; e.classList.toggle('thieu', !t); const g = b.querySelector('.nd-tag'); g.textContent = [g.dataset.goc, ...tagRieng(b)].join(' ') });
  }
  function loc() {
    let n = 0; B.forEach(b => { const o = !het(b) && (!da.value || b.dataset.da.split(' ').includes(da.value)) && (!loai || b.dataset.loai === loai); b.hidden = !o; n += o });
    $('trong').hidden = n > 0;
    $('lLoai')?.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === loai));
    $('tm')?.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === da.value));
  }
  ten.value = lay('nd_ten'); sdt.value = lay('nd_sdt'); tag.value = lay('nd_tag');
  B.forEach(b => { const g = b.querySelector('.nd-tag'); g.dataset.goc = g.textContent });
  [[ten, 'nd_ten'], [sdt, 'nd_sdt'], [tag, 'nd_tag']].forEach(([e, k]) => e.addEventListener('input', () => { luu(k, e.value.trim()); hienLH() }));
  da.addEventListener('change', loc);
  // Trang Tin tức dự án: bấm thư mục là lọc theo dự án đó
  $('tm')?.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { da.value = b.dataset.t; loc(); ds.scrollIntoView({ block: 'start' }) } });
  $('lLoai')?.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { loai = b.dataset.l; loc() } });
  $('xoaLoc').addEventListener('click', () => { da.value = ''; loai = ''; loc() });

  ds.addEventListener('click', async e => {
    const n = e.target.closest('button[data-v]'); if (!n) return;
    const b = n.closest('.nd-bai'), v = n.dataset.v;
    if (v === 'copy') return bao(await copy(loiBai(b)) ? lienHe() ? 'Đã copy bài' : 'Đã copy bài, chưa có liên hệ của bạn' : 'Máy không cho copy. Thử mở trang bằng Chrome hoặc Safari');
    if (v === 'nguon') return bao(await copy(n.dataset.u) ? b.classList.contains('tin') ? 'Đã copy link báo' : 'Đã copy link nguồn, dán vào bình luận đầu tiên' : 'Máy không cho copy link');
    n.disabled = true;
    try {
      const o = await anhCua(b.id), f = new File([o], b.id + '.jpg', { type: 'image/jpeg' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f] }); return } catch (x) { if (x.name === 'AbortError') return }   // hết hạn chạm thì chuyển sang tải thẳng
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(o); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
      bao('Đã tải ảnh về máy');
    } catch (x) { bao('Chưa tải được ảnh. Kiểm tra mạng rồi bấm lại') } finally { n.disabled = false }
  });

  const q = new URLSearchParams(location.search).get('da'); if (q && [...da.options].some(o => o.value === q)) da.value = q;
  hienLH(); loc();
  // Sắp bấm Lưu ảnh thì tải ảnh trước, để iPhone còn nhận lượt chạm khi mở bảng chia sẻ
  const xem = new IntersectionObserver(x => x.forEach(i => { if (i.isIntersecting) { xem.unobserve(i.target); tai(i.target.id).catch(() => {}) } }), { rootMargin: '100px' });
  B.forEach(b => b.querySelector('.nd-anh') && xem.observe(b));
})();
