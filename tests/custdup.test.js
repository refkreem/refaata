const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext()).newPage();
pg.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
const r=await pg.evaluate(()=>{S.user='a';S.role='admin';window.toast=()=>{};S.projects=[{id:'t',name:'مبنى 1 و2 الطالبات',value:1e6}];S.accounts=[{id:'c',name:'عهدة',cust:1}];
S.txs=[{id:'x',type:'expense',date:'2026-12-04',amount:4260,project_id:'t',status:'approved'}];
ciLoadRows([['م','تاريخ','بيان','الموقع','بند','المنصرف','العهدة'],[1,'2026-12-04','ضيافة عمال','مبني 1و2','',4260,''],[2,'2026-12-05','فاتورة رقم 5','مبني 1و3','جلوب',4263,'']]);return S.ci.rows.map(r=>[r.skip,r.proj])});
T('مكرر',r[0][0]===true,r);T('غير مكرر',r[1][0]===false,r);T('مبنى1 الطالبات',r[0][1]==='t'&&r[1][1]==='t',r);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
