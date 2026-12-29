/* ===== إجماليات المقايسة حسب نوع الأعمال: اعتيادية / صحية / كهربائية / تكييف / إنذار وحريق… عرض فقط، تُحسب من قسم كل بند ===== */
var BF_FAMS=[['norm','الأعمال الاعتيادية'],['san','الأعمال الصحية'],['elec','الأعمال الكهربائية'],['ac','أعمال التكييف'],['fire','أعمال الإنذار والحريق'],['gas','الغازات الطبية'],['lift','المصاعد'],['none','غير مصنّف']];
var BF_MAP={'أعمال صحية':'san','أعمال صحية — تأسيس':'san','أعمال صحية — تشطيب':'san','أعمال كهربائية':'elec','أعمال نظم معلومات':'elec','أعمال صوتيات':'elec','أعمال تكييف':'ac','أعمال إنذار حريق':'fire','أعمال غازات طبية':'gas','أعمال مصاعد':'lift'};
function bfOfCat(c){return c?(BF_MAP[c]||(BOQ_TRADE_ORDER.indexOf(c)>=0?'norm':'')):''}
/* بنود لا يعرف القاموس قسمها لكن نوعها العام واضح */
var BF_X=[['fire',/سارينه|انذار|sprinkler|fire alarm/],['ac',/\bduct|\bhvac\b|\bahu\b|دكتات/],['elec',/(شريط|لمبات|سبوت) ?ليد|\bled\b|سويتش/],['norm',/ستائر|ستاره|ستاير|self ?level|مصدات|wall guard|تجاليد|ارفف|علامات|لوحات ارشاد|لافت/]];
function bfX(t){t=boqNorm(t);var m=BF_X.filter(function(x){return x[1].test(t)})[0];return m?m[0]:''}
/* القسم المحفوظ أولًا (ومنه الأقسام المكتوبة يدويًا)، ثم نص البند */
function bfOf(group,name){var g=group&&group!==BC_NONE?group:'',f=bfOfCat(g);if(f)return f;var n=boqNorm(g);
 if(n){if(/اعتيادي|معماري|انشائي|مدني/.test(n))return'norm';f=bfOfCat(boqTrade(g));if(f)return f}
 return bfOfCat(boqTrade(name||''))||bfX(name)||(n?'norm':'none')}
/* L: [{g:القسم, n:الوصف, v:القيمة}] */
function bfSum(L){var M={},tot=0;L.forEach(function(x){var f=x.f||bfOf(x.g,x.n),o=M[f]=M[f]||{v:0,n:0,c:[]},c=x.g&&x.g!==BC_NONE?x.g:boqTrade(x.n||'');o.v+=x.v;o.n++;tot+=x.v;if(c&&o.c.indexOf(c)<0)o.c.push(c)});
 return{tot:tot,n:L.length,rows:BF_FAMS.filter(function(f){return M[f[0]]}).map(function(f){return Object.assign({k:f[0],t:f[1]},M[f[0]])})}}
function bfPct(v,t){return t?(Math.round(v/t*1000)/10)+'%':'—'}
function bfStrip(R,id,l){if(!R.n)return'';return'<div id="'+id+'" class="bfs"><div class="bft"><span>'+(l||'إجمالي المقايسة')+'</span><b>'+fmt(R.tot)+'</b><small>'+R.n+' بند</small></div>'+R.rows.map(function(r){return'<div title="'+h('يشمل: '+(r.c.join('، ')||'بنود بلا قسم'))+'"><span>'+r.t+'</span><b>'+fmt(r.v)+'</b><small>'+bfPct(r.v,R.tot)+' · '+r.n+' بند</small>'+(r.k==='none'&&id==='bf_top'&&isFin()?'<button class="btn sm noprint" data-a="boqCls">صنّفها</button>':'')+'</div>'}).join('')+'</div>'}
function bfProj(p){return bfSum((p.boq||[]).map(function(b){return{f:bfItem(b),g:b.group,n:b.name,v:num(b.qty)*num(b.price)}}))}
/* أعلى شاشات المقايسة الثلاث + ملخص قبل «إجمالي المقايسة» في الجدول (يظهر في الطباعة) */
(function(){var _t=boqTab0;boqTab0=function(p){return bfStrip(bfProj(p),'bf_top')+_t.apply(this,arguments)};
 var _s=boqSheet;boqSheet=function(p){var o=_s.apply(this,arguments),i=o.lastIndexOf('<tr class="gt">');if(i<0)return o;var R=bfProj(p);
  return o.slice(0,i)+'<tr class="grp"><td colspan="5">ملخص المقايسة حسب نوع الأعمال</td></tr>'+R.rows.map(function(r){return'<tr class="sub bfr"><td colspan="4">إجمالي '+r.t+' <small>('+r.n+' بند · '+bfPct(r.v,R.tot)+')</small></td><td class="n">'+fmt(r.v)+'</td></tr>'}).join('')+o.slice(i)};
 /* معاينة الاستيراد: نفس الإجماليات للبنود المحددة قبل الحفظ */
 var _d=bqDraw;bqDraw=function(){_d.apply(this,arguments);var B=S.bq,e=$('bi_prev');if(!e||!B.items.length)return;var L=B.items.filter(function(x,i){return B.sel[i]}).map(function(r){var nn=boqNorm(r.full||r.name),t=r.secG||(CS_GAS.test(nn)?'أعمال غازات طبية':CS_AC.test(nn)?'أعمال تكييف':'')||boqInfo(r.full).cat||boqTrade(r.group||'')||r.group;return{g:t,n:r.name,v:r.qty*r.price}});e.insertAdjacentHTML('beforeend',bfStrip(bfSum(L),'bf_prev','إجمالي المحدد'))}})();
