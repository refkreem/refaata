/* ===== أداء: تخزين مؤقت لحسابات تُعاد كثيرًا في كل رسم (TX / projTotals / retRelMap / accStats) ===== */
/* يُمسح عند كل رسم وكل حفظ/حذف وتحميل، فلا تظهر أرقام قديمة؛ ويحمي من تكرار O(مشاريع × حركات) */
(function(){var C={},DV=0,M={};function clr(){C={};window.perfV=(window.perfV||0)+1}
 /* ذاكرة ثقيلة تعيش بين الرسمات وتُمسح فقط عند تغيّر البيانات (حفظ/حذف/تحميل/perfClear) — لا عند كل رسم */
 function dclr(){DV++;M={};clr()}window.perfClear=dclr;window.perfV=0;
 function memo(n,keyf){var f=window[n]||(function(){try{return eval(n)}catch(e){}})();if(typeof f!=='function')return;var w=function(){var k=n+'|'+(keyf?keyf.apply(this,arguments):'')+'|'+(S.txs?S.txs.length:0)+'|'+(S.projects?S.projects.length:0)+'|'+(S.accounts?S.accounts.length:0);if(M.s!==S.txs||M.p!==S.projects){M={s:S.txs,p:S.projects}}if(Object.prototype.hasOwnProperty.call(M,k))return M[k];return M[k]=f.apply(this,arguments)};try{eval(n+'=w')}catch(e){}}
 ['acAll','smTradeProfile','smTradeShare','hlAll','ngSlots'].forEach(function(n){memo(n)});memo('costAtoms',function(f){return JSON.stringify(f||{})});
 memo('itemUse',function(p,b,e){return p+'|'+b+'|'+(e||'')});
 /* تطبيع النص نقي ويُستدعى آلاف المرات: نخزّن النتائج (حد أقصى 20 ألف) */
 if(typeof boqNorm==='function'){var _bn=boqNorm,BN={},bnc=0;boqNorm=function(t){var k=t==null?'':String(t);var r=BN[k];if(r!==undefined)return r;if(bnc>20000){BN={};bnc=0}bnc++;return BN[k]=_bn(k)}}

 var _TX=TX;TX=function(){var k=S.txs;if(C.tx&&C.txs===k&&C.txn===k.length)return C.tx;C.txs=k;C.txn=k.length;return C.tx=_TX()};
 if(typeof retRelMap==='function'){var _R=retRelMap;retRelMap=function(){if(C.rm&&C.rmt===S.txs&&C.rmn===S.txs.length)return C.rm;C.rmt=S.txs;C.rmn=S.txs.length;return C.rm=_R()}}
 var _PT=projTotals;projTotals=function(pid){var c=C.pt||(C.pt={});if(!c[pid]||C.ptn!==S.txs.length||C.pts!==S.txs){if(C.pts!==S.txs||C.ptn!==S.txs.length){C.pt=c={};C.pts=S.txs;C.ptn=S.txs.length}c[pid]=_PT(pid)}return Object.assign({},c[pid])};
 if(typeof accStats==='function'){var _AS=accStats;accStats=function(a){var c=C.as||(C.as={}),k=a&&a.id,n=S.txs.length;if(C.asn!==n||C.ass!==S.txs){C.as=c={};C.asn=n;C.ass=S.txs}if(k&&c[k]&&c[k].o===num(a.opening))return Object.assign({},c[k].v);var v=_AS(a);if(k)c[k]={o:num(a.opening),v:v};return v}}
 ['dbSet','dbSetMany','dbDel','dbDelMany','saveCfg','loadAll'].forEach(function(n){var f=window[n]||eval(n);if(typeof f!=='function')return;var w=async function(){dclr();try{return await f.apply(this,arguments)}finally{dclr()}};try{eval(n+'=w')}catch(e){}});
 var _render=render;render=function(){clr();return _render.apply(this,arguments)};
})();
/* تنسيق الأرقام: مُنسِّق واحد مُعاد استخدامه (toLocaleString في كل خلية بطيء جدًا في الجداول الكبيرة) */
(function(){var NF=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});fmt=function(n){return NF.format(r2(num(n)))}})();
/* الجداول الكبيرة: أول 300 صف فقط مع زر «عرض الكل»؛ والطباعة تعرض الكل */
(function(){var _go=go;go=function(v){if(v!==S.view)S.tblAll=false;return _go.apply(this,arguments)};
 var _r=render;render=function(){S.tblCapped=false;return _r.apply(this,arguments)};
 ACT.tblMore=function(){S.tblAll=true;var y=window.scrollY;render();window.scrollTo(0,y)};
 var was=false;window.addEventListener('beforeprint',function(){if(S.tblCapped&&!S.tblAll){was=true;S.tblAll=true;render()}});window.addEventListener('afterprint',function(){if(was){was=false;S.tblAll=false;render()}})})();

/* certAdvOut: فهرسة واحدة لكل رسم بدل المرور على كل الحركات لكل (مشروع × مقاول) */
(function(){if(typeof certAdvOut!=='function')return;var ix=null,n=-1,sr=null,_CA=certAdvOut;
 certAdvOut=function(pid,con,excl){if(!ix||n!==S.txs.length||sr!==S.txs||(window.__pcv!==perfV)){ix={adv:{},rec:{},byid:{}};n=S.txs.length;sr=S.txs;window.__pcv=perfV;TX().forEach(function(t){ix.byid[t.id]=t;if(t.type==='adv'&&t.kind==='contractor'){var o=ix.adv[t.party_id]||(ix.adv[t.party_id]={}),k=t.project_id||'';o[k]=(o[k]||0)+num(t.amount)}else if(t.type==='sub'){var k2=t.party_id+'|'+(t.project_id||'');ix.rec[k2]=(ix.rec[k2]||0)+num(t.adv_recov)}})}
  var o=ix.adv[con]||{},a=(o['']||0)+(pid?(o[pid]||0):0),r=ix.rec[con+'|'+(pid||'')]||0,x=excl?ix.byid[excl]:null;
  if(x){if(x.type==='adv'&&x.kind==='contractor'&&x.party_id===con&&(!x.project_id||x.project_id===pid))a-=num(x.amount);if(x.type==='sub'&&x.party_id===con&&x.project_id===pid)r-=num(x.adv_recov)}
  return r2(a-r)}})();
