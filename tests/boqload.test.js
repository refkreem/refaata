/* تحميل المقايسة بأشكال ملفات مختلفة: بلا أسعار، أرقام معها «جنيه»، أعمدة غير مألوفة، فشل الحفظ */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await b.newPage({viewport:{width:+process.env.W||1200,height:900}});let P=0,F=0;const T=(n,c,x)=>{c?P++:(F++,console.log('FAIL',n,JSON.stringify(x||'')))};
pg.on('pageerror',e=>{F++;console.log('PAGEERR',e.message)});let acc=true;pg.on('dialog',d=>acc?d.accept():d.dismiss());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
await pg.evaluate(()=>{S.user='a@x.com';S.role='admin';S.cfg.roles={'a@x.com':'admin'}});
const open=async(v,t)=>{await pg.evaluate(v=>{closeModal();S.projects=[{id:'p1',name:'م1',value:v,boq:[]}];go('projects','p1','boq');ACT.boqImport()},v);await pg.fill('#bi_txt',t)};
const save=async()=>{await pg.click('#msaveBtn');await pg.waitForTimeout(400)};
const st=()=>pg.evaluate(()=>({b:proj('p1').boq.map(x=>[x.name,x.unit,+x.qty,+x.price]),prev:$('bi_prev')?$('bi_prev').textContent:'',m:$('modal').className,toast:$('toast').textContent,man:document.querySelectorAll('[data-bqm]').length}));
let s;
await open(0,'م\tالبيان\tالوحدة\tالكمية\n1\tمباني طوب 12 سم\tم2\t100\n2\tبياض حوائط\tم2\t200');s=await st();T('تنبيه بلا أسعار',/بلا أسعار/.test(s.prev),s);await save();s=await st();T('مقايسة بلا أسعار تُحمَّل بكمياتها',s.b.length===2&&s.b[0][2]===100&&s.b[0][3]===0,s);
await open(0,'مسلسل\tالبند\tوحدة\tكمية\tسعر\tاجمالى\n1\tمباني طوب\tم2\t100\t350 جنيه\t35,000 ج.م');await save();s=await st();T('«البند» وصف والسعر معه «جنيه»',s.b.length===1&&s.b[0][2]===100&&s.b[0][3]===350,s);
await open(0,'م\tالبيـــان\tالوحدة\tالكميـــة\tالفئـــة\n1\tبياض حوائط\tم2\t50\t120');await save();s=await st();T('عناوين بالتطويل',s.b.length===1&&s.b[0][3]===120,s);
await open(0,'أ\tب\tج\tد\n1\tدهان بلاستيك\t40\t90\n2\tبلاط سيراميك\t30\t400');s=await st();T('أعمدة غير معروفة ← تظهر خانات التحديد',s.man===4,s);
if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT});
await pg.evaluate(()=>{['code','name','qty','price'].forEach((v,i)=>{document.querySelector('[data-bqm="'+i+'"]').value=v})});await pg.click('[data-a="bqManGo"]');await save();s=await st();T('التحديد اليدوي يحمّل البنود',s.b.length===2&&s.b[1][2]===30&&s.b[1][3]===400,s);
const N='م\tالبيان\tالوحدة\tالكمية\tالفئة\n1\tمباني طوب\tم2\t100\t350';
await pg.evaluate(()=>{window._d=dbSet;dbSet=async()=>{S.dbErr={code:'permission-denied'};return false}});await open(0,N);await save();s=await st();T('فشل الحفظ: لا بنود معلّقة وسبب واضح',s.b.length===0&&/permission-denied/.test(s.prev)&&/show/.test(s.m),s);
await pg.evaluate(()=>{dbSet=window._d});await save();s=await st();T('الإعادة لا تكرر البنود',s.b.length===1,s);
acc=false;await open(99,N);await save();s=await st();T('رفض فرق العقد له رسالة',s.b.length===0&&/لم تُحمَّل المقايسة/.test(s.toast),s);acc=true;
s=await pg.evaluate(()=>{const p={boq:[]};for(let i=0;i<700;i++)p.boq.push({name:'بند '+i,qty:i,price:5,desc_full:'وصف طويل '.repeat(200)});const c=bqFit(p);return{c,z:new Blob([JSON.stringify(p)]).size,n:p.boq.length,q:p.boq[699].qty,nm:p.boq[699].name}});T('المقايسة الضخمة تبقى تحت حد السحابة',s.c===1&&s.z<930000&&s.n===700&&s.q===699&&s.nm==='بند 699',s);
/* مصنّف حقيقي الشكل: كمية معروضة «61» وقيمتها 61.44، ورقة تكييف بعناوين مختلفة، ورقة مخفية، وأسماء تشبه الإجمالي */
let xl='';try{xl=require('path').join(require('path').dirname(require.resolve('xlsx')),'dist/xlsx.full.min.js')}catch(e){}if(!xl)console.log('تخطّي فحص المصنّف: xlsx غير مثبت');if(xl){await pg.addScriptTag({path:xl});await open(0,N);
const r=await pg.evaluate(()=>{const H=['م','بيان الأعمال','الوحدة','الكمية','الفئة ','الإجمالي'],w=XLSX.utils.book_new(),add=(n,a)=>{const s=XLSX.utils.aoa_to_sheet(a);XLSX.utils.book_append_sheet(w,s,n);return s};
 add('تكييفات ',[['رقم البند','بيان الأعمال','الوحدة','الكمية','سعر الوحدة (جنيه)','الإجمالي (جنيه)'],['1.1','مجموعة تغذية آلية بمياه التعويض','مجموعة',1,250000,250000],['','إجمالي القسم (1)','','','','250000']]);
 const s=add('اعمال اعتيادية',[H,['','4- يتم القياس لأعمال التكسيات قياساً هندسياً.'],['8','بالمتر الطولي توريد وتركيب تكسية من الجرانيت'],['','مما جميعه بالمتر الطولي','م.ط',61.44,3500,215040],['9','بالعدد توريد وتركيب جميع العلامات الاسترشادية'],['9-1','مقاس 30*40 سم'],['','مما جميعه بالعدد','عدد',72,1750,126000]]);s.D4.z='0';delete s.D4.w;
 add('تحليل',[H,['1','تحليل سعر قديم','م2',5,10,50]]);w.Workbook={Sheets:[{},{},{Hidden:1}]};const b=new File([XLSX.write(w,{type:'array',bookType:'xlsx'})],'m.xlsx'),d=new DataTransfer();d.items.add(b);const f=document.getElementById('bi_file');f.files=d.files;f.dispatchEvent(new Event('change'));return new Promise(q=>setTimeout(()=>q({sh:Object.keys(S.bq.sheets).map(x=>x.trim()),t:S.bq.items.filter((x,i)=>S.bq.sel[i]).reduce((a,x)=>a+x.qty*x.price,0),g:S.bq.items.map(x=>x.group),n:S.bq.items.map(x=>x.name)}),1200))});
T('كل أوراق المقايسة تُحدَّد والمخفية لا',r.sh.join()==='تكييفات,اعمال اعتيادية',r);T('الكمية بقيمتها لا بشكلها المعروض',r.t===250000+215040+126000,r);T('الاشتراط ليس قسمًا، والمقاس من اسم البند',!r.g.some(g=>/القياس|مقاس/.test(g))&&r.n.some(n=>/العلامات.*30\*40/.test(n)),r)}
console.log('نجح '+P+' فشل '+F);await b.close();process.exit(F?1:0)})()
