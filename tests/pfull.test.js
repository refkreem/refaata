const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[{id:'bk',name:'بنك',kind:'bank',opening:1e7}];S.cfg.contractors=[{id:'c1',name:'محمد الكهربائي'},{id:'c2',name:'علي الجبس'}];
 S.projects=[{id:'p1',name:'مبنى الطالبات',value:5e6,boq:[{id:'b1',code:'1',name:'كهرباء',group:'أعمال كهربائية',unit:'م',qty:1,price:1}]},{id:'p2',name:'آخر',boq:[]}];
 S.txs=[
 {id:'t1',type:'sub',date:'2025-11-20',project_id:'p1',party_id:'c1',lines:[{name:'نقاط إنارة',boq_id:'b1',qty:10,qty_prev:0,price:1000}],gross:10000,prior_paid:0,net:10000,paid:4000,status:'approved'},
 {id:'t2',type:'payment',kind:'contractor',date:'2025-12-05',project_id:'p1',party_id:'c1',amount:3000,status:'approved'},
 {id:'t3',type:'sub',date:'2025-07-10',project_id:'p1',party_id:'c2',lines:[{name:'جبس',qty:5,qty_prev:0,price:2000}],gross:10000,prior_paid:0,net:10000,paid:10000,status:'approved'},
 {id:'t4',type:'purchase',date:'2025-08-01',project_id:'p1',supplier:'مورد س',lines:[{item:'اسمنت',qty:1,price:7000}],total:7000,vat:0,paid:7000,status:'approved'},
 {id:'t5',type:'expense',date:'2025-09-01',project_id:'p1',category:'نقل',amount:500,indirect:1,status:'approved'},
 {id:'t6',type:'purchase',date:'2025-10-01',project_id:'p1',supplier:'مورد ص',lines:[{item:'بويات',qty:1,price:2500}],total:2500,vat:0,paid:0,status:'pending',imp_missing:['x']},
 {id:'t7',type:'revenue',date:'2025-10-15',project_id:'p1',kind:'مستخلص جاري',amount:50000,wh:[],status:'approved'},
 {id:'t8',type:'expense',date:'2025-10-15',project_id:'p2',category:'اخرى',amount:999,status:'approved'}];
 S.pf={pid:'p1',who:'',from:'',to:'',st:''};go('pfull')});await pg.waitForTimeout(300);
const k=await ev(()=>{const R=pfRows(S.pf);return{n:R.length,ok:R.filter(r=>!r.pend).reduce((s,r)=>s+r.cost,0),pend:R.filter(r=>r.pend).reduce((s,r)=>s+r.cost,0),rev:R.reduce((s,r)=>s+r.rev,0),other:R.some(r=>r.t.project_id!=='p1')}});
T('7 حركات للمشروع كل التواريخ ولا حركة من مشروع آخر',k.n===7&&!k.other,k);
T('تكلفة معتمدة = 10000+10000+7000+500',k.ok===27500,k);T('المعلّق منفصل 2500',k.pend===2500,k);T('الإيراد 50000',k.rev===50000,k);
T('الشاشة ظهرت بالأطراف والتغطية',await ev(()=>document.body.innerText.includes('محمد الكهربائي')&&document.body.innerText.includes('مورد ص')&&document.body.innerText.includes('تغطية البيانات')));
await ev(()=>{S.pfParties.forEach((o,i)=>{if(o.l==='محمد الكهربائي')ACT.pfWho(String(i))})});await pg.waitForTimeout(150);
T('تصفية طرف: مستخلصه ودفعته فقط',await ev(()=>pfRows(Object.assign({},S.pf)).length)===2);
await ev(()=>{S.pf.who='';S.pf.from='2025-11-01';S.pf.to='2025-11-30';render()});await pg.waitForTimeout(150);
T('نطاق التاريخ',await ev(()=>pfRows(S.pf).length)===1);
await ev(()=>{S.pf.from='';S.pf.to='';S.pf.st='pend';render()});await pg.waitForTimeout(150);
T('المعلّقة فقط',await ev(()=>pfRows(S.pf).length)===1);

// فحص التكلفة: تحميل مزدوج بين استيراد أسبوعي والسجل المجمّع
await ev(()=>{S.txs=[{id:'w1',type:'purchase',date:'2026-10-07',project_id:'p1',supplier:'م',lines:[{item:'x',qty:1,price:5000}],total:5000,paid:5000,imp_batch:'أسبوع 2026-10-09',status:'approved'},{id:'l1',type:'purchase',date:'2026-10-07',project_id:'p1',supplier:'م',lines:[{item:'x',qty:1,price:5000}],total:5000,paid:5000,imp_batch:'سجل مجمّع 2026-10',status:'approved'},{id:'l2',type:'purchase',date:'2026-10-08',project_id:'p1',supplier:'ن',lines:[{item:'y',qty:1,price:700}],total:700,paid:700,imp_batch:'سجل مجمّع 2026-10',status:'approved'}];S.pf={pid:'p1',from:'',to:'',st:'',who:''};go('pfull')});
await pg.waitForTimeout(200);
T('فحص التكلفة يكشف التكرار',await ev(()=>/مجموعة حركات متطابقة/.test(document.querySelector('#main').innerText)&&pfDupGroups('p1').length===1));
await ev(()=>ACT.pfDedup('p1'));await pg.waitForTimeout(300);
T('حُذفت نسخة السجل المجمّع المكررة فقط',await ev(()=>S.txs.map(t=>t.id).sort().join()==='l2,w1'&&(S.cfg.trash||[]).some(x=>/تكرارات/.test(x.k))),await ev(()=>S.txs.map(t=>t.id)));
console.log('نجح '+ok+' فشل '+bad);await b.close();process.exit(bad?1:0)})();
