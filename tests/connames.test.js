const {chromium}=require('playwright');
/* الاسم للاسم والبند للبند: التحميل لا ينشئ مقاولًا باسم بند، والعرض لا يخلطهما، والتنظيف يحفظ المبالغ ويُتراجع عنه */
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1280,height:800}})).newPage();let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:(bad++,console.log('✗',n,JSON.stringify(x)))};
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);const ev=(f,a)=>pg.evaluate(f,a);
const P='مبنى الاختبار';
await ev(P=>{window.toast=m=>{window.__m=m};S.role='admin';S.user='a@x';saveCfg=async()=>true;dbSetMany=async()=>true;dbSet=async()=>true;S.projects=[{id:'p1',name:P,boq:[{id:'b1',code:'1',name:'توريد وتركيب درابزين استانلس',qty:1,price:1}]}];S.accounts=[{id:'a',name:'الخزينة',kind:'cash',opening:0}];S.txs=[];S.cfg.contractors=[];perfClear()},P);
const C=await ev(()=>({plain:cnmClean('ابراهيم السيد الحداد'),alum:cnmClean('ألوميتال'),desc:cnmClean('نقل جبس'),num:cnmClean('125'),sub:cnmClean('محمد علي توريد وتركيب رخام'),dash:cnmClean('علي الضبع - توريد اسمنت'),nick:cnmClean('محمد دهانات'),co:cnmClean('شركة النور للدهانات'),pay:cnmClean('سيد استرجي من حساب اعمال تنجيد'),paren:cnmClean('حسن محمود (دهانات)'),branch:cnmClean('شركة النور - فرع المنيل'),boq:cnmClean('توريد وتركيب درابزين استانلس'),wa:cnmClean('عناني محمد')}));
T('الأسماء السليمة لا تُمس',C.plain==='ابراهيم السيد الحداد'&&C.alum==='ألوميتال'&&C.nick==='محمد دهانات'&&C.co==='شركة النور للدهانات'&&C.branch==='شركة النور - فرع المنيل'&&C.wa==='عناني محمد',C);
T('بيان العمل ليس اسمًا',C.desc===''&&C.num===''&&C.boq==='',C);
T('يفصل البيان عن الاسم',C.sub==='محمد علي'&&C.dash==='علي الضبع'&&C.pay==='سيد استرجي'&&C.paren==='حسن محمود',C);
const TSV='التاريخ\tنوع المستند\tرقم المستند\tالمشروع\tبنود الاعمال\tالوحده\tالكميه\tتفاصيل البند\tقيمه الدفعات\tالمبلغ المنصرف\n'+
 ['8/10/2025\tمقاولين\tعلى الضبع\t'+P+'\tتوريد جبس\t\t\tنقل جبس\t\t560','9/10/2025\tمقاولين\t\t'+P+'\tتوريد جبس\t\t\tنقل جبس\t\t700','10/10/2025\tمقاولين\t\t'+P+'\tاعمال رخام\t\t\tمحمد على فرج-جرانيت\t\t900','11/10/2025\tمقاولين\t77\t'+P+'\tتوريد اسمنت\t\t\tتوريد اسمنت\t\t300'].join('\n');
await ev(()=>go('ledimp'));await pg.fill('#led_ta',TSV);await pg.click('[data-a=ledRead]');await pg.waitForTimeout(200);await pg.click('[data-a=ledGo]');await pg.waitForTimeout(500);
const L=await ev(()=>({c:S.cfg.contractors.map(c=>c.name),cost:S.txs.reduce((a,t)=>a+costOf(t),0),d:S.txs.map(t=>t.desc)}));
T('السجل: لا مقاول باسم بند',L.c.length===3&&L.c.includes('على الضبع')&&L.c.includes('محمد على فرج')&&L.c.includes('مقاول غير محدد'),L);
T('السجل: التكلفة والبيان محفوظان',L.cost===2460&&L.d.includes('نقل جبس'),L);
/* العرض */
await ev(()=>{const w='2026-12-16';S.cfg.contractors=[{id:'c1',name:'ابراهيم الحداد',trade:''}];S.txs=[{id:'s1',type:'sub',cum:true,status:'approved',date:w,project_id:'p1',party_id:'c1',cum_value:900,gross:900,paid:0,paid_set:true,sheet_cust:0,sheet_G:900,sheet_P:0,sheet_due:900,imp_batch:'x',lines:[{name:'توريد وتركيب درابزين استانلس'}],imp_items:[]}];perfClear();S.thu.week='';go('thu')});
T('كشف الخميس: لا نص بند تحت الاسم',!(await ev(()=>document.getElementById('main').innerText)).includes('توريد وتركيب درابزين'));
await ev(()=>{S.wk.week='2026-12-16';go('wkpay')});T('الصرف الأسبوعي: لا نص بند تحت الاسم',!(await ev(()=>document.getElementById('main').innerText)).includes('توريد وتركيب درابزين'));
/* التنظيف */
const setup=()=>ev(()=>{S.cfg.cnmUndo=[];S.cfg.wk={'2026-12-16|p1|c2':{st:'approved'}};S.cfg.contractors=[{id:'c1',name:'محمد علي',trade:'',open:100},{id:'c2',name:'محمد علي توريد وتركيب رخام',trade:'',open:50},{id:'c3',name:'نقل جبس',trade:''},{id:'c4',name:'سيد استرجي من حساب تنجيد',trade:''}];
 S.projects[0].conItems=[{id:'i1',con:'c2',name:'x'}];S.txs=[['t1','c1',100],['t2','c2',200],['t3','c3',300],['t4','c4',400]].map(x=>({id:x[0],type:'payment',kind:'contractor',status:'approved',date:'2026-12-01',project_id:'p1',party_id:x[1],amount:x[2],account_id:'a'}));perfClear();go('connames')});
await setup();const bal=()=>ev(()=>{perfClear();return[accStats(S.accounts[0]).bal,S.txs.reduce((a,t)=>a+t.amount,0),S.cfg.contractors.reduce((a,c)=>a+(+c.open||0),0)]});const b0=await bal();
const sc=await ev(()=>cnmScan().map(r=>[r.c.id,r.k,r.to]));T('يكشف الثلاثة ولا يقترح اسمًا لبيان عمل',sc.length===3&&sc[0][2]==='محمد علي'&&sc[1][2]===''&&sc[2][2]==='سيد استرجي',sc);
await pg.click('[data-a=cnmAll]');T('لا يُحدَّد ما ليس له اقتراح',await ev(()=>document.querySelectorAll('.cnm_ck:checked').length)===2);
await pg.click('[data-a=cnmGo]');await pg.waitForTimeout(300);
const a=await ev(()=>({n:S.cfg.contractors.map(c=>c.name),t2:S.txs[1].party_id,i:S.projects[0].conItems[0].con,wk:!!S.cfg.wk['2026-12-16|p1|c1'],m1:impMatchCon('محمد علي توريد وتركيب رخام'),m2:ledMatchCon('سيد استرجي من حساب تنجيد'),o:S.cfg.contractors[0].open}));
T('دمج وإعادة تسمية',a.n.join()==='محمد علي,نقل جبس,سيد استرجي'&&a.t2==='c1'&&a.i==='c1'&&a.wk&&a.o===150,a);T('الاسم القديم لا يعود مكررًا عند التحميل',a.m1==='c1'&&a.m2==='c4',a);
const b1=await bal();T('الرصيد والمبالغ لم تتغير',JSON.stringify(b0)===JSON.stringify(b1),[b0,b1]);
await ev(async()=>{await ACT.cnmUndo();await ACT.cnmUndo()});const u=await ev(()=>({n:S.cfg.contractors.map(c=>c.name+'|'+(c.open||0)).sort(),t2:S.txs[1].party_id,i:S.projects[0].conItems[0].con}));
T('التراجع يعيد كل شيء',u.n.includes('محمد علي توريد وتركيب رخام|50')&&u.n.includes('محمد علي|100')&&u.n.includes('سيد استرجي من حساب تنجيد|0')&&u.t2==='c2'&&u.i==='c2',u);
await setup();const cl=await ev(async()=>{['c1','c2'].forEach((c,i)=>S.txs.push({id:'z'+i,type:'sub',cum:true,status:'approved',date:'2026-12-0'+(i+1),project_id:'p1',party_id:c,cum_value:10,gross:10,lines:[]}));perfClear();return[await cnmApply('c2','محمد علي'),S.cfg.contractors.length]});
T('يمنع دمج مستخلصات تراكمية متعارضة',cl[0].includes('تراكمية')&&cl[1]===4,cl);
await setup();await ev(()=>ACT.cnmOk('c3'));T('«الاسم صحيح» يوقف التنبيه',(await ev(()=>cnmScan().map(r=>r.c.id))).join()==='c2,c4');
await ev(()=>go('subs'));T('تنبيه داخل شاشة المقاولين',(await ev(()=>document.getElementById('main').innerText)).includes('راجع الأسماء'));
await b.close();console.log('نجح '+ok+' فشل '+bad);process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
