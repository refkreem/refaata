// حماية المال: عهد غير مسوّاة، دفع مكرر/زائد، إكراميات مرتفعة وقفزات، صرف بعد الاستلام، ذمم محسوبة تكلفة، الحدود قابلة للتعديل
const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const R=await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';window.toast=function(){};S.cfg.guard={min:0};var d=function(n){var x=new Date();x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
 S.accounts=[{id:'bk',name:'بنك',kind:'bank',opening:1e6},{id:'cu',name:'عهدة محمد',kind:'cash',cust:1,opening:0}];S.cfg.contractors=[{id:'c1',name:'م'}];
 S.projects=[{id:'p1',name:'أ',value:1e6,start:d(-800),months:6,boq:[]},{id:'p2',name:'ب',boq:[]}];
 var tx=[{id:'f1',type:'transfer',date:d(-60),from:'bk',to:'cu',amount:50000,custody:1,status:'approved'},
  {id:'e1',type:'expense',date:d(-50),project_id:'p1',category:'مقاول',desc:'أعمال',amount:100000,account_id:'bk',status:'approved'},
  {id:'e2',type:'expense',date:d(-40),project_id:'p1',category:'إكرامية',desc:'إكرامية أمن',amount:9000,account_id:'cu',status:'approved'},
  {id:'e3',type:'expense',date:d(-40),project_id:'p1',category:'إكرامية',desc:'إكرامية أمن',amount:9000,account_id:'cu',status:'approved'},
  {id:'e4',type:'expense',date:d(-5),project_id:'p1',category:'ضيافة',desc:'ضيافة',amount:500,account_id:'cu',status:'pending'},
  {id:'e5',type:'expense',date:d(-30),project_id:'p2',category:'سلفة',desc:'سلفة العامل حسن',amount:2000,account_id:'bk',status:'approved'}];
 /* قفزة شهرية في الضيافة */
 for(var i=1;i<=5;i++)tx.push({id:'s'+i,type:'expense',date:d(-30*i-70),project_id:'p1',category:'ضيافة',desc:'ضيافة شهر '+i,amount:1000,account_id:'bk',status:'approved'});
 S.txs=tx;perfClear();var G=gdCalc(),o={};
 o.cust=G.cust.map(function(x){return x.a.name+':'+Math.round(x.bal)+':'+x.w.length});o.dup=G.dup.map(function(x){return x.p.id+':'+x.c.amt});
 o.gift=G.gift.map(function(x){return x.p.id+':'+Math.round(x.gp)+':'+x.spk.length});o.cut=G.cut.map(function(x){return x.p.id+':'+Math.round(x.exc)});
 o.stop=G.stop.map(function(x){return x.p.id+':'+x.n});o.non=G.noncost.map(function(x){return x.p.id+':'+x.c.amt});
 go('guard');var m=document.getElementById('main').textContent;o.ui=['حماية المال','العهد غير المسوّاة','دفع مكرر','ما يمكن الاستغناء عنه','الحدود المستخدمة'].map(function(s){return m.indexOf(s)>=0});
 o.inHub=HUBS.filter(function(h){return h.id==='h7'})[0].v.indexOf('guard')>=0;
 document.getElementById('gd_gift').value='50';document.getElementById('gd_ind').value='90';await ACT.gdSave();var G2=gdCalc();o.after=G2.cut.length+':'+S.cfg.guard.gift;
 o.txsSame=S.txs.length===tx.length;var t=0;S.projects.forEach(function(p){t+=projTotals(p.id).cost});o.cost=t;
 return o});
console.log(JSON.stringify(R));
T('عهدة بها رصيد قديم ومعلّق',R.cust.length===1&&/عهدة محمد:32000:2/.test(R.cust[0]),R.cust);
T('إكرامية مكررة',R.dup.indexOf('p1:9000')>=0,R.dup);
T('نسبة الإكراميات مرتفعة',R.gift.some(function(x){return/^p1:/.test(x)}),R.gift);
T('ما يمكن تخفيضه محسوب',R.cut.some(function(x){return/^p1:\d+/.test(x)&&+x.split(':')[1]>0}),R.cut);
T('صرف بعد الاستلام النهائي',R.stop.some(function(x){return/^p1:/.test(x)}),R.stop);
T('سلفة محسوبة تكلفة',R.non.indexOf('p2:2000')>=0,R.non);
T('الشاشة كاملة وفي تبويب المالية',R.ui.every(Boolean)&&R.inHub,R);
T('الحدود تتعدل وتُحفظ',R.after==='0:50',R.after);
T('لا تغيير في الحركات ولا التكلفة',R.txsSame&&R.cost===100000+18000+5000+2000,R.cost);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
