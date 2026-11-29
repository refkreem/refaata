/* أولويات اليوم: توجيهات تلقائية «ركّز على كذا» تجمع الجدول والتكلفة والتحصيل والتقارير */
function fcSched(p){var worst=null,n=0;(p.plan||[]).forEach(function(ph){var s=plStat(p,ph);if(s&&s.late>=1){n++;if(!worst||s.late>worst.late)worst={late:s.late,name:ph.name,msg:s.msg}}});return worst?{late:worst.late,name:worst.name,msg:worst.msg,n:n}:null}
function fcDaysSince(d){if(!d)return null;return Math.round((new Date(today())-new Date(d))/864e5)}
function fcItems(){var o=[];function A(lv,t,go,p){o.push({lv:lv,t:t,go:go||'',p:p||''})}
 S.projects.filter(function(p){return!p.hold}).forEach(function(p){var nm=h(p.name),sc=fcSched(p);
  if(sc)A(sc.late>=7?'b':'w','<b>'+nm+'</b>: مرحلة «'+h(sc.name)+'» '+h(sc.msg)+' — ركّز على بنودها وعجّل التنفيذ','plan');
  var hasW=(p.boq||[]).length>0&&(p.start&&p.start<=today());
  if(hasW){var last='';S.txs.forEach(function(t){if(t.project_id===p.id&&(t.type==='progress'||t.type==='sub')&&t.date>last&&t.status!=='rejected'&&t.status!=='cancelled')last=t.date});var d=fcDaysSince(last||p.start);if(d!=null&&d>=7)A('w','<b>'+nm+'</b>: لم يُسجَّل إنجاز منذ '+d+' يوم — سجّل الكميات المنفّذة ليظهر التقدم','progress')}
  var rp=srAll().filter(function(r){return r.project_id===p.id}).map(function(r){return r.date||''}).sort().pop();if(hasW&&p.start&&fcDaysSince(p.start)>2){var dr=fcDaysSince(rp||p.start);if(dr>=2)A('w','<b>'+nm+'</b>: لم يصل تقرير الموقع اليومي منذ '+dr+' يوم','sitereps')}
  (p.boq||[]).forEach(function(b){var s=itemState(p.id,b.id),v=num(b.qty)*num(b.price);if(s&&v>0&&s.u.total>v)A('b','<b>'+nm+'</b> › '+h(boqLabel(b))+': التكلفة '+fmt(s.u.total)+' تتجاوز قيمة البند '+fmt(v),'costctl')});
  var I=projIpc(p.id);if(I.due>0.5)A('i','<b>'+nm+'</b>: مستحق تحصيله من العميل '+fmt(I.due)+' (صافي المستخلصات − المحصّل) — تابع التحويل أو سجّل الفرق','revenues');
  if(I.tax>0.5)A('i','<b>'+nm+'</b>: ضرائب مخصومة بالمصدر '+fmt(I.tax)+' — اطلب شهادة الخصم من العميل لتخصمها من ضريبتك','revenues');
  var T=projTotals(p.id),ev=sum(p.boq||[],function(b){var u=itemUse(p.id,b.id);return Math.min(num(b.qty),(u.progQty||u.subQty))*num(b.price)});if(ev>0)A('i','<b>'+nm+'</b>: ربح الإنجاز (قيمة المنفّذ − التكلفة) = <b>'+fmt(ev-T.cost)+'</b>','costctl')});
 var pn=pendingCount();if(pn)A('w',pn+' حركة بانتظار الاعتماد','review');
 var un=S.txs.filter(function(t){return t.project_id&&!t.boq_id&&t.type==='expense'&&t.status!=='rejected'&&t.status!=='cancelled'&&!isVatSettle(t)&&t.category!=='رواتب وأجور'}).length;if(un)A('i',un+' مصروف بلا بند مقايسة — اربطه ببند ليظهر في تكلفة البند','costctl');
 var rk={b:0,w:1,i:2};o.sort(function(a,b){return rk[a.lv]-rk[b.lv]});return o}
function fcBlock(){var L=fcItems();if(!L.length)return'<div class="hint g" style="margin-bottom:12px">✔ لا توجد أولويات عاجلة اليوم.</div>';
 return'<div class="card" style="margin-bottom:12px"><h3 style="margin:0 0 8px">🎯 أولويات اليوم — ركّز على:</h3>'+L.slice(0,8).map(function(x){var c={b:'🔴',w:'🟠',i:'🔵'}[x.lv];return'<div style="padding:6px 0;border-top:1px solid #0001;display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap"><span>'+c+' '+x.t+'</span>'+(x.go?'<button class="btn sm" data-a="go" data-p="'+x.go+'">افتح</button>':'')+'</div>'}).join('')+(L.length>8?'<small>+ '+(L.length-8)+' أخرى</small>':'')+'</div>'}
(function(){var _m=mgProj;mgProj=function(p){var r=_m(p),sc=fcSched(p);r.sc=sc;if(sc&&(r.st==='g'||r.st==='w')){var was=r.st,bad=sc.late>=7;r.st=bad?'b':'w';r.msg=(was==='g'?'':r.msg+' · ')+'متأخر عن الجدول ~'+sc.late+' يوم'}return r};
 var _v=VIEWS.mgr;VIEWS.mgr=function(){var s=_v(),i=s.indexOf('<div class="grid g4"');return i<0?fcBlock()+s:s.slice(0,i)+fcBlock()+s.slice(i)}})();
