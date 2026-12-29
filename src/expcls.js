/* ===== التصنيف الدقيق للمصروفات والإيرادات =====
   سؤالان لكل مصروف:
   (1) ما طبيعته؟ خامات / مقاول مصنعيات / مقاول توريد وتركيب / عمالة يومية / معدات ونقل / تشغيل موقع / إكراميات / إداري / أصل / ليس مصروفًا.
   (2) على من يُحمَّل؟ مباشر على بند / مباشر على المشروع (لا يخدم بندًا واحدًا) / غير مباشر للموقع / عمومي على الشركة / لا يُحمَّل.
   المبدأ: التطبيق يقترح ويُنبّه فقط. لا قرار إجباري، والاختيار اليدوي (cls_nature / cls_attach) يغلب الاقتراح دائمًا. */
var EC_NAT={
 mat:{n:'خامات ومواد',g:'خامات',a:'item',d:'تدخل في تنفيذ بند (سيراميك، أسمنت، كابلات، دهانات…)'},
 si:{n:'مقاول توريد وتركيب',g:'مقاولو باطن',a:'item',d:'المقاول يورّد الخامة وينفّذ — لا تُشترى خامات لنفس البند'},
 lab:{n:'مقاول مصنعيات (بدون خامات)',g:'مقاولو باطن',a:'item',d:'المقاول ينفّذ فقط — خامات البند تُحمَّل على نفس البند'},
 daily:{n:'عمالة يومية',g:'عمالة',a:'proj',d:'يوميات وسهرات — على البند إن عُرف، وإلا على المشروع'},
 equip:{n:'معدات وأدوات وسقالات',g:'معدات ونقل',a:'proj',d:'تخدم المشروع كله لا بندًا واحدًا (سقالات، ونش، هلتي، أقراص قطع)'},
 trans:{n:'نقل خامات ومخلفات',g:'معدات ونقل',a:'proj',d:'نقل وتحميل وتشوين ورفع مخلفات'},
 site:{n:'تشغيل الموقع',g:'مصروفات غير مباشرة',a:'ind',d:'ضيافة، مواصلات وانتظار، وقود السيارات، اتصالات، تصوير، نظافة'},
 gift:{n:'إكراميات ومدفوعات لجهات',g:'مصروفات غير مباشرة',a:'ind',d:'أمن، مكاتب، سكرتارية، تبرعات — مستقلة عن تشغيل الموقع'},
 eng:{n:'استشارات وأعمال هندسية',g:'مصروفات غير مباشرة',a:'ind',d:'مكتب استشاري، إشراف هندسي، رسومات — ليست خامات ولا إكراميات'},
 admin:{n:'مصروفات إدارية وعمومية',g:'مصروفات عمومية',a:'co',d:'مكتب الشركة، رواتب إدارية، مخالفات'},
 asset:{n:'أصل أو عدة معمّرة',g:'أصول',a:'co',d:'لاب توب، مكتب، برويطة — تُستعمل في أكثر من مشروع'},
 adv:{n:'سلفة (ليست تكلفة)',g:'ليس مصروفًا',a:'none',d:'ذمة على العامل/الموظف تُخصم من أجره'},
 conpay:{n:'دفعة لمقاول من العهدة',g:'مقاولو باطن',a:'item',d:'تكلفة فعلية — تُسجَّل على حساب المقاول حتى تُخصم من كشفه عند وصوله'},
 charge:{n:'يُخصم من مقاول',g:'ليس مصروفًا',a:'none',d:'دفعته الشركة نيابة عن مقاول، وهو ذمة عليه'},
 tax:{n:'ضرائب وتأمينات غير مستردة',g:'مصروفات غير مباشرة',a:'ind',d:'قيمة مضافة، ضرائب فحص، مساهمة تكافلية، قوى عاملة — تكلفة على المشروع'},
 pay:{n:'مرتبات محمّلة على المشروع',g:'رواتب',a:'ind',d:'نسبة من رواتب إدارة الموقع محمّلة داخليًا على المشروع'},
 bond:{n:'تأمين مسترد',g:'ليس مصروفًا',a:'none',d:'تأمين ابتدائي/نهائي يعود للشركة'}};
var EC_ATT={item:'مباشر على البند',proj:'مباشر على المشروع (عام)',ind:'غير مباشر للموقع',co:'عمومي على الشركة',none:'لا يُحمَّل تكلفة'};
var EC_NAT_ORDER=['mat','lab','si','daily','equip','trans','site','gift','tax','pay','eng','admin','asset','adv','conpay','charge','bond'];
/* القواعد بالترتيب: أول قاعدة تنطبق تفوز. النص مطبّع (أ=ا، ة=ه، ى=ي). */
var EC_RULES=[
 ['bond',/تامين (ابتدائي|نهائي)|خطاب ضمان/],
 ['pay',/(^| )(مرتبات|مرتب|راتب|رواتب)( |$)|نسبه? (من|تساوي?|تساوى) (ال)?راتب/],
 ['tax',/ضريب|ضرائب|قيمه مضافه|مساهمه تكافليه|قوي? عامله|تامينات (اجتماعيه|وضرائب)|فحص ضريبي|استقطاع/],
 ['adv',/(^| )سلف/],
 ['charge',/يتم الخصم من|يخصم من|خصم من (حساب )?(ال)?مقاول|على حساب المقاول/],
 ['conpay',/من حساب مقاول|دفعه مقاول|دفعه من حساب (توريد )?نجف|باقي حساب النجف/],
 ['trans',/(اكراميه|اكرميه|كراميه) (تحميل|عمال تنزيل|سواقين|سوق نقل)|تحميل|تنزيل|نقل (جرانيت|سيراميك|خامات|تره|برويطه|كهنه|الكهنه)|مخلفات|ردم|تشوين|شكاير|شيكاره|شكيار|نقل$/],
 ['si',/توريد ?و ?(تركيب|تنفيذ|عمل)|شامل (الخامات|التوريد)|بالخامات|تصنيع/],
 ['lab',/قص وتقليم|تقليم|تقطيع (شجر|شجار|اشجار)/],
 ['gift',/اكرامي|اكرمي|كرامي|(^| )الامن|مدير|سكرتاري|مكتب (العميد|المدير|مدير)|حسابات|مخزن|تبرع|الشؤون|الجمعيه|(^| )م ?\/|(^| )ا\/|ابتسام|حنان|هيام|الاداره|اداره|الادره|وكيل|مشرف|(^| )د ?\/|(^| )د [^ ]|(^| )م [^ ]|الشاذلي/],
 ['daily',/يوميه|يوميات|سهره|علاج|مكافا/],
 ['lab',/مصنعي|تركيب|فك|سحب كابلات|صيانه (لوحات|الكشافات|الغرفه)|عمل (صيانه|انار|معين)|قص وتقليم|تقليم|تقطيع (شجر|شجار|اشجار)|تقطيع جرانيت|دق حجر|جلي/],
 ['site',/صيانه (ال)?كمبيوتر|صيانه برمجه|صيانه ماكي?نه التصوير|كفر هارد|موس وكابلات/],
 ['asset',/لاب ?توب|كمبيوتر|طابعه|هارد|برويطه|كينبه|كنبه|توريد (عدد )?2? ?مكتب|ميزان|شنطه لاب|سجاده/],
 ['equip',/سقالات|هلتي|بنطه|الماظه|سطونات|اسطوانات|سلاح|ونش|كلارك|جامبو|ايجار عربيه|اجر ?عربيه|مهز|موتور الغاطس|شنيور|صاروخ|(^| )عده( |$)|عدد يدويه|ماكي?نه (صنفر|التصوير)|قلم ليزر|حجر ليزر|اليزر/],
 ['site',/مصاريف اداريه|مصروفات اداريه|بنزين|جاز|سولار|زيت|صيانه (ال)?عربيه|صيانه لعربيه|صينه|كاوتش|مخالفه|باركن|انتظار|مواصلات|موصلات|ضيافه|بوفيه|شاي|افطار|اتصالات|تصالات|شحن|كرت|تصوير|طباعه|حبار|حبر|ادوات مكتب|فلاش|نظافه|مقشه|امبوبه غاز|كارته|مصرفات م|مصروفات م\/|تموين سياره/],
 ['admin',/مكتب الشركه|رواتب اداري|ايجار مكتب/],
 ['mat',/خامات|توريد|سيراميك|سيرامك|بورسلين|جرانيت|رخام|اسمنت|رمل|جبس|طوب|دهان|معجون|سيلر|مواسير|ماسوره|خلاط|كابل|كبل|سلك|لوحه|لوحات|الوحه|الوحات|بواط|لمب|المبات|كشاف|سبوت|ليد|نجف|ابليك|جلوب|حربه|مفتاح|فيشه|خشب|بلطي|مسمار|مسامير|اكره|اكر |كالون|مفصله|ديليك|اديبوند|ادبيوند|دايبوند|المونيوم|عزل|خزان|موتور|شفاط|غرفه تفتيش|تره|صاج|فريون|باركيه|زجاج|حديد|سيليكون|لصق|حجر|انترلوك|فوم|كرسي|ستاير|غرف تفتيش|اغطيه|خرطوم|قورا|خلايه|خليه|زاويه|زاويا|زوايا|جلبه|كمون|تياش|فيشر|جنش|اكمن|قفيز|سوستة|سوسته|صامول|واصل|شبك|قرميط|بدره|عينات|اكسسوار|ورد|طبه|سلسله|قفل|ميداليه|درع|بوكس|تكييف|سباك|كهرب|نجار|نجاره|نجف/]];
function ecNorm(t){return typeof boqNorm==='function'?boqNorm(t):String(t||'').toLowerCase().trim()}
/* اقتراح طبيعة سطر من نصه. kind: 'sub' سطر مستخلص مقاول، 'exp' مصروف/عهدة، 'pur' مشتريات */
function ecGuess(text,kind){var t=ecNorm(text),nat='',why='';
 for(var i=0;i<EC_RULES.length;i++){if(EC_RULES[i][1].test(t)){nat=EC_RULES[i][0];why=(t.match(EC_RULES[i][1])||[''])[0].trim();break}}
 if(kind==='sub'){ /* سطر في كشف مقاول: الافتراضي مصنعيات، إلا إن كان توريدًا صريحًا أو نقلًا أو سقالات */
  if(/(^|من ح(ساب)? (مقاول )?|دفعه (من حساب )?)توريد(?! ?و ?(تركيب|تنفيذ))/.test(t)&&nat!=='si')return{nat:'mat',why:'توريد خامة داخل كشف مقاول',conf:'high'};
  if(nat==='si'||nat==='trans'||nat==='equip'||nat==='charge'||nat==='adv')return{nat:nat,why:why,conf:'high'};
  if(nat==='mat'&&!/اعمال|عمل |تركيب|نركيب|تكسير|بياض|بيض|دهان|نقاش|مصنعي|تاسيس|تشطيب|صيانه|تعديل|حمامات|جلي|فك|تخريم|مباني/.test(t))return{nat:'mat',why:'خامة ('+why+') داخل كشف مقاول',conf:'mid'};
  return{nat:'lab',why:nat==='mat'?'أعمال '+why:(why||'مستخلص مقاول'),conf:nat?'high':'mid'}}
 if(kind==='pur'&&nat==='conpay'&&!/من حساب مقاول/.test(t))nat='mat';
 if(kind==='pur'){if(!nat||nat==='site'||nat==='lab'||nat==='daily'||nat==='gift')return{nat:'mat',why:'فاتورة مورد',conf:'mid'};return{nat:nat,why:why,conf:'high'}}
 if(!nat)return{nat:'site',why:'لم يُعرف — افتراضي',conf:'low'};
 return{nat:nat,why:why,conf:'high'}}
function ecTxText(t,l){var w=String(t.work||'').trim(),c=String(t.category||'').trim();return[(l&&(l.name||l.item))||'',w==='مصروفات موقع'?'':w,c&&c!=='مصروفات موقع'&&c!==w?c:'',t.desc||''].join(' ')}
function ecKind(t){return t.type==='sub'?'sub':t.type==='purchase'?'pur':t.type==='labor'?'lab':'exp'}
/* تصنيف مكتوب في الشيت أو مختار باليد يغلب كلمات الوصف: «د. فلان أعمال استشارية» استشارات لا إكرامية، و«كهرباء شهر 10» مصروف دوري لا خامة. ما يغيّر معنى الحركة (سلفة/خصم/تأمين مسترد) يبقى كما كشفه الوصف */
function ecCatNat(cat,g){if(/^(adv|charge|conpay|bond)$/.test(g.nat))return'';var c=boqNorm(cat||'').trim();if(!c)return'';
 if(/استشار|اعمال هندسي/.test(c))return'eng';if(/^اكرامي/.test(c))return'gift';if(/^(ال)?مرتب|^رواتب/.test(c))return'pay';if(/ضريب|ضرائب|ضرايب|^تامينات/.test(c))return'tax';
 if(/^(خدمات )?نقل و ?تحميل|^نقل خامات/.test(c))return'trans';if(/انتقالات|مواصلات|بنزين|سولار|وقود|طباع|مخالف|ضياف|دوريه|ممارسه النشاط|^(مصاريف|مصروفات) (اداري|دوري)/.test(c))return'site';
 if(/^صيانه/.test(c))return/^(equip|trans)$/.test(g.nat)?'':'site';if(/^اجور خدمات/.test(c)&&g.nat==='mat')return'equip';return''}
/* التصنيف النهائي لحركة (أو لسطر منها): اليدوي يغلب، ثم الاقتراح */
function ecOf(t,l){var o=l||t,k=ecKind(t),g;
 if(t.type==='labor')g={nat:'daily',why:'كشف أجور',conf:'high'};
 else if(t.type==='stock')g={nat:'mat',why:'صرف من المخزن',conf:'high'};
 else if(t.type==='revenue')return null;
 else if(t.ret_in)g={nat:'mat',why:'مرتجع مشتريات',conf:'high',led:1};
 else if(t.type==='expense'&&!t.refund&&/^(labor|purchase|stock)$/.test(expLedKind(t)))g={nat:expLedKind(t)==='labor'?'daily':'mat',why:'نوع المستند في الشيت',conf:'high',led:1};
 else if(t.type==='expense'&&!t.refund&&/^(اجور عماله|شراء خامات)$/.test(boqNorm(t.category||'')))g={nat:/خامات/.test(t.category)?'mat':'daily',why:'تصنيف الحركة',conf:'high',led:1};
 else if(t.type==='expense'&&!t.refund&&/^(توريد(ات)?|مشتريات|خامات)( |$)/.test(boqNorm(t.category||''))&&!/تركيب/.test(boqNorm(t.category||'')))g={nat:'mat',why:'تصنيف الحركة',conf:'high',led:1};
 else{g=ecGuess(ecTxText(t,l),k);if(t.type==='expense'&&!t.refund){var cn=ecCatNat(t.category,g);if(cn&&cn!==g.nat)g={nat:cn,why:'تصنيف الحركة «'+t.category+'»',conf:'high',led:1}}}
 var nat=o.cls_nature||t.cls_nature||g.nat,man=!!(o.cls_nature||t.cls_nature);
 var tr=typeof boqTrade==='function'?boqTrade(ecTxText(t,l)):'',bid=o.boq_id||t.boq_id||'';
 var att=o.cls_attach||t.cls_attach||'';
 if(!att){att=(EC_NAT[nat]||{}).a||'ind';if(!t.project_id&&att!=='none')att='co';else if(att==='item'&&!bid&&!tr)att='proj';else if((nat==='daily'||nat==='equip'||nat==='trans')&&bid)att='item'}
 return{nat:nat,att:att,man:man,manA:!!(o.cls_attach||t.cls_attach),guess:g,trade:tr,bid:bid}}
/* المجموعة التي تظهر فيها الحركة في صفحة التكاليف (بدل «مصروفات غير مباشرة» لكل العهدة) */
function ecGroup(t,l){var c=ecOf(t,l);if(!c)return'';if(t.payroll_id)return'رواتب';return(EC_NAT[c.nat]||{}).g||'مصروفات غير مباشرة'}
/* أخطاء التصنيف المحتملة لحركة: [{sev, err, why, ok, fix:{nature,attach}}] — تنبيه فقط */
function ecWarn(t){if(t&&t.ret_in)return[];var W=[];if(!t||t.refund||t.type==='revenue'||t.type==='transfer'||t.type==='payment'||t.type==='adv')return W;
 var L=(t.type==='sub'||t.type==='purchase')&&t.lines&&t.lines.length?t.lines:[null];
 L.forEach(function(l){var c=ecOf(t,l);if(!c)return;var N=EC_NAT[c.nat]||{},txt=String((l&&(l.name||l.item))||t.desc||t.category||'').slice(0,60);
  if((c.man&&c.manA)||(c.guess||{}).led)return; /* اختاره المستخدم بنفسه */
  if(t.type==='expense'&&!c.man&&(c.nat==='mat'||c.nat==='si'||c.nat==='lab'||c.nat==='daily'||c.nat==='equip'||c.nat==='trans'))
   W.push({sev:2,code:'ind',err:'«'+txt+'» '+N.n+' مسجّل مصروفًا غير مباشر',why:'يظهر في «مصروفات غير مباشرة» فتنقص تكلفة '+(c.trade?'«'+c.trade+'»':'البنود')+' وتزيد المصروفات العامة',ok:'صنّفه '+N.n+' — '+EC_ATT[c.att]+(c.att==='item'&&!c.bid?' واربطه ببند':''),fix:{nature:c.nat,attach:c.att}});
  if(t.type==='expense'&&c.nat==='conpay'&&!c.man)
   W.push({sev:1,code:'conpay',err:'«'+txt+'» دفعة لمقاول من العهدة',why:'لو وصل كشف المقاول تُحسب مرتين',ok:'عند وصول كشفه اخصمها من مستحقه',fix:{nature:'conpay',attach:c.att}});
  if((c.nat==='adv'||c.nat==='charge'||c.nat==='bond')&&(t.type==='expense'||t.type==='sub')&&t.project_id)
   W.push({sev:3,code:'notexp',err:'«'+txt+'» '+N.n+' ومحمّل تكلفة على المشروع',why:N.d,ok:'صنّفه «'+N.n+'» فلا يدخل تكلفة المشروع، وسوّه من حساب صاحبه',fix:{nature:c.nat,attach:'none'}});
  if(c.nat==='asset'&&t.project_id&&!c.man)
   W.push({sev:2,code:'asset',err:'«'+txt+'» أصل يُستعمل في أكثر من مشروع ومحمّل كله على مشروع واحد',why:'تكلفة المشروع تزيد بثمن شيء يبقى للشركة',ok:'صنّفه أصلًا (عمومي على الشركة) أو اتركه إن كان يُستهلك في هذا المشروع',fix:{nature:'asset',attach:'co'}});
  if(t.type==='sub'&&c.nat==='mat'&&!c.man)
   W.push({sev:2,code:'submat',err:'«'+txt+'» توريد خامة داخل كشف مقاول',why:'تُحسب مصنعيات مقاولين وهي خامات، فتختل مقارنة سعر المصنعية',ok:'صنّفه خامات على '+(c.trade?'بند «'+c.trade+'»':'البند الذي يخدمه'),fix:{nature:'mat',attach:c.att}});
  if(c.att==='item'&&!c.bid&&t.project_id&&c.trade&&!c.man&&((proj(t.project_id)||{}).boq||[]).length&&!(c.nat==='mat'&&t.type==='expense'))
   W.push({sev:1,code:'nobid',err:'«'+txt+'» يخص '+c.trade+' وغير مربوط ببند',why:'لا يدخل في تكلفة البند وربحيته',ok:'اربطه ببند '+c.trade+' من المقايسة',fix:null});
  if(c.guess&&c.guess.conf==='low'&&!c.man&&t.type==='expense'&&num(t.amount)>=5000)
   W.push({sev:1,code:'unk',err:'«'+txt+'» لم يُعرف نوعه ('+fmt(t.amount)+')',why:'يُحسب «تشغيل موقع» افتراضيًا',ok:'اختر طبيعته من القائمة',fix:null})});
 return W}
/* فحص على مستوى البند: مقاول توريد وتركيب + خامات مشتراة لنفس البند = تكرار محتمل؛ مقاول مصنعيات بلا خامات = خامات على بند آخر */
function ecItemCheck(pid,bid){var si=0,lab=0,mat=0;TX().forEach(function(t){if(t.project_id!==pid||t.type==='revenue')return;var L=(t.type==='sub'||t.type==='purchase')&&t.lines&&t.lines.length?t.lines:[null];L.forEach(function(l){var b=(l&&l.boq_id)||t.boq_id;if(b!==bid)return;var c=ecOf(t,l);if(!c)return;var v=l?(t.type==='sub'?(num(l.qty)-num(l.qty_prev))*num(l.price):lineVal(l)):costOf(t);if(c.nat==='si')si+=v;else if(c.nat==='lab')lab+=v;else if(c.nat==='mat')mat+=v})});
 var N=[];if(si>0&&mat>0)N.push({sev:2,err:'مقاول توريد وتركيب ('+fmt(si)+') وخامات مشتراة للبند نفسه ('+fmt(mat)+')',why:'إن كان المقاول يورّد الخامة فالخامات المشتراة محسوبة مرتين أو تخص بندًا آخر',ok:'تأكد: هل الخامات تُخصم من المقاول (صنّفها «يُخصم من مقاول») أم تخص بندًا آخر؟'});
 if(lab>0&&!mat&&!si)N.push({sev:1,err:'مقاول مصنعيات ('+fmt(lab)+') بلا خامات على البند',why:'خامات البند غالبًا مسجّلة غير مباشر أو على بند آخر',ok:'اربط خامات البند بنفس البند'});
 return{si:r2(si),lab:r2(lab),mat:r2(mat),N:N}}

/* ===== الإيرادات ===== */
var EC_REV={
 adv:{n:'دفعة مقدمة',k:'دفعة مقدمة',d:'التزام على الشركة حتى تُستهلك من المستخلصات',rev:0},
 ipc:{n:'مستخلص أعمال أصلية',k:'مستخلص جاري',d:'إيراد العقد',rev:1},
 fin:{n:'مستخلص ختامي',k:'مستخلص ختامي',d:'إيراد العقد',rev:1},
 var:{n:'أعمال إضافية وأوامر تغيير',k:'أعمال إضافية',d:'إيراد خارج كميات العقد — يُتابَع منفصلًا',rev:1},
 esc:{n:'فروق أسعار وتعويضات',k:'فروق أسعار وتعويضات',d:'إيراد غير مرتبط ببند',rev:1},
 ret:{n:'رد محتجز / ضمان أعمال',k:'محتجز / ضمان أعمال',d:'تحصيل لمبلغ احتُسب إيرادًا من قبل — ليس إيرادًا جديدًا',rev:0},
 bond:{n:'رد تأمين',k:'رد تأمين',d:'استرداد لمبلغ الشركة — ليس إيرادًا',rev:0},
 scrap:{n:'بيع خردة ومخلفات',k:'بيع خردة ومخلفات',d:'إيراد آخر — يخفّض تكلفة المشروع أو إيراد عام',rev:1},
 oth:{n:'إيرادات أخرى',k:'أخرى',d:'خارج نشاط العقود',rev:1},
 fund:{n:'تمويل أو جاري شركاء',k:'تمويل / جاري شركاء',d:'ليس إيرادًا — التزام أو حقوق ملكية',rev:0}};
var EC_REV_RULES=[['bond',/تامين|خطاب ضمان/],['ret',/محتجز|ضمان اعمال|رد (ال)?استقطاع/],['adv',/مقدم/],['fin',/ختامي/],['var',/اضافي|اضافه|تعديل|امر تغيير|اوامر تغيير|اعمال جديده/],['esc',/فروق|تعويض|غرامه|مطالبه/],['scrap',/خرده|كهنه|مخلفات|بيع/],['fund',/قرض|تمويل|جاري (ال)?شركاء|جاري شريك|من الشريك|ايداع شخصي/],['ipc',/مستخلص|شهاده|دفعه من حساب|جاري/]];
function ecRevGuess(t){var s=ecNorm([t.kind||'',t.desc||'',t.ref||''].join(' '));for(var i=0;i<EC_REV_RULES.length;i++)if(EC_REV_RULES[i][1].test(s))return EC_REV_RULES[i][0];return t.project_id?'ipc':'oth'}
function ecRevOf(t){return t.cls_rev||ecRevGuess(t)}
function ecRevWarn(t){var W=[];if(!t||t.type!=='revenue')return W;var g=ecRevGuess(t),cur=t.cls_rev||'',k=t.kind||'',R=EC_REV[g];if(cur)return W;
 if(R&&k&&R.k!==k&&!(g==='ipc'&&k==='مستخلص جاري'))W.push({sev:R.rev?1:2,err:'«'+(t.desc||k)+'» مسجّل «'+k+'» ويبدو '+R.n,why:R.d,ok:'صنّفه «'+R.n+'»',fix:g});
 if(!t.project_id&&(g==='ipc'||g==='fin'||g==='var'))W.push({sev:2,err:'مستخلص بلا مشروع',why:'لا يظهر في إيراد أي مشروع ولا ربحيته',ok:'اختر المشروع',fix:null});
 return W}

/* ===== مطابقة المستخلص مع المقبوض الفعلي =====
   المستخلص (ipc): قيمة الأعمال − استرداد مقدم − محتجز − ضرائب/تأمينات = الصافي المستحق.
   التحصيل (revenue): المبلغ − استقطاعات مكتوبة على التحصيل = النقدية الفعلية. */
function ecIpcDed(x){var d={adv:num(x.adv_recov),ret:num(x.ret_amt),tax:num(x.tax_amt),oth:num(x.other_ded),cl:num(x.ded_cl)};d.sum=r2(d.adv+d.ret+d.tax+d.oth+d.cl);return d}
function ecRevRecon(pid){var I=[],C={},free=[],adv=0,ret=0,P=pid?[pid]:null;
 TX().forEach(function(t){if(P&&P.indexOf(t.project_id)<0)return;if(t.type==='ipc'&&t.status!=='cancelled'&&t.stage!=='cancelled')I.push(t);else if(t.type==='revenue'){if(t.ipc_id){(C[t.ipc_id]=C[t.ipc_id]||[]).push(t)}else if(t.kind==='دفعة مقدمة')adv+=num(t.amount);else if(t.kind==='محتجز / ضمان أعمال')ret+=num(t.amount);else free.push(t)}});
 var rows=I.map(function(x){var L=C[x.id]||[],amt=sum(L,function(t){return num(t.amount)}),wh=sum(L,function(t){return whOf(t).sum}),cash=r2(amt-wh),d=ecIpcDed(x),N=[];
  var dup=L.filter(function(t){var w=whOf(t);return(w.tax&&(d.tax||d.cl))||(w.ret&&d.ret)||(w.ins&&d.cl)});
  if(dup.length)N.push({sev:3,err:'استقطاع مكرر: مخصوم في المستخلص ومخصوم مرة ثانية في التحصيل ('+fmt(sum(dup,function(t){return whOf(t).sum}))+')',why:'النقدية تظهر أقل من الحقيقة والضريبة محسوبة مرتين',ok:'اترك الاستقطاع في مكان واحد: المستخلص فقط، والتحصيل = الصافي'});
  if(L.length&&Math.abs(cash-num(x.net))>1){var df=r2(num(x.net)-cash),g=num(x.gross),why='';[[1,'ضريبة 1% الافتراضية'],[3.6,'تأمينات 3.6% الافتراضية'],[4.6,'ضريبة 1% + تأمينات 3.6% الافتراضيتين'],[5,'محتجز 5%'],[10,'محتجز 10%']].forEach(function(z){if(!why&&g&&Math.abs(Math.abs(df)-g*z[0]/100)<=Math.max(2,g*0.001))why=z[1]});
   N.push({sev:df>0?2:1,err:(df>0?'المقبوض أقل من صافي المستخلص بـ ':'المقبوض أكبر من صافي المستخلص بـ ')+fmt(Math.abs(df))+(why?' (يساوي '+why+')':''),why:df>0?(why?'غالبًا خصم افتراضي لم يخصمه العميل فعلًا، أو خصمه ولم يُكتب':'باقي لم يُحصَّل أو خصم لم يُسجَّل'):'دفعة زائدة أو خصم مسجّل في المستخلص لم يحدث',ok:'طابق خصومات المستخلص مع إشعار الخصم الفعلي من العميل'})}
  if(L.length&&num(x.gross)>0&&Math.abs(amt-num(x.net))<=1&&d.sum>1)N.push({sev:1,code:'netrev',err:'التحصيل مسجّل بالصافي '+fmt(amt)+' والمستخلص '+fmt(x.gross),why:'إيراد المشروع يظهر أقل بـ '+fmt(d.sum)+' (المحتجز والضرائب واسترداد المقدم لا تظهر إيرادًا)',ok:'إيراد العقد = قيمة الأعمال في المستخلص؛ الخصومات تُسجَّل كل منها في حسابها',fix:null});
  if(!L.length&&num(x.net)>0)N.push({sev:1,err:'لا يوجد تحصيل مربوط بالمستخلص',why:'لا يعرف التطبيق هل حُصّل أم لا',ok:'عند التحصيل اختر المستخلص في خانة الربط',fix:null});
  return{x:x,d:d,amt:r2(amt),wh:r2(wh),cash:cash,N:N}});
 var G=sum(I,function(x){return num(x.gross)}),NT=sum(I,function(x){return num(x.net)}),CA=sum(rows,function(r){return r.cash}),FR=sum(free,function(t){return revNet(t)});
 var gen=[];if(I.length&&free.length)gen.push({sev:2,err:fmt(free.length)+' تحصيل ('+fmt(FR)+') غير مربوط بأي مستخلص',why:'لا تُعرف المستخلصات المحصّلة من غيرها فيظهر فرق بين المستخلصات والمقبوض',ok:'افتح كل تحصيل واختر مستخلصه'});
 var advR=sum(I,function(x){return num(x.adv_recov)});if(adv>0&&advR>0&&rows.some(function(r){return r.amt>0&&Math.abs(r.amt-num(r.x.gross))<=1}))gen.push({sev:3,err:'الدفعة المقدمة ('+fmt(adv)+') محسوبة إيرادًا، والتحصيل مسجّل بإجمالي المستخلص قبل خصم استرداد المقدم',why:'المقدم يُحسب إيرادًا مرتين',ok:'سجّل التحصيل بصافي المستخلص، أو اعتبر المقدم التزامًا لا إيرادًا'});
 return{rows:rows,gross:r2(G),net:r2(NT),cash:r2(CA),freeN:free.length,free:r2(FR),adv:r2(adv),ret:r2(ret),gen:gen}}
function ecReconCard(pid){var R=ecRevRecon(pid);if(!R.rows.length&&!R.freeN)return'';var W=R.gen.slice();R.rows.forEach(function(r){r.N.forEach(function(n){W.push(Object.assign({x:r.x},n))})});W.sort(function(a,b){return b.sev-a.sev});
 return'<div class="card"><h3>المستخلص مقابل المقبوض الفعلي</h3><div class="hint"><b>الخطأ:</b> مقارنة قيمة المستخلص بالمبلغ الذي دخل البنك مباشرة ← <b>لماذا يضر:</b> الفرق بينهما خصومات (استرداد مقدم، محتجز، ضريبة 1%، تأمينات) وإن سُجّلت مرتين أو بنسبة افتراضية لم يخصمها العميل يظهر فرق لا تعرف سببه ← <b>الصحيح:</b> قيمة الأعمال − الخصومات المكتوبة على المستخلص = الصافي = ما دخل البنك، وكل تحصيل مربوط بمستخلصه.</div>'+
  '<div class="grid g4">'+kpi('قيمة الأعمال في المستخلصات',fmt(R.gross))+kpi('الصافي المستحق بعد الخصومات',fmt(R.net),'الخصومات '+fmt(R.gross-R.net))+kpi('المقبوض المربوط بمستخلصات',fmt(R.cash),R.net?'الفرق '+fmt(R.net-R.cash):'',Math.abs(R.net-R.cash)>1?'warn':'')+kpi('مقبوض غير مربوط',fmt(R.free),fmt(R.freeN)+' تحصيل',R.freeN?'warn':'')+'</div>'+
  tbl([{h:'المستخلص'},{h:'قيمة الأعمال',n:1},{h:'مقدم',n:1},{h:'محتجز',n:1},{h:'ضرائب وتأمينات',n:1},{h:'الصافي',n:1},{h:'المقبوض',n:1},{h:'الفرق',n:1}],R.rows.map(function(r){var x=r.x,df=r2(num(x.net)-r.cash);return{a:'txEdit',p:x.id,c:[h((proj(x.project_id)||{}).name||'')+' — '+h(x.no||'')+' <small class="mut">'+h(x.date||'')+'</small>',fmt(x.gross),fmt(r.d.adv),fmt(r.d.ret),fmt(r.d.tax+r.d.cl+r.d.oth),fmt(x.net),fmt(r.cash)+(r.wh?'<br><small class="mut">بعد استقطاع '+fmt(r.wh)+' على التحصيل</small>':''),'<span class="'+(Math.abs(df)>1&&r.cash?'warn':'')+'">'+(r.cash||!num(x.net)?fmt(df):'لم يُحصَّل')+'</span>']}}),{empty:'لا توجد مستخلصات'})+
  (W.length?'<div class="hint w" style="margin-top:10px">'+W.slice(0,25).map(function(w){return'<b>'+(w.x?h(w.x.no||'')+' '+h(w.x.date||'')+': ':'')+'</b>الخطأ: '+h(w.err)+' ← لماذا: '+h(w.why)+' ← الصحيح: '+h(w.ok)}).join('<br>')+'</div>':'')+'</div>'}

/* ===== حفظ التصنيف ===== */
async function ecApply(id,nat,att){var t=S.txs.filter(function(x){return x.id===id})[0];if(!t)return false;var o=Object.assign({},t);
 if(nat)o.cls_nature=nat;else delete o.cls_nature;if(att)o.cls_attach=att;else delete o.cls_attach;
 if(att==='none'||att==='co'||att==='ind'||att==='proj'){if(att!=='proj')delete o.boq_id}
 if(o.type==='expense'){if(att==='item'||att==='proj'||(nat&&EC_NAT[nat]&&EC_NAT[nat].a!=='ind'))delete o.indirect;else if(att==='ind')o.indirect=1}
 var ok=await saveTx(o,t);if(typeof perfClear==='function')perfClear();return ok!==false}
function ecFlt(){return S.lf.ec=S.lf.ec||{}}
function ecRows(pid){var R=[];TX().forEach(function(t){if(pid&&t.project_id!==pid)return;if(t.type==='revenue'||t.type==='transfer'||t.type==='payment')return;var tot=costOf(t);if(!tot&&!(t.type==='expense'&&num(t.amount)))return;
 var L=(t.type==='sub'||t.type==='purchase')&&t.lines&&t.lines.length?t.lines:[null];var parts=L.map(function(l){return l?(t.type==='sub'?(num(l.qty)-num(l.qty_prev))*num(l.price):lineVal(l)):(t.type==='expense'?num(t.amount):tot)});var ps=sum(parts,function(x){return x});
 L.forEach(function(l,i){var c=ecOf(t,l);if(!c)return;var v=L.length===1?(t.type==='expense'?num(t.amount):tot):(ps?parts[i]*tot/ps:0);R.push({t:t,l:l,c:c,v:r2(v)})})});return R}
VIEWS.expcls=function(){var f=ecFlt();if(f.p&&!proj(f.p))f.p='';var R=ecRows(f.p||'');
 var M={},A={};R.forEach(function(r){var k=r.c.nat;M[k]=M[k]||{n:0,v:0,item:0,proj:0,ind:0,co:0,none:0};M[k].n++;M[k].v+=r.v;M[k][r.c.att]=(M[k][r.c.att]||0)+r.v;A[r.c.att]=(A[r.c.att]||0)+r.v});
 var W=[];var seen={};R.forEach(function(r){if(seen[r.t.id])return;seen[r.t.id]=1;ecWarn(r.t).forEach(function(w){W.push({t:r.t,w:w})})});
 if(f.sev)W=W.filter(function(o){return o.w.sev>=+f.sev});W.sort(function(a,b){return b.w.sev-a.w.sev||num(b.t.amount||b.t.gross)-num(a.t.amount||a.t.gross)});
 var wv=0;var wByCode={};W.forEach(function(o){var c=o.w.code;wByCode[c]=wByCode[c]||{n:0,v:0};wByCode[c].n++;var v=o.t.type==='expense'?num(o.t.amount):costOf(o.t);wByCode[c].v+=v;wv+=v});
 var fl='<div class="flt noprint"><label>المشروع<select data-f="ec.p">'+projOpts(f.p||'','كل المشاريع')+'</select></label><label>التنبيهات<select data-f="ec.sev"><option value="">كلها</option><option value="2"'+(f.sev==='2'?' selected':'')+'>المهمة فقط</option></select></label></div>';
 var tot=sum(R,function(r){return r.v});
 var k='<div class="grid g4">'+kpi('مباشر على البنود',fmt(A.item||0),pctS(A.item,tot))+kpi('مباشر على المشروع (عام)',fmt(A.proj||0),pctS(A.proj,tot))+kpi('غير مباشر للموقع',fmt(A.ind||0),pctS(A.ind,tot))+kpi('لا يُحمَّل / عمومي',fmt((A.none||0)+(A.co||0)),pctS((A.none||0)+(A.co||0),tot),(A.none?'warn':''))+'</div>';
 var hint='<div class="hint" style="margin-top:10px"><b>الخطأ:</b> كل مصروف عهدة يُحسب «غير مباشر» حتى لو كان سيراميك لبند معين، وكل كشف مقاول يُحسب «مقاول باطن» حتى لو فيه توريد أسمنت ← <b>لماذا يضر:</b> تكلفة البند تظهر أقل من حقيقتها والمصروفات العامة أكبر، فيبدو البند رابحًا وهو خاسر ← <b>الصحيح:</b> لكل مصروف طبيعة (خامات / مصنعيات / توريد وتركيب / عمالة / معدات / تشغيل موقع) وجهة تحميل (البند / المشروع عامة / غير مباشر / الشركة). التطبيق يقترح، وأنت تعتمد أو تغيّر. لا شيء إجباري.</div>';
 var t1='<div class="card"><h3>التوزيع حسب طبيعة المصروف</h3>'+tbl([{h:'الطبيعة'},{h:'سطور',n:1},{h:'القيمة',n:1},{h:'على البند',n:1},{h:'على المشروع',n:1},{h:'غير مباشر',n:1},{h:'شركة / لا يُحمَّل',n:1}],EC_NAT_ORDER.filter(function(k){return M[k]}).map(function(k){var m=M[k];return{c:['<b>'+h(EC_NAT[k].n)+'</b><br><small class="mut">'+h(EC_NAT[k].d)+'</small>',fmt(m.n),'<b>'+fmt(m.v)+'</b>',fmt(m.item||0),fmt(m.proj||0),fmt(m.ind||0),fmt((m.co||0)+(m.none||0))]}}),{empty:'لا توجد مصروفات'})+'</div>';
 var codeN={conpay:'دفعة لمقاول من العهدة',ind:'مصروف مباشر مسجّل غير مباشر',notexp:'ليس مصروفًا ومحمّل على المشروع',asset:'أصل محمّل على مشروع واحد',submat:'توريد خامات داخل كشف مقاول',nobid:'يخص بندًا وغير مربوط',unk:'نوعه غير معروف'};
 var t0=W.length?'<div class="card"><h3>أخطاء التصنيف المحتملة</h3>'+tbl([{h:'النوع'},{h:'عدد',n:1},{h:'القيمة',n:1}],Object.keys(wByCode).map(function(c){return{c:[h(codeN[c]||c),fmt(wByCode[c].n),fmt(wByCode[c].v)]}}))+'<div class="flt noprint" style="margin-top:8px"><button class="btn p" data-a="ecFixAll" data-p="'+h(f.p||'')+'">اعتمد كل الاقتراحات ('+fmt(W.filter(function(o){return o.w.fix}).length)+')</button><small class="mut">كل سطر يمكن تغييره بعد ذلك. لا يحذف ولا يغيّر أي مبلغ.</small></div></div>':'';
 var t2='<div class="card"><h3>المراجعة سطرًا سطرًا'+(W.length>150?' (أول 150)':'')+'</h3>'+tbl([{h:'التاريخ'},{h:'المشروع'},{h:'البيان'},{h:'المبلغ',n:1},{h:'الخطأ ← الصحيح'},{h:''}],W.slice(0,150).map(function(o){var t=o.t,w=o.w;return{c:[t.date||'',h((proj(t.project_id)||{}).name||'—'),h(String(t.desc||t.category||'').slice(0,70)),fmt(t.type==='expense'?t.amount:costOf(t)),'<span class="'+(w.sev>=3?'bad':w.sev>=2?'warn':'mut')+'">'+h(w.err)+'</span><br><small>لماذا: '+h(w.why)+' ← الصحيح: '+h(w.ok)+'</small>','<span class="noprint">'+(w.fix?'<button class="btn sm p" data-a="ecFix" data-p="'+h(t.id)+'|'+w.fix.nature+'|'+w.fix.attach+'">اعتمد</button> ':'')+'<button class="btn sm" data-a="ecEdit" data-p="'+h(t.id)+'">✎</button></span>']}}),{empty:'لا توجد أخطاء تصنيف محتملة'})+'</div>';
 var RV=TX().filter(function(t){return t.type==='revenue'&&(!f.p||t.project_id===f.p)}),RM={},RW=[];RV.forEach(function(t){var g=ecRevOf(t);RM[g]=RM[g]||{n:0,v:0};RM[g].n++;RM[g].v+=num(t.amount);ecRevWarn(t).forEach(function(w){RW.push({t:t,w:w})})});
 var t3='<div class="card"><h3>تصنيف الإيرادات</h3><div class="hint"><b>الخطأ:</b> كل مقبوض من العميل يُحسب إيرادًا ← <b>لماذا يضر:</b> الدفعة المقدمة ورد المحتجز ورد التأمين ليست إيرادًا جديدًا فتظهر الأرباح أعلى من الحقيقة ← <b>الصحيح:</b> إيراد العقد = المستخلصات (أصلية وإضافية وختامي) + فروق الأسعار. الدفعة المقدمة التزام يُستهلك، والمحتجز يُحسب مع مستخلصه، ورد التأمين استرداد.</div>'+tbl([{h:'النوع'},{h:'يُحسب إيرادًا؟'},{h:'حركات',n:1},{h:'القيمة',n:1}],Object.keys(EC_REV).filter(function(k){return RM[k]}).map(function(k){return{c:['<b>'+h(EC_REV[k].n)+'</b><br><small class="mut">'+h(EC_REV[k].d)+'</small>',EC_REV[k].rev?'نعم':'<span class="warn">لا</span>',fmt(RM[k].n),fmt(RM[k].v)]}}),{empty:'لا توجد إيرادات'})+
  (RW.length?'<div class="hint w" style="margin-top:10px">'+RW.slice(0,20).map(function(o){return'<b>'+h(o.t.date||'')+' — '+fmt(o.t.amount)+'</b>: الخطأ: '+h(o.w.err)+' ← لماذا: '+h(o.w.why)+' ← الصحيح: '+h(o.w.ok)+(o.w.fix?' <button class="btn sm noprint" data-a="ecRevFix" data-p="'+h(o.t.id)+'|'+o.w.fix+'">اعتمد</button>':'')}).join('<br>')+'</div>':'')+'</div>';
 return pg('تصنيف المصروفات والإيرادات','هل المصروف خامة أم مصنعية أم توريد وتركيب؟ وعلى البند أم على المشروع أم غير مباشر؟ وهل المقبوض = صافي المستخلص؟',fl+k+hint+t0+t1+t2+t3+ecReconCard(f.p||''))};
function pctS(a,b){return b?Math.round(num(a)/b*100)+'%':''}
ACT.ecFix=async function(p){var a=String(p).split('|');if(await ecApply(a[0],a[1],a[2])){render();toast('صُنّف: '+(EC_NAT[a[1]]||{}).n+' — '+EC_ATT[a[2]])}};
ACT.ecFixAll=async function(pid){var W=[],seen={};ecRows(pid||'').forEach(function(r){if(seen[r.t.id])return;seen[r.t.id]=1;var w=ecWarn(r.t).filter(function(x){return x.fix})[0];if(w)W.push({t:r.t,f:w.fix})});
 if(!W.length){toast('لا توجد اقتراحات');return}if(!confirm('اعتماد '+W.length+' اقتراح تصنيف؟\nالخطأ: مصروفات في غير مكانها ← لماذا: تكلفة البنود والمصروفات العامة غير صحيحة ← الصحيح: يُحفظ التصنيف على كل سطر ولا يتغيّر أي مبلغ، وتقدر تغيّر أي سطر بعد ذلك.'))return;
 var B=[];W.forEach(function(o){var t=o.t,x=Object.assign({},t);x.cls_nature=o.f.nature;x.cls_attach=o.f.attach;if(o.f.attach!=='item'&&o.f.attach!=='proj')delete x.boq_id;if(x.type==='expense'){if(o.f.attach==='ind')x.indirect=1;else delete x.indirect}x.updated=new Date().toISOString();B.push(x)});
 if(await dbSetMany('txs',B)){B.forEach(function(x){for(var i=0;i<S.txs.length;i++)if(S.txs[i].id===x.id){S.txs[i]=x;break}});if(typeof perfClear==='function')perfClear();render();toast('صُنّف '+B.length+' سطر')}else toast('تعذّر الحفظ — لم يتغيّر شيء')};
ACT.ecEdit=function(id){var t=S.txs.filter(function(x){return x.id===id})[0];if(!t)return;var c=ecOf(t,null)||{};
 modal('تصنيف المصروف','<div class="hint">'+h(t.desc||t.category||'')+' — <b>'+fmt(t.type==='expense'?t.amount:costOf(t))+'</b><br>الاقتراح: '+h((EC_NAT[c.guess&&c.guess.nat]||{}).n||'—')+(c.guess&&c.guess.why?' (لأن النص فيه «'+h(c.guess.why)+'»)':'')+'</div><div class="fg">'+
  fld('طبيعة المصروف (اتركه فارغًا للاقتراح)','<select id="ec_n"><option value="">— الاقتراح —</option>'+EC_NAT_ORDER.map(function(k){return'<option value="'+k+'"'+(t.cls_nature===k?' selected':'')+'>'+h(EC_NAT[k].n)+'</option>'}).join('')+'</select>','full')+
  fld('على من يُحمَّل (اختياري)','<select id="ec_a"><option value="">— حسب الطبيعة —</option>'+Object.keys(EC_ATT).map(function(k){return'<option value="'+k+'"'+(t.cls_attach===k?' selected':'')+'>'+h(EC_ATT[k])+'</option>'}).join('')+'</select>','full')+'</div>'+
  (t.project_id&&typeof expBoqCell==='function'&&(t.type==='expense'||t.type==='stock')?'<div class="flt"><button class="btn" type="button" data-a="expBoq" data-p="'+h(t.id)+'">ربط ببند المقايسة</button></div>':''),
  {saveLabel:'حفظ',save:async function(){if(await ecApply(id,v$('ec_n'),v$('ec_a'))){closeModal();render();toast('حُفظ التصنيف')}return false}})};
ACT.ecRevFix=async function(p){var a=String(p).split('|'),t=S.txs.filter(function(x){return x.id===a[0]})[0];if(!t)return;var o=Object.assign({},t);o.cls_rev=a[1];if(EC_REV[a[1]]&&EC_REV[a[1]].k&&(S.cfg.rcats||[]).indexOf(EC_REV[a[1]].k)>=0)o.kind=EC_REV[a[1]].k;if(await saveTx(o,t)!==false){if(typeof perfClear==='function')perfClear();render();toast('صُنّف الإيراد: '+EC_REV[a[1]].n)}};
MENU.push(['expcls','🏷️','تصنيف المصروفات والإيرادات','fin','hide']);
(function(){if(typeof HUBS!=='undefined'){var hb=HUBS.filter(function(x){return x.id==='h7'})[0];if(hb&&hb.v.indexOf('expcls')<0){var at=hb.v.indexOf('costnorms');hb.v.splice(at>=0?at+1:hb.v.length,0,'expcls')}}if(typeof HUB_SHORT!=='undefined')HUB_SHORT.expcls='تصنيف المصروفات'})();
/* صفحة التكاليف: المجموعة حسب الطبيعة (الخامات المشتراة بالعهدة تظهر خامات لا غير مباشر). المجموع لا يتغير. */
(function(){if(typeof costAtoms!=='function')return;var _ca=costAtoms;costAtoms=function(f){var A=_ca.apply(this,arguments);try{A.forEach(function(a){var t=a.t;if(!t||t.type==='revenue')return;if(t.type==='expense'&&!t.payroll_id){var g=ecGroup(t,null);if(g&&g!=='مصروفات غير مباشرة'){a.group=g==='خامات'?'مشتريات':g;a.sub=(EC_NAT[ecOf(t,null).nat]||{}).n||a.sub}}else if(t.type==='sub'&&a.ref&&a.ref.i!=null){var l=(t.lines||[])[a.ref.i],c=ecOf(t,l);if(c&&c.nat==='mat')a.group='مشتريات'}})}catch(e){}return A}})();
/* تنبيه عند الحفظ — لا يمنع */
(function(){if(typeof saveTx!=='function')return;var _s=saveTx;saveTx=async function(o){var r=await _s.apply(this,arguments);try{if(r!==false&&!o.cls_nature){var W=(o.type==='revenue'?ecRevWarn(o):ecWarn(o)).filter(function(w){return w.sev>=2});if(W.length)toast('🏷️ '+W[0].err+' ← '+W[0].ok)}}catch(e){}return r}})();
(function(){if(typeof acAll!=='function')return;var _ac=acAll;acAll=function(){var o=_ac.apply(this,arguments);try{var n=0;TX().forEach(function(t){if(ecWarn(t).some(function(w){return w.sev>=2}))n++});if(n)o.push({sev:2,cat:'تصنيف المصروفات',msg:n+' مصروف تصنيفه غالبًا خطأ (خامات مسجّلة غير مباشر، سلف أو دفعات مقاولين محمّلة تكلفة…)',go:'expcls'})}catch(e){}return o}})();
