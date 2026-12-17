const { chromium } = require('playwright');
/* كشف الخميس: إجماليات المقاولين + العمال (مع السهرات غير المحسوبة) + العهدة، الاستبعاد والتعديل اليدوي، الفلاتر، Excel */
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext()).newPage();let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;console.log(c?'  ✔':'  ✘',n,c?'':JSON.stringify(x))};
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',async d=>{await d.accept()});
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file:///home/claude/refaata/index.html');await pg.waitForFunction(()=>window.S&&S.db);
await pg.evaluate(()=>{saveCfg=async function(){return true};S.role='admin';
 S.projects=[{id:'p1',name:'مشروع أ',boq:[]},{id:'p2',name:'مشروع ب',boq:[]}];S.cfg.contractors=[{id:'c1',name:'مقاول ألوميتال',trade:''},{id:'c2',name:'مقاول محارة',trade:''}];
 S.accounts=[{id:'a0',name:'الخزينة',kind:'cash',opening:0},{id:'ac',name:'عهدة المهندس',kind:'cash',cust:true,opening:1000}];
 var w='2026-12-16';function sub(id,pid,con,G,P,cust,B){return{id:id,type:'sub',cum:true,status:'approved',date:w,project_id:pid,party_id:con,cum_value:G,gross:P>0?G-P:G,paid:0,paid_set:true,sheet_cust:cust,sheet_G:G,sheet_P:P,sheet_due:B+cust,sheet_calc_due:G-P,imp_batch:'x',lines:[],imp_items:[{d:'بند',v:G,p:P,due:G-P,c:cust,b:B}]}}
 S.txs=[sub('s1','p1','c1',2040,0,40,2000),sub('s2','p2','c1',2040,0,40,2000),sub('s3','p1','c2',10000,9000,0,1000),
  {id:'l1',type:'labor',status:'approved',date:w,from:'2026-12-10',to:w,project_id:'p1',account_id:'',rows:[
   {name:'عامل 1',mode:'day',rate:400,days:5,ot_n:2,ot_v:250,sh_n:0,sh_v:350,sheet_total:2000,calc_total:2500,gross:2000,ded:0,adv:0,total:2000,net:2000},
   {name:'عامل 2',mode:'day',rate:300,days:6,ot_n:0,ot_v:150,sh_n:0,sh_v:300,sheet_total:1800,calc_total:1800,gross:1800,ded:0,adv:100,total:1800,net:1700}],total:3800,adv:100,net:3700},
  {id:'t1',type:'transfer',status:'approved',date:'2026-12-12',from:'a0',to:'ac',amount:500,custody:true},
  {id:'e1',type:'expense',status:'approved',date:'2026-12-14',category:'خامات',project_id:'p2',amount:300,account_id:'ac'},
  {id:'v1',type:'adv',kind:'worker',status:'approved',date:'2026-12-15',party:'عامل 2',amount:100,account_id:'ac'}];perfClear();S.thu.week='';go('thu')});
const t=await pg.evaluate(()=>{var D=thuData('2026-12-16'),T=thuTot(D.L);return{T:T,cu:{open:D.cu.open,inn:D.cu.inn,out:D.cu.out,close:D.cu.close},bc:thuByCon(D.L).map(x=>[x.who,x.pay,x.np])}});
T('صافي المقاولين = 2000 + 2000 + 1000',t.T.c===5000,t.T);
T('العمال بالسهرات غير المحسوبة: (2500) + (1800 − سلفة 100)',t.T.w===4200&&t.T.ot===500,t.T);
T('الإجمالي العام 9200',t.T.pay===9200,t.T);
T('إجمالي المقاول على مشروعين',t.bc[0][0]==='مقاول ألوميتال'&&t.bc[0][1]===4000&&t.bc[0][2]===2,t.bc);
T('العهدة: 1000 + 500 − 400 = 1100',t.cu.open===1000&&t.cu.inn===500&&t.cu.out===400&&t.cu.close===1100,t.cu);
T('الشاشة تعرض لوحة الإجماليات وتبويب مركز الصرف',await pg.evaluate(()=>{var m=document.getElementById('main').innerHTML;return m.includes('لوحة الإجماليات')&&m.includes('إجمالي حساب كل مقاول')&&m.includes('wktabs')}));
T('مدرجة في الشاشات الرئيسية',await pg.evaluate(()=>HUBS.some(h=>h.v.indexOf('thu')>=0)&&MENU.some(m=>m[0]==='thu')));
const off=await pg.evaluate(()=>{S.thu.ot=false;var x=thuTot(thuData('2026-12-16').L).w;S.thu.ot=true;return x});
T('إيقاف احتساب السهرات يرجع لإجمالي الشيت',off===3700,off);
const ex=await pg.evaluate(async()=>{var D=thuData('2026-12-16'),k=D.C.filter(o=>o.pid==='p2')[0].key;ACT.thuEx(k);await new Promise(r=>setTimeout(r,50));var a=thuTot(thuData('2026-12-16').L).pay;ACT.thuEx(k);await new Promise(r=>setTimeout(r,50));return[a,thuTot(thuData('2026-12-16').L).pay]});
T('الاستبعاد ثم الإرجاع',ex[0]===7200&&ex[1]===9200,ex);
const adj=await pg.evaluate(async()=>{var D=thuData('2026-12-16'),o=D.W.filter(o=>o.who==='عامل 2')[0];ACT.thuAdj(o.key);document.getElementById('thuAv').value='1800';document.getElementById('thuAw').value='السلفة لم تُخصم';await ACT.msave();var D2=thuData('2026-12-16');return[thuTot(D2.L).pay,D2.notes.some(n=>n.indexOf('تعديل يدوي')>=0)]});
T('التعديل اليدوي بسبب يظهر في الإجمالي والملاحظات',adj[0]===9300&&adj[1],adj);
const fl=await pg.evaluate(()=>{S.thu.project='p2';var a=thuTot(thuFilter(thuData('2026-12-16'))).pay;S.thu.project='';S.thu.party='__w';var b=thuTot(thuFilter(thuData('2026-12-16'))).pay;S.thu.party='';return[a,b]});
T('الفلتر بالمشروع وبالعمال فقط',fl[0]===2000&&fl[1]===4300,fl);
const sh=await pg.evaluate(()=>thuSheets(thuData('2026-12-16')).map(s=>s.name));
T('أوراق Excel كاملة',['الملخص','حسب المشروع','حسب المقاول','مقاول × مشروع','مستحقات المقاولين','أجور العمال','العهدة','ملخص العهدة','ملاحظات المراجعة'].every(n=>sh.indexOf(n)>=0),sh);
console.log(ok+' نجح، '+bad+' فشل');await b.close();process.exit(bad?1:0)})();
