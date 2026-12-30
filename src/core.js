'use strict';
var NS='v4';
var FIREBASE_CONFIG={apiKey:"AIzaSyBb80zFyo-kaykUD58wttrpCGsHDdqCTfw",authDomain:"moqawel-claude.firebaseapp.com",projectId:"moqawel-claude",storageBucket:"moqawel-claude.firebasestorage.app",messagingSenderId:"949127912931",appId:"1:949127912931:web:b80df53ddbc36549e114d6"};
var PCATS_DEFAULT=['صحية','كهربائية','معمارية','إنذار','غازات','تكييف','أخرى'];var PCATS_OLD=['كهرباء','صحي','أعمال دهانات','أخرى'];
function bondInit(p){return(p.bond_init!=null&&p.bond_init!=='')?num(p.bond_init):r2(num(p.value)*0.015)}
function bondFinal(p){return(p.bond_final!=null&&p.bond_final!=='')?num(p.bond_final):r2(pval(p)*0.05)}
function expCost(p){if(!p)return 0;if(p.exp_manual||(p.exp_manual===undefined&&num(p.expected_cost)>0))return num(p.expected_cost);return r2(pval(p)*0.75)}
function pjYear(p){var d=String(p.start||p.created||today()).slice(0,4);return(+d||new Date().getFullYear())%100}
function pjCode2(y,n){return(y<10?'0':'')+y+'-'+(n<10?'00':n<100?'0':'')+n}
function pjNextCode(y){y=y==null?new Date().getFullYear()%100:y;var m=0;S.projects.forEach(function(p){var x=String(p.code||'').match(/^(\d\d)-(\d+)$/);if(x&&+x[1]===y&&+x[2]>m)m=+x[2]});return pjCode2(y,m+1)}
async function pjEnsureCodes(){if(!isFin())return;var L=S.projects.filter(function(p){return!p.code}).sort(function(a,b){return String(a.created||'').localeCompare(String(b.created||''))});for(var i=0;i<L.length;i++){L[i].code=pjNextCode(pjYear(L[i]));await dbSet('projects',L[i])}}
var ECATS_DEFAULT=['تأمينات','ضرائب','إكراميات','ضيافة وبوفيه','نقل وانتقالات','وقود','تراخيص ورسوم','عمولات بنكية','سلامة مهنية','سداد ضريبة قيمة مضافة','سداد ضرائب (خصم وإضافة / أرباح)','سداد تأمينات اجتماعية','رسوم الاتحاد المصري للمقاولين','إيجارات','مرافق (كهرباء/مياه/اتصالات)','عدد وأدوات','صيانة معدات','رواتب إدارية','أخرى'];
function defaultCfg(){return{company:{name:'',phone:'',address:''},pcats:PCATS_DEFAULT.slice(),units:['م','م2','م3','عدد','طن','كجم','متر طولي','لفة','مقطوعية','يوم'],
ecats:ECATS_DEFAULT.slice(),
rcats:['دفعة مقدمة','مستخلص جاري','مستخلص ختامي','محتجز / ضمان أعمال','أخرى'],
catalog:[],contractors:[],suppliers:[],workers:[],customers:[],staff:[],supInfo:{},costFactors:{tax:0,ins:0,other:0},roles:{}};}
var S={db:null,user:'',role:'admin',view:'accounts',vp:null,tab:'boq',accounts:[],projects:[],txs:[],cfg:defaultCfg(),rf:{},lf:{},modalSave:null};
var $=function(id){return document.getElementById(id)};
function h(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function num(v){if(typeof v==='number')return isFinite(v)?v:0;var s=String(v==null?'':v).replace(/[٠-٩]/g,function(d){return'٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[,٬\s]/g,'').replace('٫','.');var n=parseFloat(s);return isFinite(n)?n:0}
function r2(n){return Math.round((n+Number.EPSILON)*100)/100}
function fmt(n){n=r2(num(n));return n.toLocaleString('en-US',{maximumFractionDigits:2})}
function fq(n){n=Math.round(num(n)*1000)/1000;return n.toLocaleString('en-US',{maximumFractionDigits:3})}
function uid(){return'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function addMonths(iso,m){if(!iso)return'';var p=iso.split('-').map(Number);var d=new Date(p[0],p[1]-1+m,1);var last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(p[2],last));return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function daysTo(iso){if(!iso)return null;var p=iso.split('-').map(Number);var t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(p[0],p[1]-1,p[2])-t)/864e5)}
function initialDate(p){return p.start&&p.months?addMonths(p.start,num(p.months)):''}
function finalDate(p){var i=initialDate(p);return i?addMonths(i,12):''}
function toast(m){var t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(function(){t.style.display='none'},3200)}
function by(a,f){return a.slice().sort(function(x,y){var u=f(x),v=f(y);return u<v?-1:u>v?1:0})}
function sum(a,f){var s=0;for(var i=0;i<a.length;i++)s+=num(f?f(a[i]):a[i]);return s}
function cls(n){return n>0.004?'good':n<-0.004?'bad':''}

/* ---------- local fallback db ---------- */
function makeLocalDb(){var K='moqawel_pro_v4';function ld(){try{return JSON.parse(localStorage.getItem(K)||'{}')}catch(e){return{}}}function sv(d){try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}}
var db={collection:function(n){var flt=null;var api={where:function(f,op,v){flt=[f,v];return api},get:function(){var c=ld()[n]||{};var ids=Object.keys(c).filter(function(id){return!flt||c[id][flt[0]]===flt[1]});return Promise.resolve({docs:ids.map(function(id){return{id:id,data:function(){return c[id]}}})})},doc:function(id){return{_n:n,_id:id,set:function(o){var d=ld();d[n]=d[n]||{};d[n][id]=JSON.parse(JSON.stringify(o));sv(d);return Promise.resolve()},delete:function(){var d=ld();if(d[n])delete d[n][id];sv(d);return Promise.resolve()},get:function(){var c=ld()[n]||{};return Promise.resolve({exists:!!c[id],data:function(){return c[id]}})}}}};return api},doc:function(p){var a=p.split('/');return db.collection(a[0]).doc(a[1])},batch:function(){var ops=[];return{set:function(ref,o){ops.push([ref,o])},delete:function(ref){ops.push([ref,null])},commit:function(){var d=ld();ops.forEach(function(x){var r=x[0];d[r._n]=d[r._n]||{};if(x[1]===null)delete d[r._n][r._id];else d[r._n][r._id]=JSON.parse(JSON.stringify(x[1]))});sv(d);return Promise.resolve()}}}};return db}

/* ---------- persistence ----------
   كل بيانات نسخة Claude تُحفظ في مجموعات بادئتها claude_v4_ فقط، فلا تتشارك أي مجموعة مع نسخ ChatGPT / Google Studio
   (التي تستخدم projects و batches و pending و cashAccounts و meta/config...). */
var PFX='claude_v4_';
var COL={projects:PFX+'projects',txs:PFX+'txs',accounts:PFX+'accounts',sitereps:PFX+'sitereps',files:PFX+'files'};
var CFGDOC=PFX+'meta/config';
var LEGACY={projects:'projects',txs:'txs',accounts:'accounts'};   // أماكن النسخة القديمة المشتركة (قبل العزل)
/* Firestore لا يقبل مصفوفة داخل مصفوفة: نحوّل الداخلية إلى كائن بمفاتيح 0,1,2 (يبقى c[0] يعمل عند القراءة) */
function flatNest(v,inArr){if(Array.isArray(v)){var r=v.map(function(x){return flatNest(x,true)});if(inArr){var o={};r.forEach(function(x,i){o[i]=x});return o}return r}if(v&&typeof v==='object'){var q={};Object.keys(v).forEach(function(k){q[k]=flatNest(v[k],false)});return q}return v}
function clean(o){var c=flatNest(JSON.parse(JSON.stringify(o)),false);c.ns=NS;return c}
/* دفعات متوازية (حتى 6 في وقت واحد، 500 عملية للدفعة) بدل التتابع — الحذف/الحفظ الكبير أسرع عدة أضعاف */
async function dbPar(jobs,lim){var i=0,err=null;async function w(){while(i<jobs.length&&!err){var j=jobs[i++];try{await j()}catch(e){err=e}}}await Promise.all(Array.from({length:Math.min(lim||6,jobs.length)},w));if(err)throw err}
async function dbSetMany(col,arr){if(!arr.length)return true;try{var jobs=[],n=0,tot=Math.ceil(arr.length/500);for(var i=0;i<arr.length;i+=500)(function(part){jobs.push(async function(){var b=S.db.batch();part.forEach(function(o){b.set(S.db.collection(COL[col]).doc(o.id),clean(o))});await b.commit();n++;if(tot>3)toast('جارٍ الحفظ… '+n+'/'+tot)})})(arr.slice(i,i+500));await dbPar(jobs);return true}catch(e){console.error(e);toast('⚠ تعذر الحفظ — تحقق من الاتصال');return false}}
async function dbDelMany(col,ids){if(!ids.length)return true;var code='',parts=[],ok=[],n=0;for(var i=0;i<ids.length;i+=500)parts.push(ids.slice(i,i+500));
 try{await dbPar(parts.map(function(part,x){return async function(){var b=S.db.batch();part.forEach(function(id){b.delete(S.db.collection(COL[col]).doc(id))});await b.commit();ok[x]=1;n++;if(parts.length>3)toast('جارٍ الحذف… '+n+'/'+parts.length)}}));return true}catch(e){console.error(e);code=(e&&e.code)||(e&&e.message)||'error';
 if(col==='txs'&&/permission/i.test(code)){try{await dbPar(parts.map(function(part,x){return async function(){if(ok[x])return;var b2=S.db.batch();part.forEach(function(id){b2.set(S.db.collection(COL[col]).doc(id),{purged:true,status:'cancelled',purged_at:new Date().toISOString()},{merge:true})});await b2.commit()}}));S.softDel=true;toast('حُذفت الحركات حذفًا منطقيًا — قواعد قاعدة البيانات تمنع الحذف النهائي (تظهر الحركات محذوفة ولا تُحسب)');return true}catch(e2){code=(e2&&e2.code)||code}}
 dbDelFail(col,code);return false}}
function dbDelFail(col,code){var perm=/permission/i.test(code);toast('⚠ تعذر الحذف ('+code+')');if(typeof modal!=='function')return;modal('تعذّر الحذف','<div class="hint"><b>رمز الخطأ:</b> '+h(code)+'</div>'+(perm?'<p>قاعدة البيانات رفضت الحذف لأن حسابك ليس له هذه الصلاحية. الحذف للمدير فقط؛ إن كنت المدير فراجع دورك من الإعدادات ← المستخدمون والصلاحيات.</p>':'<p>تحقق من الاتصال بالإنترنت وأعد المحاولة. إن تكرر، أرسل رمز الخطأ أعلاه.</p>'),{saveLabel:'حسنًا',save:async function(){closeModal();return true}})}
async function dbSet(col,o){try{await S.db.collection(COL[col]).doc(o.id).set(clean(o));return true}catch(e){S.dbErr=e;console.error(e);toast('⚠ تعذر الحفظ — تحقق من الاتصال');return false}}
async function dbDel(col,id){try{await S.db.collection(COL[col]).doc(id).delete();return true}catch(e){console.error(e);toast('⚠ تعذر الحذف');return false}}
function trashFit(){var T=S.cfg&&S.cfg.trash;if(!T||!T.length)return;var len=function(){return JSON.stringify(T).length};while(T.length>1&&len()>250000)T.shift();if(len()>250000&&T[0]&&T[0].txs){T[0].n=T[0].txs.length;delete T[0].txs}}
/* الإعدادات مستند واحد: نكتب المفاتيح التي تغيّرت فقط، فلا يمسح حفظ مستخدم ما حفظه آخر في قائمة أخرى */
var CFG_SH=null,CFG_SITE=['catalog','suppliers','contractors','customers','workers','units','supCodes','catCodes','secCodes','revCodes','pcats','ecats','pcats_v5','ecats_v7'];/* ما يحق للموقع إضافته — مطابق لـ firestore.rules */
function cfgShadow(){CFG_SH={};var c=clean(S.cfg);Object.keys(c).forEach(function(k){CFG_SH[k]=JSON.stringify(c[k])})}
async function saveCfg(){try{trashFit();var c=clean(S.cfg),ref=S.db.doc(CFGDOC);
 if(CFG_SH&&typeof ref.update==='function'){var u={},n=0;Object.keys(c).forEach(function(k){if(CFG_SH[k]!==JSON.stringify(c[k])){u[k]=c[k];n++}});Object.keys(CFG_SH).forEach(function(k){if(!(k in c)){u[k]=firebase.firestore.FieldValue.delete();n++}});if(S.role!=='admin'&&S.role!=='accountant')Object.keys(u).forEach(function(k){if(CFG_SITE.indexOf(k)<0){delete u[k];n--}});if(!n)return true;
  try{await ref.update(u)}catch(e){if(!e||e.code!=='not-found')throw e;await ref.set(c)}}
 else await ref.set(c);CFG_SH={};Object.keys(c).forEach(function(k){CFG_SH[k]=JSON.stringify(c[k])});return true}catch(e){console.error(e);toast('⚠ تعذر حفظ الإعدادات ('+((e&&e.code)||'error')+')');return false}}
function qNs(name){var r=S.db.collection(name);return r.where?r.where('ns','==',NS).get():r.get()}
/* نقل لمرة واحدة: ينسخ بيانات v4 من المجموعات المشتركة القديمة إلى المجموعات المعزولة (لا يحذف شيئًا من القديم) */
async function migrateLegacy(){var counts={},had=0;
 try{var lc=await S.db.doc('meta/config_v4').get();if(lc.exists){var ex=await S.db.doc(CFGDOC).get();if(!ex.exists){var d=Object.assign(defaultCfg(),lc.data());delete d.ns;S.cfg=Object.assign(S.cfg,d);counts.config=1}}}catch(e){console.error('mig cfg',e)}
 for(var k of Object.keys(LEGACY)){counts[k]=0;try{var old=await qNs(LEGACY[k]);var cur={};(await qNs(COL[k])).docs.forEach(function(d){cur[d.id]=1});
  for(var d of old.docs){if(cur[d.id])continue;var v=d.data();v.id=d.id;await S.db.collection(COL[k]).doc(d.id).set(clean(v));counts[k]++;had++}}catch(e){console.error('mig '+k,e);counts[k]='خطأ'}}
 S.cfg.migrated_v4={at:new Date().toISOString(),counts:counts};await saveCfg();return counts}
async function legacyCounts(){var r={};for(var k of Object.keys(LEGACY)){try{r[k]=(await qNs(LEGACY[k])).docs.length}catch(e){r[k]='؟'}}return r}
function withTO(pr,ms){return Promise.race([pr,new Promise(function(_,rj){setTimeout(function(){rj(new Error('timeout'))},ms||10000)})])}
async function loadAll(){S.loadErr=null;
 try{var c=await withTO(S.db.doc(CFGDOC).get());CFG_SH=null;if(c.exists){var cd0=c.data();S.cfg=Object.assign({},cd0);cfgShadow();S.cfg=Object.assign(defaultCfg(),cd0);var pc=S.cfg.pcats||[];if(!S.cfg.pcats_v5){S.cfg.pcats=PCATS_DEFAULT.concat(pc.filter(function(x){return PCATS_DEFAULT.indexOf(x)<0&&PCATS_OLD.indexOf(x)<0}));S.cfg.pcats_v5=true;if(typeof saveCfg==='function')saveCfg()}if(!S.cfg.ecats_v7){S.cfg.ecats=(S.cfg.ecats||[]).concat(ECATS_DEFAULT.filter(function(x){return(S.cfg.ecats||[]).indexOf(x)<0}));S.cfg.ecats_v7=true;if(typeof saveCfg==='function')saveCfg()}}else S.cfg=defaultCfg()}catch(e){console.error('cfg',e);S.loadErr=e&&e.code?e.code:(e&&e.message)||'error'}
 S.role=roleOf(S.user);
 if(!S.cfg.migrated_v4&&isFin()&&!S.loadErr){try{var m=await migrateLegacy();S.role=roleOf(S.user);var n=sum(Object.keys(m),function(k){return typeof m[k]==='number'?m[k]:0});if(n)toast('تم نقل '+n+' سجل إلى المجموعات المعزولة لنسخة Claude')}catch(e){console.error('migrate',e)}}
 if(S.loadErr){S.projects=[];S.txs=[];S.accounts=[];return}
 try{S.projects=(await withTO(qNs(COL.projects))).docs.map(function(d){var v=d.data();v.id=d.id;v.boq=v.boq||[];return v})}catch(e){toast('⚠ تعذر تحميل المشاريع')}
 try{S.txs=(await withTO(qNs(COL.txs))).docs.map(function(d){var v=d.data();v.id=d.id;return v}).filter(function(v){return!v.purged})}catch(e){S.txs=[];console.error('txs',e)}
 if(isFin()){try{S.accounts=(await withTO(qNs(COL.accounts))).docs.map(function(d){var v=d.data();v.id=d.id;return v})}catch(e){S.accounts=[]}}else{try{S.accounts=(await qNs(COL.accounts)).docs.map(function(d){var v=d.data();return{id:d.id,name:v.name,kind:v.kind,opening:0}})}catch(e){S.accounts=[]}}
 try{S.sitereps=(await withTO(qNs(COL.sitereps))).docs.map(function(d){var v=d.data();v.id=d.id;return v})}catch(e){S.sitereps=[]}
 if(typeof applyScope==='function')applyScope();if(typeof bqMigrate==='function')setTimeout(bqMigrate,1500);
}
/* ---------- roles ---------- */
function roleOf(email){var r=S.cfg.roles||{};var keys=Object.keys(r);if(!keys.length)return'admin';return r[(email||'').toLowerCase()]||'none'}
function isFin(){return S.role==='admin'||S.role==='accountant'}
function isAdmin(){return S.role==='admin'}
var ROLE_NAMES={admin:'مدير النظام',accountant:'محاسب',engineer:'مهندس موقع',supervisor:'إشراف فني'};
var MENU=[['home','🏠','الرئيسية','all','الرئيسية'],['mgr','🎯','لوحة المدير — أين نحن؟','fin','الرئيسية'],['plan','📅','الجدول الزمني والتقدم','fin','الرئيسية'],
['projects','🏗️','المشاريع','all','العمليات اليومية'],['drawings','📐','المخططات والقياس','all','العمليات اليومية'],['conflow','📑','دورة المقاول (مقاول ← بنود ← مستخلص ← سداد)','all','العمليات اليومية'],['subs','🤝','مقاولو الباطن','op','العمليات اليومية'],['labor','👷','العمالة اليومية','op','العمليات اليومية'],['purchases','🧱','المشتريات','op','العمليات اليومية'],['expenses','🧾','المصروفات','op','العمليات اليومية'],['revenues','💰','الإيرادات','fin','العمليات اليومية'],['progress','📐','الأعمال المنفذة (الإنجاز)','tech','العمليات اليومية'],
['quick','⚡','مصروف الموقع (تسجيل سريع)','op','الموقع'],['dayexp','🧾','مصروفات الموقع اليومية','op','hide'],['attend','📍','الحضور والانصراف','all','الموقع'],['sitereps','📝','التقرير اليومي للموقع','all','الموقع'],['paycenter','✅','مركز الصرف الأسبوعي','fin','hide'],['conrec','🧾','مطابقة المقاولين مع الشيتات','fin','hide'],['fixpay','🧩','دفعات مقاولين بلا اسم','fin','hide'],['confile','🗂️','ملف المقاول (تصحيح الحركات)','fin','hide'],['custrec','🔁','تسوية العهد الأسبوعية','fin','hide'],['custweek','🧮','العهدة والصرف الأسبوعي','fin','hide'],['sitemon','🛰️','متابعة المواقع','rep','hide'],['import','📥','استيراد كشوف الخميس','fin','hide'],['wkpay','💳','الصرف الأسبوعي','fin','الأسبوعي'],['wkwages','👷','كشف أجور العمال الأسبوعي','fin','hide'],['cashreq','🧮','المتطلبات النقدية الأسبوعية','fin','hide'],
['mpay','👔','مرتبات الموظفين الشهرية','fin','الرواتب'],
['accounts','🏦','الخزائن والبنوك','fin','المالية والمحاسبة'],['acct','📒','المحاسبة','fin','المالية والمحاسبة'],['costs','📈','التكاليف','fin','المالية والمحاسبة'],['budget','🚦','ميزانية البنود والتنبيهات','op','hide'],['costctl','📐','ضبط التكلفة وتحليل المقايسة','fin','المالية والمحاسبة'],
['projdata','📝','بيانات المشاريع (إدخال سريع)','fin','التقارير'],['alerts','🔔','مركز التنبيهات','fin','hide'],['dashboard','📊','لوحة التحكم','fin','hide'],['prcenter','🖨️','مركز التقارير والطباعة','fin','التقارير'],['reports','📑','التقارير','rep','التقارير'],
['review','✅','المراجعة والاعتماد','op','الإدارة'],['settings','⚙️','الإعدادات','adm','الإدارة']];
function menuAllowed(m){var k=m[3],r=S.role;if(r==='admin')return true;if(k==='adm')return false;if(r==='accountant')return true;if(k==='all')return true;if(k==='op')return r==='engineer';if(k==='tech')return true;if(k==='rep')return r==='supervisor';return false}

/* ---------- calc engine ---------- */
function apr(t){return t.status!=='pending'&&t.status!=='rejected'&&t.status!=='cancelled'}
function TX(){return S.txs.filter(apr)}
function proj(id){return S.projects.filter(function(p){return p.id===id})[0]}
function acc(id){return S.accounts.filter(function(a){return a.id===id})[0]}
function pname(id){var p=proj(id);return p?p.name:(id?'(مشروع محذوف)':'عام / غير موزع')}
function aname(id){var a=acc(id);return a?a.name:'—'}
function cname(id){var c=S.cfg.contractors.filter(function(x){return x.id===id})[0];return c?c.name:'—'}
function boqItem(pid,bid){var p=proj(pid);if(!p)return null;return p.boq.filter(function(b){return b.id===bid})[0]||null}
function boqLabel(b){return(b.code?b.code+' - ':'')+b.name}
function lineVal(l){return num(l.qty)*num(l.price)}
/* ضريبة المشتريات تكلفة على المشروع (قرار صاحب التطبيق). S.cfg.vatRecov=1 يعيدها ضريبة تُسترد */
function purVat(t){return S.cfg.vatRecov?num(t.vat):0}
function costOf(t){switch(t.type){case'purchase':return t.to_stock?0:num(t.total)-purVat(t);case'stock':return t.kind==='out'?num(t.amount):0;case'sub':return num(t.gross)-num(t.prior_paid);case'labor':return num(t.total);case'expense':return t.project_id&&!isVatSettle(t)&&!t.refund?num(t.amount):0;case'revenue':return t.project_id&&typeof whCostOf==='function'?whCostOf(t):0}return 0}
function cashMoves(t){var m=[];function o(a,v){if(num(v)&&a)m.push({acc:a,amt:-num(v)})}
 if(t.type==='adv'&&t.kind==='repay'){if(t.account_id&&num(t.amount))m.push({acc:t.account_id,amt:num(t.amount)});return m}
 switch(t.type){case'purchase':o(t.account_id,t.paid);break;case'sub':o(t.account_id,t.paid);break;case'labor':o(t.account_id,t.net);break;case'expense':o(t.account_id,num(t.amount)-num(t.liab)-num(t.advrec));break;case'adv':case'payment':o(t.account_id,t.amount);break;
 case'revenue':if(t.account_id&&num(revNet(t)))m.push({acc:t.account_id,amt:revNet(t)});break;
 case'transfer':o(t.from,t.amount);if(t.to&&num(t.amount))m.push({acc:t.to,amt:num(t.amount)});break}
 return m}
/* حركة قبل تاريخ بداية الخزنة: تبقى تكلفة على مشروعها ولا تدخل أرصدة الخزن */
function cbPre(t){return!!(S.cfg.cashStart&&t&&t.date&&t.date<S.cfg.cashStart)}
function accStats(a){var inn=0,out=0,n=0;TX().forEach(function(t){if(cbPre(t))return;cashMoves(t).forEach(function(m){if(m.acc===a.id){n++;if(m.amt>0)inn+=m.amt;else out-=m.amt}})});return{opening:num(a.opening),inn:inn,out:out,n:n,bal:num(a.opening)+inn-out}}
function projTotals(pid){var rm=retRelMap();var r={purchase:0,stock:0,sub:0,labor:0,expense:0,cost:0,revenue:0};TX().forEach(function(t){if(t.project_id!==pid)return;var c=costOf(t);if(t.type==='stock'){r.stock+=c;r.purchase+=c}else if(t.type==='expense')r[costShare(t)]+=c;else if(r[t.type]!=null&&t.type!=='revenue')r[t.type]+=c;r.cost+=c;if(t.type==='revenue')r.revenue+=revOf(t,rm)});return r}
function itemUse(pid,bid,excl){var r={purchase:0,stock:0,sub:0,labor:0,expense:0,pqty:{},subQty:0,subCert:0,progQty:0,total:0};TX().forEach(function(t){if(t.project_id!==pid||t.id===excl)return;
 if(t.type==='purchase')(t.lines||[]).forEach(function(l){if(l.boq_id===bid){r.purchase+=lineVal(l);var u=l.unit||'';r.pqty[u]=(r.pqty[u]||0)+num(l.qty)}});
 else if(t.type==='sub')(t.lines||[]).forEach(function(l){if(l.boq_id===bid){var q=num(l.qty)-num(l.qty_prev);r.sub+=q*num(l.price);r.subQty+=q;/* كمية سطر محمَّل من شيت حسابات ليست كمية منفذة */if(t.src!=='import'&&!t.nq)r.subCert+=q}});
 else if(t.type==='labor'){if(t.rows&&t.rows.length)t.rows.forEach(function(w){if((w.boq_id||t.boq_id)===bid)r.labor+=num(w.total)});else if(t.boq_id===bid)r.labor+=num(t.total)}
 else if(t.type==='expense'){if(t.boq_id===bid&&t.project_id)r[costShare(t)]+=num(t.amount)}
 else if(t.type==='stock'){if(t.kind==='out'&&t.boq_id===bid){r.purchase+=num(t.amount);r.stock+=num(t.amount);var u2=t.unit||'';r.pqty[u2]=(r.pqty[u2]||0)+num(t.qty)}}
 else if(t.type==='progress'){if(t.boq_id===bid)r.progQty+=num(t.qty)}});
 r.total=r.purchase+r.sub+r.labor+r.expense;return r}
function itemizedCost(pid){var s=0;var p=proj(pid);if(!p)return 0;p.boq.forEach(function(b){s+=itemUse(pid,b.id).total});return s}
function boqValue(b){return num(b.qty)*num(b.price)}
function effQty(b){return num(b.qty)+num(b.xqty)}
function boqBudget(b){var q=effQty(b);if(num(b.budget)>0)return r2(num(b.budget)*q/(num(b.qty)||q||1));return q*(num(b.cost_price)||num(b.price))}
function projBoqValue(p){return sum(p.boq,boqValue)}
function prevQty(pid,party,bid,excl,date){var best=null;S.txs.forEach(function(t){if(t.type!=='sub'||t.project_id!==pid||t.party_id!==party||t.id===excl||t.status==='rejected')return;if(date&&t.date>date)return;(t.lines||[]).forEach(function(l){if(l.boq_id===bid){if(!best||t.date>best.d||(t.date===best.d&&(t.at||'')>best.a))best={d:t.date,a:t.at||'',q:num(l.qty)}}})});return best?best.q:0}
function lastPrice(pid,party,bid){var best=null;S.txs.forEach(function(t){if(t.type!=='sub'||t.project_id!==pid||t.party_id!==party)return;(t.lines||[]).forEach(function(l){if(l.boq_id===bid&&num(l.price)&&(!best||t.date>=best.d))best={d:t.date,p:num(l.price)}})});return best?best.p:0}
function contractorLedger(id,pid,from,to){var r={extracts:0,work:0,net:0,paid:0,payments:0,adv:0,recov:0,owed:0,advOut:0};TX().forEach(function(t){if(pid&&t.project_id&&t.project_id!==pid)return;if(from&&String(t.date||'')<from)return;if(to&&String(t.date||'')>to)return;
 if(t.type==='sub'&&t.party_id===id){r.extracts++;r.work+=costOf(t);r.net+=num(t.net);r.paid+=num(t.paid);r.recov+=num(t.adv_recov)}
 else if(t.type==='payment'&&t.kind==='contractor'&&t.party_id===id)r.payments+=num(t.amount);
 else if(t.type==='adv'&&t.kind==='contractor'&&t.party_id===id)r.adv+=num(t.amount)});
 var cc=S.cfg.contractors.filter(function(x){return x.id===id})[0];r.open=(!pid&&cc&&!from)?num(cc.open):0;r.owed=r.open+r.net-r.paid-r.payments;r.advOut=r.adv-r.recov;return r}
function supplierLedger(name,excl){var r={total:0,paid:0,payments:0,bal:0};TX().forEach(function(t){if(excl&&t.id===excl)return;if(t.type==='purchase'&&String(t.supplier||'').trim()===String(name||'').trim()){r.total+=num(t.total);r.paid+=num(t.paid)}else if(t.type==='payment'&&t.kind==='supplier'&&String(t.party||'').trim()===String(name||'').trim())r.payments+=num(t.amount)});r.open=(typeof supInfo==='function')?num(supInfo(name).open):0;r.bal=r.open+r.total-r.paid-r.payments;return r}
function workerAdv(name){var a=0,rc=0,al=(S.cfg&&S.cfg.wAlias)||{};TX().forEach(function(t){if(t.type==='adv'&&t.kind==='worker'&&(t.party===name||al[t.party]===name))a+=num(t.amount);if(t.type==='labor'||(t.type==='payroll'&&t.mp&&t.mst&&t.mst!=='draft'))(t.rows||[]).forEach(function(w){if(w.name===name)rc+=num(w.adv)})});return a-rc}
function itemState(pid,bid){var b=boqItem(pid,bid);if(!b)return null;var u=itemUse(pid,bid);return{b:b,u:u,val:boqValue(b),bud:boqBudget(b),rest:boqBudget(b)-u.total}}
function costTxIds(){return TX().filter(function(t){return costOf(t)!==0})}
function ensureReg(t){var c=S.cfg,ch=false;function add(arr,n){if(n&&arr.indexOf(n)<0){arr.push(n);ch=true}}
 add(c.suppliers,t.supplier&&t.type==='purchase'?t.supplier:'');
 if(t.type==='labor')(t.rows||[]).forEach(function(w){if(w.name&&!c.workers.some(function(x){return x.name===w.name})){c.workers.push({name:w.name,mode:w.mode,rate:num(w.rate)});ch=true}});
 if(t.type==='purchase')(t.lines||[]).forEach(function(l){if(!l.item)return;var f=c.catalog.filter(function(x){return x.name===l.item&&x.cat===t.cat})[0];if(!f){c.catalog.push({name:l.item,unit:l.unit,price:num(l.price),cat:t.cat});ch=true}else if(num(l.price)&&f.price!==num(l.price)){f.price=num(l.price);ch=true}});
 return ch}
