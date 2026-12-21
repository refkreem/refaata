/* ===== تسجيل سريع من الموقع: صرف من العهدة أو طلب للمكتب (مستخلص/طلب شراء) — كل قيد معلّق حتى يعتمده المكتب ===== */
S.qx={kind:'buy',mode:'cust',v:{},lines:[{}],busy:false,photos:[],edit:'',f:'pending'};
var QX_KINDS=[['buy','🛒','مشتريات بأصناف'],['exp','🧾','مصروف / نثرية'],['con','🤝','دفعة مقاول'],['adv','👷','سلفة عامل']];
var QX_CATS=['نقل وانتقالات','أدوات ومعدات','وقود','إعاشة وضيافة','ورش ومصنعيات','إكراميات','أخرى'];
var QX_N={buy:'مشتريات',exp:'مصروف',con:'دفعة مقاول',adv:'سلفة'};
function qxRead(){var v={};['date','proj','acc','amt','desc','sup','cat','con','wrk','pm'].forEach(function(k){var e=$('qx_'+k);if(e)v[k]=e.value});return v}
function qxLines(){var r=[];document.querySelectorAll('#qx_lines .qxl').forEach(function(e){var g=function(c){var x=e.querySelector('.'+c);return x?x.value:''};r.push({item:g('qi'),unit:g('qu'),qty:g('qq'),price:g('qp'),boq:g('qb')})});return r}
function qxSync(){S.qx.v=Object.assign(S.qx.v,qxRead());if($('qx_lines'))S.qx.lines=qxLines()}
function qxRecentProj(){var seen={},o=[];S.txs.slice().sort(function(a,b){return(b.at||'')>(a.at||'')?1:-1}).forEach(function(t){if(t.project_id&&!seen[t.project_id]&&proj(t.project_id)&&o.length<5){seen[t.project_id]=1;o.push(t.project_id)}});return o}
function qxAccs(){return S.accounts.filter(function(a){return a.cust||/عصام/.test(a.name||'')}).concat(S.accounts.filter(function(a){return!(a.cust||/عصام/.test(a.name||''))}))}
function qxFind(id){return S.txs.filter(function(t){return t.id===id})[0]}
function qxTot(L){return r2(sum(L,function(l){return num(l.qty)*num(l.price)}))}
ACT.qxKind=function(k){qxSync();S.qx.kind=k;render()};
ACT.qxMode=function(m){qxSync();S.qx.mode=m;render()};
ACT.qxProj=function(id){qxSync();S.qx.v.proj=id;render()};
ACT.qxAddLine=function(){qxSync();S.qx.lines.push({});render()};
ACT.qxDelLine=function(i){qxSync();S.qx.lines.splice(+i,1);if(!S.qx.lines.length)S.qx.lines=[{}];render()};
ACT.qxPhoto=async function(){var fs=Array.prototype.slice.call($('qx_ph').files||[]);for(var f of fs){if(S.qx.photos.length>=3){toast('الحد 3 مرفقات');break}S.qx.photos.push(await srShrink(f))}$('qx_pc').textContent=S.qx.photos.length+' مرفق'};
ACT.qxFlt=function(k){S.qx.f=k;render()};
ACT.qxCancel=function(){S.qx.edit='';S.qx.v={};S.qx.lines=[{}];S.qx.photos=[];render()};
ACT.qxSend=async function(){if(S.qx.busy)return;qxSync();var d=S.qx.v,k=S.qx.kind,req=S.qx.mode==='req',ed=S.qx.edit?qxFind(S.qx.edit):null;
 if(!d.proj&&k!=='adv'){toast('اختر المشروع');return}if(!req&&!d.acc){toast('اختر الخزنة / العهدة');return}
 var L=S.qx.lines.filter(function(l){return String(l.item||'').trim()||num(l.qty)||num(l.price)}).map(function(l){return{item:String(l.item||'').trim(),unit:l.unit||'',qty:num(l.qty),price:num(l.price),boq_id:l.boq||null}});
 var base={date:d.date||today(),account_id:req?'':d.acc,pay_method:'نقدي',src:'quick',qk:k,req:req?1:0,project_id:d.proj||null},o,amt;
 if(k==='buy'||k==='con'){if(!L.length){toast('أضف صنفًا واحدًا على الأقل');return}if(L.some(function(l){return!l.item||!(l.qty>0)||!(l.price>0)})){toast('كل سطر يحتاج بيانًا وكمية وسعرًا');return}amt=qxTot(L)}
 else{amt=r2(num(d.amt));if(!(amt>0)){toast('اكتب المبلغ');return}}
 if(k==='buy'){if(!String(d.sup||'').trim()){toast('اكتب المورد / المحل');return}
  o=Object.assign(base,{type:'purchase',cat:d.cat||(S.cfg.pcats||[])[0]||'',supplier:d.sup.trim(),lines:L,total:amt,paid:req?0:amt,paid_set:true,vat:0,deal:'تمت بالكامل',desc:(d.desc||'').trim(),photos:S.qx.photos.slice()})}
 else if(k==='exp'){if(!String(d.desc||'').trim()){toast('اكتب البيان');return}
  o=Object.assign(base,{type:'expense',site:1,amount:amt,desc:d.desc.trim(),category:d.cat||'مصروفات موقع',supplier:(d.sup||'').trim(),unclassified:1,photos:S.qx.photos.slice()})}
 else if(k==='con'){if(!d.con){toast('اختر المقاول');return}
  o=Object.assign(base,{type:'payment',kind:'contractor',party_id:d.con,amount:amt,items:L,from_custody:(!req&&accIsCust(d.acc))?1:0,desc:(d.desc||'').trim()||'دفعة مقاول من الموقع'})}
 else{var nm=String(d.wrk||'').trim();if(!nm){toast('اكتب اسم العامل');return}
  o=Object.assign(base,{type:'adv',kind:'worker',party:nm,amount:amt,desc:(d.desc||'').trim()||'سلفة عامل'})}
 if(typeof closedBlock==='function'&&closedBlock(o.date)){toast('الفترة مقفلة حتى '+S.cfg.closedTo);return}
 o.dkey=['q',k,o.req,o.date,amt,o.project_id||'',o.party_id||o.party||o.supplier||'',o.desc||'',L.length].join('|');
 if(S.txs.some(function(t){return t.dkey===o.dkey&&t.status!=='rejected'&&(!ed||t.id!==ed.id)})){toast('هذا القيد مسجّل من قبل (منع التكرار)');return}
 if(ed){o.id=ed.id;o.by=ed.by;o.at=ed.at;o.edited_by=S.user;o.edited_at=new Date().toISOString()}else{o.id=uid();o.by=S.user;o.at=new Date().toISOString()}
 o.status='pending';o.updated=new Date().toISOString();
 S.qx.busy=true;try{if(!await dbSet('txs',o))return;if(ed)S.txs=S.txs.map(function(x){return x.id===o.id?o:x});else S.txs.push(o);if(ensureReg(o))await saveCfg();
  S.qx.photos=[];S.qx.edit='';S.qx.lines=[{}];S.qx.v={date:d.date,proj:d.proj,acc:d.acc,cat:d.cat,con:d.con};toast((ed?'✔ حُفظ التعديل: ':'✔ سُجّل ومعلّق لاعتماد المكتب: ')+fmt(amt));render()}finally{S.qx.busy=false}};
ACT.qxEdit=function(id){var x=qxFind(id);if(!x)return;if(x.status!=='pending'&&!isFin()){toast('القيد معتمد — لا يمكن تعديله');return}
 S.qx.kind=x.qk||(x.type==='purchase'?'buy':x.type==='payment'?'con':x.type==='adv'?'adv':'exp');S.qx.mode=x.req?'req':'cust';S.qx.edit=id;S.qx.photos=(x.photos||[]).slice();
 S.qx.lines=((x.lines||x.items||[]).map(function(l){return{item:l.item,unit:l.unit,qty:l.qty,price:l.price,boq:l.boq_id||''}}));if(!S.qx.lines.length)S.qx.lines=[{}];
 S.qx.v={date:x.date,proj:x.project_id||'',acc:x.account_id||'',amt:x.amount,desc:/^(دفعة مقاول من الموقع|سلفة عامل)$/.test(x.desc||'')?'':(x.desc||''),sup:x.supplier||'',cat:x.category||x.cat||'',con:x.party_id||'',wrk:x.party||''};render();window.scrollTo(0,0)};
ACT.qxDel=async function(id){var x=qxFind(id);if(!x)return;if(x.status!=='pending'&&!isFin()){toast('القيد معتمد — لا يمكن حذفه');return}if(x.status!=='pending'){ACT.txDel(id);return}if(!confirm('حذف هذا القيد؟'))return;if(await dbDel('txs',id)){S.txs=S.txs.filter(function(t){return t.id!==id});if(S.qx.edit===id)S.qx.edit='';toast('حُذف');render()}};
ACT.qxRej=async function(id){var x=qxFind(id);if(!x)return;x.status='rejected';x.rejected_by=S.user;if(await dbSet('txs',x)){toast('رُفض القيد');render()}};
async function qxApprove(x,acc,pm,ref,credit){x.status='approved';x.approved_by=S.user;if(acc!=null){x.account_id=acc;x.pay_method=pm||'نقدي';x.ref=ref||'';if(x.type==='purchase')x.paid=credit?0:x.total;if(x.type==='payment')x.from_custody=accIsCust(acc)?1:0}return await dbSet('txs',x)}
ACT.qxOk=async function(id){var x=qxFind(id);if(!x)return;
 if(x.req&&!x.account_id){var buy=x.type==='purchase';modal('اعتماد وصرف من المكتب — '+fmt(x.amount||x.total),'<div class="fg">'+(buy?fld('السداد','<select id="qp_c"><option value="0">صرف الآن</option><option value="1">اعتماد آجل للمورد (بدون صرف)</option></select>','full'):'')+payBlock(null,'',0,true)+'</div>',
  {save:async function(){var cr=buy&&v$('qp_c')==='1',ac=v$('f_acc');if(!cr&&!ac){toast('اختر الخزينة / البنك');return false}if(await qxApprove(x,cr?'':ac,v$('f_pm'),v$('f_ref'),cr)){toast('اعتُمد');render();return true}return false}});return}
 if(await qxApprove(x)){toast('اعتُمد');render()}};
ACT.qxOkAll=async function(){var L=S.txs.filter(function(x){return x.src==='quick'&&x.status==='pending'&&!(x.req&&!x.account_id)});if(!L.length){toast('لا يوجد معلّق من العهدة (الطلبات تُعتمد واحدًا واحدًا لتحديد الصرف)');return}if(!S.qx.ok2){S.qx.ok2=1;toast('اضغط مرة أخرى لاعتماد '+L.length+' قيد من العهدة');setTimeout(function(){S.qx.ok2=0},4000);return}S.qx.ok2=0;var n=0;for(var i=0;i<L.length;i++){if(await qxApprove(L[i]))n++}toast('اعتُمد '+n+' قيد');render()};
ACT.qxStmt=function(id){var x=qxFind(id);if(!x)return;var Ls=x.lines||x.items||[],who=x.type==='purchase'?'المورد: '+h(x.supplier||'—'):x.type==='payment'?'المقاول: '+h(cname(x.party_id)):x.type==='adv'?'العامل: '+h(x.party||''):h(x.category||'');
 modal(x.req?(x.type==='purchase'?'طلب شراء':'مستخلص / طلب صرف'):'قيد من عهدة الموقع','<div id="qx_stmt"><p>المشروع: <b>'+h((proj(x.project_id)||{}).name||'—')+'</b> · التاريخ: '+x.date+' · '+who+'<br>سجّله: '+h(x.by||'')+'</p>'+(Ls.length?tbl([{h:'#'},{h:'البيان / الصنف'},{h:'الوحدة'},{h:'الكمية',n:1},{h:'السعر',n:1},{h:'الإجمالي',n:1}],Ls.map(function(l,i){return[i+1,h(l.item),h(l.unit||''),fmt(l.qty),fmt(l.price),fmt(num(l.qty)*num(l.price))]}),{}):'<p>'+h(x.desc||'')+'</p>')+'<h3>الإجمالي: '+fmt(x.amount||x.total)+'</h3>'+(x.desc&&Ls.length?'<p>'+h(x.desc)+'</p>':'')+'</div><button class="btn noprint" data-a="print">🖨 طباعة</button>',{})};

function qxMini(t,rows){return rows.length?'<div class="sm13">'+tbl(t,rows,{})+'</div>':'<div class="fnt">—</div>'}
function qxCtx(k,v){var o='';
 if(k==='con'&&v.con){var pid=v.proj||'',L=contractorLedger(v.con,pid||undefined),pp=pid?' في هذا المشروع':'';
  var certs=TX().filter(function(t){return t.type==='sub'&&t.party_id===v.con&&(!pid||t.project_id===pid)}).sort(function(a,b){return(b.date||'')>(a.date||'')?1:-1});
  var pays=TX().filter(function(t){return t.type==='payment'&&t.kind==='contractor'&&t.party_id===v.con&&(!pid||t.project_id===pid)}).sort(function(a,b){return(b.date||'')>(a.date||'')?1:-1}).slice(0,3);
  var c=certs[0],items={};certs.slice().reverse().forEach(function(t){(t.lines||[]).forEach(function(l){var b=(proj(t.project_id)||{boq:[]}).boq.filter(function(x){return x.id===l.boq_id})[0],key=t.project_id+'|'+(l.boq_id||l.item);items[key]={n:(b?((b.code||'')+' '+b.name):l.item||'—'),pj:t.project_id,q:num(l.qty),u:l.unit||(b&&b.unit)||'',pr:num(l.price)}})});
  var il=Object.keys(items).map(function(x){return items[x]}).filter(function(i){return i.q});
  o='<b>'+h(cname(v.con))+pp+'</b> — مستخلصات '+fmt(L.net)+' · مدفوع '+fmt(L.paid+L.payments)+' · <b>المتبقي '+fmt(L.owed)+'</b>'+(L.adv?' · سلف '+fmt(L.adv):'')+
  '<div style="margin-top:6px"><b>آخر مستخلص:</b> '+(c?'رقم '+h(c.no||'—')+' بتاريخ '+c.date+(pid?'':' ('+h(pname(c.project_id))+')')+' — صافي '+fmt(c.net)+' · مصروف '+fmt(c.paid):'لا يوجد')+'</div>'+
  '<div style="margin-top:6px"><b>البنود التي عمل بها:</b></div>'+qxMini([{h:'البند'},{h:'المشروع'},{h:'منفّذ حتى الآن',n:1},{h:'السعر',n:1},{h:'القيمة',n:1}],il.map(function(i){return[h(i.n),h(pname(i.pj)),fmt(i.q)+' '+h(i.u),fmt(i.pr),fmt(i.q*i.pr)]}))+
  '<div style="margin-top:6px"><b>آخر مصروف له:</b></div>'+qxMini([{h:'التاريخ'},{h:'المشروع'},{h:'المبلغ',n:1},{h:'بيان'}],pays.map(function(t){return['<span class="nw">'+t.date+'</span>',h(pname(t.project_id)),fmt(t.amount),h(t.desc||'')]}))}
 else if(k==='buy'&&String(v.sup||'').trim()){var n=v.sup.trim(),L2=supplierLedger(n);
  var pu=TX().filter(function(t){return t.type==='purchase'&&String(t.supplier||'').trim()===n}).sort(function(a,b){return(b.date||'')>(a.date||'')?1:-1}).slice(0,3);
  var pa=TX().filter(function(t){return t.type==='payment'&&t.kind==='supplier'&&String(t.party||'').trim()===n}).sort(function(a,b){return(b.date||'')>(a.date||'')?1:-1}).slice(0,3);
  if(L2.total||pa.length)o='<b>'+h(n)+'</b> — مشتريات '+fmt(L2.total)+' · مدفوع '+fmt(L2.paid+L2.payments)+' · <b>المتبقي له '+fmt(L2.bal)+'</b>'+
  '<div style="margin-top:6px"><b>آخر فواتير:</b></div>'+qxMini([{h:'التاريخ'},{h:'المشروع'},{h:'الأصناف'},{h:'الإجمالي',n:1}],pu.map(function(t){return['<span class="nw">'+t.date+'</span>',h(pname(t.project_id)),h((t.lines||[]).slice(0,3).map(function(l){return l.item}).join('، ')),fmt(t.total)]}))+
  '<div style="margin-top:6px"><b>آخر دفعات له:</b></div>'+qxMini([{h:'التاريخ'},{h:'المبلغ',n:1},{h:'بيان'}],pa.map(function(t){return['<span class="nw">'+t.date+'</span>',fmt(t.amount),h(t.desc||'')]}))}
 else if(k==='adv'&&String(v.wrk||'').trim()){var w=v.wrk.trim(),av=TX().filter(function(t){return t.type==='adv'&&t.kind==='worker'&&String(t.party||'').trim()===w}).sort(function(a,b){return(b.date||'')>(a.date||'')?1:-1}),wr=[];
  TX().filter(function(t){return t.type==='labor'}).forEach(function(t){(t.rows||[]).forEach(function(r){if(String(r.name||'').trim()===w)wr.push({d:t.date,pj:t.project_id,tot:num(r.total),adv:num(r.adv)})})});wr.sort(function(a,b){return(b.d||'')>(a.d||'')?1:-1});
  if(av.length||wr.length)o='<b>'+h(w)+'</b> — إجمالي سلفه '+fmt(sum(av,function(t){return num(t.amount)}))+' · مستحقات مسجّلة '+fmt(sum(wr,function(r){return r.tot}))+
  '<div style="margin-top:6px"><b>آخر سلف/مصروف له:</b></div>'+qxMini([{h:'التاريخ'},{h:'المشروع'},{h:'المبلغ',n:1},{h:'بيان'}],av.slice(0,4).map(function(t){return['<span class="nw">'+t.date+'</span>',h(pname(t.project_id)),fmt(t.amount),h(t.desc||'')]}))+
  '<div style="margin-top:6px"><b>آخر يوميات:</b></div>'+qxMini([{h:'التاريخ'},{h:'المشروع'},{h:'مستحق',n:1},{h:'سلفة مخصومة',n:1}],wr.slice(0,3).map(function(r){return['<span class="nw">'+r.d+'</span>',h(pname(r.pj)),fmt(r.tot),fmt(r.adv)]}))}
 return o?'<div class="card" style="border-inline-start:4px solid #2874a6"><h3>📌 آخر ما تم معه</h3>'+o+'</div>':''}
VIEWS.quick=function(){var v=S.qx.v,k=S.qx.kind,req=S.qx.mode==='req',accs=qxAccs(),t=today(),rec=qxRecentProj();if(!v.acc&&accs.length)v.acc=accs[0].id;
 var mode='<div class="qx-tabs"><button class="btn'+(!req?' p':'')+'" data-a="qxMode" data-p="cust">🏕️ دفعت من عهدة الموقع</button><button class="btn'+(req?' p':'')+'" data-a="qxMode" data-p="req">📄 طلب للمكتب (مستخلص / طلب شراء)</button></div>';
 var tabs='<div class="qx-tabs">'+QX_KINDS.map(function(q){return'<button class="btn'+(q[0]===k?' p':'')+'" data-a="qxKind" data-p="'+q[0]+'">'+q[1]+' '+q[2]+'</button>'}).join('')+'</div>';
 var chips=rec.length?'<div class="qx-chips">'+rec.map(function(id){var p=proj(id);return'<button class="btn sm'+(v.proj===id?' p':'')+'" data-a="qxProj" data-p="'+id+'">'+h((p.name||'').slice(0,26))+'</button>'}).join('')+'</div>':'';
 var f='<div class="fg">'+fld('التاريخ',inp('qx_date',v.date||t,'date'))+(req?'':fld('الخزنة / العهدة','<select id="qx_acc">'+opts(accs,v.acc||'',function(a){return a.id},function(a){return a.name+' — '+fmt(accStats(a).bal)})+'</select>'))+fld('المشروع','<select id="qx_proj">'+opts(S.projects.filter(function(p){return!p.hold}),v.proj||'',function(p){return p.id},function(p){return p.name},'— اختر —')+'</select>',req?'':'full');
 if(k==='buy'||k==='con'){var rows=S.qx.lines.map(function(l,i){return'<div class="qxl card" style="padding:8px;margin:6px 0"><div class="fg"><label class="f full"><span>'+(k==='buy'?'الصنف':'بيان الأعمال / الصنف')+'</span><input class="qi" '+(k==='buy'?'list="qx_items" ':'')+'value="'+h(l.item||'')+'"></label>'+fld('الوحدة','<input class="qu" list="qx_units" value="'+h(l.unit||'')+'">')+fld('الكمية','<input class="qq" type="number" step="any" inputmode="decimal" value="'+h(l.qty||'')+'">')+fld('السعر','<input class="qp" type="number" step="any" inputmode="decimal" value="'+h(l.price||'')+'">')+(k==='buy'?fld('بند المقايسة','<select class="qb">'+boqOpts(v.proj||'',l.boq||'')+'</select>'):'')+'</div><div class="mut">الإجمالي: <b class="qt">'+fmt(num(l.qty)*num(l.price))+'</b> '+(S.qx.lines.length>1?'<button class="btn sm d" data-a="qxDelLine" data-p="'+i+'">× حذف السطر</button>':'')+'</div></div>'}).join('');
  f+='</div><datalist id="qx_items">'+(S.cfg.catalog||[]).map(function(c){return'<option value="'+h(c.name)+'">'}).join('')+'</datalist><datalist id="qx_units">'+(S.cfg.units||[]).map(function(u){return'<option value="'+h(u)+'">'}).join('')+'</datalist><div id="qx_lines">'+rows+'</div><button class="btn sm" data-a="qxAddLine">+ إضافة صنف</button> <b style="margin-inline-start:12px">الإجمالي: <span id="qx_gt">'+fmt(qxTot(S.qx.lines))+'</span></b><div class="fg" style="margin-top:8px">';
  if(k==='buy')f+=fld('المورد / المحل',inp('qx_sup',v.sup||'','text','list="qx_sl"')+'<datalist id="qx_sl">'+(S.cfg.suppliers||[]).map(function(n){return'<option value="'+h(n)+'">'}).join('')+'</datalist>')+fld('التصنيف','<select id="qx_cat">'+opts(S.cfg.pcats||[],v.cat||'')+'</select>');
  else f+=fld('المقاول','<select id="qx_con">'+opts(S.cfg.contractors||[],v.con||'',function(c){return c.id},function(c){return c.name},'— اختر —')+'</select>','full');
  f+=fld('ملاحظة',inp('qx_desc',v.desc||''),'full')+(k==='buy'?fld('صورة الفاتورة','<input id="qx_ph" type="file" accept="image/*" capture="environment" multiple data-a="qxPhoto"><small id="qx_pc">'+S.qx.photos.length+' مرفق</small>','full'):'')}
 else if(k==='exp'){f+=fld('المبلغ','<input id="qx_amt" type="number" inputmode="decimal" step="any" class="qx-big" value="'+h(v.amt||'')+'" placeholder="0">','full')+fld('البيان',inp('qx_desc',v.desc||'','text','placeholder="مثال: إكرامية حارس / نقل مخلفات"'),'full')+fld('التصنيف','<select id="qx_cat">'+opts(QX_CATS.concat((S.cfg.ecats||[]).filter(function(c){return QX_CATS.indexOf(c)<0})),v.cat||'')+'<option value="__new">＋ بند مصروف جديد…</option></select>')+fld('المورد / المحل',inp('qx_sup',v.sup||''))+fld('صورة الإيصال','<input id="qx_ph" type="file" accept="image/*" capture="environment" multiple data-a="qxPhoto"><small id="qx_pc">'+S.qx.photos.length+' مرفق</small>','full')}
 else{f+=fld('المبلغ','<input id="qx_amt" type="number" inputmode="decimal" step="any" class="qx-big" value="'+h(v.amt||'')+'" placeholder="0">','full')+fld('اسم العامل',inp('qx_wrk',v.wrk||'','text','list="qx_wl" autocomplete="off"')+'<datalist id="qx_wl">'+cwWorkerNames(t).map(function(n){return'<option value="'+h(n)+'">'}).join('')+'</datalist>','full')+fld('ملاحظة',inp('qx_desc',v.desc||''),'full')}
 f+='</div>';
 var ST={pending:['معلّق','w'],approved:['معتمد','g'],rejected:['مرفوض','r']};
 var all=S.txs.filter(function(x){return x.src==='quick'&&(isFin()||x.by===S.user)}).sort(function(a,b){return(b.at||'')>(a.at||'')?1:-1});
 var fl=S.qx.f||'pending',shown=all.filter(function(x){return fl==='all'||x.status===fl}).slice(0,60),pend=all.filter(function(x){return x.status==='pending'});
 var mine=shown.map(function(x){var st=ST[x.status]||['—',''],kk=x.qk||'exp',can=x.status==='pending'||isFin(),ac='<button class="btn sm" data-a="qxStmt" data-p="'+x.id+'">عرض</button> ';
  if(can)ac+='<button class="btn sm" data-a="qxEdit" data-p="'+x.id+'">تعديل</button> <button class="btn sm d" data-a="qxDel" data-p="'+x.id+'">حذف</button>';
  if(isFin()&&x.status==='pending')ac+=' <button class="btn sm p" data-a="qxOk" data-p="'+x.id+'">'+(x.req&&!x.account_id?'اعتماد وصرف':'اعتماد')+'</button> <button class="btn sm" data-a="qxRej" data-p="'+x.id+'">رفض</button>';
  return['<span class="nw">'+x.date+'</span>',(x.req?'📄 طلب ':'🏕️ ')+(QX_N[kk]||kk),h((proj(x.project_id)||{}).name||'—'),h((x.supplier||'')+(x.desc?(x.supplier?' — ':'')+x.desc:'')+(x.party_id?' — '+cname(x.party_id):x.party?' — '+x.party:'')),fmt(x.amount||x.total),'<span class="tag '+st[1]+'">'+st[0]+'</span>',ac]});
 var fb='<div class="flt noprint">'+[['pending','معلّقة ('+pend.length+')'],['approved','معتمدة'],['rejected','مرفوضة'],['all','الكل']].map(function(q){return'<button class="btn sm'+(fl===q[0]?' p':'')+'" data-a="qxFlt" data-p="'+q[0]+'">'+q[1]+'</button>'}).join('')+(isFin()&&pend.length?'<button class="btn sm p" data-a="qxOkAll" style="margin-inline-start:auto">اعتماد معلّق العهدة</button>':'')+'</div>';
 var ed=S.qx.edit?qxFind(S.qx.edit):null;
 return pg('تسجيل سريع من الموقع','',mode+tabs+(ed?'<div class="hint w">✏️ تعديل قيد بتاريخ '+ed.date+' — <button class="btn sm" data-a="qxCancel">إلغاء التعديل</button></div>':'')+chips+qxCtx(k,v)+'<div class="card">'+f+'<div class="hint">'+(req?'<b>طلب للمكتب:</b> لا يُصرف شيء من العهدة. المكتب يراجع الأصناف والكميات والأسعار ثم يعتمد ويصرف (نقدًا أو شيكًا أو تحويلًا) أو يعتمد آجلًا للمورد.':'<b>صرف من العهدة:</b> يُسجَّل معلّقًا ولا يؤثر على رصيد العهدة ولا تكلفة المشروع إلا بعد اعتماد المكتب.')+' يمكنك تعديله أو حذفه ما دام معلّقًا.</div><div class="flt"><button class="btn p qx-send" data-a="qxSend">'+(ed?'حفظ التعديل':(req?'إرسال الطلب للمكتب':'تسجيل'))+'</button></div></div><div class="card"><h3>قيودي وطلباتي</h3>'+fb+tbl([{h:'التاريخ'},{h:'النوع'},{h:'المشروع'},{h:'البيان'},{h:'المبلغ',n:1},{h:'الحالة'},{h:''}],mine,{empty:'لا توجد قيود في هذا العرض'})+'</div>')};
document.addEventListener('input',function(ev){var e=ev.target;if(!e.closest||!e.closest('#qx_lines'))return;var L=qxLines();document.querySelectorAll('#qx_lines .qxl').forEach(function(r,i){var t=r.querySelector('.qt');if(t)t.textContent=fmt(num(L[i].qty)*num(L[i].price))});var g=$('qx_gt');if(g)g.textContent=fmt(qxTot(L))});
document.addEventListener('change',function(ev){var i=ev.target.id;if(i==='qx_proj'||i==='qx_con'||i==='qx_sup'||i==='qx_wrk'){qxSync();render()}else if(i==='qx_ph')ACT.qxPhoto()});

/* ===== السطر الذكي: اكتب السطر كما في شيت العهدة (بيان + مبلغ) فيُخمَّن النوع والمقاول/العامل/المورد ويُملأ النموذج للمراجعة والحفظ ===== */
function qxNorm(s){return String(s||'').replace(/ـ/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim()}
function qxFindName(txt,names){var t=qxNorm(txt),best='',bl=0;names.forEach(function(n){var k=qxNorm(n);if(k.length>=3&&t.indexOf(k)>=0&&k.length>bl){best=n;bl=k.length}});return best}
function qxGuess(text,amt){var t=qxNorm(text),r={kind:'exp',cat:'مصروفات موقع',why:''};
 var wn={};cwWorkerNames(today()).forEach(function(n){wn[n]=1});(S.cfg.workers||[]).forEach(function(n){wn[typeof n==='string'?n:n&&n.name]=1});S.txs.forEach(function(x){if((x.type==='adv'&&x.kind==='worker'&&x.party)||(x.type==='labor'&&0))wn[x.party]=1});var w=qxFindName(text,Object.keys(wn).filter(Boolean)),c=qxFindName(text,(S.cfg.contractors||[]).map(function(x){return x.name})),sp=qxFindName(text,S.cfg.suppliers||[]);
 if(/سلف/.test(t)){r.kind='adv';r.wrk=w;r.why='كلمة «سلفة»'}
 else if(/اكرام|بقشيش|حلوان/.test(t)){r.kind='exp';r.cat='إكراميات';r.why='إكرامية'}
 else if(/دفعه|دفعة|حساب|مستخلص|مقاول|مصنعي/.test(t)&&c){r.kind='con';r.con=((S.cfg.contractors||[]).filter(function(x){return x.name===c})[0]||{}).id;r.why='دفعة للمقاول «'+c+'»'}
 else if(w&&/عامل|يوميه|اجر|دفعه|دفعة|سلف/.test(t)){r.kind='adv';r.wrk=w;r.why='دفعة/سلفة للعامل «'+w+'»'}
 else if(sp||/شراء|اشتري|توريد|فاتوره|فاتورة|عدد|كيس|طن|متر|لتر/.test(t)){r.kind='buy';r.sup=sp;r.why=sp?'توريد من «'+sp+'»':'عملية شراء'}
 else if(/نقل|مواصلات|انتقال|توك|سياره/.test(t)){r.cat='نقل وانتقالات';r.why='نقل'}
 else if(/وقود|بنزين|سولار/.test(t)){r.cat='وقود';r.why='وقود'}
 else if(/اكل|اعاشه|ضيافه|شاي|فطار|غدا/.test(t)){r.cat='إعاشة وضيافة';r.why='إعاشة'}
 return r}
ACT.qxSmart=function(){var t=String(($('qs_t')||{}).value||'').trim(),a=num(($('qs_a')||{}).value);if(!t){toast('اكتب البيان');return}if(!(a>0)){toast('اكتب المبلغ');return}
 qxSync();var g=qxGuess(t,a),v=S.qx.v;S.qx.kind=g.kind;S.qx.mode='cust';S.qx.photos=[];S.qx.edit='';
 if(g.kind==='buy'||g.kind==='con'){S.qx.lines=[{item:t,unit:'',qty:1,price:a}];S.qx.v=Object.assign(v,{desc:g.kind==='con'?t:'',sup:g.sup||(g.kind==='buy'?t.slice(0,30):''),con:g.con||'',cat:v.cat||''})}
 else{S.qx.lines=[{}];S.qx.v=Object.assign(v,{amt:a,desc:t,cat:g.cat,wrk:g.wrk||'',sup:''})}
 S.qxWhy='خمّنتُ النوع: '+(QX_N[g.kind]||g.kind)+(g.why?' ('+g.why+')':'')+' — غيّر النوع من الأزرار أدناه إن لزم، ثم راجع واحفظ.';render()};
(function(){var _q=VIEWS.quick;VIEWS.quick=function(){var o=_q.apply(this,arguments);var w=S.qxWhy?'<div class="hint g" style="margin-bottom:8px">'+h(S.qxWhy)+'</div>':'';S.qxWhy='';
 var card='<div class="card" style="margin-bottom:10px;border:2px solid var(--pri,#0b6fa4)"><h3 style="margin:0 0 6px">✍ السطر الذكي — اكتب كما في شيت العهدة</h3><div class="flt" style="align-items:flex-end"><label style="flex:2 1 220px">البيان<input id="qs_t" placeholder="مثال: سلفة احمد  /  اكرامية حارس  /  دفعة المقاول محمود  /  شراء سلك كهرباء من الصافي"></label><label>المبلغ<input id="qs_a" type="number" step="any" inputmode="decimal" style="max-width:120px"></label><button class="btn p" data-a="qxSmart">🔍 صنّف وجهّز</button></div><small class="mut">يخمّن النوع (سلفة / إكرامية / دفعة مقاول / مشتريات / مصروف) واسم العامل أو المقاول أو المورد من قوائمك، ثم يملأ النموذج لتراجعه وتحفظه.</small></div>';
 return typeof o==='string'?o.replace(/(<div class="qx-tabs">)/,w+card+'$1'):o}})();
