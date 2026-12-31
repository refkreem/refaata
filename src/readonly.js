/* ===== التطبيق القديم للقراءة فقط (قرار صاحب التطبيق، 31-12-2026) =====
   كل حفظ أو حذف يُرفض قبل أن يصل للسحابة، والبيانات تبقى كما هي. للرجوع: اجعل RO_ON=false ثم ابنِ وانشر. */
var RO_ON=true,RO_URL='https://refkreem.github.io/-Refclaud1/',RO_MSG='هذا التطبيق للقراءة فقط ← لم يُحفظ شيء ← سجّل في التطبيق الجديد',roTap=0;
function roNo(){if(Date.now()-roTap<15000)toast(RO_MSG);return Promise.reject(new Error('read-only'))}
/* غلاف قاعدة البيانات: القراءة تمر، وأي كتابة تُرفض مهما كان مصدرها */
function roDb(db){function D(r){return{id:r.id,get:function(){return r.get()},set:roNo,update:roNo,'delete':roNo}}
 function C(r){var o={get:function(){return r.get()},doc:function(i){return D(r.doc(i))},add:roNo};['where','orderBy','limit'].forEach(function(k){if(r[k])o[k]=function(){return C(r[k].apply(r,arguments))}});return o}
 return{collection:function(n){return C(db.collection(n))},doc:function(p){return D(db.doc(p))},batch:function(){return{set:function(){},update:function(){},'delete':function(){},commit:roNo}},ro:1}}
if(RO_ON)(function(){document.addEventListener('click',function(){roTap=Date.now()},true);
 var no=async function(){if(Date.now()-roTap<15000)toast(RO_MSG);return false};dbSet=no;dbSetMany=no;dbDel=no;dbDelMany=no;saveCfg=no;
 var _r=render;render=function(){if(S.db&&!S.db.ro)S.db=roDb(S.db);var o=_r.apply(this,arguments);roBar();return o};
 var _l=loadAll;loadAll=function(){if(S.db&&!S.db.ro)S.db=roDb(S.db);return _l.apply(this,arguments)};
 function roBar(){if($('robar'))return;var b=document.createElement('div');b.id='robar';b.className='noprint';b.innerHTML='<b>التطبيق القديم للقراءة فقط.</b> <span>التسجيل من الآن في التطبيق الجديد، بنفس البريد وكلمة المرور.</span> <a href="'+RO_URL+'">افتح التطبيق الجديد</a>';document.querySelector('.top').insertAdjacentElement('afterend',b)}
 var s=document.createElement('style');s.textContent='#robar{background:#fff1c9;color:#4a3300;border-bottom:2px solid #d9a400;padding:10px 14px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:15px}#robar a{background:#0b5cad;color:#fff;border-radius:8px;padding:8px 14px;font-weight:700;text-decoration:none}';document.head.appendChild(s);
 document.addEventListener('DOMContentLoaded',roBar);setTimeout(roBar,0)})();
