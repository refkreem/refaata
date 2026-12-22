// التصنيف الدقيق للمصروفات والإيرادات: طبيعة المصروف + جهة التحميل، اقتراح وتنبيه بلا منع، المجموع لا يتغير
const { chromium } = require('playwright');
const path = require('path');
let P = 0, F = 0; const T = (n, c, x) => { if (c) { P++; console.log('✓', n) } else { F++; console.log('✗', n, x === undefined ? '' : JSON.stringify(x)) } };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  pg.on('pageerror', e => { F++; console.log('PAGEERR', e.message) }); pg.on('dialog', d => d.accept());
  await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/, r => r.abort());
  await pg.goto('file://' + path.resolve(__dirname, '../index.html')); await pg.waitForFunction(() => window.S && S.db);
  const ev = (f, a) => pg.evaluate(f, a);
  const g = (txt, k) => ev(([a, b]) => ecGuess(a, b).nat, [txt, k || 'exp']);
  // طبيعة المصروف من نصه (أمثلة من مصروفاتك الحقيقية)
  T('شراء سيراميك بالعهدة = خامات', await g('توريد سيراميك') === 'mat');
  T('لوحة كهرباء 12 خط = خامات', await g('شراء لوحة كهرباء 12 خط صغيرة') === 'mat');
  T('ضيافة = تشغيل موقع', await g('ضيافة عمال ومهندسين') === 'site');
  T('إكرامية الأمن = إكراميات ومدفوعات لجهات', await g('اكرامية الامن مكتب العميد') === 'gift');
  T('إكرامية تحميل = نقل لا إكرامية', await g('اكرامية تحميل سيراميك') === 'trans');
  T('سلفة عامل = ليست تكلفة', await g('سلفة عامل ياسر') === 'adv');
  T('مزيل صدأ يُخصم من مقاول الدهانات = يُخصم من مقاول', await g('مزيل للصد يتم الخصم من مقاول الدهانات') === 'charge');
  T('يوميات عمال بالعهدة = عمالة يومية', await g('يوميات عمال من السوق') === 'daily');
  T('صيانة هلتي = معدات', await g('صيانة هلتي') === 'equip');
  T('لاب توب = أصل', await g('توريد2لاب توب') === 'asset');
  T('صيانة الكمبيوتر ليست أصلًا', await g('صيانة الكمبيوتر') !== 'asset');
  T('توريد وتركيب ماكينة باب = توريد وتركيب (لا تبرع)', await g('توريد وتركيب ماكينة باب زجاج باب غرفة التبرعات') === 'si');
  T('كشف مقاول: تركيب سيراميك = مصنعيات', await g('تركيب سيرامك حاوئط والارضيات', 'sub') === 'lab');
  T('كشف مقاول: توريد وتركيب حديد = توريد وتركيب', await g('دفعة من حساب توريد وتركيب حديد كمر', 'sub') === 'si');
  T('كشف مقاول: توريد اسمنت = خامات', await g('توريد اسمنت — كشف مبني 1و2', 'sub') === 'mat');
  T('كشف مقاول: اعمال دهانات = مصنعيات', await g('اعمال دهانات الحوائط والاسقف', 'sub') === 'lab');
  T('كشف مقاول: نقل مخلفات = نقل', await g('نقله مخلفات', 'sub') === 'trans');
  await ev(() => {
    S.projects.push({ id: 'p1', name: 'مشروع اختبار', value: 1000000, boq: [{ id: 'b1', code: '1', name: 'تركيب سيراميك أرضيات', unit: 'م2', qty: 100, price: 300, group: 'أعمال تبليطات' }, { id: 'b2', code: '2', name: 'أعمال كهرباء', unit: 'نقطة', qty: 10, price: 400, group: 'أعمال كهربائية' }] });
    S.cfg.contractors.push({ id: 'c1', name: 'خلف تركيب سيراميك' });
    const base = { status: 'approved', project_id: 'p1', date: '2026-12-01' };
    S.txs.push(Object.assign({ id: 'e1', type: 'expense', amount: 47600, category: 'مصروفات موقع', desc: 'توريد سيراميك', indirect: 1 }, base));
    S.txs.push(Object.assign({ id: 'e2', type: 'expense', amount: 1500, category: 'ضيافة وبوفيه', desc: 'ضيافة' }, base));
    S.txs.push(Object.assign({ id: 'e3', type: 'expense', amount: 450, category: 'مصروفات موقع', desc: 'سلفة عامل ياسر' }, base));
    S.txs.push(Object.assign({ id: 's1', type: 'sub', party_id: 'c1', lines: [{ boq_id: 'b1', name: 'تركيب سيراميك', qty: 100, qty_prev: 0, price: 100 }, { name: 'توريد اسمنت', qty: 1, qty_prev: 0, price: 4500 }], gross: 14500, prior_paid: 0, net: 14500 }, base));
    perfClear && perfClear()
  });
  const c1 = await ev(() => { const c = ecOf(S.txs.find(t => t.id === 'e1')); return [c.nat, c.att, c.trade] });
  T('سيراميك بالعهدة: خامات، على البند (حرفة التبليطات)', c1[0] === 'mat' && c1[1] === 'item' && c1[2] === 'أعمال تبليطات', c1);
  const w1 = await ev(() => ecWarn(S.txs.find(t => t.id === 'e1')).map(w => w.code));
  T('تنبيه: خامات مسجّلة غير مباشر', w1.includes('ind'), w1);
  T('الضيافة لا تنبيه', (await ev(() => ecWarn(S.txs.find(t => t.id === 'e2')).length)) === 0);
  T('السلفة محمّلة تكلفة ⇒ تنبيه حرج', await ev(() => ecWarn(S.txs.find(t => t.id === 'e3')).some(w => w.code === 'notexp' && w.sev === 3)));
  T('توريد أسمنت داخل كشف مقاول ⇒ تنبيه', await ev(() => ecWarn(S.txs.find(t => t.id === 's1')).some(w => w.code === 'submat')));
  // صفحة التكاليف: الخامات تظهر خامات والمجموع ثابت
  const before = await ev(() => sum(TX().filter(t => t.project_id === 'p1'), t => costOf(t)));
  const at = await ev(() => { const A = costAtoms({ project: 'p1' }); return { tot: sum(A, a => a.amount), e1: A.find(a => a.t.id === 'e1').group, e2: A.find(a => a.t.id === 'e2').group, s1m: A.filter(a => a.t.id === 's1').map(a => a.group) } });
  T('مجموع التكاليف لم يتغير', Math.abs(at.tot - before) < 0.01, [at.tot, before]);
  T('سيراميك العهدة في «مشتريات» لا «غير مباشرة»', at.e1 === 'مشتريات', at);
  T('الضيافة تبقى «مصروفات غير مباشرة»', at.e2 === 'مصروفات غير مباشرة', at);
  T('سطر الأسمنت في كشف المقاول يظهر «مشتريات»', at.s1m.includes('مشتريات') && at.s1m.includes('مقاولو باطن'), at.s1m);
  // اعتماد الاقتراح: لا يغير المبلغ، يغلب الاقتراح، والتنبيه يختفي
  await ev(async () => await ecApply('e1', 'mat', 'item'));
  const e1 = await ev(() => S.txs.find(t => t.id === 'e1'));
  T('الاعتماد حفظ الطبيعة والتحميل ولم يغيّر المبلغ', e1.cls_nature === 'mat' && e1.cls_attach === 'item' && e1.amount === 47600 && !e1.indirect, e1);
  T('بعد الاعتماد لا تنبيه', (await ev(() => ecWarn(S.txs.find(t => t.id === 'e1')).length)) === 0);
  await ev(async () => await ecApply('e2', 'site', 'proj'));
  T('الاختيار اليدوي يغلب الاقتراح', await ev(() => ecOf(S.txs.find(t => t.id === 'e2')).att) === 'proj');
  await ev(async () => await ecApply('e2', '', ''));
  T('مسح الاختيار يرجع للاقتراح', await ev(() => { const t = S.txs.find(t => t.id === 'e2'); return !t.cls_nature && ecOf(t).att === 'ind' }));
  // البند: توريد وتركيب + خامات لنفس البند = تكرار محتمل
  await ev(() => { S.cfg.contractors.push({ id: 'c2', name: 'حداد' }); S.txs.push({ id: 's2', type: 'sub', status: 'approved', project_id: 'p1', date: '2026-12-02', party_id: 'c2', lines: [{ boq_id: 'b2', name: 'توريد وتركيب لوحة كهرباء', qty: 1, qty_prev: 0, price: 9000 }], gross: 9000, prior_paid: 0 }); S.txs.push({ id: 'e4', type: 'expense', status: 'approved', project_id: 'p1', date: '2026-12-03', amount: 2000, desc: 'لوحة كهرباء', boq_id: 'b2' }); perfClear && perfClear() });
  const ic = await ev(() => ecItemCheck('p1', 'b2'));
  T('بند فيه توريد وتركيب وخامات ⇒ تنبيه تكرار', ic.si === 9000 && ic.mat === 2000 && ic.N.length === 1, ic);
  // الإيرادات
  T('دفعة مقدمة ليست إيرادًا', await ev(() => EC_REV[ecRevGuess({ type: 'revenue', kind: 'مستخلص جاري', desc: 'دفعة مقدمة 10%' })].rev === 0));
  T('رد تأمين ابتدائي ليس إيرادًا', await ev(() => ecRevGuess({ type: 'revenue', desc: 'رد تامين ابتدائي' })) === 'bond');
  T('أعمال إضافية', await ev(() => ecRevGuess({ type: 'revenue', project_id: 'p1', desc: 'مستخلص اعمال اضافية' })) === 'var');
  T('مستخلص عادي = أعمال أصلية', await ev(() => ecRevGuess({ type: 'revenue', project_id: 'p1', kind: 'مستخلص جاري', desc: 'مستخلص رقم 3' })) === 'ipc');
  T('مستخلص جاري مكتوب «دفعة مقدمة» ⇒ تنبيه', await ev(() => ecRevWarn({ type: 'revenue', project_id: 'p1', kind: 'مستخلص جاري', desc: 'دفعة مقدمة', amount: 100000 }).length) === 1);
  // المستخلص مقابل المقبوض
  await ev(() => {
    S.txs.push({ id: 'i1', type: 'ipc', status: 'approved', project_id: 'p1', date: '2026-11-01', no: '1', gross: 300000, adv_recov: 30000, ret_pct: 5, ret_amt: 15000, tax_pct: 2, tax_amt: 6000, other_ded: 1000, net: 248000 });
    S.txs.push({ id: 'r1', type: 'revenue', status: 'approved', project_id: 'p1', date: '2026-11-10', kind: 'مستخلص جاري', ipc_id: 'i1', amount: 248000, wh: [{ k: 'tax', amt: 2480 }, { k: 'ret', amt: 12400 }] });
    S.txs.push({ id: 'i2', type: 'ipc', status: 'approved', project_id: 'p1', date: '2026-12-01', no: '2', gross: 100000, adv_recov: 0, ret_amt: 0, tax_amt: 0, other_ded: 0, net: 100000 });
    S.txs.push({ id: 'r2', type: 'revenue', status: 'approved', project_id: 'p1', date: '2026-12-10', kind: 'مستخلص جاري', ipc_id: 'i2', amount: 99000, wh: [] });
    S.txs.push({ id: 'r3', type: 'revenue', status: 'approved', project_id: 'p1', date: '2026-12-12', kind: 'مستخلص جاري', amount: 5000, wh: [] }); perfClear && perfClear()
  });
  const rc = await ev(() => { const R = ecRevRecon('p1'); return { g: R.gross, n: R.net, c: R.cash, f: R.freeN, e1: R.rows[0].N.map(n => n.err), e2: R.rows[1].N.map(n => n.err), gen: R.gen.length } });
  T('المطابقة: قيمة الأعمال 400,000 والصافي 348,000', rc.g === 400000 && rc.n === 348000, rc);
  T('استقطاع مكرر على المستخلص والتحصيل ⇒ تنبيه', rc.e1.some(e => e.includes('مكرر')), rc.e1);
  T('المقبوض أقل بـ 1,000 = ضريبة 1% الافتراضية', rc.e2.some(e => e.includes('1,000') && e.includes('1%')), rc.e2);
  T('تحصيل غير مربوط بمستخلص ⇒ تنبيه', rc.f === 1 && rc.gen >= 1, rc);
  T('بطاقة المطابقة تظهر في الشاشة', (await ev(() => VIEWS.expcls())).includes('المستخلص مقابل المقبوض الفعلي'));
  // قواعد صُحّحت من مراجعة سجل المستخدم الحقيقي
  T('قيمة مضافة ⇒ ضرائب غير مستردة لا «تشغيل موقع»', await ev(() => ecGuess('تامينات وضرائب قيمه مضافه عملية طوارئ', 'exp').nat) === 'tax');
  T('نسبة من الراتب (مرتبات) ⇒ مرتبات محمّلة لا «إكراميات»', await ev(() => ecGuess('مرتبات نسبة تساوى راتب إدارة الموقع', 'exp').nat) === 'pay');
  T('«قاعدة بلدي» ليست «عدة» معدات', await ev(() => ecGuess('شراء عدد 38 قاعدة بلدى صينى', 'pur').nat) === 'mat');
  T('«باقي حساب النجف» في فاتورة مورد ⇒ خامات لا دفعة مقاول', await ev(() => ecGuess('فاتورة باقي حساب النجف', 'pur').nat) === 'mat');
  T('لا خصم افتراضي 1% و3.6% على مستخلص جديد', await ev(() => { const d = ipcDedDefaults(); return d.every(x => !num(x.pct)) }));
  // الشاشة تعمل والحفظ لا يُمنع
  const html = await ev(() => { S.lf.ec = { p: 'p1' }; return VIEWS.expcls() });
  T('شاشة التصنيف تُعرض', html.includes('التوزيع حسب طبيعة المصروف') && html.includes('تصنيف الإيرادات'));
  const n0 = await ev(() => S.txs.length);
  const ok = await ev(async () => await saveTx({ type: 'expense', project_id: 'p1', date: '2026-12-05', amount: 300, category: 'مصروفات موقع', desc: 'سلفة عامل' }));
  T('الحفظ تم رغم التنبيه', ok !== false && (await ev(() => S.txs.length)) >= n0);
  T('الشاشة في القائمة', await ev(() => MENU.some(m => m[0] === 'expcls')));
  console.log('نجح', P, 'فشل', F); await b.close(); process.exit(F ? 1 : 0)
})();
