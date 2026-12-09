/* ===== تنسيق الطباعة: ترويسة الشركة + عنوان التقرير + تاريخ الطباعة، جداول واضحة بصفوف متبادلة، تذييل برقم الصفحة ===== */
(function(){
var st=document.createElement('style');st.textContent='@page{size:A4;margin:12mm 10mm 14mm}'+
'.printhead{display:none}'+
'@media print{'+
'html,body{font-family:Cairo,Tajawal,Arial,sans-serif!important;font-size:11.5pt;color:#111!important;background:#fff!important}'+
'.printhead{display:block!important;margin:0 0 10px;padding:0 0 8px;border-bottom:3px double #17324d;text-align:center;page-break-after:avoid}'+
'.printhead .co{font:800 17pt Cairo,sans-serif;color:#17324d}.printhead .tt{font:700 13pt Cairo,sans-serif;margin-top:2px}.printhead .mt{display:flex;justify-content:space-between;font-size:9.5pt;color:#444;margin-top:4px}'+
'table{border-collapse:collapse!important;width:100%;page-break-inside:auto}thead{display:table-header-group}tfoot{display:table-footer-group}tr{page-break-inside:avoid}'+
'th{background:#17324d!important;color:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-weight:700;border:1px solid #17324d!important;padding:4px 6px!important}'+
'td{border:1px solid #b8c2cc!important;padding:3px 6px!important}tbody tr:nth-child(even) td{background:#f3f6f9!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
'tfoot td{background:#e4ebf2!important;font-weight:800;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
'.kpi{border:1px solid #b8c2cc!important;box-shadow:none!important;break-inside:avoid}.card{break-inside:avoid;border:1px solid #d5dde5!important}'+
'.tag{border:1px solid #888;background:#fff!important;color:#111!important}.hint{border:1px solid #ccc;background:#fff!important;color:#222!important}'+
'#navpad,.mfoot .btn,.impact{display:none!important}.pg-h{display:none!important}'+
'.printfoot{display:block!important;position:fixed;bottom:0;left:0;right:0;text-align:center;font-size:8.5pt;color:#666;border-top:1px solid #ccc;padding-top:3px}'+
'}.printfoot{display:none}';
document.head.appendChild(st);
var foot=document.createElement('div');foot.className='printfoot';document.body.appendChild(foot);
function mk(){var old=document.querySelector('.printhead');if(old)old.remove();var m=document.querySelector('#main');if(!m)return;var c=(S.cfg&&S.cfg.company)||{},t=(m.querySelector('.pg-h h2,h2')||{}).textContent||'';
 if(m.querySelector('.pc-h'))return;/* تقارير مركز الطباعة لها ترويسة خاصة */
 var d=document.createElement('div');d.className='printhead';d.innerHTML='<div class="co">'+h(c.name||'مقاول Pro')+'</div><div class="tt">'+h(t)+'</div><div class="mt"><span>تاريخ الطباعة: '+today()+'</span><span>أعدّه: '+h(S.user||'')+'</span></div>';m.insertBefore(d,m.firstChild);foot.textContent=(c.name||'مقاول Pro')+' — '+t+' — '+today()}
window.addEventListener('beforeprint',mk);window.addEventListener('afterprint',function(){var o=document.querySelector('.printhead');if(o)o.remove()})
})();
