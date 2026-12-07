const {chromium}=require('playwright');const fs=require('fs');
const XJ='/tmp/xl/node_modules/xlsx/dist/xlsx.full.min.js',XF='/tmp/xl/boqmulti.xlsx';
(async()=>{if(!fs.existsSync(XJ)||!fs.existsSync(XF)){console.log('نجح 0 فشل 0 (تخطّي: لا ملف اختبار)');return}
const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1200,height:900}})).newPage();let P=0,F=0;const T=(n,c,x)=>{c?P++:(F++,console.log('FAIL',n,JSON.stringify(x||'')))};
pg.on('pageerror',e=>{F++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
await pg.addScriptTag({path:XJ});
await pg.evaluate(()=>{S.user='a@x.com';S.role='admin';S.cfg.roles={'a@x.com':'admin'};S.projects=[{id:'p1',name:'م1',value:0,boq:[]}];S.vp='p1';S.view='projects';render();ACT.boqImport()});
await pg.setInputFiles('#bi_file',XF);await pg.waitForTimeout(800);
const r=await pg.evaluate(()=>({ck:[...document.querySelectorAll('[data-bqsh]:checked')].map(e=>e.dataset.bqsh),prev:$('bi_prev').textContent}));
T('اختيار الورقة الصحيحة تلقائيًا',r.ck.length===1&&r.ck[0]==='المقايسة'&&/7 بند/.test(r.prev),r);

// عدة أوراق بنفس الشكل، كل ورقة قسم → تُستورد كلها، والورقة المفردة القسم تأخذ قسمها، والاعتيادية تُصنَّف ببنودها
if(fs.existsSync('/tmp/xl/boqfam.xlsx')){
await pg.evaluate(()=>{S.projects=[{id:'p2',name:'م2',value:0,boq:[]}];S.vp='p2';S.view='projects';render();ACT.boqImport()});
await pg.setInputFiles('#bi_file','/tmp/xl/boqfam.xlsx');await pg.waitForTimeout(800);
const f=await pg.evaluate(()=>({ck:[...document.querySelectorAll('[data-bqsh]:checked')].map(e=>e.dataset.bqsh),n:S.bq.items.length,sec:[...new Set(S.bq.items.filter(i=>i.secG).map(i=>i.secG))],civ:S.bq.items.filter(i=>!i.secG).length}));
T('الأوراق الثلاث تُحدَّد وتُستبعد ورقة الإجماليات',f.ck.length===3&&f.n===8,f);
T('قسم الورقة من اسمها (تكييف/كهرباء)',f.sec.includes('أعمال تكييف')&&f.sec.includes('أعمال كهربائية')&&f.civ===4,f);
await pg.evaluate(async()=>{const B=S.bq;S.bq.file=null;const p=proj('p2');const rows=B.items.filter((x,i)=>B.sel[i]);rows.forEach(r=>{var inf=boqInfo(r.full),t=r.secG||inf.cat||boqTrade(r.group||'');p.boq.push({group:t,cls:r.secG?'user':'auto',name:r.name})});});
const g=await pg.evaluate(()=>proj('p2').boq.map(b=>b.group));
T('البنود الاعتيادية تتوزع على أقسامها بالنص',g.includes('أعمال دهانات')&&g.includes('أعمال بياض')&&g.includes('أعمال تكييف'),g);
}
console.log('نجح',P,'فشل',F);await b.close();process.exit(F?1:0)})();
