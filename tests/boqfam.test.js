/* إجماليات المقايسة حسب نوع الأعمال في معاينة الاستيراد وشاشة المقايسة */
const {chromium}=require('playwright');let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await b.newPage({viewport:{width:+process.env.W||1400,height:950}});pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';S.projects=[{id:'p1',name:'م',value:0,boq:[]}];S.txs=[];go('projects','p1','boq');ACT.boqImport()});
await pg.fill('#bi_txt','م\tالبيان\tالوحدة\tالكمية\tالفئة\n'+[['دهانات بلاستيك للحوائط','م2',100,50],['بياض محارة','م2',100,30],['توريد وتركيب حوض غسيل أيدي','عدد',2,1000],['مواسير ppr تغذية مياه','م.ط',10,100],['كشاف إضاءة ليد','عدد',10,200],['مخرج داتا','عدد',5,100],['وحدة تكييف سبليت','عدد',1,20000],['كاشف دخان','عدد',4,500],['مخرج أكسجين','عدد',2,1500]].map((r,i)=>[i+1,...r].join('\t')).join('\n'));
const rd=id=>ev(id=>[...document.querySelectorAll('#'+id+'>div')].map(d=>[d.children[0].textContent,num(d.children[1].textContent.replace(/,/g,''))]),id);
const want=[8000,3000,2500,20000,2000,3000];let r=await rd('bf_prev');T('المعاينة قبل الحفظ',JSON.stringify(r.slice(1).map(x=>x[1]))===JSON.stringify(want)&&r[0][1]===38500,r);
if(process.env.SHOT)await (await pg.$('#modal')).screenshot({path:process.env.SHOT});
await pg.click('[data-bqs="6"]');r=await rd('bf_prev');T('إلغاء بند يحدّث الإجمالي',r[0][1]===18500&&!r.some(x=>/تكييف/.test(x[0])),r);await pg.click('[data-bqs="6"]');
await pg.click('#msaveBtn');await pg.waitForTimeout(400);r=await rd('bf_top');T('شاشة المقايسة',r[0][1]===38500&&JSON.stringify(r.slice(1).map(x=>x[1]))===JSON.stringify(want),r);
T('الأسماء',JSON.stringify(r.map(x=>x[0]))===JSON.stringify(['إجمالي المقايسة','الأعمال الاعتيادية','الأعمال الصحية','الأعمال الكهربائية','أعمال التكييف','أعمال الإنذار والحريق','الغازات الطبية']),r);
T('سطر إجمالي المقايسة مقروء (لون النص يخالف الخلفية)',await ev(()=>[...document.querySelectorAll('.bsheet tr.gt td')].length===2&&[...document.querySelectorAll('.bsheet tr.gt td')].every(e=>{const c=getComputedStyle(e);return c.color==='rgb(255, 255, 255)'&&c.backgroundColor==='rgb(11, 95, 170)'})));
T('الملخص داخل الجدول',await ev(()=>document.querySelectorAll('tr.bfr').length===6&&/إجمالي الأعمال الصحية/.test(document.querySelector('.bsheet').innerText)));
if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT.replace('.png','2.png'),fullPage:true});
for(const v of['cost','trade']){await ev(v=>ACT.boqView(v),v);T('تظهر في عرض '+v,(await rd('bf_top')).length===7)}
T('قسم مكتوب يدويًا وتغيير القسم',await ev(()=>{const B=proj('p1').boq;B[0].group='أعمال صحية';const a=bfProj(proj('p1')).rows.find(x=>x.k==='san').v===8000;return a&&bfOf('الأعمال الاعتيادية','كشاف')==='norm'&&bfOf('اعمال السباكة بالدور','')==='san'&&bfOf('','شيء مجهول')==='none'}));
T('لا تمرير أفقي',await ev(()=>document.documentElement.scrollWidth<=innerWidth+1));
console.log('نجح',ok,'فشل',bad);await b.close();process.exit(bad?1:0)})()
