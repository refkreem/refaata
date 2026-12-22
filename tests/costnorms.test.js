// أسعار التكلفة والمكوّنات: مطابقة البيان بالقاموس، تنبيه سعر الوحدة (بلا منع)، سقف البند من مكوّناته، والتعديل من الشاشة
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
  T('مطابقة: أسمنت رمادي', await ev(() => cnMatch('توريد اسمنت').id) === 'm_cem');
  T('مطابقة: أسمنت أبيض قبل الرمادي', await ev(() => cnMatch('اسمنت ابيض').id) === 'm_cemw');
  T('مطابقة: دهانات الحوائط مع خطأ إملائي', await ev(() => cnMatch('اعمال دهانات الحاوئط والاسقف').id) === 'lab_paint');
  T('مطابقة: دهان الأبواب لا يقع على دهان الحوائط', await ev(() => cnMatch('اعمال دهانات الابواب',1).id) === 'lab_paintd');
  T('«سن» لا يطابق اسم «حسن»', await ev(() => { const r = cnMatch('حسن الكهرباء'); return !r || r.id !== 'm_agg' }));
  T('رمل نقلة 12م3 يفوز على رمل بالمتر', await ev(() => cnMatch('توريد رمل 12م3').id) === 'm_sandt');
  await ev(() => {
    S.projects.push({ id: 'p1', name: 'مشروع اختبار', value: 1000000, boq: [{ id: 'b1', code: '1', name: 'بياض داخلي محارة', unit: 'م2', qty: 1000, price: 180 }, { id: 'b2', code: '2', name: 'أعمال كهرباء', unit: 'نقطة', qty: 10, price: 400 }] });
    S.cfg.contractors.push({ id: 'c1', name: 'ابو شهد مبيض' }); render()
  });
  T('سطر عادي بلا تنبيه', await ev(() => cnTxWarn({ type: 'sub', project_id: 'p1', lines: [{ boq_id: 'b1', name: 'بياض داخلي', qty: 100, price: 90 }] }).length) === 0);
  const w1 = await ev(() => cnTxWarn({ type: 'sub', project_id: 'p1', lines: [{ boq_id: 'b1', name: 'بياض داخلي', qty: 100, price: 160 }] }));
  T('فئة بياض 160 أعلى من 95 + السماح ⇒ تنبيه', w1.length === 1 && w1[0].includes('95'), w1);
  T('كمية وفئة مبدّلتان (30 × 4,900 للدهانات) ⇒ تنبيه تبديل', await ev(() => cnLineCheck({ q: 30, p: 4900, txt: 'اعمال دهانات الحوائط والاسقف' }).swap) === 1);
  T('مقطوعية (كمية 1) لا تُفحص', await ev(() => cnLineCheck({ q: 1, p: 70000, txt: 'دفعة من عمل بياض' }).lump) === true);
  const w2 = await ev(() => cnTxWarn({ type: 'sub', project_id: 'p1', lines: [{ name: 'بياض', qty: 10, price: 90 }] }));
  T('سطر بلا بند في مشروع له مقايسة ⇒ تذكير', w2.some(x => x.includes('بلا بند')), w2);
  T('سعر ابتدائي (مقترح) لا ينبّه ولا يُعدّ سعرًا فعليًا', await ev(() => { const c = cnLineCheck({ q: 10, p: 99999, txt: 'اعمال دهانات الابواب' }); return !c.sev && !!c.pend }));
  T('بعد «اعتمد» يصير فعّالًا وينبّه', await ev(() => { S.cfg.cnOk = { lab_paintd: 1 }; const c = cnLineCheck({ q: 10, p: 99999, txt: 'اعمال دهانات الابواب' }); delete S.cfg.cnOk; return c.sev >= 2 }));
  T('معدلات الوصفة غير المعتمدة لا تحسب سقفًا', await ev(() => { const it = cnItem('p1', proj('p1').boq[0]); return !it.cap && it.N.every(n => n.sev < 3) }));
  // الحفظ لا يُمنع
  const n0 = await ev(() => S.txs.length);
  const ok = await ev(async () => await saveTx({ type: 'sub', quick: true, project_id: 'p1', party_id: 'c1', date: '2026-12-01', lines: [{ boq_id: 'b1', name: 'بياض داخلي', qty: 100, price: 160 }], gross: 16000, net: 16000, paid: 0 }));
  T('الحفظ تم رغم التنبيه', ok !== false && (await ev(() => S.txs.length)) === n0 + 1);
  await ev(() => { S.cfg.cnPerOk = { plaster: 1 } });
  // سقف البند: 1000 م2 × (0.025×300 + 0.009×4500 + 95) = 143,000
  const it = await ev(() => { const x = cnItem('p1', proj('p1').boq[0]); return { ceil: x.ceil, cap: x.cap, N: x.N.length, rc: x.rc && x.rc.id } });
  T('مكوّنات البياض: رمل + أسمنت + مصنعية ⇒ 143 للمتر', it.rc === 'plaster' && Math.abs(it.ceil - 143) < 0.01 && it.cap === 143000, it);
  await ev(() => { S.txs.push({ id: 'x2', type: 'sub', project_id: 'p1', party_id: 'c1', date: '2026-12-02', lines: [{ boq_id: 'b1', name: 'بياض', qty: 1000, price: 150 }], gross: 150000, net: 150000, paid: 0 }); perfClear && perfClear() });
  const it2 = await ev(() => cnItem('p1', proj('p1').boq[0]).N.map(n => n.sev + ':' + n.err));
  T('تكلفة 166,000 > سقف 143,000 + 15% ⇒ حرج', it2.some(x => x.startsWith('3:')), it2);
  T('لا رمل ولا أسمنت على البند ⇒ ملاحظة خامات', it2.some(x => x.includes('خامات')), it2);
  // المقاول الذكي: لا تنبيه «الإنجاز 0%» لكل بند في مشروع لا يسجّل الإنجاز، ورقم «بلا بند» = رقم البانر
  const sm = await ev(() => { S.projects[0].boq[0].budget = 1000; const it = smItems('p1', smTradeShare()); const n = it.reduce((a, x) => a + x.N.filter(m => /الإنجاز|إنجاز مسجّل/.test(m.err)).length, 0); return { hp: smHasProg('p1'), n, u: smUnlinked('p1').amt, b: sum(ngSlots().filter(x => x.pid === 'p1'), x => x.amt) } });
  T('مشروع بلا إنجاز مسجّل ⇒ لا تنبيهات إنجاز لكل بند', sm.hp === false && sm.n === 0, sm);
  T('«تكلفة بلا بند» في المقاول الذكي = رقم البانر', Math.abs(sm.u - sm.b) < 0.01, sm);
  await ev(() => { go('smart'); S.lf.sm = { p: 'p1' }; render() });
  T('شاشة المقاول الذكي تشرح غياب الإنجاز مرة واحدة', await ev(() => document.querySelector('#main').textContent.includes('لا يوجد إنجاز مسجّل')));
  T('زر من المقاول الذكي إلى أسعار التكلفة', await ev(() => document.querySelector('#main').innerHTML.includes("go('costnorms')")));
  // الشاشة
  await ev(() => go('costnorms')); await pg.waitForTimeout(150);
  T('الشاشة في تبويبات المالية', await ev(() => HUBS.filter(h => h.id === 'h7')[0].v.indexOf('costnorms') >= 0));
  T('الشاشة تعرض القاموس وسطور التنبيه', await ev(() => { const t = document.querySelector('#main').textContent; return t.includes('قاموس أسعار التكلفة') && t.includes('أسعار وحدة خارج') }));
  await ev(() => { S.lf.cn = { p: 'p1' }; render() });
  T('اختيار مشروع يعرض سقف البند', await ev(() => document.querySelector('#main').textContent.includes('143,000')));
  // تعديل سعر من الشاشة يغيّر الفحص
  await ev(() => ACT.cnEdit('lab_plst')); await pg.fill('#cn_hi', '200'); await pg.click('#msaveBtn'); await pg.waitForTimeout(200);
  T('التعديل محفوظ في الإعدادات', await ev(() => S.cfg.cnRef && S.cfg.cnRef.lab_plst && S.cfg.cnRef.lab_plst.hi === 200));
  T('بعد رفع الحد لا تنبيه على 160', await ev(() => cnTxWarn({ type: 'sub', project_id: 'p1', lines: [{ boq_id: 'b1', name: 'بياض', qty: 100, price: 160 }] }).length) === 0);
  await ev(() => ACT.cnDel('m_agg')); await pg.waitForTimeout(100);
  T('حذف صنف من القاموس', await ev(() => !cnRef('m_agg')));
  console.log('نجح ' + P + ' فشل ' + F); await b.close(); process.exit(F ? 1 : 0)
})();
