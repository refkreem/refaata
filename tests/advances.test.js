const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const ev=(f,a)=>pg.evaluate(f,a);
await ev(()=>{S.user='a@x.com';S.role='admin';window.toast=()=>{};S.accounts=[{id:'cash',name:'خزينة',kind:'cash',opening:100000}];S.cfg.workers=[{name:'حسن',mode:'day',rate:400,ot_rate:200,ap_rate:450,trade:'نجار'}];S.cfg.staff=[{id:'st1',name:'م. سعيد',salary:9000,active:true}];S.cfg.contractors=[{id:'c1',name:'م. علي'}];
 S.projects=[{id:'p1',name:'مشروع',value:1e6,boq:[]}];S.txs=[];go('advances')});
T('شاشة السلف فاضية',await ev(()=>/لا توجد حسابات سلف/.test(document.querySelector('#main').innerText)));
// سلفة لشخص خارجي بخطة نسبة
await ev(()=>ACT.avNew());await pg.selectOption('#av_t','o');await pg.fill('#av_p','أ. كمال');await pg.fill('#av_a','5000');await pg.selectOption('#f_acc','cash');
await pg.selectOption('#ap_m','pct');await pg.fill('#ap_p','20');await pg.click('#msaveBtn');await pg.waitForTimeout(300);
let r=await ev(()=>({row:avRows().find(x=>x.key==='o:أ. كمال'),cash:accStats(S.accounts[0]).bal,sug:advSuggest('o:أ. كمال',10000)}));
T('سلفة خارجي 5000 قائمة',r.row&&r.row.out===5000&&r.cash===95000,r);T('اقتراح 20% من 10000 = 2000',r.sug===2000,r.sug);
// سداد نقدي
await ev(()=>ACT.avRepay('o:أ. كمال'));await pg.fill('#rp_a','1000');await pg.selectOption('#rp_acc','cash');await pg.click('#msaveBtn');await pg.waitForTimeout(300);
r=await ev(()=>({out:advOutOf('o:أ. كمال'),cash:accStats(S.accounts[0]).bal}));T('السداد النقدي ينقص السلفة ويدخل الخزينة',r.out===4000&&r.cash===96000,r);
// عامل: سلفة بخطة ثابتة ثم اقتراح في شاشة الأجور السريعة
await ev(()=>ACT.avNew());await pg.selectOption('#av_t','w');await pg.fill('#av_p','حسن');await pg.fill('#av_a','1500');await pg.selectOption('#f_acc','cash');await pg.selectOption('#ap_m','fixed');await pg.fill('#ap_a','500');await pg.click('#msaveBtn');await pg.waitForTimeout(300);
T('سلفة عامل مسجلة',await ev(()=>workerAdv('حسن'))===1500);
// موظف: سلفة وخصم رواتب
await ev(()=>ACT.avNew('s:م. سعيد'));await pg.fill('#av_a','3000');await pg.selectOption('#f_acc','cash');await pg.selectOption('#ap_m','fixed');await pg.fill('#ap_a','1000');await pg.selectOption('#ap_e','month');await pg.click('#msaveBtn');await pg.waitForTimeout(300);
r=await ev(()=>({out:advOutOf('s:م. سعيد'),mp:mpRows().find(x=>x.name==='م. سعيد').adv}));T('موظف: قائم 3000 ويقترح 1000 في المرتب',r.out===3000&&r.mp===1000,r);
// أجور سريعة بالتطبيقة
await ev(()=>{go('quick')});T('زر أجور العمال في التسجيل السريع',await ev(()=>!!document.querySelector('[data-a=qxLabor]')));
await ev(()=>ACT.qxLabor());await pg.selectOption('#ql_pr','p1');await pg.selectOption('#ql_acc','cash');
await pg.fill('.ql_n','حسن');await pg.dispatchEvent('.ql_n','change');await pg.fill('.ql_d','6');await pg.fill('.ql_o','2');await pg.fill('.ql_s','1');await pg.waitForTimeout(200);
const q=await ev(()=>({adv:document.querySelector('.ql_a').value,net:document.querySelector('.ql_t').textContent,rate:document.querySelector('.ql_r').value}));
// total=6*400+2*200+1*450=3250 ; خطة 500 ثابتة
T('حساب: 3250 − سلفة مقترحة 500 = 2,750',q.net==='2,750'&&q.adv==='500'&&q.rate==='400',q);
await pg.click('#msaveBtn');await pg.waitForTimeout(300);
const l=await ev(()=>S.txs.find(t=>t.type==='labor'));T('قيد أجور معلّق بالتطبيقة',l&&l.status==='pending'&&l.rows[0].sh_n===1&&l.rows[0].sh_v===450&&l.total===3250&&l.net===2750&&l.qk==='lab',l);
await ev(()=>{S.qx.f='pending';go('quick')});T('يظهر في قائمة المعلّق',await ev(()=>/أجور عمال/.test(document.querySelector('#main').innerText)));
console.log('نجح '+ok+' فشل '+bad);await b.close();process.exit(bad?1:0)})();
