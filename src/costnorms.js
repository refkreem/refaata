/* ===== المقاول الذكي (2): أسعار التكلفة التي تدفعها أنت فعلًا + مكوّنات كل بند + سقف لا يتعداه البند ===== */
/* المبدأ: تنبيه وتوجيه فقط، لا منع ولا قرار إجباري. كل حد هنا قابل للتعديل أو الحذف من الشاشة.
   «من مصروفاتك» = محسوب من كشوف المقاولين المحمّلة (1-6-2025 حتى 9-12-2026)، ومكتوب بجانبه عدد السطور ومصدرها.
   «مقترح» = افتراض للمراجعة (وحدة أو معدل استهلاك) لم يظهر في مصروفاتك، صحّحه من الشاشة. */
var CN_TOL=15; /* % سماح قبل التنبيه */
/* k: كلمات لازمة (كل كلمة يجب أن تظهر، والبدائل بـ |)، x: كلمات تستبعد المطابقة */
var CN_SEED=[
 {id:'lab_paint',n:'مصنعية دهانات حوائط وأسقف',k:'دهان حوا|حاو|اسقف|سقف',x:'باب|ابواب|منشر|شباك',u:'م2',lo:30,hi:30,src:'13 سطرًا — محسن النقاش، مبنى 1و2'},
 {id:'lab_paintd',n:'مصنعية دهانات أبواب ومناشر وشبابيك',k:'دهان باب|ابواب|منشر|شباك',x:'',u:'م2',lo:40,hi:40,src:'12 سطرًا — محسن النقاش وابو شهد، مبنى 1و2',uest:1},
 {id:'lab_plst',n:'مصنعية بياض (محارة)',k:'بياض|محاره|بيض',x:'مرمات|اسمنت|دفعه من حساب',u:'م2',lo:50,hi:95,src:'16 سطرًا — ابو شهد، مبنى 1و2 والدور الخامس'},
 {id:'lab_brick',n:'مصنعية مباني طوب',k:'مباني|مبانى',x:'فواصل|فواصيل|تكسير',u:'م2',lo:35,hi:55,src:'18 سطرًا — جمال البناء، مبنى 1و2'},
 {id:'lab_cer',n:'مصنعية تركيب سيراميك',k:'تركيب سيراميك|سيرامك',x:'تشوين|مرمات',u:'م2',lo:100,hi:100,src:'40 سطرًا — خلف وجمال، مبنى 1و2'},
 {id:'lab_gran',n:'مصنعية تركيب جرانيت',k:'تركيب جرانيت|جرنيت',x:'توريد|مرمات|قرص',u:'م2',lo:120,hi:150,src:'9 أسطر — 3 مشاريع'},
 {id:'sup_gran',n:'توريد جرانيت (خامة)',k:'توريد جرانيت',x:'تركيب|زويا|زوايا',u:'م2',lo:1100,hi:1500,src:'سطران — مبنى العميد',low:1},
 {id:'lab_marb',n:'جلي وتشطيب رخام شامل الخامات',k:'جلي',x:'نافوره',u:'م2',lo:250,hi:350,src:'14 سطرًا — سعداوي، مدرج الدور الرابع'},
 {id:'lab_insl',n:'مصنعية عزل',k:'عزل',x:'صاج|توريد',u:'م2',lo:35,hi:35,src:'11 سطرًا — عبدالعزيز رياض، مبنى 1و2'},
 {id:'lab_ceil',n:'مصنعية سقف معلق',k:'سقف معلق',x:'توريد',u:'م2',lo:80,hi:100,src:'8 أسطر — الدور الخامس'},
 {id:'si_ceil',n:'توريد وتركيب سقف معلق ألواح جبسية',k:'سقف معلق توريد',x:'',u:'م2',lo:350,hi:350,src:'سطر واحد — مدرج الدور الرابع',low:1},
 {id:'lab_demo',n:'تكسير أرضيات وتكسيات ونقل مخلفات',k:'تكسير',x:'سمك|سقف|تخريم|انترلوك|بردوره',u:'م2',lo:100,hi:150,src:'22 سطرًا — 4 مشاريع'},
 {id:'lab_demow',n:'تكسير حوائط 20 سم ونقل مخلفات',k:'تكسير حوا|حاو سمك',x:'',u:'م2',lo:200,hi:200,src:'3 أسطر — طوارئ المنيرة',low:1},
 {id:'trn_debr',n:'نقلة مخلفات كبيرة',k:'نقله مخلفات|نقل مخلفات',x:'تكسير',u:'نقلة',lo:550,hi:900,src:'53 سطرًا — علي الضبع، 5 مشاريع'},
 {id:'si_steel',n:'توريد وتركيب حديد',k:'حديد',x:'باب|ابواب|زهر|مواسير|صاج|كالون|مسلح|نقل',u:'كجم',lo:47,hi:60,src:'16 سطرًا — ابراهيم الحداد'},
 {id:'si_intl',n:'توريد وتركيب انترلوك',k:'انترلوك',x:'قديم',u:'م2',lo:250,hi:410,src:'8 أسطر — صالح، مشروعان'},
 {id:'si_curb',n:'توريد وتركيب بردورة',k:'بردوره',x:'قديم',u:'م.ط',lo:140,hi:300,src:'6 أسطر — صالح، مبنى العميد',uest:1},
 {id:'lab_acsv',n:'صيانة جهاز تكييف',k:'صيانه تكييف',x:'فك',u:'جهاز',lo:150,hi:150,src:'6 أسطر — يوسف، مبنى العميد'},
 {id:'lab_acmv',n:'فك وإعادة تركيب وصيانة تكييف',k:'فك تكييف',x:'مواسير',u:'جهاز',lo:2000,hi:2000,src:'6 أسطر — يوسف، مبنى العميد'},
 {id:'si_accu',n:'توريد وتركيب مواسير نحاس تكييف',k:'مواسير نحاس',x:'',u:'م.ط',lo:700,hi:700,src:'6 أسطر — مبنى العميد',uest:1},
 {id:'si_accb',n:'توريد وتركيب كابل نحاس تكييف',k:'كابل نحاس',x:'',u:'م.ط',lo:85,hi:85,src:'6 أسطر — مبنى العميد'},
 {id:'si_duct',n:'توريد وتركيب صاج تكييف بعزل',k:'صاج تكييف',x:'',u:'م2',lo:2000,hi:2000,src:'7 أسطر — الدور الخامس',uest:1},
 {id:'si_door',n:'توريد وتركيب باب خشب شامل الإكسسوار',k:'توريد ابواب|باب اكسسو',x:'حديد|حلق',u:'باب',lo:8000,hi:8000,src:'6 أسطر — سكر النجار، طوارئ المنيرة'},
 {id:'sup_frame',n:'توريد حلق معدني',k:'حلق معدني',x:'',u:'حلق',lo:4000,hi:4000,src:'4 أسطر — الدور الخامس (42 حلقًا بـ 168,000)'},
 {id:'si_win',n:'توريد وتركيب شباك خشب/شيش وزجاج',k:'شباك|شبابيك توريد',x:'جامبو|سلك|صغير|حمامات|الطرفه|حلق',u:'شباك',lo:2500,hi:3000,src:'7 أسطر — مبروك النجار',uest:1},
 {id:'si_alu',n:'شبابيك ألوميتال جامبو دبل زجاج',k:'جامبو',x:'',u:'م2',lo:5000,hi:5000,src:'3 أسطر — الدور الخامس',uest:1},
 {id:'si_glass',n:'توريد وتركيب زجاج 3 مم',k:'زجاج 3مم|سمك 3',x:'',u:'م2',lo:200,hi:350,src:'4 أسطر — مبنى 1و2'},
 {id:'m_cem',n:'أسمنت رمادي',k:'اسمنت',x:'ابيض|تشوين',u:'طن',lo:4250,hi:4500,src:'45 سطرًا — 5 مشاريع'},
 {id:'m_cemw',n:'أسمنت أبيض',k:'اسمنت ابيض',x:'',u:'شيكارة',lo:250,hi:350,src:'7 أسطر — مشروعان'},
 {id:'m_sand',n:'رمل',k:'رمل',x:'تشوين|نقله|م3 ',u:'م3',lo:200,hi:300,src:'19 سطرًا — 4 مشاريع'},
 {id:'m_sandt',n:'رمل (نقلة 10–12 م3)',k:'رمل 12م3|10م3',x:'',u:'نقلة',lo:2000,hi:2350,src:'18 سطرًا — علي الضبع، مبنى 1و2'},
 {id:'m_gyp',n:'جبس',k:'جبس',x:'سقف|نقل|جبسيه',u:'شيكارة',lo:50,hi:120,src:'12 سطرًا — 4 مشاريع (السعر يختلف بوزن الشيكارة)',low:1},
 {id:'m_brick',n:'طوب طفلي 24×11',k:'طوب 24',x:'مباني',u:'ألف',lo:3700,hi:5700,src:'6 أسطر — 3 مشاريع'},
 {id:'m_agg',n:'سن',k:'^سن$|^سن_|_سن$|_سن_',x:'',u:'نقلة',lo:500,hi:600,src:'4 أسطر — 3 مشاريع'}
];
/* مكوّنات البند: c=اسم المكوّن، r=رقم السعر المرجعي في القاموس، per=الكمية لكل وحدة من البند (مقترحة للمراجعة)، k=كلمات تعرف المكوّن في سطور المصروف */
var CN_RECIPE=[
 {id:'plaster',n:'بياض (محارة)',k:'بياض|محاره',u:'م2',parts:[{c:'رمل',r:'m_sand',per:0.025,k:'رمل'},{c:'أسمنت',r:'m_cem',per:0.009,k:'اسمنت'},{c:'مصنعية مبيض (شاملة المساعد)',r:'lab_plst',per:1,k:'بياض|محاره|مبيض|بيض'},{c:'عامل مساعد / يوميات',r:'',per:0,k:'مساعد|يوميه|يوميات|عامل'}]},
 {id:'brick',n:'مباني طوب',k:'مباني|مبانى|طوب',u:'م2',parts:[{c:'طوب',r:'m_brick',per:0.065,k:'طوب'},{c:'رمل',r:'m_sand',per:0.02,k:'رمل'},{c:'أسمنت',r:'m_cem',per:0.007,k:'اسمنت'},{c:'مصنعية بنّاء',r:'lab_brick',per:1,k:'مباني|مبانى|بناء'}]},
 {id:'ceramic',n:'سيراميك / بورسلين',k:'سيراميك|سيرامك|بورسلين',u:'م2',parts:[{c:'سيراميك (خامة)',r:'',per:1.05,k:'سيراميك|سيرامك|بورسلين'},{c:'أسمنت',r:'m_cem',per:0.01,k:'اسمنت'},{c:'رمل',r:'m_sand',per:0.03,k:'رمل'},{c:'مصنعية تركيب',r:'lab_cer',per:1,k:'تركيب'}]},
 {id:'granite',n:'جرانيت أرضيات',k:'جرانيت|جرنيت|رخام',u:'م2',parts:[{c:'جرانيت (خامة)',r:'sup_gran',per:1.05,k:'جرانيت|جرنيت|رخام'},{c:'أسمنت',r:'m_cem',per:0.01,k:'اسمنت'},{c:'رمل',r:'m_sand',per:0.03,k:'رمل'},{c:'مصنعية تركيب',r:'lab_gran',per:1,k:'تركيب'}]},
 {id:'paint',n:'دهانات حوائط وأسقف',k:'دهان|بلاستيك|نقاش',u:'م2',parts:[{c:'خامات دهان (معجون/بلاستيك/سيلر)',r:'',per:1,k:'معجون|بلاستيك|سيلر|دهان|بويه'},{c:'مصنعية نقاش',r:'lab_paint',per:1,k:'دهان|نقاش'}]},
 {id:'concrete',n:'خرسانة عادية',k:'خرسانه عاديه',u:'م3',parts:[{c:'أسمنت',r:'m_cem',per:0.25,k:'اسمنت'},{c:'رمل',r:'m_sand',per:0.4,k:'رمل'},{c:'سن / زلط',r:'',per:0.8,k:'سن|زلط'},{c:'مصنعية صب',r:'',per:1,k:'صب|خرسان'}]},
 {id:'ceiling',n:'سقف معلق',k:'سقف معلق|جبس بورد',u:'م2',parts:[{c:'ألواح وقطاعات',r:'',per:1,k:'لوح|الواح|قطاع|بلاطه|جبس'},{c:'مصنعية تركيب',r:'lab_ceil',per:1,k:'تركيب|سقف'}]}
];
/* السعر الابتدائي (مقترح أو ببيانات قليلة) مرجع للمقارنة فقط: لا ينبّه ولا يحدد سقفًا حتى تعتمده أنت (زر «اعتمد») أو تعدّله */
function cnRefs(){var o=S.cfg.cnRef||{},del=S.cfg.cnDel||{},ok=S.cfg.cnOk||{},L=CN_SEED.filter(function(r){return!del[r.id]}).map(function(r){var u=o[r.id],x=u?Object.assign({},r,u,{own:1}):Object.assign({},r);x.pend=!!((r.uest||r.low)&&!u&&!ok[r.id]);return x});
 (S.cfg.cnAdd||[]).forEach(function(r){L.push(Object.assign({},r,{own:1,add:1}))});return L}
function cnRef(id){return cnRefs().filter(function(r){return r.id===id})[0]||null}
function cnRefOk(id){var r=cnRef(id);return r&&!r.pend?r:null}
function cnHit(r,nm){var ks=String(r.k||'').trim();if(!ks)return false;var ok=ks.split(' ').filter(Boolean).every(function(g){return new RegExp(boqNorm(g).replace(/_/g,' ')).test(nm)});
 if(!ok)return false;var x=String(r.x||'').trim();return!(x&&new RegExp(boqNorm(x)).test(nm))}
/* أطول كلمات بحث تفوز (الأخص قبل الأعم). «_» داخل الكلمة = مسافة */
function cnMatch(text,withPend){var nm=boqNorm(text),best=null,bl=0;cnRefs().forEach(function(r){if(r.pend&&!withPend)return;if(cnHit(r,nm)){var l=String(r.k).length;if(l>bl){bl=l;best=r}}});return best}
function cnRecipeOf(name){var nm=boqNorm(name);return CN_RECIPE.filter(function(r){return new RegExp(boqNorm(r.k)).test(nm)})[0]||null}
function cnPerOk(rc){var o=(S.cfg.cnPer||{})[rc.id];return!!((S.cfg.cnPerOk||{})[rc.id]||(o&&Object.keys(o).length))}
function cnPer(rc,i){var o=((S.cfg.cnPer||{})[rc.id]||{})[i];return o!=null&&o!==''?num(o):rc.parts[i].per}
/* سطور التكلفة القابلة لفحص سعر الوحدة: مقاول باطن ومشتريات (كمية × فئة) */
function cnLines(f){f=f||{};var out=[];TX().forEach(function(t){if(f.project&&t.project_id!==f.project)return;if(t.status==='cancelled')return;
 if(t.type!=='sub'&&t.type!=='purchase')return;(t.lines||[]).forEach(function(l,i){var b=l.boq_id&&t.project_id?boqItem(t.project_id,l.boq_id):null;
  var tx=String(l.name||l.item||'').trim()||(b?b.name:'');out.push({t:t,i:i,l:l,txt:tx,q:num(l.qty),p:num(l.price),unit:l.unit||'',b:b})})});return out}
function cnLineCheck(x){if(!(x.q>1&&x.p>0))return{lump:x.p>0};var r=cnMatch(x.txt);if(!r||!(r.hi>0)){var pr=cnMatch(x.txt,1);return pr&&pr.pend?{nr:1,pend:pr}:{nr:1}}var tol=1+CN_TOL/100,hi=r.hi*tol,lo=r.lo/tol;
 if(x.p>hi&&x.q>=lo&&x.q<=hi)return{r:r,sev:2,swap:1,msg:'الكمية '+fmt(x.q)+' والفئة '+fmt(x.p)+' تبدوان مبدّلتين: سعر '+r.n+' المعتاد '+fmt(r.lo)+(r.hi>r.lo?'–'+fmt(r.hi):'')+' لكل '+r.u+' (الإجمالي لا يتغير)'};
 if(x.p>hi)return{r:r,sev:2,msg:'فئة '+fmt(x.p)+' لكل '+(x.unit||r.u)+' أعلى من أعلى سعر دفعته '+fmt(r.hi)+' ('+r.n+') بـ'+Math.round((x.p/r.hi-1)*100)+'%'};
 if(x.p<lo)return{r:r,sev:1,msg:'فئة '+fmt(x.p)+' أقل من أقل سعر دفعته '+fmt(r.lo)+' ('+r.n+') — غالبًا وحدة مختلفة أو سطر جزئي'};return{r:r,ok:1}}
/* تنبيه وقت الحفظ: يُرجع رسائل لحركة واحدة ولا يمنع الحفظ */
function cnTxWarn(t){if(!t||(t.type!=='sub'&&t.type!=='purchase'))return[];var W=[];(t.lines||[]).forEach(function(l){var b=l.boq_id&&t.project_id?boqItem(t.project_id,l.boq_id):null;
 var c=cnLineCheck({q:num(l.qty),p:num(l.price),unit:l.unit||'',txt:String(l.name||l.item||'').trim()||(b?b.name:'')});if(c.sev)W.push(c.msg)});
 if(t.project_id&&t.type==='sub'){var p=proj(t.project_id),un=(t.lines||[]).filter(function(l){return!(l.boq_id&&boqItem(t.project_id,l.boq_id))&&!String(l.boq_text||'').trim()}).length;if(p&&(p.boq||[]).length&&un)W.push(un+' سطر بلا بند مقايسة — اربطه ليدخل تكلفة البند')}
 return W}
/* سقف البند: الكمية (المنفذة إن سُجّلت، وإلا كمية المقايسة) × أعلى تكلفة وحدة من مكوّناته */
function cnItem(pid,b){var rc=cnRecipeOf(b.name+' '+(b.group||'')),dr=null,u=itemUse(pid,b.id),q=effQty(b),basis=u.progQty>0?u.progQty:q,bq=u.progQty>0?'المنفذ':'المقايسة';
 var cost=num(u.total),ceil=0,miss=[],parts=[];
 var perOk=rc?cnPerOk(rc):false;
 if(rc){var A=costAtoms({project:pid}).filter(function(a){return a.boq_id===b.id});
  rc.parts.forEach(function(pt,i){var per=cnPer(rc,i),r=pt.r?cnRef(pt.r):null,seen=A.filter(function(a){return new RegExp(boqNorm(pt.k)).test(boqNorm(typeof lkText==='function'?lkText(a):(a.t.desc||'')))}),amt=sum(seen,function(a){return a.amount});
   var mx=r&&!r.pend&&perOk&&r.hi>0&&per>0?per*r.hi:0;ceil+=mx;if(per>0&&!mx)miss.push(pt.c);parts.push({c:pt.c,per:per,u:r?r.u:'',hi:r?r.hi:0,mx:mx,amt:amt,n:seen.length})})}
 else{dr=cnMatch(b.name);if(dr&&dr.hi>0)ceil=dr.hi}
 var cap=basis>0&&ceil>0?r2(basis*ceil):0,N=[];
 if(cap&&cost>cap*(1+CN_TOL/100))N.push({sev:3,err:'تكلفة البند '+fmt(cost)+' تعدّت السقف المتوقع '+fmt(cap)+' ('+fmt(basis)+' '+(b.unit||'')+' '+bq+' × '+fmt(ceil)+' أعلى تكلفة للوحدة)',why:'إما سعر أعلى من المعتاد، أو هدر، أو مصروف بند آخر مربوط هنا',ok:'راجع أكبر سطور البند، وانقل ما يخص بندًا آخر'});
 else if(cap&&cost>cap*0.9)N.push({sev:2,err:'تكلفة البند '+fmt(cost)+' وصلت '+Math.round(cost/cap*100)+'% من السقف المتوقع '+fmt(cap),why:'المتبقي من البند قد يتجاوز المعقول',ok:'اضبط الصرف على ما تبقّى من كمية البند'});
 if(rc&&!perOk&&cost>0)N.push({sev:1,err:'معدلات مكوّنات «'+rc.n+'» مقترحة وغير معتمدة فلا يُحسب سقف للبند',why:'السقف المبني على افتراض لا يصلح حكمًا على مصروفك',ok:'راجع المعدلات في أسفل الشاشة ثم اضغط «اعتمد المعدلات»'});
 if(rc&&cost>0){var lab=parts.filter(function(x){return/مصنعيه|مصنعية|بنّاء|نقاش|تركيب|مبيض/.test(x.c)}),mat=parts.filter(function(x){return lab.indexOf(x)<0&&x.per>0}),noMat=mat.filter(function(x){return!x.n}).map(function(x){return x.c}),noLab=lab.filter(function(x){return!x.n}).map(function(x){return x.c});
  if(noMat.length&&noMat.length===mat.length)N.push({sev:1,err:'لا تظهر خامات للبند ('+noMat.join('، ')+')',why:'غالبًا الخامات في فواتير عهدة بلا تفاصيل أو على بند آخر',ok:'اكتب صنف الفاتورة أو اربطها بهذا البند'});
  else if(noMat.length)N.push({sev:1,err:'مكوّنات لا تظهر في مصروف البند: '+noMat.join('، '),why:'قد تكون مشتراة على بند آخر أو لم تُسجَّل',ok:'تأكد من توزيع الخامات'});
  if(noLab.length&&noLab.length===lab.length)N.push({sev:1,err:'لا تظهر مصنعية للبند',why:'البند لا يُنفَّذ بالخامات وحدها',ok:'اربط سطر المقاول أو العمالة بهذا البند'})}
 return{b:b,rc:rc,dr:dr,cost:cost,basis:basis,bq:bq,ceil:ceil,cap:cap,miss:miss,parts:parts,N:N}}
function cnFlt(){return S.lf.cn=S.lf.cn||{}}
var CN_SEV={3:'🔴 حرج',2:'🟠 تنبيه',1:'🔵 للعلم'};
VIEWS.costnorms=function(){var f=cnFlt();if(f.p&&!proj(f.p))f.p='';
 var L=cnLines({project:f.p||''}),chk=L.map(function(x){return{x:x,c:cnLineCheck(x)}}),bad=chk.filter(function(o){return o.c.sev}).sort(function(a,b){return b.c.sev-a.c.sev||b.x.p*b.x.q-a.x.p*a.x.q}),lump=chk.filter(function(o){return o.c.lump}),nr=chk.filter(function(o){return o.c.nr}),okn=chk.filter(function(o){return o.c.ok}).length;
 var fl='<div class="flt noprint"><label>المشروع<select data-f="cn.p">'+projOpts(f.p||'','كل المشاريع')+'</select></label></div>';
 var k='<div class="grid g4">'+kpi('سطور فُحص سعرها',fmt(okn+bad.length),'من '+fmt(L.length)+' سطر مقاول ومشتريات')+kpi('سعر وحدة خارج المعتاد',fmt(bad.length),'',bad.length?'warn':'ok')+kpi('سطور مقطوعية (كمية 1)',fmt(lump.length),'لا يمكن فحص فئتها',lump.length?'warn':'')+kpi('بلا سعر مرجعي',fmt(nr.length),'أضف الصنف للقاموس')+'</div>';
 var hint=lump.length?'<div class="hint w" style="margin-top:10px"><b>الخطأ:</b> '+fmt(lump.length)+' سطر مسجّل بكمية 1 والمبلغ كله فئة ← <b>لماذا يضر:</b> لا يعرف التطبيق سعر المتر أو الطن فلا ينبّه ولا يحسب الإنجاز ← <b>الصحيح:</b> عند تسجيل مستخلص المقاول اكتب الكمية والفئة (موجودة في كشوف المقاولين). الحقلان اختياريان.</div>':'';
 var t1='<div class="card"><h3>أسعار وحدة خارج ما دفعته من قبل</h3>'+tbl([{h:'التاريخ'},{h:'المشروع'},{h:'الجهة'},{h:'البيان'},{h:'الكمية',n:1},{h:'الفئة',n:1},{h:'الملاحظة'}],bad.slice(0,80).map(function(o){var x=o.x;return{a:'txEdit',p:x.t.id,c:[x.t.date||'',h((proj(x.t.project_id)||{}).name||'—'),h(x.t.type==='sub'?(typeof cname==='function'?cname(x.t.party_id):''):(x.t.supplier||'')),h(x.txt),fmt(x.q),fmt(x.p),'<span class="'+(o.c.sev>=2?'warn':'mut')+'">'+CN_SEV[o.c.sev]+' — '+h(o.c.msg)+'</span>']}}),{empty:'لا توجد أسعار خارج المعتاد'})+'</div>';
 var t2='';if(f.p){var p=proj(f.p),I=(p.boq||[]).map(function(b){return cnItem(p.id,b)}),flag=I.filter(function(x){return x.N.length});
  t2='<div class="card"><h3>بنود '+h(p.name)+': السقف المتوقع ومكوّنات كل بند</h3>'+tbl([{h:'البند'},{h:'الكمية الأساس',n:1},{h:'أعلى تكلفة للوحدة',n:1},{h:'السقف',n:1},{h:'الفعلي',n:1},{h:'%',n:1},{h:'ملاحظات'}],I.filter(function(x){return x.cost>0||x.cap}).map(function(x){return{c:[h(boqLabel(x.b))+(x.rc?'<br><small class="mut">مكوّناته: '+h(x.parts.map(function(pt){return pt.c+(pt.n?' ✓':'')}).join('، '))+'</small>':x.dr?'<br><small class="mut">سعر مرجعي: '+h(x.dr.n)+'</small>':''),fmt(x.basis)+' <small class="mut">'+x.bq+'</small>',x.ceil?fmt(x.ceil)+(x.miss.length?'<br><small class="mut">بلا سعر: '+h(x.miss.join('، '))+'</small>':''):'—',x.cap?fmt(x.cap):'—','<b>'+fmt(x.cost)+'</b>',x.cap?'<span class="'+(x.cost>x.cap?'bad':x.cost>x.cap*0.9?'warn':'')+'">'+Math.round(x.cost/x.cap*100)+'%</span>':'—',x.N.map(function(n){return CN_SEV[n.sev]+' '+h(n.err)}).join('<br>')||'—']}}),{empty:'لا بنود عليها تكلفة'})+
   (flag.length?'<div class="hint w" style="margin-top:10px">'+flag.slice(0,12).map(function(x){return x.N.map(function(n){return'<b>'+CN_SEV[n.sev]+' — '+h(boqLabel(x.b))+'</b><br>الخطأ: '+h(n.err)+' ← لماذا: '+h(n.why)+' ← الصحيح: '+h(n.ok)}).join('<br>')}).join('<br><br>')+'</div>':'')+'</div>'}
 else t2='<div class="card"><div class="empty">اختر مشروعًا لترى سقف كل بند ومكوّناته</div></div>';
 var R=cnRefs(),t3='<div class="card"><div class="flt noprint"><h3 style="margin:0">قاموس أسعار التكلفة (ما تدفعه أنت)</h3><button class="btn" data-a="cnEdit" data-p="">＋ إضافة صنف</button></div>'+tbl([{h:'الصنف'},{h:'الوحدة'},{h:'الأدنى',n:1},{h:'الأعلى',n:1},{h:'المصدر'},{h:''}],R.map(function(r){return{c:[h(r.n)+'<br><small class="mut">كلمات: '+h(r.k)+'</small>',h(r.u)+(r.uest&&!r.own?' <small class="mut">(مقترحة)</small>':''),fmt(r.lo),fmt(r.hi),(r.pend?'<span class="tag w">مرجع للمقارنة — غير معتمد</span> ':(r.own?'<span class="tag g">معتمد (عدّلته)</span> ':'<span class="tag g">معتمد</span> '))+'<small>'+h(r.src||'')+'</small>'+(r.pend&&r.low?' <span class="tag w">بيانات قليلة</span>':''),'<button class="btn sm noprint" data-a="cnEdit" data-p="'+h(r.id)+'">✎</button>'+(r.pend?' <button class="btn sm p noprint" data-a="cnOk" data-p="'+h(r.id)+'">اعتمد</button>':'')]}}))+'<div class="hint" style="margin-top:8px">السماح قبل التنبيه '+CN_TOL+'%. هذه أسعار تكلفة (مصنعية وخامات) وليست أسعار بيع المقايسة.</div></div>';
 var t4='<div class="card"><h3>مكوّنات البنود (معدلات استهلاك مقترحة — صحّحها)</h3>'+CN_RECIPE.map(function(rc){return'<div style="margin:6px 0"><b>'+h(rc.n)+'</b> — لكل 1 '+h(rc.u)+': '+rc.parts.map(function(pt,i){var r=pt.r?cnRef(pt.r):null;return h(pt.c)+' '+(cnPer(rc,i)?fmt(cnPer(rc,i))+' '+h(r?r.u:''):'')+' <a href="#" class="noprint" data-a="cnPerEdit" data-p="'+rc.id+'|'+i+'">✎</a>'}).join(' + ')+'</div>'}).join('')+'</div>';
 return pg('أسعار التكلفة والمكوّنات','المقاول الذكي: هل هذا السعر معقول؟ وهل البند تعدّى سقفه؟',fl+k+hint+t1+t2+t3+t4)};
ACT.cnEdit=function(id){var r=id?cnRef(id)||{}:{};modal(id?'تعديل صنف':'صنف جديد في قاموس التكلفة','<div class="fg">'+fld('الاسم',inp('cn_n',r.n||''),'full')+fld('كلمات تظهر في بيان المصروف (كلها لازمة، البدائل بـ |)',inp('cn_k',r.k||''),'full')+fld('كلمات تستبعده (اختياري)',inp('cn_x',r.x||''),'full')+fld('الوحدة (اختياري)',inp('cn_u',r.u||''))+fld('أقل سعر',inp('cn_lo',r.lo||'','number','step="any"'))+fld('أعلى سعر',inp('cn_hi',r.hi||'','number','step="any"'))+'</div>'+(id?'<div class="flt"><button class="btn" type="button" data-a="cnDel" data-p="'+h(id)+'">حذف من القاموس</button></div>':''),
 {saveLabel:'حفظ',save:async function(){var o={n:v$('cn_n').trim(),k:v$('cn_k').trim(),x:v$('cn_x').trim(),u:v$('cn_u').trim(),lo:num(v$('cn_lo')),hi:num(v$('cn_hi'))};if(!o.k){toast('اكتب كلمة بحث واحدة على الأقل');return false}if(o.lo>o.hi&&o.hi>0){toast('أقل سعر أكبر من أعلى سعر');return false}
  if(id&&CN_SEED.some(function(s){return s.id===id})){(S.cfg.cnRef=S.cfg.cnRef||{})[id]=o}else if(id){S.cfg.cnAdd=(S.cfg.cnAdd||[]).map(function(a){return a.id===id?Object.assign({id:id},o):a})}else{o.id='u'+uid();(S.cfg.cnAdd=S.cfg.cnAdd||[]).push(o)}
  await saveCfg();closeModal();render();toast('تم الحفظ');return false}})};
ACT.cnOk=async function(id){S.cfg.cnOk=S.cfg.cnOk||{};S.cfg.cnOk[id]=1;await saveCfg();render();toast('اعتُمد السعر — يُستعمل الآن في التنبيهات')};
ACT.cnPerOkSet=async function(id){S.cfg.cnPerOk=S.cfg.cnPerOk||{};S.cfg.cnPerOk[id]=1;await saveCfg();render();toast('اعتُمدت المعدلات — يُحسب سقف البند الآن')};
ACT.cnDel=async function(id){if(!confirm('حذف الصنف من قاموس التكلفة؟\nالخطأ: صنف لا تريد مراقبته ← لماذا: تنبيهات لا تهمك ← الصحيح: يُحذف من القاموس ولا يمس أي مصروف.'))return;
 if(CN_SEED.some(function(s){return s.id===id})){(S.cfg.cnDel=S.cfg.cnDel||{})[id]=1;if(S.cfg.cnRef)delete S.cfg.cnRef[id]}else S.cfg.cnAdd=(S.cfg.cnAdd||[]).filter(function(a){return a.id!==id});await saveCfg();closeModal();render()};
ACT.cnPerEdit=function(p){var a=String(p).split('|'),rc=CN_RECIPE.filter(function(x){return x.id===a[0]})[0],i=+a[1];if(!rc)return;var pt=rc.parts[i];
 modal('معدل استهلاك — '+h(rc.n),'<div class="fg">'+fld('كمية «'+h(pt.c)+'» لكل 1 '+h(rc.u)+' (اتركه فارغًا للمقترح '+pt.per+')',inp('cn_per',((S.cfg.cnPer||{})[rc.id]||{})[i]!=null?S.cfg.cnPer[rc.id][i]:'','number','step="any"'),'full')+'</div>',
 {saveLabel:'حفظ',save:async function(){var v=v$('cn_per');S.cfg.cnPer=S.cfg.cnPer||{};S.cfg.cnPer[rc.id]=S.cfg.cnPer[rc.id]||{};if(v===''||v==null)delete S.cfg.cnPer[rc.id][i];else S.cfg.cnPer[rc.id][i]=num(v);await saveCfg();closeModal();render();return false}})};
MENU.push(['costnorms','💰','أسعار التكلفة والمكوّنات','fin','hide']);
(function(){if(typeof HUBS!=='undefined'){var hb=HUBS.filter(function(x){return x.id==='h7'})[0];if(hb&&hb.v.indexOf('costnorms')<0){var at=hb.v.indexOf('smart');hb.v.splice(at>=0?at+1:hb.v.length,0,'costnorms')}}if(typeof HUB_SHORT!=='undefined')HUB_SHORT.costnorms='أسعار التكلفة'})();
/* تنبيه عند الحفظ — لا يمنع الحفظ */
(function(){if(typeof saveTx!=='function')return;var _s=saveTx;saveTx=async function(o){var r=await _s.apply(this,arguments);try{if(r!==false){var W=cnTxWarn(o);if(W.length)toast('🧠 '+W[0]+(W.length>1?' (+'+(W.length-1)+')':''))}}catch(e){}return r}})();
/* تنبيهات القاموس تدخل مركز التنبيهات الموحّد */
(function(){if(typeof acAll!=='function')return;var _ac=acAll;acAll=function(){var o=_ac.apply(this,arguments);try{var n=cnLines({}).filter(function(x){return cnLineCheck(x).sev>=2}).length;if(n)o.push({sev:2,cat:'المقاول الذكي',msg:n+' سطر مقاول/مشتريات بسعر وحدة أعلى مما دفعته من قبل',go:'costnorms'})}catch(e){}return o}})();
