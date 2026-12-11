import json,sys
o=json.load(open('tools/moi-quan.json'))
MSG="Chào quán ạ! Em là Hiếu, cư dân Ecopark. Em đang làm danh bạ ẩm thực miễn phí cho cư dân Ecopark và Vinhomes Ocean Park tại ngohieu.com/am-thuc, và quán mình đã có trong danh sách ạ. Em muốn xin phép quán cho dùng vài ảnh món ăn và không gian quán để trang giới thiệu đẹp hơn. Nếu quán đồng ý, quán gửi ảnh (kèm giờ mở cửa, món nổi bật, có ship không) qua form này giúp em nhé: https://ngohieu.com/am-thuc/dang-ky-quan/ . Hoàn toàn miễn phí ạ. Cảm ơn quán nhiều!"
OPEN="""const L=()=>[...document.querySelectorAll('div[role=textbox][aria-placeholder="Tin nhắn"]')];const cu=new Set(L().map(e=>e.getAttribute('aria-label')));let b;for(let i=0;i<20&&!b;i++){b=[...document.querySelectorAll('[role=main] [role=button]')].find(e=>e.getAttribute('aria-label')==='Nhắn tin'||e.innerText.trim()==='Nhắn tin');if(!b)await new Promise(r=>setTimeout(r,300))}if(!b)throw new Error('NOBTN');b.click();let t,bd=0;for(let i=0;i<40&&!(t=L().find(e=>!cu.has(e.getAttribute('aria-label'))));i++){const s=[...document.querySelectorAll('[role=button]')].find(e=>e.innerText.trim()==='Bắt đầu'&&e.getBoundingClientRect().x>400);if(s&&bd<2){s.click();bd++}await new Promise(r=>setTimeout(r,400))}if(!t)throw new Error('NOBOX');if(t.innerText.trim())throw new Error('BOXNOTEMPTY');t.setAttribute('data-moi','1');t.focus();t.getAttribute('aria-label')"""
VER="""const t=document.querySelector('[data-moi="1"]');if(!t||!/dang-ky-quan/.test(t.innerText))throw new Error('TEXT MISSING');t.getAttribute('aria-label')+' len '+t.innerText.length"""
CHECK="""await new Promise(r=>setTimeout(r,2500));const t=document.querySelector('[data-moi="1"]');const r=(t&&!t.innerText.trim()?'DA GUI ':'chua gui ')+(t&&t.getAttribute('aria-label'));t&&t.removeAttribute('data-moi');document.querySelectorAll('[aria-label="Đóng đoạn chat"]').forEach(e=>e.click());r"""
a,b=int(sys.argv[1]),int(sys.argv[2])
A=[]
for x in o[a:b]:
  A+=[{"name":"navigate","input":{"url":x['w']}},
      {"name":"javascript_tool","input":{"action":"javascript_exec","text":OPEN}},
      {"name":"computer","input":{"action":"type","text":MSG,"action_summary":"Types the invitation message to "+x['n']}},
      {"name":"javascript_tool","input":{"action":"javascript_exec","text":VER}},
      {"name":"computer","input":{"action":"key","text":"Enter","action_summary":"Sends the invitation message to "+x['n']}},
      {"name":"javascript_tool","input":{"action":"javascript_exec","text":CHECK}}]
print(json.dumps(A,ensure_ascii=False))
