// قاعدة الخزنتين: المذكور في العهدة ← عهدة محمد عصام، وباقي النقدي ← خزنة الشركة
const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1500,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a),Z=()=>pg.waitForTimeout(250);
await ev(async()=>{S.user='a@x.com';S.role='admin';S.accounts=[{id:'co',name:'الخزينة الرئيسية',kind:'cash',opening:100000},{id:'cu',name:'محمد عصام',kind:'cash',cust:1,opening:50000},{id:'f',name:'بنك فيصل',kind:'bank',opening:90000},{id:'m',name:'بنك مصر',kind:'bank',opening:0}];
 S.projects=[{id:'p1',name:'مدرج الدور الرابع',value:1e6,boq:[]}];S.cfg.contractors=[{id:'c1',name:'ابراهيم الحداد'}];
 const x=(id,o)=>Object.assign({id,date:'2026-12-01',project_id:'p1',status:'approved',imp_key:'L|'+id,src:'import',imp_batch:'سجل مجمّع 2026-12',account_id:'',pay_method:'',led_from:''},o);
 S.txs=[x('a',{type:'purchase',led_doc:'عهدة محمد عصام',supplier:'س',lines:[],total:1000,paid:1000}),
 x('b',{type:'sub',led_doc:'عهده محمد',party_id:'c1',lines:[],gross:2000,net:2000,paid:2000}),
 x('c',{type:'expense',led_doc:'العمالة',category:'أجور',amount:300,desc:'أجور من عهدة محمد عصام'}),
 x('d',{type:'adv',kind:'worker',party:'علي',amount:400,from_custody:1}),
 x('e',{type:'expense',led_doc:'مصروفات',category:'مصروفات موقع',amount:5000,desc:'دفعة من حساب توريد كراسي'}),
 x('g',{type:'sub',led_doc:'مقاولين',party_id:'c1',lines:[],gross:7000,net:7000,paid:7000}),
 x('i',{type:'purchase',led_doc:'بنك فيصل شركة',supplier:'ص',lines:[],total:6000,paid:6000}),
 x('j',{type:'expense',led_doc:'الأستقطاعات',category:'ضرائب',amount:800}),
 x('k',{type:'expense',category:'تأمين',refund:1,amount:900}),
 x('l',{type:'expense',category:'x',pay_method:'شيك',amount:1100}),
 x('n',{type:'revenue',amount:9999,wh:[]}),
 x('q',{type:'expense',category:'x',amount:50,no_acct:1}),
 {id:'w',type:'sub',imp_key:'cw|1',imp_batch:'x',date:'2026-12-01',project_id:'p1',party_id:'c1',status:'approved',lines:[],gross:10,net:10,paid:10,account_id:''},
 {id:'lab',type:'labor',date:'2026-12-01',project_id:'p1',status:'approved',rows:[],total:70,net:70,account_id:''}];
 for(const a of S.accounts)await dbSet('accounts',a);for(const t of S.txs)await dbSet('txs',t);delete S.cfg.cashBox;perfClear();S.hlf='';go('health')});await Z();
let r=await ev(()=>{const k={};S.txs.forEach(t=>k[t.id]=cbOut(t)?cbKind(t):'-');return{k,sev:hlAll().filter(x=>x.area==='خزائن').every(x=>x.sev===1),cards:hlAll().filter(x=>x.area==='خزائن').length,bar:!!$('cb_card'),cost:projTotals('p1').cost}});const cost=r.cost;
T('التصنيف',JSON.stringify(r.k)===JSON.stringify({a:'cu',b:'cu',c:'cu',d:'cu',e:'co',g:'co',i:'bk',j:'none',k:'none',l:'bk',n:'-',q:'-',w:'-',lab:'-'}),r.k);
T('ملاحظة واحدة (تحسين لا خطأ) وبطاقة القرار',r.cards===2&&r.bar&&r.sev,r);
if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT,fullPage:true});
await pg.click('[data-a=cbApply]');await Z();
const st=()=>ev(()=>({co:accStats(acc('co')).bal,cu:accStats(acc('cu')).bal,f:accStats(acc('f')).bal,m:accStats(acc('m')).bal,cost:projTotals('p1').cost,left:S.txs.filter(cbOut).map(t=>t.id).join(),w:S.txs.find(t=>t.id==='w').account_id+S.txs.find(t=>t.id==='lab').account_id,l:S.txs.find(t=>t.id==='l').pay_method,notes:hlAll().filter(x=>x.area==='خزائن').length}));
r=await st();T('العهدة 3700، والشركة 12000 + شيك بلا بنك محدد 1100، وفيصل 6000',r.cu===46300&&r.co===86900&&r.f===84000&&r.m===0&&r.l==='شيك',r);T('التكلفة لم تتغير',r.cost===cost,r);T('لا شيء معلَّق، والأجور غير المصروفة لم تُمس',r.left===''&&r.w===''&&r.notes===1,r);
r=await ev(async()=>{const d=(await S.db.collection(COL.txs).get()).docs.map(x=>x.data?x.data():x);return d.filter(t=>t.account_id==='cu').length});T('حُفظ في قاعدة البيانات',r===4,r);
await ev(()=>saveTx({type:'expense',date:'2026-12-02',project_id:'p1',category:'x',amount:10,pay_method:'',account_id:'',desc:'مسامير'}));await ev(()=>saveTx({type:'adv',kind:'worker',party:'علي',date:'2026-12-02',project_id:'p1',amount:20,pay_method:'',account_id:'',desc:'سلفة من العهدة'}));
r=await st();T('الجديد يُحدَّد تلقائيًا عند الحفظ بلا زر',r.co===86890&&r.cu===46280,r);
await ev(()=>ACT.cbUndo());await Z();r=await st();T('التراجع يعيد الأرصدة ولا يمس الجديد',r.co===99990&&r.cu===49980&&r.f===90000&&r.left.split(',').length===10,r);
// بلا خزن: تُنشأ الخزنتان، والفترة المقفلة لا تُمس
await ev(()=>{S.accounts=[];S.cfg.closedTo='2026-12-01';S.txs=S.txs.filter(t=>!t.account_id);S.txs.push({id:'z',type:'expense',date:'2026-12-05',amount:5,category:'x',status:'approved',desc:'من عهدة محمد عصام'},{id:'y',type:'expense',date:'2026-12-05',amount:6,category:'x',status:'approved'});perfClear();S.hlf='خزائن';render()});
await ev(()=>ACT.cbApply());await Z();r=await ev(()=>({a:S.accounts.map(a=>a.name+accStats(a).bal).sort(),e:S.txs.find(t=>t.id==='e').account_id}));T('إنشاء الخزنتين واحترام الإقفال',r.a.join()==='الخزينة الرئيسية-6,عهدة محمد عصام-5'&&!r.e,r);
// عمود «من» في الشيت
r=await ev(()=>{S.cfg.closedTo='';S.accounts=[{id:'co',name:'الخزينة الرئيسية',kind:'cash',opening:0},{id:'cu',name:'عهدة محمد عصام',kind:'cash',cust:1,opening:0},{id:'f',name:'بنك فيصل',kind:'bank',opening:0}];
 const y=o=>cbKind(Object.assign({type:'expense',amount:1,status:'approved',date:'2026-12-01'},o));
 return[y({led_from:'عهدة محمد عصام',led_doc:'مشتريات'}),y({led_from:'عهدة محمد عصام',desc:'بشيك'}),y({led_from:'مخزن المساحة',led_doc:'صرف من المخزن'}),y({led_from:'الخزينة الرئيسية',led_doc:'صرف من المخزن'}),y({led_from:'بنك فيصل شركة'}),y({led_from:'مقاولين',desc:'دفعة'}),y({led_from:'مقاولين',desc:'دفعة بشيك'}),y({led_from:'عهدة إداريه'}),y({led_doc:'صرف من المخزن'})].join()});
T('قراءة «من»: العهدة تغلب الشيك، والمخزن بلا خزنة، والبنك بالاسم',r==='cu,cu,none,none,bk,co,bk,co,none'/* صرف المخزن لا يُخرج نقدًا ولو كُتبت الخزينة في «من» */,r);
// التحميل من الشيت: إكرامية بلا مشروع ← المشاريع المفتوحة، وكل صف محدد خزنته
await ev(()=>{S.txs=[];S.projects=[{id:'p1',name:'العميد',value:0,boq:[]},{id:'p2',name:'المدرج',value:0,boq:[]},{id:'p3',name:'مغلق',value:0,boq:[],status:'closed'}];S.cfg.contractors=[];perfClear();S.led={rows:null,map:{},dm:{}};go('ledimp')});
const TSV=['التاريخ\tالنوع\tالتصنيف\tمن\tالمشروع\tتفاصيل البند\tالمبلغ المنصرف','2026-12-01\tمشتريات\tشراء خامات\tعهدة محمد عصام\tالعميد\tاسمنت\t3000','2026-12-01\tسداد مستحقات\tصيانة\tالخزينة الرئيسية\tالمدرج\tصيانة\t1000','2026-12-02\tمصروف غير مباشر\tإكراميات\tعهدة محمد عصام\t\tإكرامية الأمن\t400','2026-12-03\tسداد مستحقات\tمرتبات\tبنك فيصل شركة\tالعميد\tمرتب\t500','2026-12-03\tصرف من المخزن\tشراء خامات\tمخزن المساحة\tالمدرج\tمواسير\t200'].join('\n');
await ev(t=>{$('led_ta').value=t;ACT.ledRead();S.led.map['العميد']='p1';S.led.map['المدرج']='p2'},TSV);await ev(()=>ACT.ledGo());await Z();
r=await ev(()=>({tip:S.txs.filter(t=>t.tip_of).map(t=>t.project_id+':'+t.amount+':'+aname(t.account_id)).sort().join(),cost:projTotals('p1').cost+projTotals('p2').cost+projTotals('p3').cost,left:S.txs.filter(t=>cbOut(t)).length,cu:accStats(acc('cu')).bal,co:accStats(acc('co')).bal,f:accStats(acc('f')).bal,notes:hlAll().filter(x=>x.area==='خزائن').length,done:/إكرامية/.test(S.led.done)}));
T('الإكرامية بلا مشروع على العميد والمدرج بنسبة تكلفتهما حتى تاريخها (3000:1000) ومن العهدة',r.tip==='p1:300:عهدة محمد عصام,p2:100:عهدة محمد عصام'&&r.done,r);T('كل التكلفة على المشاريع 5100',r.cost===5100,r);
T('لا مصروف معلّق ولا ملاحظة خزائن',r.left===0&&r.notes===0&&r.cu===-3400&&r.co===-1000&&r.f===-500,r);
// إعادة تحميل نفس الشيت: لا تكرار
await ev(()=>{S.led={rows:null,map:{},dm:{}};go('ledimp')});await ev(t=>{$('led_ta').value=t;ACT.ledRead();S.led.map['العميد']='p1';S.led.map['المدرج']='p2'},TSV);await ev(()=>ACT.ledGo());await Z();
r=await ev(()=>({n:S.txs.length,cost:projTotals('p1').cost+projTotals('p2').cost}));T('إعادة التحميل بلا تكرار',r.n===6&&r.cost===5100,r);
// محمّل قبل القاعدة: إعادة تحميل الشيت تكمل «من»، وإكرامية قديمة بلا مشروع تُوزَّع بضغطة ويمكن التراجع
await ev(()=>{S.txs.forEach(t=>{t.account_id='';delete t.no_acct;delete t.led_from;t.pay_method=''});const g=S.txs.filter(t=>t.tip_of);const k=g.find(t=>!/#/.test(t.imp_key));S.txs=S.txs.filter(t=>!t.tip_of||t===k);Object.assign(k,{project_id:'',amount:400,indirect:1,desc:'إكرامية الأمن'});delete k.tip_of;perfClear()});
r=await ev(()=>({n:hlAll().filter(x=>x.area==='خزائن').map(x=>x.sev+x.what).join('|'),cost:projTotals('p1').cost+projTotals('p2').cost}));T('القديم بلا «من»: لا تخمين، بل ملاحظة تحسين لإعادة تحميل الشيت + الإكرامية',r.n.split('|').length===2&&r.n.split('|').every(x=>/^1/.test(x))&&/عمود «من»/.test(r.n)&&r.cost===4700,r);
r=await ev(()=>{S.hlf='خزائن';go('health');return{bar:/أعد تحميل نفس الشيت/.test($('cb_card').textContent),plan:cbPlan().n,g:Object.keys(cbPlan().G).join()}});T('بلا «من» لا تخمين، إلا الواضح من نوعه (صرف من المخزن)',r.bar&&r.plan===1&&r.g==='none',r);
await ev(()=>{S.led={rows:null,map:{},dm:{}};go('ledimp')});await ev(t=>{$('led_ta').value=t;ACT.ledRead();S.led.map['العميد']='p1';S.led.map['المدرج']='p2'},TSV);await ev(()=>ACT.ledGo());await Z();
r=await ev(()=>({from:S.txs.filter(t=>t.led_from).length,cu:accStats(acc('cu')).bal,n:S.txs.length}));T('إعادة التحميل تكمل «من» وتحدد الخزنة بلا تكرار',r.from===5&&r.cu===-3400&&r.n===5,r);
await ev(()=>{S.hlf='خزائن';render()});await ev(()=>ACT.cbApply());await Z();
r=await ev(()=>({cost:projTotals('p1').cost+projTotals('p2').cost,n:S.txs.length,notes:hlAll().filter(x=>x.area==='خزائن').length}));T('توزيع الإكرامية القديمة بضغطة',r.cost===5100&&r.n===6&&r.notes===0,r);
await ev(()=>ACT.cbUndo());await Z();r=await ev(()=>({cost:projTotals('p1').cost+projTotals('p2').cost,n:S.txs.length,gen:S.txs.filter(t=>!t.project_id).map(t=>t.amount).join()}));T('التراجع يعيد الإكرامية مصروفًا عامًا',r.cost===4700&&r.n===5&&r.gen==='400',r);
// الرصيد السالب لا يُنبَّه قبل ضبط الخزن
r=await ev(()=>hlAll().filter(x=>/سالب/.test(x.what)&&x.area==='خزائن').length);T('لا تنبيه للسالب قبل ضبط الخزن',r===0,r);
await ev(()=>ACT.cbTune());r=await ev(()=>hlAll().filter(x=>/سالب/.test(x.what)&&x.area==='خزائن').length);T('التنبيه يعود بعد الضبط',r>=1,r);
// مراجعة: ما عيّنته النسخة الأولى يُصحَّح بإعادة التحميل، واليدوي لا يُمس، و«من» الصريح يغلب ذكر الاسم
await ev(()=>{S.cfg.cashBox={co:'co',cu:'cu',bk:{}};S.accounts.find(a=>a.id==='f').name='بنك فيصل شركة';S.txs=[];S.projects=[{id:'p1',name:'العميد',value:0,boq:[]},{id:'p2',name:'المدرج',value:0,boq:[]}];perfClear()});
const RL=async()=>{await ev(()=>{S.led={rows:null,map:{},dm:{}};go('ledimp')});await ev(t=>{$('led_ta').value=t;ACT.ledRead();S.led.map['العميد']='p1';S.led.map['المدرج']='p2'},TSV);await ev(()=>ACT.ledGo());await Z()};await RL();
await ev(()=>{S.txs.filter(t=>!/#/.test(t.imp_key)).forEach((t,i)=>{delete t.led_from;delete t.cb_auto;delete t.no_acct;t.account_id='co';t.pay_method='نقدي';if(t.desc!=='صيانة'){t.cb_pm=1;t.cb_batch='2026-12-27T01:30:00Z'}else{t.account_id='f';t.updated='z'}});perfClear()});
r=await ev(()=>projTotals('p1').cost+projTotals('p2').cost);await RL();
r=await ev(c=>({c:projTotals('p1').cost+projTotals('p2').cost===c,n:S.txs.length,m:S.txs.map(t=>(t.account_id||'-')).sort().join()}),r);T('إعادة التحميل تصحّح التعيين الخاطئ القديم وتترك اليدوي',r.c&&r.n===6&&r.m==='-,cu,cu,cu,f,f',r);
r=await ev(()=>{const y=o=>{const t=Object.assign({type:'expense',amount:1,status:'approved',date:'2026-12-01',project_id:'p1',account_id:''},o);cbFill(t);return t.account_id+':'+t.pay_method};return[y({led_from:'الشركة'}),y({led_from:'بنك فيصل',desc:'توريد استلام محمد عصام'}),y({led_from:'الخزينة الرئيسية',desc:'صرف من عهدة محمد عصام'}),y({led_from:'عهدة إدارية',led_doc:'عهدة إدارية'}),y({led_from:'الخزينة الرئيسية',desc:'دفعة بشيك'}),y({led_from:'عهدة محمد عصام',desc:'بشيك'})].join()});
T('حالات «من»',r==='co:نقدي,f:تحويل بنكي,cu:نقدي,co:نقدي,co:شيك,cu:نقدي',r);
await ev(()=>{S.txs.push({id:'rv',type:'revenue',project_id:'p1',date:'2026-12-01',status:'approved',amount:1000,wh:[],desc:'مستخلص'});perfClear();S.hlf='خزائن';go('health')});await ev(()=>{$('cb_rv').value='f'});const bf=await ev(()=>accStats(acc('f')).bal);await ev(()=>ACT.cbRvGo());await Z();
r=await ev(b=>({d:accStats(acc('f')).bal-b,left:cbRv().length}),bf);T('الإيراد يظهر ويُضاف للحساب المختار',r.d===1000&&r.left===0,r);await ev(()=>ACT.cbUndo());await Z();r=await ev(b=>accStats(acc('f')).bal-b,bf);T('التراجع عن الإيراد',r===0,r);
r=await ev(()=>{S.role='engineer';render();return!!$('cb_card')});T('لا تظهر لغير المالية',!r,r);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
