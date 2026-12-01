/* إضافة بند للمقايسة من داخل أي نموذج عند عدم وجوده (بنود مستجدة): الاسم + القسم + الوحدة والكمية والسعر اختياريان */
document.addEventListener('change',function(ev){var sel=ev.target;if(!sel||sel.tagName!=='SELECT'||sel.value!=='__new')return;
 var ng=sel.classList.contains('ng_s'),row=ng?(S.ngShow||[])[+sel.dataset.i]:null;
 var pid=ng?(row&&row.pid):sel.id==='t_boq'?v$('t_proj'):(sel.id||'').indexOf('sw_b')===0?v$('sr_p'):'';if(!pid||!proj(pid))return;
 var old=sel.parentNode.querySelector('.nbq');if(old)old.remove();
 var d=document.createElement('div');d.className='nbq hint';d.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;margin-top:6px;min-width:260px';
 var cats=typeof boqCats==='function'?boqCats():[],guess=row?(boqTrade(row.desc)||''):'';
 d.innerHTML='<input placeholder="وصف البند (مثال: تركيب سيراميك)" class="nb_n" style="grid-column:1/-1" value="'+h(row?String(row.desc||'').slice(0,90):'')+'"><select class="nb_g"><option value="">— القسم —</option>'+cats.map(function(g){return'<option value="'+h(g)+'"'+(g===guess?' selected':'')+'>'+h(g)+'</option>'}).join('')+'</select><input placeholder="الوحدة (م2)" class="nb_u"><input type="number" step="any" placeholder="الكمية (اختياري)" class="nb_q"><input type="number" step="any" placeholder="سعر الوحدة (اختياري)" class="nb_p"><button type="button" class="btn sm p nb_ok">＋ إضافة وربط</button><button type="button" class="btn sm nb_no">إلغاء</button>';
 sel.parentNode.appendChild(d);var q=function(c){return d.querySelector(c)};
 q('.nb_n').addEventListener('input',function(){if(!q('.nb_g').value){var g=boqTrade(q('.nb_n').value);if(g)q('.nb_g').value=g}});
 q('.nb_no').onclick=function(){d.remove();sel.value=''};
 q('.nb_ok').onclick=async function(){var n=q('.nb_n').value.trim();if(!n){toast('اكتب وصف البند');return}var p=proj(pid);p.boq=p.boq||[];var g=q('.nb_g').value,it={id:uid(),code:String(p.boq.length+1),name:n,unit:q('.nb_u').value.trim(),qty:num(q('.nb_q').value),price:num(q('.nb_p').value),cost_price:0,group:g||boqTrade(n)||'',added:today(),cls:g?'user':'auto'};p.boq.push(it);
  if(!(await dbSet('projects',p))){p.boq.pop();return}
  if(g&&typeof bcLearn==='function'){bcLearn(it);if(S.bcLearnDirty){S.bcLearnDirty=false;await saveCfg()}}
  if(ng){var opt=function(){var o=document.createElement('option');o.value=it.id;o.textContent=it.name;return o};document.querySelectorAll('.ng_s').forEach(function(s2){var r2=(S.ngShow||[])[+s2.dataset.i];if(r2&&r2.pid===pid){var nw=s2.querySelector('option[value="__new"]');s2.insertBefore(opt(),nw)}});sel.value=it.id;d.remove();toast('أُضيف البند «'+it.name+'» إلى مقايسة المشروع (بند مستجد)');return}
  sel.innerHTML=sel.id==='t_boq'?boqOpts(pid,it.id,'new'):srBoqOpts(pid,it.id);sel.value=it.id;d.remove();sel.dispatchEvent(new Event('change',{bubbles:true}));toast('أُضيف البند إلى مقايسة المشروع')};
 sel.value=''});
