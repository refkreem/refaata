/* ===== تصنيفات الإيرادات والمصروفات مرتبطة بدليل الحسابات =====
   مصروف: التصنيف ← حساب تكلفة مباشرة (52xx) إذا حُمّل على مشروع، وحساب مصروف شركة (62xx) إن لم يكن له مشروع.
   إيراد: التصنيف (نوع الإيراد) ← حساب إيراد في الدليل (41xx) يُقيَّد عليه الإيراد بدل حساب واحد للكل.
   كل الخانات اختيارية: الاسم وحده يكفي، والأكواد تُعطى تلقائيًا ويمكن كتابتها يدويًا. */
S.cm=S.cm||{tab:'exp'};
function cmUse(tab,n,all){var c=0,s=0,pc=0,gc=0;(all?S.txs:TX()).forEach(function(t){if(tab==='exp'?(t.type==='expense'&&(t.category||'أخرى')===n):(t.type==='revenue'&&(t.kind||'')===n)){c++;var a=num(t.amount);s+=a;if(tab==='exp'){if(t.project_id&&!t.refund)pc+=a;else gc+=a}}});return{c:c,s:r2(s),pc:r2(pc),gc:r2(gc)}}
function cmCodeOk(code,lo,hi,M,keyOwner){code=String(code||'').trim();if(!/^\d{4}$/.test(code))return'الكود أربعة أرقام';if(+code<lo||+code>hi)return'الكود من '+lo+' إلى '+hi;if(M[code])return'الكود '+code+' مستخدم في الدليل ('+M[code].n+')';var m=S.cfg.coaMap||{},bad=Object.keys(m).some(function(k){return m[k]===code&&k!==keyOwner});if(bad)return'الكود '+code+' مستخدم لتصنيف آخر';return''}
async function cmSave(tab,name,codes,isEdit){var M=coaTable(),n=String(name||'').trim().replace(/\s+/g,' ');if(!n){toast('اكتب اسم التصنيف');return false}
 S.cfg.coaMap=S.cfg.coaMap||{};S.cfg.rcatAcc=S.cfg.rcatAcc||{};
 if(tab==='exp'){if(!isEdit&&(S.cfg.ecats||[]).indexOf(n)>=0){toast('التصنيف موجود');return false}
  var d=String(codes.d||'').trim(),x=String(codes.x||'').trim(),e;if(d&&(e=cmCodeOk(d,5201,5299,M,'D:'+n))&&S.cfg.coaMap['D:'+n]!==d){toast(e);return false}if(x&&(e=cmCodeOk(x,6201,6299,M,'X:'+n))&&S.cfg.coaMap['X:'+n]!==x){toast(e);return false}
  if(d&&d===x){toast('كودا التكلفة والمصروف يجب أن يختلفا');return false}
  await catEnsure(n);if(d)S.cfg.coaMap['D:'+n]=d;if(x)S.cfg.coaMap['X:'+n]=x}
 else{if(!isEdit&&(S.cfg.rcats||[]).indexOf(n)>=0){toast('التصنيف موجود');return false}
  var r=String(codes.r||'').trim();if(r){if(M[r]){if(M[r].t!=='R'||M[r].g){toast('الحساب '+r+' ليس حساب إيراد قابلًا للقيد');return false}}else if(!/^41\d\d$/.test(r)){toast('كود جديد للإيراد يبدأ بـ 41 (مثل 4110)، أو اختر حسابًا قائمًا');return false}else{(S.cfg.coaX=S.cfg.coaX||[]).push({code:r,n:'إيرادات — '+n,t:'R',g:false,p:'4100'})}}
  else if(!S.cfg.rcatAcc[n]){r=coaNextCode('4100',M);if(!r){toast('لا توجد أكواد 41xx متاحة');return false}(S.cfg.coaX=S.cfg.coaX||[]).push({code:r,n:'إيرادات — '+n,t:'R',g:false,p:'4100'})}
  if(!isEdit){S.cfg.rcats=S.cfg.rcats||[];S.cfg.rcats.push(n)}if(r)S.cfg.rcatAcc[n]=r}
 await saveCfg();if(typeof perfClear==='function')perfClear();return true}
function cmForm(tab,n){var isE=n!=null,M=coaTable(),m=S.cfg.coaMap||{},ra=(S.cfg.rcatAcc||{})[n]||'';
 var f=tab==='exp'?fld('اسم التصنيف (اكتب أي اسم — مثل: رسوم تراخيص)',inp('cm_n',n||'','text',isE?'readonly':''),'full')+fld('كود حساب التكلفة المباشرة (52xx — اختياري، يُعطى تلقائيًا)',inp('cm_d',isE?(m['D:'+n]||''):'','text','inputmode="numeric" placeholder="تلقائي"'))+fld('كود حساب مصروف الشركة (62xx — اختياري، يُعطى تلقائيًا)',inp('cm_x',isE?(m['X:'+n]||''):'','text','inputmode="numeric" placeholder="تلقائي"'))+'<div class="hint full">يُقيَّد المصروف على حساب <b>التكلفة</b> إذا ارتبط بمشروع، وعلى حساب <b>مصروف الشركة</b> إن لم يكن له مشروع — تلقائيًا.</div>'
 :fld('اسم نوع الإيراد (اكتب أي اسم — مثل: أعمال إضافية)',inp('cm_n',n||'','text',isE?'readonly':''),'full')+fld('حساب الإيراد (اختر حسابًا قائمًا أو اكتب كودًا جديدًا 41xx — اختياري)',inp('cm_r',ra,'text','list="cm_rl" inputmode="numeric" placeholder="تلقائي: كود جديد"'),'full')+'<datalist id="cm_rl">'+Object.keys(M).filter(function(c){return M[c].t==='R'&&!M[c].g}).map(function(c){return'<option value="'+c+'">'+h(M[c].n)+'</option>'}).join('')+'</datalist>';
 modal((isE?'تعديل حساب ':'تصنيف جديد — ')+(tab==='exp'?'مصروف':'إيراد'),'<div class="fg">'+f+'</div>',{save:async function(){return cmSave(tab,v$('cm_n'),{d:$('cm_d')?v$('cm_d'):'',x:$('cm_x')?v$('cm_x'):'',r:$('cm_r')?v$('cm_r'):''},isE).then(function(ok){if(ok){closeModal();render();toast('تم الحفظ وربط التصنيف بدليل الحسابات')}return false})}})}
VIEWS.cats=function(){if(!isFin())return pg('تصنيفات الإيرادات والمصروفات','','<div class="empty">هذه الشاشة للمحاسب أو المدير.</div>');var tab=S.cm.tab,M=coaTable(),mp=S.cfg.coaMap||{},ra=S.cfg.rcatAcc||{},L=(tab==='exp'?S.cfg.ecats:S.cfg.rcats)||[],q=boqNorm(S.cm.q||'');
 var rows=L.filter(function(n){return!q||boqNorm(n).indexOf(q)>=0}).map(function(n){var u=cmUse(tab,n),acc;
  if(tab==='exp'){var d=mp['D:'+n],x=mp['X:'+n];acc=(d?'<b>'+d+'</b> تكلفة':'<span class="mut">تكلفة: تلقائي</span>')+'<br>'+(x?'<b>'+x+'</b> مصروف شركة':'<span class="mut">مصروف شركة: تلقائي</span>')}
  else{var c=ra[n]||'4101';acc='<b>'+c+'</b> '+h(M[c]?M[c].n:'')}
  var eff=tab==='exp'?(u.pc||u.gc?'<span class="fnt" style="font-size:12px">مشاريع '+fmt(u.pc)+' · شركة '+fmt(u.gc)+'</span>':'—'):'—';
  return[h(n),acc,u.c,fmt(u.s),eff,'<button class="btn sm noprint" data-a="cmEdit" data-p="'+h(n)+'">الحساب</button> <button class="btn sm noprint" data-a="cmDel" data-p="'+h(n)+'"'+(u.c?' disabled title="عليه حركات"':'')+'>حذف</button>']});
 return pg('تصنيفات الإيرادات والمصروفات','<button class="btn p" data-a="cmAdd">＋ تصنيف '+(tab==='exp'?'مصروف':'إيراد')+' جديد</button>',
  '<div class="tabs noprint" style="margin-bottom:10px"><button class="btn'+(tab==='exp'?' p':'')+'" data-a="cmTab" data-p="exp">المصروفات ('+(S.cfg.ecats||[]).length+')</button><button class="btn'+(tab==='rev'?' p':'')+'" data-a="cmTab" data-p="rev">الإيرادات ('+(S.cfg.rcats||[]).length+')</button></div>'+
  '<div class="hint"><b>الخطأ:</b> تصنيف يُكتب في النموذج بلا حساب في الدليل ← <b>لماذا يضر:</b> يضيع من ميزان المراجعة وتحليل التكاليف ويُجمع في بند «أخرى» ← <b>الصحيح:</b> كل تصنيف هنا له حسابه في الدليل (تلقائي أو بكود تكتبه)، فيُقرأ فورًا كمصروف أو إيراد في النماذج والمحمّلات وتقارير التكلفة. التصنيف الذي عليه حركات لا يُحذف.</div>'+
  '<div class="flt noprint"><input data-f="cm.q" placeholder="ابحث في التصنيفات" value="'+h(S.cm.q||'')+'"></div>'+
  tbl([{h:'التصنيف'},{h:'حساب الدليل'},{h:'الحركات',n:1},{h:'الإجمالي',n:1},{h:'أثره'},{h:''}],rows,{empty:'لا توجد تصنيفات — اضغط «＋ تصنيف جديد»'})+
  '<div class="hint" style="margin-top:8px">الشجرة الكاملة بالأرصدة في «المحاسبة ← دليل الحسابات».</div>')};
ACT.cmTab=function(t){S.cm.tab=t==='rev'?'rev':'exp';render()};ACT.cmAdd=function(){cmForm(S.cm.tab,null)};ACT.cmEdit=function(n){cmForm(S.cm.tab,n)};
ACT.cmDel=async function(n){var tab=S.cm.tab;if(cmUse(tab,n,true).c){toast('عليه حركات — لا يُحذف');return}if(!confirm('حذف التصنيف «'+n+'»؟\nالخطأ: تصنيف غير مستخدم ← لماذا: يزحم القوائم ← الصحيح: يُحذف ولا يمس أي حركة.'))return;var k=tab==='exp'?'ecats':'rcats';S.cfg[k]=(S.cfg[k]||[]).filter(function(x){return x!==n});if(S.cfg.rcatAcc)delete S.cfg.rcatAcc[n];await saveCfg();render();toast('حُذف التصنيف')};
MENU.push(['cats','🏷','تصنيفات الإيرادات والمصروفات','fin','hide']);
