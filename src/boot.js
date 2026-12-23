/* ---------- events & boot ---------- */
ACT.go=function(v){go(v)};ACT.menu=function(){$('side').classList.toggle('open')};ACT.mclose=closeModal;
ACT.msave=async function(){if(!S.modalSave)return;var b=$('msaveBtn');b.disabled=true;try{var ok=await S.modalSave();if(ok!==false)closeModal()}catch(e){console.error(e);toast('حدث خطأ: '+e.message)}b.disabled=false};
ACT.refresh=async function(){if(!S.db)return;toast('جاري التحديث…');await loadAll();render();toast('تم التحديث')};
ACT.logout=function(){if(window.firebase&&firebase.auth)firebase.auth().signOut()};
/* نوافذ التأكيد: بعض البيئات (تطبيق مثبّت/إطار/مانع نوافذ) تُرجع confirm=false فورًا فتبدو كل عمليات الحذف معطّلة بلا أي رسالة.
   الحل: نجرّب النافذة الأصلية؛ إن رجعت false/null في أقل من 120ms (لا يستطيع إنسان ذلك) نعرض نافذة داخل التطبيق ثم نعيد تنفيذ الإجراء بالموافقة. */
S.dlg={ok:{},val:{},last:null,rerun:false};
(function(){var nc=window.confirm.bind(window),np=window.prompt.bind(window);
function ui(kind,m,k,def){var last=S.dlg.last;if(!last)return;var old=document.getElementById('dlgx');if(old)old.remove();var d=document.createElement('div');d.id='dlgx';d.setAttribute('dir','rtl');d.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px';
 d.innerHTML='<div style="background:#fff;color:#111;border-radius:12px;max-width:420px;width:100%;padding:18px;box-shadow:0 10px 40px rgba(0,0,0,.4)"><div style="white-space:pre-wrap;line-height:1.7;margin-bottom:12px;font-size:15px">'+h(m)+'</div>'+(kind==='p'?'<input id="dlgx_i" style="width:100%;padding:8px;border:1px solid #bbb;border-radius:8px;margin-bottom:12px" value="'+h(def||'')+'">':'')+'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" id="dlgx_n">إلغاء</button><button class="btn p" id="dlgx_y" style="background:#c0392b;color:#fff">موافق</button></div></div>';
 document.body.appendChild(d);var i=document.getElementById('dlgx_i');if(i)i.focus();
 document.getElementById('dlgx_n').onclick=function(){d.remove()};
 document.getElementById('dlgx_y').onclick=function(){if(kind==='c')S.dlg.ok[k]=1;else S.dlg.val[k]=i?i.value:'';d.remove();S.dlg.rerun=true;try{var r=ACT[last.a]&&ACT[last.a](last.p,last.el);if(r&&r.finally)r.finally(function(){S.dlg.rerun=false});else S.dlg.rerun=false}catch(e){S.dlg.rerun=false;throw e}}}
window.confirm=function(m){var k='c|'+m;if(S.dlg.ok[k])return true;var t=Date.now(),r=false;try{r=nc(m)}catch(e){}if(r||Date.now()-t>120)return r;ui('c',m,k);return false};
window.prompt=function(m,def){var k='p|'+m;if(k in S.dlg.val)return S.dlg.val[k];var t=Date.now(),r=null;try{r=np(m,def)}catch(e){}if(r!==null||Date.now()-t>120)return r;ui('p',m,k,def);var e=new Error('dlg-abort');e.dlgAbort=1;throw e}})();
window.addEventListener('unhandledrejection',function(ev){if(ev.reason&&ev.reason.dlgAbort)ev.preventDefault()});
window.addEventListener('error',function(ev){if(ev.error&&ev.error.dlgAbort)ev.preventDefault()});
/* أي خطأ داخل زر يظهر برسالة بدل الفشل الصامت، ويُحفظ في S.errlog لتصويره وإرساله */
S.errlog=[];function errNote(w,e){var m=(e&&e.message)||String(e);if(e&&e.dlgAbort)return;S.errlog.push({at:new Date().toISOString(),w:w,m:m,st:String((e&&e.stack)||'').split('\n').slice(0,3).join(' | ')});S.errlog=S.errlog.slice(-20);console.error(w,e);if(!errNote.t||Date.now()-errNote.t>4000){errNote.t=Date.now();try{toast('⚠ تعذّر تنفيذ «'+w+'»: '+m)}catch(x){}}}
function errRun(w,fn){try{var r=fn();if(r&&r.catch)r.catch(function(e){errNote(w,e)})}catch(e){errNote(w,e)}}
window.addEventListener('error',function(ev){errNote('صفحة',ev.error||ev.message)});
document.addEventListener('click',function(ev){var el=ev.target.closest('[data-a]');if(!el)return;if(el.tagName==='SELECT'||el.tagName==='INPUT')return;if(ev.target.tagName==='INPUT'&&ev.target.type==='checkbox')return;var f=ACT[el.dataset.a];if(f){ev.preventDefault();S.dlg.ok={};S.dlg.val={};S.dlg.last={a:el.dataset.a,p:el.dataset.p,el:el};errRun(el.dataset.a,function(){return f(el.dataset.p,el)})}});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeModal()});
function loginMsg(c){return{'auth/invalid-credential':'البريد أو كلمة المرور غير صحيحة','auth/wrong-password':'البريد أو كلمة المرور غير صحيحة','auth/user-not-found':'البريد أو كلمة المرور غير صحيحة','auth/invalid-email':'صيغة البريد غير صحيحة','auth/too-many-requests':'محاولات كثيرة، انتظر قليلًا','auth/network-request-failed':'لا يوجد اتصال بالإنترنت','auth/operation-not-allowed':'تسجيل الدخول بالبريد غير مفعّل'}[c]||('تعذر تسجيل الدخول ('+c+')')}
async function start(db,label,email){S.db=db;S.user=(email||'').toLowerCase();$('dot').classList.add('on');$('conn').textContent=label;$('main').innerHTML='<div class="card empty">جارٍ تحميل البيانات…</div>';await loadAll();try{await pjEnsureCodes()}catch(e){console.error(e)}render()}
async function boot(){
 if(window.firebase&&FIREBASE_CONFIG.apiKey){try{firebase.initializeApp(FIREBASE_CONFIG);var au=firebase.auth();
  $('loginForm').addEventListener('submit',function(e){e.preventDefault();$('lErr').textContent='';$('lBtn').disabled=true;au.signInWithEmailAndPassword($('lEmail').value.trim(),$('lPass').value).catch(function(er){$('lErr').textContent=loginMsg(er.code||'')}).then(function(){$('lBtn').disabled=false})});
  $('conn').textContent='بانتظار تسجيل الدخول…';
  au.onAuthStateChanged(function(u){if(u){$('login').classList.remove('show');$('logout').style.display='';$('lPass').value='';start(firebase.firestore(),'متصل — '+u.email,u.email)}else{S.db=null;$('dot').classList.remove('on');$('conn').textContent='غير مسجّل';$('logout').style.display='none';$('login').classList.add('show');$('main').innerHTML='';$('side').innerHTML=''}});return}catch(e){console.error('firebase',e)}}
 var te='';try{te=localStorage.getItem('moqawel_test_email')||''}catch(e){}
 await start(makeLocalDb(),'تخزين محلي على هذا الجهاز (بدون اتصال بالسحابة)',te);
}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&S.db&&!$('modal').classList.contains('show')&&Date.now()-(S.lastLoad||0)>900000){S.lastLoad=Date.now();loadAll().then(render)}});
var BUILD='__BUILD__';
(function(){var v=document.getElementById('ver');if(v)v.textContent='v '+BUILD})();
async function checkUpdate(manual){try{if(window.__PREVIEW||!/^https?:/.test(location.protocol))return;var r=await fetch(location.pathname+'?_='+Date.now(),{cache:'no-store'});if(!r.ok)return;var m=(await r.text()).match(/var BUILD='([^']+)'/);if(!m||m[1]===BUILD){if(manual)toast('أنت على آخر إصدار ('+BUILD+')');return}var k='upd_'+m[1],did=null;try{did=sessionStorage.getItem(k)}catch(e){}
 if(did&&!manual){toast('يوجد إصدار أحدث ('+m[1]+') — أغلق الصفحة وافتحها من جديد');return}
 if($('modal').classList.contains('show')){toast('يوجد إصدار جديد — سيُحمَّل بعد إغلاق النافذة');setTimeout(function(){checkUpdate()},15000);return}
 try{sessionStorage.setItem(k,'1')}catch(e){}toast('تحديث إلى الإصدار الجديد…');setTimeout(function(){location.reload()},700)}catch(e){}}
ACT.upd=function(){checkUpdate(true)};
document.addEventListener('visibilitychange',function(){if(!document.hidden)checkUpdate()});
setTimeout(checkUpdate,2500);setInterval(checkUpdate,600000);
boot();

/* ---------- تطبيق قابل للتثبيت (PWA) ---------- */
(function(){try{if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js').catch(function(){})}catch(e){}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();S.installEv=e;if(S.db)render()});
window.addEventListener('appinstalled',function(){S.installEv=null});})();
ACT.install=async function(){var e=S.installEv;if(!e){toast('على الآيفون: زر المشاركة ← إضافة إلى الشاشة الرئيسية. على أندرويد/كمبيوتر: قائمة المتصفح ← تثبيت التطبيق');return}e.prompt();try{await e.userChoice}catch(x){}S.installEv=null;render()};
