/* ===== قاعدة الخزنتين وتحميل المصروف (تُطبَّق تلقائيًا عند التحميل والحفظ، بلا زر) =====
   1) عمود «من» في الشيت هو المرجع إن ذكر عهدة أو خزنة أو بنكًا أو مخزنًا.
   2) المذكور في عهدة محمد عصام ← نقدي من عهدته دائمًا، أيًّا كان نوعه (خامات، مستحقات عمال أو مقاولين، سلف، إكراميات)، لأنه لا يملك شيكات ولا تحويلات.
   3) شيك أو تحويل مذكور صراحة ← البنك المذكور (أو البنك الوحيد)، وإلا خزنة الشركة الرئيسية مع تسجيل أنه شيك/تحويل.
   4) غير ذلك ← نقدي من خزنة الشركة الرئيسية.
   5) لا يخرج فيه نقد: استقطاع العميل، الصرف من المخزن، التأمين المخصوم من مستحقاتنا.
   6) إكرامية بلا مشروع ← تُحمَّل على المشاريع المفتوحة وقتها.
   الرصيد السالب لا يُعتبر خطأ قبل ضبط الخزن (cbTuned). */
/* حركة منصرفة مدفوعة بلا حساب (الوارد والأجور غير المصروفة لا تدخل). دفعات شهادات المقاولين الأسبوعية التاريخية لا تُلمس */
function cbOut(t){if(!t||cbPre(t)||t.account_id||t.no_acct||t.payroll_id||t.pay_method==='آجل'||t.status==='cancelled'||t.status==='rejected'||(t.status==='pending'&&t.req))return false;
 if(t.type==='sub'){if(t.imp_key&&!isLedTx(t))return false}else if(['expense','purchase','payment','adv'].indexOf(t.type)<0||(t.type==='adv'&&t.kind==='repay'))return false;
 if(t.type==='purchase'&&t.to_stock&&!num(t.paid))return false;return paidTx(t)>0}
/* وارد بلا حساب: إيراد محصَّل أو رد سلفة */
function cbIn(t){return!!t&&!cbPre(t)&&(t.type==='revenue'||t.ret_in||(t.type==='adv'&&t.kind==='repay'))&&!t.account_id&&!t.no_acct&&t.pay_method!=='آجل'&&t.status!=='cancelled'&&t.status!=='rejected'&&(t.ret_in?-paidTx(t):paidTx(t))>0}
/* المرحلة الأولى قبل الخزنة: الحركة مسجلة في مكانها = مشروع قائم وبند (أو غير مباشر/مصروف عام بلا مشروع). الإيراد يلزمه المشروع فقط */
function cbPlace(t){if(t.project_id&&!proj(t.project_id))return'proj';if(!t.project_id)return t.type==='revenue'?'proj':'gen';if(t.type==='revenue')return'ok';var o=[];ngSlotsTx(t,o);return o.length?'item':'ok'}
function cbReady(t){var p=cbPlace(t);return p==='ok'||p==='gen'}
/* تنبيهات الرصيد السالب تعمل فقط بعد أن يعلن المستخدم أن أرصدة الخزن ضُبطت */
function cbTuned(){return!!S.cfg.cashTuned}
/* اسم حساب مكتوب في الشيت ← الحساب نفسه (تطابق أو احتواء) */
/* كلمة عامة وحدها («شركة»، «بنك»، «حساب») لا تدل على حساب: كانت «الشركة» تُقرأ «بنك فيصل شركة» */
function cbNameAcc(s){if(/^(ال)?(شركه|بنك|حساب|نقدي|كاش)$/.test(hlNorm(s)))return null;var f=hlNorm(s).replace(/^(ال)/,'');if(f.length<3)return null;var L=S.accounts.filter(function(a){return!a.debt}),N=function(a){return hlNorm(a.name).replace(/^(ال)/,'')};
 return L.filter(function(a){return N(a)===f})[0]||L.filter(function(a){var n=N(a);return n.length>2&&(f.indexOf(n)>=0||n.indexOf(f)>=0)})[0]||null}
/* قراءة عمود «من» */
function cbFrom(t){var f=hlNorm(t.led_from);if(!f)return null;
 if(/عصام/.test(f)||/^عهده محمد$/.test(f))return{k:'cu'};
 if(/مخزن|مخازن/.test(f))return{k:'none'};
 if(/بنك|شيك|حواله|تحويل|انستا|محفظه/.test(f))return{k:'bk',doc:String(t.led_from).trim()};
 var a=cbNameAcc(t.led_from);if(a)return a.kind==='bank'?{k:'bk',doc:a.name}:{k:'acc',a:a};
 if(/خزين|خزنه|خزنة|عهد|مكتب|شركه|نقدي|كاش/.test(f))return{k:'co'};
 return null}
/* القرار: {k:'cu'|'co'|'bk'|'acc'|'none'|'rv', doc, a} */
function cbDecide(t){var d=hlNorm(t.led_doc),x=hlNorm([t.desc,t.batch_note,t.ref].join(' ')),F=cbFrom(t);
 if(t.ipc_ded||/استقطاع/.test(d))return{k:'none'};
 /* صرف خامة من المخزن لا يُخرج نقدًا، حتى لو كُتب «الخزينة» في عمود «من» لكل الصفوف */
 if(/صرف من (ال)?مخ[زا]/.test(d))return{k:'none'};
 if(F&&F.k==='cu')return F;
 if(t.from_custody||/عهد[هت]\S* (م |ا |المهندس |مهندس |باشمهندس )?(محمد|عصام)/.test(x))return{k:'cu'};
 /* «من» الصريح (بنك/خزينة) يغلب مجرد ذكر اسم محمد عصام في البيان، مثل «استلام محمد عصام» */
 if(F)return F;
 if(/عصام/.test(d)||(/عهد/.test(d)&&!/ادار/.test(d)))return{k:'cu'};
 if(/محمد عصام|من (ال)?عهده/.test(x))return{k:'cu'};
 if(/مخزن|مخازن/.test(d))return{k:'none'};
 if(/^(شيك|تحويل بنكي|تحويل)$/.test(t.pay_method||''))return{k:'bk',doc:t.pay_method};
 if(/بنك|شيك|حواله|انستا|محفظه/.test(d))return{k:'bk',doc:String(t.led_doc||'').trim()};
 if(t.type==='revenue')return{k:t.custody_src?'cu':'rv'};
 if(t.refund)return{k:'none'};
 if(/(^| )(بشيك|شيك|تحويل بنكي|حواله بنكيه)( |$)/.test(x))return{k:'bk',doc:/شيك/.test(x)?'شيك':'تحويل بنكي'};
 return{k:'co'}}
function cbKind(t){return cbDecide(t).k}
function cbCfg(){return S.cfg.cashBox||{}}
function cbIsCu(a){return!!a&&(a.cust||/عصام/.test(a.name||''))}
function cbAcc(k){var c=acc(cbCfg()[k]);if(c&&!c.debt)return c;var L=S.accounts.filter(function(a){return!a.debt&&a.kind!=='bank'});
 if(k==='cu')return L.filter(function(a){return/عصام/.test(a.name||'')})[0]||null;
 L=L.filter(function(a){return!cbIsCu(a)});return L.filter(function(a){return/رئيس|شرك|مكتب/.test(hlNorm(a.name))&&!/عهد/.test(hlNorm(a.name))})[0]||L.filter(function(a){return/خزين|خزنه/.test(hlNorm(a.name))&&!/عهد/.test(hlNorm(a.name))})[0]||null}
var CB_NEW={cu:'عهدة محمد عصام',co:'الخزينة الرئيسية'};
/* البنك: المذكور بالاسم، أو البنك الوحيد، أو المحدد مرة؛ وإلا null (← خزنة الشركة) */
function cbBankWords(s){return hlNorm(s).split(' ').filter(function(w){return w.length>2&&!/^(بنك|البنك|شركه|الشركه|حساب|شيك|بشيك|تحويل|بنكي|حواله|بنكيه|شخصي)$/.test(w)})}
function cbBank(doc){var c=acc((cbCfg().bk||{})[doc]);if(c)return c;var d=cbBankWords(doc),B=S.accounts.filter(function(a){return a.kind==='bank'&&!a.debt});
 if(d.length){var L=B.filter(function(a){return cbBankWords(a.name).some(function(w){return d.indexOf(w)>=0})});return L.length===1?L[0]:null}
 return B.length===1?B[0]:acc(cbCfg().bank)||null}
function cbNewBank(doc){return cbBankWords(doc).length&&/بنك/.test(hlNorm(doc))?String(doc).trim():''}
/* الحساب النهائي للقرار، أو اسم حساب يلزم إنشاؤه */
function cbTarget(D){if(D.k==='none'||D.k==='rv')return null;if(D.k==='acc')return{a:D.a};
 if(D.k==='bk'){var b=cbBank(D.doc||'');if(b)return{a:b,bank:1};var nb=cbNewBank(D.doc||'');if(nb)return{mk:nb,bank:1};var c=cbAcc('co');return c?{a:c,viaCo:1}:{mk:CB_NEW.co,viaCo:1}}
 var a=cbAcc(D.k);return a?{a:a}:{mk:CB_NEW[D.k],cu:D.k==='cu'}}
/* ينشئ الحسابات الناقصة (خزنة الشركة، عهدة محمد عصام، بنك مذكور بالاسم) قبل التعيين */
async function cbPrepare(L){if(!isFin())return true;var need={};(L||[]).forEach(function(t){if(!(cbOut(t)||cbIn(t)))return;var g=cbTarget(cbDecide(t));if(g&&g.mk)need[g.mk]=g});
 for(var n of Object.keys(need)){if(cbNameAcc(n)&&hlNorm(cbNameAcc(n).name)===hlNorm(n))continue;var g=need[n],na={id:uid(),name:n,kind:g.bank?'bank':'cash',opening:0,auto:'cashbox'};if(g.cu)na.cust=1;if(!await dbSet('accounts',na))return false;S.accounts.push(na)}return true}
/* يعيّن الخزنة للحركة (مصروف أو وارد مذكور حسابه). الإيراد بلا حساب مذكور يُترك لمرحلة الخزنة */
function cbFill(t){if(!t||!(cbOut(t)||cbIn(t))||(typeof closedBlock==='function'&&closedBlock(t.date)))return t;var D=cbDecide(t);if(D.k==='rv')return t;if(D.k==='none'){t.no_acct=1;t.cb_auto=1;return t}
 var g=cbTarget(D);if(g&&g.mk){var m=cbNameAcc(g.mk);g=m?{a:m,bank:g.bank,viaCo:g.viaCo}:null}if(!g||!g.a)return t;
 t.account_id=g.a.id;t.cb_auto=1;if(!t.pay_method){var dx=hlNorm((D.doc||'')+' '+(t.led_from||''));t.pay_method=(g.bank||g.viaCo)?(/شيك/.test(dx)?'شيك':'تحويل بنكي'):D.k==='cu'?'نقدي':cbPm(t);t.cb_pm=1}return t}
/* شيك أو تحويل مذكور والمصدر الخزينة الرئيسية: يبقى منها ويُكتب نوعه */
function cbPm(t){var x=hlNorm([t.desc,t.ref].join(' '));return/(^| )(ب|بال|ال)?شيك( |$)/.test(x)?'شيك':/تحويل بنكي|حواله بنكيه/.test(x)?'تحويل بنكي':'نقدي'}
/* عيّنته النسخة الأولى من القاعدة قبل قراءة «من» (لا اختيار يدوي): يُعاد تحديده عند إعادة تحميل الشيت */
function cbLegacy(t){if(!t||t.cb_auto||!(t.account_id||t.no_acct))return false;if(t.cb_batch&&!t.cb_prev)return true;var c=cbCfg();return!!t.account_id&&(t.account_id===c.co||t.account_id===c.cu)&&t.pay_method==='نقدي'&&t.src==='import'&&!!t.at&&t.updated===t.at}
function cbReset(t){t.account_id='';delete t.no_acct;if(t.cb_pm||t.pay_method==='نقدي')t.pay_method='';delete t.cb_pm;delete t.cb_batch}
(function(){var _s=saveTx;saveTx=async function(o,ex){if(!ex&&isFin()){await cbPrepare([o]);cbFill(o)}return _s(o,ex)}})();
/* ===== إكرامية بلا مشروع ← المشاريع المفتوحة وقتها ===== */
function cbIsTip(t){return!!t&&t.type==='expense'&&!t.project_id&&!t.refund&&t.status!=='cancelled'&&t.status!=='rejected'&&num(t.amount)>0&&/اكرامي|حلاوه|حلاوة|بقشيش/.test(hlNorm([t.category,t.led_cat,t.desc].join(' ')))}
/* المفتوح وقت المصروف: غير مُقفل، وبدأ (أول حركة أو تاريخ البدء) قبله. الأوزان: قيمة العقد إن كانت لكلها، وإلا تكلفة كل مشروع حتى تاريخ الإكرامية، وإلا بالتساوي */
function cbTipShares(date){var first={};S.txs.forEach(function(t){if(t.project_id&&t.date&&t.status!=='cancelled'&&(!first[t.project_id]||t.date<first[t.project_id]))first[t.project_id]=t.date});
 var O=S.projects.filter(function(p){return p.status!=='closed'&&p.status!=='done'&&!p.debt}),P=O.filter(function(p){var st=p.start||first[p.id];return st&&(!date||st<=date)});if(!P.length)P=O.filter(function(p){return first[p.id]});if(!P.length)return[];
 var cd={};if(!P.every(function(p){return num(p.value)>0}))S.txs.forEach(function(t){if(t.project_id&&!t.tip_of&&t.status!=='cancelled'&&t.status!=='rejected'&&(!date||!t.date||t.date<=date))cd[t.project_id]=(cd[t.project_id]||0)+costOf(t)});
 var w=P.every(function(p){return num(p.value)>0})?P.map(function(p){return num(p.value)}):P.map(function(p){return Math.max(0,cd[p.id]||0)});if(!(sum(w,function(x){return x})>0))w=P.map(function(){return 1});var W=sum(w,function(x){return x});
 return P.map(function(p,i){return{p:p,f:w[i]/W}})}
/* يقسم الحركة إلى نصيب لكل مشروع. أول نصيب يبقى نفس الحركة (نفس المفتاح فلا تكرار عند إعادة التحميل) */
function cbTipSplit(t){if(!cbIsTip(t))return[t];var SH=cbTipShares(t.date);if(!SH.length)return[t];var tot=r2(num(t.amount)),left=tot,grp=t.id||uid(),base=Object.assign({},t),o=[];
 SH.forEach(function(s,i){var a=i===SH.length-1?r2(left):r2(tot*s.f);left=r2(left-a);var q=i===0?t:Object.assign({},base,{id:uid(),imp_key:base.imp_key?base.imp_key+'#'+i:base.imp_key});
  q.project_id=s.p.id;q.amount=a;q.indirect=1;q.boq_id=null;q.tip_of=grp;q.tip_total=tot;q.desc=(base.desc||base.category||'إكرامية')+' — نصيب من إكرامية عامة '+fmt(tot);if(q.lines)delete q.lines;o.push(q)});return o.filter(function(q){return q.amount>0})}

/* محمّل من سجل مجمّع قبل حفظ عمود «من» ولا يذكر نوعه أو بيانه عهدة أو بنكًا أو مخزنًا: لا نخمّن خزنته — إعادة تحميل نفس الشيت تكمله بلا تكرار */
function cbNeedFrom(t){return t.src==='import'&&/^LR?\|/.test(t.imp_key||'')&&t.led_from===undefined}
/* ما حُمِّل قبل القاعدة: يُقرَّر تلقائيًا بضغطة واحدة (ليس خطأ) */
function cbPlan(){var P={G:{},n:0,tot:0,tip:[],tipT:0,lock:0,from:0,fromT:0};S.txs.forEach(function(t){if(cbIsTip(t)){if(closedBlock(t.date)){P.lock++;return}P.tip.push(t);P.tipT+=num(t.amount)}
 if(!cbOut(t)&&!cbIn(t))return;var D=cbDecide(t);if(D.k==='rv')return;if(D.k==='co'&&cbNeedFrom(t)){P.from++;P.fromT+=cbTot([t]);return}if(closedBlock(t.date)){P.lock++;return}var g=cbTarget(D),k=D.k==='none'?'none':g?(g.a?g.a.id:'new:'+g.mk):'none',nm=D.k==='none'?'بلا خزنة (لم يخرج نقد: مخزن / استقطاع / تأمين)':g.a?g.a.name+(g.viaCo?' (شيك/تحويل بلا بنك محدد)':''):'➕ '+g.mk+' (يُنشأ تلقائيًا)';
  var G=P.G[k]=P.G[k]||{nm:nm,L:[]};G.L.push(t);P.n++});P.tot=r2(sum(Object.keys(P.G),function(k){return cbTot(P.G[k].L)}));return P}
function cbTot(L){return r2(sum(L,function(t){return Math.abs(sum(cashMoves(Object.assign({},t,{account_id:'x'})),function(m){return m.amt}))||num(sumTx(t))}))}
function cbNotes(A){var P=cbPlan(),RV=cbRv();if(RV.length)A(1,'خزائن',RV.length+' إيراد ('+fmt(cbTot(RV))+') لم يُحدَّد الحساب الذي دخل إليه','رصيد البنك أو الخزنة أقل من الحقيقة، والمشروع لا يتأثر','اختر الحساب مرة واحدة لكل الإيرادات','cbOpen','','فتح');if(P.from)A(1,'خزائن',P.from+' حركة ('+fmt(r2(P.fromT))+') حُمِّلت من الشيت قبل قراءة عمود «من»','لا يُعرف منها: عهدة محمد عصام أم الخزينة الرئيسية أم البنك، فلا تُخمَّن','أعد تحميل نفس الشيت من «استيراد سجل مصروفات مجمّع»: لا تتكرر الحركات، ويُقرأ «من» وتُحدَّد الخزنة تلقائيًا','go','ledimp','إعادة التحميل');if(P.n||P.tip.length)A(1,'خزائن',(P.n?P.n+' حركة ('+fmt(P.tot)+') محمّلة قبل قاعدة الخزنتين، والتطبيق حدّد خزنتها':'')+(P.n&&P.tip.length?' — و':'')+(P.tip.length?P.tip.length+' إكرامية بلا مشروع ('+fmt(r2(P.tipT))+') تُحمَّل على المشاريع المفتوحة':''),'ليست أخطاء: القرار جاهز ويحتاج ضغطة واحدة لحفظه (الجديد يُطبَّق عليه تلقائيًا عند التحميل)','اضغط «طبّق القرار»','cbOpen','','فتح')}
/* الإيراد: لا يُخمَّن حسابه، يختاره المستخدم مرة (اختياري) */
function cbRv(){return S.txs.filter(function(t){return cbIn(t)&&cbDecide(t).k==='rv'&&!closedBlock(t.date)})}
function cbRvBar(){var L=cbRv();if(!L.length)return'';return'<div class="card noprint" style="margin-bottom:10px"><h3 style="margin:0 0 6px">٣) إيرادات بلا حساب ('+L.length+' — '+fmt(cbTot(L))+')</h3><div class="flt" style="align-items:flex-end"><label>دخلت إلى (اختياري)<select id="cb_rv">'+accOpts(cbCfg().rv||'','— لم يُحدَّد —')+'</select></label><button class="btn p" data-a="cbRvGo">إضافة الإيراد إلى الحساب</button></div></div>'}
ACT.cbRvGo=async function(){if(!isFin())return;var id=v$('cb_rv'),L=cbRv();if(!id||!L.length){toast('اختر الحساب أولًا');return}if(!confirm(L.length+' إيراد ('+fmt(cbTot(L))+') يُضاف إلى «'+aname(id)+'». يمكن التراجع. متابعة؟'))return;
 var at=new Date().toISOString(),old=L.map(function(t){return Object.assign({},t)});L.forEach(function(t){t.cb_prev={account_id:'',pay_method:t.pay_method||'',project_id:t.project_id||'',amount:t.amount,desc:t.desc||'',indirect:t.indirect||0,boq_id:t.boq_id||null};t.account_id=id;t.cb_batch=at;t.updated=at});
 if(!await dbSetMany('txs',L)){L.forEach(function(t,i){Object.keys(t).forEach(function(q){delete t[q]});Object.assign(t,old[i])});toast('تعذّر الحفظ — أعد المحاولة');return}S.cfg.cashBox=Object.assign({},cbCfg(),{rv:id});await saveCfg();if(window.perfClear)perfClear();render();toast('✔ أُضيف '+L.length+' إيراد')};
function cbLast(){var b='';S.txs.forEach(function(t){if(t.cb_batch&&t.cb_batch>b)b=t.cb_batch});return b}
function cbBar(){if(!isFin())return'';var P=cbPlan(),u=cbLast(),K=Object.keys(P.G);
 var btn=(u?'<button class="btn" data-a="cbUndo">↩ تراجع عن آخر تطبيق</button>':'')+'<button class="btn sm" data-a="cbTune">'+(cbTuned()?'🔔 تنبيه الرصيد السالب مفعّل — إيقاف':'🔕 الخزن لم تُضبط بعد: لا تنبيه للسالب — تفعيل')+'</button>';
 var fromH=P.from?'<div class="hint w">'+P.from+' حركة ('+fmt(r2(P.fromT))+') حُمِّلت قبل قراءة عمود «من»: أعد تحميل نفس الشيت (بلا تكرار) لتُحدَّد خزنتها من الشيت نفسه. <button class="btn sm" data-a="go" data-p="ledimp">إعادة التحميل</button></div>':'',rule=fromH+'<div class="hint" style="margin-bottom:8px">يُطبَّق تلقائيًا عند التحميل والحفظ: عمود «من» في الشيت أولًا. المذكور في <b>عهدة محمد عصام</b> نقدي من عهدته أيًّا كان نوعه. الشيك أو التحويل المذكور ← البنك المذكور، وإلا <b>خزنة الشركة الرئيسية</b>. وغير ذلك نقدي من خزنة الشركة. الإكرامية بلا مشروع تُحمَّل على المشاريع المفتوحة وقتها. الرصيد السالب لا يُعتبر خطأ حتى تضبط الخزن.</div>';
 if(!P.n&&!P.tip.length)return cbPlaceBar()+'<div class="card noprint" id="cb_card" style="margin-bottom:10px"><h3 style="margin:0 0 6px">٢) الخزنة</h3>'+rule+(P.from?'':'<div class="hint g">✔ كل المصروفات محدَّدة خزنتها.</div>')+'<div class="flt">'+btn+'</div></div>'+cbRvBar();
 var R=K.map(function(k){var G=P.G[k];return['<b>'+h(G.nm)+'</b>',G.L.length,fmt(cbTot(G.L))]});
 if(P.tip.length)R.push(['<b>إكراميات بلا مشروع ← المشاريع المفتوحة</b>',P.tip.length,fmt(r2(P.tipT))]);
 return cbPlaceBar()+'<div class="card noprint" id="cb_card" style="margin-bottom:10px;border:2px solid var(--pri,#0b6fa4)"><h3 style="margin:0 0 6px">٢) الخزنة: قرار جاهز لما حُمِّل قبل القاعدة ('+(P.n+P.tip.length)+' حركة)</h3>'+rule+tbl([{h:'يُخصم من'},{h:'العدد',n:1},{h:'الإجمالي',n:1}],R)+'<div class="flt" style="margin-top:8px"><button class="btn p" data-a="cbApply">✔ طبّق القرار</button>'+btn+'</div>'+(P.lock?'<div class="hint w">'+P.lock+' حركة في فترة مقفلة لن تُمس.</div>':'')+'<div class="mut" style="margin-top:6px">تكلفة المشاريع لا تتغير (الإكرامية تنتقل من مصروف الشركة إلى المشاريع). يمكن التراجع، ويمكن تعيين حساب آخر يدويًا من «تعيين يدوي» أدناه.</div></div>'+cbRvBar()}
/* ١) هل كل مصروف وإيراد مسجَّل في مكانه؟ */
function cbPlaceBar(){var c={ok:0,gen:0,item:0,proj:0},v={ok:0,gen:0,item:0,proj:0};S.txs.forEach(function(t){if(['expense','purchase','sub','labor','revenue'].indexOf(t.type)<0||t.status==='cancelled'||t.status==='rejected')return;var k=cbPlace(t);if(k==='ok'&&t.type!=='revenue'&&!(proj(t.project_id).boq||[]).length)k='nob';c[k]=(c[k]||0)+1;v[k]=(v[k]||0)+Math.abs(sumTx(t))});
 function r(n,k,b){return[n,c[k]||0,fmt(r2(v[k]||0)),b||'']}var R=[r('✔ في مشروعه وبنده (أو غير مباشر على المشروع)','ok'),r('✔ عام بلا مشروع','gen')];
 if(c.nob)R.push(r('✔ في مشروعه، والمشروع بلا مقايسة','nob','<button class="btn sm" data-a="go" data-p="projdata">إضافة المقايسة</button>'));
 if(c.item)R.push(r('⚠ في مشروعه لكن بلا بند','item','<button class="btn sm p" data-a="ngOpen">ربط بالبنود</button>'));if(c.proj)R.push(r('❌ بلا مشروع صحيح','proj','<button class="btn sm p" data-a="go" data-p="fixproj">تصحيح المشروع</button>'));
 return'<div class="card noprint" style="margin-bottom:10px"><h3 style="margin:0 0 6px">١) تسجيل المصروف والإيراد في مكانه</h3>'+tbl([{h:'الحالة'},{h:'العدد',n:1},{h:'الإجمالي',n:1},{h:''}],R)+'</div>'}
ACT.cbTune=async function(){S.cfg.cashTuned=!S.cfg.cashTuned;await saveCfg();render()};
ACT.cbOpen=function(){S.hlf='خزائن';render();var e=$('cb_card');if(e&&e.scrollIntoView)e.scrollIntoView()};
ACT.cbApply=async function(){if(!isFin())return;var P=cbPlan(),K=Object.keys(P.G);if(!P.n&&!P.tip.length){toast('لا شيء ينتظر');return}
 var ln=K.map(function(k){return'• '+P.G[k].L.length+' حركة ('+fmt(cbTot(P.G[k].L))+') ← '+P.G[k].nm});if(P.tip.length)ln.push('• '+P.tip.length+' إكرامية بلا مشروع ('+fmt(r2(P.tipT))+') ← المشاريع المفتوحة وقتها');
 if(!confirm('سيُحفظ القرار:\n'+ln.join('\n')+'\n\nيمكن التراجع. متابعة؟'))return;
 var all=[];K.forEach(function(k){all=all.concat(P.G[k].L)});if(!await cbPrepare(all.concat(P.tip))){toast('تعذّر إنشاء الحساب');return}
 var at=new Date().toISOString(),A=[],old=[],NEW=[];function snap(t){if(A.indexOf(t)<0){old.push(Object.assign({},t));t.cb_prev={account_id:t.account_id||'',pay_method:t.pay_method||'',no_acct:t.no_acct||0,project_id:t.project_id||'',amount:t.amount,desc:t.desc||'',indirect:t.indirect||0,boq_id:t.boq_id||null};A.push(t)}}
 P.tip.forEach(function(t){snap(t);var Q=cbTipSplit(t);Q.forEach(function(q){if(q!==t){q.cb_new=1;q.cb_batch=at;q.updated=at;NEW.push(q)}})});
 all.forEach(function(t){snap(t);cbFill(t)});NEW.forEach(function(q){cbFill(q)});A.forEach(function(t){t.cb_batch=at;t.updated=at});
 if(!await dbSetMany('txs',A.concat(NEW))){A.forEach(function(t,i){Object.keys(t).forEach(function(q){delete t[q]});Object.assign(t,old[i])});if(window.perfClear)perfClear();render();toast('تعذّر الحفظ كاملًا — تحقق من الاتصال وأعد المحاولة');return}
 NEW.forEach(function(q){S.txs.push(q)});if(window.perfClear)perfClear();render();toast('✔ حُفظ القرار لـ'+(A.length+NEW.length)+' حركة'+(P.lock?' — و'+P.lock+' في فترة مقفلة لم تُمس':''))};
ACT.cbUndo=async function(){if(!isFin())return;var b=cbLast(),L=S.txs.filter(function(t){return t.cb_batch===b&&!closedBlock(t.date)});if(!b||!L.length){toast('لا يوجد ما يُتراجع عنه');return}
 if(!confirm('إلغاء آخر تطبيق ('+L.length+' حركة) وإرجاعها كما كانت؟'))return;var D=L.filter(function(t){return t.cb_new}),U=L.filter(function(t){return!t.cb_new}),old=U.map(function(t){return Object.assign({},t)});
 U.forEach(function(t){var p=t.cb_prev||{};if(t.cb_prev){t.account_id=p.account_id;t.pay_method=p.pay_method;if(p.no_acct)t.no_acct=p.no_acct;else delete t.no_acct;if(p.project_id!==undefined)t.project_id=p.project_id;if(p.amount!==undefined)t.amount=p.amount;t.desc=p.desc;t.indirect=p.indirect;t.boq_id=p.boq_id;if(!t.tip_of||!p.project_id){delete t.tip_of;delete t.tip_total}}else{t.account_id='';delete t.no_acct;if(t.cb_pm)t.pay_method=''}delete t.cb_pm;delete t.cb_prev;delete t.cb_batch;delete t.cb_auto;t.updated=new Date().toISOString()});
 if(U.length&&!await dbSetMany('txs',U)){U.forEach(function(t,i){Object.assign(t,old[i])});toast('تعذّر الحفظ — أعد المحاولة');return}
 if(D.length&&!await dbDelMany('txs',D.map(function(t){return t.id}))){toast('تعذّر حذف الأنصبة — أعد المحاولة');return}S.txs=S.txs.filter(function(t){return D.indexOf(t)<0});
 if(window.perfClear)perfClear();render();toast('تم التراجع عن '+L.length+' حركة')};
