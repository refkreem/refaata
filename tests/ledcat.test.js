// محمّل السجل: كل نوع مستند يعرض كل تصنيفاته بقيمها، والتصنيف يُحمَّل من الشيت
const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✘',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});for(const w of [1280,390]){const pg=await(await b.newContext({viewport:{width:w,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('✘ PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
const H='التاريخ\tالنوع\tالتصنيف\tمن\tالجهه\tالمشروع\tبنود الاعمال\tالوحده\tالكميه\tتفاصيل البند\tقيمه الدفعات المستخلصات\tالمبلغ المنصرف\tملاحظات';
const row=(d,t,c,who,band,det,cert,amt)=>[d,t,c,'الخزينة الرئيسية',who,'مشروع تجربة',band,'','',det,cert,amt,''].join('\t');
const rows=[row('01/03/2026','إيرادات','دفعة إيراد','عميل','دفعات','دفعة','10000',''),
 row('02/03/2026','سداد مستحقات','ضرائب','الضرائب','تامينات وضرائب','ضريبة','','300'),row('02/03/2026','سداد مستحقات','مرتبات','','مرتبات','نسبة','','200'),row('03/03/2026','سداد مستحقات','مرتبات','','مرتبات','نسبة ٢','','50'),
 row('03/03/2026','سداد مستحقات','توريد و تركيب','شركة تبريد النيل','اعمال التكييف','تكييف','','1000'),
 row('04/03/2026','مشتريات','شراء خامات','','طوب','طوب','','70'),row('04/03/2026','صرف من المخزن','شراء خامات','','اعمال الصحيه','ماسورة','','30'),
 row('05/03/2026','عمالة','أجور عمالة','عمالة سباكة','عماله','يومية','','40'),row('05/03/2026','مستخلص مقاول','مقاولين','احمد فؤاد حسن','طوب','مباني','','500'),
 row('06/03/2026','مصروف غير مباشر','إكراميات','','ضيافة','افطار','','10')];
await ev(()=>{S.user='a@x.com';S.role='admin';window.saveCfg=async()=>true;window.dbSet=async()=>true;window.dbSetMany=async()=>true;S.accounts=[{id:'k',name:'خزينة',kind:'cash',opening:0}];S.projects=[{id:'p1',name:'مشروع تجربة',value:20000,boq:[]}];S.cfg.contractors=[];S.cfg.ecats=['ضيافة','ضرائب'];S.cfg.docMap={};S.txs=[];perfClear();go('ledimp')});
const read=async(t)=>{await pg.fill('#led_ta',t);await pg.click('[data-a=ledRead]');await pg.waitForTimeout(80)};
// ١) حمل قديم بلا عمود تصنيف (محاكاة ما حُمّل بالنسخة السابقة)
const strip=t=>t.split('\n').map(l=>l.split('\t').filter((x,i)=>i!==2).join('\t')).join('\n');
await read(strip([H,...rows].join('\n')));
T('بلا عمود تصنيف: صف لكل نوع',(await ev(()=>Object.keys(S.led.dm).length))===7,await ev(()=>S.led.dm));
await pg.click('[data-a=ledGo]');await pg.waitForTimeout(300);
const snap=()=>ev(()=>{perfClear();const g={};expList({}).forEach(t=>{const k=expTypeLabel(t)+'›'+expCat(t);g[k]=(g[k]||0)+expAmt(t)});return{n:S.txs.length,cost:projTotals('p1').cost,g,ids:S.txs.map(t=>t.id).sort().join()}});
const s0=await snap();await ev(()=>{const t=S.txs.find(t=>t.desc==='افطار');t.category='نثريات خاصة'});
// ٢) الشيت بعمود التصنيف
await read([H,...rows].join('\n'));
const u=await ev(()=>({dm:S.led.dm,g:[...document.querySelectorAll('tr.led-g')].map(r=>r.innerText.replace(/\s+/g,' ').trim()),c:[...document.querySelectorAll('[data-ledc]')].map(x=>x.dataset.ledc+'='+x.value),no:!document.querySelector('[data-ledk] optgroup,[data-ledk] [value=__new]'),f:document.querySelector('tr.led-g').closest('table').querySelector('tfoot').innerText,ov:document.documentElement.scrollWidth-innerWidth}));
T('سداد المستحقات يعرض تصنيفاته الثلاثة',u.g.some(x=>/سداد مستحقات/.test(x)&&/3 تصنيفات/.test(x)&&/1,550/.test(x)),u.g);
T('خانة التصنيف مأخوذة من الشيت',u.c.includes('سداد مستحقات › ضرائب=ضرائب')&&u.c.includes('سداد مستحقات › مرتبات=مرتبات'),u.c);
T('توريد وتركيب على حساب المقاول',u.dm['سداد مستحقات › توريد و تركيب'].kind==='con');
T('لا تصنيفات داخل «يُسجَّل كـ»',u.no);T('الإجمالي يطابق الملف',/2,200/.test(u.f)&&/10,000/.test(u.f),u.f);T('لا تمرير أفقي '+w,u.ov<=0,u.ov);
await pg.selectOption('[data-ledad="سداد مستحقات"]','k');T('حساب واحد لكل تصنيفات النوع',await ev(()=>Object.keys(S.led.dm).filter(k=>S.led.dm[k].acc==='k').length===3));
await pg.selectOption('[data-ledad="سداد مستحقات"]','__none');T('إلغاء الحساب للكل',await ev(()=>Object.keys(S.led.dm).every(k=>!S.led.dm[k].acc)));
// ٣) التحميل فوق القديم: تصحيح بلا تكرار
await pg.click('[data-a=ledGo]');await pg.waitForTimeout(400);const s1=await snap();
T('لا تكرار والتكلفة كما هي',s1.n===s0.n&&s1.cost===s0.cost&&s1.ids===s0.ids,{s0,s1});
const want={'سداد مستحقات›ضرائب':300,'سداد مستحقات›مرتبات':250,'سداد مستحقات›توريد و تركيب':1000,'مشتريات›شراء خامات':70,'صرف من المخزن›شراء خامات':30,'عمالة›أجور عمالة':40,'مستخلص مقاول›مقاولين':500};
T('التصنيفات تطابق الشيت بعد التصحيح',Object.keys(want).every(k=>s1.g[k]===want[k]),s1.g);
T('ما عُدّل يدويًا لا يُمس',s1.g['مصروف غير مباشر›نثريات خاصة']===10,s1.g);
T('المقاول أخذ حركته',(await ev(()=>{const c=S.cfg.contractors.find(c=>c.name==='شركة تبريد النيل');return c?contractorLedger(c.id).work:0}))===1000);
await read([H,...rows].join('\n'));await pg.click('[data-a=ledGo]');await pg.waitForTimeout(300);T('مرة ثالثة: لا شيء يتغير',(await snap()).n===s0.n&&!/صحّحتُ/.test(await ev(()=>S.led.done)),await ev(()=>S.led.done));
// ٤) تحميل جديد من الصفر + تصنيف يكتبه المستخدم
await ev(()=>{S.txs=[];S.cfg.contractors=[];perfClear()});await read([H,...rows].join('\n'));
await pg.fill('[data-ledc="سداد مستحقات › مرتبات"]','رواتب المكتب');await ev(()=>document.querySelector('[data-ledc="سداد مستحقات › مرتبات"]').dispatchEvent(new Event('change',{bubbles:true})));
await pg.click('[data-a=ledGo]');await pg.waitForTimeout(400);const s2=await snap();
T('جديد: التكلفة 2,200 والتصنيف المكتوب محفوظ',s2.cost===2200&&s2.g['سداد مستحقات›رواتب المكتب']===250&&(await ev(()=>S.cfg.ecats.includes('رواتب المكتب'))),s2);
T('بطاقة المشروع: خامات وعمالة',await ev(()=>projTotals('p1').purchase===100&&projTotals('p1').labor===40),await ev(()=>projTotals('p1')));
T('كل حركة تحت نوع واحد',await ev(()=>Object.keys(EXP_KINDS).reduce((a,k)=>a+expList({type:k}).length,0)===expList({}).length));
// ٥) «تُضاف إلى كشف حساب» لا يغيّر حساب الشجرة ولا التكلفة
const gl=async k=>{await ev(()=>{S.txs=[];S.cfg.contractors=[];S.cfg.docMap={};perfClear()});await read([H,...rows].join('\n'));await ev(k=>{Object.keys(S.led.dm).forEach(x=>{S.led.dm[x].kind=k});render()},k);await pg.click('[data-a=ledGo]');await pg.waitForTimeout(400);
 return ev(()=>{perfClear();const B=glBal(jeAll()),o={};Object.keys(B).forEach(a=>{const i=acctInfo(a);if(i.t==='C'||i.t==='X')o[i.code+' '+i.n]=Math.round((B[a].d-B[a].c)*100)/100});return{o:JSON.stringify(Object.entries(o).sort()),cost:projTotals('p1').cost,ok:jeAll().every(e=>e.ok),con:S.cfg.contractors.length}})};
const gE=await gl('exp'),gC=await gl('con'),gS=await gl('sup');
T('الشجرة واحدة مهما كان كشف الحساب',gE.o===gC.o&&gE.o===gS.o&&/5102/.test(gE.o),{gE,gC,gS});T('التكلفة واحدة والقيود متزنة',[gE,gC,gS].every(g=>g.cost===2200&&g.ok),{gE,gC,gS});T('الكشف وحده يتغير',gE.con===0&&gC.con>0,[gE.con,gC.con]);
await read([H,...rows].join('\n'));const ui=await ev(()=>({t:[...document.querySelectorAll('.led-s')].map(x=>x.innerText),o:[...document.querySelector('[data-ledk]').options].map(o=>o.text)}));
T('حساب الشجرة واسم الجهة ظاهران',ui.t.some(x=>/^52\d\d ضرائب/.test(x))&&ui.t.some(x=>/5102/.test(x))&&ui.t.includes('شركة تبريد النيل'),ui);T('أربعة اختيارات بلا تكرار',ui.o.length===4&&!ui.o.some(x=>/نثرية|عمالة/.test(x)),ui.o);
await ev(()=>{S.cfg.ecats.push('رواتب المكتب');S.led.dm['سداد مستحقات › مرتبات'].cat='رواتب المكتب'});
T('حفظ الاختيارات يعود في المرة القادمة',await ev(async()=>{await ACT.ledSaveDm();return docMapGet('سداد مستحقات › مرتبات').cat==='رواتب المكتب'}));
}console.log('نجح '+ok+' / فشل '+bad);await b.close();process.exit(bad?1:0)})();
