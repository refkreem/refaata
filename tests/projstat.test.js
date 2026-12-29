/* ملخص حالة المشروع في صفحة التكاليف */
const {chromium}=require('playwright');let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await b.newPage({viewport:{width:+process.env.W||1400,height:1000}});pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';S.accounts=[{id:'c',name:'الخزينة الرئيسية',kind:'cash',opening:0}];
const B=(id,name,group,v)=>({id,code:id,name,group,unit:'عدد',qty:1,price:v});
S.projects=[{id:'p1',name:'مبنى س',value:1000000,boq:[B('1','دهانات بلاستيك','أعمال دهانات',400000),B('2','توريد أحواض','أعمال صحية — تشطيب',150000),B('3','كشافات إضاءة','أعمال كهربائية',200000),B('4','وحدات تكييف','أعمال تكييف',150000),B('5','كاشف دخان','أعمال إنذار حريق',60000),B('6','مخارج أكسجين','أعمال غازات طبية',40000)]},{id:'p2',name:'آخر',value:5,boq:[]}];
const t=(o)=>Object.assign({status:'approved',by:'a@x.com',project_id:'p1',account_id:'c'},o),pu=(id,bq,v,it)=>t({id,type:'purchase',date:'2026-05-01',lines:[{item:it,qty:1,price:v,boq_id:bq}],total:v,paid:v});
S.txs=[t({id:'r2',type:'revenue',date:'2026-06-01',kind:'مستخلص جاري',amount:300000,wh:[{k:'tax',amt:20000},{k:'ret',amt:15000}]}),t({id:'r1',type:'revenue',date:'2026-04-01',kind:'مستخلص جاري',amount:200000,wh:[]}),t({id:'r0',type:'revenue',date:'2026-04-15',kind:'دفعة مقدمة',amount:100000,wh:[]}),t({id:'rx',type:'revenue',project_id:'p2',date:'2026-04-15',kind:'مستخلص جاري',amount:77,wh:[]}),
pu('a','1',90000,'دهان'),pu('b','2',160000,'حوض'),pu('c1','3',50000,'كشاف'),pu('d',null,30000,'كابل كهرباء'),pu('e','6',10000,'مخرج أكسجين'),t({id:'x',type:'expense',date:'2026-05-02',category:'إكراميات',desc:'إكرامية',amount:5000,indirect:1}),t({id:'z',type:'expense',ret_in:1,boq_id:'1',date:'2026-05-03',category:'مرتجع خامات',desc:'مرتجع',amount:-1000})];
S.lf.costs={project:'p1'};go('costs')});
const m=await ev(()=>{const m=psModel(proj('p1')),o={};m.rows.forEach(r=>o[r.l]=[r.c,r.boq]);return{o,pay:m.pay.map(x=>[x.l,x.net]),net:m.net,wh:m.wh,ret:m.ret,boq:m.boq,cost:m.cost,res:m.res,pc:projTotals('p1').cost,sum:m.rows.reduce((s,r)=>s+r.c,0)}});
T('الدفعات بالترتيب والمقدمة أولًا',JSON.stringify(m.pay)===JSON.stringify([['الدفعة المقدمة',100000],['الدفعة الأولى',200000],['الدفعة الثانية',265000]]),m.pay);
T('إجمالي المستلم والاستقطاع',m.net===565000&&m.wh===35000&&m.ret===15000,m);T('المقايسة = شاشة المقايسة',m.boq===1000000&&await ev(()=>{const a=bfProj(proj('p1')).rows,b=psModel(proj('p1')).rows;return a.every(x=>b.some(y=>y.l===x.t&&y.boq===x.v))}));
T('كل نوع: المصروف بجانب المقايسة',JSON.stringify([m.o['الأعمال الاعتيادية'],m.o['الأعمال الصحية'],m.o['الأعمال الكهربائية'],m.o['أعمال التكييف'],m.o['أعمال الإنذار والحريق'],m.o['الغازات الطبية']])===JSON.stringify([[89000,400000],[160000,150000],[80000,200000],[0,150000],[0,60000],[10000,40000]]),m.o);
T('مجموع الأنواع = تكلفة المشروع',m.cost===m.pc&&Math.abs(m.sum-m.pc)<0.01,m);T('الفائض',m.res===600000-m.cost,m);
const tx=await ev(()=>($('ps_card')||{}).innerText||'');T('البطاقة ظاهرة وتلوّن الزيادة',/الدفعة الثانية/.test(tx)&&await ev(()=>document.querySelectorAll('#ps_card tr.rbad').length===1),tx);
if(process.env.SHOT)await (await pg.$('#ps_card')).screenshot({path:process.env.SHOT});
T('ورقة Excel والتقرير',await ev(()=>{let n;const o=xlExport;xlExport=(a,s)=>{n=s[0].name};ACT.costXl();xlExport=o;return n==='حالة المشروع'&&REPS.projstat.run({project:'p1'}).rows.length>10}));
T('فلتر التاريخ لا يغيّر الحالة',await ev(()=>{S.lf.costs={project:'p1',from:'2030-01-01'};render();return/565,000/.test($('ps_card').innerText)}));
await ev(()=>{S.lf.costs={project:'p2'};render()});T('مشروع بلا مقايسة لا يتعطل',await ev(()=>!!$('ps_card')));await ev(()=>{S.lf.costs={};render()});T('كل المشاريع: لا بطاقة',await ev(()=>!$('ps_card')));
await ev(()=>{S.projects[0].boq.forEach(b=>b.price*=12.3457);S.txs.forEach(t=>{if(t.type==='revenue')t.amount=t.amount*30+0.55});S.lf.costs={project:'p1'};render()});await pg.waitForTimeout(150);if(process.env.SHOT)await (await pg.$('#ps_card')).screenshot({path:process.env.SHOT});
T('جداول البطاقة تظهر كاملة بأرقام بالملايين',await ev(()=>[...document.querySelectorAll('#ps_card .tw')].every(e=>e.scrollWidth<=e.clientWidth+1)),await ev(()=>[...document.querySelectorAll('#ps_card .tw')].map(e=>[e.scrollWidth,e.clientWidth])));
T('لا تمرير أفقي',await ev(()=>document.documentElement.scrollWidth<=innerWidth+1));
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})()
