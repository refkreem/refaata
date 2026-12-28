/* مرتجع مشتريات يدوي: ينقص تكلفة المشروع والبند ويزيد الخزينة أو البنك */
const {chromium}=require('playwright');let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await b.newPage({viewport:{width:+process.env.W||1400,height:950}});pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';S.accounts=[{id:'c1',name:'الخزينة الرئيسية',kind:'cash',opening:10000},{id:'b1',name:'بنك',kind:'bank',opening:50000}];S.projects=[{id:'p1',name:'مبنى س',value:1e6,boq:[{id:'i1',code:'1',name:'كشافات إنارة',unit:'عدد',qty:10,price:1000}]}];
S.txs=[{id:'x1',type:'purchase',date:'2026-12-01',project_id:'p1',supplier:'مورد',lines:[{item:'لمبات',qty:10,price:500,boq_id:'i1'}],total:5000,paid:5000,account_id:'c1',status:'approved',by:'a@x.com'}];S.lf.exp={project:'p1'};S.et='list';go('expenses')});
const st=()=>ev(()=>({c:projTotals('p1').cost,i:itemUse('p1','i1').total,k:accStats(acc('c1')).bal,b:accStats(acc('b1')).bal,r:projTotals('p1').revenue,n:S.txs.length}));
let a=await st();T('قبل المرتجع',a.c===5000&&a.k===5000,a);
await pg.click('[data-a="newTx"][data-p="ret|"]');await pg.waitForTimeout(200);T('المشروع المختار في الصفحة يُملأ تلقائيًا',await ev(()=>$('t_proj').value==='p1'));
await pg.fill('#t_amt','1200');await pg.fill('#t_desc','مرتجع لمبات');await pg.selectOption('#t_boq','i1');await pg.selectOption('#f_acc','c1');await pg.waitForTimeout(150);
const im=await ev(()=>$('impact').textContent);T('الأثر: ينقص التكلفة ويزيد الرصيد',/يُنقص تكلفة/.test(im)&&/6,200/.test(im),im);if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT});
await pg.click('#msaveBtn');await pg.waitForTimeout(300);a=await st();T('نقصت تكلفة المشروع والبند وزادت الخزينة',a.c===3800&&a.i===3800&&a.k===6200&&a.r===0,a);
if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT.replace('.png','2.png')});
T('لا تنبيه تصنيف مضلل، ويُحسب ضمن الخامات',await ev(()=>{const t=S.txs.find(x=>x.ret_in);return ecWarn(t).length===0&&ecOf(t,null).nat==='mat'&&!/غير مباشر/.test($('toast').textContent)}),await ev(()=>$('toast').textContent));
const pgT=await ev(()=>document.querySelector('#main').innerText);T('بطاقة المرتجع ظاهرة بقيمته',/مرتجع مشتريات — مبنى س/.test(pgT)&&/1,200/.test(pgT),pgT.slice(0,400));
await ev(()=>openForm('ret',null));await pg.waitForTimeout(150);await pg.fill('#t_amt','800');await pg.selectOption('#f_pm','تحويل بنكي');await pg.selectOption('#f_acc','b1');await pg.click('#msaveBtn');await pg.waitForTimeout(300);a=await st();T('الاسترداد بالبنك يزيد البنك فقط',a.b===50800&&a.k===6200&&a.c===3000,a);
await ev(()=>openForm('ret',null));await pg.waitForTimeout(150);await pg.click('#msaveBtn');await pg.waitForTimeout(150);a=await st();T('بلا قيمة لا يُحفظ',a.n===3,a);await ev(()=>closeModal());
await ev(()=>openForm('ret',null));await pg.waitForTimeout(150);await pg.fill('#t_amt','100');await pg.click('#msaveBtn');await pg.waitForTimeout(300);a=await st();T('الخانات الاختيارية فارغة: يدخل الخزينة الرئيسية',a.n===4&&a.k===6300&&a.c===2900,a);
T('القيود متزنة',await ev(()=>S.txs.every(t=>Math.abs(jeLines(t).reduce((s,l)=>s+l.d-l.c,0))<0.01)));
await ev(()=>go('purchases'));T('يظهر في صفحة المشتريات',await ev(()=>/مرتجع لمبات/.test(document.querySelector('#main').innerText)));
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})()
