const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
const r=await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';S.cfg.cashTuned=true;S.cfg.guard={min:0};window.toast=()=>{};S.accounts=[{id:'ac',name:'خزينة',type:'cash',open:0}];S.cfg.suppliers=['مورد','مورد '];
S.projects=[{id:'p1',name:'أ',value:100,boq:[]}];
S.txs=[{id:'a',type:'expense',project_id:'zz',amount:50,date:'2026-12-01',status:'approved',account_id:'ac',category:'x'},
{id:'b',type:'expense',project_id:'p1',amount:500,date:'2026-12-01',status:'approved',category:'x',desc:'د'},
{id:'c',type:'expense',project_id:'p1',amount:500,date:'2026-12-01',status:'approved',category:'x',desc:'د'}];
for(const t of S.txs)await dbSet('txs',t);go('health');return hlAll().map(x=>x.area+':'+x.sev)});
T('يكشف مشروعًا محذوفًا',r.includes('ربط:3'),r);T('بلا حساب: ملاحظة تحسين (القرار جاهز) لا خطأ',r.includes('خزائن:1')&&!r.includes('خزائن:2'),r);T('يكشف تكرارًا',r.includes('مكرر:1'),r);T('يكشف مورد مكرر',r.includes('موردون:2'),r);T('يكشف تجاوز العقد',r.includes('مشاريع:3'),r);T('يكشف رصيد سالب',r.includes('خزائن:3'),r);
T('الشاشة تعرض الصحيح',await pg.evaluate(()=>document.querySelector('#main').textContent.includes('الصحيح')));
await pg.evaluate(()=>ACT.healthDup(S.txs.find(t=>t.id==='c').id));await pg.waitForTimeout(300);T('حذف المكرر',await pg.evaluate(()=>!S.txs.some(t=>t.id==='c')));
await pg.evaluate(()=>ACT.hlMute('خزائن'));T('إخفاء نوع',await pg.evaluate(()=>!hlAll().filter(x=>!x.muted).some(x=>x.area==='خزائن')));
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
