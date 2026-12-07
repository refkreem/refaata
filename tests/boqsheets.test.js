const {chromium}=require('playwright');const fs=require('fs');
const XJ='/tmp/xl/node_modules/xlsx/dist/xlsx.full.min.js',XF='/tmp/xl/boqmulti.xlsx';
(async()=>{if(!fs.existsSync(XJ)||!fs.existsSync(XF)){console.log('نجح 0 فشل 0 (تخطّي: لا ملف اختبار)');return}
const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1200,height:900}})).newPage();let P=0,F=0;const T=(n,c,x)=>{c?P++:(F++,console.log('FAIL',n,JSON.stringify(x||'')))};
pg.on('pageerror',e=>{F++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
await pg.addScriptTag({path:XJ});
await pg.evaluate(()=>{S.user='a@x.com';S.role='admin';S.cfg.roles={'a@x.com':'admin'};S.projects=[{id:'p1',name:'م1',value:0,boq:[]}];S.vp='p1';S.view='projects';render();ACT.boqImport()});
await pg.setInputFiles('#bi_file',XF);await pg.waitForTimeout(800);
const r=await pg.evaluate(()=>({sheet:$('bi_sheet').value,prev:$('bi_prev').textContent}));
T('اختيار الورقة الصحيحة تلقائيًا',r.sheet==='المقايسة'&&/7 بند/.test(r.prev),r);
console.log('نجح',P,'فشل',F);await b.close();process.exit(F?1:0)})();
