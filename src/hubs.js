/* ثماني شاشات رئيسية: كل شاشة تجمع الشاشات المترابطة كتبويبات (الشاشات القديمة تعمل كما هي) */
var HUBS=[
 {id:'h1',ic:'🏠',t:'الرئيسية',v:['home','guide','mgr','alerts','sitemon']},
 {id:'h2',ic:'🏗️',t:'المشاريع',v:['projects','pfull','projdata','plan','drawings','progress']},
 {id:'h3',ic:'📍',t:'الموقع',v:['quick','dayexp','attend','sitereps']},
 {id:'h4',ic:'🤝',t:'المقاولون والموردون',v:['conflow','subs','confile','conrec','fixpay','purchases']},
 {id:'h5',ic:'👷',t:'العمالة والرواتب',v:['labor','wkwages','advances','wkpay','paycenter','cashreq','mpay']},
 {id:'h6',ic:'💸',t:'المصروفات والإيرادات',v:['expenses','revenues','ipcflow','custrec','custweek']},
 {id:'h7',ic:'🏦',t:'المالية',v:['accounts','acct','costs','costctl','boqlink','smart','cats','budget']},
 {id:'h8',ic:'📊',t:'التقارير والإعدادات',v:['prcenter','reports','review','import','ledimp','boqcls','settings']}];
var HUB_SHORT={boqlink:'ربط المقايسة',smart:'المقاول الذكي',cats:'التصنيفات',mgr:'لوحة المدير',alerts:'التنبيهات',sitemon:'متابعة المواقع',projects:'المشاريع',projdata:'بيانات المشاريع',plan:'الجدول الزمني',drawings:'المخططات',progress:'الأعمال المنفذة',quick:'تسجيل سريع',dayexp:'مصروفات اليوم',attend:'الحضور',sitereps:'التقرير اليومي',conflow:'دورة المقاول',subs:'مقاولو الباطن',confile:'ملف المقاول',conrec:'مطابقة الشيتات',fixpay:'دفعات بلا اسم',purchases:'المشتريات',labor:'العمالة اليومية',wkwages:'أجور الأسبوع',wkpay:'الصرف الأسبوعي',paycenter:'مركز الصرف',cashreq:'المتطلبات النقدية',mpay:'مرتبات الشهر',expenses:'المصروفات',advances:'السلف',ledimp:'استيراد سجل مجمّع',boqcls:'تصنيف المقايسة',pfull:'كشف المشروع الشامل',ipcflow:'دورة مستخلص العميل',revenues:'الإيرادات',custweek:'مراجعة الصرف الأسبوعي',custrec:'العهد والتسوية',accounts:'الخزائن والبنوك',acct:'المحاسبة',costs:'التكاليف',costctl:'ضبط التكلفة',budget:'الميزانية',prcenter:'مركز الطباعة',reports:'التقارير',review:'المراجعة والاعتماد',import:'استيراد الكشوف',settings:'الإعدادات',home:'الصفحة الرئيسية',guide:'ابدأ من هنا'};
function hubViews(h){return h.v.filter(function(id){var m=MENU.filter(function(x){return x[0]===id})[0];return m&&VIEWS[id]&&menuAllowed(m)})}
function hubOf(view){view=VALIAS[view]||view;return HUBS.filter(function(h){return h.v.indexOf(view)>=0})[0]}
function hubTarget(h){var L=hubViews(h);if(!L.length)return null;S.hubLast=S.hubLast||{};return L.indexOf(S.hubLast[h.id])>=0?S.hubLast[h.id]:L[0]}
function renderNav(){var n=pendingCount();S.hubLast=S.hubLast||{};var cur=hubOf(S.view);if(cur)S.hubLast[cur.id]=S.view;
 $('side').innerHTML=HUBS.map(function(h){var t=hubTarget(h);if(!t)return'';var bd=h.v.indexOf('review')>=0&&n?'<span class="bdg">'+n+'</span>':'';return'<a class="'+(cur&&cur.id===h.id?'on':'')+'" data-a="go" data-p="'+t+'"><span class="ic">'+h.ic+'</span>'+h.t+bd+'</a>'}).join('');
 $('roleTag').textContent=ROLE_NAMES[S.role]||''}
(function(){var _r=render;render=function(){_r();var h=hubOf(S.view);if(!h||!$('main'))return;var L=hubViews(h);if(L.length<2)return;
 var st='<div class="hubtabs" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">'+L.map(function(id){return'<a class="btn sm'+(id===S.view?' p':'')+'" data-a="go" data-p="'+id+'" style="'+(id===S.view?'font-weight:700':'')+'">'+(HUB_SHORT[id]||id)+'</a>'}).join('')+'</div>';
 $('main').insertAdjacentHTML('afterbegin',st)}})();
