const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};
S.projects=[{id:'p1',name:'صيانة وترميم مبنى العميد كلية الطب',value:2e6},{id:'p2',name:'عمارة د شريف',value:1e6},{id:'p3',name:'عيادة د معتز المنيل',value:1e6},{id:'p4',name:'شقة د هناء العين السخنة',value:5e5},{id:'p5',name:'وجهات شريف مختار',value:1e6}];
S.accounts=[{id:'c1',name:'عهدة محمد عصام',cust:1,opening:0},{id:'b1',name:'خزنة الشركة',kind:'cash',opening:0}];S.txs=[];S.cfg.contractors=[];S.cfg.workers=[];
const rows=[['م','تاريخ','بيان','الموقع','بند الاعمال','المنصرف','العهدة'],
[1,'٢٠٢٦/١٢/٠٣','باقي عهده قديمه','','عهده','',21176],
[2,'٢٠٢٦/١٢/٠٣','من حساب عيادة د معتز (المنيل)','عيادة د معتز (المنيل)','','',100000],
[3,'٢٠٢٦/١٢/٠٧','من حساب عمارة د شريف','عمارة د شريف','','',70000],
[4,'٢٠٢٦/١٢/٠٦','عمر مكتب (م/ رفعت)','','عهده','',250000],
[5,'٢٠٢٦/١٢/٠٣','اكرامية مكتب العميد','مبنى عميد كلية الطب قصر العيني','',450,''],
[6,'٢٠٢٦/١٢/٠٣','فاتورة رقم 1','مبنى عميد كلية الطب قصر العيني','بكرة ليد',975,''],
[7,'٢٠٢٦/١٢/٠٤','ضيافة عمال','مبنى العميد','',4260,'']];
ciLoadRows(rows);window.__r=S.ci.rows});
const k=await pg.evaluate(()=>S.ci.rows.map(r=>[r.kind,r.proj||r.src||'',r.cat]));console.log(JSON.stringify(k));
T('رصيد سابق',k[0][0]==='open');T('إيراد معتز',k[1][0]==='rev'&&k[1][1]==='p3',k[1]);T('إيراد شريف',k[2][0]==='rev'&&k[2][1]==='p2',k[2]);T('غير واضح',k[3][0]==='unk',k[3]);
T('ضيافة على العميد',k[6][1]==='p1',k[6]);T('اكرامية على العميد',k[4][1]==='p1',k[4]);T('مشتريات العميد',k[5][0]==='buy'&&k[5][1]==='p1',k[5]);
await pg.evaluate(()=>{S.ci.acc='c1';go('custimp')});T('تعرض المعاينة',await pg.evaluate(()=>document.querySelector('#main').textContent.includes('حمّل')));
await pg.evaluate(()=>ACT.ciGo());await pg.waitForTimeout(500);
const r=await pg.evaluate(()=>({n:S.txs.length,op:S.accounts[0].opening,pend:S.txs.filter(t=>t.status==='pending').length,rev:S.txs.filter(t=>t.type==='revenue').length,bal:accStats(S.accounts[0]).bal,p1:projTotals('p1').cost}));console.log(JSON.stringify(r));
T('الرصيد الافتتاحي',r.op===21176,r);T('قيود',r.n===6,r);T('إيرادان',r.rev===2,r);T('معلّق واحد (مصدر غير واضح)',r.pend===1,r);
await pg.evaluate(()=>ACT.ciGo&&0);
// تكرار
await pg.evaluate(()=>{ciLoadRows([['م','تاريخ','بيان','الموقع','بند','المنصرف','العهدة'],[1,'2026-12-03','فاتورة رقم 1','مبنى عميد كلية الطب قصر العيني','بكرة ليد',975,'']]);S.ci.acc='c1'});await pg.evaluate(()=>ACT.ciGo());
T('منع التكرار',await pg.evaluate(()=>S.txs.length)===6);
// تصحيح مشروع
await pg.evaluate(async()=>{S.txs.push({id:'lab1',type:'labor',project_id:'p5',date:'2026-12-03',rows:[{name:'ع',total:500}],total:500,net:500,status:'approved'});perfClear();S.fp={from:'p5',type:'',q:'',sel:{lab1:true}};go('fixproj')});
await pg.selectOption('#fp_to','p1');await pg.evaluate(()=>ACT.fpGo());await pg.waitForTimeout(300);
T('نقل مشروع',await pg.evaluate(()=>S.txs.find(t=>t.id==='lab1').project_id)==='p1');
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
