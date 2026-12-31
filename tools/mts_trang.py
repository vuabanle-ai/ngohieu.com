"""Dựng du-an/Masteri-Trinity-Square/index.html (chạy một lần khi đổi nội dung; sau đó chạy tools/seo.py). Khung trang lấy từ Sunshine Green Iconic."""
import json,os,re
G=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));D=G+'/du-an/Masteri-Trinity-Square/'
s=open(G+'/du-an/Sunshine-Green-Iconic/index.html',encoding='utf-8').read();CAN=json.load(open(G+'/tools/masteri-trinity/can.json'))
v=lambda x:x.replace('.',',')
dau=s[:s.index('<body')];dau=re.sub(r'<!-- SEO -->.*?<!-- /SEO -->\n?','<!-- SEO -->\n<!-- /SEO -->\n',dau,flags=re.S)
dau=re.sub(r'<title>.*?</title>','<title>Masteri Trinity Square</title>',dau);dau=re.sub(r'<meta name="description"[^>]*>','<meta name="description" content="Masteri Trinity Square">',dau)
dau=dau.replace('</style>','''#nenBtn{position:absolute;right:12px;bottom:70px;z-index:6;border:0;background:#fff;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.2);min-height:40px;padding:0 14px;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;color:#1d2023;cursor:pointer}#stage .chu{bottom:68px!important}@media(max-width:700px){#stage #mbBg:not([hidden]){top:auto!important;bottom:14px!important;height:34px!important;min-height:34px!important;font-size:13px}#nenBtn{bottom:62px;min-height:36px;font-size:13px}}@media(min-width:701px){#stage #toaNut{top:70px!important;bottom:auto!important;left:10px!important;right:auto!important;max-width:calc(100% - 76px)}#stage #toaNut button{padding:0 8px;font-size:14px;min-height:40px}#stage #toaNut i{font-style:normal}#stage #tangNav{top:114px}#stage #nenBtn#nenBtn{top:114px;bottom:auto!important;right:10px;min-height:40px}html:not(.tmh-bat) #stage #tmh{top:70px!important;height:40px}#stage .chu{bottom:12px!important}}@media(min-width:1001px){#stage #toaNut button{min-height:44px}html:not(.tmh-bat) #stage #tmh{height:44px}#stage #tangNav,#stage #nenBtn#nenBtn{top:120px}#stage #nenBtn#nenBtn{min-height:44px}}@media(min-width:701px) and (max-width:1359px){#stage #toaNut i{display:none}#stage #toaNut button{padding:0 7px}}
.tq .anh{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:12px}.tq .anh figure{margin:0}.tq .anh img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;border-radius:12px}.tq .anh figcaption{font-size:13.5px;color:var(--mut);margin-top:5px}
</style>''',1)
hang=[]
for t in ('C1','C2','C3','S1','S2','S3'):
    for f in ('25','26','27'): hang.append(f'<tr><td>{t}-{f}</td><td>'+' · '.join(f"{x['c']}: {x['l']} {v(x['tim'])} / {v(x['tt'])} m²" for x in sorted(CAN[t][f],key=lambda x:x['c']))+'</td></tr>')
def dai(t):
    d={}
    for q in CAN:
        if q[0]==t:
            for u in CAN[q].values():
                for x in (u['can'] if isinstance(u,dict) else u): d.setdefault(x['l'],[]).append(float(x['tt']))
    return d
TT=['Studio','1PN','1PN+','1PN+1','2PN','2PN+','2PN+1','3PN','Duplex','Penthouse'];A,B=dai('C'),dai('S')
kh=lambda q:f"{v(f'{min(q):.1f}')} – {v(f'{max(q):.1f}')} m²" if q else '–'
dt=''.join(f'<tr><td>{l}</td><td>{kh(A.get(l))}</td><td>{kh(B.get(l))}</td></tr>' for l in TT)
tt={t:{f:', '.join(f"{sum(x['l']==l for x in CAN[t][f])} {l}" for l in TT if any(x['l']==l for x in CAN[t][f])) for f in ('25','26','27')} for t in CAN}
so={t:{f:len(CAN[t][f]) for f in ('25','26','27')} for t in CAN}
than='''<body class="bc bc-a">
<div class="bc-san" id="stage" aria-label="Sa bàn 3D Masteri Trinity Square trong Vinhomes Ocean Park 2">
<header class="top">
 <div class="brand"><b>MASTERI TRINITY SQUARE</b><span>Vinhomes Ocean Park 2 · 9 tòa 27 tầng · hàng chuyển nhượng</span></div>
</header>
</div>
'''+s[s.index('<nav class="bc-thanh"'):s.index('</nav>',s.index('<nav class="bc-thanh"'))+6]+'''
<div class="bc-tt">
<!-- TT-DA --><!-- /TT-DA -->
<div class="tq">
<section class="mk" id="quy-can">
 <h2>Quỹ căn chuyển nhượng Masteri Trinity Square</h2>
 <div class="cho"><p><b>Chủ đầu tư đã bán hết, căn đang giao dịch là hàng chuyển nhượng.</b> Danh sách căn chủ nhà gửi bán đang được cập nhật. Có căn nào thì mã căn và giá hiện ngay trên sa bàn. Trang không điền giá đoán.</p>
 <p>Anh chị cần mua căn cụ thể thì chọn căn trên sa bàn rồi nhắn Zalo. Chủ căn muốn bán, cho thuê thì <a href="/gui-ban-cho-thue/">gửi thông tin căn tại đây</a>.</p></div>
</section>
<section class="mk xam" id="mat-bang">
 <h2>Mặt bằng, diện tích căn hộ</h2>
 <p class="dan">Diện tích thông thủy theo mặt bằng tầng của chủ đầu tư, 6 tòa Central Square và Southern Square. Căn Duplex ghi diện tích tầng dưới.</p>
 <div class="cuon"><table class="mb"><tr><th>Loại căn</th><th>Central Square (C1, C2, C3)</th><th>Southern Square (S1, S2, S3)</th></tr>'''+dt+'''</table></div>
 <h3 style="margin-top:16px">Tầng 25, 26, 27</h3>
 <p>Ba tầng trên cùng có Duplex và Penthouse, số căn đánh lại từ 01 nên khác tầng dưới. Diện tích ghi theo thứ tự tim tường / thông thủy.</p>
 <div class="cuon"><table class="mb"><tr><th>Tòa, tầng</th><th>Mã căn, loại, diện tích</th></tr>'''+'\n'.join(hang)+'''</table></div>
 <p class="nhoc" style="margin-top:10px">Tầng 3 (C1, C3, S1, S2) hoặc tầng 4 (C2, S3) đến tầng 24 cùng một mặt bằng: chọn tòa, chọn tầng ở cột bên trái sa bàn để xem từng căn. Northern Square (N1, N2, N3) chưa có mặt bằng tầng nên sa bàn chỉ dựng khối tòa.</p>
</section>
<section class="mk" id="phan-khu">
 <h2>Ba phân khu</h2>
 <div class="the3">
  <div><h3>Southern Square</h3><p>Tòa S1, S2, S3. Bể bơi 50 m, sân quần vợt, làn tập golf, khu vui chơi đại dương.</p></div>
  <div><h3>Central Square</h3><p>Tòa C1, C2, C3. Bể bơi 50 m, sân thể thao đa năng, vườn nghệ thuật, bãi cỏ thư giãn.</p></div>
  <div><h3>Northern Square</h3><p>Tòa N1, N2, N3. Bể bơi, sân thể thao, khu vui chơi trẻ em giữa ba tòa.</p></div>
 </div>
</section>
<section class="mk xam" id="tien-ich">
 <h2>Tiện ích</h2>
 <p class="dan">Theo mặt bằng tiện ích của chủ đầu tư. Dự án nằm cạnh công viên trung tâm Empire Park của Ocean Park 2.</p>
 <ul class="luoi">
  <li><b>Bể bơi</b>Bể người lớn 50 m, bể trẻ em, sân chơi nước, Jacuzzi, sàn tắm nắng</li>
  <li><b>Thể thao</b>Cầu lông, pickleball, sân đa năng, đường chạy bộ, yoga, thiền dưỡng sinh</li>
  <li><b>Gia đình</b>Khu vui chơi khám phá, chòi nghỉ gia đình, khu BBQ, picnic, công viên thú cưng</li>
  <li><b>Trong nhà</b>Gym và yoga, thư viện, Business Lounge, phòng đa chức năng, khu trẻ em</li>
 </ul>
</section>
<section class="mk" id="hinh-anh">
 <h2>Hình ảnh</h2>
 <div class="anh">
  <figure><img src="pc/toan-canh.webp" loading="lazy" alt="Phối cảnh 9 tòa Masteri Trinity Square nhìn từ Empire Park"><figcaption>Toàn cảnh 9 tòa</figcaption></figure>
  <figure><img src="pc/be-boi.webp" loading="lazy" alt="Phối cảnh tòa căn hộ Southern Square bên bể bơi"><figcaption>Tòa căn hộ nhìn từ bể bơi</figcaption></figure>
  <figure><img src="pc/be-boi-50m.webp" loading="lazy" alt="Phối cảnh bể bơi 50 m Masteri Trinity Square"><figcaption>Bể bơi 50 m, cạnh công viên</figcaption></figure>
  <figure><img src="pc/san-the-thao.webp" loading="lazy" alt="Phối cảnh sân pickleball, sân quần vợt nội khu"><figcaption>Sân thể thao nội khu</figcaption></figure>
 </div>
 <p class="nhoc" style="margin-top:10px">Phối cảnh của Masterise Homes, mang tính minh họa.</p>
</section>
</div>
</div>
<script type="module">
import { moTrang } from '/assets/trang-cc.js?v=44';
// hinh-3d.json, thong-so.json: python3 tools/mts_hinh_3d.py (mặt bằng tầng, tổng mặt bằng chủ đầu tư). Có căn chuyển nhượng thì ghi quy-hang.json: available / check / sold theo mã C1-05-08A.
const TS = await fetch('thong-so.json?v=1').then(r => r.json()), stage = document.getElementById('stage');
const TOM = '''+json.dumps({t:{f:f'{so[t][f]} căn: {tt[t][f]}' for f in tt[t]} for t in tt},ensure_ascii=False)+''';
if (!stage.clientWidth) await new Promise(ok => { const o = new ResizeObserver(() => { if (stage.clientWidth) { o.disconnect(); ok() } }); o.observe(stage) });
const p2 = f => String(f).padStart(2, '0'), v = x => x.replace('.', ',');
let NEN = null;
if (window.LocCan) { const t0 = LocCan.tao; LocCan.tao = o => t0({ ...o, hang: [10, 70, 114] }) }   // hàng đặt thanh lọc: cùng hàng thanh tòa
const P3 = window.MTS3D = await moTrang({ hinh: 'hinh-3d.json?v=1', quy: 'quy-hang.json', dau: 'C1', goc: [.98, .72, -.42],
 TEN: Object.fromEntries(['C1', 'C2', 'C3', 'S1', 'S2', 'S3', 'N1', 'N2', 'N3'].map(k => [k, 'Tòa ' + k])),
 them: c => import('/du-an/vinhomes-ocean-park-2/quanh/nen-cc.js?v=11').then(m => m.nenVin2({ ...c, chinh: 'Masteri Trinity Square' })).then(n => (NEN = n)),
 canh: { url: '/du-an/vinhomes-ocean-park-2/quanh/toan-khu-3d.json?v=5', bo: 'Masteri Trinity Square', goc: '/du-an/', khu: 'Cả khu Vin 2, Vin 3', the: true }, xa: 3, coChu: 1.3, vt: [[15, 5, -4.5, 5], [16, 3, -3, 4], [18, 3, -.5, 2]],
 ten3d: 'Sa bàn 3D Masteri Trinity Square: 9 tòa S1, S2, S3, C1, C2, C3, N1, N2, N3 trong Vinhomes Ocean Park 2',
 ghiChu: 'Hướng căn tính theo vị trí tòa trên bản đồ; vị trí lệch vài mét, chiều cao tầng minh họa. Ảnh vệ tinh © Esri.',
 ghiDs: 'Loại căn, diện tích tim tường / thông thủy:',
 can: (t, f, u) => { const x = TS[t].dien_hinh.can.find(q => q.c === u.c); return { ma: `${t}-${p2(f)}-${u.c}`, l: x.l, loai: x.l, sd: v(x.tt), xd: v(x.tim), dt: +x.tt, dsc: `${v(x.tim)} / ${v(x.tt)} m²`, huong: u.h,
   dl: [['DT thông thủy', v(x.tt) + ' m²'], ['DT tim tường', v(x.tim) + ' m²'], ['Hướng mặt ngoài', u.h]] } },
 mb: (t, f, n) => ({ anh: `mb/${t}.webp?v=1`, ap: `tầng ${n.t[0]} – 24` }),
 khac: (t, f) => t[0] === 'N' ? 'Northern Square chưa có mặt bằng tầng.' : TOM[t][f] ? `Tòa ${t}, tầng ${f} có ${TOM[t][f]}. Mã, diện tích từng căn ở mục Mặt bằng phía dưới.` : 'Tầng này không có căn hộ trên mặt bằng chủ đầu tư.' });
stage.insertAdjacentHTML('beforeend', '<button type="button" id="nenBtn">Xem ảnh vệ tinh</button>');
document.querySelectorAll('#toaNut button').forEach(b => { if (/^Tòa /.test(b.textContent)) b.innerHTML = '<i>Tòa </i>' + b.textContent.slice(4); else if (b.dataset.t === '*') b.innerHTML = 'Cả khu<i> Vin 2, Vin 3</i>' }); dispatchEvent(new Event('resize'));
document.getElementById('nenBtn').onclick = e => { if (!NEN) return; NEN.doi(!NEN.bat()); e.target.textContent = NEN.bat() ? 'Xem ảnh vệ tinh' : 'Xem mặt bằng khu' };
</script>
'''
cuoi=s[s.index('<script src="/assets/tim-thong-minh.js'):];cuoi=re.sub(r'<!-- SEO -->.*?<!-- /SEO -->','',cuoi,flags=re.S)
cuoi=cuoi.replace('<script src="/assets/toan-man-hinh.js','<script src="/assets/nut-tien-ich.js?v='+NTI+'" defer></script>\n<script src="/assets/toan-man-hinh.js') if (NTI:=os.environ.get('NTI')) else cuoi
open(D+'index.html','w',encoding='utf-8').write(dau+than+cuoi)
