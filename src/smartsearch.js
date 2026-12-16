/* ===== البحث الذكي: كل خانة بحث في التطبيق تقترح الأسماء من أول حرف، وتفلتر الجدول أثناء الكتابة ===== */
/* الأسماء من: المقاولون، العمال، الموردون، العملاء، الموظفون، المشاريع، أصناف المخزن. الاقتراح اختياري: الكتابة الحرة تبقى كما هي. */
(function(){
 var SEL='input[type=search],input[data-f$=".q"],input[data-f$=".rq"],input[placeholder*="بحث"],input[placeholder*="اكتب للبحث"]';
 var box=null,cur=null,items=[],act=-1,tmr=null,keep=null;
 function nz(s){return String(s==null?'':s).replace(/[ً-ٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim().toLowerCase()}
 window.ssNorm=nz;
 function nm(x){return x&&typeof x==='object'?x.name:x}
 function pool(){var P=[],seen={};
  function add(list,tag){(list||[]).forEach(function(x){var n=String(nm(x)||'').trim();if(!n)return;var k=nz(n);if(seen[tag+k])return;seen[tag+k]=1;P.push({n:n,k:k,t:tag})})}
  var c=S.cfg||{};
  add(c.contractors,'مقاول');add(c.workers,'عامل');add(c.suppliers,'مورد');add(c.customers,'عميل');add(c.staff,'موظف');
  add(S.allProjects||S.projects,'مشروع');add(c.catalog,'صنف');
  return P}
 function match(q,limit){var nq=nz(q);if(!nq)return[];var r=[];
  pool().forEach(function(p){var s=-1;if(p.k.indexOf(nq)===0)s=0;else{var w=p.k.split(' ');for(var i=0;i<w.length;i++)if(w[i].indexOf(nq)===0){s=1;break}if(s<0&&p.k.indexOf(nq)>=0)s=2}
   if(s>=0)r.push({n:p.n,t:p.t,s:s,l:p.n.length})});
  r.sort(function(a,b){return a.s-b.s||a.l-b.l||a.n.localeCompare(b.n,'ar')});
  return r.slice(0,limit||8)}
 window.ssMatch=match;
 function ensure(){if(box)return box;box=document.createElement('div');box.id='ss_box';box.setAttribute('role','listbox');box.style.cssText='position:fixed;z-index:99999;background:#fff;border:1px solid #8aa;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.2);max-height:300px;overflow:auto;display:none;direction:rtl;font-size:14px;min-width:200px';document.body.appendChild(box);
  box.addEventListener('mousedown',function(e){var r=e.target.closest('[data-ssi]');if(!r)return;e.preventDefault();pick(+r.getAttribute('data-ssi'))});return box}
 function hide(){if(box)box.style.display='none';items=[];act=-1}
 function isSearch(e){return e&&e.matches&&e.tagName==='INPUT'&&e.matches(SEL)&&!e.readOnly&&!e.disabled}
 function paint(){var b=ensure();b.innerHTML=items.map(function(x,i){return'<div data-ssi="'+i+'" role="option" style="padding:7px 12px;cursor:pointer;display:flex;justify-content:space-between;gap:12px;'+(i===act?'background:#dbeafe':'')+'"><span>'+h(x.n)+'</span><span style="color:#6b7;font-size:11px;white-space:nowrap">'+x.t+'</span></div>'}).join('')}
 function place(){if(!cur||!box)return;var r=cur.getBoundingClientRect();box.style.minWidth=Math.max(200,r.width)+'px';var left=Math.max(4,Math.min(r.left,window.innerWidth-box.offsetWidth-4));box.style.left=left+'px';var below=window.innerHeight-r.bottom;if(below<200&&r.top>below){box.style.top='';box.style.bottom=(window.innerHeight-r.top+2)+'px'}else{box.style.bottom='';box.style.top=(r.bottom+2)+'px'}}
 function show(el){cur=el;items=match(el.value,8);
  if(!items.length||nz(el.value)===nz(items[0].n)&&items.length===1){hide();return}
  act=-1;paint();box.style.display='block';place()}
 function fire(el,typing){/* يُطبّق الفلتر الحالي: المعالجات الحالية تسمع حدث change */
  keep={until:Date.now()+800,typing:!!typing,id:el.id,f:el.getAttribute('data-f'),ph:el.getAttribute('placeholder'),pos:el.selectionStart};
  el.dispatchEvent(new Event('change',{bubbles:true}))}
 function pick(i){var x=items[i];if(!x||!cur)return;var el=cur;hide();el.value=x.n;clearTimeout(tmr);fire(el)}
 document.addEventListener('input',function(e){var el=e.target;if(!isSearch(el)||e.isComposing)return;show(el);
  if(el.closest('#mbody,.modal,[data-nolive]'))return;/* داخل النوافذ: اقتراح فقط بلا إعادة رسم */
  clearTimeout(tmr);tmr=setTimeout(function(){if(document.activeElement===el)fire(el,true)},280)},true);
 document.addEventListener('focusin',function(e){if(isSearch(e.target)&&e.target.value&&nz(e.target.value).length)show(e.target)});
 document.addEventListener('keydown',function(e){if(!box||box.style.display==='none'||!cur||e.target!==cur)return;
  if(e.key==='ArrowDown'){act=Math.min(items.length-1,act+1);paint();e.preventDefault()}
  else if(e.key==='ArrowUp'){act=Math.max(0,act-1);paint();e.preventDefault()}
  else if(e.key==='Enter'&&act>=0){pick(act);e.preventDefault()}
  else if(e.key==='Escape'){hide()}},true);
 document.addEventListener('focusout',function(e){if(isSearch(e.target))setTimeout(function(){if(document.activeElement!==cur)hide()},120)});
 window.addEventListener('resize',hide);document.addEventListener('scroll',function(e){if(box&&box.style.display!=='none'&&!(e.target===box))place()},true);
 /* بعد كل رسم: أعد التركيز على الخانة التي كان المستخدم يكتب فيها (الرسم يستبدل الصفحة كلها) */
 (function(){var _r=render;render=function(){var o=_r.apply(this,arguments);
  if(keep&&Date.now()>keep.until)keep=null;
  if(keep){var k=keep;try{var el=k.id?document.getElementById(k.id):(k.f?document.querySelector('input[data-f="'+k.f+'"]'):(k.ph?document.querySelector('input[placeholder="'+k.ph+'"]'):null));
   var ae=document.activeElement;if(el&&isSearch(el)&&(!ae||ae===document.body||ae===el)){el.focus();var p=el.value.length;try{el.setSelectionRange(p,p)}catch(x){}if(k.typing)show(el);else hide()}}catch(x){}}
  return o}})();
})();
