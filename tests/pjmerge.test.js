const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(async()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[];S.cfg.siteMap={};S.cfg.staff=[{name:'م',project_id:'b'}];
 S.projects=[{id:'a',name:'تجديد وتطوير وحدة الاقامة بالدور الخامس - مستشفى الاطفال الجامعى التخصصى',value:35e6,boq:[{id:'x1',name:'بند',unit:'م',qty:1,price:1}],created:'2026-03-01'},
 {id:'b',name:'تجديد وتطوير وحدة الاقامة بالدور الخامس - ابوالريش الياباني',value:0,boq:[],auto:'import',created:'2026-12-01'},
 {id:'c',name:'مدرج الرابع هشام الساكت 2026',value:0,boq:[],auto:'import',created:'2026-12-01'},
 {id:'d',name:'مدرج الدور الرابع كلية الطب هشام الساكت 2026',value:9e6,boq:[],created:'2026-10-01'},
 {id:'e',name:'مشروع مختلف تماما عن غيره',value:1e6,boq:[]}];
 S.txs=[{id:'t1',type:'expense',project_id:'b',amount:5,date:'2026-01-01',status:'approved'},{id:'t2',type:'expense',project_id:'c',amount:7,date:'2026-01-02',status:'approved'},{id:'t3',type:'expense',project_id:'a',amount:1,date:'2026-01-02',status:'approved'}];
 for(const p of S.projects)await dbSet('projects',p);for(const t of S.txs)await dbSet('txs',t);go('projects')});
await pg.waitForTimeout(300);
const a=await ev(()=>({pairs:pjDupPairs().map(x=>x[0].id+'>'+x[1].id),banner:!!document.querySelector('[data-a=pjMergePair]'),mb:!!document.querySelector('.pjmb')}));
T('يقترح دمج b في a و c في d فقط',a.pairs.sort().join()==='b>a,c>d',a.pairs);T('البانر وزر الدمج بالتحديد ظاهران',a.banner&&a.mb,a);
await pg.click('[data-a=pjMergePair][data-p="b|a"]');await pg.waitForTimeout(300);
const r=await ev(()=>({ids:S.projects.map(p=>p.id).join(),t1:S.txs.find(t=>t.id==='t1').project_id,staff:S.cfg.staff[0].project_id,sm:Object.values(S.cfg.siteMap).join()}));
T('حذف المصدر ونقل حركاته',r.ids==='a,c,d,e'&&r.t1==='a',r);T('تحديث ارتباط الموظف وحفظ الاسم كمرادف',r.staff==='a'&&r.sm==='a',r);
await ev(()=>ACT.pjMergeAllDup());await pg.waitForTimeout(300);
T('دمج الكل',(await ev(()=>S.projects.map(p=>p.id).join()))==='a,d,e'&&(await ev(()=>S.txs.find(t=>t.id==='t2').project_id))==='d');
// بالتحديد
await ev(()=>{S.pjSel={a:true,e:true};go('projects')});await pg.waitForTimeout(200);
T('زر الدمج بالتحديد يُفعَّل عند اثنين',await ev(()=>!document.querySelector('.pjmb').disabled));
await pg.click('.pjmb');await pg.waitForTimeout(200);await pg.selectOption('#pj_main','a');await pg.click('#modal .btn.p');await pg.waitForTimeout(300);
T('دمج المحدد في الأساسي',(await ev(()=>S.projects.map(p=>p.id).join()))==='a,d');
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
