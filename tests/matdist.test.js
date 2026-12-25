// تكلفة السجل في أعمدتها الصحيحة + المقايسة حسب القسم + توزيع الخامات على البنود + الربط المجمّع
const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✘',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});for(const w of [1280,390]){const pg=await(await b.newContext({viewport:{width:w,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('✘ PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';window.saveCfg=async()=>true;window.dbSet=async()=>true;window.dbSetMany=async()=>true;S.cfg.contractors=[{id:'c1',name:'احمد فؤاد حسن'}];
 const I=(id,name,unit,qty,price,group)=>({id,code:id,name,unit,qty,price,group});
 S.projects=[{id:'p1',name:'م1',value:1e6,boq:[I('li','مخرج إنارة 3×3 مم2','عدد',100,500,'أعمال كهربائية'),I('so','مخرج بريزة 3×3 مم2','عدد',50,700,'أعمال كهربائية'),I('so4','مخرج بريزة 3×4 مم2','عدد',50,800,'أعمال كهربائية'),I('pl','بياض داخلي حوائط','م2',1000,200,'أعمال بياض'),I('br','مباني طوب طفلي','م2',500,300,'أعمال مباني'),I('ce','سيراميك أرضيات','م2',300,400,'أعمال تبليطات'),I('dr','نقطة صرف حمام','عدد',10,1000,'أعمال صحية — تأسيس'),I('wt','نقطة تغذية مياه','عدد',30,1000,'أعمال صحية — تأسيس')]}];
 const L=(id,doc,work,desc,amount,o)=>({id,type:'expense',status:'approved',project_id:'p1',date:'2026-10-05',imp_batch:'سجل مجمّع 2026-10',led_doc:doc,led_cat:'x',category:{'عمالة':'أجور عمالة','سداد مستحقات':'مرتبات','مصروف غير مباشر':'إكراميات'}[doc]||'شراء خامات',work,desc,amount,...o});
 S.txs=[L('w3','صرف من المخزن','اعمال الكهرباء','لفة سلك 3مم ازرق',300),L('w4','مشتريات','اعمال الكهرباء','لفة سلك 4 مم',90),L('cm','مشتريات','اسمنت','توريد اسمنت',1550),L('sd','مشتريات','رمل وزلط','نقلة رمل',440),
  L('la','عمالة','عماله','عمالة سباكة',400,{led_who:'عمالة سباكة'}),L('sl','سداد مستحقات','مرتبات','نسبة من الراتب',1000),L('gi','مصروف غير مباشر','اكراميات','باركن',50),L('dl','مشتريات','اعمال المباني','طوب',200,{boq_id:'br'}),L('gone','مشتريات','اعمال المباني','طوب خفيف',100,{boq_id:'محذوف'}),L('al','مشتريات','اعمال الالوميتال','قطاع الوميتال',70),
  {id:'s1',type:'sub',status:'approved',project_id:'p1',party_id:'c1',date:'2026-11-06',gross:600,net:600,paid:600,paid_set:true,boq_general:1,imp_batch:'سجل مجمّع 2026-11',work:'اعمال المباني',lines:[{boq_id:'br',name:'',qty:1,qty_prev:0,price:600}],desc:'مباني'}];
 perfClear();go('reports')});
const r=await ev(()=>{const P=projTotals('p1'),M=csModel({project:'p1'}),o={};M.L.forEach(s=>s.items.forEach(i=>o[i.b.id]=[Math.round(i.u.total*100)/100,Math.round(i.al*100)/100]));const mx=profitMatrix({}).rows[0],pt=REPS.ptypes.run({project:'p1'}).rows,ic=REPS.itemcost.run({project:'p1'}),sc=REPS.seccost.run({project:'p1'});const col=(R,i)=>Math.round(R.rows.reduce((a,x)=>a+num((x.c||x)[i]),0)*100)/100;
 return{P,o,mx,pt,ic:[col(ic,12),col(ic,11),ic.cols.length,ic.rows.every(x=>(x.c||x).length===ic.cols.length)],sc:col(sc,8),secs:sc.rows.map(x=>x.c[0]+'='+Math.round(x.c[8])),note:ic.note,li:M.lnk,di:M.dist}});
T('مشتريات وعمالة السجل في أعمدتها',r.P.purchase===2750&&r.P.labor===400&&r.P.sub===600&&r.P.expense===1050&&r.P.cost===4800,r.P);T('جدول النوع كذلك',JSON.stringify(r.mx.slice(1))==='[2750,600,400,1050,4800]',r.mx);T('تفصيل النوع يساوي التكلفة',Math.round(r.pt.reduce((a,x)=>a+x[1],0))===4800&&r.pt.some(x=>/^عمالة ›/.test(x[0])),r.pt);
// سلك 3مم على الإنارة 100 والبريزة 50 (3مم) فقط: 200/100، سلك 4مم على بريزة 4مم
T('السلك على المخارج حسب الكمية والمقاس',r.o.li[1]===200&&r.o.so[1]===100&&r.o.so4[1]===90,r.o);
// أسمنت: بياض 9 + مباني 3.5 + سيراميك 3 = 15.5 ؛ رمل: 25+10+9=44
T('الأسمنت والرمل على البياض والمباني والسيراميك',Math.abs(r.o.pl[1]-(900+250))<0.1&&Math.abs(r.o.ce[1]-(300+90))<0.1&&Math.abs(r.o.br[1]-(350+100+600+100))<0.1,r.o);
T('عمالة السباكة على بنود الصحي بالقيمة',r.o.dr[1]===100&&r.o.wt[1]===300,r.o);T('الربط المباشر كما هو',r.o.br[0]===200&&r.li===200,r.o);
T('مجموع التقريرين = تكلفة المشروع',r.ic[1]===4800&&r.sc===4800&&r.ic[2]===15&&r.ic[3],r);T('غير المباشر وما ليس له بند منفصلان',r.secs.some(x=>/غير مباشرة.*=1050/.test(x))&&r.secs.some(x=>/ألومنيوم.*ليس له بند.*=70/.test(x)),r.secs);T('مكتوب أنه تقديري',/لم تعتمدها/.test(r.note),r.note);
T('فلتر التاريخ يعمل',await ev(()=>csModel({project:'p1',from:'2026-11-01'}).tot===600));
T('الكمية المنفذة تغلب كمية المقايسة',await ev(()=>{S.txs.push({id:'pr',type:'progress',status:'approved',project_id:'p1',boq_id:'so',qty:5,date:'2026-10-06'});perfClear();const p=mdPlan('p1',{t:S.txs.find(t=>t.id==='w3'),ref:{}});S.txs.pop();perfClear();return p.T.length===1&&p.T[0].b.id==='so'&&p.done}));
const tx0=await ev(()=>JSON.stringify(S.txs));await ev(()=>{S.lf.md={tab:'mats'};go('matdist')});let u=await ev(()=>({t:document.getElementById('main').innerText,ov:document.documentElement.scrollWidth-innerWidth}));T('شاشة التوزيع',/أسلاك/.test(u.t)&&/أسمنت/.test(u.t)&&/قطاع الوميتال/.test(u.t)&&u.ov<=0,u);
await ev(()=>ACT.mdTab('items'));await pg.screenshot({path:'/tmp/md'+w+'.png',fullPage:true});
const al=i=>ev(i=>{let v;csModel({project:'p1'}).L.forEach(s=>s.items.forEach(x=>{if(x.b.id===i)v=Math.round(x.al)}));return v},i);
T('كل بنود المقايسة لها مكوّنات',await ev(()=>mdCache('p1').P.I.every(i=>Object.keys(i.cp.c).length)));
await ev(()=>ACT.mdItem('so'));await ev(()=>{const e=[...document.querySelectorAll('.md_t')].find(x=>x.querySelector('.md_i').value==='أسلاك');e.querySelector('.md_w').value='30'});await pg.click('#msaveBtn');await pg.waitForTimeout(150);T('تعديل مكوّن بند يغيّر التوزيع',await al('li')===150&&await al('so')===150,[await al('li'),await al('so')]);
await ev(()=>ACT.mdItem('ce'));await ev(()=>{const e=[...document.querySelectorAll('.md_t')].find(x=>!x.querySelector('.md_i').value);e.querySelector('.md_i').value='قطاع الوميتال زاوية';e.querySelector('.md_w').value='1'});await pg.click('#msaveBtn');await pg.waitForTimeout(150);
await ev(()=>{const k=Object.keys(S.cfg.mdMat)[0];S.lf.md.tab='mats';ACT.mdMat(k)});await pg.fill('#md_k','قطاع الوميتال');await pg.click('#msaveBtn');await pg.waitForTimeout(150);T('خامة جديدة يكتبها المستخدم',await ev(()=>Math.round(mdModel('p1').K.un))===0,await ev(()=>mdModel('p1').U));
await ev(()=>ACT.mdReset('so'));T('الرجوع للمقترح',await al('li')===200);
await ev(()=>ACT.mdItem('pl'));await ev(()=>{document.querySelectorAll('.md_w')[0].value='0.018'});await pg.check('#md_all');await pg.click('#msaveBtn');await pg.waitForTimeout(150);T('تطبيق على كل بنود النوع',await ev(()=>S.cfg.mdType.plaster.cem===0.018&&!S.projects[0].boq.find(b=>b.id==='pl').comp));
await ev(()=>ACT.mdOff());T('إيقاف التوزيع يعيد المباشر فقط',await ev(()=>csModel({project:'p1'}).dist===0&&Math.round(csModel({project:'p1'}).tot)===4800));await ev(()=>ACT.mdOff());
T('لا تتغير أي حركة (بعد كل التعديلات)',(await ev(()=>JSON.stringify(S.txs)))===tx0);
await ev(()=>{S.et='list';S.lf.exp={};go('expenses')});T('سطر «يُوزَّع على» في المصروفات',await ev(()=>/يُوزَّع على: مخرج/.test(document.getElementById('main').innerText)));
// الربط
T('غير المباشر لا يُطالَب ببند، والبند المحذوف يُطالَب',await ev(()=>{const i=ngSlots().map(x=>x.t.id);return!i.includes('sl')&&!i.includes('gi')&&i.includes('gone')&&!i.includes('dl')}),await ev(()=>ngSlots().map(x=>x.t.id)));
await ev(()=>{S.lf.lk={pid:'p1'};S.lk=null;go('boqlink')});const g=await ev(()=>lkModel('p1').groups.map(x=>[x.k,x.n,x.amt]));T('التجميع حسب بند الشيت',g.some(x=>/اعمال الكهرباء|كهرباء/.test(x[0])&&x[1]===2&&x[2]===390),g);
T('اقتراح المجموعة لا يُحدَّد وحده',await ev(()=>[...document.querySelectorAll('.lk_c')].every(x=>!x.checked)));
await ev(()=>{const k=lkModel('p1').groups.find(x=>x.amt===390).k,s=lkSt();s.sel[k]='li';s.chk[k]=true});await ev(()=>ACT.lkApply());await pg.waitForTimeout(200);T('الربط المجمّع يغلب التوزيع',await ev(()=>{let v;csModel({project:'p1'}).L.forEach(s=>s.items.forEach(x=>{if(x.b.id==='li')v=[x.u.purchase,x.al]}));return v[0]===390&&v[1]===0&&projTotals('p1').cost===4800}));
/* عناوين ملف المقايسة العامة + مقاولون بلا ربط */
}{const pg=await b.newPage();await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const r=await pg.evaluate(()=>{S.role='admin';S.user='a';S.cfg.contractors=[{id:'c',name:'مقاول أ'}];const g='خامساً: أعمال الأرضيات',I=(id,name,q,p,group)=>({id,name,unit:'م2',qty:q,price:p,group:group||g});S.projects=[{id:'p',name:'م',boq:[I('ce','سيراميك أرضيات – مقاس 45×45 سم',100,1000),I('po','بورسلين أرضيات – مقاس 60×60',100,3000),I('vi','أرضيات فينيل رولات 2 مم',200,5000),I('ma','أرضيات رخام مستورد',250,5500),I('ra','أرضيات مرتفعة – مقاس 600×600',12,12000),I('ac','محبس مياه',2,500,'أعمال التكييف المركزي')]}];
 const T=(id,desc,a,w)=>({id,type:'sub',status:'approved',project_id:'p',party_id:'c',date:'2026-10-01',gross:a,net:a,paid:a,paid_set:true,work:w||'',imp_batch:'سجل مجمّع 2026-10',desc,lines:[{name:(w?w+' — ':'')+desc,qty:1,qty_prev:0,price:a}]});
 S.txs=[T('1','تركيب سيراميك',400,'اعمال سيرميك'),T('2','تركيب بورسلين 60×60',900,'اعمال سيرميك'),T('3','تركيب رخام',700,'اعمال رخام وجرانيت'),T('4','لصق فينيل',300,'اعمال الارضيات'),T('5','ارضيات مرتفعة',120,'اعمال الارضيات'),T('6','تركيب مصعد',50,'اعمال مصاعد')];perfClear();
 const o={},R=REPS.itemcost.run({project:'p'}).rows.filter(x=>!x.cls);R.forEach(x=>o[x[1].slice(0,14)]=[Math.round(num(x[8])),Math.round(num(x[12]))]);return{o,ac:csOfItem(S.projects[0].boq[5]),tot:csModel({project:'p'}).tot}});
const g=k=>Object.entries(r.o).find(([n])=>n.startsWith(k))[1];
T('كل مقاول على بنده تحت عنوان عام، وفي عمود المقاولين',g('سيراميك')[0]===400&&g('بورسلين')[0]===900&&g('أرضيات رخام')[0]===700&&g('أرضيات فينيل')[0]===300&&g('أرضيات مرتفعة')[0]===120&&g('سيراميك')[1]===400,r);
T('ما لا بند له لا يُوزَّع بالتخمين',g('بلا بند')[0]===50&&r.tot===2470,r);const v=await pg.evaluate(()=>{S.boqView='cost';S.boqViewSet=1;go('projects','p','boq');const m=document.getElementById('main').innerText,r=bvRow(S.projects[0],S.projects[0].boq[0]);return{c:r.c,sub:r.u.sub,msg:r.msg,al:r.al,t:/منها 400 تقديري/.test(m),iu:itemUse('p','ce').total}});
T('جدول المشروع يعرض نفس الأرقام ومكتوب أنها تقديرية',v.c===400&&v.sub===400&&v.msg==='تقديري'&&v.t&&v.iu===0,v);
T('عنوان التكييف يغلب اسم البند',r.ac==='أعمال تكييف',r.ac);
}console.log('نجح '+ok+' / فشل '+bad);await b.close();process.exit(bad?1:0)})();
