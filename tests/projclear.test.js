const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({acceptDownloads:true})).newPage();
const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const R=await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';window.toast=m=>{(window.__t=window.__t||[]).push(m)};
/* قاعدة بيانات وهمية: حذف/حفظ ينجحان */
window.dbDelMany=async()=>true;window.dbSetMany=async()=>true;window.saveCfg=async()=>true;
S.accounts=[{id:'k',name:'خزينة',kind:'cash',opening:1e6}];
S.projects=[{id:'p1',name:'مستشفى أ',value:1e6,advance:50000,start:'2026-01-01',boq:[{id:'b1',name:'بند',qty:10,price:100,unit:'م'},{id:'b2',name:'بند ٢',qty:5,price:200,unit:'م'}]},{id:'p2',name:'ب',value:2e6,boq:[{id:'c1',name:'ج',qty:1,price:1}]}];
const e=(id,p,a,d,extra)=>Object.assign({id:id,type:'expense',project_id:p,date:d,category:'نقل',amount:a,account_id:'k',status:'approved'},extra||{});
const r=(id,p,a,d)=>({id:id,type:'revenue',project_id:p,date:d,kind:'دفعة',amount:a,account_id:'k',status:'approved'});
S.txs=[e('1','p1',100,'2026-10-01'),e('2','p1',200,'2026-11-01'),e('3','p2',400,'2026-11-02'),r('r1','p1',1000,'2026-10-05'),r('r2','p2',5000,'2026-11-05'),e('pc1','p1',50,'2026-11-03',{payroll_id:'pr'})];perfClear();
const o={};const txt=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
S.view='projects';S.vp='p1';S.tab='boq';
o.btn=/pjwOpen/.test(VIEWS.projects());
pjwOpen('p1');o.m1=txt($('modal').innerHTML);o.n0=pjwPick().pick.length;
/* إلغاء نوع الإيراد */
document.querySelector('[data-pjwty="revenue"]').click();
o.n1=pjwPick().pick.length;
/* نطاق تاريخ */
S.pjwst.from='2026-11-01';o.n2=pjwPick().pick.length;S.pjwst.from='';S.pjwst.off={};
/* فترة مقفلة */
S.cfg.closedTo='2026-10-31';o.n3=pjwPick().pick.length;o.cl=pjwPick().closed;S.cfg.closedTo='';
/* بدون كلمة التأكيد */
o.noWord=await pjwRun();o.afterNoWord=S.txs.length;
/* بالتأكيد (بلا نسخة احتياطية) */
$('pjw_bk').checked=false;$('pjw_ok').value='مسح';
const okRun=await pjwRun();o.okRun=okRun;o.left=S.txs.map(t=>t.id).join(',');o.boq=proj('p1').boq.length;o.val=proj('p1').value;o.adv=proj('p1').advance;o.start=proj('p1').start;o.projs=S.projects.length;o.trash=(S.cfg.trash||[]).length;o.trashN=(S.cfg.trash||[])[0]&&S.cfg.trash[0].txs.length;
/* استرجاع من ملف */
const backup=JSON.stringify({kind:'projclear',project:{id:'p1',name:'مستشفى أ'},txs:[e('1','p1',100,'2026-10-01'),e('zz','p1',7,'2026-10-02')]});
o.rs=await pjwRestore(backup);o.afterRestore=S.txs.filter(t=>t.project_id==='p1').map(t=>t.id).sort().join(',');
/* سلة بلا txs (بعد تقليصها) لا تكسر شاشة الاستيراد */
S.cfg.trash=[{k:'x',at:new Date().toISOString(),n:1318}];try{S.role='admin';o.impOk=/كبيرة الحجم/.test(VIEWS.import())}catch(e){o.impOk=false;o.impErr=e.message}
 o.badFile=await pjwRestore('{"a":1}');
o.noProj=await pjwRestore(JSON.stringify({kind:'projclear',project:{id:'xx',name:'غائب'},txs:[{id:'q'}]}));
/* غير مالي: لا زر */
S.role='engineer';o.engBtn=/pjwOpen/.test(projectDetail(proj('p1')));
return o});
T('زر المسح في رأس المشروع',R.btn,R.btn);
T('الإيراد والمصروفات والمرتبات الموزّعة ظاهرة',/نوع الحركة/.test(R.m1)&&/مصروف/.test(R.m1)&&/إيراد/.test(R.m1)&&/مرتبات موزّعة/.test(R.m1),R.m1.slice(0,500));
T('يبقى: المقايسة والعقد والاستلام',/يبقى كما هو/.test(R.m1)&&/المقايسة \(2 بند\)/.test(R.m1)&&/الاستلام الابتدائي والنهائي/.test(R.m1)&&/التأمينات/.test(R.m1),R.m1);
T('الخطأ ← لماذا ← الصحيح',/الخطأ:.*لماذا يضر:.*الصحيح:/.test(R.m1));
T('حركات المشروع أ = 4 (لا يمسّ ب)',R.n0===4,R.n0);
T('إلغاء نوع الإيراد ينقص واحدة',R.n1===3,R.n1);
T('نطاق التاريخ اختياري ويفلتر',R.n2===2,R.n2);
T('الفترة المقفلة تُستثنى وتُحصى',R.n3===2&&R.cl===2,[R.n3,R.cl]);
T('بلا كلمة التأكيد لا يُمسح شيء',R.noWord===false&&R.afterNoWord===6,[R.noWord,R.afterNoWord]);
T('المسح ينجح ويبقي حركات مشروع ب فقط',R.okRun===true&&R.left==='3,r2',[R.okRun,R.left]);
T('المقايسة والعقد والدفعة والبدء باقية',R.boq===2&&R.val===1e6&&R.adv===50000&&R.start==='2026-01-01'&&R.projs===2,R);
T('سلة المحذوفات تحفظ 4 حركات',R.trash===1&&R.trashN===4,[R.trash,R.trashN]);
T('الاسترجاع يضيف الجديد فقط (بلا تكرار)',R.rs===true&&R.afterRestore==='1,zz',R.afterRestore);
T('شاشة الاستيراد لا تنهار مع سلة مقلّصة',R.impOk===true,R.impErr);
T('ملف غير صالح مرفوض',R.badFile===false);
T('مشروع غير موجود مرفوض',R.noProj===false);
T('غير المالي لا يرى الزر',R.engBtn===false);
T('لا أخطاء',!errs.length,errs);
console.log(ok+' ok / '+bad+' bad');await b.close();process.exit(bad?1:0)})();
