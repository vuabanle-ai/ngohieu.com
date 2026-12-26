// Ghi sẵn thẻ dự án vào index.html để trang chủ không nhảy bố cục khi tải (tools/seo.py tự gọi).
// Mẫu thẻ và cách chia nhóm lấy thẳng từ đoạn giữa "// <THE>" và "// </THE>" trong index.html, chỉ sửa ở đó.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(R, f), 'utf8');
(async () => {
<<<<<<< HEAD
  const nap = () => import('data:text/javascript;base64,' + Buffer.from(doc('assets/projects.js').replace(/^import [^\n]*\n/gm, '')).toString('base64'));
  let { PROJECTS, TYPE, TAG } = await nap();
=======
  const js = doc('assets/projects.js').replace(/^import [^\n]*\n/gm, '');
  const { PROJECTS, TYPE, TAG } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
  let h = doc('index.html');
  // ảnh nhẹ do tools/anh_the.py tạo, chỉ dùng khi đúng mã của ảnh gốc hiện tại
  const nhe = {};
  for (const p of PROJECTS) if (p.img) try {
    const f = p.img.split('?')[0], ma = require('crypto').createHash('md5').update(fs.readFileSync(path.join(R, f))).digest('hex').slice(0, 8);
    const x = '/assets/the/' + path.basename(f, path.extname(f)).replace(/[^\p{L}\p{N}_-]/gu, '-') + '-' + ma + '.webp';
    if (fs.existsSync(path.join(R, x))) nhe[p.img] = x;
  } catch (e) { }
  h = h.replace(/^const NHE=.*$/m, () => 'const NHE=' + JSON.stringify(nhe) + ';');
  const doan = h.match(/\/\/ <THE>[^\n]*\n([\s\S]*?)\/\/ <\/THE>/);
  if (!doan) throw Error('index.html thiếu đoạn // <THE> … // </THE>');
<<<<<<< HEAD
  const { card, coHang, quyCua, chiaNhom } = new Function('TYPE', 'TAG', doan[1] + ';return{card,coHang,quyCua,chiaNhom}')(TYPE, TAG);
  const coCan = p => { try { return coHang(JSON.parse(doc(quyCua(p)))) } catch (e) { return false } };
  // Ngày đầu tiên có quỹ căn = ngày mở bán (anh Hiếu, 26/12/2026): tự ghi mb vào projects.js, bỏ tag sap-mo-ban.
  // tools/ngay-mo-ban.json: "cu" = dự án đã bán từ trước, không tính là mới; còn lại là ngày đã ghi.
  const so = JSON.parse(doc('tools/ngay-mo-ban.json')), hnay = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
  const moi = PROJECTS.filter(p => !so[p.id] && !p.tags.includes('chuyen-nhuong') && (p.mb || coCan(p)));
  if (moi.length) {
    let s = doc('assets/projects.js');
    for (const p of moi) {
      so[p.id] = p.mb || hnay;
      s = s.split('\n').map(d => !d.includes(`{id:'${p.id}',`) ? d : (p.mb ? d : d.replace(`{id:'${p.id}',`, `{id:'${p.id}',mb:'${hnay}',`)).replace(/,'sap-mo-ban'|'sap-mo-ban',?/, '')).join('\n');
      console.log('Mới mở bán:', p.name, so[p.id]);
    }
    fs.writeFileSync(path.join(R, 'assets/projects.js'), s);
    fs.writeFileSync(path.join(R, 'tools/ngay-mo-ban.json'), JSON.stringify(so, null, 1) + '\n');
    const v = 'projects.js?v=' + hnay.replace(/-/g, '') + 'mb' + Object.keys(so).length, doi = t => t.replace(/projects\.js\?v=[\w.-]+/g, v);
    h = doi(h); fs.writeFileSync(path.join(R, 'du-an/index.html'), doi(doc('du-an/index.html')));
    ({ PROJECTS } = await nap());
  }
  const moBan = new Set(PROJECTS.filter(p => p.tags.includes('sap-mo-ban') && coCan(p)).map(p => p.id));
=======
  const { card, coHang, chiaNhom } = new Function('TYPE', 'TAG', doan[1] + ';return{card,coHang,chiaNhom}')(TYPE, TAG);
  const moBan = new Set(PROJECTS.filter(p => p.tags.includes('sap-mo-ban') && p.quy).filter(p => { try { return coHang(JSON.parse(doc(p.quy))) } catch (e) { return false } }).map(p => p.id));
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
  const nhom = chiaNhom(PROJECTS, moBan);
  for (const id in nhom) {
    const re = new RegExp(`<div class="frow" id="(\\w+)"(?: hidden)?>(<h3 class="fh">[^<]*</h3><div class="grid fgrid" id="${id}">)[\\s\\S]*?</div><!-- /${id} --></div>`);
    if (!re.test(h)) throw Error('index.html thiếu khung ' + id);
    h = h.replace(re, (_, row, dau) => `<div class="frow" id="${row}"${nhom[id].length ? '' : ' hidden'}>${dau}${nhom[id].map((p, i) => card(p, i, id)).join('')}</div><!-- /${id} --></div>`);
  }
  h = h.replace(/(<b id="nP">)[^<]*/, (_, a) => a + PROJECTS.length + '+');
  fs.writeFileSync(path.join(R, 'index.html'), h);
  console.log('Thẻ trang chủ:', Object.entries(nhom).map(([k, v]) => k + ' ' + v.length).join(', '));
})().catch(e => { console.error(e); process.exit(1) });
