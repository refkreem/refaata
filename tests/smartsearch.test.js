const { chromium } = require('playwright');
let ok=0,bad=0;const t=(n,c)=>{if(c)ok++;else{bad++;console.log('✗',n)}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1280,height:800}})).newPage();
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file:///home/claude/refaata/index.html');await pg.waitForFunction(()=>window.S&&S.db);
await pg.evaluate(()=>{S.cfg.roles={'a@x.com':'admin'};S.user='a@x.com';S.role='admin';
 S.cfg.contractors=[{id:'c1',name:'هاني حسين حسن امام'},{id:'c2',name:'حسام الحداد'},{id:'c3',name:'ابراهيم السيد الحداد'}];
 S.cfg.workers=[{name:'حسن عبدالله'},{name:'علي الضبع'}];S.cfg.suppliers=['حديد عز','مورد جبس'];
 S.projects=[{id:'p1',name:'مبنى العميد',boq:[]}];S.txs=[];S.view='suppliers';render()});
// تطابق من أول حرف + من أي كلمة + توحيد الهمزة والياء
const m=await pg.evaluate(()=>({a:ssMatch('ح').map(x=>x.n),b:ssMatch('حسن').map(x=>x.n),c:ssMatch('اب').map(x=>x.n),d:ssMatch('ضبع').map(x=>x.n),e:ssMatch('ابراهيم')[0].n,f:ssMatch('اﻟحداد').length,g:ssMatch('').length,h:ssMatch('اسامه').length}));
t('أول حرف يقترح',m.a.length>=4&&m.a[0].indexOf('ح')===0);
t('الكلمة الوسطى',m.b.indexOf('هاني حسين حسن امام')>=0&&m.b[0]==='حسن عبدالله');
t('إبراهيم بالألف',m.c[0]==='ابراهيم السيد الحداد');t('كلمة وسطى 2',m.d[0]==='علي الضبع');
t('فارغ لا يقترح',m.g===0);
// كتابة فعلية: القائمة تظهر ثم الاختيار يفلتر
await pg.click('#sup_q');await pg.keyboard.type('ح');
await pg.waitForSelector('#ss_box[style*="block"]');
const n1=await pg.$$eval('#ss_box [data-ssi]',e=>e.map(x=>x.textContent));
t('القائمة ظهرت بالحرف الأول',n1.length>=3);
await pg.waitForTimeout(600);
const st=await pg.evaluate(()=>({q:S.supq,foc:document.activeElement&&document.activeElement.id,box:document.getElementById('ss_box').style.display}));
t('الفلتر الحي طُبّق',st.q==='ح');t('التركيز بقي',st.foc==='sup_q');t('القائمة بقيت أثناء الكتابة',st.box==='block');
await pg.keyboard.type('د');await pg.waitForTimeout(600);
const st2=await pg.evaluate(()=>({q:S.supq,v:document.getElementById('sup_q').value}));
t('تابع الكتابة بلا ضياع',st2.q==='حد'&&st2.v==='حد');
await pg.keyboard.press('ArrowDown');await pg.keyboard.press('Enter');await pg.waitForTimeout(300);
const st3=await pg.evaluate(()=>({q:S.supq,box:document.getElementById('ss_box').style.display}));
t('الاختيار بالكيبورد',st3.q.length>2&&st3.box==='none');
// اختيار بالفأرة في شاشة أخرى (المقاولين: خانة data-f)
await pg.evaluate(()=>{S.view='subs';render()});
const has=await pg.evaluate(()=>!!document.querySelector('input[data-f="subs.q"]'));t('خانة بحث المقاولين موجودة',has);
if(has){await pg.fill('input[data-f="subs.q"]','');await pg.click('input[data-f="subs.q"]');await pg.keyboard.type('هان');await pg.waitForSelector('#ss_box [data-ssi]');
 await pg.mouse.move(0,0);await pg.dispatchEvent('#ss_box [data-ssi="0"]','mousedown');await pg.waitForTimeout(300);
 const q=await pg.evaluate(()=>S.lf.subs&&S.lf.subs.q);t('اختيار بالفأرة يملأ ويفلتر',q==='هاني حسين حسن امام');}
console.log('نجح',ok,'فشل',bad);await b.close()})();
