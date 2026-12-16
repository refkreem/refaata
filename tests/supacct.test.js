const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(async()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[{id:'a1',name:'الخزينة',opening:5000}];S.cfg.suppliers=['مورد أ','مورد ب'];S.cfg.supInfo={'مورد أ':{open:100}};
 S.projects=[{id:'p1',name:'مشروع 1',value:1e6,boq:[]}];
 S.txs=[{id:'i1',type:'purchase',to_stock:true,date:'2026-01-04',supplier:'مورد أ',project_id:'',total:1000,vat:0,paid:300,account_id:'a1',lines:[{item:'أسمنت',unit:'كيس',qty:10,price:100}],status:'approved'},
 {id:'i2',type:'purchase',date:'2026-02-04',supplier:'مورد أ',project_id:'p1',total:500,vat:0,paid:500,account_id:'a1',lines:[{item:'رمل',unit:'م3',qty:5,price:100}],status:'approved'},
 {id:'i3',type:'payment',kind:'supplier',party:'مورد أ',amount:200,date:'2026-03-01',account_id:'a1',status:'approved'}];
 for(const t of S.txs)await dbSet('txs',t);await stkPost([{kind:'out',date:'2026-01-10',item:'أسمنت',unit:'كيس',qty:4,project_id:'p1',price:100,amount:400}]);go('suppliers')});
await pg.waitForTimeout(300);
let r=await ev(()=>({l:supplierLedger('مورد أ').bal,s:supStmtRows('مورد أ').close,n:supStmtRows('مورد أ').rows.length,txt:document.querySelector('#main').textContent}));
T('رصيد الكشف = رصيد الدفتر = 600',r.l===600&&r.s===600,r);T('5 قيود (توريدان + مدفوعان + سداد)',r.n===5,r.n);
T('الصرف من المخزن لا يضيف لحساب المورد',r.s===600,r.s);
T('ملخص الموردين وزر الكشف في الشاشة',r.txt.includes('إجمالي التوريدات')&&r.txt.includes('📒 كشف'),r.txt.slice(0,200));
await ev(()=>ACT.supStmt('0'));await pg.waitForTimeout(200);
r=await ev(()=>document.querySelector('#main').textContent);
T('صفحة الكشف: أصناف وبيان للمخزن وللمشروع',r.includes('أسمنت')&&r.includes('للمخزن')&&r.includes('مشروع 1')&&r.includes('حساب المورد'),r.slice(0,300));
// فترة: من 2026-02-01 يبدأ برصيد 800
await ev(()=>{S.lf.sup={from:'2026-02-01'};render()});r=await ev(()=>supStmtRows('مورد أ','2026-02-01',''));
T('رصيد أول الفترة 800 والختامي 600',r.open===800&&r.close===600,[r.open,r.close]);
r=await ev(()=>{try{ACT.supStmtXl();return 1}catch(e){return String(e)}});T('تصدير Excel',r===1,r);
await ev(()=>ACT.supStmtBack());r=await ev(()=>!S.supView&&document.querySelector('#main').textContent.includes('إجمالي التوريدات'));T('رجوع للقائمة',r);
r=await ev(()=>supStmtRows('مورد ب').close);T('مورد بلا حركات = 0',r===0,r);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
