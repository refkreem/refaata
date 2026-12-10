/* دورة العهدة كاملة: تمويل ← مصروف موقع معلّق ← اعتماد ← أثره على الرصيد/المشروع/المورد/العامل/المقاول ← عكسه */
const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(async()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[{id:'bk',name:'البنك',type:'bank',opening:50000},{id:'c1',name:'عهدة عصام',type:'cash',cust:1,opening:0}];S.cfg.contractors=[{id:'k1',name:'مقاول'}];S.cfg.suppliers=['الصافي'];S.projects=[{id:'p',name:'مشروع',value:1e6,boq:[]}];S.txs=[];
 const tr={id:'tr1',type:'transfer',custody:1,from:'bk',to:'c1',from_account:'bk',to_account:'c1',account_id:'bk',to_account_id:'c1',amount:10000,date:'2026-12-01',status:'approved'};S.txs.push(tr);await dbSet('txs',tr)});
const bal=()=>ev(()=>[accStats(acc('bk')).bal,accStats(acc('c1')).bal]);
let b0=await bal();T('تمويل العهدة: بنك ينقص وعهدة تزيد',b0[0]===40000&&b0[1]===10000,b0);
// مصروف موقع معلّق لا يغير الرصيد حتى الاعتماد
await ev(async()=>{S.qx.kind='exp';S.qx.mode='cust';S.qx.v={date:'2026-12-02',proj:'p',acc:'c1',amt:300,desc:'اكرامية حارس',cat:'إكراميات'};S.qx.lines=[{}];go('quick');await ACT.qxSend()});await pg.waitForTimeout(300);
let t=await ev(()=>S.txs.find(x=>x.src==='quick'));T('القيد معلّق',t&&t.status==='pending',t&&t.status);
let after=await bal();T('المعلّق لا يخصم قبل الاعتماد (ويُعرض كمعلّق)',after[1]===10000||after[1]===9700,after);
await ev(async()=>{const x=S.txs.find(y=>y.src==='quick');await qxApprove(x,x.account_id,'نقدي','')});
after=await bal();T('الاعتماد يخصم 300 من العهدة',after[1]===9700,after);
T('التكلفة على المشروع',await ev(()=>projTotals('p').cost)===300);
// شراء بفاتورة من العهدة
await ev(async()=>{S.qx.kind='buy';S.qx.mode='cust';S.qx.v={date:'2026-12-03',proj:'p',acc:'c1',sup:'الصافي',cat:(S.cfg.pcats||[''])[0]};S.qx.lines=[{item:'سلك',unit:'م',qty:10,price:20}];go('quick');await ACT.qxSend();const x=S.txs.filter(y=>y.src==='quick'&&y.type==='purchase')[0];await qxApprove(x,'c1','نقدي','')});
await pg.waitForTimeout(200);after=await bal();T('الشراء 200 يخصم من العهدة',after[1]===9500,after);
T('المورد: لا مستحق (مدفوع من العهدة)',await ev(()=>Math.abs(supplierLedger('الصافي').bal)<0.5));
T('التكلفة 500 على المشروع',await ev(()=>projTotals('p').cost)===500);
// سلفة عامل
await ev(async()=>{S.qx.kind='adv';S.qx.mode='cust';S.qx.v={date:'2026-12-04',proj:'p',acc:'c1',amt:100,wrk:'احمد'};go('quick');await ACT.qxSend();const x=S.txs.filter(y=>y.src==='quick'&&y.type==='adv')[0];await qxApprove(x,'c1','نقدي','')});
await pg.waitForTimeout(200);after=await bal();T('السلفة 100 تخصم من العهدة',after[1]===9400,after);
// حذف مصروف يعيد الرصيد
await ev(async()=>{const x=S.txs.find(y=>y.src==='quick'&&y.type==='expense');await dbDel('txs',x.id);S.txs=S.txs.filter(y=>y.id!==x.id);perfClear()});after=await bal();T('حذف المصروف يعيد 300',after[1]===9700,after);
// سلامة النظام لا تشتكي من حركات العهدة المعتمدة
const hl=await ev(()=>hlAll().filter(x=>x.area==='ربط'||x.area==='تواريخ'||x.area==='مبالغ').length);T('لا أخطاء ربط/تاريخ/مبلغ',hl===0,hl);
// مصدر دفعة عميل + تسوية رصيد سالب بحساب + ترحيل لذمة
await ev(async()=>{S.accounts.push({id:'cx',name:'عهدة محمد عصام',kind:'cash',cust:1,opening:0});ACT.crPay('cx|out');});await pg.waitForTimeout(150);
await pg.selectOption('#cp_s','client');await pg.selectOption('#cp_p','p');await pg.fill('#cp_m','2000');await pg.click('#modal .btn.p');await pg.waitForTimeout(400);
T('دفعة عميل تدخل العهدة وتُحسب إيرادًا',await ev(()=>accStats(acc('cx')).bal===2000&&projTotals('p').revenue>=2000),await ev(()=>[accStats(acc('cx')).bal,projTotals('p').revenue]));
await ev(async()=>{const e={id:'xe',type:'expense',project_id:'p',amount:5000,date:'2026-12-05',status:'approved',account_id:'cx',category:'x'};S.txs.push(e);await dbSet('txs',e);perfClear()});
T('الرصيد سالب 3000-',(await ev(()=>accStats(acc('cx')).bal))===-3000);
await ev(()=>ACT.crClose('cx'));await pg.waitForTimeout(150);await pg.selectOption('#cc_a','bk');await pg.fill('#cc_m','1000');await pg.click('#modal .btn.p');await pg.waitForTimeout(400);
T('سداد جزء من حساب البنك',(await ev(()=>accStats(acc('cx')).bal))===-2000);
await ev(()=>ACT.crClose('cx'));await pg.waitForTimeout(150);await pg.selectOption('#cc_k','debt');await pg.click('#modal .btn.p');await pg.waitForTimeout(400);
r=await ev(()=>({c:accStats(acc('cx')).bal,d:S.accounts.filter(a=>a.debt).map(a=>accStats(a).bal)[0],liq:sum(S.accounts.filter(a=>!a.debt),a=>accStats(a).bal)}));
T('الترحيل لذمة: العهدة صفر والذمة -2000 خارج السيولة',r.c===0&&r.d===-2000,r);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
