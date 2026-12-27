/* ===== قاعدة الخزنتين: كل مصروف نقدي خرج إما من خزنة الشركة أو من خزنة الموقع (عهدة محمد عصام) =====
   مذكور في العهدة ← عهدة محمد عصام، أيًّا كان نوعه (خامات، مستحقات عمال أو مقاولين، سلف). غير مذكور ← خزنة الشركة.
   ليس نقديًا: شيك/تحويل/مستند بنك ← حساب البنك. استقطاع العميل وصرف المخزن والتأمين المخصوم من مستحقاتنا ← لا يخرج نقد أصلًا. */
/* حركة منصرفة مدفوعة بلا حساب (الوارد والأجور غير المصروفة لا تدخل). دفعات شهادات المقاولين الأسبوعية التاريخية لا تُلمس */
function cbOut(t){if(!t||t.account_id||t.no_acct||t.payroll_id||t.pay_method==='آجل'||t.status==='cancelled'||t.status==='rejected'||(t.status==='pending'&&t.req))return false;
 if(t.type==='sub'){if(t.imp_key&&!isLedTx(t))return false}else if(['expense','purchase','payment','adv'].indexOf(t.type)<0||(t.type==='adv'&&t.kind==='repay'))return false;
 if(t.type==='purchase'&&t.to_stock&&!num(t.paid))return false;return paidTx(t)>0}
/* وارد بلا حساب: إيراد محصَّل أو رد سلفة */
function cbIn(t){return!!t&&(t.type==='revenue'||(t.type==='adv'&&t.kind==='repay'))&&!t.account_id&&!t.no_acct&&t.pay_method!=='آجل'&&t.status!=='cancelled'&&t.status!=='rejected'&&paidTx(t)>0}
/* المرحلة الأولى قبل الخزنة: الحركة مسجلة في مكانها = مشروع قائم وبند (أو غير مباشر/مصروف عام بلا مشروع). الإيراد يلزمه المشروع فقط */
function cbPlace(t){if(t.project_id&&!proj(t.project_id))return'proj';if(!t.project_id)return t.type==='revenue'?'proj':'gen';if(t.type==='revenue')return'ok';var o=[];ngSlotsTx(t,o);return o.length?'item':'ok'}
function cbReady(t){var p=cbPlace(t);return p==='ok'||p==='gen'}
/* تنبيهات الرصيد السالب تعمل فقط بعد أن يعلن المستخدم أن أرصدة الخزن ضُبطت */
function cbTuned(){return!!S.cfg.cashTuned}
function cbKind(t){var d=hlNorm(t.led_doc),x=hlNorm([t.desc,t.batch_note,t.ref].join(' '));
 if(t.ipc_ded||/استقطاع|مخزن|مخازن/.test(d))return'none';
 if(/^(شيك|تحويل بنكي)$/.test(t.pay_method||''))return'bk';
 if(t.from_custody||/عهد|عصام/.test(d))return'cu';
 if(/بنك|شيك|حواله|انستا|محفظه/.test(d))return'bk';
 if(t.type==='revenue')return t.custody_src?'cu':'rv';
 if(t.refund)return'none';
 if(/عهد[هت]\S* (م |ا |المهندس |مهندس |باشمهندس )?(محمد|عصام)|محمد عصام|من (ال)?عهده/.test(x))return'cu';
 return'co'}
function cbCfg(){return S.cfg.cashBox||{}}
function cbAcc(k){var c=acc(cbCfg()[k]);if(c)return c;var L=S.accounts.filter(function(a){return!a.debt&&a.kind!=='bank'}),cu=function(a){return a.cust||/عصام/.test(a.name||'')};
 if(k==='cu')return L.filter(function(a){return/عصام/.test(a.name||'')})[0]||L.filter(function(a){return a.cust})[0]||null;
 L=L.filter(function(a){return!cu(a)});return L.filter(function(a){return/شرك|رئيس/.test(a.name||'')})[0]||L[0]||null}
/* مستند بنك: يُعيَّن تلقائيًا فقط إذا طابق بنكًا واحدًا بالاسم، وإلا يختاره المستخدم (اختياري) */
function cbDoc(t){return String(t.led_doc||'').trim()||t.pay_method||'بنك'}
function cbBank(doc){var c=acc((cbCfg().bk||{})[doc]);if(c)return c;var W=function(s){return hlNorm(s).split(' ').filter(function(w){return w.length>2&&!/^(بنك|البنك|شركه|الشركه|حساب|شيك|تحويل|بنكي)$/.test(w)})},d=W(doc);if(!d.length)return null;
 var L=S.accounts.filter(function(a){return a.kind==='bank'&&W(a.name).some(function(w){return d.indexOf(w)>=0})});return L.length===1?L[0]:null}
function cbPlan(){var P={cu:[],co:[],rv:[],bk:{},none:[],lock:0,wait:0};S.txs.forEach(function(t){if(!cbOut(t)&&!cbIn(t))return;if(!S.cbAll&&!cbReady(t)){P.wait++;return}if(closedBlock(t.date)){P.lock++;return}var k=cbKind(t);if(k==='bk'){var d=cbDoc(t);(P.bk[d]=P.bk[d]||[]).push(t)}else P[k].push(t)});return P}
function cbTot(L){return r2(sum(L,function(t){return Math.abs(sum(cashMoves(Object.assign({},t,{account_id:'x'})),function(m){return m.amt}))}))}
/* أثر القائمة على الرصيد: المعتمد فقط هو ما يخصم */
function cbHit(L,id){return r2(sum(L.filter(apr),function(t){return-sum(cashMoves(Object.assign({},t,{account_id:id})),function(m){return m.amt})}))}
/* يُستخدم عند الحفظ والاستيراد بعد اعتماد القاعدة مرة واحدة */
function cbFill(t){if(!S.cfg.cashBox||!(cbOut(t)||cbIn(t))||!cbReady(t))return t;var k=cbKind(t);if(k==='none'){t.no_acct=1;return t}var a=k==='bk'?cbBank(cbDoc(t)):k==='rv'?acc(cbCfg().rv):cbAcc(k);if(a){t.account_id=a.id;if(!t.pay_method&&(k==='cu'||k==='co'))t.pay_method='نقدي'}return t}
(function(){var _s=saveTx;saveTx=function(o,ex){if(!ex&&isFin())cbFill(o);return _s(o,ex)}})();

function cbNotes(A){var P=cbPlan(),W='أرصدة الخزائن لا تعكس هذه المبالغ فتظهر أعلى من الحقيقة';function N(L,what,right){if(L.length)A(2,'خزائن',L.length+' حركة ('+fmt(cbTot(L))+') '+what,W,right,'cbOpen','','تطبيق')}
 N(P.cu,'مذكورة في العهدة ولم تُخصم منها','تُخصم من عهدة محمد عصام، أيًّا كان نوعها');
 N(P.co,'مصروفات نقدية غير مذكورة في العهدة ولم تُخصم من خزنة','تُخصم من خزنة الشركة');
 N(P.rv,'إيرادات لم تُضف إلى أي حساب','تُضاف إلى البنك أو الخزنة التي استلمتها');
 if(P.wait)A(1,'خزائن',P.wait+' حركة تنتظر تسجيلها في مكانها (مشروع أو بند) قبل تحريك الخزنة','تحريك الخزنة هو المرحلة الأخيرة','اربطها بمشروعها وبندها ثم طبّق مرحلة الخزنة','cbOpen','','فتح');
 Object.keys(P.bk).forEach(function(d){N(P.bk[d],'مدفوعة عن طريق «'+d+'» بلا حساب بنك','ليست نقدية: تُخصم من حساب البنك')});
 if(P.none.length)A(1,'خزائن',P.none.length+' حركة ('+fmt(cbTot(P.none))+') لم يخرج فيها نقد (استقطاع عميل / صرف مخزن / تأمين مخصوم من مستحقاتنا)','لو خُصمت من خزنة لظهر رصيدها أقل من الحقيقة','تُعلَّم «بلا خزنة» وتبقى تكلفتها كما هي','cbOpen','','تطبيق')}
function cbLast(){var b='';S.txs.forEach(function(t){if(t.cb_batch&&t.cb_batch>b)b=t.cb_batch});return b}
function cbBar(){if(!isFin())return'';var P=cbPlan(),B=Object.keys(P.bk),n=P.cu.length+P.co.length+P.rv.length+P.none.length,u=cbLast();B.forEach(function(d){n+=P.bk[d].length});
 var undo=u?'<button class="btn" data-a="cbUndo">↩ تراجع عن آخر توزيع</button>':'';undo+='<button class="btn sm" data-a="cbTune">'+(cbTuned()?'🔔 تنبيه الرصيد السالب مفعّل — إيقاف':'🔕 الخزن لم تُضبط بعد: لا تنبيه للسالب — تفعيل')+'</button>';if(!n&&!P.wait&&!S.cbAll)return cbPlaceBar()+'<div class="flt noprint">'+undo+'</div>';
 function sel(id,a,list,mk){return'<select id="'+id+'"><option value="">— اتركها بلا حساب —</option>'+list.map(function(x){return'<option value="'+x.id+'"'+(a&&a.id===x.id?' selected':'')+'>'+h(x.name)+'</option>'}).join('')+(mk?'<option value="__new"'+(a?'':' selected')+'>➕ إنشاء «'+mk+'»</option>':'')+'</select>'}
 function row(nm,L,s,a){var b=a?accStats(a).bal:0,v=r2(b-cbHit(L,a?a.id:'x'));return['<b>'+nm+'</b>',L.length,fmt(cbTot(L)),s,a?fmt(b):'—',a?'<b>'+fmt(v)+'</b>':'—']}
 var cash=S.accounts.filter(function(a){return!a.debt&&a.kind!=='bank'}),bank=S.accounts.filter(function(a){return a.kind==='bank'}),R=[],a;
 if(P.cu.length)R.push(row('مذكور في العهدة',P.cu,sel('cb_cu',a=cbAcc('cu'),cash,'عهدة محمد عصام'),a));
 if(P.co.length)R.push(row('نقدي غير مذكور في العهدة',P.co,sel('cb_co',a=cbAcc('co'),cash,'خزنة الشركة'),a));
 if(P.rv.length)R.push(row('إيرادات',P.rv,sel('cb_rv',a=acc(cbCfg().rv),S.accounts.filter(function(x){return!x.debt}),''),a));
 B.forEach(function(d,i){a=cbBank(d);var r=row(h(/بنك/.test(d)?d:'بنك — '+d),P.bk[d],sel('cb_bk'+i,a,bank,''),a);R.push(r)});
 if(P.none.length)R.push(row('لم يخرج فيه نقد',P.none,'',null));
 return cbPlaceBar()+'<div class="card noprint" id="cb_card" style="margin-bottom:10px;border:2px solid var(--pri,#0b6fa4)"><h3 style="margin:0 0 6px">٢) المرحلة الأخيرة: تحريك الخزنة ('+n+' حركة)</h3><div class="hint" style="margin-bottom:8px">المذكور في العهدة يخرج من <b>عهدة محمد عصام</b>، سواء خامات أو مستحقات عمال ومقاولين أو سلف. وباقي النقدي يخرج من <b>خزنة الشركة</b>. راجع الحسابات ثم اضغط «تحريك الخزنة»، وبعدها يُطبَّق هذا تلقائيًا على كل مصروف جديد مسجَّل في مكانه. الإيراد يُضاف إلى الحساب الذي تختاره. تكلفة المشاريع لا تتغير.</div>'+(P.wait||S.cbAll?'<div class="hint">'+(S.cbAll?'المعروض: <b>كل الحركات</b>، حتى التي لم تُربط ببند.':'المعروض: المسجَّل في مكانه فقط، و<b>'+P.wait+'</b> حركة تنتظر المرحلة الأولى.')+' <button class="btn sm" data-a="cbScope">'+(S.cbAll?'المسجَّل في مكانه فقط':'حرّك الكل الآن (اختياري)')+'</button></div>':'')+(n?'':'<div class="hint g">لا توجد حركات جاهزة للتحريك.</div>')+tbl([{h:'الحركات'},{h:'العدد',n:1},{h:'الإجمالي',n:1},{h:'الحساب'},{h:'الرصيد الآن',n:1},{h:'الرصيد بعدها',n:1}],R)+'<div class="flt" style="margin-top:8px">'+(n?'<button class="btn p" data-a="cbApply">✔ تحريك الخزنة</button>':'')+undo+'</div>'+(P.lock?'<div class="hint w">'+P.lock+' حركة أخرى بلا حساب تقع في فترة مقفلة ولن تُمس. افتح الفترة من «المحاسبة» إن أردت توزيعها.</div>':'')+'</div>'}
/* ١) هل كل مصروف وإيراد مسجَّل في مكانه؟ */
function cbPlaceBar(){var c={ok:0,gen:0,item:0,proj:0},v={ok:0,gen:0,item:0,proj:0};S.txs.forEach(function(t){if(['expense','purchase','sub','labor','revenue'].indexOf(t.type)<0||t.status==='cancelled'||t.status==='rejected')return;var k=cbPlace(t);if(k==='ok'&&t.type!=='revenue'&&!(proj(t.project_id).boq||[]).length)k='nob';c[k]=(c[k]||0)+1;v[k]=(v[k]||0)+Math.abs(sumTx(t))});
 function r(n,k,b){return[n,c[k]||0,fmt(r2(v[k]||0)),b||'']}var R=[r('✔ في مشروعه وبنده (أو غير مباشر على المشروع)','ok'),r('✔ عام بلا مشروع','gen')];
 if(c.nob)R.push(r('✔ في مشروعه، والمشروع بلا مقايسة','nob','<button class="btn sm" data-a="go" data-p="projdata">إضافة المقايسة</button>'));
 if(c.item)R.push(r('⚠ في مشروعه لكن بلا بند','item','<button class="btn sm p" data-a="ngOpen">ربط بالبنود</button>'));if(c.proj)R.push(r('❌ بلا مشروع صحيح','proj','<button class="btn sm p" data-a="go" data-p="fixproj">تصحيح المشروع</button>'));
 return'<div class="card noprint" style="margin-bottom:10px"><h3 style="margin:0 0 6px">١) تسجيل المصروف والإيراد في مكانه</h3>'+tbl([{h:'الحالة'},{h:'العدد',n:1},{h:'الإجمالي',n:1},{h:''}],R)+'</div>'}
ACT.cbScope=function(){S.cbAll=!S.cbAll;render()};
ACT.cbTune=async function(){S.cfg.cashTuned=!S.cfg.cashTuned;await saveCfg();render()};
ACT.cbOpen=function(){S.hlf='خزائن';render();var e=$('cb_card');if(e&&e.scrollIntoView)e.scrollIntoView()};
ACT.cbApply=async function(){if(!isFin())return;var P=cbPlan(),B=Object.keys(P.bk),pick={cu:P.cu.length?v$('cb_cu'):(cbAcc('cu')||{}).id||'',co:P.co.length?v$('cb_co'):(cbAcc('co')||{}).id||'',rv:P.rv.length?v$('cb_rv'):cbCfg().rv||''},bk=B.map(function(d,i){return v$('cb_bk'+i)});
 if(pick.cu&&pick.cu!=='__new'&&pick.cu===pick.co){toast('اختر حسابين مختلفين: خزنة الشركة غير عهدة محمد عصام');return}
 var NM={cu:'عهدة محمد عصام',co:'خزنة الشركة'},ln=[];['cu','co'].forEach(function(k){if(P[k].length&&pick[k])ln.push('• '+P[k].length+' حركة ('+fmt(cbTot(P[k]))+') ← '+(pick[k]==='__new'?NM[k]:aname(pick[k])))});
 if(P.rv.length&&pick.rv)ln.push('• '+P.rv.length+' إيراد ('+fmt(cbTot(P.rv))+') ← يُضاف إلى '+aname(pick.rv));
 B.forEach(function(d,i){if(bk[i])ln.push('• '+P.bk[d].length+' حركة ('+fmt(cbTot(P.bk[d]))+') ← '+aname(bk[i]))});if(P.none.length)ln.push('• '+P.none.length+' حركة ('+fmt(cbTot(P.none))+') ← بلا خزنة (لم يخرج نقد)');
 if(!ln.length){toast('لم تختر أي حساب');return}
 if(!confirm('سيتم تحريك الأرصدة:\n'+ln.join('\n')+'\n\nتكلفة المشاريع لا تتغير، ويمكن التراجع. متابعة؟'))return;
 for(var k of ['cu','co'])if(pick[k]==='__new'){var na={id:uid(),name:NM[k],kind:'cash',opening:0};if(k==='cu')na.cust=1;if(!await dbSet('accounts',na)){toast('تعذّر إنشاء الحساب');return}S.accounts.push(na);pick[k]=na.id}
 var at=new Date().toISOString(),A=[],old=[];function put(L,id,pm){L.forEach(function(t){old.push(Object.assign({},t));if(id)t.account_id=id;else t.no_acct=1;if(pm&&!t.pay_method){t.pay_method=pm;t.cb_pm=1}t.cb_batch=at;t.updated=at;A.push(t)})}
 if(pick.cu)put(P.cu,pick.cu,'نقدي');if(pick.co)put(P.co,pick.co,'نقدي');if(pick.rv)put(P.rv,pick.rv,'');B.forEach(function(d,i){if(bk[i])put(P.bk[d],bk[i],'')});put(P.none,'','');
 if(!await dbSetMany('txs',A)){A.forEach(function(t,i){Object.keys(t).forEach(function(q){delete t[q]});Object.assign(t,old[i])});if(window.perfClear)perfClear();render();toast('تعذّر الحفظ كاملًا — تحقق من الاتصال وأعد «تحريك الخزنة»');return}
 var m=Object.assign({},cbCfg().bk||{});B.forEach(function(d,i){if(bk[i])m[d]=bk[i]});S.cfg.cashBox={cu:pick.cu,co:pick.co,rv:pick.rv,bk:m};await saveCfg();
 if(window.perfClear)perfClear();render();toast('✔ وُزّعت '+A.length+' حركة على الخزن'+(P.lock?' — و'+P.lock+' في فترة مقفلة لم تُمس':''))};
ACT.cbUndo=async function(){if(!isFin())return;var b=cbLast(),L=S.txs.filter(function(t){return t.cb_batch===b&&!closedBlock(t.date)});if(!b||!L.length){toast('لا يوجد ما يُتراجع عنه');return}
 if(!confirm('إلغاء توزيع '+L.length+' حركة وإرجاعها بلا حساب؟'))return;var old=L.map(function(t){return Object.assign({},t)});L.forEach(function(t){t.account_id='';delete t.no_acct;if(t.cb_pm)t.pay_method='';delete t.cb_pm;delete t.cb_batch;t.updated=new Date().toISOString()});
 if(!await dbSetMany('txs',L)){L.forEach(function(t,i){Object.assign(t,old[i])});toast('تعذّر الحفظ — أعد المحاولة');return}
 delete S.cfg.cashBox;await saveCfg();if(window.perfClear)perfClear();render();toast('تم التراجع عن '+L.length+' حركة')};
