/* السماح بكتابة البند يدويًا في كل نموذج فيه قائمة «البند المخدوم/بند المقايسة» (للبنود المستحدثة أو غير المدرجة) */
(function(){
var cur=null;
if(typeof openForm==='function'){var _of=openForm;openForm=function(type,t){cur=t||null;return _of.apply(this,arguments)}}
function isBoqSel(s){var o=s.options&&s.options[0];return o&&o.value===''&&String(o.textContent).indexOf('غير مرتبط ببند')>=0}
function lineIdx(el){var m=$('modal');if(!m)return -1;var ln=el.closest('.ln');if(!ln)return -1;return Array.prototype.indexOf.call(m.querySelectorAll('.ln'),ln)}
function enhance(){var m=$('modal');if(!m)return;m.querySelectorAll('select').forEach(function(s){if(s.dataset.bf||!isBoqSel(s))return;if(s.id==='t_boq'&&$('t_boqtxt'))return;s.dataset.bf='1';
  var i=document.createElement('input');i.type='text';i.className='boqtxt';i.placeholder='✎ أو اكتب البند يدويًا (غير موجود بالمقايسة)';i.style.marginTop='4px';
  var k=lineIdx(s),pre='';if(cur){if(k>=0){var arr=cur.lines||cur.rows||[];pre=(arr[k]&&arr[k].boq_text)||''}else pre=cur.boq_text||''}i.value=pre;
  var sync=function(){i.style.display=s.value?'none':''};i.addEventListener('input',function(){s.dataset.txt=i.value.trim()});s.addEventListener('change',sync);s.dataset.txt=pre;
  s.insertAdjacentElement('afterend',i);sync();new MutationObserver(sync).observe(s,{childList:true})})}
var q=0;new MutationObserver(function(){if(q)return;q=requestAnimationFrame(function(){q=0;enhance()})}).observe(document.body,{childList:true,subtree:true});
var _st=saveTx;saveTx=function(o,e){var m=$('modal');if(m&&o&&m.contains(m.querySelector('select[data-bf]')||m)){var sels=Array.prototype.slice.call(m.querySelectorAll('select[data-bf]')),lns=m.querySelectorAll('.ln').length;
  sels.forEach(function(s){var txt=s.value?'':(s.dataset.txt||'');var k=lineIdx(s);
   if(k<0){if(!o.boq_id)o.boq_text=txt;if(!txt)delete o.boq_text}
   else['lines','rows'].forEach(function(key){if(Array.isArray(o[key])&&o[key].length===lns&&o[key][k]&&!o[key][k].boq_id){if(txt)o[key][k].boq_text=txt;else delete o[key][k].boq_text}})})}
 return _st.apply(this,arguments)};
})();
