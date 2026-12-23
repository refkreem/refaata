const {chromium}=require('playwright');
/* مراجعة المراحل الأربع ماليًا وفنيًا: لا رقم مضلل في «نظرة شاملة» */
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1548,height:900}})).newPage();let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:(bad++,console.log('✗',n,JSON.stringify(x)))};
pg.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const R=await pg.evaluate(()=>{window.toast=()=>{};S.role='admin';S.user='a@x';saveCfg=async()=>true;dbSet=async()=>true;const o={};const sub=(id,amt,x)=>Object.assign({id,type:'sub',quick:true,status:'approved',date:'2026-12-01',project_id:'p',party_id:'c',gross:amt,net:amt,paid:amt,paid_set:true,pct_paid:100,lines:[{name:'x',qty:1,qty_prev:0,price:amt}]},x||{});
S.projects=[{id:'p',name:'م',value:1000000,start:'2026-11-01',months:6,expected_cost:750000,exp_manual:true,boq:[{id:'b1',code:'1',name:'نجارة',group:'نجارة',qty:10,price:1000,cost_price:100},{id:'b2',code:'2',name:'دهان',group:'دهان',qty:100,price:9900,cost_price:7000}]}];S.accounts=[{id:'a',name:'خ',kind:'cash',opening:0}];S.cfg.contractors=[{id:'c',name:'محمد علي'}];
const txt=L=>L.map(x=>x.t).join('|');
S.txs=[sub('1',1000)];perfClear();let r=pdCalc('p');o.noacc=[r.cash,r.liab,r.noAcc,/بلا خزينة أو بنك/.test(txt(r.eyes.F)),/لم تُدفع بعد/.test(txt(r.eyes.F))];
S.txs=[sub('1',1000,{account_id:'a'})];perfClear();r=pdCalc('p');o.acc=[r.cash,r.liab,r.noAcc];
S.txs=[sub('1',1000,{account_id:'a',paid:400,pct_paid:40})];perfClear();r=pdCalc('p');o.part=[r.cash,r.liab];
S.txs=[sub('1',50000,{boq_general:1,lines:[{boq_id:'b1',qty:1,qty_prev:0,price:50000}]})];perfClear();r=pdCalc('p');let E=peItems(proj('p'));o.gen=[/تجاوز تكلفته/.test(txt(r.eyes.E)),E.items.map(x=>x.b.id+x.sev+/لا تعني خسارة/.test(x.why))];
S.txs=[sub('1',50000,{lines:[{boq_id:'b1',qty:1,qty_prev:0,price:50000}]})];perfClear();r=pdCalc('p');E=peItems(proj('p'));o.real=[/تجاوز تكلفته/.test(txt(r.eyes.E)),E.items.map(x=>x.b.id+x.sev)];
S.txs=[sub('1',50000,{lines:[{name:'x',qty:1,qty_prev:0,price:50000}]}),{id:'g',type:'progress',status:'approved',date:'2026-12-01',project_id:'p',lines:[{boq_id:'b2',qty:1}]}];perfClear();r=pdCalc('p');o.small=[r.prog,r.EAC];
S.txs=[{id:'v',type:'revenue',kind:'مستخلص جاري',status:'approved',date:'2026-12-01',project_id:'p',amount:300000,account_id:'a'},sub('1',1000)];perfClear();r=pdCalc('p');o.rev=[r.due,r.noCert];
S.projects=[{id:'p',name:'م',boq:[]}];S.txs=[sub('1',1000)];perfClear();o.sug=Object.keys(pbSuggest(S.projects[0]));
S.cfg.guard={ind:50,gift:50};o.lim=pdHtml('p').includes('الحد الذي حددته');/* صفحة المشاريع */
S.cfg.guard=null;S.projects=[{id:'p',name:'مشروع أول....',value:1000000,start:'2026-06-01',months:12,expected_cost:750000,exp_manual:true,client:'ج',boq:[{id:'b1',name:'ب',qty:100,price:10000}]},{id:'q',name:'ثانٍ',value:500000,boq:[]},{id:'z',name:'ثالث',value:500000,boq:[]},{id:'m',name:'مخزن الشركة',boq:[]}];
S.txs=[sub('1',400000.75,{account_id:'a'}),{id:'g',type:'progress',status:'approved',date:'2026-12-01',project_id:'p',boq_id:'b1',qty:5}];perfClear();S.vp=null;S.pjTable=false;go('projects');const g=document.querySelector('.pjg'),c=g.children[0];r=pdCalc('p');
o.page={n:g.children.length,cols:getComputedStyle(g).gridTemplateColumns.split(' ').length,name:c.querySelector('.nm').innerText,cost:c.querySelector('.big b').innerText,font:parseFloat(getComputedStyle(c.querySelector('.big .l')).fontSize),store:document.getElementById('main').innerText.includes('حساب خامات وليس مشروعًا'),st:pdState(r).k,delay:/تأخير تقديري/.test(txt(r.eyes.E)),fc:r.profitFc,sum:document.querySelector('.pjs').innerText,ck:c.querySelectorAll('[data-pjck]').length};
S.txs.push({id:'lb',type:'expense',status:'approved',date:'2026-12-02',project_id:'p',category:'أجور عمالة',desc:'عمالة كهرباء',amount:100000,account_id:'a'},{id:'rv',type:'revenue',kind:'مستخلص جاري',status:'approved',date:'2026-12-01',project_id:'p',amount:300000,account_id:'a'});perfClear();go('projects');{const x=document.querySelector('.pjg').children[0];o.lab=[x.querySelector('.mxl').innerText.replace(/\s+/g,' '),x.querySelector('.nt').innerText,pdCalc('p').cost]}
S.role='engineer';go('projects');o.eng=/مستخلصات|المحصَّل|المدفوع/.test(document.getElementById('main').innerText);S.role='admin';
return o});
T('مدفوع بلا خزينة ليس التزامًا، وعليه تنبيه مستقل',R.noacc.join()==='1000,0,1000,true,false',R.noacc);T('مدفوع من خزينة',R.acc.join()==='1000,0,0',R.acc);T('المتبقي فقط التزام',R.part.join()==='400,600',R.part);
T('الربط المبدئي لا يظهر خسارة بند',R.gen[0]===false&&R.gen[1].join()==='b11true',R.gen);T('التجاوز الحقيقي يظهر',R.real[0]===true&&R.real[1].join()==='b13',R.real);
T('لا توقع من إنجاز ضئيل',R.small[0]<10&&(R.small[1]==null||R.small[1]<2000000),R.small);T('لا مستحق سالب',R.rev[0]===0&&R.rev[1]===300000,R.rev);T('لا اقتراح لمدة مضللة',R.sug.join()==='start',R.sug);T('الحدود موحدة مع حماية المال',R.lim===false,R.lim);
const G=R.page;T('ثلاثة في الصف، والمخزن ليس بطاقة مشروع',G.n===3&&G.cols===3&&G.store,G);T('الاسم والتكلفة بخط واضح بلا كسور',G.name==='مشروع أول'&&G.cost==='400,001'&&G.font>=16,G);
T('كميات ناقصة ليست تأخيرًا ولا توقع ربح',G.st==='w'&&!G.delay&&G.fc===null,G);T('اختيار البطاقات للحذف/الدمج باقٍ',G.ck===1,G);T('العمالة تظهر عمالة، والتحصيل بلا مستخلص يُنبَّه عليه',/عمالة 20%/.test(R.lab[0])&&/مصروفات 0%/.test(R.lab[0])&&/300,000 بلا مستخلص/.test(R.lab[1])&&R.lab[2]===500000.75,R.lab);
T('المهندس لا يرى أرقام التحصيل',R.eng===false,R.eng);
await b.close();console.log('نجح '+ok+' فشل '+bad);process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
