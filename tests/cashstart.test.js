// تاريخ بدء الخزن: الحركات قبل التاريخ تبقى تكلفة ومدفوعًا على المشروع ولا تدخل أرصدة الخزائن والبنوك
const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1500,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a),Z=()=>pg.waitForTimeout(250);
await ev(async()=>{S.user='a@x.com';S.role='admin';S.accounts=[{id:'co',name:'الخزينة الرئيسية',kind:'cash',opening:0},{id:'cu',name:'عهدة محمد عصام',kind:'cash',cust:1,opening:0},{id:'bk',name:'البنك الأهلي',kind:'bank',opening:0}];
 S.projects=[{id:'p1',name:'طوارئ',value:1e6,boq:[]}];S.cfg.contractors=[{id:'c1',name:'علي'}];delete S.cfg.cashStart;
 const x=(id,o)=>Object.assign({id,project_id:'p1',status:'approved'},o);
 S.txs=[x('h1',{date:'2026-10-01',type:'expense',category:'مصروفات',amount:1000,account_id:'co'}),
  x('h2',{date:'2026-11-15',type:'sub',party_id:'c1',lines:[],gross:5000,net:5000,paid:5000,account_id:'cu'}),
  x('h3',{date:'2026-11-20',type:'revenue',kind:'مستخلص جاري',amount:20000,wh:[],account_id:'bk'}),
  x('h4',{date:'2026-12-10',type:'expense',category:'مصروفات',amount:300,account_id:''}),
  {id:'h5',date:'2026-12-20',type:'transfer',from:'co',to:'cu',amount:700,status:'approved'},
  x('n1',{date:'2027-01-02',type:'expense',category:'مصروفات',amount:400,account_id:'co'}),
  x('n2',{date:'2027-01-03',type:'sub',party_id:'c1',lines:[],gross:900,net:900,paid:900,account_id:'cu'}),
  {id:'n3',date:'2027-01-04',type:'transfer',from:'co',to:'cu',amount:2000,status:'approved'}];
 for(const a of S.accounts)await dbSet('accounts',a);for(const t of S.txs)await dbSet('txs',t);perfClear();go('accounts')});await Z();
const st=()=>ev(()=>({co:accStats(acc('co')).bal,cu:accStats(acc('cu')).bal,bk:accStats(acc('bk')).bal,hist:accStats(acc('co')).hist,cost:projTotals('p1').cost,noAcc:S.txs.filter(hlNoAcc).map(t=>t.id),je:(function(){var E=jeAll(),d=0,c=0,T={};E.forEach(e=>e.lines.forEach(l=>{d+=l.d;c+=l.c;T[l.a]=(T[l.a]||0)+l.d-l.c}));return{bal:Math.abs(d-c)<0.01,co:T['T:co']||0,cu:T['T:cu']||0}})()}));
let r0=await st();
T('بلا تاريخ: كل الحركات في الأرصدة',r0.co===-1000-700-400-2000&&r0.cu===-5000+700-900+2000&&r0.bk===20000&&r0.hist===0,r0);
T('بلا تاريخ: الحركة بلا خزنة تُنبَّه',r0.noAcc.indexOf('h4')>=0,r0.noAcc);
T('بطاقة التاريخ ظاهرة',await ev(()=>!!$('cscard')&&/غير محدد/.test($('cscard').textContent)));
await ev(()=>{$('cs_d').value='2027-01-01'});await ev(()=>ACT.csSave());await Z();
T('حُفظ التاريخ',await ev(()=>S.cfg.cashStart==='2027-01-01'));
let r1=await st();
T('مع التاريخ: القديم خارج الرصيد',r1.co===-400-2000&&r1.cu===-900+2000&&r1.bk===0,r1);
T('عدد الحركات التاريخية على الخزينة',r1.hist===2,r1.hist);
T('تكلفة المشروع لم تتغير',r1.cost===r0.cost&&r1.cost>0,[r0.cost,r1.cost]);
T('القديم بلا خزنة لا يُنبَّه',r1.noAcc.indexOf('h4')<0,r1.noAcc);
T('القيود متوازنة ونقدية الخزينة = الرصيد',r1.je.bal&&Math.abs(r1.je.co-(-2400))<0.01&&Math.abs(r1.je.cu-1100)<0.01,r1.je);
await ev(async()=>{acc('co').opening=15000;await dbSet('accounts',acc('co'));perfClear()});
let r2=await st();T('الرصيد الافتتاحي في تاريخ البدء',r2.co===15000-2400,r2.co);
T('القيد الافتتاحي يحمل الرصيد',Math.abs(r2.je.co-12600)<0.01&&r2.je.bal,r2.je);
await ev(()=>go('accounts'));await Z();
let ui=await ev(()=>({card:$('cscard').textContent,acct:document.body.textContent.indexOf('قبل تاريخ البدء')>=0,recent:Array.from(document.querySelectorAll('td')).some(td=>td.textContent==='2026-10-01')}));
T('البطاقة تذكر التاريخ وعدد التاريخي',/2027-01-01/.test(ui.card)&&/4/.test(ui.card),ui.card);
T('الحساب يذكر الحركات قبل البدء',ui.acct);T('آخر الحركات بلا القديم',!ui.recent);
let stmt=await ev(()=>{var R=REPS.accStmt.run({acc:'co'});return{n:R.rows.length,dates:R.rows.map(r=>r[0]||r.c&&r.c[0])}});
T('كشف الحساب بلا القديم',JSON.stringify(stmt.dates.filter(d=>d!=='—'))==='["2027-01-02","2027-01-04"]',stmt);
// حفظ حركة قديمة جديدة لا يسأل عن رصيد سالب ولا يدخل الرصيد
await ev(async()=>{S.cfg.cashTuned=true;await saveTx({type:'expense',date:'2026-09-01',project_id:'p1',category:'مصروفات',amount:999999,account_id:'co',status:'approved'});perfClear()});
let r3=await st();T('حركة قديمة جديدة خارج الرصيد',r3.co===r2.co&&r3.cost===r2.cost+999999,[r3.co,r3.cost]);
await ev(()=>ACT.csClear());await Z();
let r4=await st();T('إلغاء التاريخ يعيد كل الحركات',!(await ev(()=>S.cfg.cashStart))&&r4.co===15000-1000-700-400-2000-999999,r4.co);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
