// عين المهندس: تقدم الأبواب، البنود التي تحتاج تدخلًا، المراحل، التقارير اليومية
const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const R=await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';window.toast=function(){};S.accounts=[{id:'bk',name:'بنك',kind:'bank',opening:1e6}];S.cfg.contractors=[{id:'c1',name:'م'}];
 var d=function(n){var x=new Date();x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
 S.projects=[{id:'p1',name:'ر',value:1e6,months:6,start:d(-90),client:'x',boq:[
  {id:'b1',code:'1',name:'كابلات',group:'كهرباء',unit:'م',qty:100,price:1000,cost_price:600},
  {id:'b2',code:'2',name:'لوحات',group:'كهرباء',unit:'عدد',qty:10,price:5000,cost_price:3000},
  {id:'b3',code:'3',name:'دهان',group:'تشطيبات',unit:'م2',qty:100,price:200,cost_price:100}],
  plan:[{id:'ph1',name:'تمديدات',start:d(-90),end:d(-10),boq:['b1']}]}];
 S.txs=[{id:'g1',type:'progress',date:d(-5),project_id:'p1',boq_id:'b1',qty:20,status:'approved'},
  {id:'u1',type:'purchase',date:d(-30),project_id:'p1',supplier:'س',lines:[{item:'كابل',boq_id:'b1',qty:1,price:50000}],total:50000,vat:0,paid:50000,account_id:'bk',status:'approved'},
  {id:'u2',type:'purchase',date:d(-2),project_id:'p1',supplier:'س',lines:[{item:'دهان',boq_id:'b3',qty:1,price:15000}],total:15000,vat:0,paid:15000,account_id:'bk',status:'approved'}];
 S.sitereps=[{id:'r1',pid:'p1',date:d(-20),status:'approved',manpower:[{count:8}],delays:'تأخر توريد الكابلات'},{id:'r2',pid:'p1',date:d(-15),status:'rejected',manpower:[{count:4}]}];
 perfClear();var E=peItems(S.projects[0]),o={};
 o.groups=E.groups.map(function(g){return g.g+':'+Math.round(g.ev)+'/'+Math.round(g.val)+':'+Math.round(g.cost)+'/'+Math.round(g.bud)+':'+g.noProg});
 o.items=E.items.map(function(x){return x.b.id+':'+x.sev});
 var r=pdCalc('p1');o.eyes=r.eyes.E.map(function(x){return x.t.replace(/<[^>]+>/g,'')});
 go('projects','p1','dash');var m=document.getElementById('main').textContent;o.ui=['تقدم الأعمال لكل باب','بنود تحتاج تدخلًا','مراحل الجدول الزمني','تمديدات','متابعة الموقع والجودة','تأخر توريد الكابلات'].map(function(s){return m.indexOf(s)>=0});
 S.projects[0].plan=[];S.sitereps=[];perfClear();go('projects','p1','dash');m=document.getElementById('main').textContent;o.empty=m.indexOf('لا توجد مراحل زمنية')>=0&&m.indexOf('لا توجد تقارير يومية')>=0;
 var t0=performance.now();for(var i=0;i<20;i++)go('projects','p1','dash');o.ms=Math.round((performance.now()-t0)/20);
 return o});
console.log(JSON.stringify(R));
T('الأبواب: كهرباء إنجاز 20,000 من 150,000 وصرف 50,000 من 90,000',R.groups[0]==='كهرباء:20000/150000:50000/90000:0',R.groups);
T('تشطيبات: صرف بلا كميات',R.groups[1]==='تشطيبات:0/20000:15000/10000:1',R.groups);
T('بند الدهان تجاوز المقدر (خطير) وبند الكابلات الصرف يسبق التنفيذ',R.items.indexOf('b3:3')>=0&&R.items.indexOf('b1:2')>=0,R.items);
T('الشاشة تعرض كل الأقسام',R.ui.every(Boolean),R.ui);T('رسائل عند غياب المراحل والتقارير',R.empty,R);
T('استنتاج: تقرير مرفوض وبند بلا كميات',R.eyes.some(function(s){return/مرفوض/.test(s)})&&R.eyes.some(function(s){return/بلا كميات/.test(s)}),R.eyes);
T('سرعة الرسم أقل من 100ms',R.ms<100,R.ms);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
