/* ابدأ من هنا: دليل الدورة الكاملة بحالة حيّة + مشروع تجريبي قابل للحذف */
MENU.push(['guide','🧭','ابدأ من هنا (دليل الاستخدام)','all','hide']);
function gdDemo(){return S.projects.some(function(p){return p.demo})}
function gdSteps(){var P=S.projects.filter(function(p){return!p.demo||true}),p0=P[0],has=function(f){return P.some(f)},T=function(t){return S.txs.some(function(x){return x.type===t&&x.status!=='rejected'&&x.status!=='cancelled'})};
 return[
 {t:'1) الحسابات: الخزينة والبنك',w:'من أين يخرج المال وإليه يدخل. كل مصروف وإيراد يُسجَّل على حساب فيتحدّث الرصيد تلقائيًا.',ok:S.accounts.length>0,go:'accounts',b:'فتح الحسابات'},
 {t:'2) المشروع: القيمة والدفعة المقدمة والتأمينات',w:'اكتب القيمة والمدة والدفعة المقدمة. الكود والتكلفة المقدّرة (75%) والتأمين (1.5% و5%) تُحسب تلقائيًا. الدفعة المقدمة تُسجَّل إيرادًا.',ok:S.projects.length>0,go:'projects',b:'مشروع جديد'},
 {t:'3) المقايسة (بنود الأعمال)',w:'ارفع Excel أو PDF أو صورة، أو الصق الجدول. كل بند له كمية وسعر؛ ومنها تُحسب التكلفة والإنجاز لكل بند.',ok:has(function(p){return(p.boq||[]).length}),go:'projects',b:'فتح المشاريع'},
 {t:'4) الجدول الزمني',w:'قسّم المشروع لمراحل بتواريخ وربطها ببنود المقايسة. بعدها يظهر هل أنت متقدم أم متأخر وبكم يوم.',ok:has(function(p){return(p.plan||[]).length}),go:'plan',b:'الجدول الزمني'},
 {t:'5) المقاول وبنود عمله',w:'سجّل المقاول وتخصصه، ثم بنود عمله وربطها ببنود المقايسة. تظهر تلقائيًا عند إعداد مستخلصه.',ok:(S.cfg.contractors||[]).length>0,go:'conflow',b:'دورة المقاول'},
 {t:'6) مصروفات الموقع: شراء، عمالة، تأمينات، ضرائب، انتقالات',w:'من «تسجيل سريع» اختر النوع واكتب الأصناف والكميات. ربط المصروف ببند يضيفه لتكلفة البند.',ok:T('expense')||T('purchase')||T('labor'),go:'quick',b:'تسجيل سريع'},
 {t:'7) مستخلص المقاول ← اعتماد ← سداد',w:'اكتب الكميات التراكمية، فيحسب النظام الحالي والسابق. يُرحَّل للاعتماد ثم يُدفع، وتظهر مدفوعات كل بند.',ok:T('sub'),go:'conflow',b:'مستخلص مقاول'},
 {t:'8) الإنجاز اليومي',w:'سجّل الكمية المنفّذة لكل بند. منها: نسبة الإنجاز، والمقارنة بالجدول (متأخر/مبكر).',ok:T('progress'),go:'progress',b:'تسجيل إنجاز'},
 {t:'9) مستخلص العميل والتحصيل',w:'اكتب إجمالي الأعمال وخصم الدفعة المقدمة والمحتجز والضرائب؛ يظهر الصافي المستحق. عند وصول التحويل سجّله فتظهر المقارنة بين المستحق والمحصّل فعليًا.',ok:T('ipc'),go:'revenues',b:'الإيرادات'},
 {t:'10) المتابعة: «أولويات اليوم»',w:'لوحة المدير تجمع الجدول والتكلفة والتحصيل والتقارير في قائمة «ركّز على» مرتبة بالأهم.',ok:false,go:'mgr',b:'لوحة المدير'}]}
VIEWS.guide=function(){var S1=gdSteps(),done=S1.filter(function(s){return s.ok}).length;
 var demo=gdDemo()?'<div class="hint w"><b>المشروع التجريبي موجود.</b> افتح لوحة المدير والمشروع وجرّب كل شاشة. عند الانتهاء احذفه فتُمسح كل بياناته دون المساس ببياناتك. <button class="btn d sm" data-a="gdDel">🗑 حذف التجربة</button></div>':'<div class="hint"><b>جرّب قبل أن تبدأ:</b> يُنشئ النظام مشروعًا كاملًا (مستشفى — عناية مركزة) بدورة مصروفات ومستخلصات وتحصيل وجدول زمني، لتفهم الشاشات بأرقام حقيقية. يوسَم كتجربة ويُحذف بزر واحد. <button class="btn p sm" data-a="gdLoad">▶ تحميل المشروع التجريبي</button></div>';
 return pg('ابدأ من هنا','',demo+'<div class="hint g" style="margin:10px 0">أنجزت <b>'+done+'</b> من '+S1.length+' خطوة. الحالة تتحدّث تلقائيًا من بياناتك.</div>'+S1.map(function(s){return'<div class="card" style="margin-bottom:8px;border-right:5px solid '+(s.ok?'var(--good,#1e8449)':'#bbb')+'"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><b>'+(s.ok?'✅ ':'⬜ ')+s.t+'</b><button class="btn sm" data-a="go" data-p="'+s.go+'">'+s.b+'</button></div><small>'+s.w+'</small></div>'}).join(''))};
ACT.gdLoad=async function(){if(gdDemo()){toast('التجربة موجودة بالفعل');return}if(!isFin()){toast('للمدير أو المحاسب فقط');return}
 var D=function(n){var d=new Date(today());d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)},I='demo_';
 var cash={id:I+'cash',name:'خزينة الموقع (تجربة)',kind:'cash',opening:50000,demo:1},bank={id:I+'bank',name:'بنك (تجربة)',kind:'bank',opening:300000,demo:1};
 var boq=[['b1','هدم وتكسير','م2',100,1000],['b2','جبس بورد أسقف وقواطيع','م2',800,750],['b3','أرضيات فينيل','م2',600,1000],['b4','ألومنيوم أبواب وشبابيك','م2',100,3000],['b5','كهرباء وإضاءة','مقطوعية',1,400000]].map(function(x){return{id:I+x[0],desc:x[1],unit:x[2],qty:x[3],price:x[4]}});
 var p={id:I+'p1',demo:1,name:'مستشفى النور — عناية مركزة (تجربة)',client:'مستشفى النور',value:2000000,advance:200000,boq:boq,start:D(-29),months:6,created:D(-30),code:pjNextCode?pjNextCode():'',
  plan:[{id:I+'f1',name:'هدم',start:D(-29),end:D(-15),boq:[I+'b1']},{id:I+'f2',name:'جبس بورد',start:D(-20),end:D(15),boq:[I+'b2']},{id:I+'f3',name:'أرضيات وألومنيوم',start:D(10),end:D(60),boq:[I+'b3',I+'b4']},{id:I+'f4',name:'كهرباء',start:D(-15),end:D(80),boq:[I+'b5']}]};
 var con={id:I+'c1',name:'م. أحمد (تجربة)',trade:'جبس بورد',open:0,demo:1};
 await dbSet('accounts',cash);await dbSet('accounts',bank);S.accounts.push(cash,bank);await dbSet('projects',p);S.projects.push(p);
 S.cfg.contractors=(S.cfg.contractors||[]).concat([con]);if((S.cfg.suppliers||[]).indexOf('مورد جبس (تجربة)')<0)S.cfg.suppliers.push('مورد جبس (تجربة)');await saveCfg();
 var tx=async function(o){o.demo=1;o.project_id=p.id;await saveTx(o)};
 await tx({type:'revenue',date:D(-29),amount:200000,kind:'دفعة مقدمة',adv_of:p.id,account_id:bank.id,pay_method:'تحويل بنكي',desc:'دفعة مقدمة'});
 await tx({type:'purchase',date:D(-12),supplier:'مورد جبس (تجربة)',invoice:'101',lines:[{item:'ألواح جبس',unit:'لوح',qty:400,price:150,boq_id:I+'b2'},{item:'هياكل معدنية',unit:'طقم',qty:100,price:400,boq_id:I+'b2'}],total:100000,paid:60000,account_id:bank.id,pay_method:'تحويل بنكي',cat:'مواد'});
 await tx({type:'sub',cum:true,flow:1,date:D(-5),party_id:con.id,no:1,cum_value:90000,gross:90000,prior_paid:0,adv_recov:0,other_ded:0,net:90000,paid:50000,paid_set:true,pay_method:'نقدي',account_id:cash.id,cert_lines:[{d:'تركيب جبس بورد',u:'م2',q:300,p:300,c:100,b:I+'b2'}],lines:[{boq_id:I+'b2',qty:300,qty_prev:0,price:300,desc:'تركيب جبس'}]});
 await tx({type:'labor',date:D(-3),from:D(-9),to:D(-3),boq_id:I+'b1',rows:[{name:'عامل 1',days:6,rate:400,total:2400,boq_id:I+'b1'},{name:'عامل 2',days:6,rate:350,total:2100,boq_id:I+'b1'}],total:4500,adv:0,net:4500,pay_method:'نقدي',account_id:cash.id});
 var ex=[['تأمينات',12000,null],['ضرائب',8000,null],['نقل وانتقالات',3500,I+'b1'],['وقود',2000,null]];for(var i=0;i<ex.length;i++)await tx({type:'expense',date:D(-2),boq_id:ex[i][2],category:ex[i][0],amount:ex[i][1],desc:ex[i][0]+' (تجربة)',pay_method:'نقدي',account_id:cash.id});
 await tx({type:'progress',date:D(-2),boq_id:I+'b1',qty:100});await tx({type:'progress',date:D(-1),boq_id:I+'b2',qty:300});await tx({type:'progress',date:D(-1),boq_id:I+'b5',qty:0.1});
 await tx({type:'ipc',date:D(-1),no:1,gross:500000,adv_recov:50000,ret_pct:5,ret_amt:25000,tax_pct:2,tax_amt:10000,other_ded:0,net:415000});
 await tx({type:'revenue',date:D(0),amount:410000,kind:'مستخلص جاري',account_id:bank.id,pay_method:'تحويل بنكي',ref:'TR-1',desc:'تحويل مستخلص 1'});
 toast('✔ حُمّل المشروع التجريبي');go('mgr')};
ACT.gdDel=async function(){if(!confirm('حذف المشروع التجريبي وكل حركاته وحساباته؟'))return;
 var ti=S.txs.filter(function(t){return t.demo}).map(function(t){return t.id}),pi=S.projects.filter(function(p){return p.demo}).map(function(p){return p.id}),ai=S.accounts.filter(function(a){return a.demo}).map(function(a){return a.id});
 await dbDelMany('txs',ti);for(var i=0;i<pi.length;i++)await dbDel('projects',pi[i]);for(i=0;i<ai.length;i++)await dbDel('accounts',ai[i]);
 S.txs=S.txs.filter(function(t){return!t.demo});S.projects=S.projects.filter(function(p){return!p.demo});S.accounts=S.accounts.filter(function(a){return!a.demo});
 S.cfg.contractors=(S.cfg.contractors||[]).filter(function(c){return!c.demo});S.cfg.suppliers=(S.cfg.suppliers||[]).filter(function(s){return!/\(تجربة\)/.test(s)});await saveCfg();toast('تم حذف التجربة');render()};
(function(){var _h=VIEWS.home;VIEWS.home=function(){var s=_h();if(S.projects.length)return s;var b='<div class="hint g" style="margin-bottom:12px">👋 <b>أول مرة؟</b> افتح <a data-a="go" data-p="guide" style="text-decoration:underline;cursor:pointer">«ابدأ من هنا»</a> لتفهم الدورة كاملة، أو حمّل مشروعًا تجريبيًا وجرّب.</div>';var i=s.indexOf('<div class="grid');return i<0?b+s:s.slice(0,i)+b+s.slice(i)}})();
/* وضع «التجربة فقط»: يخفي مؤقتًا كل ما ليس تجريبيًا من الشاشات والحسابات دون حذف شيء */
function gdOnly(on){var same=function(a,b){return a===b};
 if(on){if(S.demoOnly)return;S._full={p:S.projects,t:S.txs,a:S.accounts};S.projects=S.projects.filter(function(p){return p.demo});S.txs=S.txs.filter(function(t){return t.demo});S.accounts=S.accounts.filter(function(a){return a.demo});S.demoOnly=1}
 else{if(!S.demoOnly)return;var F=S._full;function back(full,cur,keepDemo){var ids={};cur.forEach(function(x){ids[x.id]=1});var have={};full.forEach(function(x){have[x.id]=1});return full.filter(function(x){return!x.demo||ids[x.id]}).concat(cur.filter(function(x){return!have[x.id]}))}
  S.projects=back(F.p,S.projects);S.txs=back(F.t,S.txs);S.accounts=back(F.a,S.accounts);S._full=null;S.demoOnly=0}
 render()}
ACT.gdOnlyOn=function(){gdOnly(true);go('mgr')};ACT.gdOnlyOff=function(){gdOnly(false);go('guide')};
(function(){var _r=render;render=function(){_r();if(S.demoOnly&&$('main'))$('main').insertAdjacentHTML('afterbegin','<div class="hint w" style="margin-bottom:10px"><b>🧪 وضع التجربة:</b> تُعرض الآن بيانات المشروع التجريبي فقط (بياناتك الحقيقية محفوظة ومخفية مؤقتًا، ولا تُحذف). لا تُسجّل هنا بيانات حقيقية. <button class="btn sm p" data-a="gdOnlyOff">الخروج من وضع التجربة</button></div>')}})();
(function(){var _g=VIEWS.guide;VIEWS.guide=function(){var s=_g();if(!gdDemo()&&!S.demoOnly)return s;var b=S.demoOnly?'':'<div class="hint g"><b>تريد رؤية التجربة وحدها؟</b> يخفي هذا الوضع مؤقتًا بياناتك الحقيقية فتظهر الأرصدة والتقارير للمشروع التجريبي فقط، دون حذف أي شيء. <button class="btn p sm" data-a="gdOnlyOn">👁 عرض التجربة فقط</button></div>';var i=s.indexOf('<div class="hint g" style="margin:10px 0">');return i<0?s:s.slice(0,i)+b+s.slice(i)}})();
