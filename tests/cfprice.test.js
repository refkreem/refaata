const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.cfg.contractors=[{id:'c1',name:'م. علي',trade:'جبس'}];
 S.projects=[{id:'p1',name:'مشروع أ',value:1e6,boq:[{id:'b1',name:'جبس',unit:'م2',qty:100,price:500}],conItems:[{id:'i1',con:'c1',name:'جبس سقف',unit:'م2',price:100,boq_id:'b1'},{id:'i2',con:'c1',name:'دهان',unit:'م2',price:50}]},{id:'p2',name:'مشروع ب',value:1,boq:[],conItems:[{id:'j1',con:'c1',name:'جبس سقف',unit:'م2',price:100}]}];S.txs=[];
 S.cf={pid:'p1',con:'c1',tab:2};go('conflow')});
T('زر تحديث الأسعار',await ev(()=>!!document.querySelector('[data-a=cfPrices]')));
await ev(()=>ACT.cfPrices());await pg.fill('#pp_pct','10');await pg.click('[data-a=cfPPct]');
T('نسبة 10% تحسب 110 و55',await ev(()=>[...document.querySelectorAll('.pp_n')].map(e=>e.value).join()==='110,55'));
await pg.click('#msaveBtn');await pg.waitForTimeout(300);
const r=await ev(()=>({p1:proj('p1').conItems.map(i=>i.price),p2:proj('p2').conItems[0].price,h:proj('p1').conItems[0].hist.length}));
T('تغيّرت أسعار المشروع الأول فقط',r.p1.join()==='110,55'&&r.p2===100&&r.h===1,r);
// وضع بند جديد
await ev(()=>ACT.cfPrices());await pg.fill('.pp_n >> nth=0','120');await pg.selectOption('#pp_m','new');await pg.click('#msaveBtn');await pg.waitForTimeout(300);
const r2=await ev(()=>proj('p1').conItems.map(i=>i.name+':'+i.price));
T('بند جديد بالسعر الجديد والقديم باقٍ',r2.length===3&&r2[0].endsWith(':110')&&/سعر/.test(r2[2])&&r2[2].endsWith(':120'),r2);
// السعر الافتراضي في المستخلص التالي
await ev(()=>{var p=proj('p1');p.conItems=p.conItems.slice(0,2);p.conItems[0].price=110;p.conItems[0].price_upd='2026-12-01';S.txs.push({id:'s1',type:'sub',status:'approved',date:'2026-11-20',project_id:'p1',party_id:'c1',no:1,cum:true,cum_value:5000,cert_lines:[{id:'i1',q:50,p:100,name:'جبس سقف'}],net:5000,paid:0});S.cf.tab=3;S.cf.edit='';go('conflow')});
const pr=await ev(()=>document.querySelector('#cf_tbl tr[data-i=i1] .cfp').value);
T('المستخلص القادم يقترح السعر الجديد 110',pr==='110',pr);
console.log('نجح '+ok+' فشل '+bad);await b.close();process.exit(bad?1:0)})();
