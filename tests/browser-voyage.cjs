'use strict';
// Run with Playwright and installed Chrome. Optional argument: offline HTML or URL.
// node tests/browser-voyage.cjs [index.html]
const { chromium } = require('playwright');
const { strict: assert } = require('node:assert');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

const target = process.argv[2] || resolve(__dirname, '../index.html');
const url = /^(https?|file):\/\//i.test(target) ? target : pathToFileURL(resolve(target)).href;
const errors = [];
const log = msg => console.log('[voyage] ' + msg);
async function open(browser, width, height) {
  const touch = width <= 480;
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: touch, hasTouch: touch,
    reducedMotion: 'reduce', locale: 'zh-CN'
  });
  page.setDefaultTimeout(15000);
  page.on('pageerror', e => errors.push(String(e)));
  page.on('requestfailed', r => errors.push(r.url() + ' ' + r.failure()?.errorText));
  await page.goto(url);
  assert.equal(await page.locator('#bank').count(), 1, 'The full voyage bank must be present');
  await page.waitForFunction(() => document.querySelectorAll('.brief .art.ok').length === 1);
  assert.equal(await page.locator('.brief .art.ok').evaluateAll(els =>
    els.filter(el => getComputedStyle(el).backgroundImage.startsWith('url(')).length), 1, 'missing active chapter art');
  assert.equal(await page.locator('.islands .place').count(),7);
  assert.ok(await page.locator('.islands').evaluate(el=>getComputedStyle(el).backgroundImage.includes('url(')),'missing world map');
  return page;
}

async function checkWidth(page, label) {
  const data = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const offenders = [...document.querySelectorAll('button, input, textarea, select, dialog[open], .question, .explanation, #metrics, header a')]
      .filter(el => {
        const r = el.getBoundingClientRect();
        return r.width && r.height && (r.left < -1 || r.right > width + 1);
      })
      .map(el => (el.id || el.className || el.textContent.trim()).toString().slice(0, 42));
    return { width, scrollWidth, offenders };
  });
  if (page.viewportSize().width <= 480) assert.equal(data.width, page.viewportSize().width, label);
  assert.ok(data.scrollWidth <= data.width + 1 && !data.offenders.length,
    label + ' overflows ' + JSON.stringify(data));
}

const select = (data, value) => '[data-' + data + '="' + value + '"]';
const action = name => select('action', name);
const nav = name => 'header nav ' + action(name);
const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('quant-cat.routes.v1')));
async function readBank(p) {
  const bank = JSON.parse(await p.locator('#bank').textContent());
  assert.equal(bank.length, 464);
  const counts = Array(7).fill(0);
  for (const q of bank) {
    assert.ok(Number.isInteger(q.ch) && q.ch >= 1 && q.ch <= 7);
    q.id = q.ch + '-' + (++counts[q.ch - 1]);
    assert.equal(q.options.length, 4, q.id);
    assert.equal(new Set(q.options).size, 4, q.id);
    assert.ok([q.title, q.topic, q.q, q.hint, q.explain, ...q.options]
      .every(v => typeof v === 'string' && v.trim().length > 0), q.id);
  }
  assert.deepEqual(counts, [5,65,77,96,66,88,67]);
  return bank;
}
async function choose(p, q, answer = 0) {
  const shown = await p.locator('#options .choice span').allTextContents();
  assert.deepEqual([...shown].sort(), [...q.options].sort(), 'options for ' + q.id);
  const clicked = p.locator('.choice').nth(shown.indexOf(q.options[answer]));
  // A browser pointer click still has to hit the button. Skip waiting for two
  // animation frames at every step when background tabs are throttled.
  await clicked.click({ force: true });
  assert.equal(await clicked.getAttribute('aria-pressed'), 'true', 'selected ' + q.id);
  await p.locator(action('check')).click({ force: true });
  if (answer === 0) {
    assert.ok((await p.locator('#response.explanation').textContent()).includes(q.explain),
      'expected explanation for ' + q.id);
    assert.equal(await p.locator('.choice:disabled').count(), 4, q.id);
    assert.equal(await p.locator('.choice.correct span').textContent(), q.options[0]);
  } else {
    assert.ok((await p.locator('#response.feedback').textContent()).includes(q.hint));
    assert.equal(await clicked.isDisabled(), true);
    assert.equal(await p.locator(action('check')).isDisabled(), true);
  }
}

async function allQuestions(browser) {
  const p = await open(browser, 320, 730);
  const bank = await readBank(p);
  await checkWidth(p, '320px home');
  await p.locator('.intro [data-q]').tap();
  for (let i = 0; i < bank.length; i++) {
    const q = bank[i];
    const question = await p.locator('.question').textContent();
    assert.equal(question, q.q, 'sequence ' + q.id);
    assert.equal(await p.locator('.sidebar h2').textContent(), q.title);
    assert.equal(await p.locator(action('check')).isDisabled(), true);
    await checkWidth(p, q.id);
    await choose(p, q).catch(e => { e.message = q.id + ': ' + e.message; throw e; });
    await checkWidth(p, q.id + ' result');
    const state = await saved(p);
    assert.equal(state.last, q.id);
    assert.equal(state.won.length, i + 1);
    assert.equal(state.won.at(-1), q.id);
    if (bank[i + 1]?.ch !== q.ch) {
      const msg = await p.locator('#response b').textContent();
      assert.match(msg, i === bank.length - 1 ? /全书通关/ : /印章/);
      log('chapter ' + q.ch + ' passed, ' + (i + 1) + '/' + bank.length);
    }
    await p.locator(action('next')).click({ force: true });
  }
  await p.reload();
  assert.match(await p.locator('.intro h1').textContent(), /全书通关/);
  assert.equal(await p.locator('.place.passed').count(), 7);
  assert.equal(await p.locator('.place.passed .stamp').count(), 7);
  assert.deepEqual((await saved(p)).won, bank.map(q => q.id));
  assert.deepEqual((await saved(p)).wrong, []);
  await checkWidth(p, 'all done');
  await p.close();
}

async function filtersAndRecovery(browser) {
  const p = await open(browser, 1366, 850);
  const bank = await readBank(p);
  await checkWidth(p, 'desktop home');
  let tabs = 0;
  for (let c = 1; c <= 7; c++) {
    const rows = bank.filter(q => q.ch === c);
    await p.locator('.place' + select('ch', c)).click();
    await p.waitForSelector('.chapterHead .art.ok');
    assert.ok(await p.locator('.chapterHead .art.ok').evaluate(el=>getComputedStyle(el).backgroundImage.startsWith('url(')));
    assert.equal(await p.locator('.item[data-q]').count(), rows.length);
    assert.ok(await p.locator('.cast').isVisible());
    for (const section of new Set(rows.map(q => q.sec))) {
      await p.locator(select('sec', section)).click();
      const ids = await p.locator('.item[data-q]').evaluateAll(ns => ns.map(n => n.dataset.q));
      assert.deepEqual(ids, rows.filter(q => q.sec === section).map(q => q.id), section);
      tabs++;
    }
    await p.locator(select('sec', '')).click();
    assert.equal(await p.locator('.item[data-q]').count(), rows.length);
    await p.locator(nav('home')).click();
  }
  log(tabs + ' section filters passed');

  const q = bank[0];
  await p.locator('.place[data-ch="1"]').click();
  await p.locator(select('sec', q.sec)).click();
  await p.locator('.item[data-q]').first().click();
  await p.locator('.sidebar summary').first().click();
  assert.equal(await p.locator('.sidebar details[open] p').textContent(), q.hint);
  await p.locator(action('hide')).click();
  assert.equal(await p.locator('#options').isVisible(), false);
  assert.equal(await p.locator(action('check')).isDisabled(), true);
  await p.locator('.sidebar summary').last().click();
  const sketch = '先列样本空间\n概率<1 & 尾端 >0  🐈 </textarea><b>test</b>';
  await p.locator('textarea').fill(sketch);
  assert.equal((await saved(p)).notes[q.id], sketch);
  await p.reload();
  await p.locator('.intro [data-q]').click();
  await p.locator('.sidebar summary').last().click();
  assert.equal(await p.locator('textarea').inputValue(), sketch);
  assert.equal(await p.locator('.sidebar details b').count(), 0);
  await p.locator(action('hide')).click();
  await p.locator(action('hide')).click();
  await choose(p, q, 1);
  await choose(p, q, 2);
  assert.deepEqual((await saved(p)).wrong, [q.id], 'no duplicate mistakes');
  await choose(p, q);
  let state = await saved(p);
  assert.deepEqual(state.won, [q.id]);
  assert.deepEqual(state.wrong, [q.id], 'retry does not remove a prior mistake');
  await p.reload();
  await p.locator(nav('review')).click();
  assert.equal(await p.locator('.item[data-q]').count(), 1);
  await p.locator('.item[data-q]').click();
  assert.equal(await p.locator('textarea').inputValue(), sketch);
  await choose(p, q);
  await p.locator(action('next')).click();
  assert.equal(await p.locator('.empty').count(), 1);
  await p.reload();
  state = await saved(p);
  assert.deepEqual(state.won, [q.id], 'review does not duplicate completion');
  assert.deepEqual(state.wrong, []);
  await p.locator('.intro [data-q]').click();
  assert.equal(await p.locator('.question').textContent(), bank[1].q);
  assert.equal(await p.locator('textarea').inputValue(), '');
  await p.locator(action('random')).click();
  assert.notEqual(await p.locator('.question').textContent(), bank[1].q);
  log('draft, hidden choices, retry, fresh review, reload, resume and random passed');
  await p.close();
}

async function adjust(p, name, target) {
  const slider = p.locator(select('meter', name));
  const current = Number(await slider.inputValue());
  const steps = (target - current) / Number(await slider.getAttribute('step'));
  assert.ok(Number.isInteger(steps));
  await slider.focus();
  for (let i = 0; i < Math.abs(steps); i++) {
    await p.keyboard.press(steps > 0 ? 'ArrowRight' : 'ArrowLeft');
  }
  assert.equal(Number(await slider.inputValue()), target);
}

async function laboratories(browser) {
  const p = await open(browser, 390, 844);
  await checkWidth(p, '390px home');
  await p.locator(nav('labs')).tap();
  await checkWidth(p, 'labs menu');
  assert.equal(await p.locator('.item[data-lab]').count(), 6);
  await p.locator('.item[data-lab="0"]').tap();
  const judge = () => p.locator(action('judge')).tap();
  for (let lab = 0; lab < 6; lab++) {
    await checkWidth(p, 'lab ' + (lab + 1));
    await judge();
    assert.ok((await p.locator('#result').textContent()).length > 0, 'failed experiment offers feedback');
    assert.equal((await saved(p))?.labs.length || 0, lab, 'bad attempt is not a win');
    await p.locator('#labControls .btn').tap();
    if (lab === 0) {
      for (const group of [[0, 1], [0], [2, 3], [1], [0, 1]]) {
        for (const cat of group) await p.locator(select('cat', cat)).tap();
        await judge();
      }
      assert.match(await p.locator('#metrics').textContent(), /22/);
    } else {
      if (lab === 1) await adjust(p, 'a', 6);
      if (lab === 2 || lab === 3) {
        await p.locator(select('sim', 1)).tap();
        await p.locator(select('sim', 100)).tap();
        assert.match(await p.locator('#metrics').textContent(), /101/);
        await checkWidth(p, 'simulations ' + lab);
        await adjust(p, 'a', lab === 2 ? 5 : 40);
      }
      if (lab === 4) {
        await adjust(p, 'a', 0.5);
        await adjust(p, 'b', -3);
        assert.match(await p.locator('#metrics').textContent(), /成本 2/);
      }
      if (lab === 5) {
        await p.locator(select('day', 2)).tap();
        await p.locator(select('day', 5)).tap();
        assert.match(await p.locator('#metrics').textContent(), /10/);
      }
      await judge();
    }
    assert.match(await p.locator('#result').textContent(), /实验通过/);
    assert.equal(await p.locator('#play button:enabled, #play input:enabled').count(), 0);
    assert.deepEqual((await saved(p)).labs, Array.from({ length: lab + 1 }, (_, j) => j + 2));
    await checkWidth(p, 'lab result ' + (lab + 1));
    await p.locator('#labControls .cta').tap();
  }
  assert.match(await p.locator('.shelf').textContent(), /6\s*\/\s*6/);
  await p.reload();
  assert.deepEqual((await saved(p)).labs, [2, 3, 4, 5, 6, 7]);
  await p.locator(nav('labs')).tap();
  assert.deepEqual(await p.locator('.item[data-lab] i').allTextContents(), Array(6).fill('✓'));
  log('6 lab puzzles, rejection, retry, simulations and persisted results passed');
  await p.close();
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const runs = await Promise.allSettled([allQuestions(browser), filtersAndRecovery(browser), laboratories(browser)]);
    const failures = runs.filter(r => r.status === 'rejected').map(r => r.reason);
    if (errors.length) failures.push(new Error([...new Set(errors)].join('\n')));
    if (failures.length) throw new AggregateError(failures, 'Browser regression failed');
    log('PASS ' + target);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
