// يوميات الموقع: الحضور ← كشف الأجور، أعمال المقاول، طلب الخامات ← الشراء، تاريخ بداية الخزنة، تجميع الملاحظات
const { chromium } = require('playwright');const SH=process.argv[2];
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();const D=[];let yes=true;pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>{D.push(d.message());yes?d.accept():d.dismiss()});
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);const ev=(f,a)=>pg.evaluate(f,a),Z=(n)=>pg.waitForTimeout(n||250);
const shot=async n=>{if(SH){await pg.screenshot({path:SH+'/'+n+'.png',fullPage:true})}};
const wide=()=>ev(()=>document.documentElement.scrollWidth-innerWidth);
await ev(()=>{today=()=>'2026-12-28';S.user='a@x.com';S.role='admin';S.accounts=[{id:'co',name:'الخزينة الرئيسية',kind:'cash',opening:100000},{id:'cu',name:'عهدة محمد عصام',kind:'cash',cust:1,opening:20000}];
 S.projects=[{id:'p1',name:'المنيرة',value:1e6,boq:[{id:'b1',code:'1',name:'محارة',unit:'م2',qty:1000,price:200}]},{id:'p2',name:'العميد',value:1e6,boq:[]}];S.cfg.contractors=[{id:'k1',name:'الحداد'}];S.cfg.workers=[{name:'علي',mode:'day',rate:400},{name:'حسن',mode:'day',rate:300}];S.cfg.suppliers=['العربي'];S.sd.p='p1';
 S.txs=[{id:'av',type:'adv',kind:'worker',party:'علي',amount:500,date:'2026-12-20',project_id:'p1',account_id:'co',status:'approved'}];perfClear();go('siteday')});
// الحضور
for(const n of ['علي','حسن','سعيد']){await pg.fill('#sd_n',n);await pg.click('[data-a=sdAdd]');await Z(80)}
await pg.locator('.sdr').nth(0).locator('.s_ot').fill('2');await pg.locator('.sdr').nth(1).locator('.s_st').selectOption('0.5');await pg.locator('.sdr').nth(1).locator('.s_sh').fill('1');
await shot('att');await pg.click('[data-a=sdSave]');await Z();
let r=await ev(()=>{const t=tsOf('p1','2026-12-28');return t&&t.rows.map(x=>[x.name,x.st,x.ot,x.sh].join(':')).join()});T('حفظ الحضور',r==='علي:1:2:0,حسن:0.5:0:1,سعيد:1:0:0',r);
r=await ev(()=>({c:projTotals('p1').cost,b:accStats(acc('co')).bal,h:hlAll().filter(x=>/تسغ|tsheet/.test(x.what)||x.area==='مبالغ').length,w:S.cfg.workers.some(x=>x.name==='سعيد')}));T('الحضور بلا أثر مالي، والعامل الجديد يُسجَّل',r.c===0&&r.b===99500&&r.h===0&&r.w,r);
// اليوم التالي: نفس العمال
await ev(()=>ACT.sdDay('1'));await pg.click('[data-a=sdCopy]');await Z(80);await pg.click('[data-a=sdSave]');await Z();
r=await ev(()=>S.txs.filter(t=>t.type==='tsheet').length+':'+tsOf('p1','2026-12-29').rows.length);T('نسخ عمال آخر يوم',r==='2:3',r);
await ev(()=>{ACT.sdSave()});await Z();r=await ev(()=>S.txs.filter(t=>t.type==='tsheet').length);T('إعادة الحفظ لا تكرر',r===2,r);
r=await ev(()=>{ACT.sdDay('1');sdAdd('مؤقت');ACT.sdDay('-1');const a=S.sd.rows.length;ACT.sdDay('1');const c=S.sd.rows.map(x=>x.name).join()+S.sd.dirty;S.sd.dr={};S.sd.rows=null;S.sd.dirty=false;ACT.sdDay('-1');return a+':'+c});T('غير المحفوظ يبقى مسودة ليومه',r==='3:مؤقتtrue',r);
// كشف الأسبوع
await ev(()=>ACT.sdT('wk'));D.length=0;await pg.click('[data-a=sdMk]');await Z();r=await ev(()=>S.txs.filter(t=>t.type==='labor').length);T('يوقف الكشف حتى تُكتب يومية سعيد',r===0&&!D.length,r);
await pg.fill('.k_r[data-wk="سعيد"]','200');await pg.locator('.k_r[data-wk="سعيد"]').blur();await Z();await shot('wk');await pg.click('[data-a=sdMk]');await Z(400);
r=await ev(()=>{const L=S.txs.filter(t=>t.type==='labor');return{n:L.length,t:L[0]&&[L[0].total,L[0].adv,L[0].net,L[0].account_id,L[0].status,L[0].ts_wk].join('|'),due:cyWages().length,c:projTotals('p1').cost,b:accStats(acc('co')).bal,rate:S.cfg.workers.find(w=>w.name==='سعيد').rate}});
// علي: 2×400+2×200=1200 ؛ حسن: 1.5×300 + 1×300 = 750 ؛ سعيد 2×200=400 ⇒ 2350
T('الكشف: 2350 − سلفة 500 = 1850، بلا خصم من الخزنة',r.n===1&&r.t.startsWith('2350|500|1850||approved|ts|p1|2026-12-31')&&r.due===1&&r.c===2350&&r.b===99500&&r.rate===200,r);
await ev(()=>{const t=tsOf('p1','2026-12-29');t.rows=t.rows.filter(x=>x.name!=='سعيد');perfClear();render()});await pg.click('[data-a=sdMk]');await Z(400);
r=await ev(()=>{const L=S.txs.filter(t=>t.type==='labor');return L.length+':'+L[0].total+':'+L[0].adv+':'+L[0].net+':'+L[0].ts_wk});T('تحديث الكشف لا يكرره ولا يضيّع السلفة',r==='1:2150:500:1650:ts|p1|2026-12-31',r);
await ev(()=>{const t=S.txs.find(t=>t.type==='labor');t.account_id='cu';t.pay_method='نقدي';perfClear();render()});r=await ev(()=>({btn:!!document.querySelector('[data-a=sdMk]'),b:accStats(acc('cu')).bal}));T('بعد الصرف يُقفل الكشف',!r.btn&&r.b===18350,r);
// أعمال مقاول
await ev(()=>{ACT.sdT('con')});await pg.click('[data-a=sdWork]');await pg.fill('#sw_c','الحداد');await pg.selectOption('#sw_b','b1');await pg.fill('#sw_q','50');await pg.fill('#sw_p','60');r=await pg.textContent('#sw_t');T('قيمة الأعمال',/3,000/.test(r),r);await pg.click('#msaveBtn');await Z(400);
r=await ev(()=>({n:S.txs.filter(t=>t.type==='sub').length,due:cyConDues().map(x=>x.con.name+x.due).join(),u:itemUse('p1','b1').sub,b:accStats(acc('co')).bal}));T('أعمال المقاول تصبح مستحقًا على بندها بلا صرف',r.n===1&&r.due==='الحداد3000'&&r.u===3000&&r.b===99500,r);await shot('con');
// دفعة من نفس الشاشة
await ev(()=>ACT.sdQx('con|k1'));await Z();r=await ev(()=>S.view+':'+S.qx.kind+':'+S.qx.v.proj+':'+S.qx.v.con);T('زر دفعة يفتح عهدة الموقع جاهزة',/quick:con:p1:k1/.test(r),r);
// طلب خامات
await ev(()=>{S.sd.d='';go('siteday');ACT.sdT('mat')});await pg.fill('.m_i','أسمنت');await pg.fill('.m_q','20');await pg.fill('.m_u','شيكارة');await pg.selectOption('.m_b','b1');await pg.click('[data-a=mrLine]');await Z(80);await pg.locator('.m_i').nth(1).fill('رمل');await pg.locator('.m_q').nth(1).fill('3');await pg.click('[data-a=mrSend]');await Z();
r=await ev(()=>mrAll().map(t=>t.rst+t.lines.map(l=>l.item+l.qty+(l.boq_id||'')).join('+')).join());T('إرسال الطلب',r==='newأسمنت20b1+رمل3',r);await shot('mat');
r=await ev(()=>{go('cycle');return document.getElementById('main').textContent.includes('خامات يطلبها الموقع')});T('يظهر للمكتب في دورة العمل',r,r);
await ev(()=>ACT.mrSt(mrAll()[0].id+'|ok'));await Z();await ev(()=>ACT.mrBuy(mrAll()[0].id));await Z();
r=await ev(()=>({p:v$('t_proj'),L:[...document.querySelectorAll('#lines .ln')].map(e=>q(e,'.l_item')+q(e,'.l_qty')+(q(e,'.l_boq')||'')).join('+')}));T('فاتورة مملوءة من الطلب',r.p==='p1'&&/أسمنت20b1/.test(r.L)&&/رمل3/.test(r.L),r);
await pg.click('[data-a=mclose].btn');await Z();r=await ev(()=>mrAll()[0].rst+'::'+S.txs.filter(t=>t.type==='purchase').length);T('إلغاء الفاتورة لا يغيّر الطلب',r==='ok::0',r);
await ev(()=>ACT.mrBuy(mrAll()[0].id));await Z();await ev(()=>{document.querySelectorAll('#lines .l_price').forEach(e=>e.value='100');S.recalc();const s=$('t_sup')||$('t_supplier');if(s)s.value='العربي';$('f_acc').value='co'});await pg.click('#msaveBtn');await Z(500);
r=await ev(()=>({s:mrAll()[0].rst,n:S.txs.filter(t=>t.type==='purchase').length,l:mrAll()[0].pur_id===(S.txs.find(t=>t.type==='purchase')||{}).id,t:(S.txs.find(t=>t.type==='purchase')||{}).total,m:document.querySelector('.modal')&&document.querySelector('.modal').innerText.slice(0,200)}));T('بعد الشراء: الطلب «تم الشراء» ومرتبط بالفاتورة',r.s==='buy'&&r.n===1&&r.l&&r.t===2300,r);
// صلاحيات
r=await ev(async()=>{S.role='engineer';S.projects.forEach(p=>p.team=['a@x.com']);const id=mrAll()[0].id;await ACT.mrSt(id+'|no');const a=mrAll()[0].rst;await ACT.mrSt(id+'|recv');return a+':'+mrAll()[0].rst});T('الموقع يؤكد الوصول ولا يرفض',r==='buy:recv',r);
r=await ev(()=>{S.role='supervisor';S.sd.t='wk';go('siteday');const m=document.getElementById('main').textContent;S.role='admin';S.sd.t='att';return{w:!!document.querySelector('.sd-tile[data-p=wk],.sd-tile[data-p=con],#sd_wk'),a:/حضور العمال/.test(m)}});T('المشرف لا يرى الأجور',!r.w&&r.a,r);
// تاريخ بداية الخزنة
await ev(()=>{S.role='admin';S.txs.push({id:'o1',type:'expense',category:'x',amount:7000,date:'2026-11-01',project_id:'p1',account_id:'co',status:'approved'},{id:'o2',type:'expense',category:'x',amount:900,date:'2026-11-01',project_id:'p1',account_id:'',status:'approved'},{id:'n1',type:'expense',category:'x',amount:300,date:'2026-12-27',project_id:'p1',account_id:'co',status:'approved'},{id:'tr',type:'transfer',from:'co',to:'cu',amount:1000,date:'2026-11-02',status:'approved'});perfClear();go('accounts')});
const snap=()=>ev(()=>({co:accStats(acc('co')).bal,cu:accStats(acc('cu')).bal,c:projTotals('p1').cost,d:cyConDues().map(x=>x.due).join(),o:cbOut(S.txs.find(t=>t.id==='o2')),tb:r2(sum(S.txs.filter(t=>t.status==='approved').flatMap(t=>jeLines(t)||[]),l=>num(l.dr!=null?l.dr:l.d)-num(l.cr!=null?l.cr:l.c)))}));
const s0=await snap();await shot('acc');yes=false;await pg.fill('#cs_d','2026-12-25');await pg.click('[data-a=csSave]');await Z();let s1=await snap();T('الرفض لا يغيّر شيئًا',JSON.stringify(s0)===JSON.stringify(s1)&&!(await ev(()=>S.cfg.cashStart)),s1);yes=true;await ev(()=>{const e=document.getElementById('dlgx');if(e)e.remove()});await pg.fill('#cs_d','2026-12-25');await pg.click('[data-a=csSave]');await Z();s1=await snap();
T('ما قبل البداية خارج الأرصدة والتكلفة كما هي',s0.co===100000-500-2300-7000-300-1000&&s1.co===s0.co+8500&&s1.cu===s0.cu-1000&&s1.c===s0.c&&s1.d===s0.d&&s0.o&&!s1.o&&s1.tb===s0.tb,{s0,s1});await shot('acc2');
await ev(()=>ACT.csOff());await Z();const s2=await snap();T('الإلغاء يعيد كل شيء',JSON.stringify(s2)===JSON.stringify(s0),s2);
// تجميع الملاحظات والحد
await ev(()=>{S.txs=[];for(let i=0;i<30;i++)S.txs.push({id:'f'+i,type:'expense',category:'x',desc:'بيان '+i,amount:100+i,date:'2027-06-30',project_id:'p1',account_id:'co',status:'approved'});for(let i=0;i<4;i++)S.txs.push({id:'d'+i,type:'expense',category:'x',desc:'شاي',amount:100,date:'2026-12-01',project_id:'p1',account_id:'co',status:'approved'});for(let i=0;i<2;i++)S.txs.push({id:'g'+i,type:'expense',category:'x',desc:'رخام',amount:9000,date:'2026-12-01',project_id:'p1',account_id:'co',status:'approved'});perfClear();S.hlf='';go('health')});
r=await ev(()=>{const G=hlGroup(hlAll());return{f:G.filter(x=>x.area==='تواريخ').map(x=>x.what),d:G.filter(x=>x.area==='مكرر').map(x=>x.act+x.what),o:document.documentElement.scrollWidth-innerWidth}});T('30 ملاحظة تاريخ = موضوع واحد، والمكرر الصغير سطر واحد والكبير ظاهر',r.f.length===1&&/^30 حركة/.test(r.f[0])&&r.d.length===2&&r.d.some(x=>/^healthDup/.test(x))&&r.d.some(x=>/صغيرة/.test(x)),r);await shot('health');
await pg.fill('#hl_dt','2026-06-30');await pg.click('[data-a=hlDate]');await Z(400);r=await ev(()=>({n:S.txs.filter(t=>t.date==='2026-06-30').length,s:sum(S.txs,sumTx),l:hlAll().filter(x=>x.area==='تواريخ').length}));T('تصحيح التاريخ جماعيًا',r.n===30&&r.s===3435+400+18000&&r.l===0,r);
// الموبايل: لا تمرير أفقي
await pg.setViewportSize({width:390,height:800});for(const t of ['att','exp','con','mat','rep','wk']){await ev(t=>{S.sd.rows=null;S.sd.t=t;go('siteday');if(t==='att'){sdAdd('محمود عبد الرحمن السيد');render()}},t);await Z(120);const w=await wide();T('موبايل '+t,w<=0,w);await shot('m_'+t)}
for(const v of ['accounts','health','guard','cycle']){await ev(v=>go(v),v);await Z(120);const w=await wide();T('موبايل '+v,w<=0,w)}
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
