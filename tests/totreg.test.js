const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext()).newPage();
const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const R=await pg.evaluate(()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};
S.accounts=[{id:'k',name:'خزينة',kind:'cash',opening:1e6}];S.projects=[{id:'p1',name:'أ',value:1e6,boq:[]},{id:'p2',name:'ب',value:1e6,boq:[]}];
S.cfg.contractors=[{id:'c1',name:'علي'},{id:'c2',name:'حسن'}];S.cfg.suppliers=['السويدي'];S.cfg.workers=[{name:'سيد'}];
const sb=(id,p,c,a,d)=>({id:id,type:'sub',project_id:p,party_id:c,date:d,no:'1',lines:[{name:'x',qty:1,qty_prev:0,price:a}],gross:a,net:a,paid:a,paid_set:true,account_id:'k',status:'approved'});
S.txs=[sb('1','p1','c1',1000,'2026-10-01'),sb('2','p2','c1',2000,'2026-11-01'),sb('3','p1','c2',500,'2026-11-02'),
{id:'u',type:'purchase',project_id:'p1',supplier:'السويدي',date:'2026-10-01',cat:'x',lines:[{item:'أ',unit:'ك',qty:1,price:300}],total:300,vat:0,paid:300,paid_set:true,status:'approved'},
{id:'l',type:'labor',project_id:'p2',date:'2026-10-01',rows:[{name:'سيد',total:700}],total:700,net:700,account_id:'k',status:'approved'}];perfClear();
const txt=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');const o={};S.view='expenses';
S.et='con';S.lf.exp={};o.a=txt(VIEWS.expenses());S.lf.exp={rp:'p1'};o.b=txt(VIEWS.expenses());S.lf.exp={rp:'p1',rq:'علي'};o.c=txt(VIEWS.expenses());
S.et='sup';S.lf.exp={};o.d=txt(VIEWS.expenses());S.et='wrk';o.e=txt(VIEWS.expenses());return o});
T('مقاولون كل 3500',/إجمالي المقاولين — كل المشاريع 3,500/.test(R.a),R.a.slice(0,300));
T('مشروع أ 1500 والكل باقٍ',/في: أ 1,500/.test(R.b)&&/3,500/.test(R.b));
T('المقاول علي في أ = 1000',/«علي» في المشروع 1,000/.test(R.c),R.c.slice(0,500));
T('موردون 300',/إجمالي الموردين — كل المشاريع 300/.test(R.d));
T('عمال 700',/إجمالي العمال — كل المشاريع 700/.test(R.e));
T('لا أخطاء',!errs.length,errs);
console.log(ok+' ok / '+bad+' bad');await b.close();process.exit(bad?1:0)})();
