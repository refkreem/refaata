/* ===== سلامة النظام: يفحص ترابط كل الحركات (مصروفات، إيرادات، مخازن، بنوك، موردون، مشاريع) ويشرح: الخطأ — لماذا يضر — الصحيح ===== */
MENU.push(['health','🩺','سلامة النظام','fin','التقارير والإعدادات']);
(function(){var h8=HUBS.filter(function(x){return x.id==='h8'})[0];if(h8)h8.v.unshift('health');HUB_SHORT.health='سلامة النظام'})();
function hlNorm(s){return String(s||'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ًٌٍَُِّْ]/g,'').replace(/\s+/g,' ').trim()}
function hlAll(){var o=[],T=today(),tomorrow=new Date(Date.now()+864e5*2).toISOString().slice(0,10);
 function A(sev,area,what,why,right,act,p,lbl){o.push({sev:sev,area:area,what:what,why:why,right:right,act:act||'',p:p||'',lbl:lbl||'فتح'})}
 var live=S.txs.filter(function(t){return t.status!=='cancelled'&&t.status!=='rejected'});
 var pids={};S.projects.forEach(function(p){pids[p.id]=1});
 live.forEach(function(t){var nm=describe(t),amt=sumTx(t);if(t.type==='stock')return;
  if(t.project_id&&!pids[t.project_id])A(3,'ربط','«'+nm+'» مرتبطة بمشروع محذوف','لن تظهر في تقارير أي مشروع ويضيع أثرها على الربح والخسارة','اربطها بالمشروع الصحيح (أو اجعلها مصروفًا عامًا)','txEdit',t.id,'تعديل');
  if(!(amt>0)&&['expense','purchase','revenue','payment','sub','adv'].indexOf(t.type)>=0)A(2,'مبالغ','«'+nm+'» مبلغها صفر أو سالب','حركة بلا قيمة تزيد الزحام ولا تغيّر أي رصيد','احذفها أو اكتب المبلغ الصحيح','txEdit',t.id,'تعديل');
  if(t.date&&t.date>tomorrow)A(2,'تواريخ','«'+nm+'» بتاريخ مستقبلي '+t.date,'تدخل في تقارير فترة لم تحدث بعد وتُربك الأسبوع الجاري','صحّح التاريخ إلى يوم حدوثها الفعلي','txEdit',t.id,'تعديل');
  if(!t.date||!/^\d{4}-\d{2}-\d{2}$/.test(t.date))A(3,'تواريخ','حركة بلا تاريخ صحيح: «'+nm+'»','لا تظهر في أي تقرير فترة أو كشف حساب','اكتب تاريخها','txEdit',t.id,'تعديل');
  if(['expense','purchase','revenue','payment','adv'].indexOf(t.type)>=0&&paidTx(t)>0&&!t.account_id&&t.pay_method!=='آجل'&&!t.payroll_id&&!(t.type==='purchase'&&t.to_stock&&!num(t.paid)))A(2,'خزائن','«'+nm+'» ('+fmt(paidTx(t))+') بلا حساب خزينة/بنك','أرصدة الخزائن والبنوك لا تعكس هذه الحركة فيظهر رصيد أعلى أو أقل من الحقيقة','اختر الحساب الذي خرج منه (أو دخل إليه) المبلغ','txEdit',t.id,'تعديل');
  if(t.type==='expense'&&!t.project_id&&amt>0&&!t.category)A(1,'تصنيف','مصروف عام بلا تصنيف: «'+nm+'»','لن يظهر في تحليل المصروفات العامة حسب البند','اختر التصنيف (إيجار، مرتبات إدارية…)','txEdit',t.id,'تعديل');
  if(t.type==='purchase'&&t.to_stock&&!(t.lines||[]).some(function(l){return l.item&&num(l.qty)>0}))A(2,'مخزن','فاتورة «للمخزن» بلا أصناف بكميات','لن تدخل أي كمية المخزن رغم أنها لا تُحمَّل على مشروع — فتضيع التكلفة من الحسابين','أضف الأصناف والكميات أو اختر المشروع','txEdit',t.id,'تعديل')});
 /* مكررات محتملة */
 var seen={};live.forEach(function(t){if(['expense','purchase','payment','revenue'].indexOf(t.type)<0)return;var k=[t.type,t.date,t.project_id||'',num(sumTx(t)),hlNorm(t.desc||t.supplier||t.party||t.category||'')].join('|');if(!(sumTx(t)>0))return;(seen[k]=seen[k]||[]).push(t)});
 Object.keys(seen).forEach(function(k){var L=seen[k];if(L.length>1)A(2,'مكرر','احتمال تكرار: '+L.length+' حركات متطابقة — «'+describe(L[0])+'» '+fmt(sumTx(L[0]))+' بتاريخ '+L[0].date,'التكرار يضاعف التكلفة أو الإيراد ويقلّل الربح (أو يرفعه) بلا حقيقة','إن كانت مكررة بالخطأ احذف الزائد؛ وإن كانت حقيقية فتجاهل','healthDup',L.slice(1).map(function(x){return x.id}).join(','),'حذف الزائد')});
 /* خزائن */
 S.accounts.forEach(function(a){var b=accStats(a).bal;if(b<-0.5)A(3,'خزائن','رصيد «'+a.name+'» سالب '+fmt(b),'لا يمكن أن يكون في الخزينة أقل من صفر: يعني حركة وارد ناقصة أو مصروف زائد أو رصيد افتتاحي خاطئ','راجع الرصيد الافتتاحي وسجّل التحويل/الإيداع الناقص','go','accounts','الحسابات')});
 /* موردون */
 var sn={};(S.cfg.suppliers||[]).forEach(function(n){var k=hlNorm(n);(sn[k]=sn[k]||[]).push(n)});Object.keys(sn).forEach(function(k){if(sn[k].length>1)A(2,'موردون','مورد مكرر بأسماء متقاربة: '+sn[k].join(' / '),'يتشتت كشف حساب المورد على اسمين فلا يظهر رصيده الحقيقي','ادمجهم في اسم واحد من شاشة «الموردون»','go','suppliers','الموردون')});
 (S.cfg.suppliers||[]).forEach(function(n){var l=supplierLedger(n);if(l.bal<-0.5)A(2,'موردون','المورد «'+n+'» رصيده بالسالب '+fmt(l.bal)+' (دفعنا أكثر من فواتيره)','قد يكون سداد بلا فاتورة مسجّلة أو فاتورة ناقصة، فيُعتبر المورد مديونًا لنا','سجّل الفاتورة الناقصة أو راجع دفعة السداد','go','suppliers','الموردون')});
 /* مشاريع */
 S.projects.forEach(function(p){var T0=projTotals(p.id),v=num(p.value);
  if(T0.cost>0&&!v&&!(p.boq||[]).length)A(2,'مشاريع','«'+p.name+'» عليها تكاليف '+fmt(T0.cost)+' بلا قيمة عقد ولا مقايسة','لا يمكن حساب الربح ولا نسبة الصرف ولا إنذار تجاوز الميزانية','اكتب قيمة العقد أو استورد المقايسة من «بيانات المشاريع»','go','projdata','بيانات المشاريع');
  if(v>0&&T0.cost>v)A(3,'مشاريع','«'+p.name+'» التكلفة '+fmt(T0.cost)+' تجاوزت قيمة العقد '+fmt(v),'المشروع في خسارة فعلية '+fmt(T0.cost-v)+' حتى قبل اكتمال الأعمال','راجع التكاليف المسجلة (مكرر؟ مصروف لمشروع آخر؟) وأوامر التغيير الموافق عليها','go','costctl','التحكم بالتكلفة');
  (p.boq||[]).forEach(function(b){var u=itemUse(p.id,b.id).total,bud=num(b.qty)*num(b.price)*(num(b.cost_pct)||0.8);if(bud>0&&u>bud*1.2&&u>1000)A(2,'مشاريع','بند «'+(b.name||'')+'» في «'+p.name+'» صُرف عليه '+fmt(u)+' والمقدّر '+fmt(bud),'تجاوز 20% عن التقدير يأكل هامش الربح لهذا البند','راجع المصروفات المربوطة بالبند أو عدّل السعر','go','costs','التكاليف')})});
 /* مخزن */
 if(typeof stkCalc==='function'){var C=stkCalc();Object.keys(C).forEach(function(n){var it=C[n];if(it.qty<-1e-9)A(3,'مخزن','الصنف «'+n+'» رصيده سالب '+fmt(it.qty),'صُرف أكثر من الموجود: إما رصيد افتتاحي أو استلام ناقص، وتكلفة الصرف محسوبة بسعر غير مؤكد','سجّل الاستلام/الرصيد الافتتاحي الناقص أو صحّح كمية الصرف','go','stock','المخزن');else if(it.qty>0&&!(it.avg>0))A(1,'مخزن','الصنف «'+n+'» بلا سعر تكلفة','صرفه على مشروع سيُحمّله بتكلفة صفر فيظهر الربح أعلى من الحقيقة','اكتب سعر الوحدة من «＋ استلام / إضافة»','go','stock','المخزن')})}
 /* إيراد/مستخلص */
 S.projects.forEach(function(p){var rv=projTotals(p.id).revenue;if(num(p.value)>0&&rv>num(p.value)*1.001+1)A(2,'إيرادات','تحصيلات «'+p.name+'» '+fmt(rv)+' أكبر من قيمة العقد '+fmt(p.value),'إما أن العقد زادت قيمته بأوامر تغيير لم تُسجَّل أو أن هناك تحصيلًا مكررًا','سجّل أمر التغيير أو راجع التحصيلات','go','revenues','الإيرادات')});
 return o.sort(function(a,b){return b.sev-a.sev})}
function hlCount(){try{return hlAll().filter(function(x){return x.sev>=3}).length}catch(e){return 0}}
VIEWS.health=function(){var L=hlAll(),f=S.hlf||'',cats={};L.forEach(function(x){cats[x.area]=(cats[x.area]||0)+1});var V=f?L.filter(function(x){return x.area===f}):L,SEV={3:['خطأ يؤثر على الأرقام','bad'],2:['يحتاج مراجعة','w'],1:['تحسين']};
 var head=L.length?'<div class="hint '+(L.some(function(x){return x.sev>=3})?'w':'g')+'">وُجد <b>'+L.length+'</b> ملاحظة. لكل ملاحظة ثلاثة أسطر: <b>الخطأ</b> ← <b>لماذا يضر</b> ← <b>الصحيح</b>، وزر يفتح الحركة لتصحيحها فورًا.</div>':'<div class="hint g">✔ لا توجد ملاحظات: الحركات مترابطة والأرصدة منطقية.</div>';
 var fl='<div class="flt noprint"><a class="btn sm'+(f?'':' p')+'" data-a="hlF" data-p="">الكل ('+L.length+')</a>'+Object.keys(cats).map(function(k){return'<a class="btn sm'+(f===k?' p':'')+'" data-a="hlF" data-p="'+h(k)+'">'+h(k)+' ('+cats[k]+')</a>'}).join('')+'</div>';
 var cards=V.slice(0,150).map(function(x){var s=SEV[x.sev];return'<div class="card" style="margin-bottom:8px;border-inline-start:5px solid '+(x.sev>=3?'#c0392b':x.sev===2?'#e0a100':'#2e8b57')+'"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span class="tag '+(s[1]||'')+'">'+s[0]+' — '+h(x.area)+'</span>'+(x.act?'<button class="btn sm p" data-a="'+x.act+'" data-p="'+h(x.p)+'">'+x.lbl+'</button>':'')+'</div><div style="margin-top:6px">❌ <b>الخطأ:</b> '+h(x.what)+'</div><div class="mut" style="margin-top:3px">⚠ <b>لماذا يضر:</b> '+h(x.why)+'</div><div style="margin-top:3px;color:var(--ok,#1e7e4f)">✔ <b>الصحيح:</b> '+h(x.right)+'</div></div>'}).join('');
 return pg('سلامة النظام','',head+fl+cards+(V.length>150?'<div class="hint">يظهر أول 150 — صحّح ثم أعد الفتح.</div>':''))};
ACT.hlF=function(p){S.hlf=p;render()};
ACT.healthDup=async function(ids){var L=ids.split(',');if(!confirm('حذف '+L.length+' حركة مكررة؟'))return;if(await dbDelMany('txs',L)){S.txs=S.txs.filter(function(t){return L.indexOf(t.id)<0});if(window.perfClear)perfClear();toast('تم الحذف');render()}};
ACT.go=ACT.go||function(v){go(v)};
