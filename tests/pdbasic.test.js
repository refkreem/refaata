// أساسيات المشروع: نموذج داخل «نظرة شاملة» + اقتراحات من الحركات + حفظ اختياري
const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const R=await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';window.toast=function(m){window.__t=m};S.accounts=[{id:'bk',name:'بنك',kind:'bank',opening:1e6}];S.cfg.customers=[{id:'cu1',name:'جامعة القاهرة'}];
 var d=function(n){var x=new Date();x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
 S.projects=[{id:'p1',name:'مشروع بلا بيانات',boq:[]},{id:'p2',name:'مكتمل',value:100,client:'x',start:d(-10),months:2,expected_cost:70,exp_manual:true,boq:[{id:'b',name:'x',qty:1,price:100}]}];
 S.txs=[{id:'a',type:'expense',date:d(-200),project_id:'p1',category:'نقل',desc:'نقل',amount:100,status:'approved'},{id:'b',type:'expense',date:d(-20),project_id:'p1',category:'نقل',desc:'نقل',amount:50,status:'approved'},{id:'c',type:'expense',date:d(30),project_id:'p1',category:'نقل',desc:'مستقبل',amount:5,status:'approved'}];
 perfClear();var o={};go('projects','p1','dash');var m=document.getElementById('main');
 o.form=!!document.getElementById('pb_value')&&!!document.getElementById('pb_start')&&!!document.getElementById('pb_months')&&!!document.getElementById('pb_client');
 o.emptyInputs=document.getElementById('pb_start').value===''&&document.getElementById('pb_months').value==='';var bt=m.querySelector('[data-a=pbUse][data-p^=pb_start]');ACT.pbUse(bt.dataset.p);o.startSug=document.getElementById('pb_start').value;ACT.pbUse(m.querySelector('[data-a=pbUse][data-p^=pb_months]').dataset.p);o.monSug=document.getElementById('pb_months').value;o.first=d(-200);
 /* حفظ فارغ لا يغيّر شيئًا */
 document.getElementById('pb_start').value='';document.getElementById('pb_months').value='';await ACT.pbSave('p1');o.emptyMsg=window.__t;o.unchanged=!S.projects[0].start&&!S.projects[0].value;
 go('projects','p1','dash');document.getElementById('pb_value').value='2000000';document.getElementById('pb_client').value='جهة جديدة';await ACT.pbSave('p1');
 var p=S.projects[0];var B=pdCalc('p1');o.bAss=B.bAss&&B.B===0;o.saved={v:p.value,c:p.client,start:p.start||'',months:p.months||0,exp:p.expected_cost,cust:S.cfg.customers.length};
 go('projects','p1','dash');o.formAfter=!!document.getElementById('pb_value');o.startStill=!!document.getElementById('pb_start');
 go('projects','p2','dash');o.noFormFull=!document.getElementById('pb_value')&&!document.getElementById('pb_start');
 S.role='engineer';PD_M.v=-5;go('projects','p1','dash');o.engNoForm=!document.getElementById('pb_start');S.role='admin';
 go('projdata');var e=document.querySelector('input.pd[data-k=start][data-id=p1]');ACT.pbFillStart();o.fill=e?e.value:'none';o.notSaved=!S.projects[0].start;
 return o});
console.log(JSON.stringify(R));
T('النموذج يظهر بالخانات الناقصة',R.form,R);T('اقتراح البدء = أول حركة (لا المستقبلية)',R.startSug===R.first,R);T('اقتراح مدة',+R.monSug>=6,R.monSug);
T('حفظ فارغ لا يغيّر شيئًا',R.unchanged&&/اختيارية/.test(R.emptyMsg),R);
T('حفظ القيمة والعميل بلا ميزانية مفترضة وبلا حفظ المقترح الذي لم يُضغط',R.saved.v===2000000&&R.saved.c==='جهة جديدة'&&!(R.saved.exp>0)&&R.saved.cust===2&&!R.saved.start&&!R.saved.months,R.saved);T('الخانات فارغة والمقترح زر',R.emptyInputs,R);T('الميزانية غير محددة بدل 75% مفترض',R.bAss,R);
T('الخانات المحفوظة تختفي والباقي يبقى',!R.formAfter&&R.startStill,R);T('لا نموذج لمشروع مكتمل',R.noFormFull,R);T('المهندس لا يرى النموذج',R.engNoForm,R);
T('بيانات المشاريع: اقتراح البدء بلا حفظ',R.fill!=='none'&&R.notSaved,R);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
