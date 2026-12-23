// الفصل بين «النوع» و«التصنيف / الحساب» في صفحة المصروفات
const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✘',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
for(const w of [1280,390]){const pg=await(await b.newContext({viewport:{width:w,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('✘ PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';window.saveCfg=async()=>true;S.accounts=[{id:'k',name:'خزينة',kind:'cash',opening:0}];S.projects=[{id:'p1',name:'م1',value:1e6,boq:[{id:'b1',name:'دهانات',unit:'م2',qty:10,price:5}]},{id:'p2',name:'م2',value:1,boq:[]}];S.cfg.contractors=[{id:'c1',name:'مقاول'}];S.cfg.ecats=['ضيافة','ضيافة وبوفيه','وقود','خدمات عامه'];
 const E=(id,a,c,x)=>Object.assign({id,type:'expense',status:'approved',project_id:'p1',date:'2026-10-01',amount:a,category:c,account_id:'k'},x);
 S.txs=[E('ind',10,'ضيافة',{indirect:1}),E('ind2',11,'ضيافة وبوفيه',{indirect:1}),E('item',20,'وقود',{boq_id:'b1'}),E('proj',30,'أجور عمالة'),E('co',40,'وقود',{project_id:null}),E('ref',50,'تأمينات',{refund:1}),E('p2',5,'ضيافة',{project_id:'p2',indirect:1}),
 {id:'sub',type:'sub',status:'approved',project_id:'p1',date:'2026-10-01',party_id:'c1',trade:'دهانات',gross:100,net:100,paid:60,account_id:'k',lines:[]},
 {id:'pay',type:'payment',status:'approved',kind:'contractor',project_id:'p1',date:'2026-10-02',party_id:'c1',amount:40,account_id:'k'}];
 perfClear();S.et='list';S.lf.exp={};go('expenses')});
const opt=()=>ev(()=>{const s=document.querySelector('[data-f="exp.type"]');return{v:[...s.options].map(o=>o.value),t:[...s.options].map(o=>o.textContent)}});
const ids=()=>ev(()=>expList().map(t=>t.id).sort().join());
const pick=async v=>{await pg.selectOption('[data-f="exp.type"]',v);await pg.waitForTimeout(60)};
const cats=()=>ev(()=>[...document.querySelectorAll('#exp_catl option')].map(o=>o.value));
let o=await opt();
T('لا تصنيفات ولا «نوع جديد» داخل النوع',!o.v.some(v=>v==='__new'||v.startsWith('c:'))&&!o.t.some(t=>/ضيافة|وقود|خدمات/.test(t)),o);
for(const [k,l] of [['x:ind','مصروف غير مباشر'],['x:item','مصروف مباشر على بند'],['x:proj','مصروف مشروع بلا بند'],['x:co','مصروف شركة'],['x:ref','تأمين مسترد'],['sub','مستخلص مقاول'],['payment','سداد مستحقات']]){await pick(k);
 const r=await ev(()=>({n:expList().length,lab:[...new Set(expList().map(expTypeLabel))]}));T('النوع '+l+' يطابق عمود النوع',r.n>0&&r.lab.length===1&&r.lab[0]===l,r)}
const cover=await ev(()=>Object.keys(EXP_KINDS).reduce((a,k)=>a+expList({type:k}).length,0)===expList({}).length);T('كل حركة تحت نوع واحد فقط',cover);
await pick('expense');T('كل المصروفات العامة',(await ids()).split(',').length===7,await ids());
await pick('sub');T('تصنيفات المقاول تخصه فقط',(await cats()).join()==='دهانات',await cats());
await pick('x:ind');let c=await cats();T('تصنيفات المصروف تظهر مع نوع مصروف',c[0]==='ضيافة'&&c.includes('خدمات عامه')&&!c.includes('دهانات'),c);
await pg.fill('[data-f="exp.cat"]','ضيافة');await ev(()=>document.querySelector('[data-f="exp.cat"]').dispatchEvent(new Event('change',{bubbles:true})));await pg.waitForTimeout(80);
T('الاسم الكامل لا يخلط بالمشابه',(await ids())==='ind,p2',await ids());
T('الاسم الناقص يجمع المشابه',(await ev(()=>expList({cat:'ضياف'}).length))===3);
T('الهمزة والتاء لا تفرق',(await ev(()=>expList({cat:'ضيافه'}).length))===2);
await pick('sub');T('تغيير النوع يمسح تصنيفًا لا يخصه',(await ids())==='sub'&&!(await ev(()=>S.lf.exp.cat)),await ids());
// تصنيف جديد لا يمس النوع
await ev(()=>{S.lf.exp={};render()});const before=(await opt()).v.join();
await pg.click('[data-a=expCatNew]');await pg.fill('#cm_n','رسوم معمل');await pg.click('#msaveBtn');await pg.waitForTimeout(200);
o=await opt();c=await cats();T('التصنيف الجديد في خانته فقط',o.v.join()===before&&c.includes('رسوم معمل'),{o,c});
T('لا تكرار بإملاء مختلف',(await ev(()=>cmSave('exp','خدمات عامة',{},false)))===false);
T('خارج التكرار: ملاحظة السداد تظهر',/سداد مستحقات 40/.test(await ev(()=>(document.getElementById('exp_dup')||{}).textContent||'')));
await ev(()=>{S.lf.exp={type:'c:وقود'};render()});T('فلتر قديم محفوظ يتحول لتصنيف',(await ids())==='co,item'&&(await ev(()=>S.lf.exp.cat==='وقود'&&!S.lf.exp.type)));
await ev(()=>{S.lf.exp={type:'labor'};render()});T('القائمة الفارغة تعرض مسح الفلاتر',await ev(()=>document.querySelectorAll('[data-a=expClr]').length===2));
await pg.click('.empty [data-a=expClr]');T('المسح يعيد الكل',(await ids()).split(',').length===9);
T('لا تمرير أفقي '+w,await ev(()=>document.documentElement.scrollWidth<=innerWidth));
await pg.screenshot({path:'/tmp/exp'+w+'.png'})}
console.log('نجح '+ok+' / فشل '+bad);await b.close();process.exit(bad?1:0)})();
