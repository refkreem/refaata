// الحد الفاصل بين السجل المجمّع والأسبوعي + التصفير الكامل
const { chromium } = require('playwright'); const path = require('path');
let ok = 0, bad = 0; const T = (n, c, x) => { if (c) { ok++; console.log('  ✔', n) } else { bad++; console.log('  ✘', n, x === undefined ? '' : JSON.stringify(x)) } };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); pg.on('pageerror', e => { bad++; console.log('PAGEERR', e.message) });
  await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/, r => r.abort());
  await pg.goto('file://' + path.resolve(__dirname, '../index.html')); await pg.waitForFunction(() => window.S && S.db);
  const ev = (f, a) => pg.evaluate(f, a);
  await ev(() => { S.accounts = [{ id: 'k', name: 'خزينة', kind: 'cash', opening: 0 }]; S.projects = [{ id: 'p1', name: 'مبنى العميد كلية طب القصر العينى', boq: [] }, { id: 'p2', name: 'مشروع آخر', boq: [] }]; S.txs = []; S.cfg.contractors = [{ id: 'c1', name: 'ابراهيم' }]; S.cfg.siteMap = {}; });
  await ev(async () => { for (const p of S.projects) await dbSet('projects', p); for (const a of S.accounts) await dbSet('accounts', a) });
  await ev(async () => { S.led = { rows: [{ date: '2026-11-10', doc: 'م', no: 'ابراهيم', proj: 'عميد', band: 'دهان', unit: '', qty: 0, det: 'دفعة', cert: 0, amt: 1000 }, { date: '2026-11-20', doc: 'م', no: 'ابراهيم', proj: 'عميد', band: 'دهان', unit: '', qty: 0, det: 'دفعة', cert: 0, amt: 500 }], map: { 'عميد': 'p1' }, dm: { 'م': { kind: 'con', acc: '' } } }; await ACT.ledGo() });
  const a = await ev(() => ({ n: S.txs.length, le: S.cfg.ledgerEnd, sm: S.cfg.siteMap['عميد'], lc: ledCutoffs().p1 }));
  T('السجل حُمّل وسُجّل تاريخ نهايته وحُفظ الاسم', a.n === 2 && a.le === '2026-11-20' && a.sm === 'p1' && a.lc === '2026-11-20', a);
  const base = await ev(() => { const E = {}; ledBase(E, ledCutoffs()); return E['p1|c1'] });
  T('رصيد افتتاحي لسلسلة المقاول = 1500 وآخر تاريخ 20-11', base && base.base === 1500 && base.last === '2026-11-20', base);
  // سجل جديد بعد وجود أسبوعي: يُتجاهل ما بعد بداية الأسبوعي
  await ev(() => { S.txs.push({ id: 'w1', type: 'expense', date: '2026-11-25', project_id: 'p2', amount: 50, category: 'x', status: 'approved', imp_batch: '2026-11-19→2026-11-25', imp_key: 'wk1' }); });
  await ev(async () => { S.led = { rows: [{ date: '2026-11-24', doc: 'عهدة محمد', no: '', proj: 'آخر', band: '', unit: '', qty: 0, det: 'ق', cert: 0, amt: 70 }, { date: '2026-11-26', doc: 'عهدة محمد', no: '', proj: 'آخر', band: '', unit: '', qty: 0, det: 'ب', cert: 0, amt: 80 }], map: { 'آخر': 'p2' }, dm: { 'عهدة محمد': { kind: 'exp', acc: '' } } }; await ACT.ledGo() });
  const c = await ev(() => S.txs.filter(t => t.project_id === 'p2' && /سجل/.test(t.imp_batch || '')).map(t => t.date));
  T('صف السجل قبل بداية الأسبوعي يدخل وبعده يُتجاهل', c.length === 1 && c[0] === '2026-11-24', c);
  // رفض الحذف من قاعدة البيانات (permission-denied): حذف منطقي وليس فشلًا صامتًا
  await ev(async () => { S.txs = []; await dbSetMany('txs', [{ id: 'z1', type: 'expense', date: '2026-11-01', project_id: 'p1', amount: 5, category: 'x', status: 'approved' }, { id: 'z2', type: 'expense', date: '2026-11-02', project_id: 'p1', amount: 7, category: 'x', status: 'approved', imp_batch: 'B' }]); await loadAll() });
  await ev(() => { const ob = S.db.batch.bind(S.db); window.__ob = ob; S.db.batch = () => { const r = ob(); return { set: (...a) => r.set(...a), update: (...a) => r.update && r.update(...a), delete: () => { }, _d: 1, commit: function () { return this._soft ? r.commit() : Promise.reject({ code: 'permission-denied' }) } } } });
  const sf = await ev(async () => { const b0 = S.db.batch; let n = 0; S.db.batch = () => { const x = b0(); n++; if (n > 1) x._soft = 1; return x }; const ok = await dbDelMany('txs', ['z1', 'z2']); S.db.batch = window.__ob ? window.__ob : S.db.batch; await loadAll(); return { ok, left: S.txs.filter(t => t.id === 'z1' || t.id === 'z2').length, soft: !!S.softDel } });
  T('رفض الحذف النهائي يتحول إلى حذف منطقي ولا تبقى الحركات', sf.ok === true && sf.left === 0 && sf.soft, sf);
  // حذف المشاريع المنشأة بالاستيراد
  await ev(() => { S.projects.push({ id: 'pz', name: 'منشأ تلقائي', auto: 'import', boq: [] }); window.confirm = () => true });
  await ev(async () => { await dbSet('projects', proj('pz')) });
  await ev(() => ACT.wipeAuto()); await pg.waitForTimeout(300);
  T('حذف مشروع الاستيراد الفارغ فقط', await ev(() => !proj('pz') && !!proj('p1') && !!proj('p2')));
  // التصفير
  await ev(() => { window.prompt = () => 'تصفير'; ACT.backup = () => { } });
  await ev(() => ACT.wipeAll()); await pg.waitForTimeout(500);
  const w = await ev(() => ({ t: S.txs.length, a: S.accounts.length, p: S.projects.length, le: S.cfg.ledgerEnd || '' }));
  T('التصفير يمسح الحركات والحسابات وحد السجل ويُبقي المشاريع', w.t === 0 && w.a === 0 && w.p === 2 && w.le === '', w);
  console.log('نجح ' + ok + ' فشل ' + bad); await b.close(); process.exit(bad ? 1 : 0)
})();
