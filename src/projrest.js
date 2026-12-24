/* ===== استرجاع المشاريع والمقايسات فقط من ملف نسخة احتياطية =====
   لا يقرأ من الملف أي حركة أو خزينة أو إعداد. لا يستبدل قيمة موجودة: يعيد المحذوف ويكمل الناقص فقط. */
var PR_SKIP={id:1,boq:1,name:1,created:1,updated:1,audit:1};
function prEmpty(v){return v==null||v===''||v===0||(Array.isArray(v)&&!v.length)||(typeof v==='object'&&!Array.isArray(v)&&!Object.keys(v).length)}
function prBoqKey(b){return boqNorm(b.name)+'|'+boqNorm(b.unit||'')+'|'+num(b.qty)}
/* خطة الاسترجاع: new = محذوف، fill = موجود تنقصه بنود أو بيانات، same = مكتمل */
function prPlan(d){var out=[];(d.projects||[]).forEach(function(q){if(!q||!q.id||!String(q.name||'').trim())return;var B=(Array.isArray(q.boq)?q.boq:[]).filter(function(b){return b&&b.id&&b.name});
  var c=S.projects.filter(function(p){return p.id===q.id})[0]||S.projects.filter(function(p){return nrm(p.name)===nrm(q.name)})[0],o={q:q,B:B,val:sum(B,function(b){return num(b.qty)*num(b.price)})};
  if(!c){o.k='new';o.add=B;o.on=!q.demo}
  else{o.c=c;var ids={},ks={};(c.boq||[]).forEach(function(b){ids[b.id]=1;ks[prBoqKey(b)]=1});o.add=B.filter(function(b){return!ids[b.id]&&!ks[prBoqKey(b)]});o.f=Object.keys(q).filter(function(k){return!PR_SKIP[k]&&prEmpty(c[k])&&!prEmpty(q[k])&&!(k==='code'&&S.projects.some(function(x){return x.code===q.code}))});o.k=o.add.length||o.f.length?'fill':'same';o.on=o.k==='fill'&&!(c.boq||[]).length&&!!o.add.length}
  out.push(o)});return out}
function prRead(txt){var d;try{d=JSON.parse(txt)}catch(e){return{e:'الملف ليس نسخة احتياطية صالحة (المطلوب ملف JSON نزل من التطبيق)'}}
 if(d&&d.kind==='projclear')return{e:'هذا ملف حركات مشروع فقط ولا يحتوي على مقايسات'};if(!d||!Array.isArray(d.projects)||!d.projects.length)return{e:'لا توجد مشاريع داخل هذا الملف'};return{d:d}}
function prOpen(txt){if(!isFin()){toast('للمدير أو المحاسب فقط');return}if(typeof cnmFull==='function')cnmFull();var r=prRead(txt);if(r.e){toast(r.e);return}var P=prPlan(r.d),n=function(k){return P.filter(function(o){return o.k===k}).length};
 if(!P.length){toast('لا توجد مشاريع داخل هذا الملف');return}S.pr={P:P,d:r.d};
 modal('استرجاع المشاريع والمقايسات فقط','<div class="hint">نسخة بتاريخ <b>'+h(String(r.d.at||'').slice(0,10)||'غير معروف')+'</b>: '+n('new')+' محذوف، '+n('fill')+' موجود وناقص، '+n('same')+' مكتمل. <b>لن تُسترجع أي حركة أو خزينة أو إعداد</b>، ولن تتغير أي قيمة موجودة.</div>'+
  P.map(function(o,i){var tx=o.k==='new'?'محذوف — يعود ببياناته و'+o.B.length+' بند':o.k==='fill'?[o.add.length?'موجود ('+(o.c.boq||[]).length+' بند الآن) — يُضاف '+o.add.length+' بند ناقص':'',o.f.length?'تُكمل '+o.f.length+' بيانات فارغة':''].filter(Boolean).join('، '):'مكتمل — لا يحتاج شيئًا';
   return'<label style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--bd)"><input type="checkbox" class="pr_ck" data-i="'+i+'"'+(o.on?' checked':'')+(o.k==='same'?' disabled':'')+'><span><b>'+h(o.q.name)+'</b>'+(o.q.demo?' <span class="tag w">تجريبي</span>':'')+'<br><span class="mut">'+tx+(o.val?' · قيمة المقايسة في النسخة '+fmt(o.val):'')+'</span></span></label>'}).join(''),
  {saveLabel:'استرجاع المحدد',save:prSave})}
async function prSave(){var X=S.pr,L=[];document.querySelectorAll('.pr_ck').forEach(function(e){if(e.checked&&!e.disabled)L.push(X.P[+e.dataset.i])});if(!L.length){toast('حدّد مشروعًا واحدًا على الأقل');return false}
 var codes={};S.projects.forEach(function(p){if(p.code)codes[p.code]=1});var N=0,C=0,F=0,W=L.map(function(o){
  if(o.k==='new'){var p=JSON.parse(JSON.stringify(o.q));delete p.ns;p.boq=JSON.parse(JSON.stringify(o.B));if(p.code&&codes[p.code])delete p.code;if(p.code)codes[p.code]=1;N++;C+=p.boq.length;return p}
  var c=JSON.parse(JSON.stringify(o.c));o.f.forEach(function(k){if(k==='code'&&codes[o.q.code])return;c[k]=JSON.parse(JSON.stringify(o.q[k]))});c.boq=(c.boq||[]).concat(JSON.parse(JSON.stringify(o.add)));F++;C+=o.add.length;return c});
 if(!await dbSetMany('projects',W))return false;
 W.forEach(function(p){var i=S.projects.findIndex(function(x){return x.id===p.id});if(i<0)S.projects.push(p);else S.projects[i]=p});
 /* أسماء المقاولين والعميل المرتبطين ببيانات المشروع: الاسم فقط وبلا رصيد */
 var cf=X.d.cfg||{},nm=0,need=function(list,id){if(!id||!cf[list])return;S.cfg[list]=S.cfg[list]||[];if(S.cfg[list].some(function(c){return c.id===id}))return;var r=(cf[list]||[]).filter(function(c){return c.id===id})[0];if(!r)return;r=JSON.parse(JSON.stringify(r));delete r.code;if('open'in r)r.open=0;S.cfg[list].push(r);nm++};
 W.forEach(function(p){need('customers',p.customer_id);(p.conItems||[]).forEach(function(i){need('contractors',i.con)})});if(typeof allCodes==='function')allCodes();if(nm||N)await saveCfg();
 if(typeof perfClear==='function')perfClear();S.pr=null;closeModal();render();toast('تم: '+(N?N+' مشروع عاد':'')+(N&&F?'، ':'')+(F?F+' مشروع اكتمل':'')+'، '+C+' بند مقايسة — بلا أي حركة');return false}
ACT.prPick=function(){var f=$('pr_file');if(!f){f=document.createElement('input');f.type='file';f.id='pr_file';f.accept='.json,application/json';f.style.display='none';document.body.appendChild(f)}f.value='';f.click()};
document.addEventListener('change',function(e){var t=e.target;if(t.id!=='pr_file'||!t.files||!t.files[0])return;var r=new FileReader();r.onload=function(){prOpen(String(r.result||''))};r.readAsText(t.files[0])});
/* قبل حذف مشروع أو مسح مقايسته: ينزل ملف نسخة منه تلقائيًا */
function prDown(p){var o={kind:'projbackup',at:new Date().toISOString(),projects:[p],cfg:{contractors:(S.cfg.contractors||[]).filter(function(c){return(p.conItems||[]).some(function(i){return i.con===c.id})}),customers:(S.cfg.customers||[]).filter(function(c){return c.id===p.customer_id})}},a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download='مشروع_'+String(p.name).replace(/[\\/:*?"<>|\s]+/g,'_')+'_'+today()+'.json';document.body.appendChild(a);a.click();a.remove()}
(function(){var d=ACT.projDel,c=ACT.boqClear;ACT.projDel=async function(id){var p=proj(id),k=p&&JSON.parse(JSON.stringify(p)),r=await d.apply(this,arguments);if(k&&!proj(id)){prDown(k);toast('حُذف المشروع — نزل ملف نسخة من بياناته ومقايسته للاسترجاع')}return r};
 ACT.boqClear=async function(){var p=proj(S.vp),k=p&&JSON.parse(JSON.stringify(p)),r=await c.apply(this,arguments),n=k&&proj(k.id);if(n&&k.boq.length&&!n.boq.length){prDown(k);toast('مُسحت المقايسة — نزل ملف نسخة منها للاسترجاع')}return r};
 var s=SECT.data;SECT.data=function(){return(isFin()?'<h3>استرجاع المشاريع والمقايسات فقط</h3><div class="hint">اختر ملف نسخة احتياطية قديمًا (backup… أو moqawel-backup… بصيغة JSON). تعود المشاريع المحذوفة ومقايساتها، وتُكمل الناقصة، <b>بدون أي حركات أو خزائن أو إعدادات</b>. تظهر لك قائمة تختار منها قبل الحفظ.</div><div class="flt" style="margin:8px 0 20px"><button class="btn p" data-a="prPick">⬆ اختر ملف النسخة</button></div>':'')+s.apply(this,arguments).replace('الاستيراد يضيف/يحدّث السجلات','<b>انتبه:</b> هذا الاستيراد يعيد الحركات والخزائن والإعدادات أيضًا. الاستيراد يضيف/يحدّث السجلات')};
 var v=VIEWS.projects;VIEWS.projects=function(){var o=v.apply(this,arguments);return isFin()&&!S.vp?o+'<div class="flt noprint" style="margin-top:14px"><button class="btn sm" data-a="prPick">⬆ استرجاع مشاريع ومقايسات من نسخة (بدون حركات)</button></div>':o}})();
