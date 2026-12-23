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
const sc=await ev(()=>cnmScan().map(r=>[r.c.id,r.k,r.to]));T('يكشف الاسمين الملحق بهما بيان',sc.length===2&&sc[0][2]==='محمد علي'&&sc[1][2]==='سيد استرجي',sc);
await ev(()=>document.querySelectorAll('.cnl_ck').forEach(e=>e.checked=false));await pg.click('[data-a=cnmAll]');T('لا يُحدَّد ما ليس له اقتراح',await ev(()=>document.querySelectorAll('.cnm_ck:checked').length)===2);
await pg.click('[data-a=cnmAllGo]');await pg.waitForTimeout(300);
const a=await ev(()=>({n:S.cfg.contractors.map(c=>c.name),t2:S.txs[1].party_id,i:S.projects[0].conItems[0].con,wk:!!S.cfg.wk['2026-12-16|p1|c1'],m1:impMatchCon('محمد علي توريد وتركيب رخام'),m2:ledMatchCon('سيد استرجي من حساب تنجيد'),o:S.cfg.contractors[0].open}));
T('دمج وإعادة تسمية',a.n.join()==='محمد علي,نقل جبس,سيد استرجي'&&a.t2==='c1'&&a.i==='c1'&&a.wk&&a.o===150,a);T('الاسم القديم لا يعود مكررًا عند التحميل',a.m1==='c1'&&a.m2==='c4',a);
const b1=await bal();T('الرصيد والمبالغ لم تتغير',JSON.stringify(b0)===JSON.stringify(b1),[b0,b1]);
await ev(async()=>{await ACT.cnmUndo();await ACT.cnmUndo()});const u=await ev(()=>({n:S.cfg.contractors.map(c=>c.name+'|'+(c.open||0)).sort(),t2:S.txs[1].party_id,i:S.projects[0].conItems[0].con}));
T('التراجع يعيد كل شيء',u.n.includes('محمد علي توريد وتركيب رخام|50')&&u.n.includes('محمد علي|100')&&u.n.includes('سيد استرجي من حساب تنجيد|0')&&u.t2==='c2'&&u.i==='c2',u);
await setup();const cl=await ev(async()=>{['c1','c2'].forEach((c,i)=>S.txs.push({id:'z'+i,type:'sub',cum:true,status:'approved',date:'2026-12-0'+(i+1),project_id:'p1',party_id:c,cum_value:10,gross:10,lines:[]}));perfClear();return[await cnmApply('c2','محمد علي'),S.cfg.contractors.length]});
T('يمنع دمج مستخلصات تراكمية متعارضة',cl[0].includes('تراكمية')&&cl[1]===4,cl);
await setup();await ev(()=>ACT.cnmOk('c2'));T('«الاسم صحيح» يوقف التنبيه',(await ev(()=>cnmScan().map(r=>r.c.id))).join()==='c4');
await ev(()=>go('subs'));T('تنبيه داخل شاشة المقاولين',(await ev(()=>document.getElementById('main').innerText)).includes('راجع الأسماء'));
/* الحالة التي وصفها المستخدم: مقاول اسمه «تكسير ونقلة رمل»، وأعمال «مقاول غير محدد» واسمه مذكور في البيان أو في عمود الملاحظات */
const W=await ev(()=>{S.projects=[{id:'p1',name:'واجهات مبنى شريف مختار',boq:[]}];S.accounts=[{id:'a',name:'عهدة محمد عصام',kind:'cash',opening:0}];S.cfg.contractors=[{id:'k1',name:'ابراهيم السيد الحداد'}];return{known:cnmWho(['دفعة ابراهيم السيد الحداد عن درابزين السلم الرئيسي بالدور الثاني']),mq:cnmWho(['تكسير حوائط الدور الثالث المقاول حسن محمود تحت الحساب']),name:cnmWho(['تكسير ونقلة رمل - عادل فتحي']),none:cnmWho(['تكسير ونقلة رمل']),site:cnmWho(['نقل مخلفات واجهات مبنى شريف مختار']),dr:cnmWho(['تكسير بعمارة د شريف']),cust:cnmWho(['صرف محمد عصام']),mid:cnmWho(['مصنعيات محارة م. خالد سعيد 120 متر'])}});
T('الاسم من البيان',W.known==='ابراهيم السيد الحداد'&&W.mq==='حسن محمود'&&W.name==='عادل فتحي'&&W.mid==='خالد سعيد',W);T('لا يخترع اسمًا من موقع أو عهدة أو بيان',W.none===''&&W.site===''&&W.dr===''&&W.cust==='',W);
const H2='التاريخ\tنوع المستند\tرقم المستند\tالمشروع\tبنود الاعمال\tتفاصيل البند\tالمبلغ المنصرف',LONG='تشوين رمل واسمنت بالدور الثالث وتسوية الأرضيات بالكامل';
const row=(d,n,det,a)=>d+'\tمقاولين\t'+n+'\tواجهات مبنى شريف مختار\tاعمال تمهيد\t'+det+'\t'+a;
const OLD=[H2,row('1/10/2026','','تكسير ونقلة رمل',500),row('2/10/2026','',LONG,900),row('3/10/2026','','تكسير حوائط الدور الثالث المقاول حسن محمود تحت الحساب',700)].join('\n');
const load=async t=>{await ev(()=>{S.led={rows:null,map:{},dm:{}};go('ledimp')});await pg.fill('#led_ta',t);await pg.click('[data-a=ledRead]');await pg.waitForTimeout(150);await ev(()=>{Object.keys(S.led.map).forEach(k=>S.led.map[k]='p1')});await pg.click('[data-a=ledGo]');await pg.waitForTimeout(400)};
await ev(()=>{S.txs=[];S.cfg.cnmUndo=[];S.cfg.contractors=[];perfClear()});await load(OLD);
/* نعيد البيانات إلى شكلها الخاطئ القديم */
await ev(()=>{S.cfg.contractors=[{id:'bad',name:'تكسير ونقلة رمل',trade:''},{id:'unk',name:'مقاول غير محدد',trade:''},{id:'ok1',name:'سيد استرجي',trade:''}];S.txs.forEach(t=>t.party_id=t.desc==='تكسير ونقلة رمل'?'bad':'unk');perfClear();go('subs')});
const pick=await ev(()=>[].map.call(document.querySelectorAll('select[data-f="subs.con"] option'),o=>o.textContent));T('قائمة اختيار المقاول بلا بيان عمل',!pick.includes('تكسير ونقلة رمل')&&pick.includes('سيد استرجي'),pick);
T('تنبيه الشاشة',(await ev(()=>document.getElementById('main').innerText)).includes('عُرف الاسم من البيان في 1 منها'));
const st=()=>ev(()=>({n:S.txs.length,c:S.txs.reduce((a,t)=>a+costOf(t),0),bal:accStats(S.accounts[0]).bal}));const s0=await st();
await load([H2+'\tملاحظات',row('1/10/2026','','تكسير ونقلة رمل',500)+'\tعادل فتحي',row('2/10/2026','',LONG,900)+'\t',row('3/10/2026','','تكسير حوائط الدور الثالث المقاول حسن محمود تحت الحساب',700)+'\t'].join('\n'));
const r1=await ev(()=>S.txs.map(t=>cname(t.party_id)));T('إعادة تحميل الشيت تصحّح الاسم بلا تكرار',r1.join()==='عادل فتحي,مقاول غير محدد,حسن محمود'&&(await st()).n===3,r1);
T('عمود «اسم المقاول» يُقرأ',await ev(()=>{const r=ledParse([['التاريخ','نوع المستند','اسم المقاول','المشروع','تفاصيل البند','المبلغ المنصرف'],['1/10/2026','مقاولين','على الضبع','مبنى','نقل رمل',5]]);return cnmRow(r.rows[0])})==='على الضبع');
await ev(()=>{S.txs.forEach(t=>t.party_id=t.desc==='تكسير ونقلة رمل'?'bad':'unk');S.cfg.contractors=S.cfg.contractors.filter(c=>c.name!=='حسن محمود'&&c.id!=='bad').concat([{id:'bad',name:'تكسير ونقلة رمل'}]);perfClear();go('connames')});
await ev(()=>{const c=[].find.call(document.querySelectorAll('.cnl'),e=>e.innerText.includes('تكسير ونقلة رمل'));const i=c.querySelector('.cnl_in');i.value='سيد استرجي';i.dispatchEvent(new Event('input',{bubbles:true}))});await pg.click('[data-a=cnmAllGo]');await pg.waitForTimeout(300);
const r2=await ev(()=>({p:S.txs.map(t=>cname(t.party_id)),c:S.cfg.contractors.map(c=>c.name)}));T('التطبيق ينقل الحركات ويحذف الاسم الخاطئ',r2.p.join()==='سيد استرجي,مقاول غير محدد,حسن محمود'&&!r2.c.includes('تكسير ونقلة رمل'),r2);
const s1=await st();T('العدد والتكلفة ورصيد الحساب لم تتغير',JSON.stringify(s0)===JSON.stringify(s1),[s0,s1]);
await ev(()=>ACT.cnmUndo());const r3=await ev(()=>({p:S.txs.map(t=>cname(t.party_id)),c:S.cfg.contractors.map(c=>c.name)}));T('التراجع يعيد الأسماء',r3.p.join()==='تكسير ونقلة رمل,مقاول غير محدد,مقاول غير محدد'&&!r3.c.includes('حسن محمود'),r3);
await pg.screenshot({path:'/tmp/shot/names.png',fullPage:true});
/* الأسماء الظاهرة في صورة المستخدم 23-12 */
const PH=await ev(()=>{const N=['توريد وتركيب صاج تكييف بعزل','توريد حلق معدني','توريد طوب طفلي مقاس 24*11*12','توريد 5 طن اسمنت','دفعة من حساب اعمال تأسيس وتشطيب سباكة','دفعة حساب تخريم خرسانة','تركيب جرانيت','لفة خرطوم','تركيب سقف معلق جبس','نقلة مخلفات كبير','توريد وتركيب زجاج المصاعد','اسمنت','تكسير + نقل مخلفات','تشوين 2 طن اسمنت + 8م3 رمل','توريد وتركيب حديد','دفعة من الحساب ريفر كول'];
 S.projects=[{id:'p',name:'المعمل الرئيسى بالدور الثالث اليابانى',boq:[]},{id:'q',name:'مشروع آخر',boq:[]}];S.cfg.contractors=N.map((n,i)=>({id:'w'+i,name:n})).concat([{id:'z',name:'احمد سيد زعبولة تصنيع المونيوم'},{id:'r1',name:'ريفركول غرفه الاقامه الدور الخامس'},{id:'r2',name:'ريفر كول تكييف غرفة الإقامة د5'},{id:'o',name:'سيد استرجي'}]);
 S.txs=[['z','p'],['o','q'],['w15','q'],['w0','p']].map((x,i)=>({id:'h'+i,type:'payment',kind:'contractor',status:'approved',date:'2026-12-09',project_id:x[1],party_id:x[0],amount:10,account_id:'a'}));S.lf.subs={};perfClear();go('subs');
 const L=()=>[].map.call(document.querySelectorAll('select[data-f="subs.con"] option'),o=>o.textContent);const all=L();S.lf.subs={project:'p'};render();const one=L();S.lf.subs={};return{N,all,one,sc:cnmScan().map(r=>r.to),lost:cnmLost().map(x=>x.who)}});
T('كل بيانات العمل في الصورة تختفي من القائمة',!PH.N.some(n=>PH.all.includes(n))&&PH.all.includes('سيد استرجي'),PH.all);
T('مع اختيار مشروع: مقاولوه فقط',PH.one.join()==='كل المقاولين,احمد سيد زعبولة تصنيع المونيوم',PH.one);
T('اقتراح الاسم وحده',PH.sc.join()==='احمد سيد زعبولة,ريفركول,ريفر كول'&&PH.lost.includes('ريفر كول'),PH);
const RC=await ev(async()=>{await cnmApply('r1','ريفركول');await cnmApply('r2','ريفر كول');return S.cfg.contractors.filter(c=>/كول/.test(c.name)&&!cnmIsWork(c.name)).length});T('«ريفركول» و«ريفر كول» مقاول واحد',RC===1,RC);
const SC=await ev(async()=>{S.cfg.contractors=[{id:'bd',name:'تركيب جرانيت'},{id:'o',name:'سيد استرجي'}];S.txs=['p','q'].map((p,i)=>({id:'v'+i,type:'sub',status:'approved',date:'2026-12-09',project_id:p,party_id:'bd',gross:5,net:5,lines:[],desc:'تركيب جرانيت'}));perfClear();scSet('proj','p');const part=S.txs.length;go('subs');const l=[].map.call(document.querySelectorAll('select[data-f="subs.con"] option'),o=>o.textContent);go('connames');const e=document.querySelector('.cnl_in');e.value='سيد استرجي';e.dispatchEvent(new Event('input',{bubbles:true}));await ACT.cnmLostGo();return{part,n:S.txs.length,p:S.txs.map(t=>t.party_id).join(),l}});
T('وضع التركيز: التنظيف يشمل كل المشاريع ولا يترك حركة بلا مقاول',SC.part===1&&SC.n===2&&SC.p==='o,o'&&!SC.l.includes('تركيب جرانيت'),SC);
/* شكل شيت المشروع الحقيقي: الاسم في عمود «الجهه»، والعمل في «بنود الاعمال» */
const LAB=['التاريخ\tالنوع \tالتصنيف\tمن\tالجهه\tالمشروع\tبنود الاعمال\tالوحده\tالكميه\tتفاصيل البند\tقيمه الدفعات\tالمبلغ المنصرف\tملاحظات','9/12/2026\tمستخلص مقاول\tمقاولين\tالخزينه\tمحمد داود سكر النجار \tمعمل\tاعمال النجاره ( باب وشباك )\t\t\tتوريد وتركيب باب شامل جميع الاكسسوارات بدون حلق\t\t100000\t','17/12/2026\tمستخلص مقاول\tمقاولين\tالخزينه\tاحمد سيد جاد الرب\tمعمل\tاعمال الالوميتال\t\t\tتوريد و تركيب شبابيك قطاع جامبو دبل زجاج\t\t200040\t'].join('\n');
await ev(()=>{S.projects=[{id:'p1',name:'معمل',boq:[]}];S.txs=[];S.cfg.contractors=[];perfClear()});await load(LAB);const nm=()=>ev(()=>[S.txs.length,S.txs.map(t=>cname(t.party_id)).join(),S.cfg.contractors.map(c=>c.name).join(),S.txs.reduce((a,t)=>a+costOf(t),0)]);
const l1=await nm();await ev(()=>{S.cfg.contractors.push({id:'unk',name:'مقاول غير محدد'});S.txs[0].party_id='unk';perfClear()});await load(LAB);const l2=await nm();
T('عمود «الجهه»: الاسمان صحيحان، وإعادة التحميل تصحّح وتحذف «غير محدد»',l1[1]==='محمد داود سكر النجار,احمد سيد جاد الرب'&&JSON.stringify(l1)===JSON.stringify(l2)&&l1[3]===300040,[l1,l2]);
/* نفس الشخص باسمين: الحركة تبقى لصاحبها، ولا يُنشأ مقاول بلا حركات، وبعد كتابة الاسم الرسمي يُعرف بالاسمين */
await ev(()=>{S.cfg.contractors=S.cfg.contractors.filter(c=>c.name!=='احمد سيد جاد الرب').concat([{id:'zb',name:'احمد سيد زعبولة تصنيع المونيوم'}]);S.txs[1].party_id='zb';perfClear()});await load(LAB);const l3=await nm();T('لا مقاول مكرر بلا حركات',l3[0]===2&&l3[2]==='محمد داود سكر النجار,احمد سيد زعبولة تصنيع المونيوم',l3);
const l4=await ev(async()=>{await cnmApply('zb','احمد سيد جاد الرب');return[ledMatchCon('احمد سيد جاد الرب'),impMatchCon('احمد سيد زعبولة تصنيع المونيوم'),cname(S.txs[1].party_id)]});T('الاسم الرسمي والقديم لنفس المقاول',l4.join()==='zb,zb,احمد سيد جاد الرب',l4);
/* دمج ريفر كول بضغطة واحدة */
await ev(()=>{S.cfg.cnmUndo=[];S.cfg.contractors=[{id:'r1',name:'ريفركول غرفه الاقامه الدور الخامس'},{id:'r2',name:'ريفر كول تكييف غرفة الإقامة د5'},{id:'r3',name:'دفعة من الحساب ريفر كول'}];S.txs=['r1','r2','r3'].map((c,i)=>({id:'rc'+i,type:'sub',quick:true,status:'approved',date:'2026-11-0'+(i+1),project_id:'p1',party_id:c,gross:100,net:100,lines:[],desc:'x'}));perfClear();go('connames')});
await pg.click('[data-a=cnmAllGo]');await pg.waitForTimeout(300);const rc=await ev(()=>({c:S.cfg.contractors.map(c=>c.name),p:new Set(S.txs.map(t=>t.party_id)).size,s:S.txs.reduce((a,t)=>a+costOf(t),0)}));T('ريفر كول: ثلاثة أسماء تصير مقاولًا واحدًا بضغطة',rc.c.join()==='ريفر كول'&&rc.p===1&&rc.s===300,rc);
await ev(async()=>{while((S.cfg.cnmUndo||[]).length)await ACT.cnmUndo()});T('والتراجع يعيدها',(await ev(()=>S.cfg.contractors.map(c=>c.id).sort().join()+S.txs.map(t=>t.party_id).join()))==='r1,r2,r3r1,r2,r3');
await b.close();console.log('نجح '+ok+' فشل '+bad);process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
