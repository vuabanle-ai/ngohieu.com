// Danh bạ ẩm thực ngohieu.com/am-thuc – trang từng khu
(() => {
  const KHU = document.body.dataset.khu;
  const K = AT_KHU[KHU], L = AT_LOAI, DS = (AT_QUAN[KHU] || []).slice();
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const bo = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

  const TX = {
    vi: { tim:'Tìm quán hoặc món: phở, lẩu, cà phê…', tatca:'Tất cả', moiluc:'Mọi lúc', sang:'Sáng', trua:'Trưa', chieu:'Chiều', toi:'Tối', dem:'Đêm', dangmo:'Đang mở',
      quan:'quán', ds:'Danh sách', bd:'Bản đồ', mo:'Đang mở', dong:'Đã đóng', nr:'Giờ chưa xác minh', chiduong:'Chỉ đường', anh:'Xem ảnh', goi:'Gọi', fb:'Fanpage',
      khong:'Chưa có quán phù hợp. Thử bỏ bớt bộ lọc nhé.', goiy:'Hôm nay ăn gì?', doi:'Đổi món khác', xem:'Xem quán', hoi:'Để Hiếu gợi ý một quán nhé!',
      gia:'Giá', mon:'Món nổi bật', uoc:'giờ ước tính', bamdi:'Bấm vào bản đồ để chỉ đường tới quán' },
    en: { tim:'Search a place or dish: pho, hotpot, coffee…', tatca:'All', moiluc:'Any time', sang:'Morning', trua:'Noon', chieu:'Afternoon', toi:'Evening', dem:'Night', dangmo:'Open now',
      quan:'places', ds:'List', bd:'Map', mo:'Open', dong:'Closed', nr:'Hours unverified', chiduong:'Directions', anh:'Photos', goi:'Call', fb:'Page',
      khong:'No matching places. Try removing a filter.', goiy:'What to eat today?', doi:'Another pick', xem:'View place', hoi:'Let Hiếu pick a place for you!',
      gia:'Price', mon:'Known for', uoc:'estimated hours', bamdi:'Tap the map for directions' }
  };
  let lang = (() => { try { return localStorage.getItem('at_lang') || 'vi'; } catch (e) { return 'vi'; } })();
  const T = k => TX[lang][k];

  const BUOI = [['all',null],['now',null],['sang',[6,10.5]],['trua',[10.5,14]],['chieu',[14,17]],['toi',[17,21]],['dem',[21,24]]];
  const st = { q:'', c:'all', b:'all', v:'list', sel:null };

  const gio = x => x.h || (L[x.c] && L[x.c].gio) || [[8,21]];
  const nowH = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const moLuc = (x, t) => gio(x).some(([a, b]) => t >= a && t < b);
  const giao = (x, [a, b]) => gio(x).some(([p, q]) => p < b && q > a);
  const fmt = h => { const g = Math.floor(h), m = Math.round((h - g) * 60); return (g === 24 ? '24' : String(g).padStart(2,'0')) + ':' + String(m).padStart(2,'0'); };
  const gioTxt = x => x.h ? x.h.map(([a,b]) => (a === 0 && b === 24) ? '24/7' : fmt(a) + '–' + fmt(b)).join(', ') : '';
  const mapQ = x => encodeURIComponent(x.n + ', ' + x.a + ', ' + K.gm);
  const linkMap = x => 'https://www.google.com/maps/search/?api=1&query=' + mapQ(x);
  const linkDir = x => 'https://www.google.com/maps/dir/?api=1&destination=' + mapQ(x);
  const embed = x => 'https://maps.google.com/maps?q=' + (x ? mapQ(x) : encodeURIComponent(K.gm)) + '&z=' + (x ? 17 : 15) + '&output=embed';

  function loc() {
    const q = bo(st.q).trim(), t = nowH();
    return DS.filter(x => {
      if (st.c !== 'all' && x.c !== st.c) return false;
      if (st.b === 'now' && !moLuc(x, t)) return false;
      const b = BUOI.find(y => y[0] === st.b);
      if (b && b[1] && !giao(x, b[1])) return false;
      if (q && !bo([x.n, x.a, x.m, L[x.c].vi, L[x.c].en, x.x].join(' ')).includes(q)) return false;
      return true;
    });
  }

  function trangThai(x) {
    if (!x.h) return '<span class="st nr">' + T('nr') + '</span>';
    return moLuc(x, nowH()) ? '<span class="st mo">● ' + T('mo') + '</span>' : '<span class="st dong">' + T('dong') + '</span>';
  }
  function nut(x) {
    let s = '<a class="pri" href="' + linkDir(x) + '" target="_blank" rel="noopener">📍 ' + T('chiduong') + '</a>';
    s += '<a href="' + linkMap(x) + '" target="_blank" rel="noopener">📷 ' + T('anh') + '</a>';
    if (x.t) s += '<a href="tel:' + x.t.replace(/[^\d+]/g, '') + '">📞 ' + T('goi') + '</a>';
    if (x.w && /facebook\.com/.test(x.w)) s += '<button type="button" data-fb="' + x.id + '">👍 ' + T('fb') + '</button>';
    else if (x.w) s += '<a href="' + esc(x.w) + '" target="_blank" rel="noopener nofollow">🌐 Web</a>';
    return s;
  }
  // Ảnh minh họa theo loại món (Unsplash), chọn cố định theo mã quán để các thẻ khác nhau
  function anh(x) {
    const ds = (window.AT_ANH || {})[x.c]; if (!ds || !ds.length) return '';
    let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return '<img loading="lazy" alt="" src="https://images.unsplash.com/photo-' + ds[h % ds.length] + '?w=640&h=320&fit=crop&auto=format&q=70"><span class="mh">' + (lang === 'vi' ? 'Ảnh minh họa' : 'Illustrative') + '</span>';
  }
  function moFb(x) {
    const d = $('#dFb');
    $('#fbTen').textContent = x.n;
    $('#fbKhung').innerHTML = '<iframe title="Fanpage ' + esc(x.n) + '" src="https://www.facebook.com/plugins/page.php?href=' + encodeURIComponent(x.w) + '&tabs=timeline&width=340&height=520&small_header=true&adapt_container_width=true&hide_cover=false" width="340" height="520" style="border:0;overflow:hidden;max-width:100%" scrolling="no" allow="encrypted-media"></iframe>';
    $('#fbMo').href = x.w;
    d.showModal();
  }
  function the(x) {
    const l = L[x.c];
    const gt = gioTxt(x);
    return '<article class="cd' + (st.sel === x.id ? ' sel' : '') + '" data-id="' + x.id + '">' +
      '<div class="ph" style="background:' + l.mau + ';color:' + l.chu + '">' + anh(x) + '<span class="lb2">' + l.ic + ' ' + l[lang] + '</span>' + trangThai(x) + '</div>' +
      '<div class="bd"><h3>' + esc(x.n) + '</h3><div class="ad">📍 ' + esc(x.a) + '</div>' +
      (x.m ? '<div class="mn"><b>' + T('mon') + ':</b> ' + esc(x.m) + '</div>' : '') +
      '<div class="meta">' + (gt ? '<span class="t gr">🕒 ' + gt + '</span>' : '') + (x.p ? '<span class="t">💰 ' + esc(x.p) + '</span>' : '') + (x.x ? '<span class="t ck">' + esc(x.x) + '</span>' : '') + '</div>' +
      '<div class="bt">' + nut(x) + '</div></div></article>';
  }

  function veChip() {
    const dem = {}; DS.forEach(x => dem[x.c] = (dem[x.c] || 0) + 1);
    let s = '<button data-c="all" class="' + (st.c === 'all' ? 'on' : '') + '">🍴 ' + T('tatca') + '<em>' + DS.length + '</em></button>';
    Object.keys(L).forEach(k => { if (dem[k]) s += '<button data-c="' + k + '" class="' + (st.c === k ? 'on' : '') + '">' + L[k].ic + ' ' + L[k][lang] + '<em>' + dem[k] + '</em></button>'; });
    $('#loai').innerHTML = s;
    $('#buoi').innerHTML = BUOI.map(([k]) => '<button data-b="' + k + '" class="' + (st.b === k ? 'on' : '') + '">' + (k === 'all' ? T('moiluc') : k === 'now' ? '🟢 ' + T('dangmo') : T(k)) + '</button>').join('');
  }

  function ve() {
    if (LM) { try { LM.remove(); } catch (e) {} LM = null; }
    const r = loc();
    $('#dem').textContent = r.length + ' ' + T('quan') + ' · ' + K.ten;
    document.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.v === st.v));
    const o = $('#kq');
    if (!r.length) { o.innerHTML = '<div class="empty">' + T('khong') + '</div>'; return; }
    if (st.v === 'list') { o.innerHTML = '<div class="list">' + r.map(the).join('') + '</div>'; return; }
    let x = r.find(y => y.id === st.sel) || null;
    o.innerHTML = '<div class="mapv"><div class="side">' + r.map(y => '<div class="mi' + (x && x.id === y.id ? ' sel' : '') + '" data-id="' + y.id + '"><span class="ic">' + L[y.c].ic + '</span><span><b>' + esc(y.n) + '</b><small>' + esc(y.a) + '</small></span></div>').join('') +
      '</div><div class="frame"><div id="lmap"></div><div class="map-note">📍 ' + (lang === 'vi' ? 'Ghim theo cụm ẩm thực · bấm ghim xem quán, bấm “Chỉ đường” để đi tới đúng quán' : 'Pins show food clusters · tap for places & directions') + '</div></div></div>';
    veBanDo(r, x);
  }

  // Trang chi tiết quán: ảnh, thông tin, thực đơn, bản đồ chỉ đường, fanpage
  function anhLon(x, i) {
    const ds = (window.AT_ANH || {})[x.c] || []; if (!ds.length) return '';
    let h = 0; for (const ch of x.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return 'https://images.unsplash.com/photo-' + ds[(h + i) % ds.length] + '?w=900&h=520&fit=crop&auto=format&q=72';
  }
  function moChiTiet(id) {
    const x = DS.find(y => y.id === id); if (!x) return;
    const l = L[x.c], ds = (window.AT_ANH || {})[x.c] || [];
    const gt = gioTxt(x);
    const mon = (x.menu && x.menu.length) ? x.menu : String(x.m || '').split(/[,;]| – /).map(t => t.trim()).filter(Boolean).map(t => [t.charAt(0).toUpperCase() + t.slice(1), '']);
    const thumbs = ds.length > 1 ? '<div class="ct-th">' + [0,1,2].slice(0, Math.min(3, ds.length)).map(i => '<img loading="lazy" alt="" data-anh="' + anhLon(x, i) + '" src="' + anhLon(x, i).replace('w=900&h=520', 'w=200&h=130') + '">').join('') + '</div>' : '';
    let h = '<button class="x" type="button" data-dongct aria-label="Đóng">×</button>' +
      '<div class="ct-hero" style="background:' + l.mau + '"><img id="ctAnh" alt="" src="' + anhLon(x, 0) + '"><span class="lb2">' + l.ic + ' ' + l[lang] + '</span><span class="mh">' + (lang === 'vi' ? 'Ảnh minh họa' : 'Illustrative') + '</span></div>' + thumbs +
      '<div class="ct-bd"><h2>' + esc(x.n) + '</h2>' +
      '<div class="ct-st">' + trangThai(x).replace('class="st', 'class="t st') + '</div>' +
      '<ul class="ct-tt">' +
        '<li>📍 <span>' + esc(x.a) + '<br><small>' + esc(K.full) + '</small></span></li>' +
        '<li>🕒 <span>' + (gt || '<em>' + T('nr') + '</em>') + '</span></li>' +
        (x.p ? '<li>💰 <span>' + esc(x.p) + '</span></li>' : '') +
        (x.t ? '<li>📞 <span><a href="tel:' + x.t.replace(/[^\d+]/g, '') + '">' + esc(x.t) + '</a></span></li>' : '') +
        (x.x ? '<li>💡 <span>' + esc(x.x) + '</span></li>' : '') +
      '</ul>' +
      '<div class="bt ct-nut">' + nut(x) + '</div>' +
      '<h3>📋 ' + (lang === 'vi' ? 'Thực đơn – món nổi bật' : 'Menu highlights') + '</h3>' +
      (mon.length ? '<ul class="ct-menu">' + mon.map(([t, g]) => '<li><span>' + esc(t) + '</span>' + (g ? '<b>' + esc(g) + '</b>' : '') + '</li>').join('') + '</ul>' : '') +
      '<p class="ct-note">' + (lang === 'vi' ? 'Thực đơn đầy đủ và giá đang cập nhật. Chủ quán gửi menu qua Zalo <a href="https://zalo.me/0914669669" target="_blank" rel="noopener">0914.669.669</a> để được đăng miễn phí.' : 'Full menu coming soon.') + '</p>' +
      '<h3>📷 ' + (lang === 'vi' ? 'Hình ảnh' : 'Photos') + '</h3>' +
      '<div class="ct-gal">' + ds.map((_, i) => '<img loading="lazy" alt="" data-anh="' + anhLon(x, i) + '" src="' + anhLon(x, i).replace('w=900&h=520', 'w=400&h=300') + '">').join('') + '</div>' +
      '<p class="ct-note">' + (lang === 'vi' ? 'Ảnh minh họa món ' + l.vi.toLowerCase() + ' (Unsplash). ' : 'Illustrative photos. ') + '<a href="' + linkMap(x) + '" target="_blank" rel="noopener">' + (lang === 'vi' ? 'Xem ảnh thật của quán trên Google Maps →' : 'Real photos on Google Maps →') + '</a></p>' +
      '<h3>🧭 ' + (lang === 'vi' ? 'Bản đồ & chỉ đường' : 'Map & directions') + '</h3>' +
      '<div class="ct-map"><iframe title="Bản đồ" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="' + embed(x) + '"></iframe><a class="dir-ov" href="' + linkDir(x) + '" target="_blank" rel="noopener"><span>🧭 ' + T('bamdi') + '</span></a></div>' +
      (x.w && /facebook\.com/.test(x.w) ? '<h3>📷 ' + (lang === 'vi' ? 'Ảnh và bài đăng từ fanpage quán' : 'From the venue page') + '</h3><div class="ct-fb"><iframe title="Fanpage" src="https://www.facebook.com/plugins/page.php?href=' + encodeURIComponent(x.w) + '&tabs=timeline&width=500&height=600&small_header=true&adapt_container_width=true" width="500" height="600" style="border:0;overflow:hidden;max-width:100%" scrolling="no" allow="encrypted-media"></iframe></div>' :
        '<a class="ct-gg" href="' + linkMap(x) + '" target="_blank" rel="noopener">📷 ' + (lang === 'vi' ? 'Xem ảnh thật và đánh giá của quán trên Google Maps' : 'See real photos & reviews on Google Maps') + ' →</a>') +
      '</div>';
    const d = $('#dCt'); d.innerHTML = h; d.showModal(); d.scrollTop = 0;
    d.querySelectorAll('[data-anh]').forEach(im => im.onclick = () => { $('#ctAnh').src = im.dataset.anh; d.scrollTop = 0; });
    try { history.replaceState(null, '', '#' + x.id); } catch (e) {}
  }
  // Bản đồ ẩm thực (Leaflet + OpenStreetMap)
  let LM = null, LL = null, MK = {};
  const cumCua = x => { const ds = (window.AT_CUM || {})[KHU] || []; const a = bo(x.a); return ds.find(c => c.k.some(k => a.includes(bo(k)))) || ds[ds.length - 1]; };
  function taiLeaflet() {
    if (window.L && window.L.map) return Promise.resolve();
    if (taiLeaflet.p) return taiLeaflet.p;
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
    return taiLeaflet.p = new Promise((ok, loi) => { const sc = document.createElement('script'); sc.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; sc.onload = ok; sc.onerror = loi; document.head.appendChild(sc); });
  }
  function popupCum(c, ds) {
    return '<div class="pp"><b class="pp-t">📍 ' + esc(c.ten) + ' · ' + ds.length + ' ' + T('quan') + '</b><div class="pp-l">' + ds.map(y => '<div class="pp-i' + (st.sel === y.id ? ' sel' : '') + '"><span>' + L[y.c].ic + ' ' + esc(y.n) + '<small>' + esc(y.a) + '</small></span><span class="pp-b"><button type="button" data-xem="' + y.id + '">' + T('xem') + '</button><a href="' + linkDir(y) + '" target="_blank" rel="noopener">🧭</a></span></div>').join('') + '</div></div>';
  }
  function veBanDo(r, x) {
    taiLeaflet().then(() => {
      const el = document.getElementById('lmap'); if (!el) return;
      LM = window.L.map(el, { scrollWheelZoom: true, zoomControl: true });
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(LM);
      const nhom = {}; r.forEach(y => { const c = cumCua(y); if (!c) return; (nhom[c.id] = nhom[c.id] || { c, ds: [] }).ds.push(y); });
      MK = {}; const b = [];
      Object.values(nhom).forEach(({ c, ds }) => {
        const ic = window.L.divIcon({ className: 'pin', html: '<div class="pin-b"><span>' + (L[ds[0].c] || {}).ic + '</span><em>' + ds.length + '</em></div><i></i>', iconSize: [56, 64], iconAnchor: [28, 62], popupAnchor: [0, -58] });
        const m = window.L.marker(c.ll, { icon: ic, title: c.ten }).addTo(LM).bindPopup(popupCum(c, ds), { maxWidth: 320, minWidth: 260, className: 'pp-w' });
        MK[c.id] = m; b.push(c.ll);
      });
      if (b.length > 1) LM.fitBounds(b, { padding: [50, 50], maxZoom: 16 }); else if (b.length) LM.setView(b[0], 16);
      if (x) { const c = cumCua(x); if (MK[c.id]) { LM.setView(c.ll, 16); MK[c.id].openPopup(); } }
    }).catch(() => { const el = document.getElementById('lmap'); if (el) el.innerHTML = '<iframe title="Bản đồ" src="' + embed(null) + '" style="border:0;width:100%;height:100%"></iframe>'; });
  }
  function chonQuan(id) {
    if (st.v === 'map' && LM && document.getElementById('lmap')) {
      st.sel = id; document.querySelectorAll('.mi').forEach(m => m.classList.toggle('sel', m.dataset.id === id));
      const x = DS.find(y => y.id === id), c = cumCua(x);
      if (MK[c.id]) { LM.setView(c.ll, 16); MK[c.id].setPopupContent(popupCum(c, loc().filter(y => cumCua(y).id === c.id))); MK[c.id].openPopup(); }
      if (innerWidth <= 760) document.querySelector('.mapv .frame').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    st.sel = id; st.v = 'map'; ve();
    const el = document.querySelector('.mi.sel'); if (el && innerWidth > 760) el.scrollIntoView({ block: 'nearest' });
    if (innerWidth <= 760) document.querySelector('.mapv').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function chu() {
    document.documentElement.lang = lang;
    $('#q').placeholder = T('tim');
    $('#btnLang').textContent = lang === 'vi' ? 'EN' : 'VI';
    $('#sDs').textContent = '☰ ' + T('ds'); $('#sBd').textContent = '🗺️ ' + T('bd');
    $('#botHoi').textContent = T('hoi');
    veChip(); ve();
  }

  // Linh vật "Hiếu" gợi ý món
  function goiY() {
    const t = nowH();
    let pool = loc().filter(x => x.c !== 'khu' && moLuc(x, t));
    if (!pool.length) pool = loc().filter(x => x.c !== 'khu');
    if (!pool.length) pool = DS.filter(x => x.c !== 'khu');
    const x = pool[Math.floor(Math.random() * pool.length)];
    const b = $('#bubble');
    b.innerHTML = '<small>' + T('goiy') + '</small><b>' + L[x.c].ic + ' ' + esc(x.n) + '</b><div style="font-size:13.5px;color:var(--mut)">' + esc(x.m || x.a) + '</div>' +
      '<div class="bt"><button type="button" data-xem="' + x.id + '">' + T('xem') + '</button><button type="button" id="doi">🎲 ' + T('doi') + '</button></div>';
    b.classList.add('on');
  }

  document.addEventListener('click', e => {
    const c = e.target.closest('[data-c]'); if (c) { st.c = c.dataset.c; veChip(); ve(); return; }
    const b = e.target.closest('[data-b]'); if (b) { st.b = b.dataset.b; veChip(); ve(); return; }
    const v = e.target.closest('.seg [data-v]'); if (v) { st.v = v.dataset.v; ve(); return; }
    if (e.target.closest('#btnLang')) { lang = lang === 'vi' ? 'en' : 'vi'; try { localStorage.setItem('at_lang', lang); } catch (er) {} chu(); return; }
    if (e.target.closest('#face')) { const bb = $('#bubble'); if (bb.classList.contains('on') && !bb.querySelector('[data-xem]')) goiY(); else if (bb.classList.contains('on')) bb.classList.remove('on'); else goiY(); return; }
    if (e.target.closest('#doi')) { goiY(); return; }
    const xm = e.target.closest('[data-xem]'); if (xm) { $('#bubble').classList.remove('on'); moChiTiet(xm.dataset.xem); return; }
    if (e.target.closest('[data-dongct]')) { $('#dCt').close(); return; }
    const bd = e.target.closest('[data-xembd]'); if (bd) { $('#dCt').close(); chonQuan(bd.dataset.xembd); return; }
    const fb = e.target.closest('[data-fb]'); if (fb) { moFb(DS.find(y => y.id === fb.dataset.fb)); return; }
    if (e.target.closest('[data-dong]')) { $('#dFb').close(); return; }
    if (e.target.id === 'dCt') { $('#dCt').close(); return; }
    if (e.target.closest('a') || e.target.closest('dialog')) return;
    const mi = e.target.closest('.mi'); if (mi) { chonQuan(mi.dataset.id); return; }
    const cd = e.target.closest('.cd'); if (cd) moChiTiet(cd.dataset.id);
  });
  $('#q').addEventListener('input', e => { st.q = e.target.value; ve(); });
  $('#sf').addEventListener('submit', e => e.preventDefault());

  // Gắn tab khu, giới thiệu
  $('#tabs').innerHTML = Object.keys(AT_KHU).map(k => '<a href="/am-thuc/' + k + '/" class="' + (k === KHU ? 'on' : '') + '">' + AT_KHU[k].ten + ' <span style="opacity:.6">' + (AT_QUAN[k] || []).length + '</span></a>').join('');
  $('#intro').textContent = K.mo;
  $('#sb').href = K.saban; $('#sb').textContent = '🏢 ' + K.sabanTen;
  $('#cn').textContent = AT_CAPNHAT;

  // Dữ liệu có cấu trúc cho Google
  const ld = { '@context':'https://schema.org', '@type':'ItemList', name:'Ẩm thực ' + K.ten,
    itemListElement: DS.filter(x => x.c !== 'khu').map((x, i) => ({ '@type':'ListItem', position:i + 1, item:{ '@type':'Restaurant', name:x.n, address:x.a + ', ' + K.full, servesCuisine:x.m || L[x.c].vi, telephone:x.t || undefined } })) };
  const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);

  setTimeout(() => { if (!sessionStorage.getItem('at_bot')) { $('#bubble').classList.add('on'); try { sessionStorage.setItem('at_bot', 1); } catch (e) {} } }, 1500);
  chu();
  if (location.hash && DS.find(y => y.id === location.hash.slice(1))) moChiTiet(location.hash.slice(1));
  $('#dCt').addEventListener('close', () => { try { history.replaceState(null, '', location.pathname); } catch (e) {} });
})();
