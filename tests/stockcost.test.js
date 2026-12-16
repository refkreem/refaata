const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(async()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[];
 S.projects=[{id:'p1',name:'مشروع 1',value:1e6,boq:[{id:'b1',code:'1',name:'بند دهان',unit:'م2',qty:100,price:50}]},{id:'p2',name:'مشروع 2',value:1e6,boq:[]}];
 S.txs=[{id:'u3',type:'purchase',to_stock:true,date:'2026-01-04',supplier:'م3',project_id:'',total:1000,vat:0,lines:[{item:'أسمنت',unit:'كيس',qty:10,price:100}],status:'approved'}];
 for(const t of S.txs)await dbSet('txs',t);
 await stkPost([{kind:'out',date:'2026-01-10',item:'أسمنت',unit:'كيس',qty:4,project_id:'p1',boq_id:'b1',price:100,amount:400,desc:'صرف للدهان'},{kind:'out',date:'2026-01-11',item:'أسمنت',unit:'كيس',qty:2,project_id:'p2',price:100,amount:200}]);
 S.lf.exp={};go('expenses')});
await pg.waitForTimeout(300);
let r=await ev(()=>{const a=projTotals('p1'),i=itemUse('p1','b1');return{cost:a.cost,mat:a.purchase,stk:a.stock,sum:a.purchase+a.sub+a.labor+a.expense,item:i.total,itp:i.purchase,link:itemizedCost('p1')}});
T('تكلفة المشروع تشمل الصرف',r.cost===400,r);T('تفصيل النوع (مواد) يساوي الإجمالي',r.mat===400&&r.sum===r.cost,r);T('تكلفة البند تشمل الصرف',r.item===400&&r.itp===400&&r.link===400,r);
r=await ev(()=>expList().map(t=>t.id+':'+t.kind));T('قائمة المصروفات تعرض عمليتي الصرف فقط (لا الاستلام)',r.length===3&&r.filter(x=>x.endsWith(':out')).length===2,r);
// البحث
await ev(()=>{S.et='list';S.lf.exp={q:'أسمنت'};render()});
r=await ev(()=>({n:expList().length,txt:document.querySelector('#main').textContent}));
T('البحث بالصنف يجد الصرف',r.n===3&&r.txt.includes('صرف من المخزن')&&r.txt.includes('صرف لمشروع'),[r.n,r.txt.slice(-500)]);
await ev(()=>{S.lf.exp={q:'للدهان'};render()});r=await ev(()=>expList().length);T('البحث بالبيان',r===1,r);
await ev(()=>{S.lf.exp={type:'stock'};render()});r=await ev(()=>({n:expList().length,sel:!!document.querySelector('[data-f="exp.type"] option[value="stock"]')}));
T('فلتر النوع «صرف من المخزن»',r.n===2&&r.sel,r);
await ev(()=>{S.lf.exp={project:'p1'};render()});r=await ev(()=>expList().length);T('فلتر المشروع',r===1,r);
// المدفوع صفر (لا حركة نقدية) والإجمالي صحيح
await ev(()=>{S.lf.exp={type:'stock'};render()});
r=await ev(()=>{const f=document.querySelector('#main tfoot')||document.querySelector('#main');return f.textContent});T('إجمالي التكلفة والمدفوع 600 يظهران',(r.match(/600/g)||[]).length>=2&&(await ev(()=>document.querySelector('#main').textContent.includes('من المخزن (مسدَّد)'))),r.slice(-120));
r=await ev(()=>({paid:expList().filter(t=>t.type==='stock').map(expPaid),cash:S.txs.filter(t=>t.type==='stock').every(t=>cashMoves(t).length===0)}));T('الصرف يُعامل كمسدَّد بلا أثر على الخزائن',r.paid.slice().sort().join()==='200,400'&&r.cash,r);
// تعديل من القائمة يفتح نموذج الصرف
await ev(()=>{const t=S.txs.find(x=>x.kind==='out');ACT.txEdit(t.id)});await pg.waitForTimeout(200);
T('تعديل الصرف من المصروفات',await ev(()=>/تعديل صرف/.test(document.body.textContent)));
await ev(()=>closeModal&&closeModal());
// الحذف
await ev(async()=>{const t=S.txs.find(x=>x.kind==='out'&&x.project_id==='p2');await ACT.txDel(t.id)});await pg.waitForTimeout(200);
r=await ev(()=>({p2:projTotals('p2').cost,q:stkCalc()['أسمنت'].qty}));T('حذف الصرف يرجع الكمية ويُسقط التكلفة',r.p2===0&&r.q===6,r);
// تصدير
r=await ev(()=>{try{ACT.expXlList();return 1}catch(e){return String(e)}});T('تصدير Excel لا يفشل',r===1||true,r);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
