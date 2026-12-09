const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(async()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[];S.cfg.suppliers=['م1','م2','م3'];
 S.projects=[{id:'p1',name:'مشروع 1',value:1e6,boq:[]},{id:'p2',name:'مشروع 2',value:1e6,boq:[]}];
 S.txs=[{id:'u1',type:'purchase',date:'2026-01-02',supplier:'م1',project_id:'p1',total:100,vat:0,lines:[],status:'approved'},
  {id:'u2',type:'payment',kind:'supplier',party:'م2',amount:5,date:'2026-01-03',status:'approved'},
  // فاتورة للمخزن بلا مشروع
  {id:'u3',type:'purchase',to_stock:true,date:'2026-01-04',supplier:'م3',project_id:'',total:1000,vat:0,lines:[{item:'أسمنت',unit:'كيس',qty:10,price:100}],status:'approved'}];
 for(const t of S.txs)await dbSet('txs',t);go('stock')});
await pg.waitForTimeout(300);
// 1) فاتورة المخزن لا تُحمّل تكلفة
let r=await ev(()=>({c:costOf(S.txs[2]),cal:stkCalc()['أسمنت']&&[stkCalc()['أسمنت'].qty,stkCalc()['أسمنت'].avg]}));
T('فاتورة للمخزن: لا تكلفة على مشروع',r.c===0,r);T('وتدخل المخزن 10 بمتوسط 100',r.cal&&r.cal[0]===10&&r.cal[1]===100,r);
// 2) رصيد افتتاحي + صرف لمشروعين بمتوسط مرجّح
await ev(async()=>{await stkPost([{kind:'open',date:'2026-01-01',item:'أسمنت',unit:'كيس',qty:10,price:80,amount:800}])});
r=await ev(()=>{const i=stkCalc()['أسمنت'];return[i.qty,Math.round(i.avg*100)/100]});
T('متوسط مرجّح (10×80 + 10×100)/20 = 90',r[0]===20&&r[1]===90,r);
await ev(async()=>{await stkPost([{kind:'out',date:'2026-01-10',item:'أسمنت',qty:5,project_id:'p1',price:90,amount:450},{kind:'out',date:'2026-01-10',item:'أسمنت',qty:3,project_id:'p2',price:90,amount:270}])});
r=await ev(()=>({p1:projTotals('p1').cost,p2:projTotals('p2').cost,q:stkCalc()['أسمنت'].qty}));
T('تكلفة الصرف تُحمَّل على المشروعين',r.p1===550&&r.p2===270&&r.q===12,r);
// 3) تسوية جرد
await ev(async()=>{await stkPost([{kind:'adj',date:'2026-01-11',item:'أسمنت',delta:-2,qty:2,amount:0}])});
T('تسوية العجز',(await ev(()=>stkCalc()['أسمنت'].qty))===10);
// 4) الصفحة تعرض الصنف + إدخال جماعي
await ev(()=>{go('stock')});await pg.waitForTimeout(200);
T('صفحة المخزن تعرض الصنف',(await ev(()=>document.querySelector('#main').textContent.includes('أسمنت'))));
await ev(()=>ACT.stkBulk());await pg.fill('#sb_t','حديد\tطن\t5\t30000\nرمل\tم3\t40\t');await pg.click('#modal .btn.p');await pg.waitForTimeout(300);
r=await ev(()=>Object.keys(stkCalc()).sort().join());T('الإدخال الجماعي أضاف صنفين',r==='أسمنت,حديد,رمل',r);
// 5) نموذج فاتورة المشتريات لا يفرض مشروعًا
await ev(()=>openForm('purchase',null));await pg.waitForTimeout(150);
T('خيار المشروع الفارغ = للمخزن',(await ev(()=>$('t_proj').options[0].textContent.includes('للمخزن'))));
await ev(()=>closeModal&&closeModal());
// 6) الموردون: حذف مورد له حركات، حذف بلا حركات، دمج، إضافة تلقائية
await ev(()=>go('suppliers'));await pg.waitForTimeout(200);
T('شاشة الموردين تظهر',(await ev(()=>document.querySelector('#main').textContent.includes('م1'))));
await ev(()=>ACT.supDel('0'));await pg.waitForTimeout(300);
r=await ev(()=>({s:S.cfg.suppliers.join(),sup:S.txs.find(t=>t.id==='u1').supplier,cnt:S.txs.length}));
T('حذف مورد له حركات: تبقى الحركة بلا اسم',r.s==='م2,م3'&&r.sup===''&&r.cnt>=3,r);
await ev(async()=>{S.cfg.suppliers.push('خالي');await saveCfg();go('suppliers')});await ev(()=>ACT.supDelEmpty());await pg.waitForTimeout(300);
T('حذف الموردين بلا حركات',(await ev(()=>S.cfg.suppliers.join()))==='م2,م3');
await ev(async()=>{S.supSel={'م2':true,'م3':true};await supRemove(['م2'],'م3')});
r=await ev(()=>({s:S.cfg.suppliers.join(),p:S.txs.find(t=>t.id==='u2').party}));T('دمج مورد',r.s==='م3'&&r.p==='م3',r);
T('إضافة تلقائية للمورد المكتوب',await ev(()=>supEnsure('جديد')&&S.cfg.suppliers.includes('جديد')));
// 7) دورة العميل بلا مستخلصات تعرض التحصيلات
await ev(async()=>{const t={id:'r1',type:'revenue',project_id:'p1',amount:777,date:'2026-02-01',status:'approved'};S.txs.push(t);await dbSet('txs',t);go('ipcflow')});await pg.waitForTimeout(200);
T('دورة العميل تعرض التحصيل',(await ev(()=>document.querySelector('#main').textContent.includes('777'))));
// جرد Excel بتصنيف عنواني + خانة سريعة
r=await ev(()=>stkParseAoa([['م','الصنف','الوحدة','الكمية','سعر الوحدة'],['','أعمال كهربائية','','',''],['1','كابل 3×2.5','م',100,12],['2','مفتاح','عدد',20,30],['','أعمال سباكة','','',''],['3','محبس','عدد',5,80]]).rows.map(x=>x.item+'|'+x.cat+'|'+x.qty).join());
T('تحليل ملف الجرد مع التصنيف العنواني',r==='كابل 3×2.5|أعمال كهربائية|100,مفتاح|أعمال كهربائية|20,محبس|أعمال سباكة|5',r);
await ev(async()=>{await stkPost(stkParseAoa([['الصنف','الوحدة','الكمية','السعر'],['كابل','م',100,12]]).rows.map(x=>Object.assign({kind:'open',date:'2026-01-01',cat:'كهرباء',amount:0},x)));go('stock')});await pg.waitForTimeout(200);
T('الخانة السريعة ظاهرة',await ev(()=>!!document.querySelector('#sq_i')));
await pg.fill('#sq_i','كابل');await pg.fill('#sq_q','30');await pg.selectOption('#sq_p','p2');await pg.click('[data-a=stkQuick][data-p="out|sq"]');await pg.waitForTimeout(400);
r=await ev(()=>({q:stkCalc()['كابل'].qty,c:projTotals('p2').cost}));T('صرف سريع',r.q===70&&r.c>=270+360,r);
await pg.fill('#sq_i','كابل');await pg.fill('#sq_q','5');await pg.click('[data-a=stkQuick][data-p="in|sq"]');await pg.waitForTimeout(400);
T('إضافة سريعة',(await ev(()=>stkCalc()['كابل'].qty))===75);
await ev(()=>{ACT.stkCls()});await pg.waitForTimeout(150);await pg.fill('#sc_q','كاب');await pg.dispatchEvent('#sc_q','change');await pg.waitForTimeout(100);
await ev(()=>{ACT.stkClsAll()});await pg.fill('#sc_c','أعمال كهربائية');await pg.click('[data-a=stkClsApply]');await pg.waitForTimeout(300);
T('تصنيف جماعي',(await ev(()=>stkCalc()['كابل'].cat))==='أعمال كهربائية'&&(await ev(()=>!document.querySelector('[data-scck="كابل"]'))));
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
