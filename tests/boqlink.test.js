const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(async()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[{id:'ac',name:'عهدة',type:'cash',opening:0}];
 S.projects=[{id:'p1',name:'العميد',value:1e6,boq:[{id:'b1',name:'تكسير أرضيات',group:'أعمال تعديل وتكسير',qty:100,price:50,unit:'م2'},{id:'b2',name:'تكسير حوائط',group:'أعمال تعديل وتكسير',qty:50,price:60,unit:'م2'},{id:'b3',name:'دهان بلاستيك',group:'أعمال دهانات',qty:500,price:30,unit:'م2'}]}];S.txs=[];
 S.cfg.closedTo='';
 S.txs.push({id:'e1',type:'expense',project_id:'p1',amount:1000,date:'2026-12-05',status:'approved',category:'مصروفات موقع',desc:'تكسير ارضيات دور اول',account_id:'ac'});
 S.txs.push({id:'e2',type:'expense',project_id:'p1',amount:700,date:'2026-12-06',status:'approved',category:'مصروفات موقع',desc:'تكسير ارضيات دور ثاني',account_id:'ac'});
 S.txs.push({id:'e3',type:'expense',project_id:'p1',amount:300,date:'2026-12-06',status:'approved',category:'ضيافة',desc:'مشروبات',account_id:'ac'});
 S.txs.push({id:'e4',type:'expense',project_id:'p1',amount:900,date:'2026-12-07',status:'approved',category:'مصروفات موقع',desc:'دهان بلاستيك وجه اول',account_id:'ac'});
 S.txs.push({id:'p1x',type:'purchase',project_id:'p1',supplier:'مورد',total:500,paid:500,date:'2026-12-04',status:'approved',lines:[{item:'تكسير حوائط معدات',qty:1,price:500,boq_id:null}]});
 S.txs.push({id:'l1',type:'labor',project_id:'p1',date:'2026-12-03',status:'approved',total:400,net:400,rows:[{name:'أحمد',work:'',total:400}]});
 S.txs.push({id:'pend',type:'expense',project_id:'p1',amount:5000,date:'2026-12-08',status:'pending',category:'x',desc:'تكسير معلق'});
 for(const t of S.txs)await dbSet('txs',t);for(const p of S.projects)await dbSet('projects',p);perfClear();S.lf.lk={pid:'p1'};go('boqlink')});
await pg.waitForTimeout(300);
let r=await ev(()=>{var M=lkModel('p1');return{unl:M.totU,lnk:M.totL,groups:M.groups.map(g=>g.k+':'+g.amt),html:document.body.innerText.indexOf('ربط التكاليف بالمقايسة')>=0,rows:document.querySelectorAll('.lk_sel').length}});
T('البند المعلّق لا يدخل (إجمالي 3800)',Math.round(r.unl)===3800,r);T('الصفحة تعرض صفوفًا',r.rows>=4,r);
r=await ev(()=>{var M=lkModel('p1'),o={};M.groups.forEach(g=>{o[g.k]=lkSuggest('p1',g)});return o});
T('تكسير ارضيات ← بند تكسير أرضيات',Object.entries(r).some(([k,v])=>k.startsWith('e|')&&k.indexOf('تكسير')>=0&&v.id==='b1'),r);
T('مشتريات تكسير حوائط ← بند تكسير حوائط',Object.entries(r).some(([k,v])=>k.startsWith('p|')&&v.id==='b2'),r);
T('الضيافة غير مباشرة بلا اقتراح',Object.entries(r).some(([k,v])=>v.how==='ind'&&!v.id),r);
T('الأجور بلا وصف بلا اقتراح',Object.entries(r).some(([k,v])=>k.startsWith('l|')&&!v.id),r);
// تطبيق المقترحات
await ev(()=>{ACT.lkAll('1')});await ev(()=>ACT.lkApply());await pg.waitForTimeout(300);
r=await ev(()=>({e1:S.txs.find(t=>t.id==='e1').boq_id,e2:S.txs.find(t=>t.id==='e2').boq_id,e4:S.txs.find(t=>t.id==='e4').boq_id,e3:S.txs.find(t=>t.id==='e3').boq_id||'',pl:S.txs.find(t=>t.id==='p1x').lines[0].boq_id,pend:S.txs.find(t=>t.id==='pend').boq_id||'',U:lkModel('p1').totU,map:Object.keys((S.cfg.boqLinkMap||{}).p1||{}).length,cost:projTotals('p1').cost,use:itemUse('p1','b1')}));
T('e1 وe2 ← بند الأرضيات',r.e1==='b1'&&r.e2==='b1',r);T('الدهان ← بنده',r.e4==='b3',r);T('مشتريات ← بند الحوائط',r.pl==='b2',r);
T('الضيافة لم تُمس',r.e3==='',r);T('المعلّق لم يُمس',r.pend==='',r);T('المتبقي بلا بند 700 (ضيافة300+عمالة400)',Math.round(r.U)===700,r.U);
T('الاقتراحات حُفظت للتعلّم',r.map>=3,r.map);T('تكلفة المشروع لم تتغير 3800',Math.round(r.cost)===3800,r.cost);
// اختيار يدوي لصف الأجور + ترك الضيافة
await ev(()=>{var M=lkModel('p1'),st=lkSt();M.groups.forEach(g=>{if(g.k.startsWith('l|')){st.sel[g.k]='b1';st.chk[g.k]=true}})});await ev(()=>ACT.lkApply());await pg.waitForTimeout(200);
r=await ev(()=>({l:S.txs.find(t=>t.id==='l1').rows[0].boq_id,U:lkModel('p1').totU}));T('اختيار يدوي لصف الأجور',r.l==='b1',r);T('بقي الضيافة فقط 300',Math.round(r.U)===300,r.U);
// فترة مقفلة
await ev(async()=>{S.cfg.closedTo='2026-12-06';S.txs.push({id:'z1',type:'expense',project_id:'p1',amount:77,date:'2026-12-01',status:'approved',category:'مصروفات موقع',desc:'تكسير قديم'});await dbSet('txs',S.txs[S.txs.length-1]);perfClear();var st=lkSt();var M=lkModel('p1');M.groups.forEach(g=>{if(g.txt.indexOf('تكسير قديم')>=0){st.sel[g.k]='b1';st.chk[g.k]=true}})});
await ev(()=>ACT.lkApply());r=await ev(()=>S.txs.find(t=>t.id==='z1').boq_id||'');T('فترة مقفلة لا تُمس',r==='',r);
// تكلفة البند تظهر في ضبط التكلفة
r=await ev(()=>{S.cfg.closedTo='';var u=itemUse('p1','b1');return u});T('التكلفة المربوطة تظهر في استخدام البند',JSON.stringify(r).length>20,r);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
