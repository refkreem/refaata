const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext()).newPage();
const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const R=await pg.evaluate(()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};window.saveCfg=async()=>{};window.dbSet=async()=>true;
S.accounts=[{id:'bk',name:'البنك',kind:'bank',opening:1e6}];
S.projects=[{id:'p1',name:'مشروع ذكي',value:1e6,boq:[
 {id:'b1',code:'1',name:'بياض',unit:'م2',qty:100,price:100,cost_price:80},   // سعر أقل من المعتاد 120-450 + بيع قريب من التكلفة
 {id:'b2',code:'2',name:'دهانات',unit:'م2',qty:100,price:200,cost_price:100},
 {id:'b3',code:'3',name:'خرسانة عادية',unit:'م3',qty:10,price:2500,cost_price:2000}]}];
const ex=(id,bid,amt)=>({id:id,type:'expense',project_id:'p1',boq_id:bid,date:'2026-10-01',category:'نقل',amount:amt,status:'approved'});
const pu=(id,bid,pr)=>({id:id,type:'purchase',project_id:'p1',supplier:'س',date:'2026-10-0'+(id.slice(1)%9+1),cat:'خامات',lines:[{item:'أسمنت بورتلاند',unit:'كيس',qty:10,price:pr,boq_id:bid}],total:10*pr,vat:0,paid:10*pr,paid_set:true,status:'approved'});
S.txs=[pu('u1','b2',100),pu('u2','b2',105),pu('u3','b2',98),pu('u4','b2',400), // سعر شاذ
 ex('e1','b3',30000), // تجاوز ميزانية 20000 بنسبة 50%
 {id:'g1',type:'progress',project_id:'p1',boq_id:'b1',qty:10,date:'2026-10-02',status:'approved'},
 {id:'s1',type:'sub',project_id:'p1',party_id:'c',date:'2026-10-03',no:'1',lines:[{name:'بياض',qty:10,qty_prev:0,price:300,boq_id:'b1'}],gross:3000,net:3000,paid:3000,paid_set:true,status:'approved'} // وحدة 300 > سعر 100
];perfClear();
const I=smItems('p1',smTradeShare());const o={};
o.b1=I[0].N.map(n=>n.err);o.b2=I[1].N.map(n=>n.err);o.b3=I[2].N.map(n=>n.err);
o.po=smPriceOut(smLearnPrices()).map(x=>x.p);
S.lf.sm={p:'p1'};o.html=VIEWS.smart();o.ac=acAll().some(a=>a.cat==='المقاول الذكي'&&a.sev===3);
// قاموس: إضافة صنف بقيمتي
S.cfg.smRef=[{k:'خرسانة عادية',n:'خرسانة',u:'م3',lo:3000,hi:4000}];o.ref=smRefOf('خرسانة عادية داخل المبنى').lo;
o.cost=projTotals('p1').cost;o.atoms=costAtoms({project:'p1'}).reduce((a,x)=>a+x.amount,0);
return o});
T('بند البياض: تكلفة وحدة أعلى من سعر البيع',R.b1.some(e=>/أعلى من سعر بيعها/.test(e)),R.b1);
T('حد تقديري ابتدائي لا ينبّه (مرجع فقط)',!R.b1.some(e=>/خارج المعتاد/.test(e)),R.b1);
T('بند الخرسانة: تجاوز ميزانية',R.b3.some(e=>/تجاوزت الميزانية/.test(e)),R.b3);
T('بند الدهانات: مواد بلا عمالة',R.b2.some(e=>/مواد فقط/.test(e)),R.b2);
T('سعر شراء شاذ 400 يُكتشف فقط',R.po.length===1&&R.po[0]===400,R.po);
T('الشاشة تعرض الخطأ ← لماذا ← الصحيح',/الخطأ:/.test(R.html)&&/لماذا:/.test(R.html)&&/الصحيح:/.test(R.html));
T('تنبيه حرج في مركز التنبيهات',R.ac);
T('قاموس المستخدم يتقدّم على التقديري',R.ref===3000,R.ref);
T('التكلفة = مجموع الذرات (لا يغيّر الذكاء الأرقام)',Math.abs(R.cost-R.atoms)<0.5,[R.cost,R.atoms]);
T('لا أخطاء صفحة',errs.length===0,errs);
console.log(ok+' ok / '+bad+' bad');await b.close();process.exit(bad?1:0)})();
