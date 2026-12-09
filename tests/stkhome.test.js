const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();let bad=0;pg.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
console.log(await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';S.accounts=[];S.projects=[{id:'p',name:'م',value:1,boq:[]}];S.txs=[{id:'s1',type:'stock',kind:'open',date:'2026-01-01',item:'أ',qty:3,price:2,status:'approved'}];go('home');return !!document.querySelector('#hq_i')}),bad);await b.close()})();
