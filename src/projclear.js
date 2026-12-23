/* ===== مسح حركات مشروع مع إبقاء بياناته الأساسية =====
   الحركات (مشتريات، مستخلصات، دفعات، أجور، مصروفات، إيرادات…) في مجموعة txs منفصلة؛
   أما المقايسة وقيمة العقد والاستلام الابتدائي/النهائي والتأمينات والدفعة المقدمة وأوامر التغيير
   فمحفوظة داخل وثيقة المشروع نفسها، فلا يمسّها هذا المسح.
   الأمان: لا افتراضات مفروضة (كل نوع يُلغى تحديده، والتاريخ اختياري)، نسخة احتياطية JSON،
   سلة محذوفات للاسترداد، تأكيد بالكتابة، وفترات الحسابات المقفلة تُستثنى. */
var PJW_PAYCH='payroll_child';
function pjwBucket(t){return t.payroll_id?PJW_PAYCH:t.type}
function pjwName(k){return k===PJW_PAYCH?'مرتبات موزّعة على المشروع (من كشف رواتب)':(TYPE_NAMES[k]||k)}
function pjwState(){return S.pjwst||(S.pjwst={})}
/* الحركات المختارة حسب الأنواع المحدّدة والتواريخ؛ المقفلة تُستثنى وتُحصى */
function pjwPick(){var s=pjwState(),off=s.off||{},all=S.txs.filter(function(t){return t.project_id===s.pid}),pick=[],closed=0,out=0;
 all.forEach(function(t){if(off[pjwBucket(t)]){out++;return}var d=String(t.date||'');if(s.from&&d<s.from){out++;return}if(s.to&&d>s.to){out++;return}
  if(typeof closedBlock==='function'&&closedBlock(t.date)){closed++;return}pick.push(t)});
 return{all:all,pick:pick,closed:closed,out:out}}
function pjwEffect(pick){var eff={};pick.forEach(function(t){try{cashMoves(t).forEach(function(m){eff[m.acc]=(eff[m.acc]||0)-num(m.amt)})}catch(e){}});return eff}
function pjwAccName(id){var a=S.accounts.filter(function(x){return x.id===id})[0];return a?a.name:'حساب محذوف'}
function pjwSummary(){var s=pjwState(),p=proj(s.pid),R=pjwPick(),B={};
 R.all.forEach(function(t){var k=pjwBucket(t),b=B[k]=B[k]||{n:0,v:0};b.n++;b.v+=num(sumTx(t))});
 var ks=Object.keys(B).sort(function(a,b){return B[b].n-B[a].n});
 var rows=ks.map(function(k){return['<input type="checkbox" data-pjwty="'+h(k)+'"'+(s.off&&s.off[k]?'':' checked')+' aria-label="'+h(pjwName(k))+'">',h(pjwName(k)),B[k].n,fmt(B[k].v)]});
 var eff=pjwEffect(R.pick),el=Object.keys(eff).filter(function(a){return Math.abs(eff[a])>0.5}).map(function(a){return'• رصيد «'+h(pjwAccName(a))+'» '+(eff[a]>0?'سيرتفع':'سينخفض')+' بمقدار <b>'+fmt(Math.abs(eff[a]))+'</b>'});
 var tot=sum(R.pick,function(t){return num(sumTx(t))});
 var keep=[(p.boq||[]).length?'المقايسة ('+p.boq.length+' بند)':'المقايسة','قيمة العقد','الاستلام الابتدائي والنهائي','التأمينات','الدفعة المقدمة','أوامر التغيير','بيانات العميل','تقارير الموقع'];
 return(ks.length?tbl([{h:''},{h:'نوع الحركة'},{h:'العدد',n:1},{h:'القيمة',n:1}],rows):'<div class="empty">لا توجد حركات على هذا المشروع — لا شيء يُمسح.</div>')+
  '<div class="hint" style="margin-top:10px">'+(R.pick.length?'سيُمسح <b>'+R.pick.length+'</b> حركة (إجمالي قيمها <b>'+fmt(tot)+'</b>)':'<b>لم يُحدَّد شيء للمسح</b>')+
  (R.out?' — ويبقى <b>'+R.out+'</b> خارج اختيارك (نوع غير محدد أو خارج التاريخ).':'.')+(R.closed?'<br>⚠ <b>'+R.closed+'</b> حركة في فترة محاسبية مقفلة لن تُمسح؛ افتح الفترة أولًا إن أردتها.':'')+
  (el.length?'<br><b>أثر المسح على الأرصدة:</b><br>'+el.join('<br>'):'')+'</div>'+
  '<div class="hint g" style="margin-top:8px"><b>يبقى كما هو:</b> '+keep.join(' · ')+'.</div>'}
function pjwResum(){var e=$('pjwsum');if(e)e.innerHTML=pjwSummary()}
function pjwOpen(pid){if(!isFin())return;var p=proj(pid);if(!p)return;S.pjwst={pid:pid,off:{},from:'',to:'',bk:true};
 var body='<div class="hint w"><b>الخطأ:</b> حذف المشروع كله لمجرد إزالة حركاته ← <b>لماذا يضر:</b> يضيع معه المقايسة والعقد وتواريخ الاستلام والتأمينات ← <b>الصحيح:</b> مسح الحركات هنا وحدها، ويبقى المشروع بكل بياناته الأساسية.</div>'+
  '<div class="fg">'+fld('من تاريخ (اختياري — اتركه فارغًا لكل الفترات)',inp('pjw_from','','date'))+fld('إلى تاريخ (اختياري)',inp('pjw_to','','date'))+'</div>'+
  '<div id="pjwsum">'+pjwSummary()+'</div>'+
  '<div class="flt" style="margin-top:10px"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pjw_bk" checked> نزّل نسخة احتياطية (ملف JSON) قبل المسح — يمكن استرجاعها بعدها</label></div>'+
  '<div class="flt"><button class="btn sm" data-a="pjwRestoreFile">⬆ استرجاع حركات من ملف نسخة سابق</button><input type="file" id="pjw_file" accept=".json,application/json" style="display:none"></div>'+
  '<div class="fg">'+fld('للتأكيد اكتب كلمة: مسح',inp('pjw_ok','','text','autocomplete="off" placeholder="مسح"'))+'</div>';
 modal('🧹 مسح حركات «'+p.name+'» (مع إبقاء المشروع)',body,{saveLabel:'مسح الحركات المحددة',save:pjwRun})}
async function pjwRun(){var s=pjwState(),p=proj(s.pid);if(!p||!isFin())return false;var R=pjwPick(),L=R.pick;
 if(!L.length){toast('لم يُحدَّد شيء للمسح');return false}
 if(v$('pjw_ok').trim()!=='مسح'){toast('اكتب كلمة «مسح» في خانة التأكيد');return false}
 var ids=L.map(function(t){return t.id}),big=JSON.stringify(L).length>200000,bk=($('pjw_bk')&&$('pjw_bk').checked)||big;
 if(big&&!($('pjw_bk')&&$('pjw_bk').checked))toast('الحركات كثيرة فلا تتسع لها سلة المحذوفات — نُزّلت نسخة احتياطية تلقائيًا للتراجع');
 if(bk)pjwDownload(p,L);
 var gone={};ids.forEach(function(i){gone[i]=1});
 if(!big)S.cfg.trash=(S.cfg.trash||[]).concat([{k:'مسح مشروع: '+p.name,at:new Date().toISOString(),by:S.user,txs:L}]).slice(-4);
 toast('جارٍ المسح…');
 var rs=await Promise.all([dbDelMany('txs',ids),saveCfg()]);if(!rs[0]){if(!big)S.cfg.trash.pop();return false}
 S.txs=S.txs.filter(function(t){return!gone[t.id]});if(typeof perfClear==='function')perfClear();
 var left=S.txs.filter(function(t){return t.project_id===s.pid}).length,nb=(p.boq||[]).length;
 setTimeout(function(){render();modal('تم مسح الحركات','<div class="hint g"><b>الخطأ:</b> حركات مشروع «'+h(p.name)+'» غير صحيحة أو تجريبية ← <b>لماذا يضر:</b> تُشوّه التكلفة والأرصدة والتقارير ← <b>الصحيح:</b> مُسحت <b>'+L.length+'</b> حركة وبقي المشروع بمقايسته ('+nb+' بند) وعقده وتواريخ استلامه وتأميناته.</div>'+
  (left?'<div class="hint">بقيت <b>'+left+'</b> حركة على المشروع (لم تحدّدها أو في فترة مقفلة).</div>':'')+
  '<div class="hint">للتراجع: '+(big?'من ملف النسخة الذي نزل الآن فقط (زر «استرجاع حركات من ملف» في نفس نافذة المسح)':'«سلة المحذوفات» في شاشة الاستيراد'+(bk?'، أو ملف النسخة الذي نزل الآن.':'.'))+'</div>')},60);
 return true}
function pjwDownload(p,L){var o={kind:'projclear',at:new Date().toISOString(),project:{id:p.id,name:p.name},txs:L},
 b=new Blob([JSON.stringify(o)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='حركات_'+String(p.name).replace(/[\\/:*?"<>|\s]+/g,'_')+'_'+today()+'.json';document.body.appendChild(a);a.click();a.remove()}
/* استرجاع من ملف: لا يكرّر حركة موجودة، ويشترط وجود المشروع */
async function pjwRestore(txt){var j;try{j=JSON.parse(txt)}catch(e){toast('الملف ليس نسخة صالحة');return false}
 if(!j||j.kind!=='projclear'||!Array.isArray(j.txs)){toast('هذا ليس ملف نسخة «مسح حركات مشروع»');return false}
 var pid=j.project&&j.project.id;if(!proj(pid)){toast('المشروع «'+((j.project&&j.project.name)||'')+'» غير موجود الآن — أنشئه أولًا');return false}
 var have={};S.txs.forEach(function(t){have[t.id]=1});var add=j.txs.filter(function(t){return t&&t.id&&!have[t.id]});
 if(!add.length){toast('كل حركات الملف موجودة بالفعل');return false}
 if(!await dbSetMany('txs',add))return false;add.forEach(function(t){S.txs.push(t)});if(typeof perfClear==='function')perfClear();
 toast('استُرجعت '+add.length+' حركة إلى «'+proj(pid).name+'»');render();return true}
ACT.pjwOpen=function(id){pjwOpen(id||S.vp)};
ACT.pjwRestoreFile=function(){var f=$('pjw_file');if(f)f.click()};
document.addEventListener('change',function(ev){var t=ev.target;if(!t||!t.matches)return;
 if(t.matches('[data-pjwty]')){var s=pjwState();s.off=s.off||{};if(t.checked)delete s.off[t.dataset.pjwty];else s.off[t.dataset.pjwty]=1;pjwResum()}
 else if(t.id==='pjw_from'||t.id==='pjw_to'){var s2=pjwState();s2.from=v$('pjw_from');s2.to=v$('pjw_to');pjwResum()}
 else if(t.id==='pjw_file'&&t.files&&t.files[0]){var fr=new FileReader();fr.onload=function(){pjwRestore(String(fr.result||'')).then(function(ok){if(ok)closeModal()})};fr.readAsText(t.files[0]);t.value=''}});
/* زر في رأس شاشة المشروع (للمدير المالي فقط) */
var _pjwDet=projectDetail;projectDetail=function(p){var o=_pjwDet(p);if(!p||!isFin())return o;var k='<button class="btn" data-a="projEdit" data-p="'+p.id+'">',i=o.indexOf(k);
 return i<0?o:o.slice(0,i)+'<button class="btn" data-a="pjwOpen" data-p="'+p.id+'" title="يمسح حركات المشروع فقط ويُبقي المقايسة وبيانات العقد">🧹 مسح الحركات</button>'+o.slice(i)};
