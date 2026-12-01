const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};window.dbSet=async()=>true;window.saveCfg=async()=>true;S.accounts=[];S.txs=[];S.projects=[{id:'p1',name:'م1',value:1e6,boq:[
{id:'b1',code:'1',name:'تكسير ارضيات',unit:'م2',qty:10,price:5,group:'أعمال تعديل وتكسير',group0:'أعمال تمهيد'},
{id:'b2',code:'2',name:'خرسانة عادية',unit:'م3',qty:10,price:5,group:'أعمال خرسانات'},
{id:'b3',code:'3',name:'خرسانة مسلحة',unit:'م3',qty:10,price:5,group:'أعمال خرسانات'},
{id:'b4',code:'4',name:'لمبات',unit:'عدد',qty:10,price:5,group:'أعمال كهربائية'},
{id:'b5',code:'5',name:'بند جديد',unit:'عدد',qty:1,price:5,group:''}]}];go('home')});
// 1) منتقي المرحلتين
await ev(()=>{document.body.insertAdjacentHTML('beforeend','<div id="tt"><select id="tsel">'+boqOpts('p1','')+'</select></div>')});await pg.waitForTimeout(200);
const r1=await ev(()=>({cat:!!document.querySelector('#tt .bcat'),n:document.querySelectorAll('#tsel option').length,cats:document.querySelectorAll('#tt .bcat option').length}));
T('خانة القسم ظهرت',r1.cat&&r1.cats>=4,r1);T('بلا اختيار قسم: كل البنود',r1.n===6,r1);
await pg.selectOption('#tt .bcat','أعمال خرسانات');
const r2=await ev(()=>({vals:[...document.querySelectorAll('#tsel option')].map(o=>o.value).join()}));
T('اختيار القسم يعرض بنوده فقط',r2.vals===',b2,b3',r2);
await pg.selectOption('#tsel','b3');T('اختيار البند',await ev(()=>document.getElementById('tsel').value)==='b3');
await pg.selectOption('#tt .bcat','أعمال كهربائية');T('تغيير القسم يمسح البند غير المنتمي',await ev(()=>document.getElementById('tsel').value)==='');
// 2) شاشة التصنيف
await ev(()=>{S.bc.pid='p1';go('boqcls')});await pg.waitForTimeout(200);
T('الشاشة بها 5 صفوف',await ev(()=>document.querySelectorAll('select[data-bcs]').length)===5);
await pg.selectOption('select[data-bcs=b5]','أعمال صحية — تشطيب');await pg.waitForTimeout(100);
T('حفظ تصنيف بند',await ev(()=>proj('p1').boq[4].group)==='أعمال صحية — تشطيب');
await pg.click('[data-a=bcFromFile]');await pg.waitForTimeout(100);
T('عنوان الملف يُعتمد',await ev(()=>proj('p1').boq[0].group)!=='' && await ev(()=>proj('p1').boq[0].group0)==='أعمال تمهيد');
await pg.check('[data-bcck=b2]');await pg.check('[data-bcck=b3]');await pg.selectOption('[data-bcbulk]','أعمال مباني');await pg.waitForTimeout(100);
T('نقل جماعي',await ev(()=>proj('p1').boq[1].group+'|'+proj('p1').boq[2].group)==='أعمال مباني|أعمال مباني');
T('القسم الجديد يدخل القائمة العامة',await ev(()=>{S.projects.push({id:'p2',name:'م2',boq:[{id:'x',name:'ز',group:'أعمال تمهيد الموقع'}]});return boqCats().indexOf('أعمال تمهيد الموقع')>=0}));
T('كابل تليفون ومخرج تليفون → نظم معلومات',await ev(()=>boqTrade('توريد وتركيب واختبار وتشغيل كابل تليفون 50 جوز')+'|'+boqTrade('توريد وتركيب واختبار وتشغيل مخرج تليفون يتم توصيله'))==='أعمال نظم معلومات|أعمال نظم معلومات');
T('قاطع MCCB → كهربائية بدون أن يغلب اسم القسم',await ev(()=>boqTrade('توريد وتركيب واختبار وتشغيل قاطع MCCB'))==='أعمال كهربائية');
T('المواسير والمحابس تأسيس والخلاطات تشطيب',await ev(()=>[boqTrade('مواسير قطر ¾ بوصة'),boqTrade('توريد وتركيب محبس دفن ¾ بوصة'),boqTrade('توريد وتركيب خلاط حوض دش')].join('|'))==='أعمال صحية — تأسيس|أعمال صحية — تأسيس|أعمال صحية — تشطيب');
await ev(()=>{S.projects[0].boq=[{id:'s1',name:'توريد وتركيب واختبار وتشغيل كابل تليفون 50 جوز',group:'أعمال صحية — تأسيس'},{id:'s2',name:'توريد وتركيب واختبار وتشغيل قاطع MCCB',group:'أعمال صحية — تأسيس'},{id:'s3',name:'مواسير قطر 1 بوصة',group:'أعمال صحية — تأسيس'}];S.bc={pid:'p1',f:'all',sel:{}};go('boqcls')});await pg.waitForTimeout(150);
await pg.click('[data-a=bcApplySug]');await pg.waitForTimeout(150);
T('تطبيق الاقتراحات يصحح المخالف فقط',await ev(()=>proj('p1').boq.map(b=>b.group).join('|'))==='أعمال نظم معلومات|أعمال كهربائية|أعمال صحية — تأسيس');

const RUL=[['بالعدد توريد وتركيب سيفون ارضية بلاستيك الشريف اوما','أعمال صحية — تشطيب'],['بالمتر المسطح توريد وعمل دهانات لاكيه 2 وجه','أعمال دهانات'],['بالمتر المسطح توريد وصل دهانات بلاستيك تاسيس سايسس','أعمال دهانات'],['بالمتر المسطح تكسير ارضيات سيراميك او اى نوع','أعمال تعديل وتكسير'],['بالمتر المسطح تكسير تكسيات حوائط بجميع انواعها سيراميك','أعمال تعديل وتكسير'],['بالمتر المسطح توريد وتركيب سيراميك ارضيات','أعمال سيراميك وبورسلين'],['بالمتر المسطح توريد وتركيب سيراميك حوائط','أعمال سيراميك وبورسلين'],['بالمقطوعية فك جميع الاجهزة الصحية من احواض ومواسير','أعمال تعديل وتكسير'],['فك وتركيب حوض استانلس المنار','أعمال صحية — تشطيب'],['توريد وتركيب حوض ساقط رخام ايديال استاندر','أعمال صحية — تشطيب'],['توريد وتركيب غرفة تفتيش بلاعة','أعمال صحية — تشطيب'],['توريد وتركيب مواسير تغذية مياه','أعمال صحية — تأسيس'],['توريد وعمل عزل رطوبة','أعمال عزل'],['توريد وعمل مباني طوب احمر','أعمال مباني'],['مباني بلوك خفيف','أعمال مباني'],['توريد وعمل بياض واجهات','أعمال بياض'],['بياض اسقف','أعمال بياض'],['توريد رخام','أعمال رخام وجرانيت'],['ارضيات جرانيت','أعمال رخام وجرانيت'],['فينيل انتي استاتيك','أرضيات فينيل'],['بلاطات جبسون بورد','أعمال أسقف ثانوية'],['بلاطات معدنية للاسقف','أعمال أسقف ثانوية']];
const got=await ev(r=>r.map(x=>boqTrade(x[0])),RUL);RUL.forEach((r,i)=>T('قاعدة: '+r[0].slice(0,38),got[i]===r[1],[got[i],r[1]]));
console.log('نجح '+ok+' فشل '+bad);await b.close();process.exit(bad?1:0)})();
