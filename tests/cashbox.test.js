// قاعدة الخزنتين: المذكور في العهدة ← عهدة محمد عصام، وباقي النقدي ← خزنة الشركة
const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1500,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a),Z=()=>pg.waitForTimeout(250);
await ev(async()=>{S.user='a@x.com';S.role='admin';S.accounts=[{id:'co',name:'الخزينة الرئيسية',kind:'cash',opening:100000},{id:'cu',name:'محمد عصام',kind:'cash',cust:1,opening:50000},{id:'f',name:'بنك فيصل',kind:'bank',opening:90000},{id:'m',name:'بنك مصر',kind:'bank',opening:0}];
 S.projects=[{id:'p1',name:'مدرج الدور الرابع',value:1e6,boq:[]}];S.cfg.contractors=[{id:'c1',name:'ابراهيم الحداد'}];
 const x=(id,o)=>Object.assign({id,date:'2026-12-01',project_id:'p1',status:'approved',imp_key:'L|'+id,src:'import',imp_batch:'سجل مجمّع 2026-12',account_id:'',pay_method:''},o);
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
let r=await ev(()=>{const k={};S.txs.forEach(t=>k[t.id]=cbOut(t)?cbKind(t):'-');return{k,cards:hlAll().filter(x=>x.area==='خزائن').length,bar:!!$('cb_card'),cost:projTotals('p1').cost}});const cost=r.cost;
T('التصنيف',JSON.stringify(r.k)===JSON.stringify({a:'cu',b:'cu',c:'cu',d:'cu',e:'co',g:'co',i:'bk',j:'none',k:'none',l:'bk',n:'-',q:'-',w:'-',lab:'-'}),r.k);
T('ملاحظات مجمّعة لا ملاحظة لكل حركة',r.cards===6&&r.bar,r);
if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT,fullPage:true});
await pg.click('[data-a=cbApply]');await Z();
const st=()=>ev(()=>({co:accStats(acc('co')).bal,cu:accStats(acc('cu')).bal,f:accStats(acc('f')).bal,m:accStats(acc('m')).bal,cost:projTotals('p1').cost,left:S.txs.filter(cbOut).map(t=>t.id).join(),w:S.txs.find(t=>t.id==='w').account_id+S.txs.find(t=>t.id==='lab').account_id}));
r=await st();T('العهدة خُصم منها 3700 والشركة 12000 وفيصل 6000',r.cu===46300&&r.co===88000&&r.f===84000&&r.m===0,r);T('التكلفة لم تتغير',r.cost===cost,r);T('الشيك بلا بنك محدد يبقى للاختيار، والأجور غير المصروفة لم تُمس',r.left==='l'&&r.w==='',r);
r=await ev(async()=>{const d=(await S.db.collection(COL.txs).get()).docs.map(x=>x.data?x.data():x);return d.filter(t=>t.account_id==='cu').length});T('حُفظ في قاعدة البيانات',r===4,r);
await ev(()=>saveTx({type:'expense',date:'2026-12-02',project_id:'p1',category:'x',amount:10,pay_method:'نقدي',account_id:'',desc:'مسامير'}));await ev(()=>saveTx({type:'adv',kind:'worker',party:'علي',date:'2026-12-02',project_id:'p1',amount:20,pay_method:'نقدي',account_id:'',desc:'سلفة من العهدة'}));
r=await st();T('الجديد يُوزَّع تلقائيًا',r.co===87990&&r.cu===46280,r);
await ev(()=>ACT.cbUndo());await Z();r=await st();T('التراجع يعيد الأرصدة ولا يمس الجديد',r.co===99990&&r.cu===49980&&r.f===90000&&r.left.split(',').length===10,r);
// بلا خزن: تُنشأ الخزنتان، والفترة المقفلة لا تُمس
await ev(()=>{S.accounts=[];S.cfg.closedTo='2026-12-01';S.txs=S.txs.filter(t=>!t.account_id);S.txs.push({id:'z',type:'expense',date:'2026-12-05',amount:5,category:'x',status:'approved',desc:'من عهدة محمد عصام'},{id:'y',type:'expense',date:'2026-12-05',amount:6,category:'x',status:'approved'});perfClear();S.hlf='خزائن';render()});
await ev(()=>ACT.cbApply());await Z();r=await ev(()=>({a:S.accounts.map(a=>a.name+accStats(a).bal),e:S.txs.find(t=>t.id==='e').account_id}));T('إنشاء الخزنتين واحترام الإقفال',r.a.join()==='عهدة محمد عصام-5,خزنة الشركة-6'&&!r.e,r);
// المرحلة الأولى قبل الخزنة + الإيراد + السالب
await ev(()=>{S.cfg.closedTo='';S.cfg.cashBox=null;S.accounts=[{id:'co',name:'خزنة الشركة',kind:'cash',opening:0},{id:'cu',name:'محمد عصام',kind:'cash',cust:1,opening:0},{id:'f',name:'بنك فيصل',kind:'bank',opening:0}];S.projects=[{id:'p1',name:'العميد',value:1e6,boq:[{id:'b1',name:'توريد وتركيب سيراميك حوائط',qty:1,price:1},{id:'b2',name:'توريد وتركيب سيراميك ارضيات',qty:1,price:1}]}];
 const x=(id,o)=>Object.assign({id,type:'expense',date:'2026-12-01',project_id:'p1',status:'approved',amount:100,category:'مصروفات موقع',desc:id},o);S.txs=[x('ok',{boq_id:'b1'}),x('noitem',{}),x('lost',{project_id:'zz'}),x('ind',{indirect:1}),x('gen',{project_id:''}),{id:'rv',type:'revenue',project_id:'p1',date:'2026-12-01',status:'approved',amount:1000,wh:[]}];perfClear();S.cbAll=false;render()});
r=await ev(()=>({p:S.txs.map(cbPlace).join(),neg:hlAll().filter(x=>/سالب/.test(x.what)).length,sug:[ngSug('p1','توريد وتركيب سيراميك حوائط قاعة','توريد وتركيب سيراميك حوائط'),ngSug('p1','توريد وتركيب سيراميك')]}));
T('المكان: مشروع/بند/غير مباشر/عام',r.p==='ok,item,proj,ok,gen,ok',r);T('المطابق حرفيًا يُربط، والملتبس يُترك',r.sug.join('|')==='b1|',r);
await ev(()=>{$('cb_rv').value='f'});if(process.env.SHOT2)await pg.screenshot({path:process.env.SHOT2,fullPage:true});await pg.click('[data-a=cbApply]');await Z();
r=await ev(()=>({co:accStats(acc('co')).bal,f:accStats(acc('f')).bal,left:S.txs.filter(t=>!t.account_id).map(t=>t.id).join(),neg:hlAll().filter(x=>/سالب/.test(x.what)).length}));T('يتحرك المسجَّل في مكانه والإيراد للبنك، وغيره ينتظر',r.co===-300&&r.f===1000&&r.left==='noitem,lost',r);T('لا تنبيه للسالب قبل ضبط الخزن',r.neg===0,r);
await ev(()=>ACT.cbTune());r=await ev(()=>hlAll().filter(x=>/سالب/.test(x.what)).length);T('التنبيه يعود بعد الضبط',r===1,r);
await ev(()=>{S.cbAll=true;render()});await ev(()=>ACT.cbApply());await Z();r=await ev(()=>accStats(acc('co')).bal);T('تحريك الكل اختياري',r===-500,r);
r=await ev(()=>{S.role='engineer';render();return!!$('cb_card')});T('لا تظهر لغير المالية',!r,r);
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})();
