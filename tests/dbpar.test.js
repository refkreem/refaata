const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext()).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const r=await pg.evaluate(async()=>{window.toast=()=>{};let commits=0,maxC=0,cur=0,ops=0;
 S.db={batch(){const o=[];return{delete(){o.push(1)},set(){o.push(1)},async commit(){commits++;cur++;maxC=Math.max(maxC,cur);ops+=o.length;await new Promise(r=>setTimeout(r,200));cur--}}},collection(){return{doc(id){return{id}}}}};
 const ids=[];for(let i=0;i<3200;i++)ids.push('i'+i);
 let t=performance.now();const a=await dbDelMany('txs',ids);const d=performance.now()-t;
 const arr=ids.map(id=>({id}));commits=0;t=performance.now();const s=await dbSetMany('txs',arr);const d2=performance.now()-t;
 // فشل أحد الدفعات يُرجع false
 let n=0;S.db.batch=()=>({delete(){},set(){},async commit(){if(++n===2)throw {code:'unavailable'};}});window.modal=()=>{};
 const f=await dbDelMany('txs',ids);
 return{a,d,s,d2,commits,maxC,ops,f}});
T('الحذف ينجح',r.a===true&&r.s===true,r);T('7 دفعات بأحجام 500 وتعمل بالتوازي',r.maxC>1&&r.commits===7,r);
T('الزمن أقل بكثير من التتابع (7×200ms)',r.d<1000&&r.d2<1000,r);T('فشل دفعة يُرجع false',r.f===false,r);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
