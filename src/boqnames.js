/* تحديث أسماء بنود المقايسة من ملف (اسم مختصر + أهم المواصفات)
   يغيّر الاسم الظاهر فقط: الوصف الكامل يبقى في desc_full، والاسم السابق يُحفظ في name0 للتراجع.
   لا يمس الكود ولا الكمية ولا الفئة ولا القسم ولا ربط الحركات.
   أعمدة الملف: كود البند، الورقة (اختياري)، الاسم الحالي (اختياري للتمييز)، الكمية، الفئة، الاسم المختصر */
function bnN(s){return String(s==null?'':s).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\u064B-\u0652\u0640]/g,'').replace(/\s+/g,' ').trim()}
function bnHdr(aoa){for(var i=0;i<Math.min(aoa.length,15);i++){var r=(aoa[i]||[]).map(bnN),f=function(re){for(var j=0;j<r.length;j++)if(re.test(r[j]))return j;return -1};
 var nm=f(/الاسم المختصر|الاسم الجديد/);if(nm<0)continue;
 return{i:i,code:f(/^(كود|رقم) البند$|^كود$|^م$/),sheet:f(/^الورقه$|^ورقه المقايسه$/),cur:f(/الاسم الحالي/),qty:f(/^الكميه$/),price:f(/^الفئه$|فئه المقايسه/),nm:nm}}return null}
function bnRows(aoa){var H=bnHdr(aoa);if(!H)return null;var out=[];
 for(var i=H.i+1;i<aoa.length;i++){var r=aoa[i]||[],g=function(j){return j<0?'':r[j]};var nm=String(g(H.nm)==null?'':g(H.nm)).replace(/\s+/g,' ').trim();if(!nm)continue;
  out.push({row:i+1,code:bnN(g(H.code)),sheet:bnN(g(H.sheet)),cur:bnN(g(H.cur)),qty:num(g(H.qty)),price:num(g(H.price)),nm:nm})}
 return{rows:out,hasQ:H.qty>=0&&H.price>=0}}
/* المطابقة: نفس الكود والكمية والفئة (والورقة إن وُجدت)؛ عند التكرار يُفضَّل تطابق الاسم الحالي، ولا يُستخدم البند مرتين */
function bnMatch(p,R){var used={},hits=[],miss=[],eq=function(a,b){return Math.abs(num(a)-num(b))<1e-6};
 R.rows.forEach(function(x){var c=(p.boq||[]).filter(function(b){return !used[b.id]&&bnN(b.code)===x.code&&(!R.hasQ||(eq(b.qty,x.qty)&&eq(b.price,x.price)))&&(!x.sheet||!b.sheet||bnN(b.sheet)===x.sheet)});
  if(c.length>1&&x.cur){var c2=c.filter(function(b){return bnN(b.name)===x.cur});if(c2.length)c=c2}
  if(!c.length){miss.push(x);return}used[c[0].id]=1;hits.push({b:c[0],nm:x.nm,same:c[0].name===x.nm})});
 return{hits:hits,miss:miss,left:(p.boq||[]).filter(function(b){return !used[b.id]}).length}}
function bnApply(p,hits){var n=0;hits.forEach(function(h){var b=h.b;if(b.name===h.nm)return;if(!b.desc_full)b.desc_full=b.name;if(b.name0==null)b.name0=b.name;b.name=h.nm;n++});return n}
function bnUndo(p){var n=0;(p.boq||[]).forEach(function(b){if(b.name0==null)return;b.name=b.name0;delete b.name0;n++});return n}
function bnShow(){var p=proj(S.vp),B=S.bn;if(!B||!B.R){$('bn_prev').textContent='—';$('bn_tbl').innerHTML='';return}
 var M=B.M=bnMatch(p,B.R),ch=M.hits.filter(function(x){return !x.same}).length;
 $('bn_prev').innerHTML='صفوف الملف: <b>'+B.R.rows.length+'</b> — طوبق منها <b>'+M.hits.length+'</b> بندًا ('+ch+' سيتغير اسمه)'+(M.miss.length?' — <span style="color:#b00">'+M.miss.length+' صف لم يُطابق</span>':'')+(M.left?' — '+M.left+' بند في المشروع ليس في الملف (يبقى كما هو)':'')+'. الكميات والفئات والوصف الكامل لا تتغير.';
 $('bn_tbl').innerHTML='<table class="tbl"><tr><th>الكود</th><th>الاسم الحالي</th><th>الاسم الجديد</th></tr>'+M.hits.filter(function(x){return !x.same}).slice(0,40).map(function(x){return'<tr><td>'+h(x.b.code)+'</td><td>'+h(x.b.name)+'</td><td><b>'+h(x.nm)+'</b></td></tr>'}).join('')+'</table>'+(M.miss.length?'<div class="hint">لم يُطابق: '+M.miss.slice(0,15).map(function(x){return'صف '+x.row+' ('+h(x.code||'بلا كود')+')'}).join('، ')+'</div>':'')}
ACT.bqNames=function(){var p=proj(S.vp);if(!p||!isFin())return;var hasU=(p.boq||[]).some(function(b){return b.name0!=null});
 modal('تحديث أسماء البنود من ملف','<div class="hint">ملف Excel فيه عمود «الاسم المختصر» مع كود البند والكمية والفئة للمطابقة. يتغير الاسم الظاهر فقط، ويبقى الوصف الكامل والكميات والفئات وربط الحركات كما هي.'+(hasU?' <button class="btn sm d" type="button" data-a="bqNamesUndo">↩ التراجع عن آخر تحديث للأسماء</button>':'')+'</div><div class="fg" style="margin-top:8px">'+fld('ملف Excel','<input type="file" id="bn_file" accept=".xlsx,.xls,.csv">','full')+'<div id="bn_sheetbox" class="full"></div></div><div id="bn_prev" class="hint">—</div><div id="bn_tbl" class="bprev"></div>',
 {wide:true,saveLabel:'تطبيق الأسماء',save:async function(){var B=S.bn;if(!B||!B.M||!B.M.hits.length){toast('لا توجد بنود مطابقة');return false}var n=bnApply(p,B.M.hits);if(!n){toast('كل الأسماء مطابقة بالفعل');return false}
  if(!await dbSet('projects',p)){bnUndo(p);return false}render();toast('تحدّث اسم '+n+' بندًا — الوصف الكامل محفوظ في كل بند')},
 init:function(){S.bn={};$('bn_file').onchange=function(){var f=this.files[0];if(!f)return;if(!window.XLSX){toast('مكتبة Excel غير محمّلة');return}var rd=new FileReader();rd.onload=function(e){var wb=XLSX.read(e.target.result,{type:'array'}),best=null,opts=[];
   wb.SheetNames.forEach(function(n){var R=bnRows(XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:''}));if(!R)return;var k=bnMatch(p,R).hits.length;opts.push({n:n,R:R,k:k});if(!best||k>best.k)best=opts[opts.length-1]});
   if(!best){S.bn={};$('bn_sheetbox').innerHTML='';$('bn_prev').textContent='لم أجد عمود «الاسم المختصر» في الملف';$('bn_tbl').innerHTML='';return}
   S.bn={opts:opts,R:best.R};$('bn_sheetbox').innerHTML=opts.length>1?fld('الورقة','<select id="bn_sheet">'+opts.map(function(o,i){return'<option value="'+i+'"'+(o===best?' selected':'')+'>'+h(o.n)+' ('+o.k+' بند مطابق)</option>'}).join('')+'</select>','full'):'';
   if($('bn_sheet'))$('bn_sheet').onchange=function(){S.bn.R=S.bn.opts[+this.value].R;bnShow()};bnShow()};rd.readAsArrayBuffer(f)}}})};
ACT.bqNamesUndo=async function(){var p=proj(S.vp);if(!p||!isFin())return;var bak=(p.boq||[]).map(function(b){return{id:b.id,name:b.name,name0:b.name0}});var n=bnUndo(p);if(!n){toast('لا يوجد تحديث أسماء للتراجع عنه');return}
 if(!await dbSet('projects',p)){bak.forEach(function(x){var b=p.boq.find(function(q){return q.id===x.id});if(b){b.name=x.name;if(x.name0!=null)b.name0=x.name0}});return}closeModal();render();toast('أُعيدت الأسماء السابقة لـ '+n+' بندًا')};
