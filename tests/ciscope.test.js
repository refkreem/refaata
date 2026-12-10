const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext()).newPage();
pg.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
const r=await pg.evaluate(async()=>{S.user='a';S.role='admin';window.toast=()=>{};
S.projects=[{id:'p1',name:'مبنى العميد كلية الطب',value:1e6},{id:'p2',name:'عيادة د معتز المنيل',value:1e6}];
S.accounts=[{id:'c1',name:'محمد عصام',cust:1,opening:100},{id:'c2',name:'محمد عصام',kind:'cash',opening:50},{id:'b',name:'بنك',kind:'bank'}];
S.txs=[{id:'t1',type:'expense',amount:10,account_id:'c2',project_id:'p1',date:'2026-12-01',status:'approved'}];
scSet('proj','p1');const n1=S.projects.length;
ciApply([['م','تاريخ','بيان','الموقع','بند','المنصرف','العهدة'],[1,'2026-12-03','من حساب عيادة د معتز','عيادة د معتز','','',500]]);const before=S.ci.rows[0].proj||'';
go('custimp');const n2=S.projects.length;const after=S.ci.rows[0].proj;
// kind change guess
S.ci.rows[0].kind='unk';S.ci.rows[0].proj='';document.dispatchEvent(new Event('x'));
const sel=document.querySelector('[data-ci="0.kind"]');if(sel){sel.value='rev';sel.dispatchEvent(new Event('change',{bubbles:true}))}
const guessed=S.ci.rows[0].proj;
const g=acDupGroups().length;
go('health');document.title='';
ACT.accMerge();await new Promise(r=>setTimeout(r,100));document.getElementById('am_keep').value='c1';await S.modalSave();
return{n1,n2,before,after,guessed,g,acc:S.accounts.map(a=>a.id+':'+a.opening),tx:S.txs[0].account_id}});
console.log(JSON.stringify(r));
T('وضع التركيز يُنهى',r.n1===1&&r.n2===2,r);T('إعادة التصنيف بالمشاريع كلها',r.after==='p2',r);T('تخمين المشروع عند اختيار إيراد',r.guessed==='p2',r);T('كشف مكرر',r.g===1,r);T('دمج',r.acc.join()==='c1:150,b:undefined'&&r.tx==='c1',r);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
