/* ===== المرحلة 2: عين المهندس داخل «نظرة شاملة» =====
   تقدم الأعمال لكل باب (إنجاز مادي مقابل صرف)، البنود التي تحتاج تدخلًا، مراحل الجدول الزمني، ومتابعة الموقع والجودة. */
function peItems(p){var C=pdCache(),k='pe|'+p.id;if(C[k])return C[k];var G={},order=[],I=[];
 (p.boq||[]).forEach(function(b){var u=itemUse(p.id,b.id),q=effQty(b),val=num(b.qty)*num(b.price),done=Math.min(q,(u.progQty||u.subQty)),ev=done*num(b.price),bud=boqBudget(b),c=u.total;
  var g=b.group||(typeof boqTrade==='function'?boqTrade(b.name):'')||'بدون باب';if(!G[g]){G[g]={g:g,val:0,ev:0,bud:0,cost:0,n:0,noProg:0};order.push(g)}var o=G[g];o.val+=val;o.ev+=ev;o.bud+=bud;o.cost+=c;o.n++;if(c>0&&!(u.progQty||u.subQty))o.noProg++;
  var ph=q>0?done/q*100:null,cp=bud>0?c/bud*100:null,why='',sev=0;
  var gn=pdGeneral(p.id)[b.id];
  if(gn&&bud>0&&c>bud*1.05){sev=1;why='عليه '+fmt(gn)+' مربوطة مبدئيًا بالباب كله لا بهذا البند ← لا تعني خسارة ← وزّعها على بنودها من «ربط المقايسة»'}
  else if(bud>0&&c>bud*1.05){sev=3;why='صُرف '+fmt(c)+' والمقدر '+fmt(bud)+' ← خسارة على البند أو صرف مربوط خطأ'}
  else if(ph!=null&&cp!=null&&cp-ph>15){sev=2;why='الصرف '+Math.round(cp)+'% والإنجاز '+Math.round(ph)+'% ← الصرف يسبق التنفيذ'}
  else if(c>0&&!(u.progQty||u.subQty)){sev=1;why='عليه صرف '+fmt(c)+' بلا كميات منفذة ← سجّل الكميات'}
  else if(ph!=null&&ph>100.5){sev=2;why='المنفذ '+fq(done)+' أكبر من كمية المقايسة ← أمر تغيير أو خطأ قياس'}
  if(sev)I.push({b:b,sev:sev,why:why,ph:ph,cp:cp})});
 var r={groups:order.map(function(g){return G[g]}),items:I.sort(function(a,b){return b.sev-a.sev}).slice(0,8)};C[k]=r;return r}
function peSite(p){var L=(typeof srAll==='function'?srAll():[]).filter(function(r){return r.pid===p.id}),t=today(),d30=impAdd?impAdd(t,-30):'';var last='',n30=0,pend=0,rej=0,men=0,mn=0,delays=0,notes=[];
 L.forEach(function(r){if(r.date>last)last=r.date;if(d30&&r.date>=d30)n30++;if(r.status==='submitted'||r.status==='review')pend++;if(r.status==='rejected')rej++;var m=sum(r.manpower||[],function(x){return num(x.count)});if(m){men+=m;mn++}if(r.delays&&String(r.delays).trim()){delays++;if(notes.length<3)notes.push({d:r.date,t:String(r.delays).slice(0,90)})}});
 return{n:L.length,last:last,n30:n30,pend:pend,rej:rej,men:mn?Math.round(men/mn):0,delays:delays,notes:notes}}
function peHtml(p){var r=pdCalc(p.id),E=peItems(p),S0=peSite(p),out='';
 /* 1) تقدم الأعمال لكل باب */
 if(E.groups.length){out+='<div class="card"><h3 style="margin-top:0">🏗 تقدم الأعمال لكل باب (الإنجاز مقابل الصرف)</h3>'+E.groups.map(function(g){var ph=g.val?g.ev/g.val*100:null,cp=g.bud?g.cost/g.bud*100:null,warn=ph!=null&&cp!=null&&cp-ph>10;
   return'<div style="margin:10px 0;padding-bottom:6px;border-bottom:1px solid #0001"><div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap"><b>'+h(g.g)+'</b><span class="fnt" style="font-size:12px">'+g.n+' بند · قيمة '+fmt(g.val)+(g.noProg?' · <span class="tag w">'+g.noProg+' بند عليه صرف بلا كميات</span>':'')+(warn?' <span class="tag b">الصرف يسبق التنفيذ</span>':'')+'</span></div>'+pdBar('الإنجاز',ph,'#1e8449')+pdBar('الصرف من المقدر',cp,warn?'#c0392b':'#d68910',g.bud?'':'لا تكلفة مقدرة للبنود')+'</div>'}).join('')+'</div>'}
 /* 2) البنود التي تحتاج تدخلًا */
 if(E.items.length)out+='<div class="card"><h3 style="margin-top:0">⚠️ بنود تحتاج تدخلًا ('+E.items.length+')</h3>'+E.items.map(function(x){var c={3:'b',2:'w',1:''}[x.sev];return'<div class="hint '+c+'" style="margin:6px 0;font-size:13px"><b>'+h((x.b.code?x.b.code+' — ':'')+String(x.b.name).slice(0,60))+'</b>: '+x.why+'</div>'}).join('')+'<a class="btn sm" data-a="go" data-p="costctl">فتح ضبط التكلفة</a></div>';
 /* 3) الجدول الزمني */
 var PH=typeof plPhases==='function'?plPhases(p):[];
 if(PH.length)out+='<div class="card"><h3 style="margin-top:0">📅 مراحل الجدول الزمني</h3>'+PH.map(function(ph){var s=plStat(p,ph),c={g:'g',w:'w',b:'b',n:''}[s.st]||'';return'<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;font-size:13px"><b>'+h(ph.name)+'</b><span class="tag '+c+'">'+h(s.msg)+'</span></div>'+pdBar('المخطط حتى اليوم',s.x,'#7f8c8d',(ph.start||'؟')+' ← '+(ph.end||'؟'))+pdBar('الفعلي',s.a,'#1e8449')+'</div>'}).join('')+'<a class="btn sm" data-a="go" data-p="plan">فتح الجدول الزمني</a></div>';
 else out+='<div class="hint" style="margin:10px 0">📅 لا توجد مراحل زمنية للمشروع. <b>الخطأ:</b> متابعة التأخير بالإجمالي فقط ← <b>لماذا:</b> لا نعرف أي مرحلة سبب التأخير ← <b>الصحيح:</b> أضف المراحل واربط بنودها من <a href="#" data-a="go" data-p="plan">الجدول الزمني</a>.</div>';
 /* 4) الموقع والجودة */
 var q='<div class="card"><h3 style="margin-top:0">🦺 متابعة الموقع والجودة</h3>';
 if(!S0.n)q+='<div class="hint w">لا توجد تقارير يومية للموقع. <b>الخطأ:</b> لا سجل للعمالة والمعوقات ← <b>لماذا:</b> لا دليل على أسباب التأخير ولا على الكميات ← <b>الصحيح:</b> يكتب مهندس الموقع «التقرير اليومي».</div>';
 else{var ds=S0.last?pdDays(S0.last,today()):null;q+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px;font-size:13px"><span>آخر تقرير <b>'+(S0.last||'—')+'</b>'+(ds!=null&&ds>3?' <span class="tag w">منذ '+ds+' يوم</span>':'')+'</span><span>تقارير آخر 30 يوم <b>'+S0.n30+'</b></span><span>متوسط العمالة <b>'+S0.men+'</b></span><span>بانتظار المراجعة <b>'+S0.pend+'</b></span><span>مرفوضة <b>'+S0.rej+'</b></span><span>تقارير بها معوقات <b>'+S0.delays+'</b></span></div>'+S0.notes.map(function(n){return'<div class="hint" style="margin-top:6px;font-size:12px">'+n.d+': '+h(n.t)+'</div>'}).join('')}
 q+='<div style="margin-top:6px"><a class="btn sm" data-a="go" data-p="sitereps">التقارير اليومية</a> <a class="btn sm" data-a="go" data-p="drawings">المخططات</a></div></div>';
 return out+q}
/* إضافة القسم بعد البطاقات وقبل الاستنتاجات + استنتاجات المهندس الإضافية */
(function(){var _h=pdHtml;pdHtml=function(pid){var o=_h(pid),p=proj(pid);if(!p)return o;var E0=peItems(p),bd=E0.items.filter(function(x){return x.sev>=2}).length,sec='<details'+(bd?' open':'')+' class="noprint" style="margin:12px 0"><summary style="cursor:pointer;font-weight:700">🏗️ تفاصيل عين المهندس'+(bd?' — '+bd+' بند يحتاج تدخلًا':'')+'</summary>'+peHtml(p)+'</details>';return o+sec}})();
(function(){var _e=pdEyes;pdEyes=function(r){var o=_e(r),p=r.p;try{var S0=peSite(p),E=peItems(p);
  if(S0.n&&S0.last&&pdDays(S0.last,today())>7&&r.lastAct&&pdDays(r.lastAct,today())<=7)o.E.push({sev:2,t:'يوجد صرف حديث ولا تقرير يومي منذ <b>'+pdDays(S0.last,today())+' يوم</b> ← لا نعرف ما نُفّذ مقابل الصرف ← اطلب التقرير اليومي'});
  if(S0.rej)o.E.push({sev:1,t:'<b>'+S0.rej+'</b> تقرير يومي مرفوض لم يُعَد ← سجل الموقع ناقص ← تابع تعديلها'});
  var np=E.groups.reduce(function(a,g){return a+g.noProg},0);if(np)o.E.push({sev:1,t:'<b>'+np+'</b> بند عليه صرف بلا كميات منفذة ← الإنجاز الظاهر أقل من الحقيقة أو الصرف على بند خطأ ← سجّل الكميات'});
  o.E.sort(function(a,b){return b.sev-a.sev})}catch(e){}return o}})();
