/* ===== المرحلة 1: إدخال أساسيات المشروع بسهولة + اقتراحات من بياناته الموجودة =====
   لا يُحفظ أي اقتراح تلقائيًا: يظهر في الخانة وتعدّله أو تمسحه ثم تضغط حفظ. كل الخانات اختيارية. */
function pbSpan(pid){var a='',b='',t=today();S.txs.forEach(function(x){if(x.project_id!==pid||!x.date||x.date>t||x.status==='cancelled'||x.status==='rejected')return;if(!a||x.date<a)a=x.date;if(!b||x.date>b)b=x.date});return{first:a,last:b}}
function pbMonths(a,b){if(!a||!b)return 0;var d=pdDays(a,b);return Math.max(1,Math.ceil(d/30.4))}
function pbSuggest(p){var s=pbSpan(p.id),o={};if(!p.start&&s.first)o.start={v:s.first,why:'تاريخ أول حركة مسجلة على المشروع'};
 if(!num(p.months)&&s.first)o.months={v:pbMonths(p.start||s.first,today()),why:'المدة من '+(p.start?'بدء التنفيذ':'أول حركة')+' حتى اليوم — تقدير، اكتب مدة العقد الحقيقية'};
 return o}
function pbUseBtn(id,o){return'<a href="#" data-a="pbUse" data-p="'+id+'|'+h(String(o.v))+'" title="'+h(o.why)+'">مقترح: '+h(String(o.v))+' ⤶</a> <span>('+h(o.why)+')</span>'}
ACT.pbUse=function(x){var i=String(x).indexOf('|'),e=$(String(x).slice(0,i));if(e){e.value=String(x).slice(i+1);e.style.background='#fff7e0'}};
function pbForm(p){var sg=pbSuggest(p),fin=isFin()||S.role==='supervisor';if(!fin)return'';var miss=[];
 function f(id,lbl,val,type,extra,hint){return'<label style="display:flex;flex-direction:column;gap:2px;flex:1 1 170px;min-width:0;font-size:13px">'+lbl+'<input id="'+id+'" type="'+(type||'text')+'" value="'+h(val==null?'':val)+'" '+(type==='number'?'inputmode="decimal" step="any" ':'')+(extra||'')+' style="width:100%">'+(hint?'<span class="fnt" style="font-size:11px">'+hint+'</span>':'')+'</label>'}
 if(!num(p.value))miss.push(f('pb_value','قيمة العقد','','number','placeholder="مثال: 5000000"','من العقد أو أمر الإسناد'));
 if(!p.client)miss.push(f('pb_client','العميل / الجهة','','text','list="dl_pbcust"','اختر أو اكتب')+dlist('dl_pbcust',(S.cfg.customers||[]).map(function(c){return c.name})));
 if(!p.start)miss.push(f('pb_start','تاريخ بدء التنفيذ','','date','',sg.start?pbUseBtn('pb_start',sg.start):''));
 if(!num(p.months))miss.push(f('pb_months','مدة التنفيذ (شهر)','','number','min="1"',sg.months?pbUseBtn('pb_months',sg.months):''));
 if(!(p.exp_manual||num(p.expected_cost)>0))miss.push(f('pb_exp','التكلفة المتوقعة (الميزانية)','','number','',num(p.value)>0?pbUseBtn('pb_exp',{v:r2(num(p.value)*0.75),why:'75% من قيمة العقد — اقتراح فقط'}):'اكتبها إن كانت معروفة، أو اتركها فارغة'));
 if(!miss.length)return'';
 return'<div class="card" style="border-inline-start:4px solid #d68910"><h3 style="margin-top:0">✍️ أكمل أساسيات المشروع</h3><div class="fnt" style="font-size:13px;margin-bottom:6px">بدونها لا تُحسب الأرباح والتأخير ونسبة الصرف. اكتب ما تعرفه فقط واترك الباقي فارغًا. الاقتراحات من حركات المشروع ولا تُحفظ إلا إذا ضغطتها ثم «حفظ».</div><div style="display:flex;flex-wrap:wrap;gap:10px">'+miss.join('')+'</div><div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn p" data-a="pbSave" data-p="'+p.id+'">حفظ الأساسيات</button>'+(!(p.boq||[]).length?'<button class="btn" data-a="projBoq" data-p="'+p.id+'">⬆ رفع المقايسة</button>':'')+(isFin()?'<button class="btn" data-a="go" data-p="ipcflow">🧾 تسجيل مستخلص العميل</button>':'')+'</div></div>'}
ACT.pbSave=async function(id){var p=proj(id);if(!p)return;var g=function(k){var e=$(k);return e?e.value.trim():null},ch=[];
 var v=g('pb_value');if(v!=null&&v!==''){p.value=num(v);ch.push('قيمة العقد')}
 var c=g('pb_client');if(c){p.client=c;var cu=(S.cfg.customers||[]).filter(function(x){return x.name===c})[0];if(!cu){cu={id:uid(),name:c};S.cfg.customers=S.cfg.customers||[];S.cfg.customers.push(cu);if(typeof saveCfg==='function')await saveCfg()}p.customer_id=cu.id;ch.push('العميل')}
 var s=g('pb_start');if(s){p.start=s;ch.push('تاريخ البدء')}var m=g('pb_months');if(m!=null&&m!==''&&num(m)>0){p.months=num(m);ch.push('المدة')}
 var x=g('pb_exp');if(x!=null&&x!==''){p.expected_cost=num(x);p.exp_manual=true;ch.push('الميزانية')}
 if(!ch.length){toast('لم تكتب شيئًا — كل الخانات اختيارية');return}
 if(await dbSet('projects',p)){if(window.perfClear)perfClear();toast('حُفظ: '+ch.join('، ')+' ← الآن تُحسب الأرباح ونسبة الصرف والتأخير');render()}};
/* اللوحة: نموذج الأساسيات قبل البطاقات */
(function(){var _h=pdHtml;pdHtml=function(pid){var p=proj(pid),o=_h(pid);if(!p)return o;var fm=pbForm(p);if(!fm)return o;var i=o.indexOf('<div class="grid g4"');return i<0?fm+o:o.slice(0,i)+fm+o.slice(i)}})();
/* شاشة «بيانات المشاريع»: زر يملأ تواريخ البدء الفارغة من أول حركة (لا يحفظ حتى «حفظ الكل») */
(function(){var _v=VIEWS.projdata;if(!_v)return;VIEWS.projdata=function(){var o=_v();return o.replace('<button class="btn p" data-a="pdSave">','<button class="btn" data-a="pbFillStart">📅 اقترح تواريخ البدء الفارغة من أول حركة</button> <button class="btn p" data-a="pdSave">')}})();
ACT.pbFillStart=function(){var n=0;document.querySelectorAll('input.pd[data-k=start]').forEach(function(e){if(e.value)return;var s=pbSpan(e.dataset.id);if(s.first){e.value=s.first;e.style.background='#fff7e0';n++}});toast(n?'اقترحت '+n+' تاريخ (مظلّل) — راجعها ثم «حفظ الكل»':'لا توجد تواريخ فارغة لها حركات')};
