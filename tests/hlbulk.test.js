const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(async()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[{id:'ac',name:'عهدة محمد',type:'cash',opening:0},{id:'ac2',name:'بنك',type:'bank',opening:0}];
 S.projects=[{id:'p1',name:'مشروع 1',value:1e6,boq:[]},{id:'p2',name:'مشروع 2',value:1e6,boq:[]}];S.txs=[];
 for(let i=0;i<30;i++)S.txs.push({id:'e'+i,type:'expense',project_id:i<20?'p1':'p2',amount:100+i,date:'2026-12-0'+(1+i%9),status:'approved',category:'مصروفات موقع',desc:'م'+i});
 for(const t of S.txs)await dbSet('txs',t);S.hlf='خزائن';go('health')});
await pg.waitForTimeout(300);
let r=await ev(()=>({n:hlAll().filter(x=>x.area==='خزائن').length,bar:!!document.getElementById('hb_a')}));
T('30 ملاحظة بلا حساب + شريط الإصلاح الجماعي',r.n===30&&r.bar,r);
// بدون اختيار حساب: لا يفعل شيئًا
await ev(()=>ACT.hlBulk('acc'));r=await ev(()=>S.txs.filter(t=>t.account_id).length);T('بلا اختيار الحساب لا يتغير شيء',r===0,r);
// مشروع 2 فقط ← حساب
await ev(()=>{$('hb_p').value='p2';$('hb_a').value='ac'});await ev(()=>ACT.hlBulk('acc'));await pg.waitForTimeout(200);
r=await ev(()=>({withAcc:S.txs.filter(t=>t.account_id==='ac').length,p2:S.txs.filter(t=>t.project_id==='p2'&&t.account_id==='ac').length,left:hlAll().filter(x=>x.area==='خزائن'&&x.act==='txEdit').length,bal:accStats(S.accounts[0]).bal}));
T('عُيّن حساب لمشروع 2 فقط (10 حركات)',r.withAcc===10&&r.p2===10&&r.left===20,r);T('رصيد الحساب نقص بقيمتها 1245',Math.round(r.bal)===-1245,r.bal);
// الباقي (مشروع 1) بلا خزينة: لا تتغير الأرصدة وتختفي الملاحظة
await ev(()=>{$('hb_p').value='';});await ev(()=>ACT.hlBulk('none'));await pg.waitForTimeout(200);
r=await ev(()=>({left:hlAll().filter(x=>x.area==='خزائن'&&x.act==='txEdit').length,bal:accStats(S.accounts[0]).bal,bank:accStats(S.accounts[1]).bal,flag:S.txs.filter(t=>t.no_acct).length,cost:projTotals('p1').cost}));
T('اختفت ملاحظات «بلا حساب» كلها',r.left===0,r);T('لا تغيّر أرصدة الحسابات',Math.round(r.bal)===-1245&&r.bank===0,r);T('20 حركة موسومة بلا خزينة',r.flag===20,r.flag);
T('تكلفة المشروع لم تتغير',Math.round(r.cost)===2190,r.cost);
// الحركات المقفلة لا تُمس
await ev(async()=>{S.cfg.closedTo='2026-12-02';S.txs.push({id:'z1',type:'expense',project_id:'p1',amount:77,date:'2026-12-01',status:'approved',category:'x'});await dbSet('txs',S.txs[S.txs.length-1]);S.hlf='خزائن';render()});
await ev(()=>{$('hb_a').value='ac2'});await ev(()=>ACT.hlBulk('acc'));r=await ev(()=>S.txs.find(t=>t.id==='z1').account_id||'');T('فترة مقفلة لا تُمس',r==='',r);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
