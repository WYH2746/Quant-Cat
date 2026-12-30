// Run with node check-plain.cjs [dist/Quant-Cat.html] in the project root.
'use strict';
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const assert = require('node:assert/strict');
const file = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;

async function check(browser, width) {
  const mobile = width < 700, errors = [];
  const page = await browser.newPage({
    viewport: { width, height: 850 }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(12000);
  page.on('pageerror', err => errors.push(err.message));
  page.on('requestfailed', req => errors.push(req.url().slice(0, 100)));
  await page.goto(file);
  const find = s => page.locator(s);
  const press = l => mobile ? l.tap() : l.click();
  const go = s => press(find(s).first());
  await find('nav [data-action=home]').first().waitFor();
  const report = await page.evaluate(() => {
    const all = Object.entries({...CatPlain, ...CatPlainExtra});
    const test = document.createElement('div');
    test.className = 'explanation';
    test.style.cssText = 'position:fixed;top:0;left:0;box-sizing:border-box;width:min(675px,calc(100vw - 48px))';
    document.body.append(test);
    const failed = [];
    let terms = 0;
    const verify = (el, key) => {
      if (el.scrollWidth > el.clientWidth + 1 || !el.clientWidth) failed.push(key + ' overflow');
    };
    const scroll = window.scrollY;
    const saved = localStorage.getItem('quant-cat.routes.v1');
    for (const [key, text] of all) {
      test.innerHTML = CatPlainView.brief(key);
      const reading = test.querySelector('.cpBrief');
      if (reading.textContent !== text) failed.push(key + ' reading');
      verify(reading, key);
      // At narrow widths, check the actual line of each unit and punctuation.
      const range = document.createRange();
      for (const calc of reading.querySelectorAll('.cpCalc')) {
        const suffix = calc.nextSibling;
        if (suffix?.nodeType !== Node.TEXT_NODE || !/^\s*(?:币|分钟|秒|箱|次|米|格|枚|步|张)?[。！？、，]/u.test(suffix.data)) continue;
        range.selectNodeContents(calc);
        const last = Array.from(range.getClientRects()).at(-1);
        const at = suffix.data.search(/\S/u);
        range.setStart(suffix, at);
        range.setEnd(suffix, at + 1);
        const next = range.getBoundingClientRect();
        if (!last || next.top >= last.bottom) failed.push(key + ' detached ending ' + suffix.data.slice(0, 4));
      }
      for (const btn of reading.querySelectorAll('button')) {
        terms++;
        btn.click();
        const note = test.querySelector('.cpNote[role=status]');
        if (note.hidden || !note.textContent.startsWith(btn.textContent) ||
            btn.getAttribute('aria-expanded') !== 'true') failed.push(key + ' open');
        verify(note, key);
        btn.click();
        if (!note.hidden || btn.getAttribute('aria-expanded') !== 'false') failed.push(key + ' close');
      }
    }
    const raw = JSON.parse(document.querySelector('#bank').textContent);
    const counts = {};
    let starts = 0, hintTerms = 0;
    const modes = { first: 0, original: 0, both: 0 };
    function checkStep(step, key) {
      const box = step.querySelector('.cpHint');
      for (const button of box.querySelectorAll('[data-cp-term]')) {
        button.click();
        const note = box.nextElementSibling;
        if (!note?.classList.contains('cpNote') || !note.textContent.startsWith(button.textContent) ||
            note.hidden || button.getAttribute('aria-expanded') !== 'true') failed.push(key + ' hint definition');
        verify(note, key);
        button.click();
        if (!note.hidden || button.getAttribute('aria-expanded') !== 'false') failed.push(key + ' hint close');
        hintTerms++;
      }
    }
    for (const q of raw) {
      const key = q.ch + '-' + (counts[q.ch] = (counts[q.ch] || 0) + 1);
      test.innerHTML = CatPlainView.hint({...q, key});
      starts++;
      const mode = CatHintSteps[key] || 'first';
      modes[mode]++;
      const start = test.querySelector('.cpStart');
      const expected = mode === 'original' ? q.hint : CatFirstHints[key];
      if (!start || start.textContent !== expected) {
        failed.push(key + ' first hint');
        continue;
      }
      const original = test.querySelector('.cpOriginal');
      const toggle = test.querySelector('button.cpNext');
      if (mode !== 'both' && (toggle || original || test.textContent !== expected))
        failed.push(key + ' extra hint controls');
      verify(start, key);
      checkStep(start, key);
      if (mode !== 'both') continue;
      if (!original?.hidden || original.textContent !== q.hint || toggle?.getAttribute('aria-expanded') !== 'false') {
        failed.push(key + ' missing or visible second hint');
        continue;
      }
      toggle.click();
      if (original.hidden || toggle.getAttribute('aria-expanded') !== 'true') failed.push(key + ' hint open');
      verify(original, key);
      checkStep(original, key);
      toggle.click();
      if (!original.hidden || toggle.getAttribute('aria-expanded') !== 'false') failed.push(key + ' hint close');
    }
    if (starts !== Object.keys(CatFirstHints).length || !starts) failed.push('missing questions');
    test.remove();
    window.scrollTo(0, scroll);
    if (saved !== localStorage.getItem('quant-cat.routes.v1')) failed.push('progress changed');
    return { count: all.length, terms, starts, modes, hintTerms, failed: failed.slice(0, 20) };
  });
  assert.deepEqual(report.failed, []);
  assert.equal(report.count, 494);
  assert.equal(report.starts, 464);
  assert.ok(Object.values(report.modes).every(n => n > 0));
  assert.equal(Object.values(report.modes).reduce((sum, n) => sum + n, 0), report.starts);
  assert.ok(report.terms > 0 && report.hintTerms > 0);
  const home = async () => {
    if (await find('nav [data-action=home]').isHidden()) await go('[data-quiz-menu]');
    await go('nav [data-action=home]');
  };
  const solved = async key => {
    const [ch, n] = key.split('-').map(Number);
    await home();
    await go('.place[data-ch="' + ch + '"]');
    await go('.item[data-q="' + key + '"]');
    const q = await page.evaluate(([c, i]) =>
      JSON.parse(document.querySelector('#bank').textContent).filter(x => x.ch === c)[i - 1], [ch, n]);
    const choices = await find('#options .choice span').allTextContents();
    await press(find('#options .choice').nth(choices.indexOf(q.options[0])));
    await go('[data-action=check]');
    const proof = find('#response details.lnFull');
    assert.equal(await proof.getAttribute('open'), null);
    assert.ok((await proof.textContent()).includes(q.explain));
    assert.equal(await find('#response .cpNote').count(), 0);
  };
  const term = label => find('#response [data-cp-term]').filter({ hasText: label });
  const note = find('#response .cpNote');
  await solved('3-11');
  await press(term('密度'));
  assert.match(await note.innerText(), /帆.*面积/);
  await solved('4-83');
  const before = await page.evaluate(() => localStorage.getItem('quant-cat.routes.v1'));
  await press(term('Gamma'));
  assert.match(await note.innerText(), /船/);
  await press(term('方差'));
  assert.match(await note.innerText(), /平均/);
  assert.equal(await term('Gamma').getAttribute('aria-expanded'), 'false');
  assert.equal(await note.count(), 1);
  await term('方差').press('Enter');
  assert.ok(await note.isHidden());
  await go('#response .lnFull summary');
  assert.ok(await find('#response .lnFull').evaluate(x => x.open));
  assert.equal(await page.evaluate(() => localStorage.getItem('quant-cat.routes.v1')), before);
  await solved('6-53');
  await press(term('平方差'));
  assert.match(await note.innerText(), /5²−3²/);
  assert.equal(await term('平方差').getAttribute('aria-expanded'), 'true');
  await solved('3-52');
  await press(term('协方差矩阵'));
  assert.match(await note.innerText(), /对应两个量/);
  await solved('7-29');
  await press(term('Gamma'));
  assert.match(await note.innerText(), /Delta/);
  await home();
  await go('.place[data-ch="3"]');
  await go('.item[data-q="3-10"]');
  await go('[data-hint-box] summary');
  const single = find('[data-hint-box]');
  assert.equal(await single.locator('.cpNext,.cpOriginal').count(), 0);
  const partial = single.locator('.cpStart [data-cp-term]').filter({hasText:'偏导'});
  await press(partial);
  assert.match(await single.locator('.cpNote').innerText(), /其他变量保持不变/);
  await go('[data-hint-box] summary');
  await single.locator('[data-cp-term][aria-expanded=false]').waitFor({state:'attached'});
  await go('[data-hint-box] summary');
  assert.ok(await single.locator('.cpNote').isHidden());
  await home();
  await go('.place[data-ch="6"]');
  await go('.item[data-q="6-67"]');
  await go('[data-hint-box] summary');
  const hint = find('[data-hint-box] .cpOriginal');
  assert.match(await find('[data-hint-box] .cpStart').innerText(), /一股 B/);
  assert.ok(await hint.isHidden());
  await go('[data-hint-box] .cpNext');
  assert.ok(await hint.isVisible());
  assert.match(await hint.innerText(), /计价单位/);
  const units = hint.locator('[data-cp-term]').filter({hasText:'计价单位'});
  await press(units);
  assert.match(await hint.locator('.cpNote').innerText(), /一股 B/);
  assert.ok(await find('[data-hint-box] .cpNext').isHidden());
  await page.keyboard.press('Escape');
  await find('[data-hint-box] .cpNext[aria-expanded=false]').waitFor({state:'attached'});
  assert.equal(await units.getAttribute('aria-expanded'), 'false');
  assert.ok(await find('[data-hint-box] summary').evaluate(s=>s===document.activeElement));
  await go('[data-hint-box] summary');
  assert.ok(await hint.isHidden());
  await find('[data-hint-box] .cpNext').press('Enter');
  assert.ok(await hint.isVisible() && await hint.locator('.cpNote').isHidden());
  await go('[data-hint-box] summary');
  assert.equal(await find('[data-assisted]').count(),0);
  const answers = await find('#options .choice span').allTextContents();
  const correct = await page.evaluate(() =>
    JSON.parse(document.querySelector('#bank').textContent).filter(q => q.ch === 6)[66].options[0]);
  await press(find('#options .choice').nth(answers.findIndex(x => x !== correct)));
  await go('[data-action=check]');
  assert.doesNotMatch(await find('#response').innerText(),/记入错题本/);
  assert.equal(await find('[data-extra],.moreClue').count(),0);
  await go('[data-hint-box] summary');
  await find('#response').waitFor({state:'hidden'});
  assert.ok(await hint.isHidden());
  await go('[data-hint-box] .cpNext');
  assert.ok(await hint.isVisible());
  await press(hint.locator('[data-cp-term]').filter({hasText:'鞅'}));
  assert.match(await hint.locator('.cpNote').innerText(), /平均值/);
  await go('[data-hint-box] summary');
  await go('[data-hint-box] summary');
  assert.ok(await hint.isHidden());
  assert.ok(await hint.locator('.cpNote').isHidden());
  await go('[data-hint-box] summary');
  await find('#response.feedback').waitFor({state:'visible'});
  await press(find('#options .choice').nth(answers.indexOf(correct)));
  await go('[data-action=check]');
  await press(term('N(−0.2)'));
  assert.match(await note.innerText(), /正态分布/);
  // Repeat a missed question with assistance. It must remain on the review list.
  await home();
  await go('.place[data-ch="6"]');
  await go('.item[data-q="6-67"]');
  await go('[data-hint-box] summary');
  await go('[data-hint-box] .cpNext');
  await go('[data-hint-box] summary');
  assert.equal(await find('[data-assisted]').count(),0);
  assert.doesNotMatch(await find('.task').innerText(),/看过提示|从错题本划掉/);
  const repeat = await find('#options .choice span').allTextContents();
  await press(find('#options .choice').nth(repeat.indexOf(correct)));
  await go('[data-action=check]');
  assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('quant-cat.routes.v1')).wrong.includes('6-67')));
  await solved('4-65');
  await press(term('C(78,39)'));
  assert.match(await note.innerText(), /从 78 个里选 39 个/);
  await press(term('39!'));
  assert.match(await note.innerText(), /4!＝/);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS', width, report);
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const w of [320, 1280]) await check(browser, w);
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
