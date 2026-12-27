/* ===== قاعدة الخزنتين: كل مصروف نقدي خرج إما من خزنة الشركة أو من خزنة الموقع (عهدة محمد عصام) =====
   مذكور في العهدة ← عهدة محمد عصام، أيًّا كان نوعه (خامات، مستحقات عمال أو مقاولين، سلف). غير مذكور ← خزنة الشركة.
   ليس نقديًا: شيك/تحويل/مستند بنك ← حساب البنك. استقطاع العميل وصرف المخزن والتأمين المخصوم من مستحقاتنا ← لا يخرج نقد أصلًا. */
/* حركة منصرفة مدفوعة بلا حساب (الوارد والأجور غير المصروفة لا تدخل). دفعات شهادات المقاولين الأسبوعية التاريخية لا تُلمس */
function cbOut(t){if(!t||t.account_id||t.no_acct||t.payroll_id||t.pay_method==='آجل'||t.status==='cancelled'||t.status==='rejected'||(t.status==='pending'&&t.req))return false;
 if(t.type==='sub'){if(t.imp_key&&!isLedTx(t))return false}else if(['expense','purchase','payment','adv'].indexOf(t.type)<0||(t.type==='adv'&&t.kind==='repay'))return false;
 if(t.type==='purchase'&&t.to_stock&&!num(t.paid))return false;return paidTx(t)>0}
function cbKind(t){var d=hlNorm(t.led_doc),x=hlNorm([t.desc,t.batch_note,t.ref].join(' '));
 if(t.ipc_ded||/استقطاع|مخزن|مخازن/.test(d))return'none';
 if(/^(شيك|تحويل بنكي)$/.test(t.pay_method||''))return'bk';
 if(t.from_custody||/عهد|عصام/.test(d))return'cu';
 if(/بنك|شيك|حواله|انستا|محفظه/.test(d))return'bk';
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
function cbPlan(){var P={cu:[],co:[],bk:{},none:[],lock:0};S.txs.forEach(function(t){if(!cbOut(t))return;if(closedBlock(t.date)){P.lock++;return}var k=cbKind(t);if(k==='bk'){var d=cbDoc(t);(P.bk[d]=P.bk[d]||[]).push(t)}else P[k].push(t)});return P}
function cbTot(L){return r2(sum(L,paidTx))}
/* أثر القائمة على الرصيد: المعتمد فقط هو ما يخصم */
function cbHit(L,id){return r2(sum(L.filter(apr),function(t){return-sum(cashMoves(Object.assign({},t,{account_id:id})),function(m){return m.amt})}))}
/* يُستخدم عند الحفظ والاستيراد بعد اعتماد القاعدة مرة واحدة */
function cbFill(t){if(!S.cfg.cashBox||!cbOut(t))return t;var k=cbKind(t);if(k==='none'){t.no_acct=1;return t}var a=k==='bk'?cbBank(cbDoc(t)):cbAcc(k);if(a){t.account_id=a.id;if(!t.pay_method&&k!=='bk')t.pay_method='نقدي'}return t}
(function(){var _s=saveTx;saveTx=function(o,ex){if(!ex&&isFin())cbFill(o);return _s(o,ex)}})();

function cbNotes(A){var P=cbPlan(),W='أرصدة الخزائن لا تعكس هذه المبالغ فتظهر أعلى من الحقيقة';function N(L,what,right){if(L.length)A(2,'خزائن',L.length+' حركة ('+fmt(cbTot(L))+') '+what,W,right,'cbOpen','','تطبيق')}
 N(P.cu,'مذكورة في العهدة ولم تُخصم منها','تُخصم من عهدة محمد عصام، أيًّا كان نوعها');
 N(P.co,'مصروفات نقدية غير مذكورة في العهدة ولم تُخصم من خزنة','تُخصم من خزنة الشركة');
 Object.keys(P.bk).forEach(function(d){N(P.bk[d],'مدفوعة عن طريق «'+d+'» بلا حساب بنك','ليست نقدية: تُخصم من حساب البنك')});
 if(P.none.length)A(1,'خزائن',P.none.length+' حركة ('+fmt(cbTot(P.none))+') لم يخرج فيها نقد (استقطاع عميل / صرف مخزن / تأمين مخصوم من مستحقاتنا)','لو خُصمت من خزنة لظهر رصيدها أقل من الحقيقة','تُعلَّم «بلا خزنة» وتبقى تكلفتها كما هي','cbOpen','','تطبيق')}
function cbLast(){var b='';S.txs.forEach(function(t){if(t.cb_batch&&t.cb_batch>b)b=t.cb_batch});return b}
function cbBar(){if(!isFin())return'';var P=cbPlan(),B=Object.keys(P.bk),n=P.cu.length+P.co.length+P.none.length,u=cbLast();B.forEach(function(d){n+=P.bk[d].length});
 var undo=u?'<button class="btn" data-a="cbUndo">↩ تراجع عن آخر توزيع</button>':'';if(!n)return undo?'<div class="flt noprint">'+undo+'</div>':'';
 function sel(id,a,list,mk){return'<select id="'+id+'"><option value="">— اتركها بلا حساب —</option>'+list.map(function(x){return'<option value="'+x.id+'"'+(a&&a.id===x.id?' selected':'')+'>'+h(x.name)+'</option>'}).join('')+(mk?'<option value="__new"'+(a?'':' selected')+'>➕ إنشاء «'+mk+'»</option>':'')+'</select>'}
 function row(nm,L,s,a){var b=a?accStats(a).bal:0,v=r2(b-cbHit(L,a?a.id:'x'));return['<b>'+nm+'</b>',L.length,fmt(cbTot(L)),s,a||s?fmt(b):'—',a||s?'<b class="'+(v<0?'neg':'')+'">'+fmt(v)+'</b>':'—']}
 var cash=S.accounts.filter(function(a){return!a.debt&&a.kind!=='bank'}),bank=S.accounts.filter(function(a){return a.kind==='bank'}),R=[],a;
 if(P.cu.length)R.push(row('مذكور في العهدة',P.cu,sel('cb_cu',a=cbAcc('cu'),cash,'عهدة محمد عصام'),a));
 if(P.co.length)R.push(row('نقدي غير مذكور في العهدة',P.co,sel('cb_co',a=cbAcc('co'),cash,'خزنة الشركة'),a));
 B.forEach(function(d,i){a=cbBank(d);var r=row(h(/بنك/.test(d)?d:'بنك — '+d),P.bk[d],sel('cb_bk'+i,a,bank,''),a);if(!a)r[4]=r[5]='—';R.push(r)});
 if(P.none.length)R.push(row('لم يخرج فيه نقد',P.none,'',null));
 return'<div class="card noprint" id="cb_card" style="margin-bottom:10px;border:2px solid var(--pri,#0b6fa4)"><h3 style="margin:0 0 6px">من أي خزنة خرجت المصروفات؟ ('+n+' حركة)</h3><div class="hint" style="margin-bottom:8px">المذكور في العهدة يخرج من <b>عهدة محمد عصام</b>، سواء خامات أو مستحقات عمال ومقاولين أو سلف. وباقي النقدي يخرج من <b>خزنة الشركة</b>. راجع الحسابات ثم اضغط «تطبيق»، وبعدها يُطبَّق هذا تلقائيًا على كل مصروف جديد. تكلفة المشاريع لا تتغير.</div>'+tbl([{h:'المصروفات'},{h:'العدد',n:1},{h:'الإجمالي',n:1},{h:'تُخصم من'},{h:'الرصيد الآن',n:1},{h:'الرصيد بعدها',n:1}],R)+'<div class="flt" style="margin-top:8px"><button class="btn p" data-a="cbApply">✔ تطبيق على الكل</button>'+undo+'</div>'+(P.lock?'<div class="hint w">'+P.lock+' حركة أخرى بلا حساب تقع في فترة مقفلة ولن تُمس. افتح الفترة من «المحاسبة» إن أردت توزيعها.</div>':'')+'</div>'}
ACT.cbOpen=function(){S.hlf='خزائن';render();var e=$('cb_card');if(e&&e.scrollIntoView)e.scrollIntoView()};
ACT.cbApply=async function(){if(!isFin())return;var P=cbPlan(),B=Object.keys(P.bk),pick={cu:P.cu.length?v$('cb_cu'):(cbAcc('cu')||{}).id||'',co:P.co.length?v$('cb_co'):(cbAcc('co')||{}).id||''},bk=B.map(function(d,i){return v$('cb_bk'+i)});
 if(pick.cu&&pick.cu!=='__new'&&pick.cu===pick.co){toast('اختر حسابين مختلفين: خزنة الشركة غير عهدة محمد عصام');return}
 var NM={cu:'عهدة محمد عصام',co:'خزنة الشركة'},ln=[];['cu','co'].forEach(function(k){if(P[k].length&&pick[k])ln.push('• '+P[k].length+' حركة ('+fmt(cbTot(P[k]))+') ← '+(pick[k]==='__new'?NM[k]:aname(pick[k])))});
 B.forEach(function(d,i){if(bk[i])ln.push('• '+P.bk[d].length+' حركة ('+fmt(cbTot(P.bk[d]))+') ← '+aname(bk[i]))});if(P.none.length)ln.push('• '+P.none.length+' حركة ('+fmt(cbTot(P.none))+') ← بلا خزنة (لم يخرج نقد)');
 if(!ln.length){toast('لم تختر أي حساب');return}
 if(!confirm('سيُخصم من الأرصدة:\n'+ln.join('\n')+'\n\nتكلفة المشاريع لا تتغير، ويمكن التراجع. متابعة؟'))return;
 for(var k of ['cu','co'])if(pick[k]==='__new'){var na={id:uid(),name:NM[k],kind:'cash',opening:0};if(k==='cu')na.cust=1;if(!await dbSet('accounts',na)){toast('تعذّر إنشاء الحساب');return}S.accounts.push(na);pick[k]=na.id}
 var at=new Date().toISOString(),A=[],old=[];function put(L,id,pm){L.forEach(function(t){old.push(Object.assign({},t));if(id)t.account_id=id;else t.no_acct=1;if(pm&&!t.pay_method){t.pay_method=pm;t.cb_pm=1}t.cb_batch=at;t.updated=at;A.push(t)})}
 if(pick.cu)put(P.cu,pick.cu,'نقدي');if(pick.co)put(P.co,pick.co,'نقدي');B.forEach(function(d,i){if(bk[i])put(P.bk[d],bk[i],'')});put(P.none,'','');
 if(!await dbSetMany('txs',A)){A.forEach(function(t,i){Object.keys(t).forEach(function(q){delete t[q]});Object.assign(t,old[i])});if(window.perfClear)perfClear();render();toast('تعذّر الحفظ كاملًا — تحقق من الاتصال وأعد «تطبيق»');return}
 var m=Object.assign({},cbCfg().bk||{});B.forEach(function(d,i){if(bk[i])m[d]=bk[i]});S.cfg.cashBox={cu:pick.cu,co:pick.co,bk:m};await saveCfg();
 if(window.perfClear)perfClear();render();toast('✔ وُزّعت '+A.length+' حركة على الخزن'+(P.lock?' — و'+P.lock+' في فترة مقفلة لم تُمس':''))};
ACT.cbUndo=async function(){if(!isFin())return;var b=cbLast(),L=S.txs.filter(function(t){return t.cb_batch===b&&!closedBlock(t.date)});if(!b||!L.length){toast('لا يوجد ما يُتراجع عنه');return}
 if(!confirm('إلغاء توزيع '+L.length+' حركة وإرجاعها بلا حساب؟'))return;var old=L.map(function(t){return Object.assign({},t)});L.forEach(function(t){t.account_id='';delete t.no_acct;if(t.cb_pm)t.pay_method='';delete t.cb_pm;delete t.cb_batch;t.updated=new Date().toISOString()});
 if(!await dbSetMany('txs',L)){L.forEach(function(t,i){Object.assign(t,old[i])});toast('تعذّر الحفظ — أعد المحاولة');return}
 delete S.cfg.cashBox;await saveCfg();if(window.perfClear)perfClear();render();toast('تم التراجع عن '+L.length+' حركة')};
