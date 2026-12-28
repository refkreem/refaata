/* صفحة المصروفات والإيرادات تطابقان إجمالي الشيت رغم ضم الاستقطاعات للمستخلص */
const {chromium}=require('playwright');let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
const H='التاريخ\tنوع المستند\tالتصنيف\tمن\tالجهه\tالمشروع\tبنود الاعمال\tالوحده\tالكميه\tتفاصيل البند\tقيمه الدفعات\tالمبلغ المنصرف\n',P='مبنى س';
const row=(d,doc,cat,det,c,a)=>[d,doc,cat,'','',P,'','','',det,c,a].join('\t')+'\n';
const TSV=H+row('01/09/2026','مصروف','ضيافة','شاي','','1500')+row('27/09/2026','إيرادات','دفعة إيراد','مستخلص 1','1000000','')+row('27/09/2026','سداد مستحقات','مصاريف مستقطعة غير مستردة','استقطاعات ضرائب','','300000')+row('27/09/2026','سداد مستحقات','تأمينات','استقطاع تأمين نهائي','','50000')+row('12/11/2026','مشتريات','مرتجعات','مرتجع للمبات','2870','')+row('02/09/2026','مصروف','انتقالات','مواصلات','','700');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await b.newPage({viewport:{width:+process.env.W||1400,height:900}});pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';S.accounts=[{id:'bk',name:'بنك',kind:'bank',opening:0}];S.txs=[];S.projects=[{id:'p1',name:'مبنى س',value:5e6,boq:[]}]});
const load=async()=>{await ev(()=>go('ledimp'));await pg.fill('#led_ta',TSV);await pg.click('[data-a=ledRead]');await pg.waitForTimeout(200);await ev(()=>{S.led.map={'مبنى س':'p1'};render()});const a=await ev(()=>($('led_after')||{}).textContent||'');await pg.click('[data-a=ledGo]');await pg.waitForTimeout(500);return a};
const a=await load();T('شاشة الاستيراد تشرح ما سيظهر',/350,000/.test(a)&&/2,870/.test(a),a);
const q=()=>ev(()=>{S.lf.exp={project:'p1'};S.et='list';go('expenses');const k=[...document.querySelectorAll('.kpi .v')].slice(0,2).map(e=>e.textContent),t=document.querySelector('#main').innerText,rows=expWh().map(x=>[x.category,x.amount]);const cost=projTotals('p1').cost,nt=S.txs.length;go('revenues');const r=document.querySelector('.kpi .v').textContent;return{k,rows,cost,nt,r,s:document.querySelector('.kpi .s').textContent,type:/استقطاع من المستخلص/.test(t),wh:S.txs.find(x=>x.type==='revenue').wh}});
let o=await q();T('إجمالي المصروفات = الشيت 352,200',o.k.every(x=>x==='352,200'),o);T('كل استقطاع بتصنيفه في الشيت',JSON.stringify(o.rows)===JSON.stringify([['مصاريف مستقطعة غير مستردة',300000],['تأمينات',50000]]),o.rows);T('المستلم = دفعة الإيراد في الشيت',o.r==='1,000,000'&&/1,350,000/.test(o.s),o);
T('غير المستردة تكلفة والتأمين النهائي محتجز',o.cost===302200&&o.wh.find(w=>w.k==='ret').amt===50000,o);
T('الفلتر بالنوع والتصنيف',await ev(()=>{const f=x=>expAll(x).reduce((s,t)=>s+expAmt(t),0);return f({type:'whx'})===350000&&f({cat:'تأمينات'})===50000&&f({type:'purchase'})===0&&f({q:'ضرائب'})===300000}));
T('الخزينة لا تتأثر بالعرض',await ev(()=>!S.txs.some(t=>t.type==='whx')));
await ev(()=>{const r=S.txs.find(x=>x.type==='revenue');delete r.wh_src;r.wh=[{k:'tax',amt:350000}]});o=await q();T('المحمَّل سابقًا يطابق بلا إعادة تحميل',o.k[0]==='352,200',o);
const n=o.nt;await load();o=await q();T('إعادة تحميل الشيت تضيف التصنيف بلا تكرار',o.nt===n&&o.rows.length===2&&o.k[0]==='352,200'&&o.cost===302200,o);
if(process.env.SHOT){await ev(()=>{S.lf.exp={project:'p1'};go('expenses')});await pg.waitForTimeout(200);await pg.screenshot({path:process.env.SHOT});await ev(()=>go('revenues'));await pg.waitForTimeout(200);await pg.screenshot({path:process.env.SHOT.replace('.png','r.png')})}
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})()
