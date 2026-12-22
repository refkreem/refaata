const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext()).newPage();
const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await pg.waitForFunction(()=>window.S&&S.db);
const R=await pg.evaluate(()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};window.saveCfg=async()=>{};
S.accounts=[{id:'bk',name:'البنك',kind:'bank',opening:1000000},{id:'ks',name:'خزينة',kind:'cash',opening:50000}];
S.projects=[{id:'p1',name:'مشروع تجريبي',value:2000000,advance:0,boq:[{id:'b1',code:'1',name:'بند أعمال دهانات',unit:'م2',qty:100,price:5000},{id:'b2',code:'2',name:'بند أعمال سباكة',unit:'بند',qty:1,price:300000}]}];
S.cfg.contractors=[{id:'c1',name:'مقاول دهانات'}];S.cfg.suppliers=['السويدي'];S.cfg.workers=[{name:'عامل1'}];
const T=[
{id:'t1',type:'sub',project_id:'p1',party_id:'c1',date:'2026-10-05',no:'1',lines:[{name:'دهان',qty:50,qty_prev:0,price:300,boq_id:'b1'}],gross:15000,prior_paid:0,net:15000,paid:10000,paid_set:true,account_id:'bk'},
{id:'t2',type:'purchase',project_id:'p1',supplier:'السويدي',date:'2026-10-06',cat:'كهرباء',lines:[{item:'كابل',unit:'م',qty:100,price:50,boq_id:'b2'}],total:5700,vat:700,paid:5700,paid_set:true,account_id:'bk'},
{id:'t3',type:'purchase',to_stock:true,project_id:'',supplier:'السويدي',date:'2026-10-07',cat:'خامات',lines:[{item:'أسمنت',unit:'كيس',qty:10,price:100}],total:1000,vat:0,paid:0,paid_set:true},
{id:'t4',type:'stock',kind:'out',project_id:'p1',date:'2026-10-08',item:'أسمنت',qty:4,unit:'كيس',amount:400,boq_id:'b1'},
{id:'t5',type:'labor',project_id:'p1',date:'2026-10-09',rows:[{name:'عامل1',work:'دهان',total:3000,boq_id:'b1'}],total:3000,net:3000,account_id:'ks'},
{id:'t6',type:'expense',project_id:'p1',boq_id:'b1',date:'2026-10-10',category:'نقل',amount:800,account_id:'ks'},
{id:'t7',type:'expense',project_id:'p1',indirect:1,date:'2026-10-11',category:'ضيافة',amount:300,account_id:'ks'},
{id:'t8',type:'expense',project_id:null,date:'2026-10-12',category:'إيجار',amount:2000,account_id:'bk'},
{id:'t9',type:'revenue',project_id:'p1',date:'2026-10-20',kind:'مستخلص جاري',amount:100000,account_id:'bk',wh:[{k:'ret',amt:5000},{k:'tax',amt:3000}]},
{id:'t10',type:'revenue',project_id:'p1',date:'2026-10-21',kind:'دفعة مقدمة',amount:50000,account_id:'bk'},
{id:'t11',type:'transfer',date:'2026-10-22',from:'bk',to:'ks',amount:20000},
{id:'t12',type:'expense',project_id:'p1',refund:1,date:'2026-10-23',category:'تأمين ابتدائي (مسترد)',amount:10000,account_id:'bk'}
].map(t=>Object.assign({status:'approved'},t));
S.txs=T;perfClear&&perfClear();
const out={};
const P=projTotals('p1');out.projCost=P.cost;out.projRev=P.revenue;
const atoms=costAtoms({project:'p1'});out.atomsSum=atoms.reduce((a,x)=>a+x.amount,0);
out.byGroup={};atoms.forEach(a=>out.byGroup[a.group]=(out.byGroup[a.group]||0)+a.amount);
const cm=costModel();S.lf.costs={project:'p1'};out.costPage=costModel().total;
const E=jeAll();let d=0,c=0;E.forEach(e=>e.lines.forEach(l=>{d+=l.d;c+=l.c}));out.jeBal=[Math.round(d),Math.round(c)];
const B=glBal(E,{project:'p1'});let costAcc=0,revAcc=0;Object.keys(B).forEach(a=>{const i=acctInfo(a);if(!i)return;if(i.t==='C'||i.t==='X')costAcc+=B[a].d-B[a].c;if(i.t==='R')revAcc+=B[a].c-B[a].d});out.jeCost=Math.round(costAcc);out.jeRev=Math.round(revAcc);
out.bk=accStats(S.accounts[0]).bal;out.ks=accStats(S.accounts[1]).bal;
// دفتر البنك من القيود
const GB=glBal(E,{});const cashJ=a=>{const i=Object.keys(GB).filter(k=>{const x=acctInfo(k);return x&&/البنك/.test(x.n)});return i.map(k=>[k,GB[k].d-GB[k].c])};out.bkJ=cashJ();
out.sup=supplierLedger('السويدي');out.itemUse1=itemUse('p1','b1');out.itemUse2=itemUse('p1','b2');
out.unlinked=atoms.filter(a=>!a.boq_id).reduce((a,x)=>a+x.amount,0);
out.ipc=projIpc('p1');
out.hl=typeof hlAll==='function'?hlAll().map(x=>x.t||x.title||x.msg||JSON.stringify(x).slice(0,80)):[];
out.exp=expCost(S.projects[0]);out.pval=pval(S.projects[0]);
return out});

T('تكلفة المشروع = مجموع سطور التكلفة = صفحة التكاليف',R.projCost===R.atomsSum&&R.projCost===R.costPage,R);
T('تكلفة المشروع = حسابات التكلفة في دفتر القيود (بما فيها صرف المخزن)',R.projCost===R.jeCost,R);
T('إيراد المشروع = حسابات الإيراد في القيود',R.projRev===R.jeRev,R);
T('ميزان القيود متوازن',R.jeBal[0]===R.jeBal[1],R.jeBal);
T('رصيد البنك في الحركات = رصيده في القيود',Math.round(R.bk)===Math.round(R.bkJ[0][1]),R);
T('استقطاع الضريبة تكلفة والمحتجز والتأمين المسترد لا',R.byGroup['مصروفات غير مباشرة']+(R.byGroup['معدات ونقل']||0)===4100&&R.ipc.retHeld===5000,R);
T('مورد المخزن: إجمالي وسداد ورصيد',R.sup.total===6700&&R.sup.bal===1000,R.sup);
T('المحصّل الصافي والمستحق',R.ipc.coll===92000&&R.ipc.due===0,R.ipc);
T('لا أخطاء ولا تنبيهات صحة',!errs.length&&R.hl.length===0,[errs,R.hl]);
console.log('نجح',ok,'فشل',bad);await b.close()})();
