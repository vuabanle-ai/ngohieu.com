// Sa bàn bảng tầng Masteri Lakeside: 3 tòa L1 The Liberty (Z34), L2 The Harmony (U38), L3 The Majesty (U38A).
// Dãy căn, diện tích, hướng, loại, view: toa.json (tools/build_masteri_lakeside.py, chép từ bảng tầng đại lý).
// Trạng thái: quỹ căn MLS trong /du-an/vinhomes-ocean-park/quy-hang.json (tự cập nhật 5 phút/lần), rồi ô "Đã bán" trên bảng tầng.
(() => {
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ty = v => v ? (v / 1e9).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 3 }) + ' tỷ' : '';
const m2 = v => v == null ? 'Bảng hàng không ghi' : Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' m²';
const TRACK = (t, d) => window.__track && window.__track(t, d);
const NS = 'http://www.w3.org/2000/svg';
const MAU = { con: '#15803d', check: '#f5b301', ban: '#8a8c90', ngoai: '#ffffff' };
const TEN_TT = { con: 'Còn hàng', check: 'Check admin', ban: 'Đã bán', ngoai: 'Chưa có trong quỹ' };

let D = null, Q = { available: {}, check: {}, sold: {} }, CAN = {}, toaChon = '', chiCon = false, tap = null, chon = null;

// ---- dữ liệu ----
function dung() {
  CAN = {};
  for (const t of D.toa) {
    const ban = new Set(t.ban);
    for (const f of t.tang) {
      const ds = t.dac[f] || t.can.map((c, i) => ({ ...c, x: i, w: 1 }));
      for (const c of ds) {
        const ma = `${t.ma}-${String(f).padStart(2, '0')}-${c.so}`;
        const qa = Q.available[ma], qc = Q.check[ma], qs = Q.sold[ma];
        const st = qa ? 'con' : qc ? 'check' : (qs || ban.has(ma)) ? 'ban' : 'ngoai';
        const q = qa || qc || qs || {};
        CAN[ma] = { ma, toa: t, tang: f, so: c.so, x: c.x, w: c.w, dt: c.dt ?? q.dt ?? null, loai: c.loai || q.loai || '', huong: c.huong || '', view: c.view || '',
          st, gia: (qa || qc) ? (q.gia || q.vay || null) : null, tts: q.tts || null, vay: q.vay || null, tttd: q.tttd || null, dq: q.quy === 'Độc quyền', nguon: (q.offers || []).length };
      }
    }
  }
}

// ---- sa bàn: mặt đứng bảng tầng ----
const CW = 30, CH = 17, GX = 2, GY = 2, LW = 30, TOP = 46, GAP = 56;
function ve() {
  const g3 = $('sb'), toas = D.toa.filter(t => !toaChon || t.id === toaChon);
  const maxT = Math.max(...toas.map(t => t.tang[t.tang.length - 1]));
  let x = 8; const khoi = [];
  for (const t of toas) { const w = LW + t.can.length * (CW + GX); khoi.push({ t, x, w }); x += w + GAP }
  const W = x - GAP + 8, H = TOP + (maxT - 1) * (CH + GY) + 26;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Bảng tầng ' + toas.map(t => t.id + ' ' + t.ten).join(', '));
  let h = '';
  for (const { t, x: x0 } of khoi) {
    h += `<text x="${x0 + LW + t.can.length * (CW + GX) / 2}" y="20" class="tt">Tòa ${t.id} · ${esc(t.ten)}</text>`;
    h += `<text x="${x0 + LW + t.can.length * (CW + GX) / 2}" y="36" class="tp">Mã căn ${t.ma} · tầng ${t.tang[0]} – ${t.tang[t.tang.length - 1]}</text>`;
    for (const f of t.tang) {
      const y = TOP + (maxT - f) * (CH + GY);
      h += `<text x="${x0 + LW - 6}" y="${y + CH - 4}" class="tg">${f}</text>`;
      const ds = t.dac[f] || t.can.map((c, i) => ({ so: c.so, x: i, w: 1 }));
      for (const c of ds) {
        const ma = `${t.ma}-${String(f).padStart(2, '0')}-${c.so}`, k = CAN[ma];
        let st = k.st; const mo = (chiCon && st !== 'con' && st !== 'check') || (tap && !tap.has(ma));
        const cx = x0 + LW + c.x * (CW + GX), w = c.w * (CW + GX) - GX;
        h += `<g class="u${mo ? ' mo' : ''}${chon === ma ? ' on' : ''}" data-m="${ma}"><rect x="${cx}" y="${y}" width="${w}" height="${CH}" rx="2.5" fill="${MAU[st]}" stroke="${st === 'ngoai' ? '#b9bdc1' : 'rgba(0,0,0,.18)'}"/>`
          + (toaChon || $('sb').clientWidth < 700 ? `<text x="${cx + w / 2}" y="${y + CH - 4.5}" class="so ${st === 'con' ? 'tr' : ''}">${c.so}</text>` : '') + '</g>';
      }
    }
    // tên số căn dưới chân tòa
    const yb = TOP + (maxT - 1) * (CH + GY) + CH + 14;
    t.can.forEach((c, i) => { h += `<text x="${x0 + LW + i * (CW + GX) + CW / 2}" y="${yb}" class="cs">${c.so}</text>` });
  }
  svg.innerHTML = h;
  g3.replaceChildren(svg);
  // 1 tòa, hoặc màn hẹp: cao vừa khung, kéo ngang để xem; 3 tòa trên màn rộng: vừa khung
  const hep = $('sb').clientWidth < 700;
  if (toaChon || hep) { svg.style.height = '100%'; svg.style.width = 'auto'; svg.style.minHeight = (hep ? maxT * 17 : 0) + 'px' } else { svg.style.width = '100%'; svg.style.height = '100%' }
}

// ---- thẻ căn ----
function mo(ma, cuon) {
  const k = CAN[ma]; if (!k) return;
  chon = ma; ve(); TRACK('xem_can', { du_an: 'Masteri Lakeside', ma });
  const tag = $('cTag'); tag.textContent = TEN_TT[k.st]; tag.className = 'tag ' + (k.st === 'con' ? '' : k.st);
  $('cMa').textContent = ma;
  $('cGia').innerHTML = k.gia ? ty(k.gia) + '<small>Giá tham khảo theo bảng hàng, gồm VAT và KPBT</small>' : (k.st === 'ban' ? '<small>Căn đã bán từ quỹ chủ đầu tư. Nhắn Zalo để hỏi căn chuyển nhượng cùng dãy.</small>' : '<small>Căn chưa có trong quỹ đại lý. Nhắn Zalo để hỏi căn này.</small>');
  const dl = [['Tòa', `${k.toa.id} · ${k.toa.ten}`], ['Tầng', k.tang], ['Căn số', k.so], ['Loại căn', k.loai || 'Bảng hàng không ghi'], ['DT thông thủy', m2(k.dt)],
    ['Hướng ban công', k.huong || 'Bảng hàng không ghi'], ['View', k.view || 'Bảng hàng không ghi']];
  if (k.tts) dl.push(['Giá thanh toán sớm', ty(k.tts)]); if (k.tttd) dl.push(['Giá theo tiến độ', ty(k.tttd)]);
  if (k.dq) dl.push(['Quỹ', 'Độc quyền']); if (k.nguon > 1) dl.push(['Số nguồn báo giá', k.nguon]);
  $('cDl').innerHTML = dl.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('cNote').textContent = 'Diện tích, hướng, view chép đúng bảng tầng đại lý. Giá và tình trạng có thể thay đổi, xác nhận lại trước khi giao dịch.';
  $('card').hidden = false;
  if (cuon) $('card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- danh sách & bảng tầng phía dưới ----
function dsCan() {
  const ra = Object.values(CAN).filter(k => k.st === 'con' || k.st === 'check').sort((a, b) => (a.gia || 9e12) - (b.gia || 9e12));
  $('ds').innerHTML = ra.length ? ra.map(k => `<button type="button" data-m="${k.ma}"><span><b>${k.ma}</b><small>${esc(k.loai)} · ${m2(k.dt)}</small></span><span><small>${esc(k.huong)}</small>${k.st === 'check' ? '<em>Check admin</em>' : ''}</span><span class="g">${k.gia ? ty(k.gia) : '<small>Hỏi giá</small>'}</span></button>`).join('')
    : '<p class="note" style="margin:0">Hiện quỹ căn của các đại lý F1 không còn căn Masteri Lakeside nào (bảng tầng cập nhật ' + esc(D.ngay) + ' ghi đã bán toàn bộ 3 tòa). Căn chuyển nhượng anh chị nhắn Zalo, chúng tôi tìm theo tòa, tầng, hướng anh chị cần.</p>';
  const dem = { con: 0, check: 0, ban: 0, ngoai: 0 }; Object.values(CAN).forEach(k => dem[k.st]++);
  $('upd').textContent = (dem.con + dem.check) ? `Còn ${dem.con + dem.check} căn · cập nhật ${Q.updated || D.ngay}` : `Đã bán hết quỹ CĐT · cập nhật ${D.ngay}`;
  $('dem').innerHTML = D.toa.map(t => { const ks = Object.values(CAN).filter(k => k.toa === t); return `<div><dt>Tòa ${t.id} · ${esc(t.ten)}</dt><dd>${ks.length.toLocaleString('vi-VN')} ô căn tầng ${t.tang[0]} – ${t.tang[t.tang.length - 1]} · ${t.can.length} căn/tầng điển hình</dd></div>` }).join('');
  const loai = {}; Object.values(CAN).forEach(k => { if (!k.loai || k.dt == null) return; const l = loai[k.loai] || (loai[k.loai] = [1e9, 0]); l[0] = Math.min(l[0], k.dt); l[1] = Math.max(l[1], k.dt) });
  const THU = ['Studio', '1PN', '1PN+', '2PN', '2PN+', '3PN', 'Penthouse'];
  $('dtLoai').innerHTML = THU.filter(l => loai[l]).map(l => `<tr><td>${l}</td><td>${loai[l][0] === loai[l][1] ? m2(loai[l][0]) : m2(loai[l][0]).replace(' m²', '') + ' – ' + m2(loai[l][1])}</td></tr>`).join('');
}

// ---- nạp ----
Promise.all([fetch('toa.json?v=1').then(r => r.json()), fetch('/du-an/vinhomes-ocean-park/quy-hang.json?t=' + Date.now()).then(r => r.json()).catch(() => null)]).then(([d, q]) => {
  D = d; D.ngay = (d.nguon.match(/\d{2}\/\d{2}\/\d{4}/) || [''])[0];
  if (q) for (const nh of ['available', 'check', 'sold']) for (const [k, o] of Object.entries(q[nh] || {})) if (o.du_an === 'MLS' && o.ma) Q[nh][o.ma] = o;
  if (q) Q.updated = q.updated;
  dung(); ve(); dsCan();
  if (window.LocCan) LocCan.tao({ khung: '#g3', can: () => LocCan.tuQuy(Q, ma => { const k = CAN[ma]; return k ? { huong: k.huong, loai: k.loai, tang: k.tang, dt: k.dt } : {} }), chon: ma => mo(ma, 1), loc: t => { tap = t; ve() } });
  const h = decodeURIComponent(location.hash.slice(1)); if (CAN[h]) mo(h);
}).catch(() => { $('sb').innerHTML = '<div class="load">Không tải được bảng tầng, anh chị tải lại trang giúp.</div>' });

$('sb').addEventListener('click', e => { const g = e.target.closest('.u'); if (g) mo(g.dataset.m) });
$('sb').addEventListener('mousemove', e => { const g = e.target.closest('.u'), tip = $('tip'); if (!g) { tip.style.display = 'none'; return }
  const k = CAN[g.dataset.m], r = $('g3').getBoundingClientRect(); tip.innerHTML = `<b>${k.ma}</b><br>${esc(k.loai)} · ${m2(k.dt)}${k.gia ? ' · ' + ty(k.gia) : ''}<br>${TEN_TT[k.st]}`;
  tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; tip.style.display = 'block' });
$('sb').addEventListener('mouseleave', () => { $('tip').style.display = 'none' });
$('sT').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; toaChon = b.dataset.t; [...$('sT').children].forEach(x => x.classList.toggle('on', x === b)); ve() });
$('sC').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; chiCon = !chiCon; b.classList.toggle('on', chiCon); b.setAttribute('aria-pressed', chiCon); ve() });
$('ds').addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (b) { const k = CAN[b.dataset.m]; toaChon = k.toa.id; [...$('sT').children].forEach(x => x.classList.toggle('on', x.dataset.t === toaChon)); mo(k.ma, 1) } });
document.querySelector('#card .x').addEventListener('click', () => { $('card').hidden = true; chon = null; ve() });
$('srch').addEventListener('submit', e => { e.preventDefault(); const v = $('q').value.trim().toUpperCase().replace(/^MLS:/, '').replace(/\s+/g, '').replace(/[._]/g, '-');
  const m = v.match(/^(Z34|U38A|U38|L1|L2|L3)-?(\d{1,2})-?(\d{2}A?)$/); let ma = null;
  if (m) { const tm = { L1: 'Z34', L2: 'U38', L3: 'U38A' }[m[1]] || m[1]; ma = `${tm}-${m[2].padStart(2, '0')}-${m[3]}` }
  if (ma && CAN[ma]) { $('qm').textContent = ''; toaChon = CAN[ma].toa.id; [...$('sT').children].forEach(x => x.classList.toggle('on', x.dataset.t === toaChon)); mo(ma, 1) }
  else $('qm').textContent = 'Không thấy mã căn này. Mã căn có dạng U38-28-08 (tòa L2), U38A-14-27 (tòa L3), Z34-31-05A (tòa L1).' });
})();
