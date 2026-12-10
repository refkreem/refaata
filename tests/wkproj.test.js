const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.cfg.workers=[{name:'ع1'}];S.projects=[{id:'p1',name:'العميد',value:1e6,boq:[]},{id:'p2',name:'آخر',value:1e6,boq:[]}];
S.txs=[{id:'l1',type:'labor',project_id:'p2',date:'2026-12-03',to:'2026-12-03',rows:[{name:'ع1',days:5,rate:100,total:500,net:500,project_id:'p1'}],total:500,net:500,status:'approved'},
{id:'l2',type:'labor',project_id:null,date:'2026-12-10',to:'2026-12-10',rows:[{name:'ع2',days:6,rate:100,total:600,net:600}],total:600,net:600,status:'pending',imp_missing:['المشروع']}];
for(const t of S.txs)await dbSet('txs',t);perfClear();S.lf={labor:{project:'p1'}};go('labor')});
T('حساب العمال لمشروع العميد يقرأ الصف ذا مشروع الصف',await pg.evaluate(()=>document.querySelector('.sm13').textContent.includes('ع1')));
await pg.evaluate(()=>{go('wkproj')});await pg.waitForTimeout(200);T('تنبيه بلا مشروع',await pg.evaluate(()=>document.querySelector('#main').textContent.includes('بلا مشروع')));
await pg.evaluate(()=>{S.wpSel={l2:true};go('wkproj')});await pg.selectOption('#wp_pj','p1');await pg.click('[data-a=wpApply]');await pg.waitForTimeout(400);
const r=await pg.evaluate(()=>{const t=S.txs.find(x=>x.id==='l2');return[t.project_id,t.status,t.imp_missing]});T('الربط والاعتماد',r[0]==='p1'&&r[1]==='approved'&&!r[2],r);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
