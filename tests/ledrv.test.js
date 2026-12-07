const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
const H='التاريخ\tنوع المستند\tرقم المستند\tالمشروع\tبنود الاعمال\tالوحده\tالكميه\tتفاصيل البند\t"قيمه الدفعات\nالمستخلصات"\t"المبلغ \nالمنصرف"\n';
const P='ص.ت مبنى 1 و 2 مدينة الطالبات';
const TSV=H+
'8/10/2025\tالعمالة\t\t'+P+'\tعمالة سباكة\t\t\tعمالة سباكة\t\t6950\n'+            // عادي
'9/10/2025\tبنك فيصل شركة\t\t\t\t\t\tمدفوعات حكوميه ضرائب\t\t349653\n'+             // بلا مشروع: ضرائب
'10/10/2025\tبنك فيصل شركة\t\t\t\t\t\tتوريد للخزينة الرئيسية\t\t250000\n'+            // بلا مشروع: تحويل داخلي
'11/10/2025\tالعمالة\t\t\tعمالة إدارية\t\t\tابو كريم\t\t2514\n'+                       // بلا مشروع: إدارية
'12/10/2025\tعهدة محمد عصام\t\t\tعهدة\t\t\tعهدة للموقع\t70000\t\n'+                    // بلا مشروع: وارد فقط
'\tمخزن\t\t'+P+'\tاعمال الكهرباء\t\t\tحامل تكييف\t\t1050\n'+                           // بلا تاريخ
'13/10/2025\tمقاولين\tعلى الضبع\t'+P+'\tتوريد جبس\t\t\tدفعة من حساب\t\t\n'+              // بلا مبلغ
'\t\t\t\t\t\t\t\t\t\n';                                                                  // فارغ تمامًا
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev((P)=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[];S.txs=[];S.cfg.contractors=[];S.projects=[{id:'p1',name:P,value:5e6,boq:[]}]},P);
await ev(()=>go('ledimp'));await pg.fill('#led_ta',TSV);await pg.click('[data-a=ledRead]');await pg.waitForTimeout(250);
const a=await ev(()=>({n:S.led.rows.length,rv:ledRvStat(S.led.rows),card:!!document.querySelector('[data-a=ledRvBulk]'),btn:document.querySelector('[data-a=ledGo]').textContent,sel:document.querySelectorAll('[data-lfx]').length}));
T('الصف الفارغ لا يُعدّ ناقصًا',a.rv.n===6,a.rv);
T('بطاقة المراجعة تظهر وفيها قوائم القرار',a.card&&a.sel===6,a);
T('الزر يعدّ ما سيُحمَّل فقط (صف واحد سليم)',/تحميل 1 حركة/.test(a.btn),a.btn);
// تحميل أول: لا يدخل شيء من الناقص
await pg.click('[data-a=ledGo]');await pg.waitForTimeout(400);
const r1=await ev(()=>({n:S.txs.length,np:S.txs.filter(t=>!t.project_id).length,done:S.led.done}));
T('التحميل الأول: الصف السليم فقط وبلا حركات بلا مشروع',r1.n===1&&r1.np===0,r1);
T('الرسالة تذكر الصفوف التي تنتظر القرار',/ينتظر قرارك/.test(r1.done),r1.done);
// قرارات: ضرائب+إدارية → مصروف شركة، التحويل → تجاهل، العهدة(وارد) → تجاهل، تاريخ ناقص → تاريخ + مشروع، المبلغ الناقص → مبلغ
await ev(()=>{const L=S.led,R=L.rows;const ix=f=>R.findIndex(f);
 L.fix={};L.fixd={};L.fixa={};
 L.fix[ix(r=>/حكوميه/.test(r.det))]='__co';L.fix[ix(r=>/ابو كريم/.test(r.det))]='__co';
 L.fix[ix(r=>/توريد للخزينة/.test(r.det))]='__skip';L.fix[ix(r=>/عهدة للموقع/.test(r.det))]='__skip';
 L.fixd[ix(r=>/حامل/.test(r.det))]='2025-10-12';L.fix[ix(r=>/حامل/.test(r.det))]='p1';
 L.fixa[ix(r=>/دفعة من حساب/.test(r.det))]=4000;render()});
await pg.waitForTimeout(200);
const st=await ev(()=>ledRvStat(S.led.rows));
T('الحالة بعد القرارات: لا شيء ينتظر',st.need===0&&st.co===2&&st.pj===2&&st.skip===2,st);
await pg.click('[data-a=ledGo]');await pg.waitForTimeout(500);
const r2=await ev(()=>({n:S.txs.length,co:S.txs.filter(t=>t.type==='expense'&&!t.project_id).map(t=>t.category+':'+t.amount),pj:S.txs.filter(t=>t.project_id==='p1').length,done:S.led.done,hasDate:S.txs.some(t=>t.date==='2025-10-12'&&t.project_id==='p1')}));
T('دخل مصروفا الشركة بتصنيف ضرائب/رواتب إدارية',r2.co.length===2&&r2.co.indexOf('ضرائب:349653')>=0&&r2.co.indexOf('رواتب إدارية:2514')>=0,r2.co);
T('الصف بلا تاريخ دخل بالتاريخ المُدخَل على المشروع',r2.hasDate&&r2.pj===3,r2);
T('إجمالي الحركات = 1 + 2 + 2',r2.n===5,r2.n);
T('لا يدخل التحويل الداخلي ولا العهدة الواردة',!r2.done.includes('ينتظر قرارك')&&/تجاهلت 2/.test(r2.done),r2.done);
await pg.click('[data-a=ledGo]');await pg.waitForTimeout(400);
T('إعادة الضغط لا تكرّر شيئًا',await ev(()=>S.txs.length)===5);
// عمليات جماعية
await ev(()=>{S.led.fix={};S.led.fixd={};S.led.fixa={};render()});await pg.waitForTimeout(150);
await pg.selectOption('#lrv_f','nop');await pg.waitForTimeout(150);
const f=await ev(()=>({n:document.querySelectorAll('[data-lfx]').length}));T('فلتر «بلا مشروع» يعرض 4 صفوف',f.n===4,f);
await pg.click('[data-a=ledRvBulk][data-p=skip]');await pg.waitForTimeout(150);
T('تجاهل جماعي للمعروض',(await ev(()=>ledRvStat(S.led.rows))).skip===4);
await pg.click('[data-a=ledRvBulk][data-p=clr]');await pg.waitForTimeout(150);
T('إلغاء القرارات',(await ev(()=>ledRvStat(S.led.rows))).skip===0);
// لا تدفّق أفقي
const ov=await ev(()=>document.documentElement.scrollWidth<=window.innerWidth+2);T('لا تمرير أفقي',ov);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
