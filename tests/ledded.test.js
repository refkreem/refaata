const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
/* عنوان التاريخ ضائع (400) + استقطاع يُضم للمستخلص + مرتجع لا يُعدّ إيرادًا + تاريخ بشرطتين */
const H='400\tنوع المستند\tرقم المستند\tالمشروع\tبنود الاعمال\tالوحده\tالكميه\tتفاصيل البند\tقيمه الدفعات\tالمبلغ المنصرف\n';
const P='مبنى س';
const TSV=H+
`01/09/2026\tالخزينة\t\t${P}\tمصاريف ادارية\t\t\tكهرباء\t\t1000\n`+
`02/09/2026\tالخزينة\t\t${P}\tمصاريف ادارية\t\t\tمياه\t\t500\n`+
`27/09/2026\tبنك فيصل\t\t${P}\tدفعات أخرى\t\t\tمستخلص 1\t1000000\t\n`+
`27/09/2026\tالأستقطاعات\t\t${P}\tتامينات وضرائب\t\t\tاستقطاعات منهم 200.000 تأمين نهائي\t\t300000\n`+
`12/11/2026\tعهدة محمد عصام\t\t${P}\tمرتجعات\t\t\tمرتجع للمبات\t2870\t\n`+
`05/09/2026\tالخزينة\t\t${P}\tتامينات وضرائب\t\t\tتامين ابتدائى مبنى آخر (2)\t\t200000\n`+
`19//09/2026\tمخزن المساحة\t\t${P}\tاعمال الكهرباء\t\t3\tحامل\t\t1050\n`;
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext()).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[{id:'bk',name:'بنك فيصل',kind:'bank',opening:0}];S.txs=[];S.cfg.contractors=[];S.projects=[{id:'p1',name:'مبنى س',value:5e6,boq:[]}]});
await ev(()=>go('ledimp'));await pg.fill('#led_ta',TSV);await pg.click('[data-a=ledRead]');await pg.waitForTimeout(200);
const r=await ev(()=>({n:(S.led.rows||[]).length,err:S.led.err}));T('قرأ الملف رغم أن عنوان التاريخ رقم 400',r.n===7,r);
await ev(()=>{S.led.dm['بنك فيصل'].acc='bk'});await pg.click('[data-a=ledGo]');await pg.waitForTimeout(500);
const o=await ev(()=>{const rv=S.txs.filter(t=>t.type==='revenue');return{n:S.txs.length,rv:rv.map(t=>[t.amount,(t.wh||[]).map(w=>w.k+':'+w.amt).join()]),cost:Math.round(projTotals('p1').cost),bank:accStats(S.accounts[0]).bal,store:S.txs.filter(t=>t.date==='2026-09-19').length,ref:S.txs.filter(t=>t.refund).length,atoms:Math.round(costAtoms({project:'p1'}).reduce((a,x)=>a+x.amount,0))}});
T('الاستقطاع ضُمّ للمستخلص: الإجمالي 1,300,000',o.rv.length===1&&o.rv[0][0]===1300000,o.rv);
T('التقسيم: محتجز 200,000 + ضريبة 100,000',o.rv[0][1]==='ret:200000,tax:100000',o.rv);
T('المحتجز ليس تكلفة، والضريبة المستقطعة تكلفة، والمرتجع ينقصها: 2550+100000−2870',o.cost===99680,o.cost);T('التأمين الابتدائي مسترد لا تكلفة ومخصوم من الخزينة',o.ref===1&&o.atoms===99680,o);
T('البنك يستلم الصافي 1,000,000 فقط',o.bank===1000000,o.bank);
T('تاريخ بشرطتين 19//09 قُرئ',o.store===1,o);
await ev(()=>{S.projects.push({id:'p2',name:'صيانة وترميم مبنى س الكبير',value:0,boq:[]});S.ledMv={from:'p1',to:'p2'}});
await pg.evaluate(()=>{window.confirm=()=>true});await pg.evaluate(()=>ACT.ledMove());await pg.waitForTimeout(300);
const mv=await ev(()=>({a:S.txs.filter(t=>t.project_id==='p2').length,b:S.txs.filter(t=>t.project_id==='p1').length,rv:projTotals('p2').revenue,cost:Math.round(projTotals('p2').cost)}));
T('نقل السجل للمشروع الآخر بلا تغيير مبالغ',mv.b===0&&mv.a===6&&mv.cost===99680&&mv.rv===1300000,mv);
const mt=await ev(()=>{S.cfg.siteMap={};S.projects=[{id:'w',name:'صيانة وترميم مبني العميد كلية الطب',boq:[]},{id:'x',name:'صيانة وترميم مبنى 1 و 2 - مدينة رعاية الطالبات',boq:[]}];return ledMatchProj('مبنى العميد كلية طب القصر العينى2026.')});
T('اسم المحاسب يطابق مشروع العميد القائم تلقائيًا',mt==='w',mt);
/* تحميل أول على مشروع جديد ثم إعادة التحميل بعد وجود المشروع القائم: يجب أن تنتقل الحركات لا أن تُهمل كمكررة */
await ev(()=>{S.txs=[];S.projects=[{id:'old',name:'مبنى س',value:1,boq:[]}];S.cfg.siteMap={};S.led.map={'مبنى س':'old'}});
await ev(()=>go('ledimp'));await pg.fill('#led_ta',TSV);await pg.click('[data-a=ledRead]');await pg.waitForTimeout(200);await ev(()=>{S.led.map={'مبنى س':'old'};S.led.dm['بنك فيصل'].acc='bk'});await pg.click('[data-a=ledGo]');await pg.waitForTimeout(400);
await ev(()=>{S.projects.push({id:'good',name:'صيانة وترميم مبنى س الكبير',value:0,boq:[]})});
await ev(()=>go('ledimp'));await pg.fill('#led_ta',TSV);await pg.click('[data-a=ledRead]');await pg.waitForTimeout(200);await ev(()=>{S.led.map={'مبنى س':'good'};S.led.dm['بنك فيصل'].acc='bk'});await pg.click('[data-a=ledGo]');await pg.waitForTimeout(500);
const rl=await ev(()=>({good:S.txs.filter(t=>t.project_id==='good').length,old:S.txs.filter(t=>t.project_id==='old').length,all:S.txs.length,rev:projTotals('good').revenue,msg:S.led.done&&S.led.done.replace(/<[^>]*>/g,'').slice(0,160)}));
T('إعادة التحميل تنقل الحركات للمشروع الصحيح بلا تكرار',rl.good===6&&rl.old===0&&rl.all===6&&rl.rev===1300000,rl);
const mm=await ev(()=>{S.cfg.siteMap={};S.projects=[{id:'a',name:'صيانة وترميم مبني العميد كلية الطب',boq:[]},{id:'b',name:'واجهات مباني شريف مختار و المطبخ و المنيل قصر العيني بكلية الطب قصر عيني.2026',boq:[]},{id:'c',name:'مردم الدور الرابع كلية الطب هشام الساكت 2026',boq:[]},{id:'d',name:'صيانة وترميم مبنى 1 و 2 - مدينة رعاية الطالبات',boq:[]}];return[ledMatchProj('مبنى العميد كلية طب القصر العينى2026.'),ledMatchProj('واجهات مباني شريف مختار المنيل قصر العيني 2026')]});
T('العميد يطابق مشروع العميد لا مشروع واجهات شريف مختار',mm[0]==='a'&&mm[1]==='b',mm);
const rc=await ev(()=>S.led.done.replace(/<[^>]*>/g,''));T('رسالة المطابقة تفسّر الفرق بين إجمالي الملف والتكلفة',/مطابقة مع الملف/.test(rc)&&/استقطاعات العميل/.test(rc),rc.slice(-260));
console.log('نجح',ok,'فشل',bad);await b.close()})();
