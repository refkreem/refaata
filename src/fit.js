/* ===== لا تمرير أفقي على الكمبيوتر: الجدول الأعرض من الشاشة يُضغط، فإن لم يكفِ يتحول كل صف إلى بطاقة ===== */
(function(){var st=document.createElement('style');st.textContent=
 '.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}'+
 '@media screen and (min-width:900px){'+
 'main .tw.f1 th,main .tw.f1 td{padding:6px 4px;font-size:13px;min-width:0}main .tw.f1 .btn{padding:3px 6px;font-size:12px;margin:1px 0}main .tw.f1 td>span[style*=nowrap]{white-space:normal!important}'+
 'main .tw.f2 th,main .tw.f2 td{padding:5px 3px;font-size:12px}main .tw.f2 th.n{white-space:normal}'+
 'main .tw.f3 table,main .tw.f3 tbody,main .tw.f3 tfoot{display:block}main .tw.f3 thead{display:none}main .tw.f3 tr{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:4px 10px;padding:8px;border-bottom:2px solid var(--bd)}'+
 'main .tw.f3 td{display:block;border:0;padding:2px;font-size:13px;white-space:normal;min-width:0;overflow-wrap:anywhere}main .tw.f3 td[data-h]::before{content:attr(data-h);display:block;font-size:11px;color:var(--mut);font-weight:600}main .tw.f3 td:empty{display:none}main .tw.f3 input,main .tw.f3 select{max-width:100%}}';
 document.head.appendChild(st);
 function over(w){var t=w.querySelector('table');return t&&t.getBoundingClientRect().width>w.getBoundingClientRect().width+1}
 function heads(w){var H=[].map.call(w.querySelectorAll('thead th'),function(x){return x.textContent.trim()});w.querySelectorAll('tbody tr,tfoot tr').forEach(function(r){[].forEach.call(r.children,function(d,i){if(H[i]&&r.children.length===H.length)d.setAttribute('data-h',H[i])})})}
 function fit(){var L=document.querySelectorAll('main .tw');L.forEach(function(w){w.classList.remove('f1','f2','f3')});if(window.innerWidth<900)return;
  var A=[].filter.call(L,over);['f1','f2'].forEach(function(c){A.forEach(function(w){w.classList.add(c)});A=A.filter(over)});A.forEach(function(w){heads(w);w.classList.remove('f1','f2');w.classList.add('f3')})}
 window.fitTables=fit;var _r=render;render=function(){var o=_r.apply(this,arguments);try{fit()}catch(e){console.error(e)}return o};
 var tm;window.addEventListener('resize',function(){clearTimeout(tm);tm=setTimeout(fit,150)});
 document.addEventListener('toggle',function(e){if(e.target.tagName==='DETAILS')fit()},true)})();
