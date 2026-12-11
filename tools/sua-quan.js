// node sua.js <script-file>  : nạp data.js, chạy hàm sửa trên window.AT_QUAN, ghi lại
const fs=require('fs');const P=require('path').join(__dirname,'..','am-thuc','data.js');
let src=fs.readFileSync(P,'utf8'); global.window={}; eval(src); const Q=window.AT_QUAN;
require(require('path').resolve(process.argv[2]))(Q);
const fmt=x=>'    '+JSON.stringify(x).replace(/"([a-z]+)":/g,'$1:').replace(/^\{/,'{ ').replace(/\}$/,' }');
const out='window.AT_QUAN = {\n'+Object.keys(Q).map(k=>"  '"+k+"': [\n"+Q[k].map(fmt).join(',\n')+'\n  ]').join(',\n')+'\n};';
src=src.replace(/window\.AT_QUAN = \{[\s\S]*?\n\};/, ()=>out); fs.writeFileSync(P,src);
