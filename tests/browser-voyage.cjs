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
  await p.locator('#options[data-game-pending]').waitFor({state:'detached'});
  const shown = await p.locator('#options .choice span').allTextContents();
  assert.deepEqual([...shown].sort(), [...q.options].sort(), 'options for ' + q.id);
  const clicked = p.locator('.choice').nth(shown.indexOf(q.options[answer]));
  // A browser pointer click still has to hit the button. Skip waiting for two
  // animation frames at every step when background tabs are throttled.
  await clicked.click({ force: true });
  assert.equal(await clicked.getAttribute('aria-pressed'), 'true', 'selected ' + q.id);
  await p.locator(action('check')).click({ force: true });
  if (answer === 0) {
    const result = p.locator('#response.explanation');
    const reading = await p.evaluate(key => ({ brief: CatPlain[key], compact: CatStudy.briefOnly({key}) }), q.id);
    assert.equal(await result.locator('.cpBrief').textContent(), reading.brief, 'short explanation for ' + q.id);
    if (reading.compact) {
      assert.equal(await result.locator('.lnFull,[data-z-source]').count(), 0, 'duplicate proof on ' + q.id);
    } else {
      assert.equal(await result.locator('.lnFull [data-z-source]').textContent(), q.explain, 'full proof for ' + q.id);
    }
    const parts = await p.evaluate(key => {
      const check = (ok,label) => { if (!ok) throw Error(key + ' ' + label); };
      const shown = s => [...document.querySelectorAll(s)].filter(el => el.checkVisibility());
      const compare = CatCompareChoices.includes(key);
      check(shown('.choice').length === (compare ? 4 : 0), 'incorrect option visibility');
      check(!shown('.answerRow,.caseEntry,[data-hint-box]').length, 'extra controls');
      const [result, extra] = shown('.choice.correct,.solvedAnswer');
      check(result && !extra && result.textContent.trim(), 'missing or duplicate answer');
      const pos = compare ? '::after' : '::before';
      check(getComputedStyle(result,pos).content.includes('✓'), 'missing checkmark');
      const answer = document.querySelector('.choice.correct span').textContent;
      if (!compare && !result.matches('.cpLine')) check(result.textContent === answer, 'incomplete result');
      if (['3-67','5-46'].includes(key)) check(result.textContent === answer, 'missing full answer');
      else if (!compare) check(result.matches('.cpLine'), 'unnecessary answer row');
      const values = shown('#response .answerPart').map(n => n.textContent).join('');
      check(values === (CatAnswerParts[key] || []).join(''), 'missing part of answer');
      if (key === '4-78') check(values === '＝2e⁻²也是 2', 'probability before variance');
      if (key === '7-63') check(values === '＝8 币期权值 6 币', 'program and correct price');
      const next = document.querySelector('.solutionTools [data-action=next]');
      check(next?.checkVisibility(), 'missing next');
      const mid = el => el.getBoundingClientRect().top + el.offsetHeight / 2;
      if (next.textContent === '下一题') {
        for (const link of shown('.solutionTools>.lnFull>summary,.solutionTools>[data-open-lesson]'))
          check(Math.abs(mid(link)-mid(next)) < 4, 'wrapped footer');
      }
      return CatStudy.parts({key});
    }, q.id);
    assert.equal(await p.locator('#response [data-open-lesson]').count(), parts.length, q.id);
    assert.equal(await p.locator('[data-learn],#inlineReading,.choice[aria-current]').count(), 0, q.id);
    assert.equal(await p.locator('.choice:disabled').count(), 4, q.id);
    assert.equal(await p.locator('.choice.correct span').textContent(), q.options[0]);
  } else {
    const clue = await p.evaluate(([key, n]) => CatClues[key][n - 1], [q.id, answer]);
    assert.equal(await p.locator('#response.feedback .clueNow .cpClue').textContent(), clue, q.id);
    assert.equal(await p.locator('#response .moreClue,#response [data-extra]').count(), 0, q.id);
    const attempts = await p.locator('.choice.wrong').count();
    assert.equal(await clicked.isDisabled(), attempts === 1);
    assert.equal(await clicked.getAttribute('aria-current'), 'true');
    assert.equal(await p.locator('.clueNow strong,[data-trace]').count(), 0);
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
    assert.ok(await p.locator(action('check')).isHidden());
    const long = q.options.some(option => option.length > 11);
    const letters = await p.locator('#options .choice b').evaluateAll((tags,id) => ({
      compare: CatCompareChoices.includes(id),
      visible: tags.filter(tag => getComputedStyle(tag).clipPath === 'none').length,
      text: tags.map(t => t.textContent).join('')
    }),q.id);
    assert.equal(letters.text,'ABCD',q.id + ' spoken letters');
    assert.equal(letters.visible, long && letters.compare ? 4 : 0, q.id + ' choice letters');
    assert.equal(await p.locator('#moreStudy').count(), 1, q.id + ' stale quiz tools');
    assert.equal(await p.locator('#moreStudy [data-show-panel=qTerms]').count(), await p.locator('#qTerms').count());
    const hint = await p.locator('.answerRow').evaluate((row, id) => {
      const box = row.querySelector('[data-hint-box]');
      return {
        skip: CatSkipHints.includes(id),
        present: !!box,
        first: box?.querySelector('.cpStart')?.textContent,
        second: box?.querySelector('.cpOriginal')?.textContent,
        expected: CatHintSteps[id] === 'original' ? null : CatFirstHints[id],
        both: CatHintSteps[id] === 'both',
        toggles: row.querySelectorAll('.cpNext').length,
        actions: [...row.querySelectorAll('button,summary')].filter(b => b.checkVisibility()).map(b=>b.textContent)
      };
    }, q.id);
    assert.equal(hint.present, !hint.skip, 'hint selection for ' + q.id);
    assert.deepEqual(hint.actions, hint.skip ? ['讲解'] : ['提示','讲解'], q.id);
    if (!hint.skip) {
      assert.equal(hint.first, hint.expected ?? q.hint, 'first hint for ' + q.id);
      assert.equal(hint.second, hint.both ? q.hint : undefined, 'second hint for ' + q.id);
      assert.equal(hint.toggles, Number(hint.both), 'hint controls for ' + q.id);
    }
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
  const sections = p.locator('select[data-section]');
  let tabs = 0;
  for (let c = 1; c <= 7; c++) {
    const rows = bank.filter(q => q.ch === c);
    await p.locator('.place' + select('ch', c)).click();
    await p.waitForSelector('.chapterHead .art.ok');
    assert.ok(await p.locator('.chapterHead .art.ok').evaluate(el=>getComputedStyle(el).backgroundImage.startsWith('url(')));
    assert.equal(await p.locator('.item[data-q]').count(), rows.length);
    const story = p.locator('.chapterHead details.chapterStory');
    const caption = story.locator('summary');
    const cast = story.locator('.cast');
    assert.ok(await caption.isVisible());
    assert.ok(await cast.isHidden());
    assert.equal(await story.getAttribute('open'), null);
    await caption.click();
    assert.ok(await cast.isVisible());
    await caption.click();
    assert.ok(await cast.isHidden());
    assert.equal(await sections.inputValue(), '');
    for (const section of new Set(rows.map(q => q.sec))) {
      await sections.selectOption({value: section});
      assert.equal(await sections.inputValue(), section);
      const ids = await p.locator('.item[data-q]').evaluateAll(ns => ns.map(n => n.dataset.q));
      assert.deepEqual(ids, rows.filter(q => q.sec === section).map(q => q.id), section);
      tabs++;
    }
    await sections.selectOption({value: ''});
    assert.equal(await sections.inputValue(), '');
    assert.equal(await p.locator('.item[data-q]').count(), rows.length);
    await p.locator(nav('home')).click();
  }
  log(tabs + ' section filters passed');

  const q = bank.find(item => item.id === '1-4');
  const nextQuestion = bank[bank.indexOf(q) + 1];
  await p.locator('.place[data-ch="1"]').click();
  await sections.selectOption({value: q.sec});
  await p.locator('.item' + select('q', q.id)).click();
  await p.locator('[data-hint-box] summary').click();
  const box = p.locator('[data-hint-box]');
  assert.equal(await box.locator('.cpStart').textContent(), await p.evaluate(id => CatFirstHints[id], q.id));
  assert.ok(await box.locator('.cpOriginal').isHidden());
  await box.locator('.cpNext').click();
  assert.ok(await box.locator('.cpOriginal').isVisible());
  assert.equal(await box.locator('.cpOriginal').textContent(), q.hint);
  assert.ok(await box.locator('.cpNext').isHidden());
  await box.locator('summary').click();
  await box.locator('.cpNext[aria-expanded=false]').waitFor({state:'attached'});
  await box.locator('summary').click();
  assert.ok(await box.locator('.cpOriginal').isHidden());
  await p.locator('[data-quiz-menu]').click();
  await p.locator(action('hide')).click();
  assert.equal(await p.locator('#options').isVisible(), false);
  assert.equal(await p.locator(action('check')).isDisabled(), true);
  await p.locator('[data-quiz-menu]').click();
  await p.locator('[data-show-panel=qDraft]').click();
  const sketch = '先列样本空间\n概率<1 & 尾端 >0  🐈 </textarea><b>test</b>';
  await p.locator('textarea').fill(sketch);
  assert.equal((await saved(p)).notes[q.id], sketch);
  await p.reload();
  await p.locator('.intro [data-q]').click();
  await p.locator('[data-quiz-menu]').click();
  await p.locator('[data-show-panel=qDraft]').click();
  assert.equal(await p.locator('textarea').inputValue(), sketch);
  assert.ok(await p.locator('#topbar').isHidden());
  for (const hidden of [true, false]) {
    await p.locator('[data-quiz-menu]').click();
    await p.locator(action('hide')).click();
    assert.equal(await p.locator('#options').isHidden(), hidden);
  }
  await choose(p, q, 1);
  assert.equal(await p.locator('[data-hint-box]').count(),0);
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
  assert.equal(await p.locator('.question').textContent(), nextQuestion.q);
  assert.equal(await p.locator('textarea').inputValue(), '');
  await p.locator('[data-quiz-menu]').click();
  await p.locator('[data-quiz-random]').click();
  assert.notEqual(await p.locator('.question').textContent(), nextQuestion.q);
  log('draft, hidden choices, retry, fresh review, reload, resume and random passed');
  await p.close();
}

async function adjust(p, name, target) {
  const slider = p.locator(select('meter', name));
  const current = Number(await slider.inputValue());
  const ticks = (target - current) / Number(await slider.getAttribute('step'));
  const steps = Math.round(ticks);
  assert.ok(Math.abs(steps - ticks) < 1e-8, 'value must fall on a slider tick');
  await slider.focus();
  for (let i = 0; i < Math.abs(steps); i++) {
    await p.keyboard.press(steps > 0 ? 'ArrowRight' : 'ArrowLeft');
  }
  assert.equal(Number(await slider.inputValue()), target);
}

async function laboratories(browser) {
  const p = await open(browser, 390, 844);
  const enterLabs = async () => {
    const link = p.locator(nav('labs'));
    if (await link.isHidden()) await p.locator('[data-site-menu]').tap();
    await link.tap();
  };
  await checkWidth(p, '390px home');
  await enterLabs();
  await checkWidth(p, 'labs menu');
  assert.equal(await p.locator('.item[data-lab]').count(), 6);
  await p.locator('.item[data-lab="0"]').tap();
  const judge = () => p.locator(action('judge')).tap();
  const source = require('node:fs').readFileSync(resolve(__dirname, '../index.html'),'utf8');
  const labHints = require('node:vm').runInNewContext(source.match(/const labInfo=(\[[\s\S]*?\n\]);/)[1]).map(row => row[3]);
  for (let lab = 0; lab < 6; lab++) {
    await checkWidth(p, 'lab ' + (lab + 1));
    const tips = p.locator('[data-lab-hint]');
    await tips.locator('summary').tap();
    const key = 'lab-' + (lab + 2);
    assert.equal(await tips.locator('.cpStart').textContent(), await p.evaluate(id => CatFirstExtra[id],key));
    assert.ok(await tips.locator('.cpOriginal').isHidden());
    await tips.locator('.cpNext').tap();
    assert.ok(await tips.locator('.cpOriginal').isVisible());
    assert.equal(await tips.locator('.cpOriginal').textContent(), labHints[lab]);
    await checkWidth(p, 'lab hint ' + key);
    await tips.locator('summary').tap();
    await judge();
    const tip = p.locator('#result .cpClue');
    const retry = [/先选/, /5×7＝35.*5\.5×6\.5/, /40 币.*偏低/, /50%.*下一步/, /目标是 4.*增加/, /点同一天两次/];
    assert.match(await tip.textContent(), retry[lab]);
    await checkWidth(p, key + ' feedback');
    if (lab === 0) {
      for (let n=0; n<2; n++) {
        await p.locator(select('cat', 3)).tap();
        await judge();
      }
      assert.match(await tip.textContent(), /24 分钟.*送灯回来.*12/);
    } else if (lab === 5) {
      await p.locator(select('day', 0)).tap();
      await judge();
      assert.match(await tip.textContent(), /已选第 1 天开摊/);
      await p.locator(select('day', 1)).tap();
      assert.match(await p.locator('#metrics').textContent(), /共亏 6 币/);
      await judge();
      assert.match(await tip.textContent(), /第 1 天亏 4 币/);
      await checkWidth(p, 'loss and next step');
    } else {
      await adjust(p, 'a', [0, 5.5, 4.1, 51, .5][lab]);
      assert.equal(await tip.count(), 0, 'stale feedback after changing the slider');
      await judge();
      assert.match(await tip.textContent(), [null, /5\.5×6\.5/, /41 币/, /51% 偏高/, /多 3 币.*调现金/][lab]);
    }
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
    assert.doesNotMatch(await p.locator('#metrics').textContent(), /拖动滑杆/);
    assert.equal(await p.locator('#result .cpBrief').textContent(),
      await p.evaluate(n => CatPlainExtra['lab-' + n], lab + 2));
    await p.locator('#result .cpMore > summary').tap();
    assert.ok(await p.locator('#result .cpProof').isVisible());
    await p.locator('#result .cpMore > summary').tap();
    assert.equal(await p.locator('#play button:enabled, #play input:enabled').count(), 0);
    assert.deepEqual((await saved(p)).labs, Array.from({ length: lab + 1 }, (_, j) => j + 2));
    await checkWidth(p, 'lab result ' + (lab + 1));
    await p.locator('#labControls .cta').tap();
  }
  assert.match(await p.locator('.shelf').textContent(), /6\s*\/\s*6/);
  await p.reload();
  assert.deepEqual((await saved(p)).labs, [2, 3, 4, 5, 6, 7]);
  await enterLabs();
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
