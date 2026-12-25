/* ===== التكلفة مقابل المقايسة على مستوى القسم (صحي، كهرباء، مباني…) =====
   حركة بلا بند محدد تُعرض تحت قسمها المأخوذ من «البند» المكتوب في الشيت. عرض فقط: لا تتغير الحركة ولا يُختار لها بند بالتخمين. */
var CS_OVH='مصروفات غير مباشرة (ضرائب، مرتبات، إدارية…)',CS_SH='خامات عامة مشتركة (أسمنت، رمل، زلط، جبس)',CS_UN='لم يُعرف قسمها';
var CS_OVR=/مصاريف|مصروفات|اكرامي|ضياف|بوفيه|باركن|مرتب|راتب|رواتب|ضراي|ضرائ|تامين|بنزين|سولار|وقود|انتقال|طباعه|تصوير|امن و ?سلامه|اداري|^نقل/;
/* كلمات شيتات الصرف التي لا يعرفها قاموس الأقسام */
function csTrade(x){return boqTrade(x)||(/الوميتال/.test(boqNorm(x))?'أعمال ألومنيوم':/سيرميك/.test(boqNorm(x))?'أعمال تبليطات':'')}
function csFam(g){return String(g||'').split(' — ')[0].trim()}
/* بنود تكييف وغازات يخطئها القاموس (مواسير مياه مبردة ← صحي). اختيارك اليدوي للقسم يغلب */
var CS_AC=/تشيلر|مياه مبرده|مبرد مياه|فان كويل|مناوله هواء|(^| )(fcu|ahu|fahu|vfd|vrf)( |$)|مجاري هواء|مجري هواء|صاج مجلفن|جريل|دفيوزر|هيدرات امداد|سيملس|فاصل هواء|خزان تمدد|by ?-?pass|حقن كيميا|كيماويات معالجه|ترشيح جانبي|طن تبريد/i,CS_GAS=/اكسجين|فاكيوم|شفط طبي|هواء مضغوط|غازات طبيه|نيتروز/;
function csOfItem(b){var nn=boqNorm(b.name||'');if(b.cls!=='user'){if(CS_GAS.test(nn))return'أعمال غازات طبية';if(CS_AC.test(nn))return'أعمال تكييف'}var g=b.group&&b.group!==BC_NONE?b.group:'';if(g&&(b.cls==='user'||BOQ_TRADE_ORDER.indexOf(g)>=0))return csFam(g);
 /* عنوان من ملف المقايسة («خامسًا: أعمال الأرضيات») يضم أعمالًا مختلفة: اسم البند أدق منه، إلا عناوين الكهروميكانيكا */
 var gt=csTrade(g),nt=csTrade(b.name||'');if(gt&&/تكييف|صحي|كهرب|غازات|انذار|معلومات|صوتيات|مصاعد/.test(boqNorm(gt)))return csFam(gt);return csFam(nt||gt||g)||'بنود غير مصنّفة'}
/* نصيب الحركة: خامات / مقاول / عمالة / مصروف — المشتريات واليوميات المحمّلة من السجل تُحسب في عمودها لا في «مصروفات» */
function costShare(t){if(t.type==='stock')return'purchase';if(t.type!=='expense')return t.type==='revenue'?'expense':t.type;if(t.payroll_id)return'expense';var g=ecGroup(t,null);return g==='خامات'?'purchase':g==='عمالة'?'labor':'expense'}
function csOfAtom(a){var t=a.t,r=a.ref||{},l=(t.type==='sub'||t.type==='purchase')&&t.lines&&t.lines[r.i]||null,band=String(t.work||'').trim(),nb=boqNorm(band);if(t.type==='revenue'||t.payroll_id)return CS_OVH;
 var tr=band?csTrade(band):'';if(tr)return csFam(tr);var cat=t.type==='expense'?boqNorm(t.category||''):'',who=boqNorm(t.led_who||'');
 var tx=[l&&(l.name||l.item)||'',t.item||'',t.desc||'',t.type==='labor'?a.sub||'':'',t.led_who||''].join(' ');
 if(t.type==='expense'&&((band&&CS_OVR.test(nb))||CS_OVR.test(cat)||/اداري/.test(who+' '+boqNorm(t.desc||''))||(t.indirect&&!band)||(typeof indKey==='function'&&indKey(t.category))))return CS_OVH;
 if(/(^| )(ال)?(اسمنت|رمل|زلط|جبس|سن)( |$)/.test(nb+' '+boqNorm(tx)))return CS_SH;
 tr=csTrade(tx);if(!tr&&t.type==='sub'){var c=(S.cfg.contractors||[]).filter(function(x){return x.id===t.party_id})[0];tr=c&&c.trade?boqTrade(c.trade)||c.trade:''}
 return csFam(tr)||CS_UN}
/* نموذج واحد للتقريرين: لكل قسم بنوده، والمصروف على القسم بلا بند */
function csModel(f){var p=proj(f.project),M={},ord=[],I={},D=0,K=['purchase','sub','labor','expense'];
 function Z(){return{purchase:0,sub:0,labor:0,expense:0,total:0,n:0}}
 function sec(k,inB){if(!M[k]){M[k]={k:k,items:[],val:0,bud:0,un:Z(),act:Z(),inB:!!inB};ord.push(k)}return M[k]}
 (p.boq||[]).forEach(function(b){var s=sec(csOfItem(b),1),o={b:b,s:s,u:Z(),d:Z(),al:0,val:boqValue(b),bud:boqBudget(b)};I[b.id]=o;s.items.push(o);s.val+=o.val;s.bud+=o.bud});
 costAtoms({project:p.id,from:f.from,to:f.to}).forEach(function(a){var it=a.boq_id&&!a.t.boq_general?I[a.boq_id]:null,s=it?it.s:sec(a.boq_id&&I[a.boq_id]?I[a.boq_id].s.k:csOfAtom(a)),k=costShare(a.t);if(K.indexOf(k)<0)k='expense';if(!it&&mdOn()){var pl=mdPlan(p.id,a);if(pl){D+=a.amount;pl.T.forEach(function(z){var o=I[z.b.id],v=a.amount*z.p;o.al+=v;o.d[k]+=v;o.s.act[k]+=v;o.s.act.total+=v});return}}[it?it.u:s.un,s.act].forEach(function(z){z[k]+=a.amount;z.total+=a.amount;z.n++})});
 var tail=[CS_SH,CS_OVH,CS_UN],L=ord.map(function(k){return M[k]});L=L.filter(function(s){return s.inB}).concat(L.filter(function(s){return!s.inB&&tail.indexOf(s.k)<0}).sort(function(a,b){return b.act.total-a.act.total}),tail.map(function(k){return M[k]&&!M[k].inB?M[k]:null}).filter(Boolean));
 L=L.filter(function(s){return s.inB||s.act.n||Math.abs(s.act.total)>0.005});return{p:p,L:L,dist:D,tot:sum(L,function(s){return s.act.total}),lnk:sum(L,function(s){return sum(s.items,function(o){return o.u.total})})}}
function csPct(a,b){return b>0?pct(a,b):''}
function csNote(M){return'من إجمالي <b>'+fmt(M.tot)+'</b>: مربوط ببنوده مباشرة <b>'+fmt(M.lnk)+'</b>، وموزّع '+(S.cfg.mdOk?'بمعدلاتك المعتمدة':'تقديريًا (معدلات مقترحة لم تعتمدها بعد)')+' <b>'+fmt(M.dist)+'</b>، وبلا بند <b>'+fmt(M.tot-M.lnk-M.dist)+'</b> (غير مباشر أو ليس له بند في المقايسة). راجع مكوّنات كل بند من «مكوّنات البنود»، أو ثبّت البند من «ربط التكاليف بالمقايسة».'}
REPS.seccost={g:'المشاريع والتكاليف',n:'المقايسة مقابل التكلفة حسب القسم',d:'كل قسم (صحي، كهرباء، مباني…): قيمته في المقايسة وما صُرف عليه فعلًا',req:'project',run:function(f){var np=needProj(f,'');if(np)return np;var M=csModel(f);
 return{title:'المقايسة مقابل التكلفة حسب القسم — '+M.p.name,cols:[{h:'القسم'},{h:'بنود',t:'q'},{h:'قيمة المقايسة',t:'n',sum:1},{h:'التكلفة المقدرة',t:'n',sum:1},{h:'مشتريات',t:'n',sum:1},{h:'مقاولون',t:'n',sum:1},{h:'عمالة',t:'n',sum:1},{h:'مصروفات',t:'n',sum:1},{h:'الإجمالي الفعلي',t:'n',sum:1},{h:'المتبقي / (التجاوز)',t:'n',sum:1},{h:'% المستهلك',t:'p'}],
  rows:M.L.map(function(s){var a=s.act;return{c:[s.k+(s.inB||s.k===CS_OVH||s.k===CS_SH||s.k===CS_UN?'':' — ليس له بند في المقايسة'),s.items.length||'',s.val,s.bud,a.purchase,a.sub,a.labor,a.expense,a.total,s.bud-a.total,csPct(a.total,s.bud)],cls:s.bud>0&&a.total>s.bud?'rbad':''}}),note:csNote(M)}}};
REPS.itemcost.run=function(f){var np=needProj(f,'');if(np)return np;var M=csModel(f),rows=[],E='';
 M.L.forEach(function(s){rows.push({cls:'led-g sec-h',c:[E,s.k+' — '+(s.inB?'مقدّر '+fmt(s.bud)+'، ':'')+'فعلي '+fmt(s.act.total)+(s.inB?(s.act.total>s.bud?'، تجاوز '+fmt(s.act.total-s.bud):'، متبقٍ '+fmt(s.bud-s.act.total)):s.k===CS_OVH||s.k===CS_SH||s.k===CS_UN?'':' (ليس له بند في المقايسة)'),E,E,E,E,E,E,E,E,E,E,E,E,E]});
  s.items.forEach(function(o){var b=o.b,u=o.u;rows.push([b.code,b.name,b.unit,num(b.qty),num(b.price),o.val,o.bud,u.purchase+o.d.purchase||'',u.sub+o.d.sub||'',u.labor+o.d.labor||'',u.expense+o.d.expense||'',(u.total+o.al)||'',o.al||'',o.bud-u.total-o.al,u.total+o.al?csPct(u.total+o.al,o.bud):''])});
  var z=s.un;if(Math.abs(z.total)>0.5)rows.push([E,(s.inB?'مصروف على القسم لم يُحدَّد بنده':'بلا بند')+' ('+z.n+' حركة)',E,E,E,E,E,z.purchase,z.sub,z.labor,z.expense,z.total,E,-z.total,E])});
 return{title:'تكلفة البنود — '+M.p.name,cols:[{h:'رقم'},{h:'البند'},{h:'الوحدة'},{h:'الكمية',t:'q'},{h:'الفئة',t:'n'},{h:'قيمة المقايسة',t:'n',sum:1},{h:'التكلفة المقدرة',t:'n',sum:1},{h:'مشتريات',t:'n',sum:1},{h:'مقاولون',t:'n',sum:1},{h:'عمالة',t:'n',sum:1},{h:'مصروفات',t:'n',sum:1},{h:'الإجمالي الفعلي',t:'n',sum:1},{h:'منه تقديري',t:'n',sum:1},{h:'المتبقي / (التجاوز)',t:'n',sum:1},{h:'% المستهلك',t:'p'}],rows:rows,note:csNote(M)}};
