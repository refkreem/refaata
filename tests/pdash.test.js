// لوحة المشروع الموحّدة: الأرقام من الدوال المعتمدة + الاستنتاجات + أخطاء الإدخال + تنبيه الحفظ
const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
const R=await ev(async()=>{S.user='a@x.com';S.role='admin';S.cfg.guard={min:0};window.toast=function(m){window.__t=m};S.accounts=[{id:'bk',name:'بنك',kind:'bank',opening:1e7}];S.cfg.contractors=[{id:'c1',name:'محمد الكهربائي'},{id:'c2',name:'علي الجبس'}];
 var d=function(n){var x=new Date();x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
 S.projects=[{id:'p1',name:'رعاية مركزة',client:'جامعة',value:1000000,months:6,start:d(-150),boq:[{id:'b1',code:'1',name:'كهرباء',group:'كهرباء',unit:'م',qty:100,price:5000,cost_price:3000},{id:'b2',code:'2',name:'جبس',group:'تشطيبات',unit:'م2',qty:100,price:5000,cost_price:3000}]}];
 S.txs=[
 {id:'s1',type:'sub',date:d(-100),project_id:'p1',party_id:'c1',lines:[{name:'كهرباء',boq_id:'b1',qty:50,qty_prev:0,price:3000}],gross:150000,prior_paid:0,net:150000,paid:150000,account_id:'bk',status:'approved'},
 {id:'s2',type:'sub',date:d(-60),project_id:'p1',party_id:'c2',lines:[{name:'جبس',boq_id:'b2',qty:20,qty_prev:0,price:3000}],gross:70000,prior_paid:0,net:70000,paid:0,status:'approved'},
 {id:'y1',type:'payment',kind:'contractor',date:d(-50),project_id:'p1',party_id:'c2',amount:90000,account_id:'bk',status:'approved'},
 {id:'e1',type:'expense',date:d(-40),project_id:'p1',category:'نقل',desc:'نقل مخلفات',amount:2000,account_id:'bk',status:'approved'},
 {id:'e2',type:'expense',date:d(-40),project_id:'p1',category:'نقل',desc:'نقل مخلفات',amount:2000,account_id:'bk',status:'approved'},
 {id:'e3',type:'expense',date:d(20),project_id:'p1',category:'ضيافة',desc:'ضيافة',amount:300,account_id:'bk',status:'approved'},
 {id:'e4',type:'expense',date:d(-30),project_id:'p1',amount:15000,account_id:'bk',status:'approved'},
 {id:'u1',type:'purchase',date:d(-20),project_id:'p1',supplier:'مورد س',inv_no:'77',lines:[{item:'كابلات',boq_id:'b1',qty:1,price:5000}],total:5000,vat:0,paid:5000,account_id:'bk',status:'approved'},
 {id:'u2',type:'purchase',date:d(-10),project_id:'p1',supplier:'مورد س',inv_no:'77',lines:[{item:'كابلات',boq_id:'b1',qty:1,price:6000}],total:6000,vat:0,paid:6000,account_id:'bk',status:'approved'},
 {id:'g1',type:'progress',date:d(-15),project_id:'p1',boq_id:'b1',qty:40,status:'approved'},
 {id:'r1',type:'revenue',date:d(-25),project_id:'p1',kind:'مستخلص جاري',amount:200000,wh:[{k:'ret',amt:10000}],account_id:'bk',status:'approved'},
 {id:'w1',type:'purchase',date:d(-5),project_id:'p1',supplier:'مورد ص',lines:[{item:'بويات',qty:1,price:2500}],total:2500,vat:0,paid:0,status:'pending'}];
 perfClear();var r=pdCalc('p1');var C=function(s){return r.checks.filter(function(c){return c.what.indexOf(s)>=0})[0]||null};
 go('projects','p1','dash');var main=document.getElementById('main').textContent;
 var out={cost:r.cost,T:projTotals('p1').cost,billed:r.billed,prog:Math.round(r.prog),tp:r.tp,pend:r.pend,dup:C('متطابقة'),fut:C('المستقبل'),inv:C('رقم الفاتورة'),big:C('بلا بيان'),over:C('أكثر من أعماله'),pendC:C('معلّقة'),
  eyesE:r.eyes.E.map(function(x){return x.t.replace(/<[^>]+>/g,'')}),eyesF:r.eyes.F.map(function(x){return x.t.replace(/<[^>]+>/g,'')}),eyesG:r.eyes.G.map(function(x){return x.t.replace(/<[^>]+>/g,'')}),
  ui:main.indexOf('نظرة شاملة')>=0&&main.indexOf('عين المهندس')>=0&&main.indexOf('أخطاء الإدخال المكتشفة')>=0&&main.indexOf('أين نحن')>=0};
 go('projects');out.cards=document.querySelectorAll('[data-a=openProj]').length;out.tbl=document.querySelectorAll('table').length;
 ACT.pdTable();out.tbl2=document.querySelectorAll('table').length;ACT.pdCards();
 go('projects','p1','boq');out.boqTab=document.getElementById('main').textContent.indexOf('نظرة شاملة')>=0;
 /* تنبيه الحفظ */
 window.__t='';await saveTx({type:'expense',date:d(-40),project_id:'p1',category:'نقل',desc:'نقل مخلفات',amount:2000,account_id:'bk'});out.warnDup=window.__t;
 window.__t='';await saveTx({type:'expense',date:d(400),project_id:'p1',category:'كهرباء',desc:'x',amount:10,account_id:'bk'});out.warnFut=window.__t;
 /* موظف موقع: لا أرقام مالية */
 S.role='engineer';PD_M.v=-99;go('projects','p1','dash');var m2=document.getElementById('main').textContent;out.engHidesFin=m2.indexOf('عين المالي')<0&&m2.indexOf('عين المهندس')>=0;S.role='admin';
 return out});
console.log(JSON.stringify(R).slice(0,600));
T('التكلفة = projTotals',R.cost===R.T&&R.cost===150000+70000+2000+2000+300+15000+5000+6000,R);
T('المستخلصات',R.billed===200000,R.billed);T('الإنجاز المادي: كهرباء 40 منفذ + جبس 20 من كشف المقاول = 60 من 200 = 30%',R.prog===30,R.prog);
T('الزمن المنقضي محسوب',R.tp>70&&R.tp<95,R.tp);T('المعلّق منفصل',R.pend===2500,R.pend);
T('كشف التكرار',R.dup&&R.dup.n===1&&R.dup.amt===2000,R.dup);T('كشف التاريخ المستقبلي',R.fut&&R.fut.n===1,R.fut);
T('كشف تكرار رقم الفاتورة',R.inv&&R.inv.n===1&&R.inv.amt===6000,R.inv);T('كشف مصروف كبير بلا بيان',R.big&&R.big.n===1&&R.big.amt===15000,R.big);
T('كشف دفع زائد للمقاول',R.over&&R.over.amt===20000,R.over);T('المعلّق ضمن الأخطاء',R.pendC&&R.pendC.n===1,R.pendC);
T('المهندس: تأخير تقديري',R.eyesE.some(function(s){return/تأخير تقديري/.test(s)}),R.eyesE);
T('المالي: الموقف النقدي',R.eyesF.some(function(s){return/تموّل المشروع/.test(s)})||R.eyesF.some(function(s){return/مستحق على العميل/.test(s)}),R.eyesF);
T('المدير: أخطاء خطيرة',R.eyesG.some(function(s){return/أخطاء الإدخال/.test(s)}),R.eyesG);
T('الشاشة ظهرت',R.ui,R);T('بطاقات بدل الجدول',R.cards>=1&&R.tbl===0,R);T('زر الجدول يعيد الجدول',R.tbl2>=1,R.tbl2);T('تبويب نظرة شاملة في باقي التبويبات',R.boqTab,R);
T('تنبيه التكرار عند الحفظ',/مطابقة/.test(R.warnDup),R.warnDup);T('تنبيه التاريخ المستقبلي عند الحفظ',/المستقبل/.test(R.warnFut),R.warnFut);
T('المهندس لا يرى عين المالي',R.engHidesFin,R);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
