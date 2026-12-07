// فهرس الأكواد: كود لكل مورد/عميل/بند مصروف/نوع إيراد/مقاول/عامل/موظف، بلا تكرار ولا تغيير لكود موجود
const { chromium } = require('playwright'); const path = require('path');
let ok = 0, bad = 0; const T = (n, c, x) => { if (c) { ok++; console.log('  ✔', n) } else { bad++; console.log('  ✘', n, x === undefined ? '' : JSON.stringify(x)) } };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); pg.on('pageerror', e => { bad++; console.log('PAGEERR', e.message) }); pg.on('dialog', d => d.accept('م-777'));
  await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/, r => r.abort());
  await pg.goto('file://' + path.resolve(__dirname, '../index.html')); await pg.waitForFunction(() => window.S && S.db);
  const ev = (f, a) => pg.evaluate(f, a);
  await ev(() => { S.projects = [{ id: 'p1', name: 'مشروع أ', code: '26-1', boq: [] }]; S.cfg.contractors = [{ id: 'c1', name: 'مقاول 1', code: 'م-005' }, { id: 'c2', name: 'مقاول 2' }]; S.cfg.suppliers = ['مورد أ', 'مورد ب']; S.cfg.workers = [{ name: 'سعيد' }]; S.cfg.staff = [{ name: 'منى' }]; S.cfg.customers = [{ id: 'u1', name: 'جامعة' }]; });
  const ch = await ev(() => allCodes()); const R = await ev(() => codeRows().map(r => r.k + ':' + r.code));
  T('أُعطي كود لكل جهة', ch === true && R.every(x => !/:$/.test(x)), R);
  T('الكود الموجود لا يتغير والتالي يكمل التسلسل', R.includes('con:م-005') && R.includes('con:م-006'), R);
  T('موردان بكودين مختلفين', R.includes('sup:ر-001') && R.includes('sup:ر-002'), R);
  T('عميل ومصروف وإيراد', R.includes('cus:ك-001') && R.some(x => /^exp:ص-001/.test(x)) && R.some(x => /^rev:إ-001/.test(x)), R);
  T('إعادة التشغيل لا تغيّر شيئًا', (await ev(() => allCodes())) === false);
  await ev(() => go('codes')); await pg.waitForTimeout(200);
  T('الشاشة تعرض الأكواد', await ev(() => document.body.innerText.includes('ر-002') && document.body.innerText.includes('فهرس الأكواد')));
  await ev(() => ACT.codeEdit('con|c2')); await pg.waitForTimeout(150);
  T('تعديل الكود يدويًا', await ev(() => S.cfg.contractors[1].code) === 'م-777');
  await ev(() => ACT.codeEdit('con|c1')); await pg.waitForTimeout(150);
  T('كود مكرر مرفوض', await ev(() => S.cfg.contractors[0].code) === 'م-005');
  // ترقيم الأقسام وميزان المراجعة
  await ev(() => { S.accounts = [{ id: 'k1', name: 'الخزينة', kind: 'cash', opening: 100000 }]; S.projects = [{ id: 'p1', name: 'مشروع أ', code: '26-1', boq: [{ id: 'b1', name: 'بند دهان', group: 'أعمال دهانات', qty: 10, price: 100, unit: 'م2' }, { id: 'b2', name: 'بند مباني', group: 'أعمال مباني', qty: 5, price: 200, unit: 'م3' }] }]; S.txs = []; allCodes(); });
  await ev(() => { saveTx({ type: 'purchase', date: '2026-10-01', status: 'approved', project_id: 'p1', supplier: 'مورد أ', invoice: '1', cat: 'مواد', lines: [{ item: 'دهان', qty: 1, price: 3000, boq_id: 'b1' }, { item: 'طوب', qty: 1, price: 2000, boq_id: 'b2' }, { item: 'متفرقات', qty: 1, price: 500 }], total: 5500, paid: 5500, account_id: 'k1' }) });
  const tb = await ev(() => { const r = REPS.tb.run({}); return { cols: r.cols.length, rows: r.rows.map(x => (x.c || x).join('|')) } });
  const row = c => tb.rows.find(x => x.indexOf(c) === 0 || x.indexOf('|' + c) > 0);
  T('أقسام المقايسة لها أكواد 54xx', await ev(() => Object.values(S.cfg.secCodes).every(c => /^54\d\d$/.test(c)) && S.cfg.secCodes['أعمال دهانات'] !== S.cfg.secCodes['أعمال مباني']));
  const dc = await ev(() => S.cfg.secCodes['أعمال دهانات']), mc = await ev(() => S.cfg.secCodes['أعمال مباني']);
  T('ميزان المراجعة يعرض تكلفة قسم الدهانات 3000', tb.rows.some(x => x.indexOf(dc + '|') === 0 && /\|3000$/.test(x)), tb.rows.slice(-6));
  T('قسم المباني 2000 وغير الموزع 500', tb.rows.some(x => x.indexOf(mc + '|') === 0 && /\|2000$/.test(x)) && tb.rows.some(x => x.indexOf('5499|') === 0 && /\|500$/.test(x)), tb.rows.slice(-6));
  T('إجمالي الأقسام = 5500', tb.rows.some(x => /إجمالي تكلفة الأقسام/.test(x) && /\|5500$/.test(x)));
  T('حسابات الأقسام لا تظهر في القيد اليدوي', await ev(() => jeAccOpts('').indexOf('value="' + S.cfg.secCodes['أعمال دهانات'] + '"') < 0 && jeAccOpts('').indexOf('S:5') < 0));
  // الكود بجانب الاسم
  await ev(() => { S.cfg.suppliers = ['مورد أ']; S.cfg.contractors = [{ id: 'c1', name: 'مقاول 1' }]; allCodes(); go('home'); document.getElementById('main').insertAdjacentHTML('beforeend', '<table id="tt"><tr><td>مقاول 1</td><td>مورد أ</td><td>مقاول 1 — بند</td><td><b>مشروع أ</b></td></tr></table>'); codeDecorate() });
  const cx = await ev(() => Array.from(document.querySelectorAll('#tt td')).map(td => td.textContent));
  T('الكود بجانب المقاول والمورد والمشروع ولا يمس النص الأطول', /^م-001/.test(cx[0]) && /^ر-001/.test(cx[1]) && cx[2] === 'مقاول 1 — بند' && /^26-1/.test(cx[3]), cx);
  await ev(() => { codeDecorate() });
  T('لا يتكرر الكود عند إعادة التزيين', (await ev(() => document.querySelectorAll('#tt .cdx').length)) === 3);
  console.log('نجح ' + ok + ' فشل ' + bad); await b.close(); process.exit(bad ? 1 : 0)
})();
