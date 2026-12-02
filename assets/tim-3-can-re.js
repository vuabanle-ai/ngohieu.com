// Ô tìm kiếm thông minh trong từng sa bàn: gõ mã căn như cũ, hoặc gõ câu hỏi tự nhiên, VD:
//   "căn rẻ nhất", "2 ngủ rẻ nhất", "căn góc", "căn đẹp nhất", "3PN tầng cao view nội khu",
//   "liền kề dưới 8 tỷ hướng Đông Nam", "shophouse rộng nhất", "60m2 giá/m2 tốt nhất", "căn độc quyền"
// → hiện tối đa 5 căn còn hàng hợp nhất kèm lý do, bấm vào căn để mở trên sa bàn.
// Cách gắn: <script src="/assets/tim-3-can-re.js" data-quy="quy-hang.json,..." data-ma="^(VX|SB)" data-ten="Ocean Park 3"></script>
// Trang có dữ liệu trực tiếp (The CityOn, The ParkLand) đặt window.SB_Q = quỹ căn đang hiện để tìm theo bản mới nhất.
(() => {
  const me = document.currentScript, Q = document.getElementById('q');
  if (!me || !Q) return;
  const FILES = (me.dataset.quy || 'quy-hang.json').split(',').map(s => s.trim()).filter(Boolean);
  const MA = me.dataset.ma ? new RegExp(me.dataset.ma, 'u') : null, TEN = me.dataset.ten || 'dự án';
  const bo = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = s => { if (typeof s === 'number') return s; const v = parseFloat(String(s || '').replace(',', '.')); return isFinite(v) ? v : null };
  const ty = v => { const t = v / 1e9; return (t >= 10 ? t.toFixed(2) : t.toFixed(3)).replace(/\.?0+$/, '').replace('.', ',') + ' tỷ' };
  const m2 = v => String(v).replace('.', ',') + ' m²';
  const median = a => { a = a.filter(v => v > 0).sort((x, y) => x - y); const n = a.length; return !n ? 0 : n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2 };
  // loại căn: thấp tầng gom nhóm; căn hộ giữ số phòng ngủ
  const loaiChuan = s => { const x = bo(s).replace(/\s+/g, '');
    if (/^st|studio/.test(x)) return 'Studio';
    if (/duplex|^dup|^dx/.test(x)) return 'Duplex'; if (/penthouse|^pen|^ph\d?$/.test(x)) return 'Penthouse';
    let m = x.match(/^(\d)(?:pn|br|n)(\+|\+1)?/); if (m) return m[1] + 'PN' + (m[2] ? '+' : '');
    const y = bo(s);
    if (/don lap|btdl|^dl$/.test(y)) return 'Đơn lập'; if (/song lap|btsl|^sl$/.test(y)) return 'Song lập'; if (/tu lap/.test(y)) return 'Tứ lập';
    if (/shop|^sh|nha pho thuong mai|^kd/.test(y)) return 'Shophouse'; if (/lien ke|^lk|nha pho/.test(y)) return 'Liền kề';
    if (/vuon|vbcn/.test(y)) return 'Biệt thự vườn'; if (/biet thu/.test(y)) return 'Biệt thự'; if (/can ho/.test(y)) return 'Căn hộ'; return s || '' };
  const laCanHo = l => /^(Studio|\dPN\+?|Duplex|Penthouse|Căn hộ)$/.test(l);
  const HUONG = { 'dong bac': 'DB', 'dong nam': 'DN', 'tay bac': 'TB', 'tay nam': 'TN', 'dong': 'D', 'tay': 'T', 'nam': 'N', 'bac': 'B' };
  const huongMa = h => { let s = bo(h); for (const [k, v] of Object.entries(HUONG)) s = s.replace(new RegExp(k, 'g'), v.toLowerCase()); return s.toUpperCase().split(/[^A-Z]+/).filter(Boolean) };
  const tangSo = f => f == null ? null : /A$/i.test(f) ? parseInt(f) + .5 : parseInt(f);

  // ---------- đọc quỹ căn ----------
  async function napKho() {
    const nguon = [];
    if (window.SB_Q) nguon.push(window.SB_Q);
    else await Promise.all(FILES.map(async f => { try { nguon.push(await (await fetch(f + (f.includes('?') ? '&' : '?') + 'v=' + Date.now(), { cache: 'no-store' })).json()) } catch (_) {} }));
    const out = new Map(), tatCa = new Set();
    for (const d of nguon) {
      const pr = d.price || {};
      for (const k of [...Object.keys(d.available || {}), ...Object.keys(d.sold || {}), ...Object.keys(d.check || {})]) if (!MA || MA.test(k)) tatCa.add(k);
      // căn hộ: lấy hướng / view / tầng từ bảng tầng
      const them = {};
      for (const [k, t] of Object.entries(d.toa || {})) (t.tang || []).forEach((f, i) => (t.cot || []).forEach((c, j) => {
        const g = (t.o[i] || [])[j]; if (g == null) return;
        const x = (t.khoi && t.k && t.khoi[t.k[i]] && t.khoi[t.k[i]].x && t.khoi[t.k[i]].x[c.c]) || {};
        them[`${k}.${f}${c.c}`] = { huong: t.k && t.k[i] ? '' : c.h || '', view: t.k && t.k[i] ? '' : c.v || '', tang: f, loai: x.l || c.l, dt: x.tt ?? c.tt, dq: g < 0 };
      }));
      const add = (ma, o, tt) => { if (MA && !MA.test(ma)) return; if (out.has(ma) && out.get(ma).tt === 'con') return;
        if (Array.isArray(o)) o = { src: o, gia: pr[ma]?.tot, dt: pr[ma]?.dt };   // Phố Hiến: giá nằm ở bảng price
        o = { ...(them[ma] || {}), ...o };
        const offers = (o.offers || []).filter(x => x.gia > 0), bg = Object.values(o.bg || {}).filter(v => v > 0);
        const cands = [num(o.gia), ...offers.map(x => x.gia)].filter(v => v > 0), ref = median([...cands, ...bg]);
        const ok = v => v >= .55 * ref, good = cands.filter(ok), gb = bg.filter(ok);   // bỏ giá lệch xa (tiền đợt/cọc ghi nhầm cột)
        const gia = good.length ? Math.min(...good) : gb.length ? Math.min(...gb) : null;
        const tang = o.tang || (ma.match(/^[A-Z]\d?\.(\d{2}A?)\d{2}A?$/) || [])[1] || null;
        out.set(ma, { ma, tt, gia, dt: num(o.dt ?? them[ma]?.dt), loai: loaiChuan(o.loai), huong: o.huong || '', view: o.view || '', tang, tangSo: tangSo(tang),
          dq: !!(o.dq || /doc quyen/.test(bo(o.quy))), tcbg: o.tcbg || '' }) };
      for (const [ma, o] of Object.entries(d.available || {})) add(ma, o, 'con');
      for (const [ma, o] of Object.entries(d.check || {})) if (!(d.available || {})[ma]) add(ma, typeof o === 'object' && !Array.isArray(o) ? o : {}, 'check');
    }
    const ds = [...out.values()], g = {};
    ds.forEach(u => { if (u.gia && u.dt) (g[u.loai] = g[u.loai] || []).push(u.gia / u.dt) });
    ds.forEach(u => { const m = median(g[u.loai] || []); u.la = !!(m && u.gia && u.dt && u.gia / u.dt < .55 * m) });   // đơn giá thấp bất thường
    // căn góc: căn hộ có ban công 2 hướng; thấp tầng là căn đầu dãy hoặc lô to hơn hẳn các lô cùng dãy
    const day = {};
    for (const ma of tatCa) { const m = ma.match(/^(.*?)[-.](\d{1,3})([A-Z]?)$/); if (m && !/^[A-Z]\d?\.\d{3,4}/.test(ma)) (day[m[1]] = day[m[1]] || []).push(+m[2]) }
    const dtDay = {}; ds.forEach(u => { const m = u.ma.match(/^(.*?)[-.]\d{1,3}[A-Z]?$/); if (m && u.dt) (dtDay[m[1]] = dtDay[m[1]] || []).push(u.dt) });
    ds.forEach(u => {
      if (laCanHo(u.loai) || u.tang) { u.goc = huongMa(u.huong).length >= 2 || /-/.test(u.huong); return }
      const m = u.ma.match(/^(.*?)[-.](\d{1,3})[A-Z]?$/); if (!m) return;
      const so = day[m[1]] || [], n = +m[2], md = median(dtDay[m[1]] || []);
      u.goc = so.length >= 4 && (n === Math.min(...so) || n === Math.max(...so)) || !!(md && u.dt && u.dt > 1.18 * md);
    });
    return ds;
  }

  // ---------- hiểu câu hỏi ----------
  const SO = { mot: 1, hai: 2, ba: 3, bon: 4 };
  const laMaCan = s => (/^\s*[A-Za-zĐđ]{0,6}\d{0,3}\s*[-.]?\s*\d{1,4}[A-Za-z]?\s*$/.test(s) || /^\s*[A-Za-z]\d\s*-?\s*[A-Za-z]{2}\d{1,2}\s*[.-]\s*\d{1,2}\s*$/.test(s) || /^\s*[A-Za-z]\d\s*-\s*\d{1,2}[AB]?\s*[.-]\s*\d{2}A?\s*$/.test(s)) && /\d/.test(s);   // gồm mã dạng A1-BT03.12 (Alluvia)
  function hieu(raw) {
    const x = ' ' + bo(raw).replace(/m²/g, 'm2').replace(/,/g, '.').replace(/\s+/g, ' ') + ' ', c = { txt: [], loais: null };
    let m;
    // diện tích
    if ((m = x.match(/(\d+(?:\.\d+)?)\s*(?:-|den|toi|~)\s*(\d+(?:\.\d+)?)\s*(?:m2|m\b|met)/))) { c.dtMin = +m[1]; c.dtMax = +m[2]; c.txt.push(`${m[1]}–${m[2]} m²`) }
    else if ((m = x.match(/(tren|tu|hon|>=?|it nhat|toi thieu)\s*(\d+(?:\.\d+)?)\s*(?:m2|m\b|met)/))) { c.dtMin = +m[2]; c.txt.push(`từ ${m[2]} m²`) }
    else if ((m = x.match(/(duoi|nho hon|<=?|toi da)\s*(\d+(?:\.\d+)?)\s*(?:m2|m\b|met)/))) { c.dtMax = +m[2]; c.txt.push(`đến ${m[2]} m²`) }
    else if ((m = x.match(/(\d+(?:\.\d+)?)\s*(?:m2|met vuong|m\b)/))) { c.dt = +m[1]; c.txt.push(`khoảng ${m[1]} m²`) }
    // giá
    if ((m = x.match(/(\d+(?:\.\d+)?)\s*(?:-|den|toi)\s*(\d+(?:\.\d+)?)\s*(?:ty|ti)\b/))) { c.gMin = +m[1] * 1e9; c.gMax = +m[2] * 1e9; c.txt.push(`${m[1]}–${m[2]} tỷ`) }
    else if ((m = x.match(/(duoi|nho hon|<=?|toi da|khong qua|max)\s*(\d+(?:\.\d+)?)\s*(?:ty|ti)\b/))) { c.gMax = +m[2] * 1e9; c.txt.push(`dưới ${m[2]} tỷ`) }
    else if ((m = x.match(/(tren|tu|>=?|hon)\s*(\d+(?:\.\d+)?)\s*(?:ty|ti)\b/))) { c.gMin = +m[2] * 1e9; c.txt.push(`từ ${m[2]} tỷ`) }
    else if ((m = x.match(/(?:khoang|tam|~)?\s*(\d+(?:\.\d+)?)\s*(?:ty|ti)\b/))) { c.gMax = +m[1] * 1e9 * 1.05; c.txt.push(`khoảng ${m[1]} tỷ`) }
    // loại căn hộ
    if (/studio|\bstu\b/.test(x)) { c.loais = ['Studio']; c.txt.push('Studio') }
    else if (/duplex|thong tang/.test(x)) { c.loais = ['Duplex']; c.txt.push('Duplex') }
    else if (/penthouse|pent/.test(x)) { c.loais = ['Penthouse', '4PN']; c.txt.push('Penthouse') }
    else if ((m = x.match(/\b(\d|mot|hai|ba|bon)\s*(?:pn|br|ngu|phong ngu|phong|n)\b\s*(\+|cong|\+\s*1)?/))) {
      const n = SO[m[1]] || +m[1], plus = !!m[2];
      c.loais = plus ? [n + 'PN+'] : [n + 'PN', n + 'PN+']; c.txt.push(plus ? `${n}PN+` : `${n} phòng ngủ`) }
    // loại thấp tầng
    const LOAI = [[/lien ke|\blk\b|nha pho\b/, 'Liền kề'], [/shop|\bsh\b|thuong mai/, 'Shophouse'], [/song lap|\bsl\b/, 'Song lập'], [/don lap|\bdl\b/, 'Đơn lập'], [/tu lap/, 'Tứ lập'], [/biet thu vuon|vuon/, 'Biệt thự vườn'], [/biet thu/, 'Biệt thự']];
    if (!c.loais) for (const [re, l] of LOAI) if (re.test(x)) { c.loais = l === 'Biệt thự' ? ['Biệt thự', 'Đơn lập', 'Song lập', 'Tứ lập', 'Biệt thự vườn'] : [l]; c.txt.push(l); break }
    // hướng, view, tầng, góc, độc quyền
    if ((m = x.match(/huong\s+(dong bac|dong nam|tay bac|tay nam|dong|tay|nam|bac)\b/))) { c.huong = HUONG[m[1]]; c.txt.push('hướng ' + m[1].replace(/\b\w/g, s => s.toUpperCase()).replace('Dong', 'Đông').replace('Bac', 'Bắc')) }
    if ((m = x.match(/view\s+([a-z ]+?)(?=\s(?:re|dat|gia|duoi|tren|tang|huong|can|nhat)\b|\s*$)/))) { c.view = m[1].trim(); c.txt.push('view ' + c.view) }
    if ((m = x.match(/tang\s+(\d{1,2}a?)\b/))) { c.tang = m[1].toUpperCase().padStart(2, '0'); c.txt.push('tầng ' + c.tang) }
    else if (/tang cao nhat/.test(x)) c.sx = 'tangCao';
    else if (/tang thap nhat/.test(x)) c.sx = 'tangThap';
    else if (/tang cao/.test(x)) { c.tangMin = 20; c.txt.push('tầng cao (từ 20)') }
    else if (/tang thap/.test(x)) { c.tangMax = 10; c.txt.push('tầng thấp (dưới 10)') }
    else if (/tang trung|tang giua/.test(x)) { c.tangMin = 10; c.tangMax = 20; c.txt.push('tầng trung (10–20)') }
    if (/\bgoc\b|dau hoi|hai mat tien|2 mat tien|2 mat thoang/.test(x)) { c.goc = true; c.txt.push('căn góc') }
    if (/doc quyen/.test(x)) { c.dq = true; c.txt.push('quỹ độc quyền') }
    // dãy / tiền tố mã (VD "VX3", "dãy HK")
    if ((m = raw.match(/(?:dãy|day|khu)\s*([A-Za-zĐđ]{1,5}\d{0,3})\b/i) || raw.match(/\b([A-ZĐ]{1,5}\d{1,3})\b/u))) { c.day = m[1].toUpperCase(); c.txt.push('dãy ' + c.day) }
    // xếp theo
    if (!c.sx) c.sx = /dat nhat|cao cap nhat|xin nhat|dat tien nhat|vip nhat|gia cao nhat/.test(x) ? 'datNhat'
      : /rong nhat|to nhat|lon nhat|dien tich lon|rong rai/.test(x) ? 'rongNhat'
      : /nho nhat|be nhat|dien tich nho/.test(x) ? 'nhoNhat'
      : /(gia|don gia).{0,8}(m2|met)|\/m2|tren m2|don gia/.test(x) ? 'donGia'
      : /dep nhat|\bdep\b|tot nhat|dang mua|dang dau tu|dang tien|goi y|nen mua|xin/.test(x) ? 'dep' : 're';
    c.laTieuChi = c.txt.length > 0 || c.sx !== 're' || /\bre\b|re nhat|gia tot|tim can|can nao|\bcan\b|nhat\b/.test(x);
    return c;
  }
  const VIEWS = /(ho|song|bien|cong vien|grand|noi khu|be boi|vinwonders|san golf|kenh|vinh)/;
  function diem(u) {   // "đẹp": góc, hướng Đông Nam / Nam, view thoáng, tầng trung-cao, quỹ độc quyền
    const ly = []; let s = 0; const h = huongMa(u.huong), v = bo(u.view);
    if (u.goc) { s += 3; ly.push(laCanHo(u.loai) ? 'căn góc 2 mặt thoáng' : 'căn góc / đầu dãy') }
    if (h.includes('DN')) { s += 2; ly.push('hướng Đông Nam') } else if (h.includes('N') || h.includes('DB')) { s += 1; ly.push('hướng ' + (h.includes('N') ? 'Nam' : 'Đông Bắc')) }
    if (VIEWS.test(v)) { s += 2; ly.push(u.view) }
    if (u.tangSo && u.tangSo >= 12 && u.tangSo <= 30) { s += 1.5; ly.push('tầng trung–cao') }
    if (u.dq) { s += .5; ly.push('quỹ độc quyền') }
    return [s, ly];
  }
  function chon(list, c, noi) {
    const tol = noi ? Math.max(6, (c.dt || 0) * .12) : Math.max(3, (c.dt || 0) * .05);
    const kq = list.filter(u => u.gia && (!c.loais || c.loais.includes(u.loai))
      && (!c.day || u.ma.toUpperCase().replace('Đ', 'D').startsWith(c.day.replace('Đ', 'D')))
      && (c.dt == null || (u.dt && Math.abs(u.dt - c.dt) <= tol)) && (c.dtMin == null || (u.dt && u.dt >= c.dtMin)) && (c.dtMax == null || (u.dt && u.dt <= c.dtMax))
      && (c.gMin == null || u.gia >= c.gMin) && (c.gMax == null || u.gia <= c.gMax) && (!c.huong || huongMa(u.huong).includes(c.huong))
      && (!c.view || bo(u.view).includes(c.view)) && (!c.goc || u.goc) && (!c.dq || u.dq)
      && (!c.tang || u.tang === c.tang) && (c.tangMin == null || (u.tangSo != null && u.tangSo >= c.tangMin)) && (c.tangMax == null || (u.tangSo != null && u.tangSo <= c.tangMax)));
    kq.forEach(u => [u.diem, u.ly] = diem(u));
    const dg = u => u.dt ? u.gia / u.dt : Infinity;
    const SX = { re: (a, b) => a.gia - b.gia, datNhat: (a, b) => b.gia - a.gia, rongNhat: (a, b) => (b.dt || 0) - (a.dt || 0) || a.gia - b.gia,
      nhoNhat: (a, b) => (a.dt || 1e9) - (b.dt || 1e9) || a.gia - b.gia, donGia: (a, b) => dg(a) - dg(b),
      dep: (a, b) => b.diem - a.diem || dg(a) - dg(b), tangCao: (a, b) => (b.tangSo || 0) - (a.tangSo || 0) || a.gia - b.gia, tangThap: (a, b) => (a.tangSo || 99) - (b.tangSo || 99) || a.gia - b.gia };
    return kq.sort((a, b) => SX[c.sx](a, b) || (a.tt === 'con' ? -1 : 1));
  }

  // ---------- khung kết quả ----------
  const css = document.createElement('style');
  css.textContent = `#t3{position:fixed;z-index:60;left:12px;top:132px;width:min(460px,calc(100vw - 24px));max-height:calc(100vh - 150px);overflow:auto;background:#fff;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.25);padding:14px 14px 12px;font:15px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#1d1d1f}
#t3[hidden]{display:none}#t3 h4{margin:0 34px 4px 0;font-size:17px}#t3 .x{position:absolute;right:10px;top:8px;width:32px;height:32px;border:0;border-radius:50%;background:#f1f1f1;font-size:18px;cursor:pointer}
#t3 .tc{color:#666;font-size:13px;margin-bottom:6px}#t3 .it{display:grid;grid-template-columns:40px 1fr auto;gap:2px 10px;align-items:center;padding:10px;border-radius:14px;background:#f7f7f7;margin-top:8px;cursor:pointer}
#t3 .it:hover{background:#fdeceb}#t3 .md{font-size:24px;text-align:center;grid-row:span 3;font-weight:800;color:#888}#t3 .ma{font-weight:800;font-size:17px}#t3 .gi{font-weight:800;color:#d71920;font-size:17px;text-align:right}
#t3 .sb{grid-column:2/4;color:#555;font-size:13px}#t3 .ly{grid-column:2/4;font-size:12.5px;color:#1f7a4d}#t3 .ck{display:inline-block;background:#fff4cc;color:#8a6500;border-radius:6px;padding:0 6px;font-size:12px;font-weight:700;margin-left:4px}
#t3 .dq{background:#b3121c;color:#fff}#t3 .nt{color:#888;font-size:12.5px;margin-top:10px}#t3 .em{padding:10px;background:#f7f7f7;border-radius:12px}
#t3 .gy{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#t3 .gy button{border:1px solid #ddd;background:#fff;border-radius:999px;padding:4px 10px;font:inherit;font-size:12.5px;cursor:pointer}`;
  document.head.appendChild(css);
  const P = document.createElement('div'); P.id = 't3'; P.hidden = true; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'Kết quả tìm căn');
  document.body.appendChild(P);
  P.addEventListener('click', e => { if (e.target.closest('.x')) { P.hidden = true; return }
    const g = e.target.closest('.gy button'); if (g) { Q.value = g.textContent; tim(Q.value); return }
    const it = e.target.closest('[data-ma]'); if (it) { P.hidden = true; moCan(it.dataset.ma) } });

  let busy = false;
  function moCan(ma) {   // giao lại cho bộ tìm mã căn có sẵn của sa bàn
    busy = true; Q.value = ma;
    Q.dispatchEvent(new Event('input', { bubbles: true }));
    Q.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true }));
    const f = Q.form; if (f && f.requestSubmit) try { f.requestSubmit() } catch (_) {}
    busy = false }

  const TIEU_DE = { re: 'Căn rẻ nhất', datNhat: 'Căn giá cao nhất', rongNhat: 'Căn rộng nhất', nhoNhat: 'Căn diện tích nhỏ nhất', donGia: 'Đơn giá/m² tốt nhất', dep: 'Gợi ý căn đẹp nhất', tangCao: 'Căn tầng cao nhất', tangThap: 'Căn tầng thấp nhất' };
  async function tim(raw) {
    const c = hieu(raw);
    P.hidden = false; P.innerHTML = `<button class="x" type="button" aria-label="Đóng">×</button><h4>Đang tìm…</h4>`;
    const all = await napKho(), con = all.filter(u => u.gia && !u.la), la = all.filter(u => u.la); all.forEach(u => delete u.gan);
    let kq = chon(con, c, false), noi = false;
    if (kq.length < 3 && c.dt != null) { const them = chon(con, c, true).filter(u => !kq.includes(u)); if (them.length) { noi = true; them.forEach(u => u.gan = true); kq = [...kq, ...them] } }
    const MED = ['🥇', '🥈', '🥉', '4', '5'];
    const tc = c.txt.length ? c.txt.join(' · ') : 'mọi căn còn hàng';
    const canHo = all.some(u => laCanHo(u.loai));
    const goiY = canHo ? ['căn rẻ nhất', '2 ngủ rẻ nhất', 'căn góc rẻ nhất', 'căn đẹp nhất', '3PN tầng cao', 'căn độc quyền'] : ['căn rẻ nhất', 'căn góc', 'căn đẹp nhất', 'liền kề dưới 10 tỷ', 'shophouse rộng nhất', 'hướng Đông Nam rẻ nhất'];
    let html = `<button class="x" type="button" aria-label="Đóng">×</button><h4>${TIEU_DE[c.sx]} · ${esc(TEN)}</h4><div class="tc">Tiêu chí: ${esc(tc)}${noi ? ' (thêm căn diện tích gần nhất ±12%)' : ''}</div>`;
    if (!all.length) html += `<div class="em">Dự án này chưa có quỹ căn đang bán trên sa bàn.</div>`;
    else if (!kq.length) html += `<div class="em">Không có căn còn hàng khớp tiêu chí. Thử bỏ bớt điều kiện hoặc chọn gợi ý dưới đây.</div>`;
    else html += kq.slice(0, 5).map((u, i) => `<div class="it" data-ma="${esc(u.ma)}" role="button" tabindex="0"><div class="md">${MED[i]}</div>
      <div><span class="ma">${esc(u.ma)}</span>${u.dq ? '<span class="ck dq">★ Độc quyền</span>' : ''}${u.tt === 'check' ? '<span class="ck">Check admin</span>' : ''}${u.gan ? '<span class="ck" style="background:#eef3ff;color:#2a4a9a">DT gần</span>' : ''}</div><div class="gi">${ty(u.gia)}</div>
      <div class="sb">${[u.loai, u.dt ? m2(u.dt) : '', u.dt ? Math.round(u.gia / u.dt / 1e6).toLocaleString('vi-VN') + ' tr/m²' : '', u.tang ? 'Tầng ' + u.tang : '', u.huong ? 'Hướng ' + u.huong : '', u.view, u.tcbg].filter(Boolean).map(esc).join(' · ')}</div>
      ${u.ly && u.ly.length && (c.sx === 'dep' || c.goc) ? `<div class="ly">✓ ${u.ly.map(esc).join(' · ')}</div>` : ''}</div>`).join('')
      + `<div class="nt">Có ${kq.filter(u => !u.gan).length.toLocaleString('vi-VN')} căn khớp tiêu chí${kq.length > 5 ? ', đang hiện 5 căn đầu' : ''}.${c.sx === 'dep' ? ' "Đẹp" chấm theo căn góc, hướng Đông Nam/Nam, view thoáng, tầng trung–cao.' : ''}${c.goc && !canHo ? ' Căn góc ước tính theo căn đầu dãy / lô lớn hơn hẳn cùng dãy, nên kiểm tra lại trên mặt bằng.' : ''}${la.length ? ` Đã bỏ ${la.length} căn có giá thấp bất thường cần check lại.` : ''} Bấm vào căn để xem trên sa bàn.</div>`;
    html += `<div class="gy">${goiY.map(s => `<button type="button">${esc(s)}</button>`).join('')}</div>`;
    P.innerHTML = html;
  }

  // chặn trước bộ tìm mã căn của sa bàn khi nội dung là câu hỏi
  const laTC = v => v.trim().length > 0 && !laMaCan(v) && hieu(v).laTieuChi;
  Q.addEventListener('keydown', e => { if (busy || e.key !== 'Enter') return; if (laTC(Q.value)) { e.preventDefault(); e.stopImmediatePropagation(); tim(Q.value) } }, true);
  Q.form && Q.form.addEventListener('submit', e => { if (!busy && laTC(Q.value)) { e.preventDefault(); e.stopImmediatePropagation(); tim(Q.value) } }, true);
  Q.addEventListener('input', e => { if (!busy && laTC(Q.value)) e.stopImmediatePropagation() }, true);
  Q.setAttribute('placeholder', 'Mã căn hoặc hỏi: "2 ngủ rẻ nhất", "căn góc", "căn đẹp nhất"');
  Q.title = 'Gõ mã căn, hoặc câu hỏi: "căn rẻ nhất", "2 ngủ rẻ nhất", "căn góc", "căn đẹp nhất", "liền kề dưới 8 tỷ hướng Đông Nam" rồi Enter';
  addEventListener('keydown', e => { if (e.key === 'Escape') P.hidden = true });
})();
