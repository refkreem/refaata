const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:1300,height:900}})).newPage();let bad=0;pg.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+process.cwd()+'/index.html');await pg.waitForFunction(()=>window.S&&S.db);
await pg.evaluate(()=>{S.user='a@x.com';S.role='admin';window.toast=m=>console.log('T',m);S.imp={};try{ACT.impAI()}catch(e){}aiAskKey(null)});
await pg.waitForTimeout(200);console.log('modal',await pg.evaluate(()=>!!document.querySelector('#ai_key2')));
await pg.fill('#ai_key2','sk-ant-test123');await pg.click('#modal .btn.p');await pg.waitForTimeout(300);console.log('saved',await pg.evaluate(()=>aiOn()),bad);await b.close()})();
