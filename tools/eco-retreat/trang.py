# Dựng du-an/Eco-Retreat-Long-An/index.html (phần ngoài khối SEO) từ du-lieu.json. Chạy: python3 tools/eco-retreat/trang.py rồi python3 tools/seo.py
import json
D='du-an/Eco-Retreat-Long-An/'
C=json.load(open(D+'du-lieu.json'))['can']; rf=[c for c in C if c['k']=='rf']; hre=[c for c in C if c['k'] in('xuan','ha','thu')]; rp_=[c for c in C if c['k']=='rp']; ri_=[c for c in C if c['k']=='ri']; rm_=[c for c in C if c['k']=='rm']; assert len(C)>=3312
NC=f'{len(C):,}'.replace(',','.')
T=f'Eco Retreat Long An: sa bàn 3D toàn dự án, {NC} căn có mã'
M=f'Sa bàn 3D Eco Retreat Bến Lức: 10 phân khu, mã, diện tích {NC} căn Rừng Hồng, Rừng Phượng, Rừng Mai, Retreat Forest, Retreat Island, Home Retreat.'
assert len(T)<=65 and len(M)<=160,(len(T),len(M))
so=lambda s:float(s.replace(',','.')); vn=lambda v:('%.1f'%v).replace('.',',')
src=open('du-an/Noble-Palace-Long-Bien/index.html').read()
ga=src[src.index('<!-- GA4 -->'):src.index('<!-- /GA4 -->')+len('<!-- /GA4 -->')]
svg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
def tb(head,rows): return '<div class="scroll"><table><thead><tr>'+''.join(f'<th{" class=n" if i else ""}>{h}</th>' for i,h in enumerate(head))+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td{" class=n" if i else ""}>{c}</td>' for i,c in enumerate(r))+'</tr>' for r in rows)+'</tbody></table></div>'
sp=tb(['Rừng Hồng','Số căn','Kích thước','Đất','Tổng DT sàn'],[
 ['Nhà phố vườn','52','6 × 13,5 m; 6 × 14,5 m','81 – 134,5 m²','190,6 – 214 m²'],['Biệt thự phố','48','9 × 13,5 m','122,4 – 165,6 m²','222,1 – 238,3 m²'],
 ['Nhà phố trung tâm','151','7,2 × 18 m; 7,2 × 20 m','129,6 – 207,5 m²','284,9 – 331 m²'],['Nhà phố đại lộ','34','7,2 × 20 m; 11,2 × 20 m','144 – 223,5 m²','280,1 – 335,2 m²'],
 ['Biệt thự quảng trường song lập','14','9,5 × 20 m','190 – 197 m²','310,4 m²'],['Biệt thự quảng trường đơn lập','5','12 × 20 m; 15,5 × 20 m','248,9 – 320,6 m²','312,3 – 403,9 m²']])
TEN={'vrs':'Villa rừng song lập','vrd':'Villa rừng đơn lập','vds':'Villa rừng đặc biệt song lập','vdd':'Villa rừng đặc biệt đơn lập','rq':'Dinh thự rừng đặc biệt rẻ quạt','dls':'Villa đại lộ song lập','dld':'Villa đại lộ đơn lập'}
rows=[]
for k,t in TEN.items():
    ds=[so(c['d']) for c in rf if c['l']==k]; rows.append([t,str(len(ds)),f'{vn(min(ds))} – {vn(max(ds))} m²'])
rows.append(['<b>Cả Retreat Forest</b>',f'<b>{len(rf)}</b>',''])
sprf=tb(['Retreat Forest','Số căn','Diện tích đất'],rows)
# Home Retreat: mã, diện tích đọc từ mặt bằng chủ đầu tư (tools/eco-retreat/lo_tu_chu.py), gom theo đường
import re,collections
nh=collections.OrderedDict()
for c in sorted(hre,key=lambda c:(['xuan','ha','thu'].index(c['k']),c['r']!='Đại lộ Vịnh Đảo',not c['r'].startswith('Đại lộ'),int(re.sub(r'\D','',c['r']) or 0))): nh.setdefault(({'xuan':'Mùa Xuân','ha':'Mùa Hạ','thu':'Mùa Thu'}[c['k']],c['r']),[]).append(so(c['d']))
rows=[]
for kk in('Mùa Xuân','Mùa Hạ','Mùa Thu'):
    ds=[(r,v) for (k2,r),v in nh.items() if k2==kk]; tat=[x for _,v in ds for x in v]
    rows.append([f'<b>{kk}</b>',f'<b>{len(tat)}</b>',f'{vn(min(tat))} – {vn(max(tat))} m²'])
    rows+=[[r,str(len(v)),f'{vn(min(v))} – {vn(max(v))} m²'] for r,v in ds]
rows.append(['<b>Cả Home Retreat</b>',f'<b>{len(hre)}</b>',''])
sphr=tb(['Home Retreat','Số căn','Diện tích đất'],rows)
TRP={'pdl':'Nhà phố đại lộ 7,2 × 20 m','pd6':'Nhà phố đại lộ 6 × 30 m','pvu':'Nhà phố vườn','pbd':'Biệt thự đơn lập','pbs':'Biệt thự song lập'}
rows=[]
for k,tn in TRP.items():
    ds=[c for c in rp_ if c['l']==k]; v=[so(c['d']) for c in ds]; rows.append([tn,str(len(ds)),str(sum(1 for c in ds if c.get('x'))),f'{vn(min(v))} – {vn(max(v))} m²'])
rows.append(['<b>Cả Rừng Phượng</b>',f'<b>{len(rp_)}</b>','',''])
sprp=tb(['Rừng Phượng','Số căn','Góc, xẻ khe','Diện tích đất'],rows)
nh=collections.OrderedDict()
for c in sorted(ri_,key=lambda c:(not c['r'].startswith('Đại lộ'),c['r']!='Đường Retreat Island',int(re.sub(r'\D','',c['r']) or 0),c['r'])): nh.setdefault(c['r'],[]).append(so(c['d']))
rows=[[r,str(len(v)),f'{vn(min(v))} – {vn(max(v))} m²'] for r,v in nh.items()]+[['<b>Cả Retreat Island</b>',f'<b>{len(ri_)}</b>','']]
spri=tb(['Retreat Island','Số căn','Diện tích đất'],rows)
TRM={'msh':'Shophouse','mth':'Townhouse','msd':'Shop Villa đơn lập','mss':'Shop Villa song lập','mpd':'Park Villa đơn lập','mps':'Park Villa song lập'}
rows=[]
for k,tn in TRM.items():
    ds=[c for c in rm_ if c['l']==k]; v=[so(c['d']) for c in ds]; rows.append([tn,str(len(ds)),str(sum(1 for c in ds if c.get('x'))) if k in('msh','mth') else '',f'{vn(min(v))} – {vn(max(v))} m²'])
rows.append(['<b>Cả Rừng Mai</b>',f'<b>{len(rm_)}</b>','',''])
sprm=tb(['Rừng Mai','Số căn','Góc, xẻ khe','Diện tích đất'],rows)
rh=tb(['Rừng Hồng, thanh toán theo tiến độ','Tỷ lệ'],[['Thỏa thuận đặt cọc','200 triệu đồng'],['Ký hợp đồng mua bán (trong 7 ngày)','10%, gồm tiền đã cọc'],['20/03, 20/06, 20/09, 20/12/2027 và 20/03/2028','mỗi đợt 10%'],['20/06/2028 và 20/09/2028','mỗi đợt 5%'],['Bàn giao, dự kiến 12/2028','25% + phí bảo trì + VAT của 5%'],['Nhận giấy chứng nhận','5%']])
hr=tb(['Home Retreat, Sky Retreat thấp tầng','Tỷ lệ'],[['Ký hợp đồng mua bán, tháng 12/2026','25%'],['20/02/2027','5%'],['20/04, 20/06, 20/08, 20/10/2027','mỗi đợt 10%'],['Bàn giao, dự kiến 12/2027','25% + phí bảo trì + VAT của 5%'],['Nhận giấy chứng nhận','5%']])
pk=[('rh','rung-hong-va-ho-thien-nga','Rừng Hồng','304 căn nhà phố, biệt thự quanh ba quảng trường. Đã có mã từng căn.'),('rf','retreat-forest-ven-ho','Retreat Forest',f'{len(rf)} căn villa rừng, villa đại lộ, dinh thự rẻ quạt bên hồ Thiên Nga. Đã có mã từng căn.'),
 ('fo','pho-di-bo-forest-onsen','Forest Onsen','4 tòa tháp F1, F2, R1, R2, tổng 662 căn hộ.'),('rp','rung-phuong-toan-canh','Rừng Phượng','325 căn nhà phố, biệt thự, có trường Edison cạnh sông. Đã có mã từng căn.'),
 ('ri','mb-retreat-island','Retreat Island','483 căn villa, dinh thự trên khu đảo giữa dự án. Đã có mã từng căn.'),('rm','mb-rung-mai','Rừng Mai','285 căn shophouse, shop villa, townhouse, park villa dọc Đại lộ Công Viên. Đã có mã từng căn.'),
 ('thu','mb-home-retreat','Home Retreat','Ba khu Mùa Xuân, Mùa Hạ, Mùa Thu, '+f'{len(hre):,}'.replace(',','.')+' căn đã có mã. Bàn giao dự kiến 12/2027.'),('sky','toan-du-an','Sky Retreat','2 tòa căn hộ 41 tầng và khu thấp tầng phía tây nam.')]
cu=open(D+'index.html').read(); seo=cu[cu.index('<!-- SEO -->'):cu.index('<!-- /SEO -->')+13] if '<!-- /SEO -->' in cu else '<!-- SEO --><!-- /SEO -->'
H=f'''<!DOCTYPE html>
<html class="bc-html" lang="vi">
<head>
{ga}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{T}</title>
<meta name="description" content="{M}">
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<link rel="stylesheet" href="sa-ban.css?v=3">
<link rel="stylesheet" href="/assets/bo-cuc.css?v=8"><link rel="stylesheet" href="/assets/gon-dt.css?v=2">
<script src="/assets/sang-can.js?v=1" defer></script>
{seo}
<script src="/assets/nhay.js?v=1"></script>
</head>
<body class="bc bc-c">
<header class="top"><h1 class="brand">ECO RETREAT<br>LONG AN</h1>
<nav aria-label="Các phần trên trang"><a href="#sa-ban">Sa bàn</a><a href="#tong-quan">Tổng quan</a><a href="#phan-khu">Phân khu</a><a href="#san-pham">Sản phẩm</a><a href="#hinh-anh">Hình ảnh</a><a href="#csbh">CSBH</a><a href="#hoi-dap">Hỏi đáp</a></nav>
<form id="f"><input id="q" placeholder="Mã căn, ví dụ TN-52" aria-label="Tìm mã căn" autocomplete="off"><button>Tìm</button></form></header>
<main>
<section class="sb" id="sa-ban" aria-label="Sa bàn toàn dự án Eco Retreat">
<div id="khung"><div id="g3" aria-label="Sa bàn 3D trên ảnh vệ tinh"></div>
<div id="chips" role="group" aria-label="Phân khu"></div>
<div id="dong" role="group" aria-label="Dòng sản phẩm" hidden></div>
<div id="ct"><div class="nh"><button type="button" id="bTc">Toàn cảnh</button><button type="button" id="b3" class="on" aria-pressed="true">3D vệ tinh</button><button type="button" id="b2" aria-pressed="false">Mặt bằng</button></div><div class="nh"><button type="button" id="bTh">Ẩn tháp</button><button type="button" id="bDu">Cả dự án</button></div></div>
<div id="tc" hidden><div id="tcK"><div id="tcA"><img alt=""></div></div><div id="tcT" hidden aria-live="polite"></div><button type="button" id="tcX">Vào sa bàn 3D</button><div id="tcD" role="group" aria-label="Chọn cảnh"></div></div></div>
<nav class="bc-thanh" id="bcThanh" data-hd="1" aria-label="Thông tin dự án"><button type="button" id="bcNut"><span>Thông tin dự án</span>{svg}</button><div class="bc-muc" id="bcMuc"></div></nav>
<div id="panel" class="bc-tt"><div id="card" aria-live="polite"></div></div></section>

<section class="sec" id="tong-quan"><h2>Tổng quan Eco Retreat</h2>
<div class="so"><div><b>220 ha</b><span>quy mô toàn dự án</span></div><div><b>12 ha</b><span>hồ Thiên Nga</span></div><div><b>10 phân khu</b><span>trên sa bàn</span></div><div><b>{NC} căn</b><span>đã có mã, diện tích từng căn</span></div></div>
<div class="hai"><table><tbody>
<tr><th scope="row">Tên dự án</th><td>Eco Retreat (Eco Retreat Long An, Ecopark Long An)</td></tr>
<tr><th scope="row">Chủ đầu tư</th><td>Công ty TNHH Đầu tư và Phát triển DB, thuộc nhà sáng lập Ecopark</td></tr>
<tr><th scope="row">Vị trí</th><td>Đường Nguyễn Hữu Trí, xã Bến Lức, tỉnh Tây Ninh (trước là xã Thanh Phú, huyện Bến Lức, Long An)</td></tr>
<tr><th scope="row">Quy mô</th><td>220 ha</td></tr>
<tr><th scope="row">Phân khu</th><td>Home Retreat (Mùa Xuân, Mùa Hạ, Mùa Thu), Sky Retreat, Retreat Island, Retreat Forest, Rừng Mai, Forest Onsen, Rừng Phượng, Rừng Hồng</td></tr>
<tr><th scope="row">Sản phẩm</th><td>Nhà phố, shophouse, biệt thự, villa, dinh thự, căn hộ</td></tr>
<tr><th scope="row">Pháp lý</th><td>Các đợt tháng 12/2026 ký hợp đồng mua bán với chủ đầu tư. Nên xem văn bản đủ điều kiện bán của đúng phân khu trước khi đặt cọc.</td></tr>
</tbody></table>
<div><h3>Tiện ích chính</h3><ul style="margin:0 0 10px;padding-left:19px"><li>Hồ Thiên Nga 12 ha, cầu gỗ và công viên ven hồ.</li><li>Forest Clubhouse 4.026 m², Tropical Clubhouse, Island Clubhouse, Zen Clubhouse.</li><li>Trường Edison, trường mầm non, phòng khám.</li></ul><h3>Riêng Rừng Hồng</h3><ul style="margin:0;padding-left:19px"><li>Quảng trường Lễ Hội 16.700 m², Sự Kiện 8.500 m², Sáng Tạo 3.500 m².</li><li>Hầm để xe 14.400 m², trường mầm non Hoa Hồng 4.300 m², phòng khám gia đình 1.560 m².</li></ul></div></div></section>

<section class="sec x" id="phan-khu"><h2>Các phân khu</h2><div class="pk">{''.join(f'<article><img src="pc/{a}-nho.webp" alt="{t}, Eco Retreat" loading="lazy" width="720" height="405"><div><h3>{t}</h3><p>{m}</p><button type="button" data-khu="{k}">Xem trên sa bàn</button></div></article>' for k,a,t,m in pk)}</div>
<p class="mut" style="margin:12px 0 0">Sky Retreat và Forest Onsen mới có vị trí và thông tin trên sa bàn, chưa có mã từng căn.</p></section>

<section class="sec" id="san-pham"><h2>Sản phẩm đã có mã từng căn</h2><div class="cs3"><div>{sp}<p style="margin:10px 0 0">Nhà cao 3 tầng và tum. Bàn giao thô bên trong, hoàn thiện mặt ngoài: sơn tường, mái, cửa, lan can và thảm cỏ. Chủ đầu tư không làm tường ngăn phòng, trát tường trong nhà, bể nước và bể phốt.</p></div>
<div>{sprf}<p style="margin:10px 0 0">Retreat Forest gồm Rừng Thông và Rừng Bách, cùng các dãy villa trên Đại lộ Mùa Thu, Đại lộ Vịnh Đảo và đường Rừng Cọ. Đường nội khu rộng 13 m, các đại lộ rộng 30 m.</p></div>
<div>{sprp}<p style="margin:10px 0 0">Rừng Phượng nằm phía bắc Rừng Hồng, có trường Edison 22.000 m², trường mầm non 7.000 m². Mã căn, diện tích chép đúng mặt bằng chủ đầu tư bản 10/09/2026; dòng sản phẩm đọc theo màu lô trên mặt bằng. Đại lộ Quảng Trường rộng 40 m, đường Hồ Thiên Nga 5 rộng 30 m, đường Hoa Phượng và Quảng Trường 1, 2 rộng 13 m.</p></div>
<div>{sprm}<p style="margin:10px 0 0">Rừng Mai nằm phía nam hồ Thiên Nga, dọc Đại lộ Công Viên, có Zen Clubhouse 2.600 m². Mã căn, diện tích chép đúng mặt bằng chủ đầu tư; dòng sản phẩm đọc theo màu lô trên mặt bằng. Đại lộ Công Viên và Đại lộ Vịnh Đảo rộng 30 m, các đường Công Viên rộng 13 m.</p></div>
<div>{spri}<p style="margin:10px 0 0">Retreat Island là khu đảo giữa Đại lộ Mùa Hạ, Mùa Xuân và Vịnh Đảo. Mã căn, diện tích chép đúng mặt bằng chủ đầu tư; hình lô trên sa bàn dựng lại theo vị trí nhãn. Chú thích mặt bằng chia các dòng Shop Villas, dinh thự, biệt thự rẻ quạt, biệt thự đơn lập và song lập, kiểu Modern Country, Lux Country, Modern Zen. Đường Retreat Island rộng 20 m, các đường River 1 đến 16 rộng 13 m, các đại lộ rộng 30 m.</p></div>
<div>{sphr}<p style="margin:10px 0 0">Home Retreat gồm ba khu Mùa Xuân, Mùa Hạ, Mùa Thu. Mã căn và diện tích chép đúng mặt bằng tổng thể của chủ đầu tư; hình lô trên sa bàn dựng lại theo vị trí nhãn nên lệch 1 – 2 m. Chú thích mặt bằng chia các dòng: Shop Villas, Park Villas (đơn lập, song lập), Shophouse Đại lộ 7,5 × 18 – 20 m, Shophouse Mùa Hạ 6 × 30 m, Town Villas Mùa Xuân 6,5 × 20 m và 6,5 × 18 – 22 m, Town Villas Mùa Thu 7,5 × 16 – 18 m, Townhouse Mùa Xuân 6 × 15 – 23 m, Townhouse Mùa Hạ 6 × 20 – 22 m, Townhouse Mùa Thu 5 × 18 m.</p></div></div></section>

<section class="sec x" id="hinh-anh"><h2>Hình ảnh phối cảnh và thực tế</h2><div class="tab" id="tabA" role="group" aria-label="Nhóm ảnh"></div><div id="luoi"></div></section>

<section class="sec" id="csbh"><h2>Chính sách bán hàng tháng 12/2026</h2>
<div class="cs3"><div>{rh}</div><div>{hr}</div>
<div><h3>Rừng Hồng</h3><ul><li>Quà khi ký thỏa thuận đặt cọc trong tháng 12/2026: nhà phố vườn 50 triệu, biệt thự phố 100 triệu, nhà phố trung tâm 150 triệu, nhà phố đại lộ 200 triệu, biệt thự quảng trường 300 triệu.</li><li>Không vay, theo tiến độ: chiết khấu 2%.</li><li>Trả sớm 95%: chiết khấu 15%. Trả sớm 70%: chiết khấu 11%. Trả trong 15 ngày từ ngày ký hợp đồng, muộn nhất 15/01/2027.</li><li>Có vay: khách trả 10%, ngân hàng giải ngân 40% trong 30 ngày; khi bàn giao khách trả 15%, ngân hàng 30%; 5% khi nhận giấy chứng nhận.</li><li>Khách hàng thân thiết giảm 0,5%, chọn không bảo lãnh giảm 0,5%.</li></ul></div>
<div><h3>Home Retreat, từ 28/12/2026</h3><ul><li>Quà tặng: Town House 50 triệu; Town Villa, Shophouse 100 triệu; villa song lập 150 triệu; villa đơn lập 200 triệu. Tặng gói quản lý nhà 36 tháng.</li><li>Vay tới 70%, lãi suất 0% trong 24 tháng, muộn nhất 28/02/2029.</li><li>Theo tiến độ chuẩn: chiết khấu 2%. Trả sớm 95% trong 15 ngày, muộn nhất 31/01/2027: chiết khấu 10%.</li><li>Khách hàng thân thiết giảm 1%, chọn không bảo lãnh giảm 0,5%.</li></ul><h3>Sky Retreat thấp tầng, từ 28/12/2026</h3><p>Tiến độ và chiết khấu như Home Retreat, không có quà tiền mặt, tặng gói quản lý nhà 12 tháng.</p></div></div>
<p class="mut" style="margin:6px 0 10px">Mỗi căn chọn một phương án thanh toán. Chiết khấu tính trên giá chưa gồm VAT và phí bảo trì. Chính sách có thể đổi theo từng đợt, bản áp dụng là bản đính kèm hợp đồng. Retreat Forest và các phân khu khác hỏi chính sách đang áp dụng qua Zalo.</p>
<a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi giá và chính sách qua Zalo</a></section>

<section class="sec x" id="vi-tri"><h2>Vị trí</h2><p style="max-width:85ch">Eco Retreat nằm trên đường Nguyễn Hữu Trí, Bến Lức, phía tây nam TP. Hồ Chí Minh, giữa sông ở phía bắc và cao tốc TP. Hồ Chí Minh – Trung Lương ở phía nam. Hồ Thiên Nga nằm giữa dự án: Retreat Forest ở bờ tây bắc, Rừng Hồng và Forest Onsen ở bờ đông, Rừng Mai ở bờ nam.</p>
<p style="display:flex;gap:8px;flex-wrap:wrap;margin:0"><a class="nut r" href="https://maps.app.goo.gl/giRMjRPZXFd4p69w7" target="_blank" rel="noopener">Xem trên Google Maps</a><a class="nut" href="https://360.eco-retreat.com.vn/overview" target="_blank" rel="noopener">Tham quan 360° của chủ đầu tư</a></p></section>

<section class="sec" id="hoi-dap"><h2>Hỏi đáp nhanh</h2><div class="khu4">
<article><h3>Eco Retreat có những phân khu nào?</h3><p>Home Retreat (Mùa Xuân, Mùa Hạ, Mùa Thu), Sky Retreat, Retreat Island, Retreat Forest, Rừng Mai, Forest Onsen, Rừng Phượng và Rừng Hồng.</p></article>
<article><h3>Rừng Hồng có bao nhiêu căn?</h3><p>304 căn: 151 nhà phố trung tâm, 52 nhà phố vườn, 48 biệt thự phố, 34 nhà phố đại lộ và 19 biệt thự quảng trường. Dự kiến bàn giao tháng 12/2028.</p></article>
<article><h3>Retreat Forest có bao nhiêu căn?</h3><p>Mặt bằng Rừng Thông và Rừng Bách của chủ đầu tư có {len(rf)} lô, diện tích đất từ {vn(min(so(c['d']) for c in rf))} đến {vn(max(so(c['d']) for c in rf))} m².</p></article>
<article><h3>Đã có giá từng căn chưa?</h3><p>Chưa có bảng hàng từng căn. Sa bàn sẽ hiện giá và tình trạng khi có.</p></article></div></section>

<section class="sec x" id="danh-sach"><h2>Danh sách căn</h2><p class="mut" id="bangTin"></p><div id="bang"></div></section>
<section class="sec" style="padding-top:12px"><p class="mut" style="margin:0;max-width:85ch">Mã căn, diện tích đất chép từ mặt bằng Rừng Hồng và mặt bằng Rừng Thông, Rừng Bách của chủ đầu tư. Hướng căn Rừng Hồng xác định theo vị trí trên ảnh vệ tinh, cần đối chiếu hợp đồng; mặt bằng Retreat Forest không ghi hướng. Lô đặt lên ảnh vệ tinh Esri theo các tuyến đường đang thi công, lệch khoảng 5 – 13 m. Nền tổng thể là phối cảnh của chủ đầu tư, hồ và cảnh quan trên phối cảnh có thể lệch thực tế vài chục mét. Hình khối nhà, cây và số tầng các tòa tháp là minh họa.</p></section>
</main>
<div id="xem" hidden role="dialog" aria-label="Xem ảnh"><img alt=""><p></p><button type="button" id="xT" aria-label="Ảnh trước">‹</button><button type="button" id="xS" aria-label="Ảnh sau">›</button><button type="button" id="xDong" aria-label="Đóng">×</button></div>
<script src="/assets/tim-thong-minh.js?v=2"></script><script src="/assets/loc-can.js?v=10"></script>
<script type="module" src="sa-ban.js?v=9"></script>
<script src="/assets/chong-copy.js?v=1"></script>
<script src="/assets/nut-trang-chu.js?v=2" defer></script>
<script type="module" src="/assets/dem-truy-cap.js?v=1"></script>
<script src="/assets/toan-man-hinh.js?v=2" defer></script>
<script src="/assets/bo-cuc.js?v=9"></script>
<script src="/assets/gon-dt.js?v=2" defer></script></body>
</html>
'''
open(D+'index.html','w').write(H)
