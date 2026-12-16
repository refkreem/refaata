/* ===== حساب المورد: كشف حساب لكل مورد (توريدات = له، مسدَّد = عليه) + ملخص الموردين ===== */
/* المبدأ: قيمة أي بضاعة وردها المورد (سواء لمشروع أو للمخزن) تُقيَّد في حسابه «له»، وكل سداد أو مدفوع بالفاتورة يُقيَّد «عليه»؛ الرصيد = المتبقي له. */
function supStmtRows(n,from,to){n=String(n||'').trim();var open=num((supInfo(n)||{}).open),ev=[];
 TX().forEach(function(t){
  if(t.type==='purchase'&&String(t.supplier||'').trim()===n){var items=(t.lines||[]).map(function(l){return(l.item||l.name||'')+(num(l.qty)?' × '+fmt(l.qty)+(l.unit?' '+l.unit:''):'')}).filter(Boolean).join('، ');
   ev.push({d:t.date||'',at:t.at||'',k:'توريد',desc:(t.invoice?'فاتورة '+t.invoice+' — ':'')+(items||t.cat||'مشتريات')+' — '+(t.project_id?pname(t.project_id):'للمخزن'),cr:num(t.total),dr:0,id:t.id});
   if(num(t.paid))ev.push({d:t.date||'',at:t.at||'',k:'مدفوع بالفاتورة',desc:t.account_id?'من '+aname(t.account_id):'',cr:0,dr:num(t.paid),id:t.id})}
  else if(t.type==='payment'&&t.kind==='supplier'&&String(t.party||'').trim()===n)ev.push({d:t.date||'',at:t.at||'',k:'سداد',desc:(t.desc||'')+(t.account_id?(t.desc?' — ':'')+'من '+aname(t.account_id):''),cr:0,dr:num(t.amount),id:t.id})});
 ev.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:(a.at<b.at?-1:a.at>b.at?1:(a.cr>0?-1:1))});
 var bal=open,b0=open,rows=[];ev.forEach(function(e){if(from&&e.d<from){bal+=e.cr-e.dr;b0=bal;return}if(to&&e.d>to)return;bal+=e.cr-e.dr;e.bal=bal;rows.push(e)});
 var cr=0,dr=0;rows.forEach(function(e){cr+=e.cr;dr+=e.dr});return{open:b0,rows:rows,cr:cr,dr:dr,close:b0+cr-dr}}
function supStmtFlt(){var f=(S.lf.sup=S.lf.sup||{});return f}
function supStmtHtml(n){var f=supStmtFlt(),R=supStmtRows(n,f.from,f.to);
 var rows=R.rows.map(function(e){return{a:'',c:[e.d,'<span class="tag'+(e.cr?'':' g')+'">'+e.k+'</span>',h(e.desc),e.cr?fmt(e.cr):'',e.dr?fmt(e.dr):'','<b class="'+(e.bal>0.5?'bad':'')+'">'+fmt(e.bal)+'</b>']}});
 return'<div class="flt noprint"><button class="btn" data-a="supStmtBack">← كل الموردين</button><label>من<input type="date" data-f="sup.from" value="'+(f.from||'')+'"></label><label>إلى<input type="date" data-f="sup.to" value="'+(f.to||'')+'"></label><button class="btn" data-a="supStmtXl">⬇ Excel</button></div>'+
 '<div class="grid g4" style="margin-bottom:10px"><div class="kpi"><div class="l">رصيد أول الفترة</div><div class="v">'+fmt(R.open)+'</div></div><div class="kpi"><div class="l">توريدات (له)</div><div class="v">'+fmt(R.cr)+'</div></div><div class="kpi"><div class="l">مسدَّد (عليه)</div><div class="v">'+fmt(R.dr)+'</div></div><div class="kpi"><div class="l">المتبقي له</div><div class="v '+(R.close>0.5?'bad':'')+'">'+fmt(R.close)+'</div></div></div>'+
 '<div class="hint g" style="margin-bottom:8px">قيمة كل بضاعة وردها «'+h(n)+'» (لمشروع أو للمخزن) تُقيَّد <b>له</b> مرة واحدة عند الفاتورة، وكل سداد أو مبلغ مدفوع بالفاتورة يُقيَّد <b>عليه</b>. صرف البضاعة من المخزن لاحقًا لا يضيف شيئًا لحساب المورد.</div>'+
 tbl([{h:'التاريخ'},{h:'النوع'},{h:'البيان'},{h:'له (توريد)',n:1},{h:'عليه (مسدَّد)',n:1},{h:'الرصيد',n:1}],rows,{foot:rows.length?['','','الإجمالي ('+rows.length+')',fmt(R.cr),fmt(R.dr),fmt(R.close)]:null,empty:'لا حركات لهذا المورد في الفترة'})}
var _supV=VIEWS.suppliers;
VIEWS.suppliers=function(){if(S.supView&&S.cfg.suppliers.indexOf(S.supView)>=0)return pg('حساب المورد: '+h(S.supView),'',supStmtHtml(S.supView));S.supView='';
 var html=_supV();if(!isFin())return html;var tot=0,pd=0,bal=0;S.cfg.suppliers.forEach(function(n){var l=supplierLedger(n);tot+=l.total;pd+=l.paid+l.payments;bal+=l.bal});
 var kp='<div class="grid g4" style="margin-bottom:10px"><div class="kpi"><div class="l">موردون</div><div class="v">'+S.cfg.suppliers.length+'</div></div><div class="kpi"><div class="l">إجمالي التوريدات (له)</div><div class="v">'+fmt(tot)+'</div></div><div class="kpi"><div class="l">إجمالي المسدَّد</div><div class="v">'+fmt(pd)+'</div></div><div class="kpi"><div class="l">المتبقي للموردين</div><div class="v '+(bal>0.5?'bad':'')+'">'+fmt(bal)+'</div></div></div>';
 return html.replace('<div class="flt noprint"><input id="sup_q"',kp+'<div class="flt noprint"><input id="sup_q"')};
ACT.supStmt=function(i){S.supView=S.cfg.suppliers[+i]||'';S.lf.sup={};render()};
ACT.supStmtBack=function(){S.supView='';render()};
ACT.supStmtXl=function(){var n=S.supView,f=supStmtFlt(),R=supStmtRows(n,f.from,f.to);
 xlExport('Supplier',[{name:'كشف حساب',title:'كشف حساب المورد: '+n,subtitle:(f.from?'من '+f.from+' ':'')+(f.to?'إلى '+f.to:'')+' | رصيد أول الفترة '+fmt(R.open),cols:[{h:'التاريخ'},{h:'النوع'},{h:'البيان'},{h:'له (توريد)',t:'n',sum:1},{h:'عليه (مسدَّد)',t:'n',sum:1},{h:'الرصيد',t:'n'}],rows:R.rows.map(function(e){return[e.d,e.k,e.desc,e.cr,e.dr,e.bal]})}])};
