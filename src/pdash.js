/* ===== لوحة المشروع الموحّدة: المالي + المهندس + المدير على شاشة واحدة =====
   كل أرقامها من الدوال المعتمدة نفسها (projTotals/costOf/projIpc/mgProj/pval/expCost) فلا يظهر رقم مختلف عن باقي الشاشات.
   الحساب مرة واحدة لكل نسخة بيانات (dataV) ولكل مشروع، لا في كل رسم. */
var PD_M={v:-1,n:-1,c:{}};
function pdCache(){var v=window.dataV||0,n=S.txs.length;if(PD_M.v!==v||PD_M.n!==n||PD_M.t!==S.txs||PD_M.p!==S.projects){PD_M={v:v,n:n,t:S.txs,p:S.projects,c:{}}}return PD_M.c}
function pdDays(a,b){return Math.round((new Date(b+'T00:00:00Z')-new Date(a+'T00:00:00Z'))/864e5)}
function pdKey(s){return typeof hlNorm==='function'?hlNorm(s):String(s||'').trim()}
function pdParty(t){if(t.party_id)return'c:'+t.party_id;return pdKey(t.supplier||t.person||t.worker||t.name||t.category||'')}
/* فحوص أخطاء الإدخال لمشروع واحد: كل فحص = الخطأ ← لماذا يضر ← الصحيح + أمثلة */
function pdChecks(p,all,ctx){var notes={},o=[],T=today(),start=p.start||'';
 function C(sev,what,why,right,L,amt){if(!L.length)return;o.push({sev:sev,what:what,why:why,right:right,n:L.length,amt:r2(amt||0),ids:L.slice(0,6).map(function(t){return t.id})})}
 var live=all.filter(function(t){return t.status!=='rejected'&&t.status!=='cancelled'});
 /* 1) مكرر: نفس النوع والتاريخ والمبلغ والطرف */
 var seen={},dup=[],dupA=0;live.forEach(function(t){var a=r2(sumTx(t));if(!(a>0)||t.type==='progress')return;var k=[t.type,t.date,a,pdParty(t),pdKey(t.desc||t.no||'')].join('|');(seen[k]=seen[k]||[]).push(t)});
 Object.keys(seen).forEach(function(k){var L=seen[k];if(L.length>1){L.slice(1).forEach(function(t){dup.push(t);dupA+=sumTx(t)})}});
 C(3,'حركات متطابقة (نفس النوع والتاريخ والمبلغ والطرف)','تُحسب التكلفة أو الإيراد مرتين فيظهر ربح أو خسارة غير حقيقية','افتح الحركة: إن كانت مكررة احذفها، وإن كانت حقيقية اكتب رقم المستند في البيان ليفرّق بينهما',dup,dupA);
 /* 2) تاريخ خارج المعقول */
 var fut=live.filter(function(t){return t.date&&t.date>T}),old=start?live.filter(function(t){return t.date&&t.date<start&&pdDays(t.date,start)>60}):[],nod=live.filter(function(t){return!t.date&&sumTx(t)>0});
 C(3,'حركات بتاريخ في المستقبل','تدخل أسبوعًا لم يأتِ فتضيع من كشف الأسبوع الحقيقي وتشوّه التدفق النقدي','صحّح التاريخ (غالبًا خطأ في السنة أو الشهر)',fut,sum(fut,sumTx));
 C(2,'حركات قبل بدء المشروع بأكثر من شهرين','إما أن تاريخ بدء المشروع خطأ أو أن الحركة تخص مشروعًا آخر','صحّح تاريخ بدء المشروع أو انقل الحركة لمشروعها',old,sum(old,sumTx));
 C(2,'حركات بلا تاريخ','لا تظهر في أي أسبوع أو شهر ولا في كشوف المدة','اكتب تاريخ الحركة',nod,sum(nod,sumTx));
 /* 3) مستخلص مقاول: الإجمالي لا يساوي الكمية × الفئة، أو المنصرف سابقًا أكبر من الإجمالي */
 var mis=[],misA=0,neg=[],negA=0;live.forEach(function(t){if(t.type!=='sub')return;var L=(t.lines||[]).filter(function(l){return num(l.qty)&&num(l.price)});if(L.length&&L.length===(t.lines||[]).length){var s=sum(L,function(l){return(num(l.qty)-num(l.qty_prev))*num(l.price)}),g=num(t.gross)-num(t.prior_paid),s2=sum(L,function(l){return num(l.qty)*num(l.price)});if(Math.abs(s-g)>1&&Math.abs(s2-num(t.gross))>1){mis.push(t);misA+=Math.abs(s-g)}}if(num(t.prior_paid)>num(t.gross)+0.5){neg.push(t);negA+=num(t.prior_paid)-num(t.gross)}});
 C(2,'مستخلص مقاول: الإجمالي لا يساوي الكمية × الفئة','الفرق إما خطأ حسابي في الكشف أو كتابة يدوية للإجمالي، فيُدفع للمقاول غير المستحق','راجع الكميات والفئات على الكشف الورقي وصحّح السطر',mis,misA);
 C(3,'مستخلص مقاول: «ما سبق صرفه» أكبر من الإجمالي','تكلفة سالبة تُنقص تكلفة المشروع، وغالبًا معناها دفع زائد للمقاول','راجع الكشف: إما أن الإجمالي ناقص أو أن المنصرف سابقًا مكتوب خطأ',neg,negA);
 /* 4) كشف أجور: الإجمالي لا يساوي مجموع العمال */
 var lab=live.filter(function(t){if(t.type!=='labor'||!(t.rows||[]).length)return false;var s=sum(t.rows,function(w){return num(w.total)});return s>0&&Math.abs(s-num(t.total))>1});
 C(2,'كشف أجور: الإجمالي لا يساوي مجموع العمال','تُصرف أو تُحمَّل أجور غير التي في الكشف','افتح الكشف وأعد حفظه ليُعاد الحساب، أو صحّح سطر العامل',lab,sum(lab,function(t){return Math.abs(sum(t.rows,function(w){return num(w.total)})-num(t.total))}));
 /* 5) مصروف كبير بلا بيان */
 var big=live.filter(function(t){return(t.type==='expense'||t.type==='purchase')&&sumTx(t)>=10000&&!String(t.desc||'').trim()&&!(t.lines||[]).some(function(l){return String(l.item||l.name||'').trim()})&&!String(t.supplier||'').trim()});
 C(2,'مصروف 10,000 فأكثر بلا بيان ولا مورد','لا يمكن مراجعته لاحقًا ولا معرفة ما اشتُري، وهو أسهل باب لصرف غير حقيقي','اكتب البيان والمورد ورقم الفاتورة، أو اطلب المستند من الموقع',big,sum(big,sumTx));
 /* 6) فاتورة مورد مكررة الرقم */
 var inv={},invD=[];live.forEach(function(t){if(t.type!=='purchase')return;var n=String(t.inv_no||t.no||t.ref||'').trim();if(!n||!t.supplier)return;var k=pdKey(t.supplier)+'|'+n;if(inv[k])invD.push(t);else inv[k]=t});
 C(3,'نفس رقم الفاتورة لنفس المورد مرتين','الفاتورة الواحدة تُدفع وتُحمَّل مرتين','تأكد من الفاتورة الأصلية واحذف التكرار',invD,sum(invD,sumTx));
 /* 7) مدفوع لمقاول أكثر من أعماله المعتمدة في المشروع (بدون السلف) */
 var over=[],overA=0;Object.keys(ctx.con).forEach(function(cid){var c=ctx.con[cid];if(c.paid>c.work+1&&c.work>=0){var x=c.txs.filter(function(t){return t.type==='payment'||t.type==='sub'}).slice(-1)[0];if(x){notes[x.id]=cname(cid)+': مدفوع '+fmt(c.paid)+' مقابل أعمال '+fmt(c.work);over.push(x);overA+=c.paid-c.work}}});
 C(3,'مدفوع لمقاول أكثر من أعماله المعتمدة في هذا المشروع','المبلغ الزائد ذمة على المقاول؛ إن لم يُسجَّل سلفة يضيع أو يُدفع مرة أخرى','سجّل الزيادة سلفة تُخصم من مستخلصه القادم، أو راجع مستخلصًا ناقصًا لم يُسجَّل',over,overA);
 /* 8) حركات معلّقة لا تدخل التكلفة */
 var pend=all.filter(function(t){return t.status==='pending'&&costOf(t)>0});
 C(1,'حركات معلّقة (ناقصة بيانات) لم تدخل التكلفة','التكلفة الظاهرة أقل من الحقيقة حتى تُعتمد','أكمل الناقص واعتمدها من «المراجعة والاعتماد»',pend,sum(pend,costOf));
 /* 9) تكلفة غير مربوطة ببند والمقايسة موجودة */
 if((p.boq||[]).length&&ctx.unlinked>0.5)o.push({sev:1,what:'تكلفة غير مربوطة ببنود المقايسة',why:'لا تظهر في تحليل البنود فيبدو البند رابحًا وهو ليس كذلك',right:'اربطها من «ربط المقايسة» دفعة واحدة',n:ctx.unlinkedN,amt:r2(ctx.unlinked),ids:[],go:'boqlink'});
 /* 10) مصروف محمّل تكلفة وطبيعته ليست تكلفة (سلفة/يخصم من مقاول/تأمين مسترد) */
 var nc=live.filter(function(t){return t.type==='expense'&&costOf(t)>0&&ctx.natOf[t.id]&&EC_NAT[ctx.natOf[t.id]]&&EC_NAT[ctx.natOf[t.id]].a==='none'});
 C(2,'مصروف محمّل على المشروع وهو ليس تكلفة (سلفة/على حساب مقاول/تأمين مسترد)','يرفع التكلفة ويخفي ذمة يجب استردادها','غيّر طبيعته من «تصنيف المصروفات» لتُسجَّل ذمة لا تكلفة',nc,sum(nc,costOf));
 /* 11) تحصيل أكبر من المستخلصات الصافية */
 if(ctx.I.net>0&&ctx.I.coll>ctx.I.net+1)o.push({sev:2,what:'المحصَّل أكبر من صافي مستخلصات العميل',why:'إيراد مسجل مرتين أو مستخلص لم يُسجَّل، فيبدو المشروع رابحًا أكثر من الحقيقة',right:'سجّل المستخلص الناقص أو احذف التحصيل المكرر',n:1,amt:r2(ctx.I.coll-ctx.I.net),ids:[],go:'ipcflow'});
 o.notes=notes;o.sort(function(a,b){return b.sev-a.sev||b.amt-a.amt});return o}
function pdCalc(pid){var C=pdCache();if(C[pid])return C[pid];var p=proj(pid);if(!p)return null;var all=S.txs.filter(function(t){return t.project_id===pid});
 var T=projTotals(pid),M=typeof mgProj==='function'?mgProj(p):{},I=typeof projIpc==='function'?projIpc(pid):{gross:0,net:0,coll:0,due:0,retHeld:0,adv:0,n:0,advColl:0},V=pval(p),bAss=!(p.exp_manual||num(p.expected_cost)>0)&&!sum(p.boq||[],boqBudget),B=bAss?0:(M.B||expCost(p));
 var natOf={},cash=0,noAcc=0,noAccN=0,pend=0,pendN=0,nat={},con={},lastAct='',lastProg='',lastIpc='',unl=0,unlN=0,hasBoq=(p.boq||[]).length>0;
 all.forEach(function(t){if(t.status==='rejected'||t.status==='cancelled')return;var ok=apr(t);
  if(!ok){var c0=costOf(t);if(c0>0){pend+=c0;pendN++}return}
  if(t.date&&t.date>lastAct&&t.date<=today())lastAct=t.date;
  if(t.type==='progress'&&t.date>lastProg)lastProg=t.date;if((t.type==='ipc'||(t.type==='revenue'&&/مستخلص/.test(t.kind||'')))&&t.date>lastIpc)lastIpc=t.date;
  var mv=cashMoves(t);mv.forEach(function(m){if(m.amt<0)cash-=m.amt});
  /* مدفوع مسجّل بلا خزينة/بنك: خرج فعلًا فلا يُعرض التزامًا، ويُنبَّه عليه وحده */
  if(!t.account_id&&t.type!=='transfer'&&t.type!=='revenue'){var z=0;cashMoves(Object.assign({},t,{account_id:'__none'})).forEach(function(m){if(m.acc==='__none'&&m.amt<0)z-=m.amt});if(z>0){noAcc+=z;noAccN++}}
  var c=costOf(t);
  if(t.type==='expense'&&c>0&&typeof ecOf==='function'){var e=ecOf(t);if(e){natOf[t.id]=e.nat;var nk=(!e.man&&e.guess&&e.guess.conf==='low')?'unk':e.nat;nat[nk]=(nat[nk]||0)+c}}
  if(t.type==='sub'||(t.type==='payment'&&t.kind==='contractor')){var k=t.party_id||'?',o=con[k]=con[k]||{work:0,paid:0,txs:[]};if(t.type==='sub'){o.work+=c;o.paid+=num(t.paid)}else o.paid+=num(t.amount);o.txs.push(t)}
  if(hasBoq&&c>0){if(t.type==='sub'||t.type==='purchase')(t.lines||[]).forEach(function(l){if(!l.boq_id){unlN++}});else if(t.type==='expense'&&!t.boq_id)unlN++;else if(t.type==='labor'&&!t.boq_id&&!(t.rows||[]).some(function(w){return w.boq_id}))unlN++}});
 if(hasBoq)unl=Math.max(0,T.cost-(typeof itemizedCost==='function'?itemizedCost(pid):0));
 var st=p.start||'',en=initialDate(p)||'',td=today(),tp=null,dur=0,left=null;if(st&&en){dur=pdDays(st,en);tp=dur>0?Math.max(0,Math.min(100,pdDays(st,td)/dur*100)):null;left=pdDays(td,en)}
 var prog=M.prog==null?null:M.prog,fin=V>0&&I.gross>0?I.gross/V*100:null,cp=B>0?T.cost/B*100:null;
 /* توقع التكلفة من الإنجاز لا يُعتد به قبل 10% (قسمة على رقم صغير تعطي أرقامًا خيالية) */
 var eac=prog!=null&&prog>=10&&M.eac||null,fc=null;/* توقع البنود يحتاج تكلفة مقدرة لها، وإلا ساوى المصروف حتى اليوم وأظهر ربحًا وهميًا */if(typeof pcProj==='function'&&hasBoq&&sum(p.boq,boqBudget)>0){try{var P=pcProj(pid);fc=P.fc;if(fc<=T.cost*1.01&&!(prog>=90))fc=null}catch(e){}}var EAC=eac||fc||null;
 var unk=num(nat.unk),gift=num(nat.gift),site=num(nat.site),adm=num(nat.admin)+num(nat.pay),ind=gift+site+adm;
 var r={p:p,T:T,M:M,I:I,V:V,B:B,bAss:bAss,unk:r2(unk),cost:T.cost,pend:r2(pend),pendN:pendN,cash:r2(cash+noAcc),noAcc:r2(noAcc),noAccN:noAccN,liab:r2(Math.max(0,T.cost-cash-noAcc)),con:con,nat:nat,gift:gift,site:site,ind:ind,
  billed:r2(I.gross),coll:r2(I.coll+num(I.advColl)),due:r2(Math.max(0,I.due)),noCert:r2(Math.max(0,-I.due)),toBill:r2(Math.max(0,V-I.gross)),retHeld:r2(I.retHeld),
  prog:prog,fin:fin,cp:cp,tp:tp,dur:dur,left:left,start:st,end:en,lastAct:lastAct,lastProg:lastProg,lastIpc:lastIpc,unlinked:r2(unl),unlinkedN:unlN,
  EAC:EAC,profitBook:r2(I.gross-T.cost),profitCash:r2(I.coll+num(I.advColl)-cash-noAcc),profitFc:(EAC&&V>0)?r2(V-EAC):null};
 r.miss=typeof pdMissing==='function'?pdMissing(p):[];if(!st)r.miss.push('تاريخ البدء');if(!num(p.months))r.miss.push('المدة');
 r.checks=pdChecks(p,all,{con:con,unlinked:r.unlinked,unlinkedN:unlN,I:I,natOf:natOf});r.eyes=pdEyes(r);C[pid]=r;return r}
/* بنود أغلب تكلفتها مربوطة مبدئيًا (boq_general: محمّل السجل يضعها على أول بند في الباب) ← لا يُحكم عليها بالخسارة */
function pdGeneral(pid){var C=pdCache(),k='gen|'+pid;if(C[k])return C[k];var g={},a={},o={};S.txs.forEach(function(t){if(t.project_id!==pid||!apr(t))return;var c=costOf(t),b=t.boq_id||((t.lines||[]).filter(function(l){return l.boq_id})[0]||{}).boq_id;if(!b||!(c>0))return;a[b]=(a[b]||0)+c;if(t.boq_general)g[b]=(g[b]||0)+c});Object.keys(g).forEach(function(b){if(g[b]>=a[b]*0.3)o[b]=g[b]});return C[k]=o}
/* الاستنتاجات التلقائية — ثلاث عيون: كل سطر = ما نراه ← لماذا يهم ← ماذا نفعل */
function pdEyes(r){var F=[],E=[],G=[],p=r.p;function X(L,sev,t){L.push({sev:sev,t:t})}
 /* المالي */
 if(r.cost>0&&!r.billed)X(F,3,'صُرف <b>'+fmt(r.cost)+'</b> ولا يوجد أي مستخلص للعميل مسجّل'+(r.coll>0.5?' رغم تحصيل <b>'+fmt(r.coll)+'</b> ← الربح الدفتري لا يمثّل الحقيقة':' ← المشروع ممول بالكامل من الشركة')+' ← سجّل المستخلصات المقدَّمة (حتى غير المحصّلة) من «دورة مستخلص العميل»');
 if(r.due>0.5)X(F,2,'مستحق على العميل <b>'+fmt(r.due)+'</b> لم يُحصَّل'+(r.lastIpc?' (آخر مستخلص '+r.lastIpc+')':'')+' ← تأخير التحصيل يعني تمويل الموقع من السيولة ← تابع الصرف مع الجهة');
 var gap=r2(r.cash-r.coll);if(gap>0.5&&r.cash>0&&(r.billed||r.coll))X(F,gap>r.cash*0.5?3:2,'دُفع على المشروع <b>'+fmt(r.cash)+'</b> وحُصّل منه <b>'+fmt(r.coll)+'</b> ← الشركة تموّل المشروع بـ <b>'+fmt(gap)+'</b> ← راقب السيولة قبل صرف الخميس');
 if(r.noAcc>0.5)X(F,r.noAcc>r.cost*0.2?2:1,'<b>'+r.noAccN+'</b> حركة مدفوعة بقيمة <b>'+fmt(r.noAcc)+'</b> بلا خزينة أو بنك ← لم تُخصم من أي رصيد فيظهر رصيد الخزائن أعلى من الحقيقي ← حدّد الحساب دفعة واحدة من <a href="#" data-a="go" data-p="health">سلامة النظام</a>');
 if(r.liab>0.5)X(F,1,'التزامات لم تُدفع بعد على المشروع <b>'+fmt(r.liab)+'</b> (تكلفة مسجلة − مدفوع) ← ستُطلب من الخزينة قريبًا ← أدرجها في المتطلبات النقدية');
 if(r.retHeld>0.5)X(F,1,'محتجز لدى العميل (ضمان أعمال) <b>'+fmt(r.retHeld)+'</b> ← يُسترد عند الاستلام ← لا تنسَ طلبه'+(r.end?' بعد '+r.end:''));
 if(r.pend>0.5)X(F,2,'<b>'+r.pendN+'</b> حركة معلّقة بقيمة <b>'+fmt(r.pend)+'</b> خارج التكلفة ← الأرقام أقل من الحقيقة ← اعتمدها من «المراجعة والاعتماد»');
 /* المهندس */
 if(!(p.boq||[]).length)X(E,3,'لا توجد مقايسة ← لا يمكن قياس الإنجاز ولا مقارنة التكلفة بالبنود ← ارفع المقايسة من زر «⬆ مقايسة»');
 else if(r.prog==null||r.prog<=0)X(E,2,'لم تُسجَّل كميات منفذة ← نسبة الإنجاز غير معروفة فلا نعرف التأخير ولا الربح المتوقع ← سجّل الكميات من «الأعمال المنفذة»');
 var un=pdUnrec(r)&&(p.boq||[]).length;if(un&&r.prog>0)X(E,2,'الصرف <b>'+Math.round(r.cp)+'%</b> من الميزانية والإنجاز المسجل <b>'+Math.round(r.prog)+'%</b> فقط ← غالبًا الكميات المنفذة غير مسجلة كاملة، فلا يصح الحكم بالتأخير أو الربح ← سجّل الكميات من «الأعمال المنفذة»');
 if(!un&&r.prog!=null&&r.prog>0&&r.tp!=null){var lag=r.tp-r.prog;if(lag>10)X(E,3,'مضى <b>'+Math.round(r.tp)+'%</b> من المدة والإنجاز <b>'+Math.round(r.prog)+'%</b> ← تأخير تقديري <b>~'+Math.round(lag/100*r.dur)+' يوم</b> ← زد العمالة على البنود المتأخرة أو اطلب مدة إضافية');else if(lag<-5)X(E,0,'الإنجاز <b>'+Math.round(r.prog)+'%</b> يسبق الزمن <b>'+Math.round(r.tp)+'%</b> ← المشروع متقدم عن الخطة')}
 if(r.left!=null&&r.left<0&&(r.prog==null||r.prog<99))X(E,3,'تجاوز موعد الاستلام الابتدائي ('+r.end+') بـ <b>'+(-r.left)+' يوم</b> ← احتمال غرامة تأخير ← اطلب مد المدة رسميًا أو عجّل التسليم');
 else if(r.left!=null&&r.left>=0&&r.left<=30)X(E,2,'باقي <b>'+r.left+' يوم</b> على الاستلام الابتدائي ('+r.end+') ← جهّز قائمة الملاحظات والتسليم');
 if(!un&&r.prog!=null&&r.prog>0&&r.cp!=null&&r.cp-r.prog>10)X(E,3,'استُهلك <b>'+Math.round(r.cp)+'%</b> من الميزانية مقابل إنجاز <b>'+Math.round(r.prog)+'%</b> ← الصرف يسبق التنفيذ ← راجع البنود الأعلى صرفًا في «ضبط التكلفة»');
 if(r.lastProg){var d=pdDays(r.lastProg,today());if(d>=14&&(r.prog||0)<99)X(E,1,'آخر تسجيل للأعمال المنفذة منذ <b>'+d+' يوم</b> ← الإنجاز الظاهر قديم ← حدّث الكميات')}
 var over=(p.boq||[]).filter(function(b){var s=itemState(p.id,b.id);return s&&s.bud>0&&s.u.total>s.bud*1.05&&!pdGeneral(p.id)[b.id]});if(over.length)X(E,2,'<b>'+over.length+'</b> بند تجاوز تكلفته المقدرة (منها «'+h(String(over[0].name).slice(0,40))+'») ← خسارة على البند أو مصروف مربوط خطأ ← راجعها في «ضبط التكلفة»');
 /* المدير */
 if(r.profitFc!=null){var m=r.V>0?r.profitFc/r.V*100:0;X(G,r.profitFc<0?3:m<10?2:0,'الربح المتوقع عند الانتهاء <b class="'+(r.profitFc<0?'bad':'good')+'">'+fmt(r.profitFc)+'</b> ('+Math.round(m)+'% من العقد) ← '+(r.profitFc<0?'المشروع يتجه لخسارة: أوقف أي صرف غير ضروري وراجع أوامر التغيير':m<10?'الهامش ضعيف: راقب البنود الكبيرة':'في الحدود المعقولة'))}
 else if(r.V>0&&r.cost>0)X(G,1,'التكلفة حتى الآن <b>'+fmt(r.cost)+'</b> = <b>'+Math.round(r.cost/r.V*100)+'%</b> من قيمة العقد ← بدون كميات منفذة لا يمكن توقع الربح النهائي ← سجّل الإنجاز');
 else if(!r.V&&r.cost>0)X(G,3,'تكلفة <b>'+fmt(r.cost)+'</b> ولا توجد قيمة عقد ← لا نعرف هل المشروع رابح ← اكتب قيمة العقد من «تعديل بيانات المشروع»');
 if(r.cost>0){var LM=typeof gdCfg==='function'?gdCfg():{ind:10,gift:2},sh=r.ind/r.cost*100;if(r.gift>0)X(G,r.gift/r.cost*100>LM.gift?2:1,'إكراميات ومدفوعات لجهات <b>'+fmt(r.gift)+'</b> ('+(Math.round(r.gift/r.cost*1000)/10)+'% من التكلفة) ← نفقة بلا مقابل في الأعمال ← حدّد لها سقفًا شهريًا واطلب اعتمادها');
  if(sh>LM.ind)X(G,2,'المصروفات غير المباشرة <b>'+Math.round(sh)+'%</b> من تكلفة المشروع ← أعلى من الحد الذي حددته ('+LM.ind+'%) ← راجع تشغيل الموقع والمواصلات والضيافة')}
 if(r.unk>0.5&&r.cost>0)X(G,r.unk/r.cost>0.05?2:1,'مصروفات غير مصنفة <b>'+fmt(r.unk)+'</b> ('+Math.round(r.unk/r.cost*100)+'% من التكلفة) ← لا نعرف هل هي خامات للبند أم تشغيل موقع أم إكراميات ← صنّفها من «تصنيف المصروفات» لتظهر النسب الحقيقية');
 var cs=Object.keys(r.con).map(function(k){return{k:k,w:r.con[k].work}}).sort(function(a,b){return b.w-a.w});if(cs.length>=3&&cs[0].k!=='?'&&r.cost>0&&cs[0].w/r.cost>0.35)X(G,1,'المقاول «'+h(cname(cs[0].k))+'» وحده <b>'+Math.round(cs[0].w/r.cost*100)+'%</b> من تكلفة المشروع ← اعتماد كبير على مقاول واحد ← راجع فئاته مع «أسعار التكلفة»');
 var bad=r.checks.filter(function(c){return c.sev>=3});if(bad.length)X(G,3,'<b>'+bad.length+'</b> نوع من أخطاء الإدخال الخطيرة بقيمة <b>'+fmt(sum(bad,function(c){return c.amt}))+'</b> ← قد يُدفع مبلغ مرتين أو يضيع ← راجع قسم «أخطاء الإدخال» أسفل الشاشة');
 if(r.miss.length)X(G,2,'بيانات ناقصة: '+r.miss.map(h).join('، ')+' ← بدونها لا تكتمل الحسابات أعلاه ← أكملها من «تعديل بيانات المشروع»');
 function so(L){return L.sort(function(a,b){return b.sev-a.sev})}return{F:so(F),E:so(E),G:so(G)}}
/* ===== العرض ===== */
function pdBar(lbl,v,col,note){var w=v==null?0:Math.max(0,Math.min(100,v));return'<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;font-size:13px"><span>'+lbl+'</span><b>'+(v==null?'—':Math.round(v)+'%')+'</b></div><div style="background:#0001;border-radius:6px;height:12px;overflow:hidden"><div style="width:'+w+'%;height:12px;background:'+col+'"></div></div>'+(note?'<div class="fnt" style="font-size:12px">'+note+'</div>':'')+'</div>'}
function pdEye(t,ic,L){var c={3:'b',2:'w',1:'',0:'g'};function one(x){return'<div class="hint '+c[x.sev]+'" style="margin:6px 0;font-size:13px;line-height:1.7">'+x.t+'</div>'}return'<div class="card" style="flex:1 1 280px;min-width:0"><h3 style="margin-top:0">'+ic+' '+t+'</h3>'+(L.length?L.slice(0,3).map(one).join('')+(L.length>3?'<details><summary style="cursor:pointer;font-size:13px">باقي الملاحظات ('+(L.length-3)+')</summary>'+L.slice(3).map(one).join('')+'</details>':''):'<div class="hint g">لا ملاحظات</div>')+'</div>'}
(function(){var st=document.createElement('style');st.textContent='@media(max-width:600px){.pdk .grid.g4{grid-template-columns:1fr 1fr!important;gap:8px}.pdk .grid.g4>*{padding:10px;min-width:0;overflow-wrap:anywhere}}';document.head.appendChild(st)})();
function pdHtml(pid){var r=pdCalc(pid);if(!r)return'';var p=r.p,fin=isFin();
 var kp='<div class="grid g4" style="margin-bottom:12px">'+
  kpi('قيمة العقد',fmt(r.V),(p.variations||[]).length?'تشمل أوامر تغيير':r.V?'':'غير مسجلة',r.V?'':'warn')+
  kpi('التكلفة الفعلية',fmt(r.cost),r.B?Math.round(r.cp)+'% من الميزانية '+fmt(r.B):'الميزانية غير محددة',r.B&&r.cost>r.B?'bad':'')+
  (fin?kpi('مستخلصات العميل',fmt(r.billed),r.V?'باقي للفوترة '+fmt(r.toBill):'')+kpi('المحصَّل',fmt(r.coll),r.noCert>0.5?'منه '+fmt(r.noCert)+' بلا مستخلص مسجل':'مستحق على العميل '+fmt(r.due),r.due>0.5||r.noCert>0.5?'warn':'')+
  kpi('الربح الدفتري (مستخلصات − تكلفة)',r.noCert>0.5||(!r.billed&&r.cost>0)?'—':fmt(r.profitBook),!r.billed&&r.noCert<=0.5&&r.cost>0?'يحتاج مستخلصات العميل':r.noCert>0.5?'ناقص: سجّل مستخلصات '+fmt(r.noCert):'',r.noCert>0.5||(!r.billed&&r.cost>0)?'':r.profitBook<0?'bad':'good')+kpi('الموقف النقدي (محصّل − مدفوع)',fmt(r.profitCash),'مدفوع '+fmt(r.cash),r.profitCash<0?'bad':'good')+
  kpi('الربح المتوقع عند الانتهاء',r.profitFc==null?'—':fmt(r.profitFc),r.EAC?'تكلفة متوقعة '+fmt(r.EAC):'يحتاج كميات منفذة',r.profitFc==null?'':r.profitFc<0?'bad':'good'):'')+
  kpi('الاستلام الابتدائي',r.end||'—',r.left==null?'حدّد البدء والمدة':r.left<0?'متأخر '+(-r.left)+' يوم':'باقي '+r.left+' يوم',r.left!=null&&r.left<0?'bad':'')+'</div>';
 var bars='<div class="card"><h3 style="margin-top:0">أين نحن؟ (كل الأشرطة على نفس المقياس)</h3>'+
  pdBar('⏱ الزمن المنقضي',r.tp,'#7f8c8d',r.start?r.start+' ← '+(r.end||'؟'):'حدّد تاريخ البدء والمدة')+
  pdBar('🏗 الإنجاز المادي (كميات منفذة)',r.prog,'#1e8449',r.prog==null?'لا كميات منفذة مسجلة':r.lastProg?'آخر تسجيل '+r.lastProg:'')+
  (fin?pdBar('🧾 الإنجاز المالي (مستخلصات ÷ العقد)',r.fin,'#2471a3',r.fin==null?'لا مستخلصات':'')+'':'')+
  pdBar('💸 استهلاك الميزانية',r.cp,r.cp!=null&&r.prog!=null&&r.cp-r.prog>10?'#c0392b':'#d68910',r.B?'':'الميزانية غير محددة — اكتبها من «أكمل أساسيات المشروع»')+
  '<div class="fnt" style="font-size:12px;margin-top:6px">القراءة: إن كان شريط الصرف أطول من الإنجاز فالمشروع يصرف أسرع مما ينفّذ، وإن كان الزمن أطول من الإنجاز فهو متأخر.</div></div>';
 var eyes='<div style="display:flex;gap:12px;flex-wrap:wrap;margin:12px 0">'+(fin?pdEye('عين المالي','💰',r.eyes.F):'')+pdEye('عين المهندس','🏗️',r.eyes.E)+(fin?pdEye('عين المدير','🎯',r.eyes.G):'')+'</div>';
 var chk=r.checks.length?'<div class="card"><h3 style="margin-top:0">🔎 أخطاء الإدخال المكتشفة ('+r.checks.length+')</h3>'+r.checks.map(function(c){var sv={3:'b',2:'w',1:''}[c.sev];
   var ex=c.ids.map(function(id){var t=S.txs.filter(function(x){return x.id===id})[0];if(!t)return'';return'<a class="btn sm" data-a="txEdit" data-p="'+h(id)+'" title="فتح الحركة">'+h(t.date||'بلا تاريخ')+' · '+fmt(sumTx(t))+(r.checks.notes[id]?' · '+h(r.checks.notes[id]):' · '+h(String(describe(t)).slice(0,40)))+'</a>'}).join(' ');
   return'<div class="hint '+sv+'" style="margin:8px 0;line-height:1.8"><b>'+h(c.what)+'</b> — '+c.n+' حالة'+(c.amt?' بقيمة '+fmt(c.amt):'')+'<div style="font-size:13px">الخطأ: '+h(c.what)+' ← لماذا: '+h(c.why)+' ← الصحيح: '+h(c.right)+'</div>'+(ex?'<div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:4px">'+ex+'</div>':'')+(c.go?'<div style="margin-top:4px"><a class="btn sm" data-a="go" data-p="'+c.go+'">فتح الشاشة</a></div>':'')+'</div>'}).join('')+'</div>':'<div class="hint g">🔎 لا أخطاء إدخال مكتشفة في حركات هذا المشروع.</div>';
 var mix='';if(fin&&r.cost>0){var T=r.T,L=[['مقاولو باطن',T.sub],['خامات ومشتريات',T.purchase],['عمالة',T.labor],['مصروفات',T.expense]].filter(function(x){return x[1]>0.5});
  mix='<div class="card"><h3 style="margin-top:0">تكوين التكلفة</h3>'+L.map(function(x){return pdBar(x[0]+' — '+fmt(x[1]),x[1]/r.cost*100,'#5d6d7e')}).join('')+'</div>'}
 var can=fin||S.role==='supervisor',act='<div class="flt noprint" style="margin-bottom:10px;flex-wrap:wrap">'+(can?'<button class="btn" data-a="projEdit" data-p="'+p.id+'">✎ بيانات المشروع'+(r.miss.length?' <span class="tag w">ناقص '+r.miss.length+'</span>':'')+'</button><button class="btn" data-a="projBoq" data-p="'+p.id+'">⬆ المقايسة</button>':'')+'<button class="btn" data-a="go" data-p="progress">🏗 تسجيل كميات منفذة</button><button class="btn" data-a="go" data-p="quick">⚡ تسجيل سريع</button>'+(fin?'<button class="btn" data-a="go" data-p="ipcflow">🧾 مستخلص العميل</button><button class="btn" data-a="pdFull" data-p="'+p.id+'">📚 كل حركات المشروع</button>':'')+'<button class="btn" data-a="go" data-p="plan">📅 الجدول الزمني</button></div>';
 var bonds=fin&&(r.V||num(p.advance))?'<div class="hint" style="margin-top:10px;font-size:13px">التأمين الابتدائي '+fmt(bondInit(p))+' · التأمين النهائي '+fmt(bondFinal(p))+' · الدفعة المقدمة '+fmt(num(p.advance))+' · محتجز لدى العميل '+fmt(r.retHeld)+'</div>':'';
 return act+kp+bars+eyes+chk+mix+bonds}
ACT.pdFull=function(id){S.pf=S.pf||{};S.pf.pid=id;S.pf.who='';go('pfull')};
/* ===== التبويب الجديد داخل المشروع (يفتح افتراضيًا) ===== */
(function(){if(typeof projectDetail!=='function')return;var _pd=projectDetail;projectDetail=function(p){if(!p)return _pd(p);if(S.tab!=='dash'){var o0=_pd(p),j=o0.indexOf('<div class="tabs">');if(j<0)return o0;return o0.slice(0,j).replace(/<div class="grid g4" style="margin-bottom:12px">[\s\S]*$/,'')+'<div class="tabs"><a data-a="tab" data-p="dash">🧭 نظرة شاملة</a>'+o0.slice(j+'<div class="tabs">'.length)}
  var o=_pd(Object.assign({},p,{boq:[]}));/* نحسب الهيكل فقط بلا جدول البنود الثقيل */
  var i=o.indexOf('<div class="tabs">');if(i<0)return o+pdHtml(p.id);var tabsEnd=o.indexOf('</div>',i)+6;var tabs=o.slice(i,tabsEnd).replace(/ class="on"/g,'').replace('<div class="tabs">','<div class="tabs"><a class="on" data-a="tab" data-p="dash">🧭 نظرة شاملة</a>');
  var head=o.slice(0,i).replace(/<div class="grid g4" style="margin-bottom:12px">[\s\S]*$/,'');return head+tabs+'<div class="pdk">'+pdHtml(p.id)+'</div>'};
 ACT.openProj=function(id){go('projects',id,'dash')}})();
/* ===== قائمة المشاريع: بطاقة مختصرة لكل مشروع بدل الجدول العريض (الجدول متاح بزر) ===== */
/* «مخزن الشركة» وما شابهه حساب خامات لا مشروع: لا عقد له ولا إنجاز، فلا يُعرض بطاقة مشروع */
function pdIsStore(p){return /^\s*(ال)?مخزن/.test(p.name||'')&&!pval(p)}
/* الكميات المنفذة غير مكتملة التسجيل: نسبة الصرف أكثر من ضعف الإنجاز المسجل ← لا يُحكم بالتأخير من رقم ناقص */
function pdUnrec(r){return r.cp!=null&&r.cp>15&&(r.prog==null||r.prog<r.cp/2)}
/* حالة المشروع بالكلمة لا باللون فقط: الأحمر للخطر الفعلي، والبرتقالي للبيانات الناقصة */
function pdState(r){var fin=isFin(),B=[],W=[],bad=r.checks.filter(function(c){return c.sev>=3}).length,un=pdUnrec(r);
 if(r.left!=null&&r.left<0&&(r.prog==null||r.prog<99))B.push('تجاوز موعد الاستلام بـ '+(-r.left)+' يوم');
 if(fin&&!un&&r.profitFc!=null&&r.profitFc<0)B.push('يتجه لخسارة '+pdN(-r.profitFc));
 if(r.B&&r.cost>r.B)B.push('التكلفة تجاوزت الميزانية بـ '+pdN(r.cost-r.B));
 if(!un&&r.prog!=null&&r.tp!=null&&r.tp-r.prog>10&&(r.prog>0||r.cost>0))B.push('متأخر: مضى '+Math.round(r.tp)+'% من المدة والإنجاز '+Math.round(r.prog)+'%');
 if(un)W.push('الكميات المنفذة غير مسجلة كاملة: الصرف '+Math.round(r.cp)+'% والإنجاز المسجل '+Math.round(r.prog||0)+'%');
 if(bad)W.push(bad+' نوع من أخطاء الإدخال يحتاج مراجعة');
 if(!(r.p.boq||[]).length)W.push('لا توجد مقايسة');if(!r.V)W.push('قيمة العقد غير مسجلة');
 if(fin&&r.noCert>0.5)W.push('محصّل من العميل '+pdN(r.noCert)+' بلا مستخلص مسجل');else if(fin&&r.cost>0&&!r.billed)W.push('لا مستخلصات مسجلة للعميل');
 if(fin&&r.due>0.5)W.push('مستحق على العميل '+pdN(r.due));
 if(!r.cost)W.push('لم يبدأ الصرف');
 return B.length?{k:'b',t:'⛔ يحتاج تدخلًا',L:B.concat(W)}:W.length?{k:'w',t:'⚠ راجع البيانات',L:W}:{k:'g',t:'✔ سليم',L:[]}}
(function(){var st=document.createElement('style');st.textContent=
'.pjg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;--c1:#257de0;--c2:#f47230;--c3:#00b894;--c4:#f2a600}'+
'@media(max-width:1150px){.pjg{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:720px){.pjg{grid-template-columns:minmax(0,1fr);gap:12px}}'+
'@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .pjg{--c1:#338ced;--c2:#e76624;--c3:#00a888;--c4:#d28e05}}:root[data-theme=dark] .pjg{--c1:#338ced;--c2:#e76624;--c3:#00a888;--c4:#d28e05}'+
'.pjc{container-type:inline-size;cursor:pointer;margin:0;padding:18px;min-width:0;display:flex;flex-direction:column;gap:14px;border-top:5px solid var(--good)}.pjc.b{border-top-color:var(--bad)}.pjc.w{border-top-color:var(--warn)}.pjc:hover{box-shadow:0 6px 22px rgba(20,24,33,.14)}'+
'.pjc .hd{display:flex;gap:10px;align-items:flex-start}.pjc .hd input{width:20px;height:20px;margin-top:5px;flex:none}.pjc .nm{font-size:19px;font-weight:800;line-height:1.45;flex:1;min-width:0}'+
'.pjc .st{align-self:flex-start;font-size:15px;font-weight:800;padding:3px 12px;border-radius:99px;background:var(--gs);color:var(--good)}.pjc .st.b{background:var(--bs);color:var(--bad)}.pjc .st.w{background:var(--ws);color:var(--warn)}'+
'.pjc .big{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pjc .big>div{background:var(--s2);border-radius:10px;padding:10px 12px;min-width:0}.pjc .l{font-size:16px;font-weight:700;color:var(--mut)}.pjc .big b{display:block;font-size:23px;font-size:clamp(17px,6.3cqw,27px);font-weight:800;line-height:1.35;color:var(--fg);white-space:nowrap}'+
'.pjc .sg{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}.pjc .sg>div{min-width:0;border-bottom:1px solid var(--bd);padding-bottom:6px}.pjc .sg .l{font-size:15px}.pjc .sg b{font-size:17px;font-size:clamp(15.5px,4.7cqw,19px);font-weight:800;white-space:nowrap}'+
'.pjc .br{display:grid;grid-template-columns:auto 1fr 48px;gap:8px 10px;align-items:center;font-size:16px;font-weight:700}.pjc .br .tk{height:12px;border-radius:6px;background:var(--s2);overflow:hidden}.pjc .br .tk i{display:block;height:100%;border-radius:0 0 0 0}.pjc .br b{text-align:left}'+
'.pjc .mx{display:flex;gap:2px;height:14px;border-radius:4px;overflow:hidden}.pjc .mx i{display:block;min-width:2px}.pjc .mxl{white-space:nowrap;display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;font-size:15px;margin-top:6px}.pjc .mxl i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-inline-end:6px}'+
'.pjc .nt{font-size:15.5px;line-height:1.7;margin-top:auto;padding:8px 12px;border-radius:10px;background:var(--s2);color:var(--fg)}.pjc .nt div+div{margin-top:2px}'+
'.pjs{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:12px;margin:10px 0 16px}.pjs>div{background:var(--surface);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;min-width:0}.pjs .l{font-size:15px;font-weight:700;color:var(--mut)}.pjs b{display:block;font-size:22px;font-weight:800;white-space:nowrap}'+
'@media(max-width:720px){.pjs{grid-template-columns:1fr 1fr;gap:8px}.pjs b{font-size:18px}.pjc{padding:14px}}';document.head.appendChild(st)})();
/* في البطاقات: جنيهات صحيحة بلا كسور (القيمة الكاملة داخل المشروع) */
function pdN(v){return fmt(Math.round(num(v)))}
function pdName(p){return h(String(p.name||'').replace(/[.\s]+$/,''))}
/* أجور العمالة المحمّلة من السجل المجمّع مسجلة كمصروف «أجور عمالة»: تُعرض مع العمالة لا مع المصروفات (المجموع لا يتغير) */
function pdLabX(pid){var C=pdCache(),k='labx|'+pid;if(C[k]!=null)return C[k];var o=0;TX().forEach(function(t){if(t.project_id===pid&&t.type==='expense'&&(t.category==='أجور عمالة'||expKind(t)==='labor'||(!pdIsMat(t)&&ecGroup(t)==='عمالة')))o+=costOf(t)});return C[k]=r2(o)}
/* خامات السجل المجمّع مسجّلة كمصروف: تظهر في نصيب الخامات (الإجمالي لا يتغير) */
function pdIsMat(t){return t.type==='expense'&&t.category!=='أجور عمالة'&&expKind(t)!=='labor'&&(/خامات/.test(t.category||'')||/^(purchase|stock)$/.test(expKind(t)))}
function pdMatX(pid){var C=pdCache(),k='matx|'+pid;if(C[k]!=null)return C[k];var o=0;TX().forEach(function(t){if(t.project_id===pid&&pdIsMat(t))o+=costOf(t)});return C[k]=r2(o)}
function pdCard(p){var r=pdCalc(p.id),fin=isFin(),z=pdState(r),un=pdUnrec(r),T=r.T;
 function s(l,v,c){return'<div><div class="l">'+l+'</div><b class="'+(c||'')+'">'+v+'</b></div>'}
 function b(l,v,col){return'<span>'+l+'</span><span class="tk"><i style="width:'+(v==null?0:Math.max(0,Math.min(100,v)))+'%;background:'+col+'"></i></span><b>'+(v==null?'—':Math.round(v)+'%')+'</b>'}
 var lx=pdLabX(p.id),mx=pdMatX(p.id),M=[['مقاولون',num(T.sub),'--c1'],['خامات',num(T.purchase)+mx,'--c2'],['عمالة',num(T.labor)+lx,'--c3'],['مصروفات',num(T.expense)-lx-mx,'--c4']],tot=sum(M,function(x){return Math.max(0,x[1])});
 var cash=r.coll||r.cash?s('المحصَّل − المدفوع',pdN(r.profitCash),r.profitCash<0?'bad':'good'):s('المحصَّل − المدفوع','—');
 return'<div class="card clk pjc '+z.k+'" data-a="openProj" data-p="'+p.id+'"><div class="hd">'+(fin&&typeof pjCk==='function'?pjCk(p.id):'')+'<span class="nm">'+pdName(p)+'</span></div><span class="st '+z.k+'">'+z.t+'</span>'+
  '<div class="big"><div><span class="l">تكلفة المشروع</span><b>'+pdN(r.cost)+'</b></div><div><span class="l">قيمة العقد</span><b>'+(r.V?pdN(r.V):'—')+'</b></div></div>'+
  '<div class="br">'+b('الزمن',r.tp,'#7f8c8d')+b('الإنجاز',r.prog,'#1e8449')+b('الصرف من الميزانية',r.cp,r.cp>100?'var(--bad)':'#d68910')+'</div>'+
  '<div class="sg">'+(fin?s('مستخلصات العميل',pdN(r.billed))+s('المحصَّل من العميل',pdN(r.coll))+s('المدفوع فعليًا',pdN(r.cash))+cash:'')+
   s('المتبقي من الميزانية',r.B?pdN(r.B-r.cost):'—',r.B&&r.cost>r.B?'bad':'')+(fin?s('الربح المتوقع',r.profitFc==null||un?'يحتاج بيانات':pdN(r.profitFc),r.profitFc==null||un?'mut':r.profitFc<0?'bad':'good'):'')+
   s('الاستلام الابتدائي',r.end||'—')+s('الأيام المتبقية',r.left==null?'—':r.left<0?'متأخر '+(-r.left)+' يوم':r.left+' يوم',r.left!=null&&r.left<0?'bad':'')+'</div>'+
  (tot>0?'<div><div class="l" style="margin-bottom:6px">أين ذهبت التكلفة؟</div><div class="mx">'+M.filter(function(x){return x[1]>0}).map(function(x){return'<i title="'+x[0]+' '+pdN(x[1])+'" style="width:'+(x[1]/tot*100)+'%;background:var('+x[2]+')"></i>'}).join('')+'</div><div class="mxl">'+M.map(function(x){return'<span title="'+pdN(x[1])+'"><i style="background:var('+x[2]+')"></i>'+x[0]+' <b>'+Math.round(Math.max(0,x[1])/tot*100)+'%</b></span>'}).join('')+'</div></div>':'')+
  (z.L.length?'<div class="nt">'+z.L.slice(0,3).map(function(x){return'<div>• '+h(x)+'</div>'}).join('')+'</div>':'')+'</div>'}
/* ملخص الشركة أعلى الصفحة */
function pdSummary(L){var R=L.map(function(p){return pdCalc(p.id)}),fin=isFin(),f=function(k){return sum(R,function(r){return num(r[k])})},n=R.filter(function(r){return pdState(r).k==='b'}).length;function c(l,v,k){return'<div><span class="l">'+l+'</span><b class="'+(k||'')+'">'+v+'</b></div>'}
 return'<div class="pjs">'+c('عدد المشاريع',L.length)+c('إجمالي العقود',pdN(f('V')))+c('إجمالي التكلفة',pdN(f('cost')))+(fin?c('مستخلصات العملاء',pdN(f('billed')))+c('المحصَّل',pdN(f('coll')))+c('المدفوع فعليًا',pdN(f('cash'))):'')+c('تحتاج تدخلًا',n+' من '+L.length,n?'bad':'good')+'</div>'}
(function(){var _v=VIEWS.projects;VIEWS.projects=function(){if(S.vp||S.pjTable)return _v().replace('<div class="pg-h">','<div class="pg-h">'+(S.vp?'':'<a class="btn sm" data-a="pdCards">▦ عرض البطاقات</a> '));var L=S.projects.filter(function(p){return!p.hold}),ST=L.filter(pdIsStore);L=L.filter(function(p){return!pdIsStore(p)});
  var cards=pdSummary(L)+'<div class="pjg">'+L.map(pdCard).join('')+'</div>'+ST.map(function(p){var r=pdCalc(p.id);return'<div class="card clk" style="margin-top:16px;font-size:16px;cursor:pointer" data-a="openProj" data-p="'+p.id+'">📦 <b>'+pdName(p)+'</b> — حساب خامات وليس مشروعًا'+(r.cost>0?' · مسجّل عليه تكلفة <b>'+fmt(r.cost)+'</b>':'')+'</div>'}).join('');
  return pg('المشاريع',(isFin()||S.role==='supervisor'?'<button class="btn p" data-a="projAdd">+ مشروع جديد</button> ':'')+'<a class="btn" data-a="pdTable">☰ عرض الجدول</a>',(typeof pjUnconfBanner==='function'?pjUnconfBanner():'')+(typeof pjDupBanner==='function'?pjDupBanner():'')+(isFin()&&L.length&&typeof pjSelBar==='function'?'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><label class="fnt" style="font-size:13px">'+pjAllCk()+' تحديد الكل</label>'+pjSelBar()+'</div>':'')+(L.length?cards:'<div class="empty">لا توجد مشاريع بعد — اضغط «+ مشروع جديد»</div>')+'<div class="hint" style="margin-top:8px">أحمر = خطر فعلي (تأخير أو تجاوز أو خسارة)، برتقالي = بيانات ناقصة تحتاج استكمالًا، أخضر = سليم. اضغط البطاقة لفتح المشروع.</div>')}})();
ACT.pdTable=function(){S.pjTable=true;render()};ACT.pdCards=function(){S.pjTable=false;render()};
/* ===== تنبيه فوري بعد الحفظ (بلا منع): تكرار أو تاريخ غير معقول ===== */
function pdSaveWarn(o){var W=[];if(!o||!o.type||o.type==='progress')return W;var T=today(),a=r2(sumTx(o));
 if(o.date&&o.date>T)W.push('التاريخ '+o.date+' في المستقبل ← لن تظهر في أسبوعها الصحيح ← صحّح السنة أو الشهر');
 var p=o.project_id?proj(o.project_id):null;if(p&&p.start&&o.date&&o.date<p.start&&pdDays(o.date,p.start)>60)W.push('التاريخ قبل بدء «'+p.name+'» بأكثر من شهرين ← غالبًا مشروع خطأ أو تاريخ خطأ ← راجع المشروع والتاريخ');
 if(a>0){var k=pdParty(o),d=S.txs.filter(function(t){return t.id!==o.id&&t.type===o.type&&t.date===o.date&&t.project_id===o.project_id&&r2(sumTx(t))===a&&pdParty(t)===k&&t.status!=='cancelled'&&t.status!=='rejected'});if(d.length)W.push('توجد حركة مطابقة (نفس التاريخ والمبلغ والطرف) ← قد تُحسب مرتين ← إن كانت مكررة احذف إحداهما')}
 if(o.type==='sub'&&num(o.prior_paid)>num(o.gross)+0.5)W.push('«ما سبق صرفه» أكبر من الإجمالي ← تكلفة سالبة ← راجع أرقام الكشف');
 return W}
(function(){if(typeof saveTx!=='function')return;var _s=saveTx;saveTx=async function(o){var r=await _s.apply(this,arguments);try{if(r!==false){var W=pdSaveWarn(o);if(W.length)toast('⚠️ '+W[0]+(W.length>1?' (+'+(W.length-1)+')':''))}}catch(e){}return r}})();
/* «تحديد الكل» في عرض البطاقات (لا يوجد جدول) */
document.addEventListener('change',function(ev){var t=ev.target;if(!(t.matches&&t.matches('[data-pjall]'))||t.closest('table'))return;var m=$('main');if(!m)return;m.querySelectorAll('[data-pjck]').forEach(function(c){c.checked=t.checked;S.pjSel[c.dataset.pjck]=t.checked});if(typeof pjSelSync==='function')pjSelSync()});
