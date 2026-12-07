const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
const TSV='التاريخ\tنوع المستند\tرقم المستند\tالمشروع\tبنود الاعمال\tالوحده\tالكميه\tتفاصيل البند\t"قيمه الدفعات\nالمستخلصات"\t"المبلغ \nالمنصرف"\n'+
'01/07/2025\tالعمالة\t\tص.ت مبنى 1 و 2 مدينة الطالبات\t\t\t\tتامين ابتدائى عملية رعاية الطالبات مبنى 1-2\t\t400000\n'+
'7/10/2025\tبنك فيصل شركة\t\tص.ت مبنى 1 و 2 مدينة الطالبات\tاعمال الكهرباء\t\t\tشركة العربى-مراوح450- (400 مروحه مدينه+20 طب و قائى+30 مخزن ) 666000\t\t592000\n'+
'20/10/2025\tبنك فيصل شركة\t\tص.ت مبنى 1 و 2 مدينة الطالبات\tاعمال رخام وجرانيت\t\t\tمحمد على فرج ابراهيم-مبنى 1و2-جرانيت و ماده\t\t154014\n'+
'8/10/2025\tالعمالة\t\tص.ت مبنى 1 و 2 مدينة الطالبات\tعمالة كهرباء \t\t\tعمالة كهرباء \t\t760\n'+
'16/10/2025\tالعمالة\t\tص.ت مبنى 1 و 2 مدينة الطالبات\tعمالة سباكة\t\t\tعمالة سباكة\t\t6950\n'+
'8/10/2025\tمقاولين\tعلى الضبع\tص.ت مبنى 1 و 2 مدينة الطالبات\tتوريد جبس\t\t\tنقل جبس\t\t560\n'+
'8/10/2025\tمقاولين\tعلى الضبع\tص.ت مبنى 1 و 2 مدينة الطالبات\tتوريد اسمنت\t\t\tتوريد اسمنت \t\t9000\n'+
'15/10/2025\tبنك فيصل شركة\t\tص.ت مبنى 1 و 2 مدينة الطالبات\t\t\t\tمستخلص رقم 1\t850000\t';
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[{id:'bk',name:'بنك فيصل شركة',kind:'bank',opening:5e6}];S.txs=[];S.cfg.contractors=[];S.projects=[{id:'p1',name:'ص.ت مبنى 1 و 2 مدينة الطالبات',value:5e6,boq:[{id:'b1',name:'اعمال الكهرباء',unit:'م',qty:1,price:1e6},{id:'b2',name:'اعمال رخام وجرانيت',unit:'م2',qty:1,price:1e6}]}];go('import')});
T('زر الاستيراد المجمّع في شاشة الاستيراد',await ev(()=>!!document.querySelector('[data-a=go][data-p=ledimp]')));
await ev(()=>go('ledimp'));await pg.fill('#led_ta',TSV);await pg.click('[data-a=ledRead]');await pg.waitForTimeout(200);
const p=await ev(()=>({n:S.led.rows.length,tot:S.led.rows.reduce((s,r)=>s+r.amt,0),rev:S.led.rows.reduce((s,r)=>s+r.cert,0),d0:S.led.rows[1].date,dk:Object.keys(S.led.dm).map(k=>k+'='+S.led.dm[k].kind).join('|'),pm:S.led.map[S.projects[0].name]}));
T('قرأ 7 صفوف بالتاريخ يوم/شهر',p.n===8&&p.d0==='2025-10-07'&&p.tot===400000+592000+154014+760+6950+560+9000&&p.rev===850000,p);
T('تصنيف افتراضي: عمالة=lab, بنك=sup, مقاولين=con',/العمالة=lab/.test(p.dk)&&/بنك فيصل شركة=sup/.test(p.dk)&&/مقاولين=con/.test(p.dk),p.dk);T('ربط المشروع تلقائي',p.pm==='p1',p.pm);
await ev(()=>{S.led.dm['بنك فيصل شركة'].acc='bk'});
await pg.click('[data-a=ledGo]');await pg.waitForTimeout(500);
const r=await ev(()=>({rv:S.txs.filter(t=>t.type==='revenue').map(t=>t.kind+':'+t.amount+':'+t.account_id),n:S.txs.length,bank:accStats(S.accounts[0]).bal,sup:S.txs.filter(t=>t.type==='purchase').map(t=>t.supplier+'|'+t.lines[0].boq_id),con:S.cfg.contractors.map(c=>c.name),sub:S.txs.filter(t=>t.type==='sub').length,bond:S.txs.find(t=>t.imp_missing),cost:projTotals('p1').cost,batch:[...new Set(S.txs.map(t=>t.imp_batch))].sort()}));
T('8 حركات منها إيراد المستخلص 850,000 في البنك',r.n===8&&r.rv.join()==='مستخلص جاري:850000:bk',[r.n,r.rv]);T('رصيد البنك = افتتاحي − موردين + إيراد',r.bank===5e6-592000-154014+850000,r.bank);
T('المورد من اسم قبل الشرطة وربط البند',r.sup.includes('شركة العربى|b1')&&r.sup.includes('محمد على فرج ابراهيم|b2'),r.sup);T('مقاول على الضبع أُنشئ وسجل مرتين',r.con.length===1&&r.sub===2,r);
T('التأمين الابتدائي مُعلَّم للمراجعة',!!r.bond&&r.bond.indirect===1,r.bond);T('دفعات شهرية',r.batch.join()==='سجل مجمّع 2025-07,سجل مجمّع 2025-10',r.batch);
await ev(()=>{go('ledimp')});await pg.fill('#led_ta',TSV);await pg.click('[data-a=ledRead]');await pg.click('[data-a=ledGo]');await pg.waitForTimeout(400);
T('إعادة التحميل لا تكرر',await ev(()=>S.txs.length)===8);
const m=await ev(()=>{S.cfg.contractors=[{id:'h1',name:'حسن',trade:''},{id:'h2',name:'حسن علي السباك',trade:''},{id:'h3',name:'احمد محمود',trade:''}];S.cfg.workers=[{name:'سعيد'}];S.cfg.staff=[];const a=[ledMatchCon('حسن'),ledMatchCon('حسن محمد النجار'),ledMatchCon('علي حسن السباك'),ledMatchCon('محمود احمد'),ledMatchCon('حسن علي السباك')];partyCodes();return{a,c:S.cfg.contractors.map(c=>c.code).join(),w:S.cfg.workers[0].code}});
T('حسن لا يبتلع أسماء أخرى',m.a.join()==='h1,,h2,h3,h2',m.a);T('تكويد الأفراد',m.c==='م-001,م-002,م-003'&&m.w==='ع-001',[m.c,m.w]);

const fx=await ev(()=>({a:ledDate('226-10-30'),b:ledDate('2026-10-30'),c:ledDate('1999-01-01'),d:ledMatchProj('')}));
T('تاريخ مكسور 226-10-30 يُصحَّح إلى 2026',fx.a==='2026-10-30'&&fx.b==='2026-10-30'&&fx.c===''&&fx.d==='',fx);
await ev(()=>{S.txs=[];S.projects=[{id:'pq',name:'مشروع س',boq:[]}];S.led={};S.led.rows=[{date:'2026-01-05',doc:'بنك',no:'',proj:'',band:'',unit:'',qty:0,det:'تحويل',cert:0,amt:1000},{date:'2026-01-06',doc:'مصروف',no:'',proj:'مشروع س',band:'',unit:'',qty:0,det:'شراء',cert:0,amt:500}];S.led.map={'':'__new','مشروع س':'pq'};S.led.dm={'بنك':{kind:'exp',acc:''},'مصروف':{kind:'exp',acc:''}};go('ledimp')});
await pg.click('[data-a=ledGo]');await pg.waitForTimeout(500);
const bl=await ev(()=>({n:S.txs.length,np:S.projects.length,empty:S.projects.filter(p=>!String(p.name).trim()).length}));
T('صف بلا مشروع لا يُنشئ مشروعًا فارغًا ولا يُحمَّل',bl.n===1&&bl.np===1&&bl.empty===0,bl);

if(require('fs').existsSync('/tmp/xl/test.xlsx')&&require('fs').existsSync('/tmp/xl/node_modules/xlsx/dist/xlsx.full.min.js')){
// ملف Excel حقيقي متعدد الصفحات: صفحة ملخص + صفحتان بعناوين في الصف 4 وتواريخ فعلية
await pg.addScriptTag({path:'/tmp/xl/node_modules/xlsx/dist/xlsx.full.min.js'});
await ev(()=>{S.accounts=[];S.txs=[];S.projects=[{id:'pp',name:'مدينة رعاية الطالبات مبنى 1 و 2',boq:[]}];S.led={};go('ledimp')});await pg.waitForTimeout(150);
await pg.setInputFiles('#led_f','/tmp/xl/test.xlsx');await pg.waitForTimeout(800);
const xr=await ev(()=>({err:S.led.err,info:S.led.info,n:(S.led.rows||[]).length,d:(S.led.rows||[]).map(r=>r.date+':'+r.amt+':'+r.cert).join('|')}));
T('قراءة ملف xlsx متعدد الصفحات: 3 صفوف من صفحتين',xr.n===3&&!xr.err&&xr.info.length===2,xr);
T('التواريخ سليمة بلا إزاحة يوم',xr.d==='2026-11-18:741977.2:0|2026-11-25:0:850000|2026-12-01:15000:0',xr.d);
}
console.log('نجح '+ok+' فشل '+bad);await b.close();process.exit(bad?1:0)})();
