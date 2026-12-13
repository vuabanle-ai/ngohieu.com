/* Tiện ích khu đô thị – ngohieu.com/tien-ich */
(function () {
  const $ = s => document.querySelector(s);
  const KHU = document.body.dataset.khu || 'ecopark';
  const KH = window.TI_KHU, L = window.TI_LOAI;
  const DS = (window.TI[KHU] || []).filter(x => !x.dong);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bo = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const st = { c: 'all', q: '', mo: false, v: 'list' };
  let ME = null;

  const nowH = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const moLuc = x => !(x.nghi && x.nghi.includes(new Date().getDay())) && (x.h || []).some(([a, b]) => { const t = nowH(); return b > 24 ? (t >= a || t < b - 24) : (t >= a && t < b); });
  const fmt = h => { h = h % 24 || (h === 24 ? 24 : 0); const g = Math.floor(h), m = Math.round((h - g) * 60); return String(g).padStart(2, '0') + ':' + String(m).padStart(2, '0'); };
  const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const gioTxt = x => x.h ? x.h.map(([a, b]) => (a === 0 && b === 24) ? 'Mở 24/7' : fmt(a) + '–' + fmt(b)).join(', ') + (x.nghi && x.nghi.length ? ' (nghỉ ' + x.nghi.map(d => THU[d]).join(', ') + ')' : '') : '';
  const km = (a, b) => { const R = 6371, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  const kc = x => ME && x.ll ? km(ME, x.ll) : null;
  const kcTxt = d => d < 1 ? Math.round(d * 100) * 10 + ' m' : d.toFixed(1).replace('.', ',') + ' km';
  const linkDir = x => 'https://www.google.com/maps/dir/?api=1&destination=' + (x.ll ? x.ll.join(',') : encodeURIComponent(x.n + ', ' + x.a));
  const linkMap = x => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(x.n + ', ' + (x.a || KH[KHU].ten)) + (x.ll ? '&query_place_id=' : '');

  function trangThai(x) {
    if (!x.h) return '<span class="st nr">Giờ chưa xác minh</span>';
    return moLuc(x) ? '<span class="st mo">● Đang mở cửa</span>' : '<span class="st dong">Đã đóng cửa</span>';
  }
  function nut(x) {
    let s = '<a class="pri" href="' + linkDir(x) + '" target="_blank" rel="noopener">📍 Chỉ đường</a>';
    if (x.t) s += '<a href="tel:' + x.t.replace(/[^\d+]/g, '') + '">📞 Gọi</a>';
    s += '<a href="' + linkMap(x) + '" target="_blank" rel="noopener">🗺️ Xem trên bản đồ</a>';
    s += '<button type="button" class="chiase" data-link="' + x.id + '">🔗 Gửi link</button>';
    return s;
  }
  function the(x) {
    const l = L[x.c]; const gt = gioTxt(x); const d = kc(x);
    return '<article class="cd" id="' + x.id + '" data-id="' + x.id + '">' +
      (x.img && x.img.length ? '<div class="ph" style="background:' + l.mau + ' url(' + x.img[0] + ') center/cover;color:' + l.chu + '">' : '<div class="ph" style="background:' + l.mau + ';color:' + l.chu + '"><span class="noimg">' + l.ic + '</span>') + '<span class="lb2">' + l.ic + ' ' + l.vi + '</span>' + trangThai(x) + '</div>' +
      (d != null ? '<span class="kc-b">📍 Cách bạn ' + kcTxt(d) + '</span>' : '') +
      '<div class="bd"><h3>' + esc(x.n) + '</h3><div class="ad">📍 ' + esc(x.a) + '</div>' +
      (x.m ? '<div class="mn"><b>Dịch vụ:</b> ' + esc(x.m) + '</div>' : '') +
      '<div class="meta">' + (gt ? '<span class="t gr">🕒 ' + gt + '</span>' : '') + (x.x ? '<span class="t ck">' + esc(x.x) + '</span>' : '') + '</div>' +
      '<div class="bt">' + nut(x) + '</div></div></article>';
  }
  function loc() {
    const q = bo(st.q).trim(), ws = q.split(/\s+/).filter(Boolean);
    let r = DS.filter(x => (st.c === 'all' || x.c === st.c) && (!st.mo || (x.h && moLuc(x))) &&
      (!ws.length || ws.every(w => bo(x.n + ' ' + x.a + ' ' + (x.m || '') + ' ' + L[x.c].vi).includes(w))));
    if (ME) r.sort((a, b) => (kc(a) ?? 99) - (kc(b) ?? 99));
    return r;
  }
  function veChip() {
    const dem = {}; DS.forEach(x => dem[x.c] = (dem[x.c] || 0) + 1);
    const soQuan = (window.TI_SO_QUAN || {})[KHU];
    let s = soQuan ? '<a class="am-link" href="/am-thuc/' + KHU + '/">🍜 Ẩm thực <em>' + soQuan + '</em> →</a>' : '';
    s += '<button data-c="all" class="' + (st.c === 'all' ? 'on' : '') + '">✨ Tất cả<em>' + DS.length + '</em></button>';
    Object.keys(L).forEach(k => { if (dem[k]) s += '<button data-c="' + k + '" class="' + (st.c === k ? 'on' : '') + '">' + L[k].ic + ' ' + L[k].vi + '<em>' + dem[k] + '</em></button>'; });
    $('#loai').innerHTML = '<div class="hang"><div class="hang-c">' + s + '</div></div>';
    $('#buoi').innerHTML = '<button data-mo="0" class="' + (st.mo ? '' : 'on') + '">Mọi lúc</button><button data-mo="1" class="' + (st.mo ? 'on' : '') + '">🟢 Đang mở cửa</button>' +
      '<button type="button" id="ganDay" class="gan">📍 ' + (ME ? 'Đang xếp gần bạn nhất' : 'Tìm quanh đây') + '</button>';
  }
  let MAP = null, LAYER = null;
  function ve() {
    const ds = loc();
    $('#dem').textContent = ds.length + ' địa điểm';
    if (st.v === 'map') { $('#kq').innerHTML = '<div id="map" style="height:70vh;border-radius:18px;overflow:hidden"></div>'; veMap(ds); return; }
    $('#kq').innerHTML = ds.length ? '<div class="list">' + ds.map(the).join('') + '</div>' : '<p class="empty">Chưa có địa điểm phù hợp. Anh chị thử bỏ bớt bộ lọc nhé.</p>';
  }
  function veMap(ds) {
    const go = () => {
      MAP = L_.map('map'); L_.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(MAP);
      const b = []; ds.filter(x => x.ll).forEach(x => { b.push(x.ll); L_.marker(x.ll, { icon: L_.divIcon({ className: 'ti-mk', html: '<span>' + L[x.c].ic + '</span>', iconSize: [30, 30] }) }).addTo(MAP).bindPopup('<b>' + esc(x.n) + '</b><br>' + esc(x.a) + '<br>' + (gioTxt(x) ? '🕒 ' + gioTxt(x) + '<br>' : '') + '<a href="' + linkDir(x) + '" target="_blank" rel="noopener">📍 Chỉ đường</a>'); });
      if (b.length) MAP.fitBounds(b, { padding: [30, 30], maxZoom: 17 }); else MAP.setView(KH[KHU].tam, 15);
    };
    let L_ = window.L;
    if (L_ && L_.map) return go();
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(c);
    const s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload = () => { L_ = window.L; go(); }; document.head.appendChild(s);
  }
  function toast(t) { let d = $('#atToast'); if (!d) { d = document.createElement('div'); d.id = 'atToast'; document.body.appendChild(d); } d.textContent = t; d.classList.add('on'); clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove('on'), 3200); }
  function chep(t) {
    const cu = () => { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:-1000px;opacity:0'; document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; };
    try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(() => true, cu); } catch (e) {}
    return Promise.resolve(cu());
  }
  document.addEventListener('click', e => {
    const lk = e.target.closest('[data-link]'); if (lk) {
      const y = DS.find(z => z.id === lk.dataset.link); if (!y) return;
      const url = location.origin + location.pathname + '?dd=' + encodeURIComponent(y.id);
      chep(y.n + ' – ' + y.a + '\nXem và chỉ đường: ' + url).then(ok => {
        toast(ok ? '✅ Đã sao chép link – dán vào Zalo, Messenger để gửi' : url);
        if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ title: y.n, text: y.n + ' – ' + y.a, url }).catch(() => {});
      });
      return;
    }
    const c = e.target.closest('#loai [data-c]'); if (c) { st.c = c.dataset.c; veChip(); ve(); return; }
    const m = e.target.closest('#buoi [data-mo]'); if (m) { st.mo = m.dataset.mo === '1'; veChip(); ve(); return; }
    if (e.target.closest('#ganDay')) {
      if (!navigator.geolocation) return toast('Máy không hỗ trợ định vị');
      navigator.geolocation.getCurrentPosition(p => { ME = [p.coords.latitude, p.coords.longitude]; veChip(); ve(); }, () => toast('Anh chị bật quyền vị trí để xếp địa điểm gần nhất nhé'), { enableHighAccuracy: true, timeout: 10000 });
      return;
    }
    const v = e.target.closest('[data-v]'); if (v) { st.v = v.dataset.v; document.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b === v)); ve(); }
  });
  $('#q').addEventListener('input', e => { st.q = e.target.value; ve(); });
  $('#sf').addEventListener('submit', e => e.preventDefault());

  $('#tabs').innerHTML = Object.keys(KH).map(k => '<a href="/tien-ich/' + k + '/" class="' + (k === KHU ? 'on' : '') + '">' + KH[k].ten + ' <span style="opacity:.6">' + (window.TI[k] || []).filter(x => !x.dong).length + '</span></a>').join('');
  try { const p = new URLSearchParams(location.search); if (p.get('loai') && L[p.get('loai')]) st.c = p.get('loai'); } catch (e) {}
  veChip(); ve();
  let dd = ''; try { dd = new URLSearchParams(location.search).get('dd') || ''; } catch (e) {}
  dd = dd || decodeURIComponent(location.hash.slice(1));
  if (dd && DS.find(x => x.id === dd)) { const el = document.getElementById(dd); if (el) { el.classList.add('sel'); el.scrollIntoView({ block: 'center' }); } }
  setInterval(() => { if (st.v === 'list') document.querySelectorAll('#kq .cd').forEach(a => { const x = DS.find(z => z.id === a.dataset.id); const s = a.querySelector('.st'); if (x && s) s.outerHTML = trangThai(x); }); }, 60000);
})();
