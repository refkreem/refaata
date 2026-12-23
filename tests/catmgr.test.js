const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext()).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
await pg.evaluate(()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[{id:'k',name:'خزينة',kind:'cash',opening:0}];S.projects=[{id:'p1',name:'م',value:1e6,boq:[]}];S.txs=[];window.saveCfg=async()=>{}});
// 1) شاشة تُعرض بالتبويبين
const h=await pg.evaluate(()=>{S.cm.tab='exp';return VIEWS.cats()});T('الشاشة تُرسم',/تصنيفات الإيرادات والمصروفات/.test(h)&&/الخطأ/.test(h),h.length);
// 2) مصروف جديد بالاسم فقط ← حسابات تلقائية
const a=await pg.evaluate(async()=>{var ok=await cmSave('exp','رسوم تراخيص',{},false);return{ok:ok,l:S.cfg.ecats.indexOf('رسوم تراخيص')>=0,d:S.cfg.coaMap['D:رسوم تراخيص'],x:S.cfg.coaMap['X:رسوم تراخيص']}});
T('مصروف بالاسم فقط يُنشئ 52xx و62xx',a.ok&&a.l&&/^52/.test(a.d)&&/^62/.test(a.x),a);
// 3) كود يدوي صحيح ومرفوض
const c=await pg.evaluate(async()=>{var r1=await cmSave('exp','عمولات',{d:'5250',x:'6250'},false);var r2=await cmSave('exp','عمولات2',{d:'5250'},false);var r3=await cmSave('exp','س',{d:'1234'},false);return{r1:r1,r2:r2,r3:r3,d:S.cfg.coaMap['D:عمولات']}});
T('كود يدوي يُقبل',c.r1&&c.d==='5250',c);T('كود مكرر مرفوض',!c.r2,c);T('كود خارج النطاق مرفوض',!c.r3,c);
// 4) نوع إيراد جديد ← حساب 41xx تلقائي، والقيد يذهب إليه
const r=await pg.evaluate(async()=>{var ok=await cmSave('rev','أعمال إضافية',{},false);var code=S.cfg.rcatAcc['أعمال إضافية'];S.txs=[{id:'r1',type:'revenue',status:'approved',project_id:'p1',date:'2026-10-01',amount:1000,kind:'أعمال إضافية',account_id:'k'},{id:'r2',type:'revenue',status:'approved',project_id:'p1',date:'2026-10-02',amount:500,kind:'مستخلص جاري',account_id:'k'}];perfClear();var L=coaTree('');var f=function(c){var n=L.filter(function(x){return x.code===c})[0];return n?n.bal:null};return{ok:ok,code:code,bal:f(code),b4101:f('4101')}});
T('نوع الإيراد يأخذ 41xx جديدًا',r.ok&&/^41\d\d$/.test(r.code),r);T('الإيراد قُيّد على حسابه',r.bal===1000,r);T('غير المصنّف بقي على 4101',r.b4101===500,r);
// 5) حذف: غير مستخدم يُحذف، المستخدم يُمنع
const d=await pg.evaluate(async()=>{S.cm.tab='rev';window.confirm=()=>true;await ACT.cmDel('أعمال إضافية');var still=S.cfg.rcats.indexOf('أعمال إضافية')>=0;S.cm.tab='exp';await ACT.cmDel('عمولات');return{still:still,gone:S.cfg.ecats.indexOf('عمولات')<0}});
T('المستخدم لا يُحذف',d.still,d);T('غير المستخدم يُحذف',d.gone,d);
// 6) ربط أنواع المستندات يتفوق على التخمين
const m=await pg.evaluate(async()=>{var g0=ledKindDefault('الرواتب و الاجور');docMapSet('مشتريات',{kind:'sup',acc:'k',cat:'رسوم تراخيص'});docMapSet('الرواتب و الاجور',{kind:'exp'});await ACT.ledSaveDm();var a=docMapGet('مشتريات  '),b=docMapGet('الرواتب و الاجور');S.cm.tab='doc';var html=VIEWS.cats();var okAdd=/مشتريات/.test(html);return{g0:g0,a:a,b:b,okAdd:okAdd}});
T('الربط المحفوظ يُقرأ',m.a&&m.a.kind==='sup'&&m.a.cat==='رسوم تراخيص'&&m.b.kind==='exp',m);T('الصفحة تعرض الربط',m.okAdd,m);
// 7) قائمة التسجيل كـ تحوي التصنيفات وتقبل الجديد
const k=await pg.evaluate(async()=>{S.cfg.ecats=(S.cfg.ecats||[]).concat(['رسوم تراخيص']);var o=ledKindOpts({kind:'exp',cat:'رسوم تراخيص'});var d={kind:'lab'};ledKindSet(d,'c:رسوم تراخيص');var e={kind:'exp',cat:'x'};ledKindSet(e,'sup');return{has:o.indexOf('value="c:رسوم تراخيص" selected')>=0,newOpt:o.indexOf('__new')>=0,d:d,e:e}});
T('القائمة تعرض التصنيفات وخيار الجديد',k.has&&k.newOpt,k);T('اختيار تصنيف يجعله مصروفًا به',k.d.kind==='exp'&&k.d.cat==='رسوم تراخيص',k);T('العودة لنوع أساسي تمسح التصنيف',k.e.kind==='sup'&&!k.e.cat,k);
// 8) مستحقات العملاء: المستخلص إجمالي والمحصّل صافي بعد الاستقطاعات
const q=await pg.evaluate(()=>{S.projects=[{id:'p1',name:'م',value:30e6,boq:[]}];S.txs=[{id:'a',type:'revenue',status:'approved',project_id:'p1',date:'2026-10-01',amount:18931445,kind:'مستخلص جاري',account_id:'k',wh:[{k:'ret',amt:4000000},{k:'tax',amt:2672457}]}];perfClear();var I=projIpc('p1');var h=VIEWS.revenues();return{I:I,h:typeof h==='string'&&h.indexOf('18,931,445')>=0}});
T('قيمة المستخلص إجمالية',q.I.gross===18931445&&q.I.n===1,q.I);T('المحصّل صافٍ بعد الاستقطاعات',Math.round(q.I.coll)===12258988,q.I);T('المستحق صفر والمحتجز يظهر',Math.abs(q.I.due)<1&&q.I.retHeld===4000000,q.I);
// 9) الاستقطاعات غير المستردة تدخل التكلفة، والمحتجز لا
const w=await pg.evaluate(()=>{S.cfg.whCost=null;S.txs=[{id:'a',type:'revenue',status:'approved',project_id:'p1',date:'2026-10-01',amount:18931445,kind:'مستخلص جاري',account_id:'k',wh:[{k:'ret',amt:946572},{k:'tax',amt:5725885}]}];perfClear();var T=projTotals('p1');var at=costAtoms({project:'p1'});var sa=at.reduce(function(a,x){return a+x.amount},0);var L=coaTree('');var d=L.filter(function(n){return/استقطاعات غير مستردة/.test(n.n)})[0];var r=L.filter(function(n){return n.code==='1305'})[0];return{cost:T.cost,rev:T.revenue,sa:sa,d:d&&d.bal,r:r&&r.bal}});
T('غير المسترد = تكلفة (5,725,885) والمحتجز مستثنى',Math.abs(w.cost-5725885)<1&&Math.abs(w.sa-w.cost)<1&&w.rev===18931445,w);T('القيد: تكلفة للاستقطاع وأصل للمحتجز',Math.abs(w.d-5725885)<1&&Math.abs(w.r-946572)<1,w);
// 10) فلتر النوع في شيت المصروفات
const x=await pg.evaluate(async()=>{S.txs=[{id:'e1',type:'expense',status:'approved',project_id:'p1',date:'2026-10-01',amount:700,category:'مصروفات موقع',account_id:'k'},{id:'e2',type:'expense',status:'approved',project_id:'p1',date:'2026-10-02',amount:300,category:'ضيافة',account_id:'k'}];if((S.cfg.ecats||[]).indexOf('ضيافة')<0)S.cfg.ecats.push('ضيافة');S.lf.exp={type:'c:ضيافة'};var l=expList().map(function(t){return t.id});var html=expListHtml();S.lf.exp={};var box=document.createElement('div');box.innerHTML=html;var ty=box.querySelector('[data-f="exp.type"]');return{l:l,opt:!ty.querySelector('[value="__new"]')&&!ty.querySelector('[value^="c:"]')&&!!box.querySelector('#exp_catl option[value="ضيافة"]')}});
T('الفلتر بالتصنيف يعمل',x.l.length===1&&x.l[0]==='e2',x);T('النوع خالٍ من التصنيفات والتصنيف في خانته',x.opt,x);
// 11) شيت المصروفات: نوع | تصنيف/حساب | جهة منفصلة
const y=await pg.evaluate(()=>{S.cfg.coaMap=S.cfg.coaMap||{};S.cfg.coaMap['D:ضيافة']='5299';var t={id:'e9',type:'expense',status:'approved',project_id:'p1',boq_id:null,indirect:1,date:'2026-10-03',amount:900,category:'ضيافة',supplier:'السويدي',desc:'ضيافة زيارة',account_id:'k'};S.txs=[t,{id:'e8',type:'expense',status:'approved',project_id:null,date:'2026-10-04',amount:50,category:'ضيافة',account_id:'k'}];S.lf.exp={};var html=expListHtml();return{k:expTypeLabel(t),c:expCat(t),code:expAccCode(t),pt:partyOf(t),d:expDesc(t),k2:expTypeLabel(S.txs[1]),hasCol:html.indexOf('التصنيف / الحساب')>=0,cat:html.indexOf('5299')>=0}});
T('النوع: غير مباشر والتصنيف منفصل والجهة السويدي',y.k==='مصروف غير مباشر'&&y.c==='ضيافة'&&y.pt==='السويدي'&&y.d==='ضيافة زيارة',y);T('بلا مشروع = مصروف شركة',y.k2==='مصروف شركة',y);T('العمود الجديد وكود الحساب يظهران',y.hasCol&&y.cat&&y.code==='5299',y);
// 12) بحث التصنيف / الحساب
const z=await pg.evaluate(()=>{S.lf.exp={cat:'ضيا'};var a=expList().length;S.lf.exp={cat:'5299'};var b=expList().length;S.lf.exp={cat:'غيرموجود'};var c=expList().length;S.lf.exp={};return{a:a,b:b,c:c}});
T('البحث بالتصنيف والكود',z.a===2&&z.b===1&&z.c===0,z);
// 13) عمود بند الأعمال: عرض + ربط + إضافة بند جديد + تعديل اسمه
const q2=await pg.evaluate(async()=>{S.projects=[{id:'p1',name:'م',value:1e6,boq:[{id:'b1',code:'1',name:'أعمال دهانات',unit:'م2',qty:10,price:5}]}];S.txs=[{id:'x1',type:'expense',status:'approved',project_id:'p1',date:'2026-10-01',amount:500,category:'نقل',account_id:'k'},{id:'x2',type:'expense',status:'approved',project_id:'p1',boq_id:'b1',date:'2026-10-02',amount:100,category:'نقل',account_id:'k'},{id:'x3',type:'expense',status:'approved',project_id:null,date:'2026-10-03',amount:50,category:'نقل',account_id:'k'}];perfClear();S.lf.exp={};var h=expListHtml();var r={col:h.indexOf('بند الأعمال (المقايسة)')>=0,btn:h.indexOf('data-a="expBoq"')>=0,linked:expBoqText(S.txs[1]),none:expBoqText(S.txs[0])};
 ACT.expBoq('x1');var m=document.getElementById('modal');r.modal=!!m&&!!document.getElementById('eb_s');
 var sel=document.getElementById('eb_s');sel.value='__new';sel.dispatchEvent(new Event('change'));document.getElementById('eb_n').value='تركيب سيراميك';document.getElementById('eb_u').value='م2';
 var sv=document.querySelector('#modal .btn.p, #modal button[data-save], #modal .save');r.hasSave=!!sv;return r});
T('العمود والزر والبند المربوط',q2.col&&q2.btn&&q2.linked==='أعمال دهانات'&&q2.none==='',q2);T('نافذة الربط تُفتح',q2.modal&&q2.hasSave,q2);
const q3=await pg.evaluate(async()=>{await S.modalSave();var x1=S.txs.filter(t=>t.id==='x1')[0],p=S.projects[0];var r={nb:p.boq.length,bid:x1.boq_id,nm:x1.boq_id&&boqItem('p1',x1.boq_id).name,txt:expBoqText(x1)};
 ACT.expBoq('x2');var s=document.getElementById('eb_s');document.getElementById('eb_en').value='دهانات بلاستيك';await S.modalSave();r.ren=boqItem('p1','b1').name;
 ACT.expBoq('x3');r.corp=document.getElementById('eb_s')===null;
 ACT.expBoq('x1');var s2=document.getElementById('eb_s');s2.value='';s2.dispatchEvent(new Event('change'));document.getElementById('eb_t').value='غرفة التجارية';await S.modalSave();var y=S.txs.filter(t=>t.id==='x1')[0];r.manual=!y.boq_id&&y.boq_text;return r});
T('إضافة بند جديد وربطه',q3.nb===2&&q3.nm==='تركيب سيراميك'&&q3.txt==='تركيب سيراميك',q3);T('تعديل اسم البند في المقايسة',q3.ren==='دهانات بلاستيك',q3);T('مصروف الشركة لا يُربط',q3.corp,q3);T('بند يدوي بدل المربوط',q3.manual==='غرفة التجارية',q3);
console.log('نجح',ok,'فشل',bad);await b.close()})();
