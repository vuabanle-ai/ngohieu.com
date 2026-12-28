/* Tiện ích khu đô thị – choduan.com/tien-ich */
(function () {
  const $ = s => document.querySelector(s);
  const KHU = document.body.dataset.khu || 'ecopark';
  const KH = window.TI_KHU, L = window.TI_LOAI;
  const DS = (window.TI[KHU] || []).filter(x => !x.dong);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bo = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const st = { c: 'all', q: '', mo: false, v: 'list', sx: 'phuhop' };
  let ME = null;
  const T = (k, v) => NN.T(k, v), tenL = k => NN.tenTI(k, L[k]);

  const nowH = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const moLuc = x => !(x.nghi && x.nghi.includes(new Date().getDay())) && (x.h || []).some(([a, b]) => { const t = nowH(); return b > 24 ? (t >= a || t < b - 24) : (t >= a && t < b); });
  const fmt = h => { h = h % 24 || (h === 24 ? 24 : 0); const g = Math.floor(h), m = Math.round((h - g) * 60); return String(g).padStart(2, '0') + ':' + String(m).padStart(2, '0'); };
  const gioTxt = x => x.h ? x.h.map(([a, b]) => (a === 0 && b === 24) ? T('ti_247') : fmt(a) + '–' + fmt(b)).join(', ') + (x.nghi && x.nghi.length ? ' (' + T('nghi') + ' ' + x.nghi.map(d => NN.thu(d)).join(', ') + ')' : '') : '';
  const km = (a, b) => { const R = 6371, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  const dongMuon = x => x.h ? Math.max(...x.h.map(g => g[1] < g[0] ? g[1] + 24 : g[1])) + 0.01 : 0;
  const kc = x => ME && x.ll ? km(ME, x.ll) : null;
  const kcTxt = d => d < 1 ? Math.round(d * 100) * 10 + ' m' : d.toFixed(1).replace('.', ',') + ' km';
  const linkDir = x => 'https://www.google.com/maps/dir/?api=1&destination=' + (x.ll ? x.ll.join(',') : encodeURIComponent(x.n + ', ' + x.a));
  const linkMap = x => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(x.n + ', ' + (x.a || KH[KHU].ten)) + (x.ll ? '&query_place_id=' : '');

  function trangThai(x) {
    if (!x.h) return '<span class="st nr">' + T('nr') + '</span>';
    return moLuc(x) ? '<span class="st mo">● ' + T('mo') + '</span>' : '<span class="st dong">' + T('dong') + '</span>';
  }
  function nut(x) {
    let s = '<a class="pri" href="' + linkDir(x) + '" target="_blank" rel="noopener">📍 ' + T('chiduong') + '</a>';
    if (x.t) s += '<a href="tel:' + x.t.replace(/[^\d+]/g, '') + '">📞 ' + T('goi') + '</a>';
    s += '<a href="' + linkMap(x) + '" target="_blank" rel="noopener">🗺️ ' + T('ti_xembd') + '</a>';
    s += '<button type="button" class="chiase" data-link="' + x.id + '">🔗 ' + T('ti_guilink') + '</button>';
    return s;
  }
  function the(x) {
    const l = L[x.c]; const gt = gioTxt(x); const d = kc(x);
    return '<article class="cd" id="' + x.id + '" data-id="' + x.id + '">' +
      (x.img && x.img.length ? '<div class="ph" style="background:' + l.mau + ' url(' + x.img[0] + ') center/cover;color:' + l.chu + '">' : '<div class="ph" style="background:' + l.mau + ';color:' + l.chu + '"><span class="noimg">' + l.ic + '</span>') + '<span class="lb2">' + l.ic + ' ' + tenL(x.c) + '</span>' + trangThai(x) + '</div>' +
      (d != null ? '<span class="kc-b">📍 ' + T('cachban', { d: kcTxt(d) }) + '</span>' : '') +
      '<div class="bd"><h3>' + esc(x.n) + '</h3><div class="ad">📍 ' + esc(x.a) + '</div>' +
      (x.m ? '<div class="mn"><b>' + T('ti_dichvu') + ':</b> ' + esc(NN.nd(x.m)) + '</div>' : '') +
      '<div class="meta">' + (gt ? '<span class="t gr">🕒 ' + gt + '</span>' : '') + (x.x ? '<span class="t ck">' + esc(NN.nd(x.x)) + '</span>' : '') + '</div>' +
      '<div class="bt">' + nut(x) + '</div></div></article>';
  }
  // Tìm hiểu ý (assets/tim-thong-minh.js): gõ sai, gõ liền, viết tắt vẫn ra
  let MAY = null; const may = () => MAY || (MAY = TTM.tao(DS, x => [[x.n, 10], [L[x.c].vi + ' ' + NN.tenTIall(x.c), 7], [x.m, 4], [x.a, 3]]));
  const GAN = { vi: 'Có phải anh/chị tìm:', en: 'Did you mean:', ko: '혹시 찾으시는 곳:', zh: '您是不是要找：', ja: 'もしかして：' };
  function loc() {
    const cau = NN.dichTu(st.q).trim(), hang = cau ? new Map(may().tim(cau).ds.map((x, i) => [x, i])) : null;
    let r = DS.filter(x => (st.c === 'all' || x.c === st.c) && (!st.mo || (x.h && moLuc(x))) &&
      (!hang || hang.has(x)));
    // Phù hợp nhất: khớp tên trước, rồi địa điểm có đủ giờ/SĐT/ảnh, giữ thứ tự gốc
    const diem = x => { const d = hang ? -20 * hang.get(x) : 0;
      return d + (x.h ? 3 : 0) + (x.t ? 2 : 0) + (x.img && x.img.length ? 2 : 0) + (x.ll ? 1 : 0); };
    const goc = new Map(DS.map((x, i) => [x.id, i]));
    if (st.sx === 'gan' && ME) r.sort((a, b) => (kc(a) ?? 99) - (kc(b) ?? 99));
    else if (st.sx === 'mo') r.sort((a, b) => ((b.h && moLuc(b)) ? 1 : 0) - ((a.h && moLuc(a)) ? 1 : 0) || (b.h ? 1 : 0) - (a.h ? 1 : 0) || goc.get(a.id) - goc.get(b.id));
    else if (st.sx === 'muon') r.sort((a, b) => dongMuon(b) - dongMuon(a) || goc.get(a.id) - goc.get(b.id));
    else if (st.sx === 'az') r.sort((a, b) => a.n.localeCompare(b.n, 'vi'));
    else r.sort((a, b) => diem(b) - diem(a) || goc.get(a.id) - goc.get(b.id));
    return r;
  }
  function veChip() {
    const dem = {}; DS.forEach(x => dem[x.c] = (dem[x.c] || 0) + 1);
    const soQuan = (window.TI_SO_QUAN || {})[KHU];
    let s = soQuan ? '<a class="am-link" href="/am-thuc/' + KHU + '/">🍜 ' + T('nav_at') + ' <em>' + soQuan + '</em> →</a>' : '';
    const li = Math.max(0, ['vi', 'en', 'ko', 'zh', 'ja'].indexOf((window.NN && NN.lang) || 'vi'));
    ((window.TI_THEM || {})[KHU] || []).forEach(o => { s += '<a class="am-link" href="' + o.href + '">' + o.ic + ' ' + (o.t[li] || o.t[0]) + ' →</a>'; });
    s += '<button data-c="all" class="' + (st.c === 'all' ? 'on' : '') + '">✨ ' + T('tatca') + '<em>' + DS.length + '</em></button>';
    Object.keys(L).forEach(k => { if (dem[k]) s += '<button data-c="' + k + '" class="' + (st.c === k ? 'on' : '') + '">' + L[k].ic + ' ' + tenL(k) + '<em>' + dem[k] + '</em></button>'; });
    $('#loai').innerHTML = '<div class="hang"><div class="hang-c">' + s + '</div></div>';
    $('#buoi').innerHTML = '<button data-mo="0" class="' + (st.mo ? '' : 'on') + '">' + T('moiluc') + '</button><button data-mo="1" class="' + (st.mo ? 'on' : '') + '">🟢 ' + T('mo') + '</button>' +
      '<button type="button" id="ganDay" class="gan">📍 ' + (ME ? T('ti_dangxep') : T('ti_timquanh')) + '</button>';
  }
  let MAP = null, LAYER = null;
  function ve() {
    const ds = loc();
    const SX = [['phuhop', T('sx_phuhop')], ['gan', T('sx_gan')], ['mo', T('sx_mo')], ['muon', T('sx_muon')], ['az', T('sx_az')]];
    $('#dem').innerHTML = '<label class="sx"><span>↕️ ' + T('sapxep') + '</span><select id="sx">' + SX.map(([k, t]) => '<option value="' + k + '"' + (st.sx === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label> <small class="so">' + esc(ds.length + ' ' + T('diadiem')) + '</small>';
    if (st.v === 'map') { $('#kq').innerHTML = '<div id="map" style="height:70vh;border-radius:18px;overflow:hidden"></div>'; veMap(ds); return; }
    $('#kq').innerHTML = ds.length ? '<div class="list">' + ds.map(the).join('') + '</div>' : '<p class="empty">' + T('ti_khong') + '</p>';
  }
  function veMap(ds) {
    const go = () => {
      MAP = L_.map('map'); L_.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(MAP);
      const b = []; ds.filter(x => x.ll).forEach(x => { b.push(x.ll); L_.marker(x.ll, { icon: L_.divIcon({ className: 'ti-mk', html: '<span>' + L[x.c].ic + '</span>', iconSize: [30, 30] }) }).addTo(MAP).bindPopup('<b>' + esc(x.n) + '</b><br>' + esc(x.a) + '<br>' + (gioTxt(x) ? '🕒 ' + gioTxt(x) + '<br>' : '') + '<a href="' + linkDir(x) + '" target="_blank" rel="noopener">📍 ' + T('chiduong') + '</a>'); });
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
      chep(y.n + ' – ' + y.a + '\n' + T('xemcd') + ': ' + url).then(ok => {
        toast(ok ? T('ti_dachep') : url);
        if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ title: y.n, text: y.n + ' – ' + y.a, url }).catch(() => {});
      });
      return;
    }
    const c = e.target.closest('#loai [data-c]'); if (c) { st.c = c.dataset.c; veChip(); ve(); return; }
    const m = e.target.closest('#buoi [data-mo]'); if (m) { st.mo = m.dataset.mo === '1'; veChip(); ve(); return; }
    if (e.target.closest('#ganDay')) {
      if (!navigator.geolocation) return toast(T('ti_kohotro'));
      navigator.geolocation.getCurrentPosition(p => { ME = [p.coords.latitude, p.coords.longitude]; st.sx = 'gan'; veChip(); ve(); }, () => toast(T('ti_batvitri')), { enableHighAccuracy: true, timeout: 10000 });
      return;
    }
    const v = e.target.closest('[data-v]'); if (v) { st.v = v.dataset.v; document.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b === v)); ve(); }
  });
  document.addEventListener('change', e => {
    if (e.target.id !== 'sx') return; st.sx = e.target.value;
    if (st.sx === 'gan' && !ME) {
      if (!navigator.geolocation) { toast(T('ti_kohotro')); st.sx = 'phuhop'; return ve(); }
      navigator.geolocation.getCurrentPosition(p => { ME = [p.coords.latitude, p.coords.longitude]; veChip(); ve(); }, () => { toast(T('ti_batvitri')); st.sx = 'phuhop'; ve(); }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 120000 });
    }
    ve();
  });
  $('#q').addEventListener('input', e => { st.q = e.target.value; ve(); });
  TTM.goiY($('#q'), { get gan() { return GAN[NN.lang] || GAN.vi; }, lay: q => { const r = may().tim(NN.dichTu(q)); return { kieu: r.kieu, ds: r.ds.slice(0, 6).map(x => ({ ten: x.n, phu: tenL(x.c) + ' · ' + x.a, hinh: L[x.c].ic, x })) }; },
    chon: o => { $('#q').value = st.q = o.x.n; st.c = 'all'; st.mo = false; veChip(); ve(); } });
  $('#sf').addEventListener('submit', e => e.preventDefault());

  $('#tabs').innerHTML = Object.keys(KH).map(k => '<a href="/tien-ich/' + k + '/" class="' + (k === KHU ? 'on' : '') + '">' + KH[k].ten + ' <span style="opacity:.6">' + (window.TI[k] || []).filter(x => !x.dong).length + '</span></a>').join('');
  try { const p = new URLSearchParams(location.search); if (p.get('loai') && L[p.get('loai')]) st.c = p.get('loai'); } catch (e) {}
  // Khung trang theo ngôn ngữ
  const TEN = KH[KHU].ten, TITLE = document.title;
  function chu() {
    const v = NN.lang === 'vi';
    NN.tinh($('.hd h1'), T('ti_h1', { k: esc(TEN) })); NN.tinh($('.hd h1 + small'), T('ti_tag'));
    NN.tinh($('main .intro'), T('ti_intro', { k: esc(TEN) }));
    NN.tinh($('.ti-dk b'), T('ti_dk_b')); NN.tinh($('.ti-dk small'), T('ti_dk_s'));
    NN.tinhAttr($('#q'), 'placeholder', v ? '' : T('ti_tim'));
    const sg = document.querySelectorAll('.seg [data-v]'); NN.tinh(sg[0], '≡ ' + T('ds')); NN.tinh(sg[1], '🗺️ ' + T('bd'));
    NN.tinh($('main .note'), T('ti_note', { khu: KHU }));
    NN.tinh($('.cta h2'), T('ti_cta_h', { k: esc(TEN) })); NN.tinh($('.cta p'), T('cta_p', { k: esc(TEN) }));
    NN.tinh($('.cta .btn.red'), T('nav_da'));
    document.title = v ? TITLE : T('ti_h1', { k: TEN }) + ' – Ngô Hiếu';
    veChip(); ve();
  }
  NN.nut(); NN.on(chu); chu();
  let dd = ''; try { dd = new URLSearchParams(location.search).get('dd') || ''; } catch (e) {}
  dd = dd || decodeURIComponent(location.hash.slice(1));
  if (dd && DS.find(x => x.id === dd)) { const el = document.getElementById(dd); if (el) { el.classList.add('sel'); el.scrollIntoView({ block: 'center' }); } }
  setInterval(() => { if (st.v === 'list') document.querySelectorAll('#kq .cd').forEach(a => { const x = DS.find(z => z.id === a.dataset.id); const s = a.querySelector('.st'); if (x && s) s.outerHTML = trangThai(x); }); }, 60000);
})();
