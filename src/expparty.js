/* ===== عمود «الجهة» في المصروفات: من قبض المبلغ (مقاول، مورد، جهة إسناد، موظف) — لا نوع العمل ولا الوظيفة =====
   بيان العمل المكتوب مكان الاسم يظهر في «البيان»، والخانة تطلب الاسم. الكتابة اختيارية دائمًا. */
var XP_ROLE={con:'مقاول',sup:'مورد',wrk:'عمالة',stf:'موظفون',org:'جهة',stk:'مخزن الشركة'};
function xpMaps(){var k=(window.dataV||0)+'|'+(S.cfg.contractors||[]).length+'|'+(S.cfg.suppliers||[]).length;if(xpMaps.k===k&&xpMaps.c===S.cfg.contractors&&xpMaps.t&&Date.now()-xpMaps.t<1500)return xpMaps.m;var m={id:{},cn:{},sn:{},w:{}};(S.cfg.contractors||[]).forEach(function(c){m.id[c.id]={n:c.name,bad:cnmBadC(c)};if(!m.id[c.id].bad)m.cn[nrm(c.name)]=1});(S.cfg.suppliers||[]).forEach(function(n){m.sn[nrm(n)]=1});xpMaps.k=k;xpMaps.c=S.cfg.contractors;xpMaps.t=Date.now();return xpMaps.m=m}
function xpWork(s){var m=xpMaps().w;return m[s]===undefined?(m[s]=cnmIsWork(s)):m[s]}
/* {role, name, work}: work = بيان عمل كان مكتوبًا في خانة الاسم */
function expParty(t){var M=xpMaps(),o={role:'',name:'',work:''},put=function(role,s){s=String(s||'').trim();o.role=role;if(!s||s==='—')return;if(xpWork(s)&&!(M.cn[nrm(s)]))o.work=s;else o.name=s};
 switch(t.type){
 case'sub':case'adv':case'payment':if(t.type==='payment'&&t.kind==='supplier')put('sup',t.party);else if(t.kind==='worker'){o.role='wrk';o.name=t.party||''}else{var c=M.id[t.party_id];o.role='con';if(c){if(!c.bad)o.name=c.n;else if(c.n!==CNM_UNK)o.work=c.n}}break;
 case'purchase':put('sup',t.supplier);break;
 case'labor':var r=t.rows||[];o.role='wrk';o.name=r.slice(0,3).map(function(w){return w.name}).join('، ')+(r.length>3?'…':'');break;
 case'payroll':o.role='stf';o.name=(t.rows||[]).length+' موظف';break;
 case'stock':o.role='stk';break;
 case'expense':put('',t.supplier||t.led_who);var k=nrm(o.name);o.role=o.name&&M.cn[k]?'con':o.name&&M.sn[k]&&!/^(الضرايب|الضرائب|البنك)$/.test(boqNorm(o.name))?'sup':expKind(t)==='labor'?'wrk':expKind(t)==='stock'&&!o.name?'stk':'org'}
 return o}
partyOf=function(t){return expParty(t).name};
function xpNoCon(t){if(t.type!=='sub'&&t.type!=='payment'&&t.type!=='adv')return false;var p=expParty(t);return p.role==='con'&&!p.name}
function expPartyCan(t){return isFin()&&!t.payroll_id&&(t.type==='expense'||t.type==='purchase'||expParty(t).role==='con')}
function expPartyCell(t){var p=expParty(t),can=expPartyCan(t),rl=p.role==='org'?'':XP_ROLE[p.role]||'';
 if(p.role==='stk')return'<small class="mut">'+XP_ROLE.stk+'</small>';
 if(p.name)return'<div class="xp">'+(can?'<a class="xp-n" data-a="expParty" data-p="'+h(t.id)+'" title="تعديل اسم الجهة">'+h(p.name)+'</a>':'<b>'+h(p.name)+'</b>')+(rl?'<small class="mut">'+rl+'</small>':'')+'</div>';
 if(!can)return'<span class="mut">—</span>';
 return p.role==='con'?'<button class="btn sm xp-w noprint" data-a="expParty" data-p="'+h(t.id)+'">⚠ اكتب اسم المقاول</button>':'<button class="btn sm xp-a noprint" data-a="expParty" data-p="'+h(t.id)+'">＋ الجهة</button>'}
/* البيان: نص الحركة نفسه، ومعه بيان العمل الذي كان في خانة الاسم إن لم يكن مذكورًا */
(function(){var d=expDesc;expDesc=function(t){var s=t.type==='sub'?(String(t.desc||'').trim()||(t.lines||[]).map(function(l){return l.name}).filter(Boolean).slice(0,3).join('، ')||'مستخلص أعمال'):d(t),p=expParty(t),w=p.work;if(!p.name&&(t.type==='payment'||t.type==='adv')&&p.role==='con'&&w)s=(t.type==='adv'?'دفعة مقدمة لمقاول':'سداد مستحقات مقاول');return w&&boqNorm(s).indexOf(boqNorm(w))<0?(s==='—'?w:s+' — '+w):s}})();
/* تنبيه واحد أعلى الجدول: أعمال مقاولين بلا اسم */
function expPartyNote(){var f=expFlt(),n=0,a=0,o=Object.assign({},f,{np:''});expList(o).forEach(function(t){if(xpNoCon(t)){n++;a+=expAmt(t)}});if(!n&&!f.np)return'';
 return'<div class="hint w noprint" id="xp_note" style="margin-bottom:10px">'+(n?n+' حركة مقاولين بلا اسم مقاول (بقيمة '+fmt(a)+') ← لا يظهر حساب صاحبها ← اكتب الاسم من خانة «الجهة»، أو أعد تحميل الشيت إن كان الاسم مكتوبًا فيه.':'كل حركات المقاولين لها أسماء ✔')+' <button class="btn sm" data-a="xpOnly">'+(f.np?'عرض كل الحركات':'عرضها فقط')+'</button>'+(n&&isFin()?' <button class="btn sm" data-a="go" data-p="connames">مراجعتها مجمّعة</button>':'')+'</div>'}
ACT.xpOnly=function(){var f=expFlt();f.np=f.np?'':'1';render()};
/* الحركات المشابهة التي يجوز أن تأخذ الاسم نفسه: نفس بيان العمل للمقاول، ونفس البيان لغيره، في نفس المشروع وبلا اسم */
function xpSame(t){var p=expParty(t);return S.txs.filter(function(x){if(x.id===t.id||x.type!==t.type||x.project_id!==t.project_id||x.status==='cancelled')return false;var q=expParty(x);if(q.name||q.role!==p.role)return false;return p.role==='con'?x.party_id===t.party_id&&!!p.work:!!String(t.desc||'').trim()&&boqNorm(x.desc)===boqNorm(t.desc)})}
ACT.expParty=function(id){var t=S.txs.filter(function(x){return x.id===id})[0];if(!t||!expPartyCan(t))return;var p=expParty(t),con=p.role==='con',same=p.name?[]:xpSame(t);
 var sg=p.name?'':cnmWho(con?cnmTxText(t):[t.desc,(t.lines||[]).map(function(l){return l.item}).join(' ')],1);if(sg&&xpWork(sg))sg='';
 var L={};(S.cfg.contractors||[]).forEach(function(c){if(!cnmBadC(c))L[c.name]=1});if(!con)(S.cfg.suppliers||[]).concat((S.cfg.staff||[]).map(function(s){return s.name})).forEach(function(n){if(n&&!xpWork(n))L[n]=1});
 modal(con?'اسم المقاول':t.type==='purchase'?'اسم المورد':'اسم الجهة','<div class="hint">'+h(t.date)+' · '+fmt(expAmt(t))+' · '+h(expDesc(t))+'</div><div class="fg">'+
  fld(con?'المقاول الذي نفّذ وقبض (اكتب أو اختر)':'من قبض المبلغ: مورد، مقاول، جهة إسناد، موظف… (اكتب أو اختر)','<input id="xp_n" list="xp_l" value="'+h(p.name||sg)+'" placeholder="'+(con?'مثال: شركة … أو الاسم ثلاثيًا':'اختياري')+'"><datalist id="xp_l">'+Object.keys(L).map(function(n){return'<option value="'+h(n)+'">'}).join('')+'</datalist>','full')+'</div>'+
  (sg?'<div class="hint">الاسم مقترح من بيان الحركة — راجعه قبل الحفظ.</div>':'')+
  (same.length?'<label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="xp_all"> نفس الجهة في '+same.length+' حركة أخرى '+(con?'مكتوب فيها «'+h(p.work)+'»':'بنفس البيان')+' (بقيمة '+fmt(sum(same,expAmt))+')</label>':'')+
  '<div class="hint" style="margin-top:8px">المبلغ والتاريخ والتصنيف لا تتغير.</div>',
  {save:async function(){var n=String(v$('xp_n')||'').trim().replace(/\s+/g,' ');if(n===p.name){closeModal();return false}
   if(con&&!n){toast('اكتب اسم المقاول، أو أغلق النافذة لتركه بلا اسم');return false}
   if(n&&xpWork(n)&&!confirm('«'+n+'» يبدو بيان عمل لا اسم جهة. هل هو اسم صحيح فعلًا؟'))return false;
   var ck=$('xp_all'),T=[t].concat(ck&&ck.checked?same:[]),cb=T.filter(function(x){return typeof closedBlock==='function'&&closedBlock(x.date)}).length;T=T.filter(function(x){return!(typeof closedBlock==='function'&&closedBlock(x.date))});if(!T.length){toast('الفترة مقفلة — لا يمكن التعديل');return false}
   var bak=T.map(function(x){return Object.assign({},x)}),now=new Date().toISOString(),cf=false,made='',C0=S.cfg.contractors.slice(),back=function(){T.forEach(function(x,i){Object.keys(x).forEach(function(k){delete x[k]});Object.assign(x,bak[i])});S.cfg.contractors=C0};
   if(con){var hit=S.cfg.contractors.filter(function(c){return nrm(c.name)===nrm(n)})[0],cid=hit?hit.id:ledMatchCon(n);var cc=S.cfg.contractors.filter(function(c){return c.id===cid})[0];
    if(!cc||(cnmBadC(cc)&&nrm(cc.name)!==nrm(n))){cid=uid();cc={id:cid,name:n,trade:boqTrade((p.work||'')+' '+(t.desc||''))||'',phone:'',open:0,auto:'import'};S.cfg.contractors=S.cfg.contractors.concat([cc]);cf=true}
    if(cnmIsWork(cc.name)&&cc.nameOk!==cc.name){cc.nameOk=cc.name;cf=true}T.forEach(function(x){x.party_id=cid;x.updated=now})}
   else T.forEach(function(x){x.supplier=n;if(!n)delete x.led_who;x.updated=now;if(x.type==='purchase'&&n&&S.cfg.suppliers.indexOf(n)<0){S.cfg.suppliers.push(n);cf=true}});
   if(!await dbSetMany('txs',T)){back();return false}
   if(con&&!S.scope){var use={};S.txs.forEach(function(x){if(x.party_id)use[x.party_id]=1});S.projects.forEach(function(q){(q.conItems||[]).forEach(function(i){use[i.con]=1})});var old=bak[0].party_id,L0=S.cfg.contractors.length;S.cfg.contractors=S.cfg.contractors.filter(function(c){return!(c.id===old&&!use[c.id]&&cnmBadC(c)&&!num(c.open))});if(S.cfg.contractors.length<L0)cf=true}
   if(cf)await saveCfg();xpMaps.k='';if(typeof perfClear==='function')perfClear();closeModal();render();toast('حُفظت الجهة في '+T.length+' حركة'+(cb?' — '+cb+' في فترة مقفلة لم تتغير':''));return false}})};
