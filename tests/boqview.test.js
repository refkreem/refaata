const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1280,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const r=await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.projects=[{id:'o1',name:'مشروع آخر',value:1000000,boq:[{id:'x1',name:'دهان بلاستيك',unit:'م2',qty:10,price:100}],created:'2026-01-01'}];S.txs=[];S.accounts=[];
 await ACT.gdLoad();var P=S.projects.find(p=>p.demo);
 // بنود إضافية متنوعة للتصنيف
 P.boq.push({id:'demo_b6',name:'توريد وتركيب سيراميك حمامات',unit:'م2',qty:50,price:500},{id:'demo_b7',name:'دهان بلاستيك أكريليك',unit:'م2',qty:200,price:100},{id:'demo_b8',name:'توريد وتركيب جرانيت درجات',unit:'م',qty:30,price:1500});
 var o={};S.vp=P.id;S.tab='boq';S.boqView='cost';go('projects',P.id,'boq');var t=document.querySelector('#main').innerText;
 o.cost=/التكلفة الفعلية/.test(t)&&/تسبق الإنجاز|تجاوز|سليم|لم يبدأ/.test(t);o.rows=document.querySelectorAll('#main tr.rgood,#main tr.rwarn,#main tr.rbad,#main tr.rgrey').length;
 S.boqView='trade';go('projects',P.id,'boq');var t2=document.querySelector('#main').innerText;o.trades=['سيراميك','دهانات','جرانيت'].every(k=>t2.includes(k))&&document.querySelectorAll('#main details.tgc').length>=4;
 ACT.boqTx('demo_b2');o.tx=/حركات البند/.test(document.querySelector('#modal').innerText)&&/مشتريات/.test(document.querySelector('#modal').innerText);document.querySelector('#modal').classList.remove('show');
 // التكاليف: فلتر نوع الأعمال
 S.lf.costs={trade:'أعمال معالجة خرسانة'};go('costs');var n0=costModel().atoms.length;S.lf.costs={trade:'أخرى (غير مصنّفة)'};var n1=costModel().atoms.length;S.lf.costs={q:'جبس'};var qa=costModel().atoms.length;S.lf.costs={};var all=costModel().atoms.length;
 o.f={n0:n0,n1:n1,qa:qa,all:all};
 go('revenues');o.rev=!!document.querySelector('#main tr.rwarn');
 // تركيز على مشروع
 var cnt=S.projects.length;ACT.focusPid('o1');o.foc={p:S.projects.length,t:S.txs.every(t=>t.project_id==='o1'||!t.project_id),bar:!!document.querySelector('[data-focus]')};
 ACT.focusPid('');o.back={p:S.projects.length,cnt:cnt,txs:S.txs.length};return o});
T('عرض التكلفة لكل بند',r.cost&&r.rows>=5,r);T('ملخص الأنواع',r.trades,r);T('حركات البند',r.tx,r);
T('فلتر النوع/البحث يقلّل السطور',r.f.qa>0&&r.f.qa<r.f.all&&r.f.n0===0,r.f);T('تلوين الإيرادات',r.rev,r);
T('التركيز يخفي المشاريع الأخرى',r.foc.p===1&&r.foc.t&&r.foc.bar,r.foc);T('الإلغاء يعيد الكل',r.back.p===r.back.cnt&&r.back.txs>0,r.back);
console.log('نجح '+ok+' فشل '+bad);await b.close();process.exit(bad?1:0)})();
