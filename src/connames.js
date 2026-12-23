/* ===== أسماء المقاولين: الاسم للاسم، والبند في خانة البند =====
   السبب القديم: محمّل السجل/العهدة كان يأخذ بيان العمل اسمًا للمقاول إذا كانت خانة الاسم فارغة، وكشف الأسبوع كان يعرض نص البند تحت الاسم.
   هذه الشاشة تكشف الأسماء المشكوك فيها وتقترح فقط؛ لا يتغير اسم ولا تنتقل حركة إلا بضغطك، ويمكن التراجع. */
var CN_WORK=/^(و?توريد|و?تركيب|نقل|اعمال|عماله|تكسير|صب|تشطيب|تشطيبات|شراء|مصنعيه|مصنعيات|مستخلص|دفعه|بند|ازاله|فك|هدم|تنفيذ|عزل|لزوم|حساب|تحت|جزء|باقي|تشوين|تحميل|اجره|ايجار)$/;
function cnmW(s){return nrm(s).split(' ').filter(Boolean)}
/* هل النص بيان عمل وليس اسم جهة؟ (يبدأ بفعل/بيان عمل، أو رقم فقط، أو يطابق نص بند مقايسة) */
function cnmIsWork(s){var w=cnmW(s);if(!w.length)return true;if(/^[\d٠-٩\s.,]+$/.test(nrm(s)))return true;if(CN_WORK.test(w[0]))return true;return!!cnmBoq()[boqNorm(s)]}
function cnmBoq(){var k=(window.dataV||0)+'|'+S.projects.length+'|'+sum(S.projects,function(p){return(p.boq||[]).length});if(cnmBoq.k===k&&cnmBoq.p===S.projects)return cnmBoq.m;var m={};S.projects.forEach(function(p){(p.boq||[]).forEach(function(b){var n=boqNorm(b.name);if(n.length>3)m[n]=1})});cnmBoq.k=k;cnmBoq.p=S.projects;cnmBoq.m=m;return m}
/* يفصل الاسم عن بيان العمل الملحق به. لا يقص كلمة تخصص مفردة («محمد دهانات» قد يكون اسم الشهرة) */
function cnmSplit(s){var t=String(s||'').replace(/ـ/g,'').replace(/\s+/g,' ').trim(),name=t,work='';
 var parts=t.split(/\s+[-–—|]\s*|[-–—|]\s+/);if(parts.length>1){var tail=parts.slice(1).join(' - ');if(cnmIsWork(tail)||boqTrade(tail)){name=parts[0].trim();work=tail}}
 var m=/^(.+?)\s*[(\[]([^)\]]+)[)\]]\s*$/.exec(name);if(m&&(cnmIsWork(m[2])||boqTrade(m[2]))){name=m[1].trim();work=[m[2],work].filter(Boolean).join(' - ')}
 var w=name.split(' ');for(var i=1;i<w.length;i++){var x=nrm(w[i]),two=x+' '+nrm(w[i+1]||'');if(CN_WORK.test(x)||/^(من ح|من حساب|تحت الحساب)$/.test(two)||(x==='عن'&&i<w.length-1)){work=[w.slice(i).join(' '),work].filter(Boolean).join(' - ');name=w.slice(0,i).join(' ');break}}
 return{name:name.trim(),work:work.trim()}}
/* اسم جهة نظيف لمقاول/مورد جديد من نص حر؛ '' = النص بيان عمل وليس اسمًا */
function cnmClean(s){if(cnmIsWork(s))return'';var x=cnmSplit(s).name;return cnmIsWork(x)?'':x}
/* الاسم القديم يبقى مرادفًا، فلا يعود المقاول مكررًا عند تحميل كشف مكتوب فيه الاسم القديم */
function cnmAka(n){var k=nrm(n);if(!k)return'';var c=(S.cfg.contractors||[]).filter(function(c){return(c.aka||[]).some(function(a){return nrm(a)===k})})[0];return c?c.id:''}
(function(){var a=impMatchCon,b=ledMatchCon;impMatchCon=function(n){return cnmAka(n)||a.apply(this,arguments)};ledMatchCon=function(n){return cnmAka(n)||b.apply(this,arguments)}})();
function cnmScan(){var L=S.cfg.contractors||[],byN={},cnt={},ex={};L.forEach(function(c){var k=nrm(c.name);if(!byN[k])byN[k]=c});
 S.txs.forEach(function(t){if(!t.party_id)return;cnt[t.party_id]=(cnt[t.party_id]||0)+1;if(!ex[t.party_id])ex[t.party_id]=t});
 var o=[];L.forEach(function(c){if(c.nameOk===c.name||c.name==='مقاول غير محدد')return;var r=null;
  if(cnmIsWork(c.name))r={k:'work',to:'',why:'الاسم كله بيان عمل وليس اسم شخص أو شركة'};
  else{var s=cnmSplit(c.name);if(s.work&&s.name&&nrm(s.name)!==nrm(c.name))r={k:'mix',to:s.name,work:s.work,why:'الاسم ملحق به بيان: «'+s.work+'»'}
   else if(byN[nrm(c.name)]!==c)r={k:'dup',to:c.name,why:'مسجل مرتين بنفس الاسم'}}
  if(r){r.c=c;r.n=cnt[c.id]||0;r.ex=ex[c.id];o.push(r)}});return o}
/* هدف الدمج: مقاول آخر يحمل الاسم المكتوب نفسه */
function cnmTarget(id,name){var k=nrm(name);return(S.cfg.contractors||[]).filter(function(c){return c.id!==id&&nrm(c.name)===k})[0]||null}
/* الدمج ممنوع إذا كان للاثنين مستخلصات تراكمية في مشروع واحد: جمعهما يُفسد «ما سبق صرفه» */
function cnmClash(a,b){var A={},x='';S.txs.forEach(function(t){if(t.type==='sub'&&t.cum&&t.party_id===a&&t.status!=='cancelled')A[t.project_id]=1});S.txs.forEach(function(t){if(!x&&t.type==='sub'&&t.cum&&t.party_id===b&&t.status!=='cancelled'&&A[t.project_id])x=t.project_id});return x}
MENU.push(['connames','🏷️','تنظيف أسماء المقاولين','fin','hide']);
(function(){var h4=HUBS.filter(function(x){return x.id==='h4'})[0];if(h4&&h4.v.indexOf('connames')<0)h4.v.splice(2,0,'connames');HUB_SHORT.connames='تنظيف الأسماء'})();
VIEWS.connames=function(){var R=cnmScan(),U=S.cfg.cnmUndo||[],n=0;
 var cards=R.map(function(r){var c=r.c,t=r.ex;return'<div class="card cnm" data-id="'+h(c.id)+'" style="margin-bottom:8px"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" class="cnm_ck" data-id="'+h(c.id)+'"><span><b>'+h(c.name)+'</b><br><span class="mut" style="font-size:13px">'+h(r.why)+' · '+r.n+' حركة'+(t?' · مثال: '+h((t.date||'')+' '+pname(t.project_id)+' '+fmt(sumTx(t))):'')+'</span></span></label>'+
  '<div class="fg" style="margin-top:6px">'+fld('الاسم الصحيح (اختياري — اكتب أو اختر)','<input id="cnm_'+h(c.id)+'" list="cnm_dl" value="'+h(r.to)+'" placeholder="اتركه فارغًا إن كنت لا تعرفه">')+'</div><button class="btn sm" data-a="cnmOk" data-p="'+h(c.id)+'">الاسم صحيح، لا تنبّهني</button> <button class="btn sm" data-a="conFile" data-p="'+h(c.id)+'">حركاته</button></div>'}).join('');
 return pg('🏷️ تنظيف أسماء المقاولين','','<div class="hint" style="margin-bottom:10px"><b>الخطأ:</b> اسم بند مكتوب مكان اسم المقاول أو ملحق به ← <b>لماذا:</b> يتوزع حساب المقاول الواحد على أكثر من اسم فلا يظهر رصيده الحقيقي ← <b>الصحيح:</b> الاسم وحده، والبند في خانة البند. لا يتغير شيء إلا ما تحدده أنت، والمبالغ والتواريخ والمشاريع لا تتغير.</div>'+
  dlist('cnm_dl',(S.cfg.contractors||[]).map(function(c){return c.name}))+(R.length?'<div class="flt noprint"><button class="btn" data-a="cnmAll">تحديد ما له اسم مقترح</button><button class="btn p" data-a="cnmGo">تطبيق المحدد</button></div>'+cards:'<div class="hint g">لا أسماء مقاولين تحتاج تنظيفًا ✔</div>')+
  (U.length?'<div class="card"><h3>آخر التعديلات</h3><button class="btn" data-a="cnmUndo">↩ تراجع عن آخر تعديل ('+h(U[U.length-1].old+' ← '+U[U.length-1].to)+')</button></div>':''))};
ACT.cnmAll=function(){document.querySelectorAll('.cnm_ck').forEach(function(e){var i=$('cnm_'+e.dataset.id);e.checked=!!(i&&i.value.trim())})};
ACT.cnmOk=async function(id){var c=S.cfg.contractors.filter(function(x){return x.id===id})[0];if(!c)return;c.nameOk=c.name;if(await saveCfg())render()};
/* تطبيق اسم واحد: إعادة تسمية، أو دمج في مقاول قائم بنفس الاسم. يرجع نص الخطأ أو '' */
async function cnmApply(id,to){var c=S.cfg.contractors.filter(function(x){return x.id===id})[0];to=String(to||'').trim();if(!c||!to)return'لا اسم';
 var tg=cnmTarget(id,to),old=c.name,U=S.cfg.cnmUndo=S.cfg.cnmUndo||[],split=cnmSplit(old);
 if(!tg){if(to===old)return'الاسم لم يتغير';var bk={trade:c.trade||'',aka:(c.aka||[]).slice()};c.aka=(c.aka||[]).concat([old]);c.name=to;if(!c.trade&&boqTrade(split.work||old))c.trade=boqTrade(split.work||old);U.push({k:'ren',id:id,old:old,to:to,bk:bk});if(!await saveCfg()){c.name=old;c.trade=bk.trade;c.aka=bk.aka;U.pop();return'تعذّر الحفظ'}return''}
 var cl=cnmClash(id,tg.id);if(cl)return'للاسمين مستخلصات تراكمية في «'+pname(cl)+'» — راجعها أولًا';
 var now=new Date().toISOString(),L=S.txs.filter(function(t){return t.party_id===id}),P=S.projects.filter(function(p){return(p.conItems||[]).some(function(i){return i.con===id})}),items=[];
 L.forEach(function(t){t.party_id=tg.id;t.updated=now});
 if(L.length&&!await dbSetMany('txs',L)){L.forEach(function(t){t.party_id=id});return'تعذّر الحفظ — لم يُنقل شيء'}
 for(var j=0;j<P.length;j++){P[j].conItems.forEach(function(i){if(i.con===id){i.con=tg.id;items.push(i.id)}});await dbSet('projects',P[j])}
 /* حالات الاعتماد المحفوظة تُنسخ للاسم الباقي حتى لا يعود كشف معتمد إلى «قيد المراجعة» */
 var W=S.cfg.wk||{};Object.keys(W).forEach(function(k){var q=k.split('|');if(q[2]===id){var nk=q[0]+'|'+q[1]+'|'+tg.id;if(!W[nk])W[nk]=W[k]}});
 var bo=num(tg.open);tg.open=r2(bo+num(c.open));tg.aka=(tg.aka||[]).concat([old],c.aka||[]);S.cfg.contractors=S.cfg.contractors.filter(function(x){return x!==c});
 U.push({k:'mrg',id:id,old:old,to:tg.name,tg:tg.id,c:JSON.parse(JSON.stringify(c)),txs:L.map(function(t){return t.id}),items:items,open:bo});
 if(!await saveCfg()){L.forEach(function(t){t.party_id=id});await dbSetMany('txs',L);S.cfg.contractors.push(c);tg.open=bo;U.pop();return'تعذّر الحفظ'}return''}
ACT.cnmGo=async function(){if(!isFin())return;var J=[];document.querySelectorAll('.cnm_ck').forEach(function(e){if(e.checked){var i=$('cnm_'+e.dataset.id);J.push({id:e.dataset.id,to:i?i.value.trim():''})}});
 var E=J.filter(function(x){return!x.to}).length;J=J.filter(function(x){return x.to});if(!J.length){toast(E?'اكتب الاسم الصحيح للمحدد أولًا':'حدّد اسمًا واحدًا على الأقل');return}
 var mg=J.filter(function(x){return cnmTarget(x.id,x.to)}).length;if(!confirm('تنظيف '+J.length+' اسم'+(mg?' (منها '+mg+' تُدمج في مقاول قائم بنفس الاسم)':'')+'؟\nالمبالغ والتواريخ والمشاريع لا تتغير.'))return;
 var ok=0,er=[];for(var q=0;q<J.length;q++){var x=await cnmApply(J[q].id,J[q].to);if(x)er.push(J[q].to+': '+x);else ok++}
 S.cfg.cnmUndo=(S.cfg.cnmUndo||[]).slice(-30);if(window.perfClear)perfClear();render();toast('نُظّف '+ok+' اسم'+(er.length?' — لم يتم: '+er.join(' / '):''))};
ACT.cnmUndo=async function(){var U=S.cfg.cnmUndo||[],u=U[U.length-1];if(!u||!isFin())return;
 if(u.k==='ren'){var c=S.cfg.contractors.filter(function(x){return x.id===u.id})[0];if(c){c.name=u.old;c.trade=u.bk.trade;c.aka=u.bk.aka}}
 else{var tg=S.cfg.contractors.filter(function(x){return x.id===u.tg})[0],m={};u.txs.forEach(function(i){m[i]=1});var L=S.txs.filter(function(t){return m[t.id]&&t.party_id===u.tg});L.forEach(function(t){t.party_id=u.id;t.updated=new Date().toISOString()});
  if(L.length&&!await dbSetMany('txs',L)){L.forEach(function(t){t.party_id=u.tg});toast('تعذّر التراجع');return}
  for(var p of S.projects){var hit=false;(p.conItems||[]).forEach(function(i){if(u.items.indexOf(i.id)>=0){i.con=u.id;hit=true}});if(hit)await dbSet('projects',p)}
  if(tg){tg.open=u.open;var dr=[u.old].concat(u.c.aka||[]);tg.aka=(tg.aka||[]).filter(function(a){return dr.indexOf(a)<0})}S.cfg.contractors.push(u.c)}
 U.pop();await saveCfg();if(window.perfClear)perfClear();render();toast('تم التراجع')};
/* تنبيه داخل شاشة المقاولين نفسها */
(function(){var v=VIEWS.subs;VIEWS.subs=function(){var o=v.apply(this,arguments),n=isFin()?cnmScan().length:0;return n?'<div class="hint w noprint" style="margin-bottom:8px">🏷️ '+n+' اسم مقاول يحتوي بيان عمل أو مكرر ← يتوزع حسابه على أكثر من اسم ← <button class="btn sm" data-a="go" data-p="connames">راجع الأسماء</button></div>'+o:o}})();
