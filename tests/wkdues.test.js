const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+__dirname+'/../index.html');await p.waitForTimeout(800);
let ok=0,bad=0;const t=(n,c)=>{if(c){ok++}else{bad++;console.log('فشل:',n)}};
const r=await p.evaluate(()=>{S.projects=S.projects.length?S.projects:[{id:'p1',name:'العميد'}];var pid=S.projects[0].id;
S.txs.push({id:'w1',type:'labor',project_id:pid,date:'2026-12-17',to:'2026-12-17',status:'approved',total:1000,adv:100,net:900,rows:[{name:'أحمد',days:5,total:1000,adv:100,net:900}]});
perfClear();S.pc.rep='wkdues';S.pc.week='2026-12-17';S.pc.project='';var r=pcRun();var h=VIEWS.prcenter();return{rows:r.rows,cols:r.cols.length,note:r.note,inList:PC_ORDER.indexOf('wkdues')>=0,html:h.indexOf('أجور عمال')>=0}});
t('صف الأجور',r.rows.length===1&&r.rows[0][3]===900);t('6 أعمدة',r.cols===6);t('الملاحظة بالإجمالي',/الإجمالي المستحق 900/.test(r.note));t('في القائمة',r.inList);t('يُعرض',r.html);t('بلا أخطاء',errs.length===0);
console.log('نجح',ok,'فشل',bad);await b.close()})()
