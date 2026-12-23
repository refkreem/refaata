/* ===== أسماء المقاولين: الاسم للاسم، والبند في خانة البند =====
   السبب القديم: محمّل السجل/العهدة كان يأخذ بيان العمل اسمًا للمقاول إذا كانت خانة الاسم فارغة، وكشف الأسبوع كان يعرض نص البند تحت الاسم.
   هذه الشاشة تكشف الأسماء المشكوك فيها وتقترح فقط؛ لا يتغير اسم ولا تنتقل حركة إلا بضغطك، ويمكن التراجع. */
var CN_WORK=/^(و?توريد|و?تركيب|نقل|اعمال|عماله|تكسير|صب|تشطيب|تشطيبات|شراء|مصنعيه|مصنعيات|مستخلص|دفعه|بند|ازاله|فك|هدم|تنفيذ|عزل|لزوم|حساب|تحت|جزء|باقي|تشوين|تحميل|اجره|ايجار|نقله|نقلات|لفه|تخريم|تصنيع|تاسيس|تفصيل|صيانه|اصلاح|ترميم|معالجه|تعديل|تركيبات|توريدات|فرش|رص|تخليه|دهان|لحام|تجليد|تنجيد|تقفيل|تسويه|قطع)$/;
/* كلمات مكان: ما بعدها وصف موقع العمل لا اسم */
var CN_AT=/^(غرفه|غرف|الدور|دور|حمام|حمامات|مبني|بمبني|بالدور|بغرفه|موقع|بموقع)$/;
/* خامات ومواقع: النص الذي يبدأ بها بيان وليس اسمًا */
var CN_MAT=/^(رمل|اسمنت|زلط|طوب|جبس|حديد|مواسير|كابل|كابلات|سلك|دهانات|معجون|سيراميك|بورسلين|رخام|جرانيت|خشب|ابلكاش|مسامير|براويطه|شكاير|شيكاره|عربيه|عربه|لودر|ونش|سقاله|سقالات|حوض|باب|ابواب|شباك|شبابيك|حوائط|ارضيات|ارضيه|سقف|اسقف|محاره|بياض|سباكه|كهرباء|نجاره|حداده|عزل|مبني|الدور|دور|غرفه|غرف|حمام|حمامات|موقع)$/;
var CN_FIRST=/^(محمد|احمد|محمود|علي|حسن|حسين|ابراهيم|مصطفي|عبد|عبدال\S+|سيد|السيد|خالد|عمرو|عمر|عماد|عادل|هشام|هاني|كريم|كمال|جمال|جلال|طارق|ياسر|وليد|وائل|ايمن|ايهاب|اشرف|شريف|صلاح|صابر|صبري|سعيد|سعد|سامي|سامح|سمير|رمضان|رضا|رجب|ربيع|رافت|رفعت|فتحي|فوزي|فاروق|فريد|فؤاد|فواد|قطب|كامل|لطفي|ماجد|ماهر|مجدي|مدحت|ممدوح|منصور|موسي|ناصر|نبيل|نصر|نادر|يوسف|يحيي|ياسين|يونس|اسامه|اسلام|اسماعيل|انور|بدر|بلال|تامر|حازم|حامد|حمدي|حماده|خليل|زكريا|زكي|سليمان|شعبان|شوقي|عاطف|عبده|عصام|عطيه|عيد|عيسي|فارس|بهاء|علاء|عزت|عثمان|غريب|جابر|جرجس|مينا|بيشوي|مايكل|جورج|عنتر|مسعد|مسعود|مختار|متولي|هيثم|حسام|حسني|رامي|زياد|معتز|مؤمن|مومن|نور|ضياء|طه|طلعت|شحاته|شحات|صالح|ابو|ام)$/;
var CNM_UNK='مقاول غير محدد';
function cnmW(s){return nrm(s).split(' ').filter(Boolean)}
/* هل النص بيان عمل وليس اسم جهة؟ (يبدأ بفعل/بيان عمل، أو رقم فقط، أو يطابق نص بند مقايسة) */
function cnmIsWork(s){var w=cnmW(s);if(!w.length)return true;if(/^[\d٠-٩\s.,]+$/.test(nrm(s)))return true;if(CN_WORK.test(w[0])||CN_MAT.test(w[0]))return true;return!!cnmBoq()[boqNorm(s)]}
function cnmBoq(){var k=(window.dataV||0)+'|'+S.projects.length+'|'+sum(S.projects,function(p){return(p.boq||[]).length});if(cnmBoq.k===k&&cnmBoq.p===S.projects)return cnmBoq.m;var m={};S.projects.forEach(function(p){(p.boq||[]).forEach(function(b){var n=boqNorm(b.name);if(n.length>3)m[n]=1})});cnmBoq.k=k;cnmBoq.p=S.projects;cnmBoq.m=m;return m}
/* يفصل الاسم عن بيان العمل الملحق به. لا يقص كلمة تخصص مفردة («محمد دهانات» قد يكون اسم الشهرة) */
function cnmSplit(s){var t=String(s||'').replace(/ـ/g,'').replace(/\s+/g,' ').trim(),name=t,work='';
 var parts=t.split(/\s+[-–—|]\s*|[-–—|]\s+/);if(parts.length>1){var tail=parts.slice(1).join(' - ');if(cnmIsWork(tail)||boqTrade(tail)){name=parts[0].trim();work=tail}}
 var m=/^(.+?)\s*[(\[]([^)\]]+)[)\]]\s*$/.exec(name);if(m&&(cnmIsWork(m[2])||boqTrade(m[2]))){name=m[1].trim();work=[m[2],work].filter(Boolean).join(' - ')}
 var w=name.split(' ');for(var i=1;i<w.length;i++){var x=nrm(w[i]),two=x+' '+nrm(w[i+1]||'');if(CN_WORK.test(x)||CN_AT.test(x)||/^(من ح|من حساب|تحت الحساب)$/.test(two)||(x==='عن'&&i<w.length-1)){work=[w.slice(i).join(' '),work].filter(Boolean).join(' - ');name=w.slice(0,i).join(' ');break}}
 /* كلمة تخصص أخيرة تُفصل فقط إذا كان بعدها بيان وبقي من الاسم كلمتان («ريفر كول تكييف غرفة…» ← «ريفر كول») */
 if(work){w=name.split(' ');if(w.length>2&&boqTrade(w[w.length-1])){work=w.pop()+' '+work;name=w.join(' ')}}
 return{name:name.trim(),work:work.trim()}}
/* اسم جهة نظيف لمقاول/مورد جديد من نص حر؛ '' = النص بيان عمل وليس اسمًا */
function cnmClean(s){if(cnmIsWork(s))return'';var x=cnmSplit(s).name;return cnmIsWork(x)?'':x}
/* مقاول «سيئ الاسم»: غير محدد، أو اسمه بيان عمل، أو محذوف من السجل. اعتماد «الاسم صحيح» يستثنيه */
function cnmBadC(c){return!c||c.name===CNM_UNK||(c.nameOk!==c.name&&cnmIsWork(c.name))}
function cnmBadId(id){return cnmBadC((S.cfg.contractors||[]).filter(function(c){return c.id===id})[0])}
/* البحث عن اسم المقاول داخل نصوص الصف: ١) اسم مسجّل (أو مرادفه) ٢) بعد كلمة دالة (مقاول/حساب/شركة/م.) ٣) جزء يبدأ باسم شخص. '' = لا اسم */
function cnmPlace(n){var k=nrm(n);return S.projects.some(function(p){return(' '+nrm(p.name)+' ').indexOf(' '+k+' ')>=0})||(S.accounts||[]).some(function(a){return(' '+nrm(a.name)+' ').indexOf(' '+k+' ')>=0})}
function cnmWho(texts,loose){var T=texts.map(function(x){return String(x==null?'':x).trim()}).filter(Boolean),best='',bl=0,tie=false;
 T.forEach(function(x){var n=' '+nrm(x)+' ';(S.cfg.contractors||[]).forEach(function(c){if(cnmBadC(c))return;[c.name].concat(c.aka||[]).forEach(function(a){var k=nrm(a);if(k.length<5||cnmIsWork(a))return;if(k.indexOf(' ')<0&&boqTrade(k))return;if(n.indexOf(' '+k+' ')>=0){if(k.length>bl){best=c.name;bl=k.length;tie=false}else if(k.length===bl&&best!==c.name)tie=true}})})});
 if(best&&!tie)return best;
 function take(w,i,max){var o=[],raw=w;for(;i<raw.length&&o.length<max;i++){var y=nrm(raw[i]);if(!y||/[\d٠-٩]/.test(y)||CN_WORK.test(y)||CN_MAT.test(y)||/^(من|عن|في|فى|على حساب|مقابل|بمبني|بالدور|بند|كلا|كل|شامل|و|ب|ل|دفعات|جاري|جنيه|غير|بالكامل|كامل|نهائي|ختامي|المتفق)$/.test(y)||/^(و?لل|بال|ب?مبن)/.test(y))break;o.push(raw[i])}return o.join(' ')}
 for(var j=0;j<T.length;j++){var segs=T[j].split(/\s*[-–—|،,:()\[\]]\s*|\n/).filter(function(x){return x.trim()});
  for(var q=0;q<segs.length;q++){var w=segs[q].trim().split(/\s+/);for(var i=0;i<w.length;i++){var y=nrm(w[i]);if(/^(مبني|عماره|عياده|مدرج|مشروع|عمليه|شقه|فيلا|مستشفي|عهده|عهد|د|دكتور|كليه|مكتب)$/.test(y)){i+=2;continue}
   if(/^(شركه|مؤسسه|موسسه)$/.test(y)&&w[i+1]){var co=take(w,i+1,3);if(co&&!cnmPlace(co))return w[i]+' '+co}
   if(/^(المقاول|مقاول|للمقاول|الاسطي|اسطي|الحاج|حاج|المعلم|معلم|باسم|بمعرفه|طرف|لصالح|حساب|المهندس|مهندس|الاستاذ|استاذ|م|ا|عم)$/.test(y)&&w[i+1]){var k0=i+1;while(w[k0]&&/^(المقاول|مقاول|الاسطي|الحاج|المعلم|م|ا|السيد)$/.test(nrm(w[k0]))&&nrm(w[k0+1]||''))k0++;if(CN_FIRST.test(nrm(w[k0]||''))||/^(المقاول|مقاول|للمقاول)$/.test(y)){var nm=take(w,k0,4);if(nm&&nrm(nm).length>=3&&(nrm(nm).indexOf(' ')>0||CN_FIRST.test(nrm(nm))||/مقاول/.test(y))&&!cnmPlace(nm))return nm}}
   /* «دفعة من الحساب ريفر كول»: اقتراح للمراجعة فقط، لا يُعتمد وحده عند التحميل */
   if(loose&&/^(الحساب|حساب)$/.test(y)&&w[i+1]){var lo=take(w,i+1,3);if(lo&&nrm(lo).length>3&&!boqTrade(lo)&&!cnmPlace(lo))return lo}
   if(CN_FIRST.test(y)&&w[i+1]){var p2=take(w,i,4);if(nrm(p2).indexOf(' ')>0&&!cnmPlace(p2))return p2}}}}
 return''}
/* اسم المقاول لصف من السجل: خانة الاسم ثم خانة رقم المستند ثم البيان والملاحظات والبند */
function cnmRow(r){var a=cnmClean(r.who)||cnmClean(r.no);if(a)return a;a=cnmWho([r.det,r.note,r.band,r.doc]);if(a)return a;
 var s=ledSupName(r.det),c=cnmClean(s);return c&&s!==String(r.det).trim()&&!boqTrade(c)?c:''}
/* الاسم القديم يبقى مرادفًا، فلا يعود المقاول مكررًا عند تحميل كشف مكتوب فيه الاسم القديم */
function cnmAka(n){var k=nrm(n);if(!k)return'';var c=(S.cfg.contractors||[]).filter(function(c){return(c.aka||[]).some(function(a){return nrm(a)===k})})[0];return c?c.id:''}
(function(){var a=impMatchCon,b=ledMatchCon;impMatchCon=function(n){return cnmAka(n)||a.apply(this,arguments)};ledMatchCon=function(n){return cnmAka(n)||b.apply(this,arguments)}})();
function cnmScan(){var L=S.cfg.contractors||[],byN={},cnt={},ex={};L.forEach(function(c){var k=nrm(c.name);if(!byN[k])byN[k]=c});
 S.txs.forEach(function(t){if(!t.party_id)return;cnt[t.party_id]=(cnt[t.party_id]||0)+1;if(!ex[t.party_id])ex[t.party_id]=t});
 var o=[];L.forEach(function(c){if(c.nameOk===c.name||cnmBadC(c))return;var r=null;
  {var s=cnmSplit(c.name);if(s.work&&s.name&&nrm(s.name)!==nrm(c.name))r={k:'mix',to:s.name,work:s.work,why:'الاسم ملحق به بيان: «'+s.work+'»'}
   else if(byN[nrm(c.name)]!==c)r={k:'dup',to:c.name,why:'مسجل مرتين بنفس الاسم'}}
  if(r){r.c=c;r.n=cnt[c.id]||0;r.ex=ex[c.id];o.push(r)}});return o}
/* هدف الدمج: مقاول آخر يحمل الاسم المكتوب نفسه */
function cnmTarget(id,name){var k=nrm(name).replace(/ /g,'');return(S.cfg.contractors||[]).filter(function(c){return c.id!==id&&nrm(c.name).replace(/ /g,'')===k})[0]||null}
/* الدمج ممنوع إذا كان للاثنين مستخلصات تراكمية في مشروع واحد: جمعهما يُفسد «ما سبق صرفه» */
function cnmClash(a,b){var A={},x='';S.txs.forEach(function(t){if(t.type==='sub'&&t.cum&&t.party_id===a&&t.status!=='cancelled')A[t.project_id]=1});S.txs.forEach(function(t){if(!x&&t.type==='sub'&&t.cum&&t.party_id===b&&t.status!=='cancelled'&&A[t.project_id])x=t.project_id});return x}
/* ===== حركات مقاولين بلا اسم صحيح: نقترح الاسم من بيان الحركة نفسها ونجمعها ===== */
function cnmTxText(t){var k=String(t.imp_key||'').split('|');return[k[0]==='L'&&!/^[\d\s.]*$/.test(k[3]||'')?k[3]:'',t.desc].concat((t.lines||[]).map(function(l){return l.name}),(t.imp_items||[]).map(function(x){return x.d}),[t.note,t.work])}
function cnmLost(){var G={},bad={},ck={};S.txs.forEach(function(t){if(!t.party_id||t.status==='cancelled'||!(t.type==='sub'||((t.type==='payment'||t.type==='adv')&&t.kind==='contractor')))return;var b=ck[t.party_id];if(b==null)b=ck[t.party_id]=cnmBadId(t.party_id);if(!b)return;bad[t.party_id]=1;
  var c=S.cfg.contractors.filter(function(x){return x.id===t.party_id})[0],w=cnmWho(cnmTxText(t),1)||(c&&c.name!==CNM_UNK?cnmWho([c.name],1):''),label=w||(c&&c.name!==CNM_UNK?c.name:String(t.desc||(t.lines||[]).map(function(l){return l.name}).filter(Boolean)[0]||'بلا بيان').slice(0,60));
  var k=(w?'n|':'x|')+nrm(label),o=G[k]=G[k]||{k:k,who:w,label:label,txs:[],amt:0,ps:{},ds:{}};o.txs.push(t);o.amt=r2(o.amt+sumTx(t));o.ps[pname(t.project_id)||'بلا مشروع']=1;var d=String(t.desc||'').trim();if(d&&Object.keys(o.ds).length<3)o.ds[d.slice(0,90)]=1});
 return Object.keys(G).map(function(k){return G[k]}).sort(function(a,b){return(b.who?1:0)-(a.who?1:0)||b.amt-a.amt})}
function cnmLostHtml(L){if(!L.length)return'';var kn=L.filter(function(x){return x.who}),n=sum(L,function(x){return x.txs.length});
 return'<div class="card"><h3>أعمال مسجلة بلا اسم مقاول صحيح ('+n+' حركة بقيمة '+fmt(sum(L,function(x){return x.amt}))+')</h3><div class="hint">الاسم المقترح مأخوذ من بيان الحركة نفسها. راجعه أو عدّله أو اترك الخانة فارغة. إن كان الاسم في عمود آخر من الشيت (ملاحظات أو اسم المقاول) فأعد تحميل نفس الملف من «استيراد سجل مجمّع»: يصحّح الأسماء ولا يكرر الحركات.</div>'+
  '<div class="flt noprint"><button class="btn" data-a="go" data-p="ledimp">إعادة تحميل الشيت لتصحيح الأسماء</button></div>'+
  L.slice(0,200).map(function(x,i){return'<div class="cnl" style="border-top:1px solid var(--bd);padding:8px 0"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" class="cnl_ck" data-k="'+h(x.k)+'"'+(x.who?' checked':'')+'><span><b>'+(x.who?'← '+h(x.who):h(x.label))+'</b> <span class="tag '+(x.who?'g':'w')+'">'+(x.who?'الاسم من البيان':'لا اسم في البيان')+'</span><br><span class="mut" style="font-size:13px">'+x.txs.length+' حركة · '+fmt(x.amt)+' · '+h(Object.keys(x.ps).join('، '))+(Object.keys(x.ds).length?'<br>البيان: '+Object.keys(x.ds).map(h).join(' / '):'')+'</span></span></label><input class="cnl_in" list="cnm_dl" value="'+h(x.who)+'" placeholder="اسم المقاول (اختياري — اكتب أو اختر)" style="width:100%;max-width:360px;margin-top:4px"></div>'}).join('')+(L.length>200?'<div class="hint">معروض أكبر 200 مجموعة؛ يظهر الباقي بعد التطبيق.</div>':'')+'</div>'}
function cnmLostPick(){var M={};cnmLost().forEach(function(x){M[x.k]=x});var J=[];document.querySelectorAll('.cnl').forEach(function(e){var c=e.querySelector('.cnl_ck'),v=e.querySelector('.cnl_in').value.trim();if(c.checked&&v&&M[c.dataset.k])J.push({g:M[c.dataset.k],to:v})});return J}
ACT.cnmLostGo=async function(_p,J0){if(!isFin())return;if(!Array.isArray(J0))J0=null;cnmFull();var J=J0||cnmLostPick();
 if(!J.length){toast('حدّد مجموعة واكتب اسم مقاولها أولًا');return}var N=sum(J,function(x){return x.g.txs.length});if(!J0&&!confirm('نقل '+N+' حركة إلى أسماء مقاوليها؟\nالمبالغ والتواريخ والمشاريع لا تتغير.'))return;
 var C0=S.cfg.contractors.slice(),mv=[],now=new Date().toISOString(),cb=typeof closedBlock==='function',sk=0,made=[];
 J.forEach(function(j){var id=ledMatchCon(j.to)||(cnmTarget('',j.to)||{}).id||'';if(!id||cnmBadId(id)){id=uid();var tr='';j.g.txs.some(function(t){tr=boqTrade((t.work||'')+' '+(t.desc||''));return!!tr});S.cfg.contractors.push({id:id,name:j.to,trade:tr||'',phone:'',open:0,auto:'import'});made.push(id)}
  j.g.txs.forEach(function(t){if(cb&&closedBlock(t.date)){sk++;return}mv.push([t.id,t.party_id]);t.party_id=id;t.updated=now})});
 var ids={};mv.forEach(function(m){ids[m[0]]=m[1]});var L=S.txs.filter(function(t){return ids[t.id]});
 if(L.length&&!await dbSetMany('txs',L)){L.forEach(function(t){t.party_id=ids[t.id]});S.cfg.contractors=C0;toast('تعذّر الحفظ — لم يُنقل شيء');render();return}
 /* الاسم الخاطئ الذي لم تعد له حركة ولا رصيد يُحذف من السجل */
 var use={};S.txs.forEach(function(t){if(t.party_id)use[t.party_id]=1});S.projects.forEach(function(p){(p.conItems||[]).forEach(function(i){use[i.con]=1})});var was={};mv.forEach(function(m){was[m[1]]=1});
 var gone=S.cfg.contractors.filter(function(c){return was[c.id]&&!use[c.id]&&cnmBadC(c)&&!num(c.open)});S.cfg.contractors=S.cfg.contractors.filter(function(c){return gone.indexOf(c)<0});
 var U=S.cfg.cnmUndo=S.cfg.cnmUndo||[];U.push({k:'lost',old:N+' حركة',to:J.length+' اسم',mv:mv.map(function(m){return m.join('|')}),gone:gone,made:made});S.cfg.cnmUndo=U.slice(-30);
 var ok=await saveCfg();if(window.perfClear)perfClear();render();if(ok)toast('صُحّح اسم المقاول في '+L.length+' حركة'+(sk?' — '+sk+' في فترة مقفلة لم تتغير':''))};
/* قوائم اختيار المقاول: بيان العمل ليس اختيارًا (يبقى ظاهرًا إن كان هو المختار في حركة قديمة) */
(function(){var o=opts;opts=function(list,sel){if(list&&list.length&&list===S.cfg.contractors){var a=[].slice.call(arguments);var V=list.filter(function(c){return c.id===sel||c.nameOk===c.name||!cnmIsWork(c.name)});
  /* شاشة المقاولين: مع اختيار مشروع تظهر أسماء مقاوليه فقط */
  if(S.view==='subs'&&a[4]==='كل المقاولين'){var pj=(S.lf.subs||{}).project||(S.scope&&S.scope.pid)||'';if(pj){var on={};S.txs.forEach(function(t){if(t.party_id&&t.project_id===pj)on[t.party_id]=1});var P=V.filter(function(c){return on[c.id]||c.id===sel});if(P.length)V=P}}
  a[0]=V;return o.apply(this,a)}return o.apply(this,arguments)}})();
MENU.push(['connames','🏷️','تنظيف أسماء المقاولين','fin','hide']);
(function(){var h4=HUBS.filter(function(x){return x.id==='h4'})[0];if(h4&&h4.v.indexOf('connames')<0)h4.v.splice(2,0,'connames');HUB_SHORT.connames='تنظيف الأسماء'})();
/* التنظيف يعمل على كل المشاريع: وضع «التركيز» يخفي حركات المشاريع الأخرى فيبدو المقاول بلا حركات */
function cnmFull(){if(S.scope&&typeof scClear==='function')scClear(true)}
VIEWS.connames=function(){cnmFull();var LS=cnmLost(),R=cnmScan(),U=S.cfg.cnmUndo||[],n=0;
 var cards=R.map(function(r){var c=r.c,t=r.ex;return'<div class="card cnm" data-id="'+h(c.id)+'" style="margin-bottom:8px"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" class="cnm_ck" data-id="'+h(c.id)+'"'+(r.to&&r.k==='mix'?' checked':'')+'><span><b>'+h(c.name)+'</b><br><span class="mut" style="font-size:13px">'+h(r.why)+' · '+r.n+' حركة'+(t?' · مثال: '+h((t.date||'')+' '+pname(t.project_id)+' '+fmt(sumTx(t))):'')+'</span></span></label>'+
  '<div class="fg" style="margin-top:6px">'+fld('الاسم الصحيح (اختياري — اكتب أو اختر)','<input id="cnm_'+h(c.id)+'" list="cnm_dl" value="'+h(r.to)+'" placeholder="اتركه فارغًا إن كنت لا تعرفه">')+'</div><button class="btn sm" data-a="cnmOk" data-p="'+h(c.id)+'">الاسم صحيح، لا تنبّهني</button> <button class="btn sm" data-a="conFile" data-p="'+h(c.id)+'">حركاته</button></div>'}).join('');
 return pg('🏷️ تنظيف أسماء المقاولين','','<div class="hint" style="margin-bottom:10px"><b>الخطأ:</b> اسم بند مكتوب مكان اسم المقاول أو ملحق به ← <b>لماذا:</b> يتوزع حساب المقاول الواحد على أكثر من اسم فلا يظهر رصيده الحقيقي ← <b>الصحيح:</b> الاسم وحده، والبند في خانة البند. لا يتغير شيء إلا ما تحدده أنت، والمبالغ والتواريخ والمشاريع لا تتغير.</div>'+
  dlist('cnm_dl',(S.cfg.contractors||[]).map(function(c){return c.name}))+(LS.length||R.length?'<div class="flt noprint"><button class="btn p" data-a="cnmAllGo">✔ تطبيق كل المحدد</button></div>':'')+cnmLostHtml(LS)+(R.length?'<div class="flt noprint"><button class="btn" data-a="cnmAll">تحديد ما له اسم مقترح</button></div>'+cards:(LS.length?'':'<div class="hint g">لا أسماء مقاولين تحتاج تنظيفًا ✔</div>'))+
  (U.length?'<div class="card"><h3>آخر التعديلات</h3><button class="btn" data-a="cnmUndo">↩ تراجع عن آخر تعديل ('+h(U[U.length-1].old+' ← '+U[U.length-1].to)+')</button></div>':''))};
ACT.cnmAll=function(){document.querySelectorAll('.cnm_ck').forEach(function(e){var i=$('cnm_'+e.dataset.id);e.checked=!!(i&&i.value.trim())})};
ACT.cnmOk=async function(id){var c=S.cfg.contractors.filter(function(x){return x.id===id})[0];if(!c)return;c.nameOk=c.name;if(await saveCfg())render()};
/* تطبيق اسم واحد: إعادة تسمية، أو دمج في مقاول قائم بنفس الاسم. يرجع نص الخطأ أو '' */
async function cnmApply(id,to){var c=S.cfg.contractors.filter(function(x){return x.id===id})[0];to=String(to||'').trim();if(!c||!to)return'لا اسم';
 var tg=cnmTarget(id,to),old=c.name,U=S.cfg.cnmUndo=S.cfg.cnmUndo||[],split=cnmSplit(old);
 if(!tg){if(to===old)return'الاسم لم يتغير';var bk={trade:c.trade||'',aka:(c.aka||[]).slice()};c.aka=(c.aka||[]).concat([old]);c.name=to;if(!c.trade&&boqTrade(split.work||old))c.trade=boqTrade(split.work||old);U.push({k:'ren',id:id,old:old,to:to,bk:bk});if(!await saveCfg()){c.name=old;c.trade=bk.trade;c.aka=bk.aka;U.pop();return'تعذّر الحفظ'}return''}
 var cl=cnmClash(id,tg.id);if(cl)return'للاسمين مستخلصات تراكمية في «'+pname(cl)+'» — راجعها أولًا';
 var now=new Date().toISOString(),L=S.txs.filter(function(t){return t.party_id===id}),P=S.projects.filter(function(p){return(p.conItems||[]).some(function(i){return i.con===id})}),items=[];
 L.forEach(function(t){t.party_id=tg.id;t.updated=now});
 if(L.length&&!await dbSetMany('txs',L)){L.forEach(function(t){t.party_id=id});return'تعذّر الحفظ — لم يُنقل شيء'}
 for(var j=0;j<P.length;j++){P[j].conItems.forEach(function(i){if(i.con===id){i.con=tg.id;items.push(i.id)}});await dbSet('projects',P[j])}
 /* حالات الاعتماد المحفوظة تُنسخ للاسم الباقي حتى لا يعود كشف معتمد إلى «قيد المراجعة» */
 var W=S.cfg.wk||{};Object.keys(W).forEach(function(k){var q=k.split('|');if(q[2]===id){var nk=q[0]+'|'+q[1]+'|'+tg.id;if(!W[nk])W[nk]=W[k]}});
 var bo=num(tg.open);tg.open=r2(bo+num(c.open));tg.aka=(tg.aka||[]).concat([old],c.aka||[]);S.cfg.contractors=S.cfg.contractors.filter(function(x){return x!==c});
 U.push({k:'mrg',id:id,old:old,to:tg.name,tg:tg.id,c:JSON.parse(JSON.stringify(c)),txs:L.map(function(t){return t.id}),items:items,open:bo});
 if(!await saveCfg()){L.forEach(function(t){t.party_id=id});await dbSetMany('txs',L);S.cfg.contractors.push(c);tg.open=bo;U.pop();return'تعذّر الحفظ'}return''}
function cnmPick(){var J=[];document.querySelectorAll('.cnm_ck').forEach(function(e){if(e.checked){var i=$('cnm_'+e.dataset.id);J.push({id:e.dataset.id,to:i?i.value.trim():''})}});return J}
ACT.cnmGo=async function(_p,J0){if(!isFin())return;if(!Array.isArray(J0))J0=null;cnmFull();var J=J0||cnmPick();
 var E=J.filter(function(x){return!x.to}).length;J=J.filter(function(x){return x.to});if(!J.length){toast(E?'اكتب الاسم الصحيح للمحدد أولًا':'حدّد اسمًا واحدًا على الأقل');return}
 var mg=J.filter(function(x){return cnmTarget(x.id,x.to)}).length;if(!J0&&!confirm('تنظيف '+J.length+' اسم'+(mg?' (منها '+mg+' تُدمج في مقاول قائم بنفس الاسم)':'')+'؟\nالمبالغ والتواريخ والمشاريع لا تتغير.'))return;
 /* الأسماء المتطابقة مع اختلاف المسافات («ريفركول/ريفر كول»): نبدأ بالمكتوب بمسافات ليكون الاسم الباقي */
 J.sort(function(a,b){return b.to.split(' ').length-a.to.split(' ').length});var ok=0,er=[];for(var q=0;q<J.length;q++){var x=await cnmApply(J[q].id,J[q].to);if(x)er.push(J[q].to+': '+x);else ok++}
 S.cfg.cnmUndo=(S.cfg.cnmUndo||[]).slice(-30);if(window.perfClear)perfClear();render();toast('نُظّف '+ok+' اسم'+(er.length?' — لم يتم: '+er.join(' / '):''))};
ACT.cnmAllGo=async function(){if(!isFin())return;cnmFull();var A=cnmPick().filter(function(x){return x.to}),B=cnmLostPick(),n=sum(B,function(x){return x.g.txs.length});if(!A.length&&!B.length){toast('لا شيء محدد');return}
 if(!confirm('تطبيق المحدد: '+(A.length?'تصحيح/دمج '+A.length+' اسم':'')+(A.length&&B.length?' و':'')+(B.length?'نقل '+n+' حركة إلى مقاوليها':'')+'؟\nالمبالغ والتواريخ والمشاريع لا تتغير، ويمكن التراجع.'))return;if(A.length)await ACT.cnmGo('',A);if(B.length)await ACT.cnmLostGo('',B)};
ACT.cnmUndo=async function(){cnmFull();var U=S.cfg.cnmUndo||[],u=U[U.length-1];if(!u||!isFin())return;
 if(u.k==='ren'){var c=S.cfg.contractors.filter(function(x){return x.id===u.id})[0];if(c){c.name=u.old;c.trade=u.bk.trade;c.aka=u.bk.aka}}
 else if(u.k==='lost'){var ix={};u.mv.forEach(function(x){var q=x.split('|');ix[q[0]]=q[1]});var B=S.txs.filter(function(t){return ix[t.id]}),cur=B.map(function(t){return t.party_id});B.forEach(function(t){t.party_id=ix[t.id];t.updated=new Date().toISOString()});if(B.length&&!await dbSetMany('txs',B)){B.forEach(function(t,i){t.party_id=cur[i]});toast('تعذّر التراجع');return}
  var us={};S.txs.forEach(function(t){us[t.party_id]=1});S.cfg.contractors=S.cfg.contractors.filter(function(c){return u.made.indexOf(c.id)<0||us[c.id]}).concat(u.gone)}
 else{var tg=S.cfg.contractors.filter(function(x){return x.id===u.tg})[0],m={};u.txs.forEach(function(i){m[i]=1});var L=S.txs.filter(function(t){return m[t.id]&&t.party_id===u.tg});L.forEach(function(t){t.party_id=u.id;t.updated=new Date().toISOString()});
  if(L.length&&!await dbSetMany('txs',L)){L.forEach(function(t){t.party_id=u.tg});toast('تعذّر التراجع');return}
  for(var p of S.projects){var hit=false;(p.conItems||[]).forEach(function(i){if(u.items.indexOf(i.id)>=0){i.con=u.id;hit=true}});if(hit)await dbSet('projects',p)}
  if(tg){tg.open=u.open;var dr=[u.old].concat(u.c.aka||[]);tg.aka=(tg.aka||[]).filter(function(a){return dr.indexOf(a)<0})}S.cfg.contractors.push(u.c)}
 U.pop();await saveCfg();if(window.perfClear)perfClear();render();toast('تم التراجع')};
/* تنبيه داخل شاشة المقاولين نفسها */
(function(){var v=VIEWS.subs;VIEWS.subs=function(){var o=v.apply(this,arguments);if(!isFin())return o;var LS=cnmLost(),n=cnmScan().length,ln=sum(LS,function(x){return x.txs.length}),lk=sum(LS,function(x){return x.who?x.txs.length:0});if(ln)o='<div class="hint w noprint" style="margin-bottom:8px">🏷️ '+ln+' حركة مقاولين بلا اسم صحيح (بقيمة '+fmt(sum(LS,function(x){return x.amt}))+')'+(lk?'، عُرف الاسم من البيان في '+lk+' منها':'')+' ← <button class="btn sm p" data-a="go" data-p="connames">راجع وطبّق</button></div>'+o;return n?'<div class="hint w noprint" style="margin-bottom:8px">🏷️ '+n+' اسم مقاول ملحق به بيان عمل أو مكرر ← يتوزع حسابه على أكثر من اسم ← <button class="btn sm" data-a="go" data-p="connames">راجع الأسماء</button></div>'+o:o}})();
/* كتابة اسم في الخانة تحدد مجموعتها تلقائيًا */
document.addEventListener('input',function(e){var t=e.target;if(!t.classList||!t.classList.contains('cnl_in'))return;var c=t.closest('.cnl').querySelector('.cnl_ck');if(c)c.checked=!!t.value.trim()});
