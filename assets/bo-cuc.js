// Bố cục chung mọi dự án (đi cùng bo-cuc.css): thanh "Thông tin dự án", mục lục, thẻ tóm tắt căn nổi trên sa bàn, thu gọn danh sách dài.
(() => {
  const D = document, R = D.documentElement, B = D.body, $ = id => D.getElementById(id);
  const thanh = $('bcThanh'), nut = $('bcNut'), muc = $('bcMuc'); if (!thanh) return;
  const san = D.querySelector('.bc-san') || D.querySelector('.bc-b #map, .bc-c #khung, .bc-e #v3d #g3, .bc-e #map'), tt = D.querySelector('.bc-tt');
  const la = k => B.classList.contains('bc-' + k), hd = D.querySelector('header.top, header#top');

  // chiều cao thanh đầu trang, và phần của nó còn dính trên cùng khi kéo xuống
  const doDau = () => { if (!hd) return; const h = Math.round(hd.getBoundingClientRect().height), p = getComputedStyle(hd).position, vn = $('vnav');
    R.style.setProperty('--bc-hd', (la('a') ? 0 : h + (vn ? vn.offsetHeight : 0)) + 'px');
    R.style.setProperty('--bc-top', (!la('a') && (p === 'sticky' || p === 'fixed') ? h + (vn ? vn.offsetHeight : 0) : 0) + 'px') };
  doDau(); if (hd && window.ResizeObserver) new ResizeObserver(doDau).observe(hd);

  const dau = () => scrollTo({ top: 0, behavior: 'smooth' });
  const toi = el => el && el.scrollIntoView({ block: 'start' });
  const duoi = () => thanh.classList.contains('duoi');
  const xet = () => { const d = scrollY > 120; if (d === duoi()) return; thanh.classList.toggle('duoi', d); nut.firstElementChild.textContent = d ? 'Sa bàn' : 'Thông tin dự án'; nut.setAttribute('aria-label', d ? 'Về sa bàn' : 'Xuống thông tin dự án') };
  addEventListener('scroll', xet, { passive: true }); xet();
  nut.onclick = () => { if (duoi()) return dau(); const dich = D.querySelector('.bc-da') || $('tt') || $('tong-quan') || $('v-thong-tin') || (tt && [...D.querySelectorAll('.bc-tt h2, .bc-e .sec')].find(x => /^(thông tin|tổng quan) dự án/i.test(x.textContent.trim()))); if (dich) return toi(dich); const y = thanh.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(R).getPropertyValue('--bc-top')) || 0); scrollTo({ top: Math.max(y, 130), behavior: 'smooth' }) };

  // mục lục: lấy từ các tiêu đề đang hiện (nhóm C có sẵn mục lục trên đầu trang thì dùng lại)
  let cu = '', TD = [];
  const lapMuc = () => {
    const nav = la('c') && hd && hd.querySelector('nav[aria-label="Các phần trên trang"]');
    TD = nav ? [...nav.querySelectorAll('a[href^="#"]')].slice(1).map(a => [a.textContent.trim(), D.querySelector(a.getAttribute('href'))])
      : tt ? [...(la('e') ? D : tt).querySelectorAll('h2, .sec')].filter(h => h.offsetParent && !h.closest('#card, .tl-z, .bc-san')).map(h => [h.closest('.bc-da') && h.parentNode.classList.contains('bc-da') ? 'Thông tin dự án' : (h.firstChild && h.firstChild.nodeType === 3 && h.firstChild.textContent.trim().length > 3 ? h.firstChild.textContent : h.textContent).split(/ [·–] /)[0].trim(), h]) : [];
    TD = TD.filter(([t, e], i) => e && t && t.length < 34 && TD.findIndex(x => x[0] === t) === i).slice(0, 12);
    const m = TD.map(x => x[0]).join('|'); if (m === cu) return; cu = m; muc.textContent = '';
    TD.forEach(([t], i) => { const b = D.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => toi(TD[i][1]); muc.append(b) });
  };

  // danh sách dài: hiện trước một phần, bấm để xem hết (không còn khung cuộn lồng trong trang)
  const gon = ul => { const dong = ul.children, n = ul.id === 'list' ? 24 : ul.closest('.bdg') ? 8 : 24; let b = ul.nextElementSibling; if (!b || !b.classList.contains('bc-them')) b = null;
    const mo = ul.dataset.bcMo === '1', che = dong.length > n + 4 && !mo;
    for (let i = 0; i < dong.length; i++) dong[i].classList.toggle('bc-an', che && i >= n);
    if (!che) { if (b) b.remove(); return }
    if (!b) { b = D.createElement('button'); b.type = 'button'; b.className = 'bc-them'; ul.after(b); b.onclick = e => { e.stopPropagation(); ul.dataset.bcMo = '1'; gon(ul) } }
    const chu = `Xem tất cả ${dong.length.toLocaleString('vi-VN')} căn`; if (b.textContent !== chu) b.textContent = chu };
  const soat = () => { if (la('a') || la('d')) D.querySelectorAll('.bc-tt .quy, .bc-tt #list, .bc-tt .bdg ul').forEach(gon); lapMuc() };
  let h = 0; const hen = () => { clearTimeout(h); h = setTimeout(soat, 250) };
  if (tt) new MutationObserver(ds => { if (ds.some(m => !(m.target.closest && m.target.closest('#card')))) hen() }).observe(tt, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  soat(); addEventListener('load', hen);

  // nút "Thông tin" cũ trên sa bàn -> "Tìm căn": xuống thẳng ô tìm
  const bi = la('a') && $('bInfo'), q = $('q');
  if (bi && q) { bi.textContent = 'Tìm căn'; bi.style.display = ''; bi.addEventListener('click', e => { e.stopImmediatePropagation(); q.focus({ preventScroll: true }); toi(q.form || q) }, true) }

  // thẻ tóm tắt căn
  const card = $('card') || D.querySelector('.bc-e .side .card'); if (!card || !san) return;
  const tom = D.createElement('div'); tom.className = 'bc-tom'; tom.hidden = true; tom.setAttribute('role', 'status');
  (san.id === 'g3' ? san.parentNode : san).append(tom);
  ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'mousedown', 'click', 'dblclick', 'wheel'].forEach(t => tom.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  let ten = '', tuDuoi = 0, dong = '';
  // thẻ căn đang ở ngay trước mắt, hoặc bấm ngay trên sơ đồ cạnh thẻ căn: đứng yên tại chỗ
  const trongTT = e => { if (!tt || !tt.contains(e.target) || card.contains(e.target)) return; const r = card.getBoundingClientRect(); tuDuoi = (r.height && r.top < innerHeight - 120 && r.bottom > 120) || (la('b') && e.target.closest('section') === card.closest('section')) ? 0 : Date.now() };
  // bảng hàng căn hộ (Alumi) nằm trên sa bàn: bấm căn ở danh sách dưới thì đưa về sa bàn để xem
  if (tt) tt.addEventListener('click', e => { if (e.target.closest('.quy button')) { let n = 0; const cho = setInterval(() => { const bh = $('bh'), hien = bh && bh.classList.contains('show') && !card.getClientRects().length; if (hien || ++n > 20) clearInterval(cho); if (hien) dau() }, 150) } }, true);
  ['pointerdown', 'submit', 'keydown'].forEach(t => D.addEventListener(t, trongTT, true));
  const hien = el => !!(el && el.getClientRects().length);
  const doc = () => {
    const t = [...card.querySelectorAll('.unit h4, h3, h2, b.m, .cd')].find(hien), dt = [...card.querySelectorAll('dt')].filter(x => hien(x) && !x.classList.contains('h') && x.nextElementSibling);
    if (!hien(card) || !t || !t.textContent.trim() || /^(chọn|bấm) /i.test(t.textContent.trim()) || !dt.length) return null;
    const ds = dt.map(x => [x.textContent.trim(), x.nextElementSibling.textContent.trim(), x.nextElementSibling.classList.contains('big')]).filter(x => x[1] && x[1].length < 46);
    const gia = ds.filter(x => x[2] || /^(giá|tổng giá|tttđ|ttsớm|tt sớm|chuyển nhượng)/i.test(x[0])).slice(0, 2);
    const tag = card.querySelector('#cTag, .bg, .badge, .tt, .tag');
    return { ten: t.textContent.trim(), tag: hien(tag) ? tag.textContent.trim() : '', ds: [...gia, ...ds.filter(x => !gia.includes(x))].slice(0, innerWidth < 700 ? 4 : 6) };
  };
  const ve = () => {
    const d = doc(); if (!d) { ten = dong = ''; tom.hidden = true; return }
    const moi = d.ten !== ten; ten = d.ten; if (moi) dong = '';
    if (dong === ten) return;
    tom.innerHTML = '<div class="d"><b></b><button type="button" aria-label="Đóng">×</button></div><span class="t"></span><dl></dl><button type="button" class="x">Xem chi tiết căn</button>';
    tom.querySelector('b').textContent = d.ten; const s = tom.querySelector('.t'); s.textContent = d.tag; s.hidden = !d.tag;
    const dl = tom.querySelector('dl'); d.ds.forEach(([a, b]) => { const x = D.createElement('dt'), y = D.createElement('dd'); x.textContent = a; y.textContent = b; dl.append(x, y) });
    tom.querySelector('.d button').onclick = () => { dong = ten; tom.hidden = true; const x = card.querySelector('.x'); if (x) x.click() };
    tom.querySelector('.x').onclick = async () => { if (D.fullscreenElement) try { await D.exitFullscreen() } catch (_) { } if (R.classList.contains('tmh-bat')) { const b = $('tmh'); if (b) b.click(); await new Promise(r => setTimeout(r, 350)) } toi(card) };
    tom.hidden = false;
    // chọn căn từ danh sách bên dưới: đưa người xem về sa bàn, trừ khi thẻ căn đang ở ngay trước mắt
    if (moi && Date.now() - tuDuoi < 2500) dau()
  };
  let h2 = 0; new MutationObserver(() => { clearTimeout(h2); h2 = setTimeout(ve, 60) }).observe(card, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
  setTimeout(ve, 300);
})();
