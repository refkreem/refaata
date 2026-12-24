// استرجاع المشاريع والمقايسات فقط من نسخة احتياطية
const { chromium } = require('playwright');const fs=require('fs');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✘',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});for(const w of [1280,390]){const pg=await(await b.newContext({viewport:{width:w,height:900},acceptDownloads:true})).newPage();
pg.on('pageerror',e=>{bad++;console.log('✘ PAGEERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);const ev=(f,a)=>pg.evaluate(f,a);
const I=(id,n,q)=>({id,code:'1',name:n,unit:'م2',qty:q,price:10});
const bk={at:'2026-12-20T10:00:00Z',accounts:[{id:'A',name:'قديمة',opening:9}],txs:[{id:'T1',type:'expense',project_id:'p1',amount:5}],cfg:{closedTo:'2020-01-01',contractors:[{id:'c9',name:'مقاول البنود',open:700}],customers:[{id:'u1',name:'الجامعة'}],suppliers:['قديم']},
 projects:[{id:'p1',name:'محذوف',value:500,client:'الجامعة',customer_id:'u1',code:'26-001',boq:[I('b1','دهانات',10),I('b2','بلاط',5)],conItems:[{id:'i1',con:'c9'}]},{id:'p2',name:'موجود',value:900,months:6,boq:[I('b3','عزل',1),I('b4','طوب',2)]},{id:'pX',name:'أعيد إنشاؤه',value:70,boq:[I('b5','سباكة',3)]},{id:'p4',name:'مكتمل',value:1,boq:[]}]};
fs.writeFileSync('/tmp/_bk.json',JSON.stringify(bk));
await ev(()=>{S.user='a@x.com';S.role='admin';window._w=[];window.saveCfg=async()=>true;const o=dbSetMany;window.dbSetMany=async(c,L)=>{_w.push(c+L.length);return true};S.accounts=[{id:'k',name:'خزينة',kind:'cash',opening:0}];S.cfg.contractors=[];S.cfg.customers=[];S.txs=[{id:'n1',type:'expense',status:'approved',project_id:'p2',date:'2026-12-01',amount:3,category:'عام'}];
 S.projects=[{id:'p2',name:'موجود',value:1000,months:0,code:'26-001',boq:[{id:'b3',code:'1',name:'عزل',unit:'م2',qty:1,price:99}]},{id:'pN',name:'أعيد إنشاؤه',value:0,boq:[]},{id:'p4',name:'مكتمل',value:1,boq:[]}];perfClear();go('projects')});
await pg.click('[data-a=prPick]');await pg.setInputFiles('#pr_file','/tmp/_bk.json');await pg.waitForSelector('.pr_ck');
const u=await ev(()=>({c:[...document.querySelectorAll('.pr_ck')].map(x=>[x.checked,x.disabled]),t:document.getElementById('modal').innerText}));
T('المحذوف والفارغ محددان، والناقص اختياري',JSON.stringify(u.c)==='[[true,false],[false,false],[true,false],[false,true]]',u);T('التنبيه بلا حركات',/لن تُسترجع أي حركة/.test(u.t));
await pg.check('.pr_ck[data-i="1"]');await pg.click('#msaveBtn');await pg.waitForTimeout(200);
const r=await ev(()=>({p:S.projects.map(p=>[p.id,p.value,p.months||0,p.boq.map(b=>b.id+':'+b.price).join()]),t:S.txs.map(t=>t.id),a:S.accounts.map(a=>a.id),con:S.cfg.contractors.map(c=>c.name+c.open),cu:S.cfg.customers.length,cl:S.cfg.closedTo||'',su:S.cfg.suppliers.includes('قديم'),w:_w,codes:S.projects.map(p=>p.code)}));
T('المشروع عاد بمقايسته',JSON.stringify(r.p.find(x=>x[0]==='p1'))==='["p1",500,0,"b1:10,b2:10"]',r.p);
T('الموجود اكتمل بلا استبدال',JSON.stringify(r.p.find(x=>x[0]==='p2'))==='["p2",1000,6,"b3:99,b4:10"]',r.p);
T('المعاد إنشاؤه بنفس الاسم لا يتكرر',r.p.length===4&&JSON.stringify(r.p.find(x=>x[0]==='pN'))==='["pN",70,0,"b5:10"]',r.p);
T('لا حركات ولا خزائن ولا إعدادات',r.t.join()==='n1'&&r.a.join()==='k'&&!r.cl&&!r.su&&r.w.join()==='projects3',r);
T('اسم المقاول والعميل بلا رصيد',r.con.join()==='مقاول البنود0'&&r.cu===1,r);T('أرقام المشاريع لا تتكرر',new Set(r.codes.filter(Boolean)).size===r.codes.filter(Boolean).length,r.codes);
await pg.click('[data-a=prPick]');await pg.setInputFiles('#pr_file','/tmp/_bk.json');await pg.waitForSelector('.pr_ck');T('التكرار لا يضيف شيئًا',await ev(()=>[...document.querySelectorAll('.pr_ck')].every(x=>x.disabled)));await ev(()=>closeModal());
T('ملف حركات فقط مرفوض',await ev(()=>/حركات/.test(prRead('{"kind":"projclear","txs":[]}').e)&&!!prRead('x').e));
await ev(()=>{window.dbDel=async()=>true});const [d]=await Promise.all([pg.waitForEvent('download'),ev(()=>ACT.projDel('p1'))]);const f=JSON.parse(fs.readFileSync(await d.path(),'utf8'));T('الحذف ينزّل نسخة قابلة للاسترجاع',f.projects[0].boq.length===2&&!f.txs&&await ev(x=>prPlan(x).filter(o=>o.k==='new').length===1,f));
await ev(()=>{S.view='projects';S.vp=null;render()});T('لا تمرير '+w,await ev(()=>document.documentElement.scrollWidth<=innerWidth));
}console.log('نجح '+ok+' / فشل '+bad);await b.close();process.exit(bad?1:0)})();
