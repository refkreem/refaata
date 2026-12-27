const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1200,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(async()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[{id:'cash',name:'خزينة',kind:'cash',opening:500000}];
 S.projects=[{id:'p1',name:'مشروع',value:2000000,boq:[{id:'b1',name:'دهان بلاستيك',unit:'م2',qty:100,price:1000},{id:'b2',name:'توريد وتركيب سيراميك',unit:'م2',qty:200,price:500},{id:'b3',name:'أعمال كهرباء',unit:'م',qty:1000,price:100}],created:'2026-01-01'}];S.txs=[];
 await saveTx({type:'purchase',date:today(),project_id:'p1',supplier:'مورد',lines:[{item:'سيراميك مقاس 60',unit:'م2',qty:50,price:200},{item:'مادة غير معروفة',unit:'ك',qty:1,price:100,boq_id:'b1'}],total:10100,paid:10100,account_id:'cash',cat:'مواد'});
 await saveTx({type:'expense',date:today(),project_id:'p1',category:'وقود',amount:500,desc:'بنزين',pay_method:'نقدي',account_id:'cash'});
 await saveTx({type:'expense',date:today(),project_id:'p1',category:'مصروفات موقع',amount:700,desc:'لحام',pay_method:'نقدي',account_id:'cash'});
 go('home')});
const a=await ev(()=>({n:ngSlots().length,ban:/لم يُربط ببند مقايسة/.test(document.querySelector('#main').innerText),sug:ngSug('p1','سيراميك مقاس 60')}));
T('سطران بلا بند (وقود معفى)',a.n===2,a);T('التنبيه الأحمر يظهر في الرئيسية وشاشات التكلفة',a.ban,a);T('اقتراح تلقائي للسيراميك',a.sug==='b2',a.sug);
await ev(()=>ACT.ngOpen());const sel=await ev(()=>[...document.querySelectorAll('.ng_s')].map(e=>e.value));T('الاقتراح محدد مسبقًا',sel[0]==='b2',sel);
await pg.selectOption('.ng_s[data-i="1"]','__ind');await pg.click('#msaveBtn');await pg.waitForTimeout(300);
const r=await ev(()=>({n:ngSlots().length,pl:S.txs.find(t=>t.type==='purchase').lines[0].boq_id,ind:S.txs.find(t=>t.desc==='لحام').indirect}));
T('الربط حُفظ والغير مباشر معفى',r.n===0&&r.pl==='b2'&&r.ind===1,r);T('التنبيه يختفي',await ev(()=>{go('home');return!/لم يُربط ببند/.test(document.querySelector('#main').innerText)}));
// كميات إضافية وميزانيات
await ev(async()=>{await saveTx({type:'progress',date:today(),project_id:'p1',boq_id:'b1',qty:130});S.vp='p1';S.tab='boq';S.boqView='cost';go('projects','p1','boq')});
const o=await ev(()=>{var p=proj('p1'),b=p.boq[0];return{ov:bvOver(p,b),row:bvRow(p,b).msg,bud0:boqBudget(b)}});T('كمية منفذة تتجاوز العقد 30',o.ov===30&&/تتجاوز العقد/.test(o.row),o);
await ev(()=>ACT.bqXq('b1'));await pg.click('#msaveBtn');await pg.waitForTimeout(300);
const x=await ev(()=>{var p=proj('p1'),b=p.boq[0];return{x:b.xqty,vo:(p.variations||[]).length,amt:p.variations[0].amount,ov:bvOver(p,b),bud:boqBudget(b),val:pval(p)}});
T('اعتماد 30 م2 إضافية يرفع قيمة العقد 30,000',x.x===30&&x.amt===30000&&x.ov===0&&x.val===2030000,x);T('ميزانية البند تزيد بنسبة الكمية',x.bud===130*1000,x.bud);
await ev(()=>ACT.bqBudgets());T('نافذة الميزانيات تعرض البنود الكبيرة',await ev(()=>document.querySelectorAll('#mbody .bb_i').length>=2));
await pg.click('#msaveBtn');await pg.waitForTimeout(300);T('الميزانيات اعتُمدت يدويًا',await ev(()=>proj('p1').boq.some(b=>b.budget>0&&/معتمدة/.test(b.budget_src))));

// بند مستجد: كتابة بند جديد يدويًا من نافذة الربط
await ev(async()=>{await saveTx({type:'expense',date:today(),project_id:'p1',category:'مصروفات موقع',amount:900,desc:'مصاريف صيانة مضخة مياه',pay_method:'نقدي',account_id:'cash'});await saveTx({type:'expense',date:today(),project_id:'p1',category:'مصروفات موقع',amount:910,desc:'مصاريف صيانة مضخة مياه 2',pay_method:'نقدي',account_id:'cash'});ACT.ngOpen()});await pg.waitForTimeout(200);
const idx=await ev(()=>S.ngShow.map((x,i)=>/مضخة/.test(x.desc)?i:-1).filter(i=>i>=0));
T('الخيار «بند جديد» موجود في كل سطر',await ev(()=>[...document.querySelectorAll('.ng_s')].every(s=>!!s.querySelector('option[value=__new]'))));
T('لا اقتراح خاطئ لوصف غير مطابق',await ev((i)=>document.querySelector('.ng_s[data-i="'+i+'"]').value,idx[0])==='');
await pg.selectOption('.ng_s[data-i="'+idx[0]+'"]','__new');await pg.waitForTimeout(100);
T('نموذج إضافة البند ظهر باسم مقترح',await ev(()=>!!document.querySelector('.nbq')&&document.querySelector('.nb_n').value.includes('مضخة')));
await pg.fill('.nb_n','صيانة مضخة المياه');await pg.selectOption('.nb_g','أعمال صحية — تأسيس');await pg.click('.nb_ok');await pg.waitForTimeout(250);
const nb=await ev(()=>{const it=proj('p1').boq.find(b=>b.name==='صيانة مضخة المياه');return{it:it&&{g:it.group,a:!!it.added,c:it.cls},sel:document.querySelector('.ng_s[data-i="'+S.ngShow.findIndex(x=>/مضخة/.test(x.desc))+'"]').value===(it&&it.id),sib:[...document.querySelectorAll('.ng_s')].every(s=>!!s.querySelector('option[value="'+it.id+'"]'))}});
T('البند صار من بنود المشروع (مستجد بقسمه)',nb.it&&nb.it.g==='أعمال صحية — تأسيس'&&nb.it.a&&nb.it.c==='user',nb);T('اختير تلقائيًا في سطره وأضيف لباقي السطور',nb.sel&&nb.sib,nb);
await pg.click('#msaveBtn');await pg.waitForTimeout(300);
T('الربط حُفظ بالبند الجديد',await ev(()=>{const it=proj('p1').boq.find(b=>b.name==='صيانة مضخة المياه');return S.txs.filter(t=>t.boq_id===it.id).length>=1}));
T('اقتراح «نقل مخلفات وتوريد خامات» لا يختار مرحاضًا',await ev(()=>{proj('p1').boq.push({id:'bm',name:'بالعدد توريد وتركيب مرحاض افرنجي',unit:'عدد',qty:1,price:1});return ngSug('p1','نقل مخلفات وتوريد خامات – علي الضبع نقل المخلفات')})==='');
// نافذة الربط تفتح بنود القسم المناسب فقط (الصحي/الكهرباء) مع إمكانية تغيير النوع
await ev(async()=>{S.txs=[];var p=proj('p1');p.boq=[{id:'q1',name:'تأسيس مواسير صرف',unit:'م',qty:1,price:1,group:'أعمال صحية — تأسيس'},{id:'q2',name:'تركيب خلاط',unit:'عدد',qty:1,price:1,group:'أعمال صحية — تشطيب'},{id:'q3',name:'تمديد كابلات',unit:'م',qty:1,price:1,group:'أعمال كهربائية'},{id:'q4',name:'تركيب قواطع',unit:'عدد',qty:1,price:1,group:'أعمال كهربائية'}];
 await saveTx({type:'expense',date:today(),project_id:'p1',category:'مصروفات موقع',amount:900,desc:'اعمال الكهرباء - دفعة من حساب تمديدات',pay_method:'نقدي',account_id:'cash'});go('mgr');ACT.ngOpen()});
await pg.waitForTimeout(300);
const fo=await ev(()=>{var s=document.querySelector('.ng_s');return{cat:(document.querySelector('.bcat')||{}).value,opts:[...s.options].map(o=>o.textContent)}});
T('تُفتح بنود الكهرباء فقط',fo.cat==='أعمال كهربائية'&&fo.opts.some(t=>/تمديد/.test(t))&&!fo.opts.some(t=>/خلاط|مواسير/.test(t)),fo);

await ev(async()=>{S.txs=[];await saveTx({type:'expense',date:today(),project_id:'p1',category:'مصروفات موقع',amount:800,desc:'اعمال الصحيه - دفعة من حساب اعمال تأسيس وتشطيب سباكة',pay_method:'نقدي',account_id:'cash'});document.getElementById('mbody')&&document.querySelector('.modal .x,[data-a=mClose]');go('mgr');ACT.ngOpen()});
await pg.waitForTimeout(300);
const fp=await ev(()=>{var s=document.querySelector('.ng_s');return{cat:(document.querySelector('.bcat')||{}).value,opts:[...s.options].map(o=>o.textContent)}});
T('الصحي: بنود التأسيس والتشطيب معًا بلا الكهرباء',/\*$/.test(fp.cat)&&fp.opts.some(t=>/مواسير/.test(t))&&fp.opts.some(t=>/خلاط/.test(t))&&!fp.opts.some(t=>/كابلات|قواطع/.test(t)),fp);

console.log('نجح '+ok+' فشل '+bad);await b.close();process.exit(bad?1:0)})();
