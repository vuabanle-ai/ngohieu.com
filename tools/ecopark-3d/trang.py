"""Sinh index.html cho một khu chung cư Ecopark (sa bàn 3D dùng vung-3d.js), lấy khung trang Haven Park làm mẫu."""
import json,re,html,sys
R='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/'
def so(v): return '' if v is None else str(v).replace('.',',')
def sinh(P,H):
    import hashlib;P=dict(P,v=hashlib.md5(json.dumps(H,sort_keys=True).encode()).hexdigest()[:8])
    tpl=open(R+'haven-park/index.html').read()
    head=tpl[:tpl.index('<body')]
    head=re.sub(r'<title>.*?</title>',f'<title>{html.escape(P["title"])}</title>',head)
    head=re.sub(r'<meta name="description" content="[^"]*">',f'<meta name="description" content="{html.escape(P["desc"])}">',head)
    head=re.sub(r'<!-- SEO -->.*?<!-- /SEO -->','<!-- SEO --><!-- /SEO -->',head,flags=re.S)
    V=H['vung']
    # bảng căn theo nhóm tầng
    rows=[]
    for t,T in H['toa'].items():
        tg=V['toa'][t]['tang']
        for nh in T['nhom']:
            if any(u.get('f0') for u in nh['o']): continue
            ts=[tg[i-1] for i in nh['t']]
            for u in sorted(nh['o'],key=lambda u:(re.sub(r'\D','',u['c']).zfill(3),u['c'])):
                tr=u.get('tren')
                dt=so(u['d']) if u.get('d') else f"{so(u['tt'])} / {so(u['th'])}"+(f" + tầng trên {so(tr['tt'])} / {so(tr['th'])}" if tr else '')
                rows.append(f"<tr><td><b>{t}</b></td><td>{html.escape(nh['ap'])}</td><td><a href=\"#{t}-{(ts[0] if not re.fullmatch(r'\d',ts[0]) else '0'+ts[0])}-{u['c']}\">{u['c']}</a></td><td>{html.escape(u['l'] or '')}</td><td>{dt}{(' · sân vườn '+so(u['sv'])) if u.get('sv') else ''}</td><td>{html.escape(u['h'].replace('-',' – '))}</td><td>{html.escape(u['v'])}</td></tr>")
    body=f'''<body class="bc bc-a">
<!-- SEO --><!-- /SEO -->
<div class="bc-san" id="stage" aria-label="Sa bàn 3D {html.escape(P['ten'])} trên ảnh vệ tinh">
<header class="top">
 <div class="brand"><b>{html.escape(P['brand'])}</b><span>{html.escape(P['sub'])}</span></div>
</header>
</div>
<nav class="bc-thanh" id="bcThanh" aria-label="Thông tin dự án"><button type="button" id="bcNut"><span>Thông tin dự án</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="bc-muc" id="bcMuc"></div></nav>
<div class="bc-tt">
<section class="bc-da" id="thong-tin-da"><h2>Thông tin dự án {html.escape(P['ngan'])}</h2><dl class="kvd">
{''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in P['tt'])}
</dl><p class="nhoc">{P['nguon']}</p></section>
<div class="tq">
<section class="mk" id="quy-can">
 <h2>Quỹ căn {html.escape(P['ngan'])}</h2>
 <div class="cho"><p>{P['quy']}</p>
 <p>Anh chị cần tìm căn theo tòa, tầng, loại căn, hướng hay tầm view thì dùng thanh <b>Lọc căn</b> trên sa bàn hoặc <a href="https://zalo.me/0914669669" rel="nofollow">nhắn Zalo</a>. Chủ căn muốn bán, cho thuê thì <a href="/gui-ban-cho-thue/">gửi thông tin căn tại đây</a>.</p></div>
</section>
<section class="mk xam" id="mat-bang">
 <h2>Danh sách căn theo mặt bằng chủ đầu tư</h2>
 <p class="dan">Mã căn, loại căn, diện tích chép đúng số in trên mặt bằng chủ đầu tư: số đầu là diện tích tim tường, số sau là diện tích thông thủy (m²). Hướng là hướng mặt ngoài của căn, tầm view ước tính theo bản đồ quanh tòa (khoảng cách tính từ giữa căn). Bấm mã căn để mở trên sa bàn.</p>
 <div class="cuon"><table class="bg" id="bangCan"><thead><tr><th>Tòa</th><th>Tầng áp dụng</th><th>Căn</th><th>Loại</th><th>DT (m²)</th><th>Hướng</th><th>Tầm view</th></tr></thead><tbody>
{chr(10).join(rows)}
</tbody></table></div>
 <p class="nhoc" style="margin-top:10px">{P['ghiMb']}</p>
</section>
<section class="mk" id="phap-ly">
 <h2>Về sa bàn này</h2>
 <p class="dan">{P['ve']} Xem toàn khu: <a href="/du-an/Ecopark-Hung-Yen/">sa bàn Ecopark Hưng Yên</a>{P.get('lien','')}.</p>
</section>
</div>
</div>
<script type="module">
import {{ moVung }} from '/du-an/Ecopark-Hung-Yen/vung-3d.js?v=24';
await moVung({{ hinh: 'hinh-3d.json?v={P.get("v",1)}', thuMuc: 'mb/', dau: '{P['dau']}', ten3d: 'Sa bàn 3D {html.escape(P['ten'])} trên ảnh vệ tinh', TEN: {json.dumps(P['TEN'],ensure_ascii=False)}, goc: {json.dumps(P['goc'])} }});
</script>
<script src="/assets/tim-thong-minh.js?v=2"></script>
<script src="/assets/loc-can.js?v=10"></script>
<script src="/assets/nhan-ngoai.js?v=15"></script>
<script src="/assets/thong-tin.js?v=2"></script>
<script src="/assets/chong-copy.js?v=1"></script>
<script src="/assets/nut-trang-chu.js?v=2" defer></script>
<script type="module" src="/assets/dem-truy-cap.js?v=1"></script>
<script src="/assets/toan-man-hinh.js?v=2" defer></script>
<script src="/assets/bo-cuc.js?v=8"></script>
</body>
</html>
'''
    return head+body
