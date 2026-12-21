/* عمود «بند الأعمال (المقايسة)» في شيت المصروفات: يعرض البند المربوط بمقايسة المشروع (أو المكتوب يدويًا) ويسمح بالربط والإضافة والتعديل بلا إجبار */
function expBoqNames(t){var out=[],p=t.project_id;if(!p)return out;var add=function(o){if(!o)return;var b=o.boq_id&&boqItem(p,o.boq_id);var n=b?b.name:(o.boq_text||'');if(n&&out.indexOf(n)<0)out.push(n)};
 add(t);(t.lines||[]).forEach(add);(t.rows||[]).forEach(add);return out}
function expBoqText(t){return expBoqNames(t).join('، ')}
function expBoqCell(t){var n=expBoqNames(t),ed=(t.type==='expense'||t.type==='stock')&&t.project_id&&!t.refund&&typeof isFin==='function'&&isFin();
 var txt=n.length?h(n.join('، ')):(t.project_id?'<span class="mut">—</span>':'<span class="mut">مصروف شركة</span>');
 var linked=!!(t.boq_id&&boqItem(t.project_id,t.boq_id));
 return ed?'<button class="btn sm noprint'+(n.length?'':' p')+'" data-a="expBoq" data-p="'+h(t.id)+'" title="ربط أو تغيير أو إضافة بند">'+(n.length?'✎ ':'＋ ')+(n.length?txt:'ربط بند')+'</button>'+(n.length&&!linked?'<br><small class="mut">مكتوب يدويًا</small>':''):txt}
function expBoqOpts(pid,sel){var p=proj(pid);return'<option value="">— بلا بند —</option>'+((p&&p.boq)||[]).map(function(b){return'<option value="'+h(b.id)+'"'+(b.id===sel?' selected':'')+'>'+h(boqLabel(b))+'</option>'}).join('')+'<option value="__new">＋ بند جديد في المقايسة…</option>'}
ACT.expBoq=function(id){var t=S.txs.filter(function(x){return x.id===id})[0];if(!t||!t.project_id)return;var pid=t.project_id,p=proj(pid);
 var cur=t.boq_id&&boqItem(pid,t.boq_id)?t.boq_id:'';
 modal('بند الأعمال — '+h(p.name),'<div class="hint"><b>الخطأ:</b> مصروف بلا بند أو ببند مكتوب بصيغة مختلفة ← <b>لماذا يضر:</b> لا يدخل في تحليل بنود المقايسة (إنجاز/تأخير/ربح وخسارة) ← <b>الصحيح:</b> اختر البند من مقايسة المشروع، أو اكتب بندًا جديدًا يُضاف للمقايسة. كل ذلك اختياري.</div><div class="fg">'+
  fld('البند من مقايسة المشروع','<select id="eb_s">'+expBoqOpts(pid,cur)+'</select>','full')+
  fld('أو اكتب البند يدويًا (لا يُضاف للمقايسة)',inp('eb_t',cur?'':(t.boq_text||''),'text','placeholder="مثال: غرفة التجارية"'),'full')+
  '<div id="eb_new" class="full" style="display:none;grid-column:1/-1"><div class="fg">'+fld('وصف البند الجديد *',inp('eb_n','','text'),'full')+fld('الوحدة (اختياري)',inp('eb_u','','text','placeholder="م2"'))+fld('القسم (اختياري)','<input id="eb_g" list="eb_gl" placeholder="اكتب أو اختر"><datalist id="eb_gl">'+(typeof boqCats==='function'?boqCats():[]).map(function(g){return'<option value="'+h(g)+'">'}).join('')+'</datalist>')+'</div></div>'+
  '<div id="eb_ed" class="full" style="display:'+(cur?'block':'none')+';grid-column:1/-1"><div class="fg">'+fld('تعديل اسم البند المختار في المقايسة (اختياري)',inp('eb_en',cur?boqItem(pid,cur).name:'','text'),'full')+fld('تعديل وحدته (اختياري)',inp('eb_eu',cur?boqItem(pid,cur).unit||'':'','text'))+'</div></div></div>',
  {save:async function(){var sel=v$('eb_s'),o=Object.assign({},t),np=null,it=null;
   if(sel==='__new'){var nm=String(v$('eb_n')||'').trim();if(!nm){toast('اكتب وصف البند الجديد');return false}p.boq=p.boq||[];var g=String(v$('eb_g')||'').trim();it={id:uid(),code:String(p.boq.length+1),name:nm,unit:String(v$('eb_u')||'').trim(),qty:0,price:0,cost_price:0,group:g||(typeof boqTrade==='function'&&boqTrade(nm))||'',added:today(),cls:g?'user':'auto'};p.boq.push(it);if(!(await dbSet('projects',p))){p.boq.pop();return false}sel=it.id}
   else if(sel){var b=boqItem(pid,sel),en=String(v$('eb_en')||'').trim(),eu=String(v$('eb_eu')||'').trim();if(b&&((en&&en!==b.name)||eu!==(b.unit||''))){var old={n:b.name,u:b.unit};if(en)b.name=en;b.unit=eu;if(!(await dbSet('projects',p))){b.name=old.n;b.unit=old.u;return false}}}
   if(sel){o.boq_id=sel;delete o.boq_text;if(o.indirect)delete o.indirect}else{delete o.boq_id;var tx=String(v$('eb_t')||'').trim();if(tx)o.boq_text=tx;else delete o.boq_text}
   var ok=await saveTx(o,t);if(ok===false)return false;if(typeof perfClear==='function')perfClear();closeModal();render();toast(sel?'رُبط المصروف ببند المقايسة':'حُفظ المصروف بلا بند من المقايسة');return false}});
 var s=$('eb_s');var sync=function(){$('eb_new').style.display=s.value==='__new'?'block':'none';$('eb_ed').style.display=(s.value&&s.value!=='__new')?'block':'none';if(s.value&&s.value!=='__new'){var b=boqItem(pid,s.value);if(b){$('eb_en').value=b.name;$('eb_eu').value=b.unit||''}}};s.addEventListener('change',sync);sync()};
