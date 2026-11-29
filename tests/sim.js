// محاكاة مشروع كامل — ليست اختبارًا آليًا بل تقرير يُطبع
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  pg.on('pageerror', e => console.log('PAGEERR', e.message)); pg.on('dialog', d => d.accept());
  await pg.route(/gstatic|cdnjs|googleapis|jsdelivr/, r => r.abort());
  await pg.goto('file://' + path.resolve(__dirname, '../index.html')); await pg.waitForFunction(() => window.S && S.db);
  const R = await pg.evaluate(async () => {
    S.user = 'a@x.com'; S.role = 'admin'; window.toast = () => {};
    const out = {}; const D = (n) => { var d = new Date('2026-11-30'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) };
    S.accounts.push({ id: 'cash', name: 'خزينة الموقع', kind: 'cash', opening: 50000 }, { id: 'bank', name: 'بنك مصر', kind: 'bank', opening: 300000 });
    S.cfg.suppliers.push('مورد جبس'); S.cfg.contractors = (S.cfg.contractors || []).concat([{ id: 'c1', name: 'م. أحمد', trade: 'جبس بورد', open: 0 }]);
    const boq = [['b1', 'هدم وتكسير', 'م2', 100, 1000], ['b2', 'جبس بورد أسقف وقواطيع', 'م2', 800, 750], ['b3', 'أرضيات فينيل', 'م2', 600, 1000], ['b4', 'ألومنيوم أبواب وشبابيك', 'م2', 100, 3000], ['b5', 'كهرباء وإضاءة', 'مقطوعية', 1, 400000]].map(x => ({ id: x[0], desc: x[1], unit: x[2], qty: x[3], price: x[4] }));
    const p = { id: 'p1', name: 'مستشفى النور — قسم عناية مركزة', client: 'مستشفى النور', value: 2000000, advance: 200000, boq, start: D(-29), months: 6, created: D(-30), code: '26-001' };
    p.plan = [{ id: 'f1', name: 'هدم', start: D(-29), end: D(-15), boq: ['b1'] }, { id: 'f2', name: 'جبس بورد', start: D(-20), end: D(15), boq: ['b2'] }, { id: 'f3', name: 'أرضيات وألومنيوم', start: D(10), end: D(60), boq: ['b3', 'b4'] }, { id: 'f4', name: 'كهرباء', start: D(-15), end: D(80), boq: ['b5'] }];
    S.projects.push(p);
    const log = []; const tx = async (o) => { o.status = 'approved'; await saveTx(o); };
    // 1 دفعة مقدمة
    await tx({ type: 'revenue', date: D(-29), project_id: 'p1', amount: 200000, kind: 'دفعة مقدمة', adv_of: 'p1', account_id: 'bank', pay_method: 'تحويل بنكي' });
    // 2 شراء خامات
    await tx({ type: 'purchase', date: D(-12), project_id: 'p1', supplier: 'مورد جبس', invoice: '101', lines: [{ item: 'ألواح جبس', unit: 'لوح', qty: 400, price: 150, boq_id: 'b2' }, { item: 'هياكل معدنية', unit: 'طقم', qty: 100, price: 400, boq_id: 'b2' }], total: 100000, paid: 60000, account_id: 'bank', pay_method: 'تحويل بنكي', cat: 'مواد' });
    // 3 مستخلص مقاول باطن (جبس) تراكمي
    await tx({ type: 'sub', cum: true, flow: 1, date: D(-5), project_id: 'p1', party_id: 'c1', no: 1, cum_value: 90000, gross: 90000, prior_paid: 0, adv_recov: 0, other_ded: 0, net: 90000, paid: 50000, paid_set: true, pay_method: 'نقدي', account_id: 'cash', cert_lines: [{ d: 'تركيب جبس بورد', u: 'م2', q: 300, p: 300, c: 100, b: 'b2' }], lines: [{ boq_id: 'b2', qty: 300, qty_prev: 0, price: 300, desc: 'تركيب جبس' }] });
    // 4 عمالة يومية
    await tx({ type: 'labor', date: D(-3), from: D(-9), to: D(-3), project_id: 'p1', boq_id: 'b1', rows: [{ name: 'عامل 1', days: 6, rate: 400, total: 2400, boq_id: 'b1' }, { name: 'عامل 2', days: 6, rate: 350, total: 2100, boq_id: 'b1' }], total: 4500, adv: 0, net: 4500, pay_method: 'نقدي', account_id: 'cash' });
    // 5 مصروفات عامة: تأمينات، ضرائب، انتقالات، وقود
    for (const [cat, amt, bq] of [['تأمينات', 12000, null], ['ضرائب', 8000, null], ['نقل وانتقالات', 3500, 'b1'], ['وقود', 2000, null]]) await tx({ type: 'expense', date: D(-2), project_id: 'p1', boq_id: bq, category: cat, amount: amt, desc: cat, pay_method: 'نقدي', account_id: 'cash' });
    // 6 إنجاز
    await tx({ type: 'progress', date: D(-2), project_id: 'p1', boq_id: 'b1', qty: 100 });
    await tx({ type: 'progress', date: D(-1), project_id: 'p1', boq_id: 'b2', qty: 300 });
    await tx({ type: 'progress', date: D(-1), project_id: 'p1', boq_id: 'b5', qty: 0.1 });
    // 7 مستخلص عميل: إجمالي 500000
    await tx({ type: 'ipc', date: D(-1), project_id: 'p1', no: 1, gross: 500000, adv_recov: 50000, ret_pct: 5, ret_amt: 25000, tax_pct: 2, tax_amt: 10000, other_ded: 0, net: 415000 });
    // 8 تحويل فعلي بالبنك أقل من الصافي
    await tx({ type: 'revenue', date: D(0), project_id: 'p1', amount: 410000, kind: 'مستخلص جاري', account_id: 'bank', pay_method: 'تحويل بنكي', ref: 'TR-1' });
    out.totals = projTotals('p1'); out.ipc = projIpc('p1'); out.acc = S.accounts.map(a => [a.name, accStats(a).bal]);
    out.items = boq.map(b => { const u = itemUse('p1', b.id); return [b.desc, b.qty * b.price, u.purchase + u.sub + u.labor + u.expense, u.progQty, u.subQty] });
    out.plan = p.plan.map(ph => [ph.name, Math.round(plActual(p, ph) || 0), Math.round(plExpected(ph) || 0), plStat(p, ph) && (plStat(p, ph).t || plStat(p, ph).label || JSON.stringify(plStat(p, ph)))]);
    const txt = async (v, vp) => { go(v, vp); await new Promise(r => setTimeout(r, 200)); return document.querySelector('#main').innerText.replace(/\s+/g, ' ').slice(0, 1500) };
    out.v = {}; for (const [k, v, vp] of [['mgr', 'mgr'], ['alerts', 'alerts'], ['costctl', 'costctl'], ['proj', 'projects', 'p1'], ['plan', 'plan'], ['home', 'home']]) { try { out.v[k] = await txt(v, vp) } catch (e) { out.v[k] = 'ERR ' + e.message } }
    return out;
  });
  console.log(JSON.stringify(R, null, 1)); await b.close();
})();
