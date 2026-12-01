/* ===== كشف المشروع الشامل: كل ما صُرف في المشروع (أي مقاول/مورد/عمالة/مصروف) في أي فترة — بدل مستحقات الأسبوع فقط ===== */
MENU.push(['pfull','📚','كشف المشروع الشامل','fin','المشاريع']);
S.pf=S.pf||{pid:'',who:'',from:'',to:'',st:''};
var PF_TYPE={sub:'مستخلص مقاول',payment:'دفعة',purchase:'مشتريات',labor:'عمالة',expense:'مصروف',adv:'سلفة',revenue:'إيراد'};
function pfParty(t){var s;switch(t.type){
 case'sub':return{k:'c:'+t.party_id,l:cname(t.party_id)||'مقاول',kind:'مقاول'};
 case'payment':if(t.kind==='contractor')return{k:'c:'+t.party_id,l:cname(t.party_id)||'مقاول',kind:'مقاول'};s=t.supplier||cname(t.party_id)||'مورد';return{k:'s:'+s,l:s,kind:'مورد'};
 case'purchase':s=t.supplier||'مورد غير محدد';return{k:'s:'+s,l:s,kind:'مورد'};
 case'labor':return{k:'w:',l:'عمالة (أجور)',kind:'عمالة'};
 case'adv':s=(t.kind==='contractor'?cname(t.party_id):t.person||t.name||t.worker||cname(t.party_id))||'سلفة';return{k:'a:'+s,l:s,kind:'سلفة'};
 case'expense':s=t.category||'مصروفات';return{k:'e:'+s,l:s,kind:t.indirect||!t.boq_id?'مصروف غير مباشر':'مصروف مباشر'};
 case'revenue':return{k:'r:',l:'إيرادات',kind:'إيراد'}}return{k:'o:',l:'أخرى',kind:'أخرى'}}
function pfRows(f){var out=[];S.txs.forEach(function(t){if(t.status==='rejected'||t.status==='cancelled')return;if(t.project_id!==f.pid)return;if(f.from&&t.date<f.from)return;if(f.to&&t.date>f.to)return;if(!PF_TYPE[t.type])return;
 var pt=pfParty(t),pend=!apr(t);if(f.st==='ok'&&pend)return;if(f.st==='pend'&&!pend)return;if(f.who&&pt.k!==f.who)return;
 var cost=0,paid=0,desc='',bq='';
 if(t.type==='sub'){cost=costOf(t);paid=num(t.paid);desc=(t.lines||[]).map(function(l){return l.name||''}).filter(Boolean).join('، ')||t.desc||'';var l0=(t.lines||[]).filter(function(l){return l.boq_id})[0];if(l0){var b=boqItem(t.project_id,l0.boq_id);bq=b?boqLabel(b):''}}
 else if(t.type==='purchase'){cost=costOf(t);paid=num(t.paid);desc=(t.lines||[]).map(function(l){return l.item||''}).filter(Boolean).join('، ')||t.desc||'';var l1=(t.lines||[]).filter(function(l){return l.boq_id})[0];if(l1){var b1=boqItem(t.project_id,l1.boq_id);bq=b1?boqLabel(b1):''}}
 else if(t.type==='labor'){cost=costOf(t);paid=num(t.paid_set?t.paid:t.total);desc=(t.rows||[]).map(function(r){return r.name}).filter(Boolean).slice(0,4).join('، ')+((t.rows||[]).length>4?' …':'')||'أجور عمالة'}
 else if(t.type==='expense'){cost=costOf(t);paid=num(t.amount);desc=t.desc||t.category||'';if(t.boq_id){var b2=boqItem(t.project_id,t.boq_id);bq=b2?boqLabel(b2):''}}
 else if(t.type==='payment'||t.type==='adv'){paid=num(t.amount);desc=t.desc||t.note||''}
 else if(t.type==='revenue'){desc=(t.kind||'')+(t.desc?' — '+t.desc:'');cost=0;paid=0}
 out.push({t:t,d:t.date||'',ty:PF_TYPE[t.type],pt:pt,desc:desc,bq:bq,cost:r2(cost),paid:r2(paid),rev:t.type==='revenue'?r2(revNet(t)):0,pend:pend})});
 return out.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0})}
VIEWS.pfull=function(){var f=S.pf;if(!f.pid||!proj(f.pid))f.pid=(S.vp&&proj(S.vp)?S.vp:(S.projects[0]||{}).id)||'';var p=proj(f.pid);
 var head='<div class="card"><div class="hint">هنا <b>كل</b> ما سُجّل على المشروع: مستخلصات ودفعات المقاولين، المشتريات، العمالة، المصروفات، السلف، والإيرادات — في أي تاريخ، وليس مستحقات أسبوع واحد. اترك التاريخ فارغًا لرؤية كل الفترات.</div><div class="flt"><label>المشروع<select data-pf="pid">'+projOpts(f.pid)+'</select></label><label>من<input type="date" data-pf="from" value="'+h(f.from)+'"></label><label>إلى<input type="date" data-pf="to" value="'+h(f.to)+'"></label><label>الحالة<select data-pf="st"><option value="">كل الحركات (المعتمدة والمعلّقة)</option><option value="ok"'+(f.st==='ok'?' selected':'')+'>المعتمدة فقط (تدخل التكلفة)</option><option value="pend"'+(f.st==='pend'?' selected':'')+'>المعلّقة فقط (ناقصة بيانات)</option></select></label></div></div>';
 if(!p)return pg('كشف المشروع الشامل','',head+'<div class="card empty">لا توجد مشاريع</div>');
 var all=pfRows({pid:f.pid,from:f.from,to:f.to,st:f.st,who:''}),R=f.who?all.filter(function(r){return r.pt.k===f.who}):all;
 var okC=sum(R.filter(function(r){return!r.pend}),function(r){return r.cost}),pdC=sum(R.filter(function(r){return r.pend}),function(r){return r.cost}),rev=sum(R,function(r){return r.rev}),paidT=sum(R.filter(function(r){return r.t.type!=='revenue'}),function(r){return r.paid});
 var ds=R.map(function(r){return r.d}).filter(Boolean).sort(),span=ds.length?ds[0]+' ← '+ds[ds.length-1]:'—';
 var kp='<div class="kpis">'+kpi('تكلفة معتمدة',fmt(okC),'تدخل تحليل الربح')+kpi('تكلفة معلّقة',fmt(pdC),pdC?'ناقصة بيانات — لم تدخل التكلفة':'لا يوجد')+kpi('الإيرادات (صافي)',fmt(rev),'مستخلصات ودفعات')+kpi('الفرق (إيراد − تكلفة)',fmt(rev-okC-pdC),'')+kpi('المدفوع فعليًا',fmt(paidT),'')+kpi('عدد الحركات',String(R.length),span)+'</div>';
 var P={};all.forEach(function(r){if(r.t.type==='revenue')return;var o=P[r.pt.k]=P[r.pt.k]||{k:r.pt.k,l:r.pt.l,kind:r.pt.kind,n:0,cost:0,paid:0};o.n++;o.cost+=r.cost;o.paid+=r.paid});
 var PL=Object.keys(P).map(function(k){return P[k]}).sort(function(a,b){return b.cost-a.cost||b.paid-a.paid});S.pfParties=PL;
 var pt=tbl([{h:'النوع'},{h:'الطرف'},{h:'حركات',n:1},{h:'التكلفة',n:1},{h:'المدفوع',n:1},{h:'متبقي له',n:1}],PL.map(function(o,i){var rem=(o.kind==='مقاول'||o.kind==='مورد')?r2(o.cost-o.paid):0;return{a:'pfWho',p:String(i),cls:f.who===o.k?'rgood':(rem>0.5?'rwarn':''),c:[h(o.kind),'<b>'+h(o.l)+'</b>',o.n,fmt(o.cost),fmt(o.paid),rem?fmt(rem):'']}}),{noauto:1,empty:'لا توجد حركات'});
 var body=head+kp+'<div class="card"><h3>الأطراف (اضغط على طرف لعرض كل حركاته)'+(f.who?' — <button class="btn sm" data-a="pfWho" data-p="">إلغاء التصفية</button>':'')+'</h3>'+pt+'</div>';
 var M={};R.forEach(function(r){var m=(r.d||'').slice(0,7)||'—';var o=M[m]=M[m]||{n:0,c:0,r:0};o.n++;o.c+=r.cost;o.r+=r.rev});
 body+='<div class="card"><h3>تغطية البيانات بالشهور (لتعرف ما الذي حُمّل وما الناقص)</h3>'+tbl([{h:'الشهر'},{h:'حركات',n:1},{h:'تكلفة',n:1},{h:'إيراد',n:1}],Object.keys(M).sort().map(function(m){return[m,M[m].n,fmt(M[m].c),fmt(M[m].r)]}),{noauto:1})+'</div>';
 var LIM=500,sh=R.slice().reverse().slice(0,LIM);
 body+='<div class="card"><h3>كل الحركات ('+R.length+')'+(R.length>LIM?' — أحدث '+LIM+' (التصدير يشمل الكل)':'')+'</h3><div class="flt noprint"><button class="btn" data-a="pfCsv">⬇ تصدير Excel/CSV</button></div>'+tbl([{h:'التاريخ'},{h:'النوع'},{h:'الطرف'},{h:'البيان'},{h:'بند المقايسة'},{h:'التكلفة',n:1},{h:'المدفوع',n:1},{h:'الإيراد',n:1},{h:'الحالة'}],sh.map(function(r){return{a:'txEdit',p:r.t.id,cls:r.pend?'rwarn':(r.t.type==='revenue'?'rgood':''),c:[r.d,h(r.ty),h(r.pt.l),h(String(r.desc).slice(0,70)),h(r.bq),r.cost?fmt(r.cost):'',r.paid?fmt(r.paid):'',r.rev?fmt(r.rev):'',r.pend?'<span class="tag w">معلّقة</span>':'<span class="tag g">معتمدة</span>']}}),{noauto:1,empty:'لا توجد حركات في هذا النطاق'})+'</div>';
 return pg('كشف المشروع الشامل — '+h(p.name),'',body)};
ACT.pfWho=function(i){S.pf.who=i===''||i==null?'':((S.pfParties||[])[+i]||{}).k||'';render()};
ACT.pfCsv=function(){var f=S.pf,R=pfRows({pid:f.pid,from:f.from,to:f.to,st:f.st,who:f.who}),q=function(x){x=String(x==null?'':x);return/[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x},rows=[['التاريخ','النوع','الطرف','نوع الطرف','البيان','بند المقايسة','التكلفة','المدفوع','الإيراد','الحالة']].concat(R.map(function(r){return[r.d,r.ty,r.pt.l,r.pt.kind,r.desc,r.bq,r.cost,r.paid,r.rev,r.pend?'معلّقة':'معتمدة']})),csv='﻿'+rows.map(function(r){return r.map(q).join(',')}).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='كشف-'+(pname(f.pid)||'مشروع')+'-'+today()+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500);toast('✔ تم التصدير')};
document.addEventListener('change',function(e){var t=e.target,k=t.getAttribute&&t.getAttribute('data-pf');if(!k)return;S.pf[k]=t.value;if(k==='pid')S.pf.who='';render()});
