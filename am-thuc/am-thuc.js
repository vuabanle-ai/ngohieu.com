// Danh bạ ẩm thực ngohieu.com/am-thuc – trang từng khu
(() => {
  const KHU = document.body.dataset.khu;
  const K = AT_KHU[KHU], L = AT_LOAI, DS = (AT_QUAN[KHU] || []).filter(x => !x.dong);
  DS.forEach(x => { if (!x.sh && /ship|giao hàng|giao tận/i.test((x.x || '') + ' ' + (x.m || ''))) x.sh = 1; });
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const bo = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

  const TX = {
    vi: { tim:'Viết nhu cầu…', tatca:'Tất cả', moiluc:'Mọi lúc', sang:'Sáng', trua:'Trưa', chieu:'Chiều', toi:'Tối', dem:'Đêm', dangmo:'Đang mở',
      quan:'quán', ds:'Danh sách', bd:'Bản đồ', mo:'Đang mở cửa', dong:'Đã đóng cửa', nr:'Giờ chưa xác minh', chiduong:'Chỉ đường', anh:'Xem ảnh', goi:'Gọi', fb:'Fanpage',
      khong:'Chưa có quán phù hợp. Thử bỏ bớt bộ lọc nhé.', goiy:'Hôm nay ăn gì?', doi:'Đổi món khác', xem:'Xem quán', hoi:'Để Hiếu gợi ý một quán nhé!',
      gia:'Giá', mon:'Món nổi bật', uoc:'giờ ước tính', bamdi:'Bấm vào bản đồ để chỉ đường tới quán' },
    en: { tim:'Tell us what you crave…', tatca:'All', moiluc:'Any time', sang:'Morning', trua:'Noon', chieu:'Afternoon', toi:'Evening', dem:'Night', dangmo:'Open now',
      quan:'places', ds:'List', bd:'Map', mo:'Open', dong:'Closed', nr:'Hours unverified', chiduong:'Directions', anh:'Photos', goi:'Call', fb:'Page',
      khong:'No matching places. Try removing a filter.', goiy:'What to eat today?', doi:'Another pick', xem:'View place', hoi:'Let Hiếu pick a place for you!',
      gia:'Price', mon:'Known for', uoc:'estimated hours', bamdi:'Tap the map for directions' }
  };
  let lang = (() => { try { return localStorage.getItem('at_lang') || 'vi'; } catch (e) { return 'vi'; } })();
  const T = k => TX[lang][k];
  // Phân loại theo món: một quán có thể thuộc nhiều nhóm (VD: vừa Lẩu vừa Nướng)
  const RE_L = {}; Object.keys(AT_LOAI).forEach(k => { if (AT_LOAI[k].re) RE_L[k] = new RegExp(AT_LOAI[k].re, 'i'); });
  const TAG_C = new Map();
  const tags = x => { let t = TAG_C.get(x.id); if (t) return t; t = new Set([x.c]); const s = (x.n + ' ' + (x.m || '')).toLowerCase();
    Object.keys(RE_L).forEach(k => { if (k !== 'nha-hang' && k !== 'khu' && RE_L[k].test(s)) t.add(k); }); TAG_C.set(x.id, t); return t; };
  let ME = null; // vị trí khách [lat,lng]
  const kmTu = (a, b) => { const R = 6371, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  const llCua = x => x.ll || (cumCua(x) || {}).ll;
  const kc = x => { if (!ME) return null; const ll = llCua(x); return ll ? kmTu(ME, ll) : null; };
  const kcTxt = d => d == null ? '' : d < 1 ? Math.round(d * 1000 / 10) * 10 + ' m' : d.toFixed(1).replace('.', ',') + ' km';

  const BUOI = [['all',null],['now',null],['sang',[6,10.5]],['trua',[10.5,14]],['chieu',[14,17]],['toi',[17,21]],['dem',[21,24]]];
  const st = { q:'', c:'all', b:'all', am:'', v:'list', sel:null, sx:'phuhop' };

  const gio = x => x.h || (L[x.c] && L[x.c].gio) || [[8,21]];
  const nowH = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const moLuc = (x, t) => !(x.nghi && x.nghi.includes(new Date().getDay())) && gio(x).some(([a, b]) => t >= a && t < b);
  const giao = (x, [a, b]) => gio(x).some(([p, q]) => p < b && q > a);
  const fmt = h => { const g = Math.floor(h), m = Math.round((h - g) * 60); return (g === 24 ? '24' : String(g).padStart(2,'0')) + ':' + String(m).padStart(2,'0'); };
  const THU = ['CN','T2','T3','T4','T5','T6','T7'];
  const gioTxt = x => x.h ? x.h.map(([a,b]) => (a === 0 && b === 24) ? '24/7' : fmt(a) + '–' + fmt(b)).join(', ') + (x.nghi ? ' (nghỉ ' + x.nghi.map(d => THU[d]).join(', ') + ')' : '') : '';
  const mapQ = x => encodeURIComponent(x.n + ', ' + x.a + ', ' + K.gm);
  const linkMap = x => 'https://www.google.com/maps/search/?api=1&query=' + mapQ(x);
  const llQ = x => x.ll ? x.ll[0] + ',' + x.ll[1] : mapQ(x);
  const linkDir = x => 'https://www.google.com/maps/dir/?api=1&destination=' + llQ(x);
  const embed = x => 'https://maps.google.com/maps?q=' + (x ? llQ(x) : encodeURIComponent(K.gm)) + '&z=' + (x ? 17 : 15) + '&output=embed';

  // ===== Tìm kiếm thông minh: hiểu từ đồng nghĩa, câu tự nhiên, gõ sai, không dấu =====
  // Mỗi nhóm: các cách gõ của khách -> từ khóa tìm trong dữ liệu quán (+ loại món nếu có)
  // g: cách khách gõ (không dấu) · k: từ tìm trong dữ liệu (không dấu, nguyên từ) · kd: từ có dấu (cho từ dễ nhầm) · c: loại món · co: chỉ cần đúng loại là khớp
  const DONG_NGHIA = [
    { g:['cafe','caphe','ca phe','coffee','coffe','cofee','cf','cafe sua','bac xiu','cafe muoi'], k:['ca phe','cafe','coffee','kafe','cafeteria'], c:'ca-phe', co:1 },
    { g:['tra sua','milk tea','tra','tea','matcha','tra dao'], kd:['trà','tea','katinat','matcha'] },
    { g:['pho'], kd:['phở'], c:'pho', co:1 },
    { g:['bun','mien','bun cha','bun bo','bun oc','bun rieu','bun ca','noodle'], kd:['bún','miến'], c:'bun', co:1 },
    { g:['com','rice','com tam','com ga','com van phong','com trua','com binh dan'], kd:['cơm'], c:'com', co:1 },
    { g:['lau','hotpot','hot pot','lau nam','lau thai','lau de','lau ech'], kd:['lẩu','hotpot','haidilao','manwah'] },
    { g:['nuong','bbq','thit nuong','barbecue','buffet nuong','nuong han'], kd:['nướng','bbq','gogi'] },
    { g:['buffet'], kd:['buffet','manwah','gogi','roll story','haidilao'] },
    { g:['nhau','bia','beer','lai rai','quan nhau','do nhau'], kd:['nhậu','beer','bia'], c:'nhau', co:1 },
    { g:['an vat','snack','do an vat','ga ran','fried chicken','banh trang','kem','ice cream'], c:'an-vat', co:1, kd:['ăn vặt','gà rán','gà chiên','bánh tráng','kem'] },
    { g:['oc'], kd:['ốc'] },
    { g:['hai san','seafood','tom','cua','ngheu','so'], kd:['hải sản','cá lăng','ốc','nghêu','tôm','cua','sò'] },
    { g:['nhat','mon nhat','japanese','sushi','sashimi','ramen','do nhat'], kd:['nhật','sushi','ramen','nagomi','moshi','donburi'] },
    { g:['han','han quoc','mon han','korean','kimchi','tokbokki','tteokbokki'], kd:['hàn','gogi','dakgalbi','hee mang','k-town'] },
    { g:['thai','thai lan','mon thai','tomyum','tom yum'], kd:['thái','koh yam'] },
    { g:['au','mon au','tay','western','pizza','steak','bit tet','my y','pasta','burger','y'], kd:['pizza','bít tết','mì ý','âu','steak','burger','al fresco','olli','rotondo','món ý'] },
    { g:['hue','mon hue','bun bo hue'], kd:['huế'] },
    { g:['ga','chicken','ga ta','ga tuoi'], kd:['gà'] },
    { g:['de','thit de','goat'], kd:['dê'] },
    { g:['vit','duck','ngan'], kd:['vịt','ngan'] },
    { g:['bo','beef','bo to'], kd:['bò'] },
    { g:['chay','an chay','vegetarian','vegan'], kd:['chay'] },
    { g:['banh mi','banhmi'], kd:['bánh mì'] },
    { g:['xoi','sticky rice'], kd:['xôi'] },
    { g:['nha hang','restaurant','an tiec','dai tiec'], c:'nha-hang', co:1, kd:['nhà hàng'] },
    { g:['cho','pho am thuc','food street','khu am thuc'], c:'khu', co:1, kd:['phố ẩm thực','chợ'] }
  ];
  // Ẩm thực các nước: tên Việt · tiếng nước đó · tiếng Anh
  const AM = [
    { id:'viet', co:'🇻🇳', vi:'Món Việt', goc:'Ẩm thực Việt', en:'Vietnamese', kd:['phở','bún','miến','cơm','huế','bánh','xôi','gà ta','bò tơ','dê','ngan','lẩu cua','món việt','món nhà','bao cấp','dân tộc','truyền thống','cá lăng','ốc'] },
    { id:'nhat', co:'🇯🇵', vi:'Món Nhật', goc:'日本料理', en:'Japanese', kd:['nhật','sushi','sashimi','ramen','tantan','haruki','osakado','nagomi','moshi','donburi','udon','kai bbq'] },
    { id:'han', co:'🇰🇷', vi:'Món Hàn', goc:'한국 요리', en:'Korean', kd:['hàn','hàn quốc','món hàn','korea','samwon','gogi','dakgalbi','hee mang','k-town','kimchi','tokbokki','bonchon'] },
    { id:'thai', co:'🇹🇭', vi:'Món Thái', goc:'อาหารไทย', en:'Thai', kd:['nhà hàng thái','món thái','thái lan','thai','siam','siamora','phayathai','kaffir','koh yam','tom yum'] },
    { id:'trung', co:'🇨🇳', vi:'Món Trung – Đài', goc:'中华料理', en:'Chinese & Taiwanese', kd:['trung hoa','shang hai','triều châu','mala','tứ xuyên','hồng kông','haidilao','manwah','đài loan','dimsum','long wang','vịt quay','yi he tang'] },
    { id:'an', co:'🇮🇳', vi:'Món Ấn Độ', goc:'भारतीय भोजन', en:'Indian', kd:['ấn độ','pakistan','cà ri','naan','bhai','indian'] },
    { id:'y', co:'🇮🇹', vi:'Món Ý', goc:'Cucina italiana', en:'Italian', kd:['pizza','mì ý','rotondo','olli','pasta','món ý','italian'] },
    { id:'au', co:'🇺🇸', vi:'Món Âu – Mỹ', goc:'Western', en:'Western', kd:['bít tết','steak','burger','al fresco','texas','âu','sườn nướng','bistro','island','món anh','broadway'] }
  ];
  const AM_KQ = {}; AM.forEach(a => AM_KQ[a.id] = { nhom:[{ kd:a.kd }], tu:[], khac:[], cum:null, buoi:null, gia:null });
  const Y_BUOI = [ ['sang',['sang','an sang','buoi sang','breakfast','morning']], ['trua',['trua','an trua','lunch','noon']], ['chieu',['chieu','xe chieu','afternoon']], ['toi',['toi','an toi','toi nay','dinner','evening']], ['dem',['dem','khuya','an dem','dem khuya','late night','night']], ['now',['dang mo','mo cua','bay gio','luc nay','open now','ngay bay gio']] ];
  const Y_GIA = { re:['re','binh dan','gia re','sinh vien','cheap','tiet kiem','re re'], sang:['sang','cao cap','sang trong','tiep khach','hen ho','ky niem','fine dining','luxury','vip'] };
  const Y_KHAC = { tre:['tre em','tre con','gia dinh','family','kids','be'], ngoai:['ngoai troi','san vuon','view','view ho','view dep','song','lake'], oto:['o to','oto','do xe','dau xe','parking'], ve:['mang ve','take away','giao hang','ship','delivery'] };
  const BO_TU = ['quan','an','gi','o','tai','nao','mon','cung','di cung','voi','dan','dua','rui','muon an','ngon','muon','tim','dia diem','gan','khu','cai','mot','va','voi','co','khong','di','minh','em','anh','toi','hom nay','nay','the','nhe','a','de','nhung','cac','duoc','place','food','restaurant','where','eat','good','best','near'];

  // độ giống nhau giữa hai từ (chịu gõ sai 1–2 ký tự)
  function gan(a, b) {
    if (a === b) return true; if (Math.abs(a.length - b.length) > 2 || a.length < 4) return false;
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    return d[m][n] <= (a.length >= 7 ? 2 : 1);
  }
  const coCum = (cau, cum) => (' ' + cau + ' ').includes(' ' + cum + ' ');

  // Hiểu câu tìm: trả về { loai, buoi, gia, khac[], cum (cụm từ cần có), tu (từ lẻ), hieu (để hiện cho khách) }
  function hieuCau(raw) {
    let cau = ' ' + bo(raw).replace(/[^a-z0-9.\- ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    const kq = { nhom: [], buoi: null, gia: null, khac: [], tu: [], hieu: [], cum: null };
    const an = cum => { cau = cau.replace(' ' + cum + ' ', ' '); };
    // cụm địa điểm (tên cụm trên bản đồ)
    const rawC = String(raw).toLowerCase();
    ((window.AT_CUM || {})[KHU] || []).forEach(c => {
      if (rawC.includes(c.ten.toLowerCase())) { kq.cum = c; an(bo(c.ten)); return; }
      c.k.forEach(k => { const kb = bo(k); if (kb.length > 2 && coCum(cau, kb) && (k === kb || rawC.includes(k) || !/[^\x00-\x7f]/.test(rawC))) { kq.cum = c; an(kb); } });
    });
    if (/ vincom /.test(cau)) { kq.cum = ((window.AT_CUM || {})[KHU] || []).find(c => c.id === 'vincom-op') || kq.cum; an('vincom'); }
    const rawL = ' ' + String(raw).toLowerCase() + ' ';
    const coDau = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/.test(rawL);
    const ds = [];
    Y_BUOI.forEach(([k, ws]) => ws.forEach(w => ds.push([w, 'buoi', k])));
    Object.entries(Y_GIA).forEach(([k, ws]) => ws.forEach(w => ds.push([w, 'gia', k])));
    Object.entries(Y_KHAC).forEach(([k, ws]) => ws.forEach(w => ds.push([w, 'khac', k])));
    DONG_NGHIA.forEach(nh => nh.g.forEach(w => ds.push([w, 'nhom', nh])));
    ds.sort((a, b) => b[0].length - a[0].length).forEach(([w, loai, v]) => {
      if (!coCum(cau, w)) return;
      if (w === 'sang' && loai === 'buoi' && coDau && !rawL.includes('sáng')) return;
      if (w === 'sang' && loai === 'gia' && (rawL.includes('sáng') || !coDau)) return;
      if (w === 'pho' && coDau && rawL.includes('phố')) return;
      if (loai === 'buoi') kq.buoi = kq.buoi || v;
      else if (loai === 'gia') kq.gia = kq.gia || v;
      else if (loai === 'khac') { if (!kq.khac.includes(v)) kq.khac.push(v); }
      else if (!kq.nhom.includes(v)) kq.nhom.push(v);
      an(w);
    });
    cau.trim().split(' ').filter(w => w && !BO_TU.includes(w)).forEach(w => {
      const nh = DONG_NGHIA.find(n => n.g.some(g => !g.includes(' ') && gan(w, g)));
      if (nh) { if (!kq.nhom.includes(nh)) kq.nhom.push(nh); } else kq.tu.push(w);
    });
    if (kq.nhom.length) kq.hieu.push(kq.nhom.map(n => n.g[0]).join(' + '));
    if (kq.buoi) kq.hieu.push(kq.buoi === 'now' ? T('dangmo') : T(kq.buoi));
    if (kq.gia) kq.hieu.push(kq.gia === 're' ? (lang === 'vi' ? 'giá rẻ' : 'cheap') : (lang === 'vi' ? 'sang trọng' : 'upscale'));
    if (kq.cum) kq.hieu.push('📍 ' + kq.cum.ten);
    kq.khac.forEach(k => kq.hieu.push({ tre:'trẻ em', ngoai:'ngoài trời', oto:'đỗ ô tô', ve:'mang về' }[k]));
    if (kq.tu.length) kq.hieu.push('“' + kq.tu.join(' ') + '”');
    return kq;
  }

  function diem(x, kq) {
    const goc = [x.n, x.a, x.m, x.x, x.p, (x.menu || []).map(m => m[0]).join(' ')].join(' ').toLowerCase();
    const txt = ' ' + bo(goc).replace(/[^a-z0-9.\- ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
    const gocW = ' ' + goc.replace(/[^\p{L}\p{N}.\- ]+/gu, ' ').replace(/\s+/g, ' ') + ' ';
    const ten = ' ' + bo(x.n) + ' ', tenG = ' ' + x.n.toLowerCase() + ' ';
    let d = 0;
    for (const nh of kq.nhom) {
      let ok = 0;
      (nh.kd || []).forEach(k => { if (gocW.includes(' ' + k + ' ') || (k.length >= 4 && gocW.includes(' ' + k))) ok = Math.max(ok, tenG.includes(k) ? 4 : 2); });
      (nh.k || []).forEach(k => { if (txt.includes(' ' + k + ' ') || txt.includes(' ' + k)) ok = Math.max(ok, ten.includes(' ' + k) ? 4 : 2); });
      if (nh.c && x.c === nh.c) ok = Math.max(ok, nh.co ? 3 : ok);
      if (!ok) return -1; d += ok;
    }
    const tu = txt.trim().split(' ');
    for (const w of kq.tu) {
      if (tu.includes(w)) { d += ten.includes(' ' + w + ' ') ? 3 : 1.5; continue; }
      if (w.length >= 3 && tu.some(t => t.startsWith(w))) { d += 1; continue; }
      if (tu.some(t => gan(w, t))) { d += 0.8; continue; }
      return -1;
    }
    if (kq.cum) { if (cumCua(x) !== kq.cum) return -1; d += 1; }
    const t = nowH();
    if (kq.buoi === 'now') { if (!moLuc(x, t)) return -1; }
    else if (kq.buoi) { const b = BUOI.find(y => y[0] === kq.buoi); if (b && b[1] && !giao(x, b[1])) return -1; }
    const p = bo(x.p || '');
    if (kq.gia === 're') { if (/cao cap|cao|\b[3-9]\d\d\.000/.test(p) && !/binh dan/.test(p)) return -1; if (/binh dan|10\.000|20\.000|30\.000|40\.000/.test(p)) d += 2; }
    if (kq.gia === 'sang') { if (/cao|cao cap|tren|[3-9]\d\d\.000/.test(p) || /tiep khach|ky niem/.test(bo(x.x || ''))) d += 3; else if (!/trung binh/.test(p)) return -1; }
    if (kq.khac.includes('ngoai') && !/ngoai troi|san vuon|view|ho|song/.test(txt)) return -1;
    if (kq.khac.includes('oto') && !/o to|oto/.test(txt)) return -1;
    if (kq.khac.includes('ve') && !/mang ve|giao/.test(txt)) return -1;
    if (kq.khac.includes('tre') && !/gia dinh|tre|vincom|buffet|ga ran|pizza|kem/.test(txt)) return -1;
    if (x.h) d += 0.5; if (x.c === 'khu') d -= 1;
    return d;
  }

  // Mức giá ước theo chữ/số trong trường p: 1 bình dân … 3 cao; chưa rõ = 9 (xếp cuối)
  function mucGia(x) {
    const p = bo(x.p || ''); if (!p) return 9;
    const so = (x.p.match(/\d{1,3}(?:[.,]\d{3})+/) || [])[0];
    if (so) { const v = +so.replace(/[.,]/g, ''); return v < 60000 ? 1 : v < 200000 ? 2 : 3; }
    if (/binh dan|re/.test(p)) return 1; if (/trung binh/.test(p)) return /cao/.test(p) ? 2.5 : 2; if (/cao/.test(p)) return 3; return 9;
  }
  const dongMuon = x => x.h ? Math.max(...x.h.map(g => g[1] < g[0] ? g[1] + 24 : g[1])) + 0.01 : 0;
  // ===== Khách chấm sao: chỉ tài khoản đã đăng ký/đăng nhập ngohieu.com (SĐT + mật khẩu, dùng chung với sa bàn) =====
  const SAO = {}, CUA_TOI = {}; let FB = null, USER = null;
  const diemSao = x => { const r = SAO[x.id]; return r && r.n ? (r.s + 3.5 * 2) / (r.n + 2) + r.n / 1000 : 0; };
  const tb = x => { const r = SAO[x.id]; return r && r.n ? (r.s / r.n).toFixed(1).replace('.', ',') : ''; };
  const saoNho = x => SAO[x.id] && SAO[x.id].n ? '<div class="sao-n">⭐ <b>' + tb(x) + '</b> <small>(' + SAO[x.id].n + ' ' + (lang === 'vi' ? 'đánh giá' : 'ratings') + ')</small></div>' : '';
  function khoiCham(x) {
    const r = SAO[x.id], d = CUA_TOI[x.id];
    return '<h3>⭐ ' + (lang === 'vi' ? 'Đánh giá của khách' : 'Guest ratings') + '</h3>' +
      '<p class="cham-tb">' + (r && r.n ? '<b>' + tb(x) + '/5</b> · ' + r.n + ' ' + (lang === 'vi' ? 'lượt chấm' : 'ratings') : (lang === 'vi' ? 'Chưa có ai chấm — bạn là người đầu tiên!' : 'No ratings yet')) + '</p>' +
      '<div class="cham-nut">' + [5, 4, 3, 2, 1].map(i => '<button type="button" data-sao="' + i + '" class="' + (d && i <= d ? 'on' : '') + '" aria-label="' + i + ' sao">★</button>').join('') + '</div>' +
      '<small class="cham-g">' + (d ? (lang === 'vi' ? 'Bạn đã chấm ' + d + ' sao · bấm lại để đổi' : 'You rated ' + d + ' · tap to change')
        : USER ? (lang === 'vi' ? 'Bấm số sao để chấm' : 'Tap to rate') : (lang === 'vi' ? 'Đăng nhập tài khoản ngohieu.com để chấm sao' : 'Log in to rate')) + '</small>';
  }
  async function moFB() {
    if (FB) return FB;
    const V = '10.12.2';
    const [{ FIREBASE }, { initializeApp, getApps }, A, F] = await Promise.all([import('/firebase-config.js?v=2'), import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`), import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`), import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`)]);
    const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE);
    const auth = A.getAuth(app); auth.languageCode = 'vi';
    FB = { A, F, auth, db: F.getFirestore(app) };
    A.onAuthStateChanged(auth, u => { USER = u && u.providerData.some(p => p.providerId === 'password') ? u : null; danhDauCuaToi(); veDn(); });
    return FB;
  }
  let PHIEU = [];
  function danhDauCuaToi() { Object.keys(CUA_TOI).forEach(k => delete CUA_TOI[k]); if (USER) PHIEU.forEach(v => { if (v.uid === USER.uid) CUA_TOI[v.q] = v.sao; }); const box = document.querySelector('#dCt .cham'); if (box) { const x = DS.find(y => y.id === box.dataset.q); if (x) box.innerHTML = khoiCham(x); } }
  function tinhSao() { Object.keys(SAO).forEach(k => delete SAO[k]); PHIEU.forEach(v => { const r = SAO[v.q] || (SAO[v.q] = { s: 0, n: 0 }); r.s += v.sao; r.n++; }); }
  async function taiSao() {
    try { const { F, db } = await moFB(); const snap = await F.getDocs(F.query(F.collection(db, 'danh_gia'), F.where('khu', '==', KHU)));
      PHIEU = []; snap.forEach(d => { const v = d.data(); if (v.q && v.sao >= 1 && v.sao <= 5) PHIEU.push(v); });
      tinhSao(); danhDauCuaToi(); if (PHIEU.length) ve();
    } catch (e) {}
  }
  // Ảnh chủ quán gửi qua form, đã được duyệt ở /quan-tri/duyet-quan/ (kho quan_anh, ai cũng xem được)
  async function taiAnhQuan() {
    try { const { F, db } = await moFB(); const snap = await F.getDocs(F.query(F.collection(db, 'quan_anh'), F.where('khu', '==', KHU)));
      let co = 0; snap.forEach(d => { const x = DS.find(y => y.id === d.id); const a = (d.data().anh || []).filter(u => typeof u === 'string' && u.startsWith('data:image/'));
        const mn = (d.data().menu || []).filter(u => typeof u === 'string' && u.startsWith('data:image/'));
        if (x && a.length) { x.img = a.concat((x.img || []).filter(u => !a.includes(u))); co++; }
        if (x && mn.length) { x.menuAnh = mn; x.menuNgay = d.data().ngay || ''; co++; } });
      if (co) ve();
    } catch (e) {}
  }
  async function cham(id, sao, box) {
    if (!USER) { moDn(() => cham(id, sao, box)); return; }
    box.querySelector('.cham-g').textContent = lang === 'vi' ? 'Đang gửi…' : 'Sending…';
    try { const { F, db } = await moFB();
      await F.setDoc(F.doc(db, 'danh_gia', id + '__' + USER.uid), { q: id, khu: KHU, sao, uid: USER.uid, t: F.serverTimestamp() });
      PHIEU = PHIEU.filter(v => !(v.q === id && v.uid === USER.uid)); PHIEU.push({ q: id, khu: KHU, sao, uid: USER.uid }); tinhSao(); CUA_TOI[id] = sao;
    } catch (e) { alert((lang === 'vi' ? 'Chưa gửi được đánh giá: ' : 'Could not save: ') + (e.code || e.message)); }
    const x = DS.find(y => y.id === id); box.innerHTML = khoiCham(x); ve();
  }
  // Hộp đăng nhập / đăng ký (SĐT + mật khẩu, tài khoản dùng chung toàn ngohieu.com)
  let SAU_DN = null;
  const toE164 = raw => { let d = String(raw || '').replace(/\D/g, ''); if (d.startsWith('84')) d = d.slice(2); if (d.startsWith('0')) d = d.slice(1); return /^\d{9}$/.test(d) ? '+84' + d : null; };
  const mailOf = e => e.slice(1) + '@u.ngohieu.com';
  const LOI = c => ({ 'auth/email-already-in-use': 'Số này đã đăng ký rồi, anh/chị chọn Đăng nhập nhé.', 'auth/invalid-credential': 'Số điện thoại hoặc mật khẩu chưa đúng.', 'auth/wrong-password': 'Mật khẩu chưa đúng.', 'auth/user-not-found': 'Số này chưa đăng ký.', 'auth/too-many-requests': 'Thao tác quá nhiều lần, thử lại sau ít phút.', 'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự.', 'auth/network-request-failed': 'Mạng chập chờn, thử lại nhé.' }[c] || 'Có lỗi, thử lại (' + String(c || '').replace('auth/', '') + ').');
  function moDn(sau) {
    SAU_DN = sau || null;
    let d = $('#dDn');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'dDn'; d.className = 'dn';
      d.innerHTML = '<button class="x" type="button" data-dongdn aria-label="Đóng">×</button><h2>Đăng nhập để chấm sao</h2><p class="dn-g">Dùng chung tài khoản ngohieu.com (số điện thoại + mật khẩu). Chưa có thì đăng ký ngay, 30 giây.</p>' +
        '<div class="dn-tab"><button type="button" data-dntab="dn" class="on">Đăng nhập</button><button type="button" data-dntab="dk">Đăng ký</button></div>' +
        '<form id="fDn"><label class="dk-only">Họ tên</label><input class="dk-only" id="dnTen" maxlength="60" placeholder="Nguyễn Văn A">' +
        '<label>Số điện thoại</label><input id="dnSdt" type="tel" inputmode="tel" placeholder="09xx xxx xxx" required>' +
        '<label>Mật khẩu</label><input id="dnMk" type="password" minlength="6" placeholder="Ít nhất 6 ký tự" required>' +
        '<label class="dk-only chk"><input type="checkbox" id="dnDy"> Đồng ý <a href="/chinh-sach-bao-mat/" target="_blank">chính sách bảo mật</a></label>' +
        '<p class="dn-loi" id="dnLoi"></p><button class="dn-gui" type="submit" id="dnGui">Đăng nhập</button></form>';
      document.body.appendChild(d);
      d.addEventListener('click', e => {
        if (e.target.closest('[data-dongdn]')) { d.close(); return; }
        const t = e.target.closest('[data-dntab]'); if (t) { d.dataset.che = t.dataset.dntab; d.querySelectorAll('[data-dntab]').forEach(b => b.classList.toggle('on', b === t)); $('#dnGui').textContent = t.dataset.dntab === 'dk' ? 'Đăng ký & chấm sao' : 'Đăng nhập'; $('#dnLoi').textContent = ''; }
      });
      d.dataset.che = 'dn';
      $('#fDn').addEventListener('submit', async ev => {
        ev.preventDefault(); const e164 = toE164($('#dnSdt').value), mk = $('#dnMk').value, dk = d.dataset.che === 'dk', loi = $('#dnLoi'), bt = $('#dnGui');
        if (!e164) { loi.textContent = 'Số điện thoại gồm 10 số, ví dụ 0912 345 678.'; return; }
        if (mk.length < 6) { loi.textContent = 'Mật khẩu cần ít nhất 6 ký tự.'; return; }
        if (dk && !$('#dnDy').checked) { loi.textContent = 'Anh/chị tích đồng ý chính sách bảo mật nhé.'; return; }
        bt.disabled = true; loi.textContent = '';
        try { const { A, F, auth, db } = await moFB();
          const c = dk ? await A.createUserWithEmailAndPassword(auth, mailOf(e164), mk) : await A.signInWithEmailAndPassword(auth, mailOf(e164), mk);
          if (dk) { try { await F.setDoc(F.doc(db, 'users', c.user.uid), { name: $('#dnTen').value.trim(), phone: e164, createdAt: F.serverTimestamp(), from: 'am-thuc' }, { merge: true }); } catch (er) {} try { localStorage.setItem('nh_da_dang_ky', '1'); } catch (er) {} }
          USER = c.user; danhDauCuaToi(); d.close(); veDn(); const f = SAU_DN; SAU_DN = null; if (f) f();
        } catch (er) { loi.textContent = LOI(er.code); }
        bt.disabled = false;
      });
    }
    try { if (localStorage.getItem('nh_da_dang_ky') !== '1') d.querySelector('[data-dntab="dk"]').click(); } catch (e) {}
    d.showModal();
  }
  function veDn() {
    const nav = document.querySelector('.hd nav'); if (!nav) return;
    let b = $('#btnDn'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'btnDn'; b.className = 'lang'; nav.insertBefore(b, $('#btnLang')); b.onclick = async () => { if (USER) { if (confirm(lang === 'vi' ? 'Đăng xuất tài khoản?' : 'Log out?')) { const { A, auth } = await moFB(); await A.signOut(auth); USER = null; danhDauCuaToi(); veDn(); } } else moDn(); }; }
    b.textContent = USER ? '👤 ' + (USER.email ? '0' + USER.email.split('@')[0].slice(2) : 'Tài khoản') : (lang === 'vi' ? '👤 Đăng nhập' : '👤 Log in');
  }
  let HIEU = [];
  function loc() {
    const t = nowH(), kq = st.q.trim() ? hieuCau(st.q) : null;
    HIEU = kq ? kq.hieu : [];
    const r = [];
    DS.forEach(x => {
      if (st.c !== 'all' && !tags(x).has(st.c)) return;
      if (st.ship && !x.sh) return;
      if (st.b === 'now' && !moLuc(x, t)) return;
      const b = BUOI.find(y => y[0] === st.b);
      if (b && b[1] && !giao(x, b[1])) return;
      if (st.am && diem(x, AM_KQ[st.am]) < 0) return;
      const d = kq ? diem(x, kq) : 0;
      if (d < 0) return;
      r.push([d, x]);
    });
    if (kq) r.sort((a, b) => ME ? (Math.round(b[0]) - Math.round(a[0])) || ((kc(a[1]) ?? 99) - (kc(b[1]) ?? 99)) : b[0] - a[0]);
    else if (ME) r.sort((a, b) => (kc(a[1]) ?? 99) - (kc(b[1]) ?? 99));
    const ds = r.map(z => z[1]);
    if (st.sx === 'gan' && ME) ds.sort((a, b) => (kc(a) ?? 99) - (kc(b) ?? 99));
    else if (st.sx === 're') ds.sort((a, b) => mucGia(a) - mucGia(b));
    else if (st.sx === 'dat') ds.sort((a, b) => (mucGia(b) % 9) - (mucGia(a) % 9) || mucGia(a) - mucGia(b));
    else if (st.sx === 'muon') ds.sort((a, b) => dongMuon(b) - dongMuon(a));
    else if (st.sx === 'sao') ds.sort((a, b) => diemSao(b) - diemSao(a));
    else if (st.sx === 'moi') ds.sort((a, b) => (b.kt || '').localeCompare(a.kt || ''));
    return ds;
  }

  // Mới khai trương: quán có ngày khai trương (kt, YYYY-MM-DD) trong 90 ngày gần đây
  function moiKT(x) { if (!x.kt) return false; const d = (Date.now() - new Date(x.kt + 'T00:00:00+07:00')) / 864e5; return d >= -30 && d <= 90; }
  function trangThai(x) {
    if (x.tamnghi) return '<span class="st dong">' + (lang === 'vi' ? 'Tạm nghỉ' : 'Temporarily closed') + '</span>';
    if (!x.h) return '<span class="st nr">' + T('nr') + '</span>';
    return moLuc(x, nowH()) ? '<span class="st mo">● ' + T('mo') + '</span>' : '<span class="st dong">' + T('dong') + '</span>';
  }
  function nut(x) {
    let s = '<a class="pri" href="' + linkDir(x) + '" target="_blank" rel="noopener">📍 ' + T('chiduong') + '</a>';
    s += '<a href="' + linkMap(x) + '" target="_blank" rel="noopener">📷 ' + T('anh') + '</a>';
    if (x.t) s += '<a href="tel:' + x.t.replace(/[^\d+]/g, '') + '">📞 ' + T('goi') + '</a>';
    if (x.w && /facebook\.com/.test(x.w)) s += '<button type="button" data-fb="' + x.id + '">👍 ' + T('fb') + '</button>';
    else if (x.w) s += '<a href="' + esc(x.w) + '" target="_blank" rel="noopener nofollow">🌐 Web</a>';
    s += '<button type="button" class="chiase" data-link="' + x.id + '">🔗 ' + (lang === 'vi' ? 'Gửi link quán' : 'Share link') + '</button>';
    return s;
  }
  // Ảnh minh họa theo loại món (Unsplash), chọn cố định theo mã quán để các thẻ khác nhau
  function anh(x) {
    if (x.img && x.img.length) return '<img loading="lazy" alt="' + esc(x.n) + '" src="' + esc(x.img[0]) + '">';
    const o = '<span class="noimg">' + L[x.c].ic + '<small>' + (lang === 'vi' ? 'Ảnh quán đang cập nhật' : 'Photo coming soon') + '</small></span>';
    // Quán có fanpage: hiện ảnh bìa qua khung chính thức của Facebook (ảnh vẫn do Facebook lưu và hiển thị)
    if (x.w && /facebook\.com/.test(x.w)) return o + '<iframe class="fbbia" loading="lazy" tabindex="-1" title="' + esc(x.n) + '" src="https://www.facebook.com/plugins/page.php?href=' + encodeURIComponent(x.w) + '&tabs=&width=500&height=180&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=false" width="500" height="180" scrolling="no"></iframe>';
    return o;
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
      (kc(x) != null ? '<span class="kc-b">📍 ' + (lang === 'vi' ? 'Cách bạn ' : '') + kcTxt(kc(x)) + (lang === 'vi' ? '' : ' away') + '</span>' : '') +
      (moiKT(x) ? '<span class="kt-b">🎉 ' + (lang === 'vi' ? 'Mới khai trương' : 'New') + '</span>' : '') +
      (x.sh ? '<span class="ship-b">🛵 ' + (lang === 'vi' ? 'Có ship' : 'Delivery') + '</span>' : '') +
      '<div class="bd"><h3>' + esc(x.n) + '</h3>' + saoNho(x) + '<div class="ad">📍 ' + esc(x.a) + (kc(x) != null ? ' <b class="kc">· ' + (lang === 'vi' ? 'cách ' : '') + kcTxt(kc(x)) + '</b>' : '') + '</div>' +
      (x.m ? '<div class="mn"><b>' + T('mon') + ':</b> ' + esc(x.m) + '</div>' : '') +
      '<div class="meta">' + (gt ? '<span class="t gr">🕒 ' + gt + '</span>' : '') + (x.p ? '<span class="t">💰 ' + esc(x.p) + '</span>' : '') + (x.x ? '<span class="t ck">' + esc(x.x) + '</span>' : '') + '</div>' +
      '<div class="bt">' + nut(x) + '</div></div></article>';
  }

  function veChip() {
    const dem = {}; DS.forEach(x => tags(x).forEach(k => dem[k] = (dem[k] || 0) + 1));
    const soShip = DS.filter(x => x.sh).length;
    const nut1 = k => !L[k] ? '' : '<button data-c="' + k + '" class="' + (st.c === k ? 'on' : '') + (dem[k] ? '' : ' rong') + '"' + (dem[k] ? '' : ' disabled title="' + (lang === 'vi' ? 'Đang cập nhật quán' : 'Coming soon') + '"') + '>' + L[k].ic + ' ' + L[k][lang] + '<em>' + (dem[k] || 0) + '</em></button>';
    let s = '';
    (window.AT_HANG_LOC || [{ vi: '', en: '', ds: Object.keys(L) }]).forEach((h, i) => {
      s += '<div class="hang"><span class="hang-t">' + (lang === 'vi' ? h.vi : h.en) + '</span><div class="hang-c">' +
        (i === 0 ? '<button data-c="all" class="' + (st.c === 'all' ? 'on' : '') + '">🍴 ' + T('tatca') + '<em>' + DS.length + '</em></button>' : '') +
        h.ds.map(nut1).join('') +
        '</div></div>';
    });
    $('#loai').innerHTML = s;
    const demAm = {}; AM.forEach(a => demAm[a.id] = DS.filter(x => x.c !== 'khu' && diem(x, AM_KQ[a.id]) >= 0).length);
    const ra = $('#amthuc');
    const DN = window.AT_DAT_NUOC || AM.map(a => a.id);
    if (ra) ra.innerHTML = '<div class="hang"><span class="hang-t">' + (lang === 'vi' ? 'Theo đất nước' : 'By country') + '</span><div class="hang-c"><button data-am="" class="' + (st.am ? '' : 'on') + '">🌏 ' + (lang === 'vi' ? 'Tất cả' : 'All') + '</button>' +
      DN.map(id => AM.find(a => a.id === id)).filter(a => a && demAm[a.id]).map(a => '<button data-am="' + a.id + '" class="am' + (st.am === a.id ? ' on' : '') + '">' + a.co + ' <span class="am-t"><b>' + (lang === 'vi' ? a.vi : a.en) + '<em>' + demAm[a.id] + '</em></b><small>' + a.goc + (a.goc !== a.en ? ' · ' + a.en : '') + '</small></span></button>').join('') + '</div></div>';
    $('#buoi').innerHTML = BUOI.map(([k]) => '<button data-b="' + k + '" class="' + (st.b === k ? 'on' : '') + '">' + (k === 'all' ? T('moiluc') : k === 'now' ? '🟢 ' + T('dangmo') : T(k)) + '</button>').join('') +
      (soShip ? '<button data-ship="1" class="ship' + (st.ship ? ' on' : '') + '">🛵 ' + (lang === 'vi' ? 'Có ship' : 'Delivery') + '<em>' + soShip + '</em></button>' : '');
  }

  function ve() {
    if (LM) { try { LM.remove(); } catch (e) {} LM = null; }
    const r = loc();
    const SX = [['phuhop', lang === 'vi' ? 'Phù hợp nhất' : 'Best match'], ['gan', lang === 'vi' ? 'Gần bạn nhất' : 'Nearest'], ['re', lang === 'vi' ? 'Giá thấp → cao' : 'Price: low → high'], ['dat', lang === 'vi' ? 'Giá cao → thấp' : 'Price: high → low'], ['muon', lang === 'vi' ? 'Đóng cửa muộn nhất' : 'Open latest'], ['sao', lang === 'vi' ? 'Đánh giá cao nhất ⭐' : 'Top rated ⭐'], ['moi', lang === 'vi' ? 'Mới khai trương 🎉' : 'Newly opened 🎉']];
    $('#dem').innerHTML = '<label class="sx"><span>↕️ ' + (lang === 'vi' ? 'Sắp xếp theo' : 'Sort by') + '</span><select id="sx">' + SX.map(([k, t]) => '<option value="' + k + '"' + (st.sx === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label> <small class="so">' + esc(r.length + ' ' + T('quan')) + '</small>' + (HIEU.length ? ' <span class="hieu">✨ ' + (lang === 'vi' ? 'Hiểu là' : 'Understood') + ': ' + HIEU.map(h => '<b>' + esc(h) + '</b>').join(' ') + '</span>' : '');
    document.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.v === st.v));
    const o = $('#kq');
    if (!r.length) { o.innerHTML = '<div class="empty">' + T('khong') + '</div>'; return; }
    if (st.v === 'list') { o.innerHTML = '<div class="list">' + r.map(the).join('') + '</div>'; return; }
    let x = r.find(y => y.id === st.sel) || null;
    o.innerHTML = '<div class="mapv"><div class="side">' + r.map(y => '<div class="mi' + (x && x.id === y.id ? ' sel' : '') + '" data-id="' + y.id + '"><span class="ic">' + L[y.c].ic + '</span><span><b>' + esc(y.n) + '</b><small>' + (kc(y) != null ? '<i class="kc">' + kcTxt(kc(y)) + '</i> · ' : '') + esc(y.a) + '</small></span></div>').join('') +
      '</div><div class="frame"><div id="lmap"></div><div class="map-note">📍 ' + (lang === 'vi' ? 'Mỗi ghim là một quán · số tròn là nhóm quán gần nhau, phóng to để xem · bấm “Chỉ đường” để đi tới đúng quán' : 'Each pin is a place · zoom into numbered groups · tap Directions') + '</div></div></div>';
    veBanDo(r, x);
  }

  // Trang chi tiết quán: ảnh, thông tin, thực đơn, bản đồ chỉ đường, fanpage
  function anhLon(x, i) {
    return (x.img && x.img[i]) || '';
  }
  function moChiTiet(id) {
    const x = DS.find(y => y.id === id); if (!x) return;
    const l = L[x.c], ds = x.img || [];
    const gt = gioTxt(x);
    const mon = (x.menu && x.menu.length) ? x.menu : String(x.m || '').split(/[,;]| – /).map(t => t.trim()).filter(Boolean).map(t => [t.charAt(0).toUpperCase() + t.slice(1), '']);
    const thumbs = ds.length > 1 ? '<div class="ct-th">' + [0,1,2].slice(0, Math.min(3, ds.length)).map(i => '<img loading="lazy" alt="" data-anh="' + anhLon(x, i) + '" src="' + anhLon(x, i) + '">').join('') + '</div>' : '';
    let h = '<button class="x" type="button" data-dongct aria-label="Đóng">×</button>' +
      '<div class="ct-hero" style="background:' + l.mau + ';color:' + l.chu + '">' + (ds.length ? '<img id="ctAnh" alt="" src="' + esc(ds[0]) + '">' : '<span class="noimg">' + l.ic + '<small>' + (lang === 'vi' ? 'Ảnh quán đang cập nhật' : 'Photo coming soon') + '</small></span>') + '<span class="lb2">' + l.ic + ' ' + l[lang] + '</span></div>' + thumbs +
      '<div class="ct-bd"><h2>' + esc(x.n) + '</h2>' +
      '<div class="ct-st">' + trangThai(x).replace('class="st', 'class="t st') + '</div>' +
      '<ul class="ct-tt">' +
        '<li>📍 <span>' + esc(x.a) + (kc(x) != null ? ' <b class="kc">· ' + (lang === 'vi' ? 'cách bạn ' : '') + kcTxt(kc(x)) + '</b>' : '') + '<br><small>' + esc(K.full) + '</small></span></li>' +
        '<li>🕒 <span>' + (gt || '<em>' + T('nr') + '</em>') + '</span></li>' +
        (x.p ? '<li>💰 <span>' + esc(x.p) + '</span></li>' : '') +
        (x.t ? '<li>📞 <span><a href="tel:' + x.t.replace(/[^\d+]/g, '') + '">' + esc(x.t) + '</a></span></li>' : '') +
        (x.x ? '<li>💡 <span>' + esc(x.x) + '</span></li>' : '') +
      '</ul>' +
      '<div class="bt ct-nut">' + nut(x) + '</div>' +
      '<div class="cham" data-q="' + x.id + '">' + khoiCham(x) + '</div>' +
      '<h3>📋 ' + (lang === 'vi' ? 'Thực đơn – món nổi bật' : 'Menu highlights') + '</h3>' +
      (mon.length ? '<ul class="ct-menu">' + mon.map(([t, g]) => '<li><span>' + esc(t) + '</span>' + (g ? '<b>' + esc(g) + '</b>' : '') + '</li>').join('') + '</ul>' : '') +
      (x.menuAnh ? '<div class="ct-menuanh">' + x.menuAnh.map(u => '<a href="' + u + '" target="_blank" rel="noopener"><img loading="lazy" alt="Menu" src="' + u + '"></a>').join('') + '</div><p class="ct-ngay">🗓 ' + (lang === 'vi' ? 'Menu do quán gửi ngày ' + esc(x.menuNgay) + ' · giá có thể đã thay đổi, vui lòng hỏi lại quán' : 'Menu sent by the venue on ' + esc(x.menuNgay) + ' · prices may have changed') + '</p>' : '') +
      '<p class="ct-bao"><a href="https://zalo.me/0914669669" target="_blank" rel="noopener" data-bao="' + x.id + '">⚠️ ' + (lang === 'vi' ? 'Quý vị muốn thông báo thông tin về quán này như sai địa chỉ, đã đóng cửa, sai giá bán… hãy nhắn tin cho chúng tôi.' : 'Spotted wrong info about this place (address, closed, prices…)? Message us.') + '</a></p>' +
      '<p class="ct-note">' + (lang === 'vi' ? 'Thực đơn đầy đủ và giá đang cập nhật. Chủ quán gửi menu và ảnh miễn phí tại <a href="/am-thuc/dang-ky-quan/?khu=' + KHU + '">Đăng ký quán</a> hoặc Zalo <a href="https://zalo.me/0914669669" target="_blank" rel="noopener">0914.669.669</a>.' : 'Full menu coming soon.') + '</p>' +
      '<h3>📷 ' + (lang === 'vi' ? 'Hình ảnh' : 'Photos') + '</h3>' +
      (ds.length > 1 ? '<div class="ct-gal">' + ds.map(u => '<img loading="lazy" alt="" data-anh="' + esc(u) + '" src="' + esc(u) + '">').join('') + '</div>' : '') +
      '<a class="ct-gg" href="' + linkMap(x) + '" target="_blank" rel="noopener">📷 ' + (lang === 'vi' ? 'Xem ảnh thật khách chụp tại quán trên Google Maps' : 'See real customer photos on Google Maps') + ' →</a>' +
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
  let LM = null, LL = null, MK = {}, GR = null;
  const cumCua = x => { const ds = (window.AT_CUM || {})[KHU] || []; const a = bo(x.a); return ds.find(c => c.k.some(k => a.includes(bo(k)))) || ds[ds.length - 1]; };
  function taiLeaflet() {
    if (window.L && window.L.map) return Promise.resolve();
    if (taiLeaflet.p) return taiLeaflet.p;
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
    ['MarkerCluster.css', 'MarkerCluster.Default.css'].forEach(f => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://unpkg.com/leaflet.markercluster@1.5.3/dist/' + f; document.head.appendChild(c); });
    const nap = src => new Promise((ok, loi) => { const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = loi; document.head.appendChild(sc); });
    return taiLeaflet.p = nap('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js').then(() => nap('https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js').catch(() => {}));
  }
  function popupCum(c, ds) {
    return '<div class="pp"><b class="pp-t">📍 ' + esc(c.ten) + ' · ' + ds.length + ' ' + T('quan') + '</b><div class="pp-l">' + ds.map(y => '<div class="pp-i' + (st.sel === y.id ? ' sel' : '') + '"><span>' + L[y.c].ic + ' ' + esc(y.n) + '<small>' + esc(y.a) + '</small></span><span class="pp-b"><button type="button" data-xem="' + y.id + '">' + T('xem') + '</button><a href="' + linkDir(y) + '" target="_blank" rel="noopener">🧭</a></span></div>').join('') + '</div></div>';
  }
  function popupQuan(y) {
    return '<div class="pp"><b class="pp-t">' + L[y.c].ic + ' ' + esc(y.n) + '</b><div class="pp-a">📍 ' + esc(y.a) + (gioTxt(y) ? '<br>🕐 ' + gioTxt(y) : '') + '</div><div class="pp-b2"><button type="button" data-xem="' + y.id + '">' + T('xem') + '</button><a class="pri" href="' + linkDir(y) + '" target="_blank" rel="noopener">🧭 ' + T('chiduong') + '</a></div></div>';
  }
  function moPin(x, lai) {
    if (!x || !LM) return;
    if (x.ll && MK[x.id]) { if (GR) GR.zoomToShowLayer(MK[x.id], () => MK[x.id].openPopup()); else { LM.setView(x.ll, 17); MK[x.id].openPopup(); } return; }
    const c = cumCua(x); if (!c || !MK[c.id]) return;
    LM.setView(c.ll, 16);
    if (lai) MK[c.id].setPopupContent(popupCum(c, loc().filter(y => !y.ll && cumCua(y).id === c.id)));
    MK[c.id].openPopup();
  }
  function veBanDo(r, x) {
    taiLeaflet().then(() => {
      const el = document.getElementById('lmap'); if (!el) return;
      LM = window.L.map(el, { scrollWheelZoom: true, zoomControl: true });
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(LM);
      const nhom = {}; MK = {}; const b = [];
      GR = window.L.markerClusterGroup ? window.L.markerClusterGroup({ maxClusterRadius: 42, disableClusteringAtZoom: 18, showCoverageOnHover: false, spiderfyOnMaxZoom: true }) : null;
      const dich = GR || LM;
      r.forEach(y => {
        if (y.ll) {
          const ic = window.L.divIcon({ className: 'pin1', html: '<div class="p1" style="background:' + ((L[y.c] || {}).mau || '#eef7f1') + ';border-color:' + ((L[y.c] || {}).chu || '#2b7a4b') + '"><span>' + (L[y.c] || {}).ic + '</span></div><i></i>', iconSize: [38, 46], iconAnchor: [19, 45], popupAnchor: [0, -42] });
          MK[y.id] = window.L.marker(y.ll, { icon: ic, title: y.n, riseOnHover: true }).addTo(dich).bindPopup(popupQuan(y), { maxWidth: 300, minWidth: 240, className: 'pp-w' });
          b.push(y.ll); return;
        }
        const c = cumCua(y); if (!c) return; (nhom[c.id] = nhom[c.id] || { c, ds: [] }).ds.push(y);
      });
      Object.values(nhom).forEach(({ c, ds }) => {
        const ic = window.L.divIcon({ className: 'pin', html: '<div class="pin-b"><span>' + (L[ds[0].c] || {}).ic + '</span><em>' + ds.length + '</em></div><i></i>', iconSize: [56, 64], iconAnchor: [28, 62], popupAnchor: [0, -58] });
        const m = window.L.marker(c.ll, { icon: ic, title: c.ten }).addTo(LM).bindPopup(popupCum(c, ds), { maxWidth: 320, minWidth: 260, className: 'pp-w' });
        MK[c.id] = m; b.push(c.ll);
      });
      if (GR) LM.addLayer(GR);
      if (b.length > 1) LM.fitBounds(b, { padding: [40, 40], maxZoom: 16 }); else if (b.length) LM.setView(b[0], 16);
      if (ME) {
        window.L.circle(ME, { radius: 300, color: '#1a73e8', weight: 1, fillOpacity: .07 }).addTo(LM);
        window.L.circleMarker(ME, { radius: 9, color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1 }).addTo(LM).bindTooltip(lang === 'vi' ? 'Bạn đang ở đây' : 'You are here');
        if (!x) LM.setView(ME, 17);
      }
      if (x) moPin(x);
    }).catch(() => { const el = document.getElementById('lmap'); if (el) el.innerHTML = '<iframe title="Bản đồ" src="' + embed(null) + '" style="border:0;width:100%;height:100%"></iframe>'; });
  }
  function timQuanhDay() {
    const b = $('#btnGan');
    if (!navigator.geolocation) { alert(lang === 'vi' ? 'Trình duyệt không hỗ trợ định vị.' : 'Location is not supported.'); return; }
    if (b) { b.classList.add('dang'); b.textContent = lang === 'vi' ? '⏳ Đang tìm vị trí…' : '⏳ Locating…'; }
    navigator.geolocation.getCurrentPosition(p => {
      ME = [p.coords.latitude, p.coords.longitude];
      const tam = (window.AT_CUM[KHU] || [])[0];
      if (tam && kmTu(ME, tam.ll) > 15) alert(lang === 'vi' ? 'Bạn đang ở xa ' + K.ten + ' — danh sách vẫn xếp theo khoảng cách từ chỗ bạn.' : 'You are far from ' + K.ten + '.');
      st.v = 'map'; st.sel = null; nutGan(); ve();
    }, () => { nutGan(); alert(lang === 'vi' ? 'Chưa lấy được vị trí. Anh/chị bật định vị (GPS) và cho phép trang dùng vị trí rồi bấm lại nhé.' : 'Could not get your location. Please allow location access.'); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }
  function nutGan() {
    let b = $('#btnGan');
    if (!b) { const bar = document.querySelector('.bar'); if (!bar) return; b = document.createElement('button'); b.type = 'button'; b.id = 'btnGan'; b.className = 'gan'; bar.insertBefore(b, bar.querySelector('.seg')); }
    b.classList.remove('dang'); b.classList.toggle('on', !!ME);
    b.textContent = ME ? (lang === 'vi' ? '📍 Đang xếp quán gần bạn nhất' : '📍 Sorted by distance') : (lang === 'vi' ? '📍 Tìm quán quanh đây' : '📍 Find places near me');
  }
  function chonQuan(id) {
    if (st.v === 'map' && LM && document.getElementById('lmap')) {
      st.sel = id; document.querySelectorAll('.mi').forEach(m => m.classList.toggle('sel', m.dataset.id === id));
      moPin(DS.find(y => y.id === id), true);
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
    $('#btnLang').innerHTML = lang === 'vi' ? '🇬🇧 English' : '🇻🇳 Tiếng Việt';
    nutGan();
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

  function toast(t) { let d = $('#atToast'); if (!d) { d = document.createElement('div'); d.id = 'atToast'; document.body.appendChild(d); } d.textContent = t; d.classList.add('on'); clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove('on'), 3200); }
  function chepLink(t) {
    try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(() => true, () => chepCu(t)); } catch (e) {}
    return Promise.resolve(chepCu(t));
  }
  function chepCu(t) { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:-1000px;opacity:0'; document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; }
  document.addEventListener('click', e => {
    const lk = e.target.closest('[data-link]'); if (lk) {
      e.preventDefault(); const y = DS.find(z => z.id === lk.dataset.link); if (!y) return;
      const url = location.origin + location.pathname + '?quan=' + encodeURIComponent(y.id);
      const txt = y.n + ' – ' + y.a + '\nXem quán và chỉ đường: ' + url;
      chepLink(txt).then(ok => {
        toast(ok ? (lang === 'vi' ? '✅ Đã sao chép link quán – dán vào Zalo, Messenger để gửi' : '✅ Link copied') : url);
        if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ title: y.n, text: y.n + ' – ' + y.a, url }).catch(() => {});
      });
      return;
    }
    const bao = e.target.closest('[data-bao]'); if (bao) { const y = DS.find(z => z.id === bao.dataset.bao); try { navigator.clipboard.writeText('Thông tin về quán trên ngohieu.com: ' + (y ? y.n + ' – ' + y.a : '') + ' (' + location.href.split('#')[0] + '#' + bao.dataset.bao + '). Thông tin đúng là: '); } catch (er) {} }
    const c = e.target.closest('[data-c]'); if (c) { st.c = c.dataset.c; if (st.c !== 'all') st.am = ''; veChip(); ve(); return; }
    const sp = e.target.closest('[data-ship]'); if (sp) { st.ship = !st.ship; veChip(); ve(); return; }
    if (e.target.closest('#btnGan')) { timQuanhDay(); return; }
    const b = e.target.closest('[data-b]'); if (b) { st.b = b.dataset.b; veChip(); ve(); return; }
    const am = e.target.closest('[data-am]'); if (am) { st.am = am.dataset.am; if (st.am) st.c = 'all'; veChip(); ve(); return; }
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
  // Tự lấy vị trí để hiện khoảng cách: đã cho phép thì lấy ngay; chưa thì hỏi một lần khi khách bắt đầu tìm/lọc
  let daHoi = false;
  function layViTri() {
    if (ME || daHoi || !navigator.geolocation) return; daHoi = true;
    navigator.geolocation.getCurrentPosition(p => { ME = [p.coords.latitude, p.coords.longitude]; nutGan(); ve(); }, () => {}, { enableHighAccuracy: true, timeout: 12000, maximumAge: 120000 });
  }
  try { navigator.permissions && navigator.permissions.query({ name: 'geolocation' }).then(r => { if (r.state === 'granted') layViTri(); }).catch(() => {}); } catch (e) {}
  ['#q', '#loai', '#amthuc', '#buoi'].forEach(sel => { const el = $(sel); if (el) el.addEventListener(sel === '#q' ? 'focus' : 'click', layViTri, { once: true }); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-sao]'); if (!b) return; const box = b.closest('.cham'); if (box) cham(box.dataset.q, +b.dataset.sao, box); });
  document.addEventListener('change', e => {
    if (e.target.id !== 'sx') return; st.sx = e.target.value;
    if (st.sx === 'gan' && !ME) { daHoi = false; if (navigator.geolocation) navigator.geolocation.getCurrentPosition(p => { ME = [p.coords.latitude, p.coords.longitude]; nutGan(); ve(); }, () => { alert(lang === 'vi' ? 'Cần cho phép vị trí để xếp quán gần bạn nhất.' : 'Please allow location.'); st.sx = 'phuhop'; ve(); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 120000 }); }
    ve();
  });
  let hen; $('#q').addEventListener('input', e => { st.q = e.target.value; clearTimeout(hen); hen = setTimeout(ve, 180); });
  $('#sf').addEventListener('submit', e => e.preventDefault());

  // Gợi ý câu tìm
  const GOI_Y = ['☕ cafe ngoài trời', '🌅 ăn sáng rẻ', '🍲 lẩu tối nay', '🍻 nhậu đang mở', '🍣 món Nhật', '👨‍👩‍👧 đi cùng trẻ em'];
  const gy = document.createElement('div'); gy.className = 'goi-y';
  gy.innerHTML = GOI_Y.map(g => '<button type="button" data-gy="' + esc(g.replace(/^\S+\s/, '')) + '">' + esc(g) + '</button>').join('');
  $('#sf').after(gy);
  gy.addEventListener('click', e => { const b = e.target.closest('[data-gy]'); if (!b) return; $('#q').value = b.dataset.gy; st.q = b.dataset.gy; ve(); });
  // Gắn tab khu, giới thiệu
  $('#tabs').innerHTML = Object.keys(AT_KHU).map(k => '<a href="/am-thuc/' + k + '/" class="' + (k === KHU ? 'on' : '') + '">' + AT_KHU[k].ten + ' <span style="opacity:.6">' + (AT_QUAN[k] || []).filter(x => !x.dong).length + '</span></a>').join('');
  $('#intro').textContent = K.mo;
  $('#sb').href = K.saban; $('#sb').textContent = '🏢 ' + K.sabanTen;
  $('#cn').textContent = AT_CAPNHAT;

  // Dữ liệu có cấu trúc cho Google
  const ld = { '@context':'https://schema.org', '@type':'ItemList', name:'Ẩm thực ' + K.ten,
    itemListElement: DS.filter(x => x.c !== 'khu').map((x, i) => ({ '@type':'ListItem', position:i + 1, item:{ '@type':'Restaurant', name:x.n, address:x.a + ', ' + K.full, servesCuisine:x.m || L[x.c].vi, telephone:x.t || undefined } })) };
  const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);

  setTimeout(() => { if (!sessionStorage.getItem('at_bot')) { $('#bubble').classList.add('on'); try { sessionStorage.setItem('at_bot', 1); } catch (e) {} } }, 1500);
  chu();
  setTimeout(() => { veDn(); taiSao(); taiAnhQuan(); }, 400);
  const moTuLink = () => { let id = ''; try { id = new URLSearchParams(location.search).get('quan') || ''; } catch (e) {} id = id || decodeURIComponent(location.hash.slice(1)); if (id && DS.find(y => y.id === id)) moChiTiet(id); };
  moTuLink(); window.addEventListener('hashchange', moTuLink);
  $('#dCt').addEventListener('close', () => { try { history.replaceState(null, '', location.pathname); } catch (e) {} });
  // Chỉ đường: mở hộp xem đường đi ngay trong trang, có nút quay lại trang ẩm thực (không bị đẩy sang Google Maps)
  (function () {
    const vi = lang === 'vi';
    const d = document.createElement('dialog'); d.id = 'dDd'; d.className = 'dd';
    d.innerHTML = '<div class="dd-h"><button type="button" class="dd-back">← ' + (vi ? 'Quay lại trang ẩm thực' : 'Back to food guide') + '</button></div>' +
      '<b class="dd-t"></b><div class="dd-map"><iframe title="Đường đi" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>' +
      '<div class="dd-b"><a class="dd-go" target="_blank" rel="noopener">🧭 ' + (vi ? 'Mở Google Maps để đi' : 'Open in Google Maps') + '</a>' +
      '<button type="button" class="dd-back2">' + (vi ? 'Chọn quán khác' : 'Pick another place') + '</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.dd-back,.dd-back2')) { d.close(); d.querySelector('iframe').src = 'about:blank'; } });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="https://www.google.com/maps/dir/"]');
      if (!a || a.classList.contains('dd-go') || e.ctrlKey || e.metaKey) return;
      e.preventDefault(); e.stopPropagation();
      const u = new URL(a.href), dest = u.searchParams.get('destination') || '';
      const q = DS.find(y => linkDir(y) === a.href) || DS.find(y => a.closest('[data-id]') && y.id === a.closest('[data-id]').dataset.id) || DS.find(y => '#' + y.id === location.hash) || DS.find(y => y.id === st.sel);
      d.querySelector('.dd-t').textContent = '📍 ' + (q ? q.n : (vi ? 'Đường đến quán' : 'Directions'));
      d.querySelector('iframe').src = 'https://maps.google.com/maps?' + (ME ? 'saddr=' + ME[0] + ',' + ME[1] + '&daddr=' : 'q=') + encodeURIComponent(dest) + '&z=15&output=embed';
      d.querySelector('.dd-go').href = a.href;
      const ct = document.getElementById('dCt'); if (ct && ct.open) ct.close();
      d.showModal();
    }, true);
  })();
})();
