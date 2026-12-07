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
  console.log('نجح ' + ok + ' فشل ' + bad); await b.close(); process.exit(bad ? 1 : 0)
})();
