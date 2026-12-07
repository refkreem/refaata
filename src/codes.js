/* ===== فهرس الأكواد: كود ثابت لكل مشروع / مقاول باطن / مورد / عامل / موظف / عميل / بند مصروف / نوع إيراد ===== */
var CODE_KINDS=[['prj','مشروع'],['con','مقاول باطن'],['sup','مورد'],['wrk','عامل'],['stf','موظف'],['cus','عميل'],['exp','بند مصروف'],['rev','نوع إيراد']];
var CODE_PRE={con:'م',sup:'ر',wrk:'ع',stf:'و',cus:'ك',exp:'ص',rev:'إ'};
function codeMaps(){S.cfg.supCodes=S.cfg.supCodes||{};S.cfg.catCodes=S.cfg.catCodes||{};S.cfg.revCodes=S.cfg.revCodes||{}}
function codeRows(){codeMaps();var R=[];S.projects.forEach(function(p){R.push({k:'prj',key:p.id,code:p.code||'',name:p.name,sub:p.client||''})});
 (S.cfg.contractors||[]).forEach(function(c){R.push({k:'con',key:c.id,code:c.code||'',name:c.name,sub:c.trade||''})});
 (S.cfg.suppliers||[]).forEach(function(n){R.push({k:'sup',key:n,code:S.cfg.supCodes[n]||'',name:n,sub:''})});
 (S.cfg.workers||[]).forEach(function(w){R.push({k:'wrk',key:w.name,code:w.code||'',name:w.name,sub:w.trade||w.job||''})});
 (S.cfg.staff||[]).forEach(function(s){R.push({k:'stf',key:s.name,code:s.code||'',name:s.name,sub:s.job||''})});
 (S.cfg.customers||[]).forEach(function(c){R.push({k:'cus',key:c.id,code:c.code||'',name:c.name,sub:c.contact||''})});
 (S.cfg.ecats||[]).forEach(function(n){R.push({k:'exp',key:n,code:S.cfg.catCodes[n]||'',name:n,sub:S.cfg.coaMap&&S.cfg.coaMap['D:'+n]?'حساب تكلفة '+S.cfg.coaMap['D:'+n]:''})});
 (S.cfg.rcats||[]).forEach(function(n){R.push({k:'rev',key:n,code:S.cfg.revCodes[n]||'',name:n,sub:''})});return R}
function codeSet(r,code){codeMaps();if(r.k==='prj'){var p=proj(r.key);if(p)p.code=code}else if(r.k==='con'){var c=S.cfg.contractors.filter(function(x){return x.id===r.key})[0];if(c)c.code=code}else if(r.k==='sup')S.cfg.supCodes[r.key]=code;else if(r.k==='wrk'){var w=S.cfg.workers.filter(function(x){return x.name===r.key})[0];if(w)w.code=code}else if(r.k==='stf'){var s=S.cfg.staff.filter(function(x){return x.name===r.key})[0];if(s)s.code=code}else if(r.k==='cus'){var u=S.cfg.customers.filter(function(x){return x.id===r.key})[0];if(u)u.code=code}else if(r.k==='exp')S.cfg.catCodes[r.key]=code;else if(r.k==='rev')S.cfg.revCodes[r.key]=code}
/* يعطي كودًا لكل من لا كود له (تسلسل لكل بادئة) — لا يغيّر كودًا موجودًا؛ يعيد true إن تغيّر شيء */
function allCodes(){var R=codeRows(),ch=false,mx={};R.forEach(function(r){var m=/^(.+)-(\d+)$/.exec(r.code||'');if(m&&CODE_PRE[r.k]===m[1])mx[r.k]=Math.max(mx[r.k]||0,+m[2])});
 R.forEach(function(r){if(r.code||r.k==='prj')return;mx[r.k]=(mx[r.k]||0)+1;codeSet(r,CODE_PRE[r.k]+'-'+('00'+mx[r.k]).slice(-3));ch=true});return ch}
(function(){var _e=pjEnsureCodes;pjEnsureCodes=async function(){await _e.apply(this,arguments);if(isFin()&&allCodes())await saveCfg()}})();
(function(){var _s=saveCfg;saveCfg=async function(){try{allCodes()}catch(e){}return _s.apply(this,arguments)}})();
function codeOf(kind,key){var r=codeRows().filter(function(x){return x.k===kind&&x.key===key})[0];return r?r.code:''}
MENU.push(['codes','🔢','فهرس الأكواد','fin','المالية والمحاسبة']);
S.cd=S.cd||{k:'',q:''};
VIEWS.codes=function(){if(!isFin())return pg('فهرس الأكواد','','<div class="empty">هذه الشاشة للمحاسب أو المدير.</div>');var R=codeRows(),q=boqNorm(S.cd.q||''),cnt={};R.forEach(function(r){cnt[r.k]=(cnt[r.k]||0)+1});
 var L=R.filter(function(r){return(!S.cd.k||r.k===S.cd.k)&&(!q||boqNorm(r.code+' '+r.name+' '+r.sub).indexOf(q)>=0)}),kn={};CODE_KINDS.forEach(function(x){kn[x[0]]=x[1]});
 var miss=R.filter(function(r){return!r.code}).length;
 var tabs='<div class="tabs noprint" style="margin-bottom:10px"><button class="btn'+(S.cd.k?'':' p')+'" data-a="codeK" data-p="">الكل ('+R.length+')</button>'+CODE_KINDS.map(function(x){return'<button class="btn'+(S.cd.k===x[0]?' p':'')+'" data-a="codeK" data-p="'+x[0]+'">'+x[1]+' ('+(cnt[x[0]]||0)+')</button>'}).join('')+'</div>';
 return pg('فهرس الأكواد','<button class="btn" data-a="codeXl">⬇ Excel</button><button class="btn" data-a="print">🖨 طباعة</button>','<div class="hint">لكل جهة كود ثابت يُعطى تلقائيًا: <b>م-</b> مقاول باطن، <b>ر-</b> مورد، <b>ع-</b> عامل، <b>و-</b> موظف، <b>ك-</b> عميل، <b>ص-</b> بند مصروف، <b>إ-</b> نوع إيراد، وأرقام المشاريع <b>٢٦-١</b>. الأكواد لا تتغير بتغيير الاسم، ويمكنك تعديل أي كود يدويًا.'+(miss?' <b>'+miss+'</b> بلا كود — تُعطى عند فتح التطبيق التالي أو اضغط «ترقيم الناقص».':'')+'</div>'+tabs+'<div class="flt noprint"><input id="cd_q" placeholder="بحث بالكود أو الاسم" value="'+h(S.cd.q||'')+'">'+(miss?'<button class="btn p" data-a="codeFill">ترقيم الناقص ('+miss+')</button>':'')+'</div>'+
  tbl([{h:'الكود'},{h:'الاسم'},{h:'النوع'},{h:'تفاصيل'},{h:''}],L.map(function(r){return[r.code?'<b>'+h(r.code)+'</b>':'<span class="mut">—</span>',h(r.name),kn[r.k],h(r.sub),'<button class="btn sm noprint" data-a="codeEdit" data-p="'+r.k+'|'+h(r.key)+'">تعديل الكود</button>']}),{empty:'لا نتائج'}))};
document.addEventListener('change',function(ev){var e=ev.target;if(e&&e.id==='cd_q'){S.cd.q=e.value;render()}});
ACT.codeK=function(k){S.cd.k=k||'';render()};
ACT.codeFill=async function(){if(allCodes()){await saveCfg();render();toast('تم ترقيم الناقص')}};
ACT.codeEdit=async function(p){var i=String(p).indexOf('|'),k=p.slice(0,i),key=p.slice(i+1),r=codeRows().filter(function(x){return x.k===k&&x.key===key})[0];if(!r)return;var nv=prompt('الكود الجديد لـ «'+r.name+'»',r.code);if(nv==null)return;nv=String(nv).trim();if(!nv){toast('الكود لا يكون فارغًا');return}if(codeRows().some(function(x){return x.code===nv&&!(x.k===k&&x.key===key)})){toast('الكود مستخدم لجهة أخرى');return}codeSet(r,nv);if(k==='prj'){var pr=proj(key);if(pr)await dbSet('projects',pr)}else await saveCfg();render()};
ACT.codeXl=function(){var kn={};CODE_KINDS.forEach(function(x){kn[x[0]]=x[1]});var L=codeRows().filter(function(r){return!S.cd.k||r.k===S.cd.k});xlExport('CodesIndex',[xlSheetFromRes({title:'فهرس الأكواد',cols:[{h:'الكود'},{h:'الاسم'},{h:'النوع'},{h:'تفاصيل'}],rows:L.map(function(r){return[r.code,r.name,kn[r.k],r.sub]})},'تاريخ الإصدار: '+today()+'  |  أعدّه: '+(S.user||''))])};
