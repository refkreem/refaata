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
T('المراجعة اختيارية: مطوية افتراضيًا ولا قوائم قرار',a.card===false&&a.sel===0&&a.rv.need===2,a);
T('الزر يعدّ الصف السليم + مصروفي الشركة التلقائيين',/تحميل 3 حركة/.test(a.btn),a.btn);
await pg.click('[data-a=ledGo]');await pg.waitForTimeout(500);
const r1=await ev(()=>({n:S.txs.length,co:S.txs.filter(t=>t.type==='expense'&&!t.project_id).map(t=>t.category+':'+t.amount).sort(),done:S.led.done.replace(/<[^>]+>/g,'')}));
T('تحميل مباشر دون قرار: صف المشروع + ضرائب + إدارية',r1.n===3&&r1.co.join()==='رواتب إدارية:2514,ضرائب:349653',r1);
T('التحويل الداخلي والعهدة الواردة تُتجاوز وتُذكر',/تجاوزت 2 /.test(r1.done)&&/سُجِّلت تلقائيًا/.test(r1.done)&&/2 صفًا ناقصًا/.test(r1.done),r1.done);
// مراجعة اختيارية: تغيير قرار + إكمال الناقص
await pg.click('[data-a=ledRvToggle]');await pg.waitForTimeout(200);
T('المراجعة الاختيارية تفتح قوائم القرار',(await ev(()=>document.querySelectorAll('[data-lfx]').length))===6);
await ev(()=>{const L=S.led,R=L.rows;const ix=f=>R.findIndex(f);L.fix={};L.fixd={};L.fixa={};
 L.fix[ix(r=>/توريد للخزينة/.test(r.det))]='__co';
 L.fixd[ix(r=>/حامل/.test(r.det))]='2025-10-12';L.fixa[ix(r=>/دفعة من حساب/.test(r.det))]=4000;render()});
await pg.waitForTimeout(200);
await pg.click('[data-a=ledGo]');await pg.waitForTimeout(500);
const r2=await ev(()=>({n:S.txs.length,co:S.txs.filter(t=>t.type==='expense'&&!t.project_id).length,pj:S.txs.filter(t=>t.project_id==='p1').length}));
T('بعد التغيير: التحويل صار مصروف شركة والناقصان اكتملا ولا تكرار',r2.n===6&&r2.co===3&&r2.pj===3,r2);
await pg.click('[data-a=ledGo]');await pg.waitForTimeout(400);
T('إعادة الضغط لا تكرّر شيئًا',await ev(()=>S.txs.length)===6);
// عمليات جماعية
await ev(()=>{S.led.fix={};S.led.fixd={};S.led.fixa={};S.led.rvOpen=true;render()});await pg.waitForTimeout(150);
await pg.selectOption('#lrv_f','nop');await pg.waitForTimeout(150);
const f=await ev(()=>({n:document.querySelectorAll('[data-lfx]').length}));T('فلتر «بلا مشروع» يعرض 4 صفوف',f.n===4,f);
await pg.click('[data-a=ledRvBulk][data-p=skip]');await pg.waitForTimeout(150);
T('تجاهل جماعي للمعروض',(await ev(()=>S.led.rows.filter((r,i)=>S.led.fix[i]==='__skip').length))===4);
await pg.click('[data-a=ledRvBulk][data-p=clr]');await pg.waitForTimeout(150);
T('إلغاء القرارات',(await ev(()=>Object.keys(S.led.fix).length))===0);
// لا تدفّق أفقي
const ov=await ev(()=>document.documentElement.scrollWidth<=window.innerWidth+2);T('لا تمرير أفقي',ov);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
