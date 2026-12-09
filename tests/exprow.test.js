const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();let bad=0;
pg.on('pageerror',e=>{bad++;console.log('ERR',e.message)});pg.on('dialog',d=>d.accept());
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';S.accounts=[{id:'ac',name:'خزينة',type:'cash',open:0}];window.toast=m=>console.log('T:',m);S.projects=[{id:'p',name:'م',value:1,boq:[]}];S.txs=[];go('expenses');openForm('expense',null,'indirect')});
await pg.fill('#t_amt','50');await pg.selectOption('#f_acc','ac').catch(()=>{});await pg.fill('#t_boqtxt','دهانات');await pg.click('#modal .btn.p');await pg.waitForTimeout(400);
const r=await pg.evaluate(()=>({t:S.txs[0]&&S.txs[0].boq_text,btn:!!document.querySelector('[data-a=txDel]')}));console.log(r);
console.log(await pg.evaluate(()=>[S.txs[0].id,S.txs[0].date,S.cfg.closedTo]));await pg.click('button[data-a=txDel]');await pg.waitForTimeout(1500);console.log("left",await pg.evaluate(()=>S.txs.length),bad);await b.close()})();
