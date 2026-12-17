const { chromium } = require('playwright');
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('✗',n,JSON.stringify(x))}};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const pg=await(await b.newContext({viewport:{width:390,height:800}})).newPage();
await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/,r=>r.abort());await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await pg.waitForFunction(()=>window.S&&S.db);
const r=await pg.evaluate(async()=>{S.user='a@x.com';S.role='admin';window.confirm=()=>true;
 S.projects=[{id:'p1',name:'مشروع أ',boq:[{id:'b1',code:'1',name:'دهانات',unit:'م2',group:'ج'}]}];S.cfg.contractors=[{id:'c1',name:'محسن النقاش'}];S.accounts=[{id:'a1',name:'خزينة',kind:'cash',opening:100000}];
 var toasts=[];window.toast=function(m){toasts.push(m)};dbSet=async function(){return true};dbDel=async()=>true;
 /* حركة سابقة لنفس المقاول والبند بسعر 500 (آخر سعر) + حركة محمّلة بلا خزينة */
 S.txs=[{id:'old',type:'sub',quick:true,status:'approved',date:'2026-03-01',project_id:'p1',party_id:'c1',lines:[{boq_id:'b1',qty:1,qty_prev:0,price:500}],gross:500,prior_paid:0,net:500,paid:500,paid_set:true,pct_paid:100,account_id:'a1'},
  {id:'imp',type:'sub',quick:true,status:'approved',date:'2026-02-01',project_id:'p1',party_id:'c1',no:'',lines:[{boq_id:'b1',name:'',unit:'م2',qty:3,qty_prev:0,price:2878.48}],gross:8635.45,prior_paid:0,adv_recov:0,other_ded:0,prev_disb:0,tax_pct:0,tax_amt:0,ret_pct:0,ret_amt:0,pct_paid:100,net:8635.45,paid:8635.45,paid_set:true,imp_batch:'x'}];
 openForm('sub',S.txs[1]);var price=document.getElementById('q_price').value,total=document.getElementById('q_total').value,paidTxt=document.getElementById('s_paid').textContent;
 var res=await S.modalSave();var t=S.txs.filter(x=>x.id==='imp')[0];
 var out={price:price,total:total,paidTxt:paidTxt,res:res,gross:t.gross,net:t.net,paid:t.paid,acc:t.account_id||'',price2:t.lines[0].price,toasts:toasts.slice()};
 /* تغيير المبلغ في حركة بلا خزينة: يطلب الخزينة */
 toasts.length=0;openForm('sub',t);document.getElementById('q_qty').value='4';S.recalc();var res2=await S.modalSave();out.res2=res2;out.t2=toasts.slice();closeModal&&closeModal();
 /* حركة جديدة: يملأ آخر سعر تلقائيًا ويطلب الخزينة */
 toasts.length=0;fSubQuick();document.getElementById('t_proj').value='p1';document.getElementById('t_con').value='c1';S.recalc();document.getElementById('t_boq').value='b1';S.recalc();out.newPrice=document.getElementById('q_price').value;document.getElementById('q_qty').value='2';S.recalc();out.res3=await S.modalSave();out.t3=toasts.slice();
 return out});
T('السعر المحفوظ يظهر عند التعديل',r.price.replace(/,/g,'')==='2878.48',r);
T('الإجمالي المحفوظ يظهر',r.total.replace(/[^\d.]/g,'')==='8635.45',r.total);
T('الحفظ بلا تغيير لا يطلب خزينة',r.res!==false&&!r.toasts.some(m=>/الخزينة/.test(m)),r);
T('القيمة لم تتغير',r.gross===8635.45&&r.net===8635.45&&r.paid===8635.45&&r.acc===''&&r.price2===2878.48,r);
T('تغيير المبلغ يطلب خزينة',r.res2===false&&r.t2.some(m=>/الخزينة/.test(m)),r);
T('حركة جديدة تأخذ آخر سعر',r.newPrice.replace(/,/g,'')==='500',r.newPrice);
T('حركة جديدة تطلب خزينة',r.res3===false&&r.t3.some(m=>/الخزينة/.test(m)),r);
console.log(bad?'FAIL':'PASS',ok+'/'+(ok+bad));await b.close();process.exit(bad?1:0)})();
