const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage();let P=0,F=0;const T=(n,c,x)=>{c?P++:(F++,console.log('FAIL',n,x||''))};
await pg.addInitScript(()=>{window.confirm=()=>false;window.prompt=()=>null}); // بيئة تمنع النوافذ
await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{window.__t=0;ACT.tstDel=function(){if(!confirm('حذف تجريبي؟'))return;var r=prompt('السبب:')||'';window.__t++;window.__r=r}});
await pg.evaluate(()=>{var b=document.createElement('button');b.dataset.a='tstDel';b.id='tb';b.textContent='x';b.style.cssText='position:fixed;top:60px;left:50%;z-index:9';document.body.appendChild(b)});
await pg.click('#tb');await pg.waitForTimeout(150);
T('تظهر نافذة التأكيد الداخلية',await pg.$('#dlgx_y')!==null);
await pg.click('#dlgx_y');await pg.waitForTimeout(150);
T('نافذة السبب الداخلية بعد الموافقة',await pg.$('#dlgx_i')!==null);
await pg.fill('#dlgx_i','تكرار');await pg.click('#dlgx_y');await pg.waitForTimeout(200);
const r=await pg.evaluate(()=>({t:window.__t,r:window.__r}));
T('نُفِّذ الحذف مرة واحدة بالسبب',r.t===1&&r.r==='تكرار',JSON.stringify(r));
await pg.click('#tb');await pg.waitForTimeout(100);await pg.click('#dlgx_n');await pg.waitForTimeout(100);
T('الإلغاء لا ينفّذ',(await pg.evaluate(()=>window.__t))===1);
console.log('نجح',P,'فشل',F);await b.close();process.exit(F?1:0)})();
