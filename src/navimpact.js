/* ===== أسهم تنقل عائمة + «أثر العملية» داخل نماذج الحركات ===== */
(function(){
/* --- أسهم: أعلى/أسفل/يمين/يسار + عودة --- */
var pad=document.createElement('div');pad.id='navpad';pad.className='noprint';
pad.innerHTML='<button data-nv="top" title="لأعلى الصفحة">⤒</button><button data-nv="up" title="لأعلى">▲</button><div><button data-nv="right" title="يمين">▶</button><button data-nv="left" title="يسار">◀</button></div><button data-nv="down" title="لأسفل">▼</button><button data-nv="bottom" title="لآخر الصفحة">⤓</button>';
var st=document.createElement('style');st.textContent='#navpad{position:fixed;inset-inline-start:10px;bottom:14px;z-index:55;display:flex;flex-direction:column;align-items:center;gap:3px;opacity:.88}#navpad button{width:38px;height:34px;border-radius:9px;border:1px solid var(--bd,#ccc);background:var(--surface,#fff);color:var(--navy,#17324d);font:700 16px Cairo,sans-serif;cursor:pointer;box-shadow:0 1px 5px rgba(0,0,0,.18);padding:0}#navpad button:active{transform:scale(.93)}#navpad div{display:flex;gap:3px}@media print{#navpad{display:none!important}}@media(max-width:520px){#navpad button{width:34px;height:30px}}.impact{margin-top:10px;border:1px dashed #6a8caf;border-radius:10px;padding:9px 11px;background:rgba(80,130,190,.08);font-size:14px;line-height:1.7}.impact b{font-weight:800}.impact .bd{color:#c0392b}.impact .wr{color:#b07800}.impact .gd{color:#1e7e4f}';
document.head.appendChild(st);document.body.appendChild(pad);
function scroller(horiz){var m=$('modal');if(m&&m.classList.contains('show')){var mb=m.querySelector('.mbody');if(horiz){var w=m.querySelector('.tw');return w||mb||m}return m}
 if(horiz){var c=document.elementFromPoint(innerWidth/2,innerHeight/2),w=c&&c.closest&&c.closest('.tw');if(w&&w.scrollWidth>w.clientWidth)return w;var all=[].slice.call(document.querySelectorAll('.tw')).filter(function(e){var r=e.getBoundingClientRect();return e.scrollWidth>e.clientWidth+4&&r.bottom>0&&r.top<innerHeight});return all[0]||window}return window}
pad.addEventListener('click',function(ev){var b=ev.target.closest('[data-nv]');if(!b)return;var k=b.dataset.nv,h=k==='left'||k==='right',el=scroller(h),isW=el===window,step=h?Math.max(200,(isW?innerWidth:el.clientWidth)*.6):Math.max(220,innerHeight*.7);
 if(k==='top'||k==='bottom'){var t=k==='top'?0:(isW?document.documentElement.scrollHeight:el.scrollHeight);isW?scrollTo({top:t,behavior:'smooth'}):el.scrollTo({top:t,behavior:'smooth'});return}
 var dx=h?(k==='left'?-step:step):0,dy=h?0:(k==='up'?-step:step);if(h&&document.dir!=='rtl'&&!/rtl/.test(getComputedStyle(document.body).direction)){}
 isW?scrollBy({left:dx,top:dy,behavior:'smooth'}):el.scrollBy({left:dx,top:dy,behavior:'smooth'})});
/* --- أثر العملية --- */
function box(){var mb=$('mbody');if(!mb)return null;var b=$('impact');if(!b){b=document.createElement('div');b.id='impact';b.className='impact';mb.appendChild(b)}return b}
function calc(){var m=$('modal');if(!m||!m.classList.contains('show')||!$('t_amt')){var o=$('impact');if(o)o.remove();return}
 var title=(m.querySelector('.mhead span')||{}).textContent||'',amt=num(v$('t_amt'));var inn=/تحصيل|إيراد|دفعة مستلمة/.test(title),pid=$('t_proj')?v$('t_proj'):'',acc=$('f_acc')?v$('f_acc'):'',pm=$('f_pm')?v$('f_pm'):'',d=$('t_date')?v$('t_date'):'',L=[],rt=!!($('t_ret')&&$('t_ret').checked);
 if(!(amt>0)){var o=$('impact');if(o)o.remove();return}
 if(rt){L.push(['gd','✔ مرتجع: يُنقص '+(pid?'تكلفة «'+h(pname(pid))+'»':'المصروفات العامة')+' بمقدار <b>'+fmt(amt)+'</b> ولا يُحسب إيرادًا']);inn=true}
 else if(inn){L.push(['gd','✔ يُحسب كإيراد/تحصيل'+(pid?' على «'+h(pname(pid))+'»':'')+' بمبلغ <b>'+fmt(amt)+'</b>'+(pid?' ويرفع ما حُصّل من العميل':'')]);}
 else if(/مصروف/.test(title)||/فاتورة مشتريات/.test(title)||/سداد|مقاول|مورد/.test(title)){
  if(/فاتورة مشتريات/.test(title)&&!pid)L.push(['gd','📦 بلا مشروع ← تدخل المخزن ولا تُحمَّل تكلفة الآن؛ تُحمَّل على المشاريع عند الصرف من المخزن']);
  else if(pid&&!/سداد/.test(title))L.push(['gd','✔ تُحمَّل كتكلفة على «'+h(pname(pid))+'» فتنقص ربحيته بمقدار <b>'+fmt(amt)+'</b>']);
  else if(!pid&&/مصروف/.test(title))L.push(['wr','⚠ مصروف عام: لن يُحمَّل على أي مشروع (يظهر في المصروفات العامة فقط). إن كان لمشروع فالصحيح اختيار المشروع']);
  if(/سداد/.test(title))L.push(['gd','✔ السداد يخفض المستحق للجهة بمبلغ <b>'+fmt(amt)+'</b> ولا يُعدّ تكلفة جديدة']);}
 if(acc){var a=S.accounts.filter(function(x){return x.id===acc})[0];if(a){var bal=accStats(a).bal,nb=inn?bal+amt:bal-amt;L.push([nb<-0.5?'bd':'gd',(nb<-0.5?'❌ ':'✔ ')+'رصيد «'+h(a.name)+'»: '+fmt(bal)+' ← <b>'+fmt(nb)+'</b>'+(nb<-0.5?' — الرصيد لا يكفي. الصحيح: اختر حسابًا آخر أو سجّل تحويلًا/إيداعًا للحساب أولًا':'')])}}
 else if(pm!=='آجل'&&$('f_acc'))L.push(['wr','⚠ لم تختر حساب الخزينة/البنك: لن يتغير أي رصيد نقدي. الصحيح: اختر الحساب '+(inn?'الذي استلم المبلغ':'الذي خرج منه المبلغ')]);
 if(d&&d>today())L.push(['wr','⚠ التاريخ في المستقبل ('+h(d)+'): سيدخل تقارير فترة لم تأتِ بعد. الصحيح: تاريخ حدوثها الفعلي']);
 var b=box();if(b)b.innerHTML='<b>📌 أثر هذه العملية:</b><br>'+L.map(function(x){return'<div class="'+x[0]+'">'+x[1]+'</div>'}).join('')}
document.addEventListener('input',function(e){if(e.target&&e.target.closest&&e.target.closest('#modal'))calc()});document.addEventListener('change',function(e){if(e.target&&e.target.closest&&e.target.closest('#modal'))calc()});
new MutationObserver(function(){if($('modal')&&$('modal').classList.contains('show'))setTimeout(calc,60)}).observe($('modal'),{childList:true})
})();
