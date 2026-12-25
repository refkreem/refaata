/* ===== ربط التكاليف بالمقايسة: كل تكلفة بلا بند تُجمَّع حسب وصفها، ويُقترح لها بند (أو البند الرئيس لمجموعتها)، ويُطبَّق الربط دفعة واحدة ===== */
/* المبدأ: لا إجبار — الاقتراح اختياري، وكل صف يمكن تغيير بنده أو تركه بلا بند. المبلغ والتاريخ والخزينة والمشروع لا تتغير، يتغير البند فقط. */
function lkFlt(){var f=(S.lf.lk=S.lf.lk||{});return f}
function lkSt(){S.lk=S.lk||{sel:{},chk:{}};return S.lk}
function lkText(a){var t=a.t,r=a.ref||{},l;switch(t.type){case'purchase':l=(t.lines||[])[r.i]||{};return String(l.item||l.name||t.cat||'');case'sub':l=(t.lines||[])[r.i]||{};return String(l.name||'');case'labor':return String((t.rows&&t.rows[r.i]&&t.rows[r.i].work)||t.category||'');case'stock':return String(t.item||'');default:return String(t.desc||t.category||'')}}
var LK_TYPE={purchase:['p','مشتريات'],sub:['s','مقاول باطن'],labor:['l','عمالة'],stock:['k','صرف مخزن'],expense:['e','مصروف']};
/* حركات السجل المجمّع: «البند» المكتوب في الشيت هو المجموعة، بدل مئات الأوصاف المتفرقة */
function lkBand(t){return(t.imp_batch||'').indexOf('سجل مجمّع')===0?String(t.work||'').trim():''}
function lkAtoms(pid){return costAtoms({project:pid}).filter(function(a){return a.sub!=='فرق غير موزع على سطور'&&a.group!=='رواتب'&&LK_TYPE[a.t.type]})}
function lkModel(pid){var A=lkAtoms(pid),L=[],U=[],G={};A.forEach(function(a){if(a.boq_id&&boqItem(pid,a.boq_id))L.push(a);else U.push(a)});
 var byDesc=lkFlt().m==='desc';U.forEach(function(a){var w=byDesc?'':lkBand(a.t),sh=costShare(a.t),ty=w?({purchase:['p','مشتريات'],labor:['l','عمالة'],sub:['s','مقاول باطن']}[sh]||['e','مصروف']):LK_TYPE[a.t.type],tx=lkText(a).trim(),sec=csOfAtom(a),k=w?ty[0]+'|#'+boqKey(w)+'|'+sec:ty[0]+'|'+(boqKey(tx)||'(بلا وصف)'),g=G[k]||(G[k]={k:k,txt:w||tx||'(بلا وصف)',type:ty[1],n:0,amt:0,atoms:[],ind:0,band:w?1:0,sec:sec,ex:[]});if(w){if(sec===CS_OVH)g.ind=1;if(tx&&g.ex.length<3&&g.ex.indexOf(tx)<0)g.ex.push(tx)}g.n++;g.amt+=a.amount;g.atoms.push(a);if(a.t.type==='expense'&&typeof indKey==='function'&&indKey(a.t.category))g.ind=1});
 var gl=Object.keys(G).map(function(k){var g=G[k];g.amt=r2(g.amt);return g}).sort(function(a,b){return b.amt-a.amt});
 return{all:A,linked:L,unl:U,groups:gl,totL:r2(sum(L,function(a){return a.amount})),totU:r2(sum(U,function(a){return a.amount}))}}
function lkSuggest(pid,g){var m=((S.cfg.boqLinkMap||{})[pid]||{})[g.k];if(m&&boqItem(pid,m))return{id:m,how:'learn'};if(g.ind)return{id:'',how:'ind'};var tx=g.txt==='(بلا وصف)'?'':g.txt;if(!tx)return{id:'',how:''};
 var a=typeof ngSug==='function'?ngSug(pid,tx):'';if(a)return{id:a,how:'item'};var b=typeof ledMainItem==='function'?ledMainItem(pid,tx):'';if(b)return{id:b,how:'group'};return{id:'',how:''}}
/* يُحدَّد تلقائيًا ما سبق ربطه أو طابق وصفه بندًا؛ «أول بند في القسم» ومجموعات الشيت اقتراح يحتاج قرارك */
function lkAuto(g,sg){return!!sg.id&&(sg.how==='learn'||(sg.how==='item'&&!g.band))}
var LK_HOW={learn:['g','محفوظ من ربط سابق'],item:['g','بند مطابق'],group:['w','البند الرئيس لمجموعته'],ind:['','غير مباشر بطبيعته'],'':['','لا اقتراح']};
VIEWS.boqlink=function(){var f=lkFlt(),st=lkSt(),P=S.projects.filter(function(p){return(p.boq||[]).length});
 if(!P.length)return pg('ربط التكاليف بالمقايسة','','<div class="empty">لا توجد مشاريع بها مقايسة. حمّل المقايسة أولًا.</div>');
 if(!f.pid||!P.some(function(p){return p.id===f.pid}))f.pid=P[0].id;var pid=f.pid,M=lkModel(pid),tot=M.totL+M.totU,pc=tot>0?Math.round(M.totL/tot*100):0;
 var q=boqNorm(f.q||''),G=M.groups.filter(function(g){return!q||boqNorm(g.txt+' '+g.type).indexOf(q)>=0}),shown=G.slice(0,120);
 var by={};M.unl.forEach(function(a){var n=LK_TYPE[a.t.type][1];by[n]=(by[n]||0)+a.amount});
 var kp='<div class="grid g4" style="margin-bottom:12px">'+kpi('إجمالي تكلفة المشروع',fmt(tot))+kpi('مربوط ببنود المقايسة',fmt(M.totL),pc+'%','good')+kpi('بلا بند',fmt(M.totU),Object.keys(by).map(function(k){return k+' '+fmt(by[k])}).join(' · '),M.totU>0.5?'warn':'good')+kpi('مجموعات تنتظر ربطًا',M.groups.length)+'</div>';
 var hint='<div class="hint w" style="margin-bottom:10px">❌ الخطأ: تكلفة بلا بند.<br>⚠ لماذا يضر: لا تظهر في تحليل البند ولا ينبّه تجاوزُ ميزانيته، فيبدو البند أرخص مما هو.<br>✔ الصحيح: اربطها ببنده (أو اتركها بلا بند عن قصد). المبلغ والتاريخ والخزينة لا تتغير، يتغير البند فقط، ويُحفظ اختيارك لتُقترح نفس الأصناف تلقائيًا مستقبلًا.</div>';
 var rows=shown.map(function(g){var sg=lkSuggest(pid,g),sel=st.sel[g.k]!=null?st.sel[g.k]:sg.id,chk=st.chk[g.k]!=null?st.chk[g.k]:lkAuto(g,sg),hw=LK_HOW[sg.how]||LK_HOW[''],tr=(typeof boqInfo==='function'?boqInfo(g.txt==='(بلا وصف)'?'':g.txt).cat:'')||'—';
  return{a:'',c:['<input type="checkbox" class="lk_c" data-k="'+h(g.k)+'"'+(chk?' checked':'')+'>',h(g.txt)+(g.ex&&g.ex.length?'<br><small class="mut">'+g.ex.map(function(x){return h(x.slice(0,60))}).join(' · ')+'</small>':''),'<span class="tag">'+g.type+'</span>',g.n,'<b>'+fmt(g.amt)+'</b>',h(g.band?g.sec:tr),'<span class="tag '+hw[0]+'">'+hw[1]+'</span>','<select class="lk_sel" data-k="'+h(g.k)+'" style="max-width:260px">'+boqOpts(pid,sel)+'</select>']}});
 var bar='<div class="flt noprint"><select data-f="lk.pid">'+opts(P,pid,function(p){return p.id},function(p){return p.name})+'</select><input data-f="lk.q" value="'+h(f.q||'')+'" placeholder="🔍 ابحث في وصف التكلفة..."> <select data-f="lk.m"><option value="">تجميع حسب بند الشيت</option><option value="desc"'+(f.m==='desc'?' selected':'')+'>تجميع حسب وصف الحركة (تفصيلي)</option></select> <button class="btn p" data-a="lkApply">✔ تطبيق المحدد</button> <button class="btn" data-a="lkAll" data-p="1">تحديد المقترحات</button> <button class="btn" data-a="lkAll" data-p="0">إلغاء التحديد</button></div>';
 return pg('ربط التكاليف بالمقايسة','',kp+hint+bar+(M.groups.length?tbl([{h:''},{h:'وصف التكلفة'},{h:'النوع'},{h:'عدد',n:1},{h:'المبلغ',n:1},{h:'مجموعة الأعمال'},{h:'الاقتراح'},{h:'البند (اتركه فارغًا لو لا يخصه)'}],rows)+(G.length>shown.length?'<div class="hint">يُعرض أكبر '+shown.length+' مجموعة من '+G.length+' — استخدم البحث لإظهار الباقي.</div>':''):'<div class="empty">كل تكاليف هذا المشروع مربوطة ببنود المقايسة ✔</div>'))};
document.addEventListener('change',function(ev){var e=ev.target;if(!e.classList)return;var st=lkSt();if(e.classList.contains('lk_sel')){st.sel[e.getAttribute('data-k')]=e.value;if(e.value)st.chk[e.getAttribute('data-k')]=true;var c=document.querySelector('.lk_c[data-k="'+e.getAttribute('data-k').replace(/"/g,'\\"')+'"]');if(c&&e.value)c.checked=true}else if(e.classList.contains('lk_c'))st.chk[e.getAttribute('data-k')]=e.checked});
ACT.lkAll=function(on){var st=lkSt(),pid=lkFlt().pid,M=lkModel(pid);M.groups.forEach(function(g){st.chk[g.k]=on==='1'?!!(st.sel[g.k]!=null?st.sel[g.k]:lkSuggest(pid,g).id):false});render()};
function lkSetBoq(a,to){var t=a.t,r=a.ref||{};if(t.boq_general)t.boq_general=0;if(t.type==='purchase'||t.type==='sub'){if(t.lines&&t.lines[r.i])t.lines[r.i].boq_id=to}else if(t.type==='labor'){if(t.rows&&t.rows[r.i])t.rows[r.i].boq_id=to;else t.boq_id=to}else{t.boq_id=to;if(t.type==='expense'){if(to)delete t.indirect;t.unclassified=0}}}
ACT.lkApply=async function(){var pid=lkFlt().pid,st=lkSt(),M=lkModel(pid),W=[];
 M.groups.forEach(function(g){var sg=lkSuggest(pid,g),to=st.sel[g.k]!=null?st.sel[g.k]:sg.id,ck=st.chk[g.k]!=null?st.chk[g.k]:lkAuto(g,sg);if(ck&&to&&boqItem(pid,to))W.push({g:g,to:to})});
 if(!W.length){toast('لا توجد مجموعات محددة بها بند — اختر بندًا للصف أو حدّد المقترحات');return}
 var cl=typeof closedBlock==='function',tot=0,n=0,skip=0,T={},by={};
 W.forEach(function(w){w.g.atoms.forEach(function(a){if(cl&&closedBlock(a.t.date)){skip++;return}tot+=a.amount;n++;by[w.to]=(by[w.to]||0)+a.amount})});
 if(!n){toast('كل الحركات المحددة في فترة مقفلة');return}
 var top=Object.keys(by).sort(function(a,b){return by[b]-by[a]}).slice(0,5).map(function(k){return'• '+boqItem(pid,k).name+': '+fmt(by[k])}).join('\n');
 if(!confirm('❌ الخطأ: '+W.length+' مجموعة تكلفة ('+n+' سطر، '+fmt(tot)+') بلا بند مقايسة.\n⚠ لماذا يضر: لا تظهر في تحليل البنود ولا في ضبط التكلفة.\n✔ الصحيح: ستُربط بالبنود التالية (المبلغ والتاريخ والخزينة لا تتغير):\n'+top+(skip?'\n(ستُتخطى '+skip+' سطر في فترة مقفلة)':'')+'\nمتابعة؟'))return;
 var bk={},A=[];W.forEach(function(w){w.g.atoms.forEach(function(a){if(cl&&closedBlock(a.t.date))return;if(!bk[a.t.id]){bk[a.t.id]=JSON.stringify(a.t);A.push(a.t)}lkSetBoq(a,w.to)})});
 A.forEach(function(t){t.updated=new Date().toISOString()});
 if(!await dbSetMany('txs',A)){A.forEach(function(t){var o=JSON.parse(bk[t.id]);Object.keys(t).forEach(function(q){delete t[q]});Object.assign(t,o)});toast('تعذّر الحفظ — لم يتغير شيء');return}
 S.cfg.boqLinkMap=S.cfg.boqLinkMap||{};S.cfg.boqLinkMap[pid]=S.cfg.boqLinkMap[pid]||{};W.forEach(function(w){S.cfg.boqLinkMap[pid][w.g.k]=w.to});try{await saveCfg()}catch(e){}
 st.sel={};st.chk={};if(typeof perfClear==='function')perfClear();toast('رُبط '+n+' سطر ('+fmt(tot)+') ببنود المقايسة'+(skip?' — تُخطّي '+skip+' في فترة مقفلة':''));render()};
MENU.push(['boqlink','🔗','ربط التكاليف بالمقايسة','fin','hide']);
