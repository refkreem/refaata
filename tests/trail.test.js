/* حماية البيانات: سجل الحذف والتعديل، والحذف للمدير فقط، والاسترجاع، والنسخة اليومية، وضريبة المشتريات تكلفة */
const {chromium}=require('playwright');let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await b.newPage({viewport:{width:+process.env.W||1300,height:900}});let msg='سبب تجريبي';pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.type()==='prompt'?d.accept(msg):d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);const ev=(f,a)=>pg.evaluate(f,a),w=(n=250)=>pg.waitForTimeout(n);
const as=(u,r)=>ev(([u,r])=>{S.user=u;S.role=r;render()},[u,r]);
await ev(async()=>{localStorage.setItem('moqawel_test_email','boss@x.com');S.cfg.roles={'boss@x.com':'admin','acc@x.com':'accountant','eng@x.com':'engineer'};await saveCfg();
 await dbSet('accounts',{id:'c1',name:'الخزينة',kind:'cash',opening:100000});await dbSet('projects',{id:'p1',name:'مبنى أ',value:1e6,boq:[{id:'i1',name:'بلاط',unit:'م2',qty:100,price:500}]});
 const t=(o)=>dbSet('txs',Object.assign({project_id:'p1',account_id:'c1',status:'approved',by:'acc@x.com',date:'2026-12-10'},o));
 await t({id:'e1',type:'expense',category:'نقل',amount:50000,desc:'نقل رخام'});await t({id:'e2',type:'expense',category:'نقل',amount:700,desc:'نقل'});await t({id:'q1',type:'expense',category:'نقل',amount:90,by:'eng@x.com',status:'pending'});
 await t({id:'u1',type:'purchase',supplier:'م',lines:[{item:'أسمنت',qty:1,price:1140,boq_id:'i1'}],total:1140,vat:140,paid:1140});S.user='boss@x.com';await loadAll();render()});
const au=()=>ev(async()=>(await S.db.collection(COL.audit).get()).docs.map(d=>d.data()).sort((a,b)=>a.id<b.id?-1:1).map(o=>({op:o.op,by:o.by,why:o.why,e:JSON.parse(o.ents)})));
T('الدور من القائمة',await ev(()=>S.role==='admin'));
T('ضريبة المشتريات تكلفة على المشروع',await ev(()=>costOf(S.txs.find(t=>t.id==='u1'))===1140&&itemUse('p1','i1').total===1140));
T('القيد متزن بلا حساب مدخلات',await ev(()=>{const l=jeLines(S.txs.find(t=>t.id==='u1'));return !l.some(x=>x.a==='1402')&&Math.abs(l.reduce((s,x)=>s+x.d-x.c,0))<.01}));
T('الإعداد يعيدها ضريبة تُسترد',await ev(()=>{S.cfg.vatRecov=1;perfClear();const v=costOf(S.txs.find(t=>t.id==='u1'));S.cfg.vatRecov=0;perfClear();return v===1000}));
/* تأمين يُسترد من نموذج المصروف */
await ev(()=>openForm('expense',null));await w();await pg.selectOption('#t_proj','p1');await pg.fill('#t_amt','15000');await pg.check('#t_refund');await pg.selectOption('#f_acc','c1');const k0=await ev(()=>[projTotals('p1').cost,accStats(acc('c1')).bal]);await pg.click('#msaveBtn');await w(400);
T('التأمين المسترد لا يُحمَّل تكلفة ويخرج من الخزينة',await ev(k=>{const t=S.txs.find(x=>x.refund);return t&&projTotals('p1').cost===k[0]&&accStats(acc('c1')).bal===k[1]-15000},k0));
await ev(()=>openForm('expense',S.txs.find(x=>x.refund)));await w();await pg.fill('#t_desc','تأمين مناقصة');await pg.click('#msaveBtn');await w(400);T('تعديل التأمين يُبقيه تأمينًا',await ev(()=>S.txs.some(x=>x.refund&&x.desc==='تأمين مناقصة')));
await ev(async()=>{const t=S.txs.find(x=>x.refund);await S.db.collection(COL.txs).doc(t.id).delete();S.txs=S.txs.filter(x=>x!==t);perfClear();for(const d of (await S.db.collection(COL.audit).get()).docs)await S.db.collection(COL.audit).doc(d.id).delete()});
/* تعديل المحاسب */
await as('acc@x.com','accountant');await ev(async()=>{const o=S.txs.find(t=>t.id==='e1');const n=Object.assign({},o,{amount:5000});await dbSet('txs',n);S.txs=S.txs.map(x=>x.id==='e1'?n:x)});
let a=await au(),l=a[a.length-1];T('التعديل يحفظ القيمة القديمة والاسم',l.op==='edit'&&l.by==='acc@x.com'&&l.e[0].ch.length===1&&l.e[0].ch[0][1]===50000&&l.e[0].ch[0][2]===5000,l);
await ev(async()=>{const o=S.txs.find(t=>t.id==='e2');o.amount=800;await dbSet('txs',o)});a=await au();l=a[a.length-1];T('التعديل في نفس الكائن يُكشف أيضًا',l.e[0].ch[0][1]===700&&l.e[0].ch[0][2]===800,l);
const n0=a.length;await ev(async()=>{await dbSet('txs',S.txs.find(t=>t.id==='e2'))});T('حفظ بلا تغيير لا يُسجَّل',(await au()).length===n0);
/* المحاسب لا يحذف */
T('المحاسب لا يحذف مباشرة',await ev(async()=>(await dbDel('txs','e1'))===false&&(await dbDelMany('txs',['e1','e2']))===false&&S.txs.length===4));
T('المحاسب لا يحذف مشروعًا ولا حركاته',await ev(async()=>{await ACT.projDel('p1');return S.projects.length===1&&S.txs.length===4&&(await S.db.collection(COL.txs).get()).docs.length===4}));
await ev(()=>openForm('expense',S.txs.find(t=>t.id==='e2')));await w();T('زر المحاسب «طلب حذف»',await ev(()=>/طلب حذف/.test($('mbody').parentElement.innerText||'')||/طلب حذف/.test(document.querySelector('[data-a=txDel]').textContent)));
await pg.click('[data-a="txDel"][data-p="e2"]');await w(400);T('الطلب يصل والحركة باقية',await ev(()=>{const t=S.txs.find(x=>x.id==='e2');return t&&t.del_req&&t.del_req.why==='سبب تجريبي'}));
/* المهندس */
await as('eng@x.com','engineer');await ev(()=>ACT.txDel('q1'));await w();T('المهندس يلغي حركته المعلّقة ولا تُحذف',await ev(()=>S.txs.find(x=>x.id==='q1').status==='cancelled'));
await ev(()=>ACT.txDel('e1'));await w();T('المهندس لا يمس المعتمد',await ev(()=>{const t=S.txs.find(x=>x.id==='e1');return t&&!t.del_req}));
T('السجل غير ظاهر للمهندس',await ev(()=>!menuAllowed(MENU.find(m=>m[0]==='trail'))));
/* المدير */
await as('boss@x.com','admin');await ev(()=>go('home'));T('طلب الحذف يظهر للمدير',await ev(()=>!!$('tr_req')&&/800/.test($('tr_req').innerText)));
const c0=await ev(()=>projTotals('p1').cost);await pg.click('[data-a="trDelOk"][data-p="e2"]');await w(400);T('المدير يحذف وينقص 800',await ev(c=>!S.txs.some(t=>t.id==='e2')&&projTotals('p1').cost===c-800,c0));
await ev(()=>{S.trail=null;go('trail')});await w(400);const tx=await ev(()=>document.querySelector('#main').innerText);T('السجل يعرض الحذف والتعديل بالقيمتين',/50,000/.test(tx)&&/5,000/.test(tx)&&/سبب تجريبي/.test(tx)&&/طلب حذف/.test(tx),tx.slice(0,900));
if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT});
await pg.click('[data-a="trBack"]');await w(400);T('الاسترجاع يعيد الحركة وأثرها',await ev(c=>S.txs.filter(t=>t.id==='e2').length===1&&projTotals('p1').cost===c,c0),await ev(()=>projTotals('p1').cost));
T('المسترجَع لا يُسترجع مرتين',await ev(()=>!document.querySelector('[data-a="trBack"]')&&/استُرجعت/.test($('main').innerText)));
await ev(()=>{const o=S.trail.find(o=>o.op==='edit'&&JSON.parse(o.ents)[0].id==='e1');return ACT.trUndo(o.id+'|0')});await w(400);T('الرجوع للقيمة القديمة',await ev(()=>S.txs.find(t=>t.id==='e1').amount===50000));
await ev(async()=>{await ACT.projDel('p1')});await w(500);T('حذف مشروع كامل محفوظ في السجل',await ev(()=>S.projects.length===0)&&(await au()).some(o=>o.op==='del'&&o.e[0].c==='projects'&&o.e[0].o.boq.length===1));
/* الصلاحيات */
await ev(async()=>{await loadAll();S.set='users';go('settings')});await w();T('لا يزيل المدير نفسه ولا يبقى النظام بلا مدير',await ev(async()=>{await ACT.roleDel('boss@x.com');$('r_em').value='boss@x.com';$('r_ro').value='accountant';await ACT.roleAdd();return S.cfg.roles['boss@x.com']==='admin'}));
await ev(async()=>{$('r_em').value='New@x.com';$('r_ro').value='admin';await ACT.roleAdd()});await w();await as('new@x.com','admin');await ev(async()=>{$('r_em').value='boss@x.com';$('r_ro').value='accountant';await ACT.roleAdd()});T('المدير الجديد ينزل القديم إلى محاسب',await ev(()=>S.cfg.roles['boss@x.com']==='accountant'&&S.cfg.roles['new@x.com']==='admin'));
a=await au();T('تغيير الصلاحيات مسجَّل',a.filter(o=>o.op==='cfg'&&o.e[0].ch[0][0]==='roles').length>=2);
T('بريد بلا دور لا يرى شيئًا',await ev(async()=>{S.user='x@x.com';await loadAll();render();return S.role==='none'&&!!$('tr_none')&&S.txs.length===0&&$('side').innerHTML===''}));
/* الإقفال */
await ev(async()=>{S.user='new@x.com';await loadAll();S.cfg.closedTo='2026-12-31';await saveCfg();S.user='boss@x.com';S.role='accountant';S.at='close';go('acct');await ACT.closeClear()});T('المحاسب لا يفتح فترة مقفلة',await ev(()=>S.cfg.closedTo==='2026-12-31'));
/* النسخة اليومية */
await ev(async()=>{S.cfg.closedTo='';await dbSet('projects',{id:'p2',name:'ب',boq:[]});await dbSet('txs',{id:'z1',type:'expense',project_id:'p2',amount:77,date:'2026-12-12',status:'approved'});S.user='new@x.com';await loadAll()});
const bk=await ev(async()=>{const r=await trBackup(),again=await trBackup(),k=Object.keys(S.bkIx.L),d=JSON.parse(await trBkText(k[0]));return{r,again,k,n:d.txs.length,p:d.projects.length,amt:d.txs.find(t=>t.id==='z1').amount,want:S.txs.length}});T('نسخة يومية واحدة صالحة للاستيراد',bk.r===true&&bk.again===false&&bk.k.length===2&&bk.n===bk.want&&bk.amt===77,bk);
/* فشل السجل يمنع الحذف */
T('تعذّر السجل يمنع الحذف',await ev(async()=>{const c=S.db.collection;S.db.collection=function(n){if(n===COL.audit)throw{code:'permission-denied'};return c.apply(S.db,arguments)};const r=await dbDel('txs','z1');S.db.collection=c;return r===false&&(await S.db.collection(COL.txs).get()).docs.some(d=>d.id==='z1')}));
/* حفظ الإعدادات بالمفاتيح المتغيرة فقط */
T('حفظ الإعدادات لا يمسح ما حفظه غيرك',await ev(async()=>{const real=S.db.doc,sent=[];S.db.doc=function(){return{update:async u=>{sent.push(u)},set:async()=>{sent.push('كامل')}}};cfgShadow();S.cfg.suppliers.push('مورد جديد');await saveCfg();await saveCfg();S.db.doc=real;const k=Object.keys(sent[0]||{});return sent.length===1&&k.indexOf('suppliers')>=0&&k.indexOf('contractors')<0&&k.length<4?true:JSON.stringify(sent).slice(0,200)})===true);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})()
