const { chromium } = require('playwright');const fs=require('fs');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1280,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const xl=require.resolve('xlsx/dist/xlsx.full.min.js');await pg.evaluate(c=>{(0,eval)(c)},fs.readFileSync(xl,'utf8'));
const r=await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';window.toast=function(m){window._t=m};var saves=0,fail=false;window.dbSet=async function(){saves++;return !fail};
 var P={id:'p1',name:'مشروع',value:0,boq:[
  {id:'a',code:'1',sheet:'س1',name:'توريد وتركيب دهانات بلاستيك',desc_full:'توريد وتركيب دهانات بلاستيك للحوائط من انتاج شركة سايبس 3 أوجه',unit:'م2',qty:100,price:350,group:'أعمال دهانات'},
  {id:'b',code:'2',sheet:'س1',name:'بياض داخلي',desc_full:'',unit:'م2',qty:50,price:200,group:'أعمال بياض'},
  {id:'c',code:'',sheet:'س2',name:'مخرج بريزة',desc_full:'',unit:'عدد',qty:10,price:1000,group:'كهرباء'},
  {id:'d',code:'',sheet:'س2',name:'مخرج إنارة',desc_full:'',unit:'عدد',qty:10,price:1000,group:'كهرباء'},
  {id:'e',code:'9',sheet:'س2',name:'بند ليس في الملف',desc_full:'',unit:'عدد',qty:1,price:5,group:'أخرى'}],created:'2026-01-01'};
 S.projects=[P];S.txs=[{id:'t1',type:'expense',project_id:'p1',boq_id:'b',amount:900}];S.vp='p1';go('projects','p1','boq');var o={};
 o.btn=!!document.querySelector('#main [data-a="bqNames"]');
 var tot0=P.boq.reduce((s,x)=>s+x.qty*x.price,0);
 // ملف: صفوف المطابقة + صف لا يطابق + تكرار كود فارغ يُميَّز بالاسم الحالي (بترتيب معكوس)
 var aoa=[['عنوان'],['كود البند','الورقة','الاسم الحالي','الكمية','الفئة','الاسم المختصر'],
  ['1','س1','',100,350,'دهانات بلاستيك حوائط — 3 أوجه'],['2','س1','',50,200,'بياض داخلي حوائط'],
  ['','س2','مخرج إنارة',10,1000,'مخرج إنارة 3×3 مم2'],['','س2','مخرج بريزة',10,1000,'مخرج بريزة 3×3 مم2'],['7','س1','',3,3,'لا يطابق'],['1','س1','',100,999,'فئة مختلفة لا تطابق']];
 var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['لا شيء هنا']]),'غلاف');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),'الأسماء');
 var buf=XLSX.write(wb,{type:'array',bookType:'xlsx'});
 ACT.bqNames();var fi=document.getElementById('bn_file');Object.defineProperty(fi,'files',{value:[new File([buf],'n.xlsx')]});fi.onchange();
 await new Promise(res=>setTimeout(res,600));
 o.prev=$('bn_prev').textContent;o.hits=S.bn.M.hits.length;o.miss=S.bn.M.miss.length;o.left=S.bn.M.left;
 o.pair=S.bn.M.hits.map(h=>h.b.id+':'+h.nm);
 await S.modalSave();
 o.names=P.boq.map(x=>x.name);o.full=P.boq.map(x=>x.desc_full);o.n0=P.boq.map(x=>x.name0);
 o.same=P.boq.map(x=>[x.code,x.qty,x.price,x.group,x.unit].join('|'));o.tot=P.boq.reduce((s,x)=>s+x.qty*x.price,0)===tot0;
 o.link=S.txs[0].boq_id==='b';o.saves=saves;
 // التراجع
 ACT.bqNames();o.undoBtn=!!document.querySelector('#modal [data-a="bqNamesUndo"]');await ACT.bqNamesUndo();
 o.undo=P.boq.map(x=>x.name);o.undoN0=P.boq.every(x=>x.name0==null);o.fullKept=P.boq[1].desc_full;
 // فشل الحفظ يعيد الحالة
 fail=true;S.bn={M:bnMatch(P,{rows:[{code:'2',sheet:'',cur:'',qty:50,price:200,nm:'اسم جديد'}],hasQ:true})};ACT.bqNames();S.bn={M:bnMatch(P,{rows:[{code:'2',sheet:'',cur:'',qty:50,price:200,nm:'اسم جديد'}],hasQ:true})};
 var rv=await S.modalSave();o.failName=P.boq[1].name;o.failRet=rv;fail=false;
 // دور غير مالي لا يرى الزر
 S.role='engineer';go('projects','p1','boq');o.btnEng=!!document.querySelector('#main [data-a="bqNames"]');S.role='admin';
 // ملف بلا عمود الاسم المختصر
 o.noHdr=bnRows([['كود','الكمية'],['1',2]])===null;
 return o});
T('الزر يظهر للمدير',r.btn,r);T('الزر مخفي لغير المالي',!r.btnEng,r);
T('المطابقة: 4 بنود، صفّان لا يطابقان، بند خارج الملف',r.hits===4&&r.miss===2&&r.left===1,r);
T('التكرار يُميَّز بالاسم الحالي',r.pair.includes('c:مخرج بريزة 3×3 مم2')&&r.pair.includes('d:مخرج إنارة 3×3 مم2'),r.pair);
T('الأسماء تغيرت',r.names.join('|')==='دهانات بلاستيك حوائط — 3 أوجه|بياض داخلي حوائط|مخرج بريزة 3×3 مم2|مخرج إنارة 3×3 مم2|بند ليس في الملف',r.names);
T('الوصف الكامل محفوظ',r.full[0].includes('سايبس')&&r.full[1]==='بياض داخلي'&&r.full[2]==='مخرج بريزة'&&r.full[4]==='',r.full);
T('الكود والكمية والفئة والقسم والوحدة كما هي',r.same.join(',')==='1|100|350|أعمال دهانات|م2,2|50|200|أعمال بياض|م2,|10|1000|كهرباء|عدد,|10|1000|كهرباء|عدد,9|1|5|أخرى|عدد'&&r.tot,r.same);
T('ربط الحركات لم يتغير',r.link,r);T('حفظ واحد',r.saves===1,r.saves);
T('زر التراجع يظهر',r.undoBtn,r);T('التراجع يعيد الأسماء',r.undo.join('|')==='توريد وتركيب دهانات بلاستيك|بياض داخلي|مخرج بريزة|مخرج إنارة|بند ليس في الملف'&&r.undoN0,r.undo);
T('فشل الحفظ يعيد الاسم',r.failName==='بياض داخلي'&&r.failRet===false,r);T('ملف بلا عمود الاسم',r.noHdr,r);
console.log('نجح '+ok+' فشل '+bad);await b.close();process.exit(bad?1:0)})();
